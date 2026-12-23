/* =============================================================================
   PyVenture · app orchestrator
   Manages: setup, menu, lesson screen, theme/lang toggles, profile, progress
   ============================================================================= */
(function(){
  const $ = id => document.getElementById(id);
  const todayKey = () => new Date().toISOString().slice(0,10);

  const STORE = {
    user:   "pv_user",
    prof:   "pv_profile",
    prog:   "pv_progress",
    drafts: "pv_drafts",
    settings:"pv_settings",
  };

  function saveSettings(s){ localStorage.setItem(STORE.settings, JSON.stringify(s)); }
  function loadSettings(){
    try{ return JSON.parse(localStorage.getItem(STORE.settings)||"{}") || {}; }
    catch{ return {}; }
  }

  const state = {
    settings: Object.assign({theme:"dark", lang:"es"}, loadSettings()),
    user: null,
    progress: {},
    drafts: {},
    currentLessonId: null,
    showLessonList: false,
  };

  /* ---------------------- BOOT ---------------------- */
  function init(){
    applyTheme(state.settings.theme);
    applyLang(state.settings.lang);
    state.progress = loadJSON(STORE.prog) || {};
    state.drafts = loadJSON(STORE.drafts) || {};
    // Decide which screen to show
    const profile = loadJSON(STORE.prof);
    if (profile && profile.name){
      state.user = profile;
      showScreen("screen-menu");
      renderMenu();
    } else {
      showSetup();
    }
    bootPythonInBackground();
  }

  function bootPythonInBackground(){
    window.PyRunner.boot().then(()=>{
      const els = document.querySelectorAll("#pyStatus");
      els.forEach(e=>{ e.textContent = window.t ? window.t("pyStatus.ready") : "✅ Python listo"; e.classList.add("ok"); });
    }).catch(err=>{
      const els = document.querySelectorAll("#pyStatus");
      els.forEach(e=>{ e.textContent = (window.t ? window.t("pyStatus.error") : "❌ Python error") + ": " + (err.message || err); e.classList.remove("ok"); });
    });
  }

  function loadJSON(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch{ return null; } }
  function saveJSON(k,v){ localStorage.setItem(k, JSON.stringify(v)); }

  /* ---------------------- SETUP ---------------------- */
  function showSetup(){
    showScreen("screen-setup");
    renderAvatarGrid();
    $("setupLang").value  = state.settings.lang;
    $("setupTheme").value = state.settings.theme;
    setSetupStartEnabled();
  }
  function renderAvatarGrid(){
    const grid = $("avatarGrid");
    grid.innerHTML = "";
    window.AVATARS.forEach((src,i)=>{
      const b = document.createElement("button");
      b.type = "button"; b.dataset.idx = i;
      b.innerHTML = `<img src="${src}" alt="avatar ${i+1}" width="48" height="48">`;
      b.onclick = ()=>{
        grid.querySelectorAll("button").forEach(x=>x.classList.remove("selected"));
        b.classList.add("selected");
        state.pickedAvatar = i;
        setSetupStartEnabled();
      };
      grid.appendChild(b);
    });
    grid.querySelector('button[data-idx="0"]').classList.add("selected");
    state.pickedAvatar = 0;
  }
  function setSetupStartEnabled(){
    const ok = $("setupName").value.trim().length>0 && $("setupLegal").checked;
    $("setupStart").disabled = !ok;
  }
  $("setupName")  .addEventListener("input",  setSetupStartEnabled);
  $("setupLegal") .addEventListener("change", setSetupStartEnabled);
  $("setupLang")  .addEventListener("change", e=>{ state.settings.lang = e.target.value; applyLang(state.settings.lang); saveSettings(state.settings); });
  $("setupTheme") .addEventListener("change", e=>{ state.settings.theme = e.target.value; applyTheme(state.settings.theme); saveSettings(state.settings); });
  $("setupStart").addEventListener("click", ()=>{
    const profile = {
      name: $("setupName").value.trim().slice(0,24),
      avatar: state.pickedAvatar||0,
      joined: todayKey(),
    };
    state.user = profile;
    saveJSON(STORE.prof, profile);
    toast(window.t("toast.welcome", {name:profile.name}));
    showScreen("screen-menu");
    renderMenu();
    bootPythonInBackground();
  });

  /* ---------------------- MENU ---------------------- */
  function renderMenu(){
    $("menuAvatar").src = window.AVATARS[state.user.avatar||0];
    $("menuName").textContent = state.user.name;
    const allXP = computeTotalXP();
    $("menuXp").textContent = allXP;
    $("menuLevel").textContent = 1 + Math.floor(allXP / 100);
    renderModulesGrid();
  }
  function renderModulesGrid(){
    const grid = $("modulesGrid");
    grid.innerHTML = "";
    const lang = state.settings.lang;
    window.MODULES.forEach(mod=>{
      const doneCount = mod.lessons.filter(L=> state.progress[L.id]?.done).length;
      const card = document.createElement("div");
      card.className = "module-card";
      card.innerHTML = `
        <div class="m-head">
          <span class="m-icon">${mod.icon}</span>
          <span class="badge">${doneCount} / ${mod.lessons.length}</span>
        </div>
        <h3>${lang === "en" ? mod.titleEn : mod.title}</h3>
        <div class="m-desc">${lang === "en" ? mod.descEn : mod.desc}</div>
        <div class="m-meta">
          <span>⭐ ${sumXP(mod.lessons)} XP</span>
          <div class="progress-mini"><span style="width:${(100*doneCount/mod.lessons.length).toFixed(0)}%"></span></div>
        </div>`;
      card.onclick = ()=> openLesson(mod.lessons[0].id);
      grid.appendChild(card);
    });
  }
  function sumXP(lessons){ return lessons.reduce((s,L)=>s+L.xp,0); }
  function computeTotalXP(){
    return window.LESSONS.reduce((s,L)=> s + (state.progress[L.id]?.done ? L.xp : 0), 0);
  }

  $("menuContinue").addEventListener("click", ()=>{
    const next = pickNextLesson();
    if (next) openLesson(next.id);
    else toast("🎉 ¡Has terminado todos los módulos!");
  });
  $("menuStart").addEventListener("click", ()=> openLesson(window.LESSONS[0].id));
  $("btnReset").addEventListener("click", ()=>{
    if (confirm(window.t("confirm.reset"))){
      localStorage.removeItem(STORE.prof);
      localStorage.removeItem(STORE.prog);
      state.user = null; state.progress = {};
      showSetup();
      toast(window.t("toast.reset_done"));
    }
  });
  $("btnLang").addEventListener("click",  ()=>toggleLang());
  $("btnTheme").addEventListener("click", ()=>toggleTheme());
  $("btnLang2") && ($("btnLang2").onclick = ()=>toggleLang());
  $("btnTheme2")&& ($("btnTheme2").onclick= ()=>toggleTheme());

  function toggleLang(){
    state.settings.lang = state.settings.lang === "es" ? "en" : "es";
    applyLang(state.settings.lang); saveSettings(state.settings);
    renderMenu();
    if (state.currentLessonId){
      const draft = $("code").value;
      renderLesson(state.currentLessonId);
      $("code").value = draft;
    }
  }
  function toggleTheme(){
    state.settings.theme = state.settings.theme === "light" ? "dark" : "light";
    applyTheme(state.settings.theme); saveSettings(state.settings);
  }

  function pickNextLesson(){
    for (const L of window.LESSONS){
      if (!state.progress[L.id]?.done) return L;
    }
    return null;
  }

  /* ---------------------- LESSON ---------------------- */
  function openLesson(id){
    state.currentLessonId = id;
    state.progress = loadJSON(STORE.prog) || {};
    showScreen("screen-lesson");
    renderSidebar();
    renderLesson(id);
  }

  function renderSidebar(){
    const ul = $("lessonList");
    ul.innerHTML = "";
    ul.classList.toggle("collapsed", !state.showLessonList);
    $("btnToggleLessons").textContent = window.t(state.showLessonList ? "lesson.hide_lessons" : "lesson.show_lessons");
    const lang = state.settings.lang;
    window.LESSONS.forEach(L=>{
      const li = document.createElement("div");
      li.className = "lesson-item" + (L.id===state.currentLessonId?" active":"") + (state.progress[L.id]?.done?" done":"");
      const title = L.title?.[lang] || L.title;
      li.innerHTML = `<div class="num">${state.progress[L.id]?.done ? "✓" : ""}</div>
        <div><div class="title">${title}</div><div class="xp">⭐ ${L.xp} XP${L.exam ? " · " + window.t("ui.exam") : ""}</div></div>`;
      li.onclick = ()=> renderLesson(L.id);
      ul.appendChild(li);
    });
    $$progressUI();
    $("lessonAvatar").src = window.AVATARS[state.user.avatar||0];
    $("lessonName").textContent = state.user.name;
    $("lessonXp").textContent = computeTotalXP();
  }
  function $$progressUI(){
    const done = window.LESSONS.filter(L=> state.progress[L.id]?.done).length;
    $("barFill").style.width = (100*done/window.LESSONS.length).toFixed(1) + "%";
    $("progText").textContent = `${done} / ${window.LESSONS.length}`;
    const lastVisit = state.progress._lastVisit || {};
    $("streakChip").textContent = "🔥 " + (lastVisit.streak||0);
  }

  function renderLesson(id){
    state.currentLessonId = id;
    const L = window.LESSONS.find(x=>x.id===id);
    if (!L) return;
    const lang = state.settings.lang;
    $("lessonTitle").textContent = (L.title?.[lang] || L.title) + (L.exam ? "  ·  " + window.t("ui.exam") : "");
    $("theory").innerHTML = lang === "en" ? (L.theoryEn || L.theory || "") : (L.theory || "");
    $("exerciseBox").innerHTML = lang === "en" ? (L.exerciseEn || L.exercise || "") : (L.exercise || "");
    const draft = state.drafts[id];
    $("code").value = draft?.code ?? ((lang === "en" ? L.starterEn : L.starter) || L.starter || "");
    $("stdin").value = draft?.stdin || "";
    updateInputBox();
    $("code").placeholder = "# " + (lang==="es" ? "Escribe tu código aquí y pulsa ▶ Ejecutar" : "Type your code and press ▶ Run");
    $("output").textContent = window.t("out.ready");
    $("output").className = "out";
    $("checkBar").style.display = "none";
    $("checkBar").innerHTML = "";
    $("hintInline").style.display = "none";
    renderSidebar();
  }

  /* Run user code — the previously-broken button */
  async function onRun(){
    const code = $("code").value;
    if (!code.trim()) { toast(state.settings.lang==="en"?"Type some code first.":"Escribe algo de código antes de ejecutar."); return; }
    $("output").className = "out";
    $("output").textContent = window.t("out.running");
    let r;
    const inputs = $("stdin").value === "" ? [] : $("stdin").value.split(/\r?\n/);
    try { r = await window.PyRunner.run(code, inputs); }
    catch (err) { r = { error: err.message || String(err), output: "" }; }
    $("output").className = "out " + (r.error ? "err" : "ok");
    const banner = r.error ? `❌ ${r.error}` : "✅ OK";
    $("output").textContent = `${banner}\n${r.output}`.trim();
  }
  async function onCheck(){
    const code = $("code").value;
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    $("checkBar").style.display = "flex";
    $("checkBar").innerHTML = "";
    let inputs = [];
    let setupPy = "";
    let allOK = true;

    // Run each check independently
    for (const c of L.checks){
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = "⏳ " + c.label;
      $("checkBar").appendChild(chip);

      // Extract inputs from c.setup string
      inputs = [];
      setupPy = "";
      if (c.setup){
        const m = c.setup.match(/_INPUTS\s*=\s*\[(.*?)\]/s);
        if (m){
          const items = Array.from(m[1].matchAll(/'([^']*)'|"([^"]*)"/g)).map(x=>x[1]||x[2]);
          inputs = items;
          setupPy = c.setup.replace(/_INPUTS\s*=\s*\[.*?\]/s, "_INPUTS = []");
        }
      }
      const userCopy = code;     // we re-exec this inside an isolated namespace
      const r = await window.PyRunner.runCheck(setupPy, c.py, inputs, userCopy);
      chip.className = "chip " + (r.ok ? "pass" : "fail");
      chip.textContent = (r.ok ? "✓ " : "✗ ") + c.label +
        (r.ok ? "" : " — " + r.detail.replace(/^FAIL:/,""));

      if (!r.ok) allOK = false;
    }

    if (allOK){
      if (!state.progress[L.id]){
        state.progress[L.id] = { done:true, when: Date.now() };
        state.progress._lastVisit = state.progress._lastVisit || { streak:0, last:todayKey() };
        const today = todayKey();
        if (state.progress._lastVisit.last !== today){
          state.progress._lastVisit.streak = (state.progress._lastVisit.streak||0)+1;
          state.progress._lastVisit.last = today;
        }
        saveJSON(STORE.prog, state.progress);
        toast(window.t("toast.xp",{xp:L.xp}));
        renderSidebar();
      } else {
        toast(window.t("toast.all_pass"));
      }
    } else {
      toast(window.t("toast.fail"));
    }
  }
  function onHint(){
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    const hint = state.settings.lang === "en" ? (L.hintEn || L.hint) : L.hint;
    $("hintInline").style.display = "inline-block";
    $("hintInline").textContent = "💡 " + hint;
    toast(window.t("toast.hint",{hint}));
  }
  function onSolution(){
    if (!confirm(window.t("confirm.solution"))) return;
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    $("code").value = L.solution;
    toast(window.t("toast.solution"));
  }
  function onReset(){
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    $("code").value = (state.settings.lang === "en" ? L.starterEn : L.starter) || L.starter || "";
    $("stdin").value = "";
    delete state.drafts[L.id];
    saveJSON(STORE.drafts, state.drafts);
    updateInputBox();
    $("output").textContent = window.t("out.ready");
  }
  function updateInputBox(){
    $("stdinBox").hidden = !/(^|\W)input\s*\(/m.test($("code").value);
  }
  function saveCurrentDraft(){
    if (!state.currentLessonId) return;
    state.drafts[state.currentLessonId] = { code: $("code").value, stdin: $("stdin").value };
    saveJSON(STORE.drafts, state.drafts);
  }
  function onMenu(){
    showScreen("screen-menu");
    renderMenu();
  }
  function toggleSidebar(){
    document.querySelector(".sidebar").classList.toggle("collapsed");
  }
  $("btnToggleLessons").addEventListener("click", ()=>{
    state.showLessonList = !state.showLessonList;
    $("lessonList").classList.toggle("collapsed", !state.showLessonList);
    $("btnToggleLessons").textContent = window.t(state.showLessonList ? "lesson.hide_lessons" : "lesson.show_lessons");
  });

  // Wire lesson screen buttons
  $("runBtn").onclick   = onRun;
  $("checkBtn").onclick = onCheck;
  $("hintBtn").onclick  = onHint;
  $("solBtn").onclick   = onSolution;
  $("resetBtn").onclick = onReset;
  $("btnMenu") && ($("btnMenu").onclick  = toggleSidebar);
  $("btnMenu2").onclick = onMenu;

  // ⌘+Enter to run while in textarea
  $("code").addEventListener("keydown", e=>{
    if (e.key === "Tab"){ e.preventDefault(); insertTab(); }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); onRun(); }
  });
  $("code").addEventListener("input", ()=>{ updateInputBox(); saveCurrentDraft(); });
  $("stdin").addEventListener("input", saveCurrentDraft);
  function insertTab(){
    const ta = $("code"), s = ta.selectionStart, en = ta.selectionEnd;
    ta.value = ta.value.slice(0,s) + "    " + ta.value.slice(en);
    ta.selectionStart = ta.selectionEnd = s + 4;
  }

  /* ---------------------- UTILS ---------------------- */
  function showScreen(id){
    document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo(0,0);
  }
  function applyTheme(t){
    document.documentElement.dataset.theme = t;
  }
  function applyLang(l){
    window.applyI18n(l);
  }
  function toast(msg){
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(()=>t.classList.remove("show"), 2200);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
