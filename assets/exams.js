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
  function size(id) {
    return id==="final" ? window.LESSONS.length+1 :
      window.MODULES.find(m=>m.id===id).lessons.length*2+1;
  }
  function submitted(mod, progress) {
    const scores = progress._exams || {};
    // Credit learners who already submitted every former lesson exam.
    return scores[mod.id]!=null || mod.lessons.every(l=>scores[l.id]!=null);
  }
  function nextStep(progress) {
    for (const mod of window.MODULES) {
      const lesson = mod.lessons.find(l=>!progress[l.id]?.done);
      if (lesson) return {lesson};
      if (!submitted(mod,progress)) return {exam:mod.id};
    }
    return {exam:"final"};
  }
  function canTake(id, progress) {
    for (const mod of window.MODULES) {
      if (!mod.lessons.every(l=>progress[l.id]?.done)) return false;
      if (mod.id===id) return true;
      if (!submitted(mod,progress)) return false;
    }
    return id==="final";
  }
  function unlocked(id,progress) {
    for (const mod of window.MODULES) {
      for (const lesson of mod.lessons) {
        if (lesson.id===id) return true;
        if (!progress[lesson.id]?.done) return false;
      }
      if (!submitted(mod,progress)) return false;
    }
    return false;
  }
  function build(id, model, en) {
    const t = (es,english) => en ? english : es;
    const final = id === "final";
    const lessons = final ? window.LESSONS : window.MODULES.find(m=>m.id===id).lessons;
    const questions = [];
    lessons.forEach((lesson,i)=>{
      const rows = window.EXAM_BANK[lesson.id];
      const task = window.PVTasks[lesson.id];
      if (!final || (i+model)%3===0) {
        questions.push({
          topic:en ? lesson.titleEn : lesson.title, theory:true,
          prompt:task.theory[en?1:0], sample:t("Teoría","Theory"),
          correct:task.options[0], options:shuffle(task.options),
          explanation:task.hint[en?1:0]
        });
        if (final) return;
      }
      const topics = [(i+model)%rows.length];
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
    const task = window.PVTasks[final ? "final" : lessons.at(-1-model).id];
    const x = task.target[model];
    const data = task.tests(x);
    const cases = (Array.isArray(data) ? data : [[[],data]]).map(([input,out])=>[input,String(out)]);
    return [...shuffle(questions), {
      coding:true, topic:t("Programación escrita","Written programming"),
      prompt:task.write[en?1:0].replaceAll("@",x),
      sample:(cases[0][0].length ? t("Entrada → ","Input → ")+cases[0][0].join(" → ")+"\n" : "")+
        t("Salida esperada\n","Expected output\n")+cases[0][1],
      cases,required:task.required, fields:task.fields?.(x) || {}
    }];
  }

  // Check real output and the requested Python constructs, ignoring comments.
  async function grade(q,code,en){
    const t = (es,english) => en ? english : es;
    for (const [inputs,expected] of q.cases) {
      const check = `import ast
from collections import Counter
tree = ast.parse(${JSON.stringify(code)})
features = Counter()
for node in ast.walk(tree):
    features[type(node).__name__] += 1
    if isinstance(node, ast.Name):
        features[node.id] += 1
    if isinstance(node, ast.Attribute):
        features[node.attr] += 1
missing = Counter(${JSON.stringify(q.required.split(" "))}) - features
_fields = ${JSON.stringify(q.fields)}
_wrong = next((key for key, val in _fields.items() if type(globals.get(key)) is not type(val) or globals.get(key) != val), None)
if _wrong:
    _print("FAIL:field:" + _wrong)
elif not any(isinstance(node, ast.Call) for node in ast.walk(tree)):
    _print("FAIL:empty")
elif _OUT.getvalue().strip() != ${JSON.stringify(expected)}:
    _print("FAIL:output")
elif missing:
    _print("FAIL:structure")
else:
    _print("OK")`;
      const r = await window.PyRunner.runCheck("",check,inputs,code);
      if (!r.ok) {
        if (r.detail?.startsWith("FAIL:field:")) {
          const key = r.detail.slice(11);
          return {ok:false, message:t("Revisa el nombre, el tipo y el valor de ","Check the name, type and value of ")+key+" = "+JSON.stringify(q.fields[key])};
        }
        if (r.detail==="FAIL:empty") return {retry:true, message:t("Escribe un programa que muestre el resultado.","Write a program that displays the result.")};
        if (r.detail?.includes("error_usuario")) return {retry:true, message:r.detail.replace("FAIL:error_usuario ","")};
        if (r.detail?.includes("FAIL:check")) throw Error("check");
        return {ok:false, message:r.detail==="FAIL:structure" ?
          t("La salida coincide. Revisa las instrucciones y estructuras pedidas.","The output matches. Check the requested constructs.") :
          (inputs.length ? t("Entrada → ","Input → ")+inputs.join(" → ")+"\n" : "") +
          t("Salida esperada → ","Expected output → ")+expected};
      }
    }
    return {ok:true,message:t("Tu programa supera las pruebas.","Your program passes the tests.")};
  }

  function start({id, suffix, en, finish, advance, nextLabel, getProgress}) {
    if (!getProgress || !canTake(id,getProgress())) return;
    const t = (es,english) => en ? english : es;
    const key = "pv_exam_model"+suffix+"/"+id;
    const prev = localStorage.getItem(key);
    const model = prev===null ? Math.floor(Math.random()*3) : (Number(prev)+1)%3;
    localStorage.setItem(key,String(model));
    const list = build(id,model,en);
    const answers = [];
    let index = 0;
    let verdict;
    const attempt = {};
    dialog.attempt = attempt;
    const final = id==="final";
    const title = final ? t("Examen final","Final exam") : t("Examen de módulo","Module exam")+" · "+String(window.MODULES.findIndex(m=>m.id===id)+1).padStart(2,"0");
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
      if (q.coding) {
        const editor = el("textarea");
        editor.id = "examCode";
        editor.spellcheck = false;
        editor.autocapitalize = "off";
        editor.setAttribute("aria-label",t("Tu programa en Python","Your Python program"));
        editor.placeholder = t("# Escribe aquí tu programa","# Write your program here");
        editor.value = answers[index] || "";
        const status = el("pre");
        status.setAttribute("role","status");
        const run = button(t("Ejecutar pruebas","Run tests"),async()=>{
          const code = editor.value;
          run.disabled = back.disabled = editor.readOnly = next.disabled = true;
          status.textContent = t("Ejecutando…","Running…");
          try {
            const checked = await grade(q,code,en);
            if (dialog.attempt!==attempt || !dialog.open) return;
            verdict = checked;
            status.textContent = checked.message;
            next.disabled = !!checked.retry;
          } catch {
            status.textContent = t("No se pudo ejecutar Python. Vuelve a intentarlo.","Could not run Python. Try again.");
          } finally {
            run.disabled = back.disabled = editor.readOnly = false;
          }
        });
        function edited(){
          run.disabled = !editor.value.split(/\r?\n/).some(line=>/^[^#\s]/.test(line.trim()));
          next.disabled = !verdict || !!verdict.retry;
          status.textContent = verdict?.message || t("Ejecuta las pruebas antes de entregar. Usa input() sin mensajes y reproduce exactamente la salida.", "Run the tests before submitting. Use input() without prompts and match the output exactly.");
        }
        editor.oninput = ()=>{answers[index]=editor.value; verdict=null; edited();};
        edited();
        group.append(editor,run,status);
      } else q.options.forEach((option,i)=>{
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
      if (!verdict || verdict.retry || dialog.attempt!==attempt) return;
      const score = list.filter((q,i)=>q.coding ? verdict.ok : answers[i]===q.correct).length;
      const best = finish(score);
      header(t("Resultados","Results"),list.length);
      dialog.append(el("h3",score+" / "+list.length+" · "+Math.round(score*100/list.length)+"%","exam-score"),
        el("p",t("Mejor resultado","Best score")+" · "+best+" / "+list.length));
      const actions = el("div",undefined,"exam-actions");
      actions.append(button(t("Otro modelo","Try another model"),()=>start({id,suffix,en,finish,advance,nextLabel,getProgress})),
        button(nextLabel,()=>{dialog.close();advance();},"exam-primary"));
      dialog.append(actions,el("h3",t("Revisa tus respuestas","Review your answers")));
      list.forEach((q,i)=>{
        const ok = q.coding ? verdict.ok : answers[i]===q.correct;
        const row = el("details");
        row.open = !ok;
        row.append(el("summary",(ok ? "✓ " : "✗ ")+(i+1)+". "+q.topic),el("p",q.prompt),el("pre",q.sample));
        if (!ok) row.append(el("strong",t("Tu respuesta","Your answer")),el("pre",answers[i]));
        if (q.coding) row.append(el("pre",verdict.message));
        else row.append(el("strong",t("Respuesta correcta","Correct answer")),el("pre",q.correct),el("p",q.explanation));
        dialog.append(row);
      });
    }
    show();
  }
  return {start,build,grade,size,submitted,canTake,nextStep,unlocked};
})();
