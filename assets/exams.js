/* Each objective has three runnable examples. Rotate models per browser/profile. */
window.PVExam = (() => {
  const dialog = document.getElementById("examDialog");
  const shuffle = values => {
    const items = [...values];
    for (let i=items.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
  };
  function build(id, model, en) {
    const t = (es,english) => en ? english : es;
    const final = id === "final";
    const lessons = final ? window.LESSONS : window.LESSONS.filter(l=>l.id===id);
    const questions = [];
    lessons.forEach((lesson,i)=>{
      const rows = window.EXAM_BANK[lesson.id];
      const topics = final ? [(i+model)%rows.length] : rows.map((_,j)=>j);
      for (const j of topics) {
        const [es,eng,variants] = rows[j];
        const example = variants[model];
        const [code,inputs,answer,wrong] = example;
        const program = ([src,args]) => src + (args.length ? t("\n\nEntrada → ","\n\nInput → ")+args.join(" → ") : "");
        const reverse = (i+j+model)%3===1 && new Set(variants.map(v=>v[2])).size===3 &&
          variants.every(v=>v[0].split("\n").length<=4);
        const correct = reverse ? program(example) : answer;
        questions.push({
          topic:en ? lesson.titleEn : lesson.title,
          prompt:reverse ? t("¿Qué programa produce este resultado?", "Which program produces this result?") :
            t("¿Qué muestra Python o qué error se produce?", "What does Python display or which error occurs?"),
          sample:reverse ? answer : program(example),
          options:shuffle(reverse ? variants.map(program) : [answer,...wrong]),
          correct, explanation:en ? eng : es
        });
      }
    });
    return shuffle(questions);
  }

  function start({id, suffix, en, finish, advance, nextLabel}) {
    const t = (es,english) => en ? english : es;
    const key = "pv_exam_model"+suffix+"/"+id;
    const prev = localStorage.getItem(key);
    const model = prev===null ? Math.floor(Math.random()*3) : (Number(prev)+1)%3;
    localStorage.setItem(key,String(model));
    const list = build(id,model,en);
    const answers = [];
    let index = 0;
    const final = id==="final";
    const title = final ? t("Examen final","Final exam") : t("Examen de lección","Lesson exam");
    const version = t("Modelo ","Model ")+"ABC"[model];
    function el(tag, text, cls) {
      const node = document.createElement(tag);
      if (text!==undefined) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    }
    function button(text, fn, cls) {
      const node = el("button",text,cls);
      node.type = "button";
      node.onclick = fn;
      return node;
    }
    function header(label, count) {
      const top = el("div",undefined,"exam-top");
      const heading = el("h2",title);
      heading.id = "examTitle";
      heading.tabIndex = -1;
      const close = button("×",()=>dialog.close(),"exam-close");
      close.setAttribute("aria-label",t("Cerrar","Close"));
      top.append(heading,close);
      const progress = el("progress");
      progress.max = list.length;
      progress.value = count;
      progress.setAttribute("aria-label",label);
      dialog.replaceChildren(top,el("div",version+" · "+label,"exam-meta"),progress);
      if (!dialog.open) dialog.showModal();
      heading.focus();
      dialog.scrollTop = 0;
    }
    function show(){
      const q = list[index];
      header(t("Pregunta ","Question ")+(index+1)+" / "+list.length,index+1);
      const group = el("fieldset");
      group.append(el("legend",q.prompt));
      const actions = el("div",undefined,"exam-actions");
      const back = button(t("← Anterior","← Previous"),()=>{index--;show();});
      back.disabled = index===0;
      const last = index===list.length-1;
      const next = button(last ? t("Entregar examen","Submit exam") : t("Siguiente →","Next →"),
        ()=>{ if(last) result(); else {index++;show();} },"exam-primary");
      next.disabled = answers[index]===undefined;
      q.options.forEach((option,i)=>{
        const label = el("label");
        const radio = el("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.checked = answers[index]===option;
        radio.onchange = ()=>{answers[index]=option; next.disabled=false;};
        label.append(radio,el("b","ABC"[i]),el("code",option));
        group.append(label);
      });
      actions.append(back,next);
      dialog.append(el("div",q.topic,"exam-topic"),el("pre",q.sample),group,actions);
    }
    function result(){
      const score = list.filter((q,i)=>answers[i]===q.correct).length;
      const best = finish(score);
      header(t("Resultados","Results"),list.length);
      dialog.append(el("h3",score+" / "+list.length+" · "+Math.round(score*100/list.length)+"%","exam-score"),
        el("p",t("Mejor resultado","Best score")+" · "+best+" / "+list.length));
      const actions = el("div",undefined,"exam-actions");
      actions.append(button(t("Otro modelo","Try another model"),()=>start({id,suffix,en,finish,advance,nextLabel})),
        button(nextLabel,()=>{dialog.close();advance();},"exam-primary"));
      dialog.append(actions,el("h3",t("Revisa tus respuestas","Review your answers")));
      list.forEach((q,i)=>{
        const ok = answers[i]===q.correct;
        const row = el("details");
        row.open = !ok;
        row.append(el("summary",(ok ? "✓ " : "✗ ")+(i+1)+". "+q.topic),el("p",q.prompt),el("pre",q.sample));
        if (!ok) row.append(el("strong",t("Tu respuesta","Your answer")),el("pre",answers[i]));
        row.append(el("strong",t("Respuesta correcta","Correct answer")),el("pre",q.correct),el("p",q.explanation));
        dialog.append(row);
      });
    }
    show();
  }
  return {start,build};
})();
