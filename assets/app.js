/* =============================================================================
   PyVenture · app orchestrator
   Manages: setup, menu, lesson screen, theme/lang toggles, profile, progress
   ============================================================================= */
(function(){
  // Keep the editor and its event handlers outside the page until a lesson opens.
  const lessonTemplate = document.getElementById("lessonTemplate");
  const lessonView = document.importNode(lessonTemplate.content, true);
  const $ = id => document.getElementById(id) || lessonView.getElementById(id);
  const account = window.PVAccount;
  if (!account) {
    $("setupInfo").textContent = "No se pudo cargar el acceso. Recarga la página. / Reload to sign in.";
    return;
  }
  const todayKey = () => new Date().toISOString().slice(0,10);

  const STORE = {
    legacyOwner: "pv_legacy_owner",
    prof:   "pv_profile",
    profiles: "pv_profiles",
    prog:   "pv_progress",
    drafts: "pv_drafts",
    history: "pv_work_history",
    settings:"pv_settings",
  };

  function saveSettings(s){ try { localStorage.setItem(STORE.settings, JSON.stringify(s)); } catch { toast(tr("No se pudieron guardar las preferencias.", "Could not save preferences.")); } }
  function loadSettings(){
    try{ return JSON.parse(localStorage.getItem(STORE.settings)||"{}") || {}; }
    catch{ return {}; }
  }

  const state = {
    settings: Object.assign({theme:"dark", lang:"es"}, loadSettings()),
    user: null,
    progress: {},
    drafts: {},
    history: {},
    busy: false,
    currentLessonId: null,
    showLessonList: true,
  };

  let pendingPreferences = false;
  function syncPreferences(){
    if (state.busy) { pendingPreferences = true; return; }
    pendingPreferences = false;
    if (state.currentLessonId) saveCurrentDraft();
    state.settings = Object.assign({theme:"dark", lang:"es"}, loadSettings());
    applyTheme(state.settings.theme);
    applyLang(state.settings.lang);
    if (state.user) {
      renderMenu();
      if (state.currentLessonId) renderLesson(state.currentLessonId);
    } else {
      $("setupLang").value = state.settings.lang;
      $("setupTheme").value = state.settings.theme;
    }
  }
  window.addEventListener("storage", event => {
    if (!account && event.key === STORE.prof && event.newValue !== event.oldValue) {
      setRoute(null, true);
      location.reload();
      return;
    }
    if (event.key === STORE.settings) syncPreferences();
  });

  /* ---------------------- BOOT ---------------------- */
  function init(){
    applyTheme(state.settings.theme);
    applyLang(state.settings.lang);
    if (account) {
      showSetup();
      const saved = profiles();
      const current = loadJSON(STORE.prof);
      if (current?.name && !findProfile(current.name)) {
        saved.push({...current,suffix:current.suffix ?? originalSuffix(current.name)});
      }
      account.start(profile=>{
        loadProfile(profile);
        showScreen("screen-menu");
        renderMenu();
        syncRoute();
        bootPythonInBackground();
      }, saved);
      return;
    }
    // Decide which screen to show
    const profile = loadJSON(STORE.prof);
    if (profile && profile.name && loadProfile(profile)){
      showScreen("screen-menu");
      renderMenu();
      syncRoute();
    } else {
      showSetup();
    }
    bootPythonInBackground();
  }

  // Refresh from other devices when returning to the menu, without interrupting an exercise.
  window.addEventListener("focus", async ()=>{
    if (!account || !state.user || !$("screen-menu").classList.contains("active")) return;
    if (await account.queue() && $("screen-menu").classList.contains("active")) {
      state.progress = loadJSON(STORE.prog) || state.progress;
      renderMenu();
    }
  });

  function bootPythonInBackground(){
    window.PyRunner.boot().then(()=>{
      $("pyStatus").textContent = window.t("pyStatus.ready");
      $("pyStatus").classList.add("ok");
    }).catch(err=>{
      $("pyStatus").textContent = window.t("pyStatus.error") + ": " + (err.message || err);
      $("pyStatus").classList.remove("ok");
    });
  }

  function loadJSON(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch{ return null; } }
  function saveJSON(k,v){
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch {
      toast(tr("No hay espacio para guardar los datos locales.", "Could not save local data."));
      return false;
    }
  }

  /* ---------------------- SETUP ---------------------- */
  const normalizeName = name => name.trim().normalize("NFC").toLowerCase();
  const profiles = () => loadJSON(STORE.profiles) || [];
  const findProfile = name => profiles().find(p => normalizeName(p.name) === normalizeName(name));

  // Keep the storage suffix fixed across name changes, including legacy profiles.
  function originalSuffix(name){
    const owner = loadJSON(STORE.legacyOwner);
    return !owner || owner === name.trim().toLowerCase() ? "" : ":" + name.trim().toLowerCase();
  }
  function saveProfile(profile){
    const previous = profiles();
    const others = previous.filter(p => p.suffix !== profile.suffix);
    if (!saveJSON(STORE.profiles, [...others, profile])) return false;
    if (saveJSON(STORE.prof, profile)) return true;
    saveJSON(STORE.profiles, previous);
    return false;
  }
  function loadProfile(profile){
    if (profile.suffix === undefined) {
      if (!loadJSON(STORE.legacyOwner)) saveJSON(STORE.legacyOwner, profile.name.trim().toLowerCase());
      let suffix = originalSuffix(profile.name);
      if (profiles().some(p => p.suffix === suffix)) suffix = "@" + crypto.randomUUID();
      profile = {...profile, suffix};
      if (!saveProfile(profile)) return false;
    }
    state.user = profile;
    const suffix = profile.suffix;
    STORE.days = "pv_practice_days" + suffix;
    STORE.prog = "pv_progress" + suffix;
    STORE.drafts = "pv_drafts" + suffix;
    STORE.history = "pv_work_history" + suffix;
    state.progress = loadJSON(STORE.prog) || {};
    state.drafts = loadJSON(STORE.drafts) || {};
    state.history = loadJSON(STORE.history) || {};
    const days = new Set(loadJSON(STORE.days) || []);
    for (const item of [...Object.values(state.progress), ...Object.values(state.history).flat()]) {
      if (item?.when && (item.done || item.kind === "run" || item.kind === "check")) {
        days.add(localDay(item.when));
      }
    }
    saveJSON(STORE.days, [...days]);
    // Los borradores anteriores siguen disponibles como primera copia recuperada.
    for (const [id, draft] of Object.entries(state.drafts)) {
      if (!state.history[id] && draft && typeof draft.code === "string") {
        state.history[id] = [{kind:"legacy", code:draft.code, stdin:draft.stdin || "", when:null}];
      }
    }
    return true;
  }
  function showSetup(){
    showScreen("screen-setup");
    renderAvatarGrid($("avatarGrid"), 0);
    $("setupLang").value  = state.settings.lang;
    $("setupTheme").value = state.settings.theme;
    setSetupStartEnabled();
  }
  function renderAvatarGrid(grid, selected){
    grid.replaceChildren();
    function select(i){
      grid.dataset.avatar = i;
      for (const button of grid.children){
        const active = Number(button.dataset.idx) === i;
        button.classList.toggle("selected", active);
        button.setAttribute("aria-pressed", String(active));
      }
      if (grid.id === "profileGrid") $("profileAvatar").src = window.AVATARS[i];
    }
    window.AVATARS.forEach((src,i)=>{
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.idx = i;
      b.innerHTML = `<img src="${src}" alt="avatar ${i+1}" width="48" height="48">`;
      b.onclick = () => select(i);
      grid.appendChild(b);
    });
    select(selected);
  }
  function setSetupStartEnabled(){
    const ok = $("setupName").value.trim().length>0 && $("setupLegal").checked;
    $("setupStart").disabled = !ok;
  }
  $("setupName")  .addEventListener("input",  setSetupStartEnabled);
  $("setupLegal") .addEventListener("change", setSetupStartEnabled);
  $("setupLang")  .addEventListener("change", e=>{ state.settings.lang = e.target.value; applyLang(state.settings.lang); saveSettings(state.settings); });
  $("setupTheme") .addEventListener("change", e=>{ state.settings.theme = e.target.value; applyTheme(state.settings.theme); saveSettings(state.settings); });
  if (!account) $("setupStart").addEventListener("click", ()=>{
    const name = $("setupName").value.trim().slice(0,24);
    const profile = findProfile(name) || {
      name,
      avatar: Number($("avatarGrid").dataset.avatar),
      joined: todayKey(),
    };
    if (profile.suffix !== undefined && !saveJSON(STORE.prof, profile)) return;
    if (!loadProfile(profile)) return;
    toast(window.t("toast.welcome", {name:profile.name}));
    showScreen("screen-menu");
    renderMenu();
    syncRoute();
    bootPythonInBackground();
  });

  function localDay(timestamp){
    const date = new Date(timestamp);
    return new Date(timestamp - date.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  }
  function showProfile(){
    const xp = computeTotalXP();
    $("profileLevel").textContent = 1 + Math.floor(xp / 100);
    $("profileXp").textContent = xp;
    $("practiceDays").textContent = (loadJSON(STORE.days) || []).length;
    $("profileDisplay").textContent = $("profileName").value = state.user.name;
    $("profileError").textContent = "";
    renderAvatarGrid($("profileGrid"), state.user.avatar || 0);
    showScreen("screen-profile");
    $("profileTitle").focus();
  }
  function confirmProfile(remove){
    const dialog = $("confirmProfile");
    const accept = $("acceptDanger");
    const cancel = $("cancelDanger");
    const label = window.t(remove ? "profile.delete" : "profile.reset");
    $("dangerTitle").textContent = label+" · "+state.user.name;
    $("dangerText").textContent = (remove ?
      tr("Se eliminará este perfil y todo su progreso.", "This profile and all its progress will be deleted.") :
      tr("Conservarás el nombre y el avatar. Se borrarán las lecciones completadas, los XP, los exámenes y los días de práctica.", "You will keep the name and avatar. Completed lessons, XP, exams and practice days will be cleared.")) +
      tr(" También se borrarán los borradores y el historial de este perfil en este navegador. La cuenta y los demás perfiles se conservan. No se puede deshacer.",
         " This profile’s drafts and history in this browser will also be cleared. Your account and other profiles will remain. This cannot be undone.");
    $("dangerError").textContent = "";
    accept.textContent = label;
    cancel.onclick = ()=>dialog.close();
    dialog.oncancel = e=>{if(accept.disabled) e.preventDefault();};
    accept.onclick = async ()=>{
      accept.disabled = cancel.disabled = true;
      try { await account.clearProfile(remove); }
      catch {
        $("dangerError").textContent = tr("No se pudo confirmar el cambio. Recarga la página y comprueba el perfil.","Could not confirm the change. Reload and check your profile.");
        accept.disabled = cancel.disabled = false;
      }
    };
    dialog.showModal();
  }
  $("resetProgress").onclick = ()=>confirmProfile(false);
  $("deleteProfile").onclick = ()=>confirmProfile(true);
  $("profileName").oninput = () => {
    $("profileError").textContent = "";
    $("profileDisplay").textContent = $("profileName").value.trim() || state.user.name;
  };
  $("profileForm").onsubmit = async event => {
    event.preventDefault();
    const name = $("profileName").value.trim();
    if (!name) {
      $("profileError").textContent = tr("Escribe un nombre.", "Enter a name.");
      $("profileName").focus();
      return;
    }
    if (account){
      const button = $("profileForm").querySelector("button[type=submit]");
      button.disabled = true;
      try {
        state.user = await account.sync({name,avatar:Number($("profileGrid").dataset.avatar)});
        state.progress = loadJSON(STORE.prog) || {};
        setRoute(null,true);
        onMenu(false);
        toast(window.t("profile.saved"));
      } catch (error) {
        $("profileError").textContent = error.code === "23505" ? window.t("profile.taken") : tr("No se pudo guardar. Vuelve a intentarlo.","Could not save. Try again.");
      } finally { button.disabled = false; }
      return;
    }
    const existing = findProfile(name);
    const suffix = originalSuffix(name);
    const reserved = !profiles().some(p => p.suffix === suffix) &&
      (!suffix || ["pv_progress","pv_drafts","pv_work_history"].some(key => loadJSON(key + suffix)));
    if ((existing && existing.suffix !== state.user.suffix) || (!existing && reserved)){
      $("profileError").textContent = window.t("profile.duplicate");
      $("profileName").focus();
      return;
    }
    const profile = {...state.user, name, avatar: Number($("profileGrid").dataset.avatar)};
    if (!saveProfile(profile)) return;
    state.user = profile;
    setRoute(null, true);
    onMenu(false);
    toast(window.t("profile.saved"));
  };

  /* ---------------------- MENU ---------------------- */
  function renderMenu(){
    $("menuAvatar").src = window.AVATARS[state.user.avatar||0];
    $("menuName").textContent = state.user.name;
    const allXP = computeTotalXP();
    $("menuXp").textContent = allXP;
    $("menuLevel").textContent = 1 + Math.floor(allXP / 100);
    renderModulesGrid();
    const pending = pickNextLesson();
    const ready = !pending;
    $("finalExam").disabled = !ready;
    $("finalExam").textContent = ready ? examLabel("final") :
      tr("Examen final · Completa las actividades y sus exámenes", "Final exam · Complete all activities and their exams");
    const action = $("menuContinue").querySelector("span");
    if (ready) action.textContent = tr("Examen final","Final exam");
    else if (needsExam(pending)) action.textContent = tr("Examen pendiente","Pending exam");
    else action.textContent = window.t(allXP ? "menu.continue" : "menu.start");
  }
  function tr(es, en){ return state.settings.lang === "en" ? en : es; }
  function needsExam(lesson){
    return !!state.progress[lesson.id]?.done && state.progress._exams?.[lesson.id] == null;
  }
  function isUnlocked(id){
    const index = window.LESSONS.findIndex(l=>l.id===id);
    return index>=0 && window.LESSONS.slice(0,index).every(l=>
      state.progress[l.id]?.done && (l.moduleId===window.LESSONS[index].moduleId || !needsExam(l)));
  }
  function pendingAtBoundary(index){
    const lesson = window.LESSONS[index];
    if (lesson.moduleId===window.LESSONS[index+1]?.moduleId) return null;
    return window.LESSONS.find(l=>l.moduleId===lesson.moduleId && needsExam(l));
  }
  function renderModulesGrid(){
    const grid = $("modulesGrid");
    grid.replaceChildren();
    const lang = state.settings.lang;
    const done = window.LESSONS.filter(L => state.progress[L.id]?.done).length;
    $("menuProgress").textContent = window.t("journey.progress", {done, total:window.LESSONS.length});
    $("menuProgressFill").style.width = (100 * done / window.LESSONS.length) + "%";
    window.MODULES.forEach((mod, index) => {
      const completed = mod.lessons.filter(L => state.progress[L.id]?.done).length;
      const available = mod.lessons.filter(L => isUnlocked(L.id));
      const card = document.createElement(available.length ? "details" : "div");
      card.className = "module-card" + (available.length ? "" : " locked");
      const head = document.createElement(available.length ? "summary" : "div");
      head.className = "module-summary";
      const icon = document.createElement("span");
      icon.className = "module-icon";
      icon.textContent = available.length ? mod.icon : "🔒";
      const label = document.createElement("span");
      label.className = "module-label";
      const number = document.createElement("small");
      number.textContent = window.t("ui.module") + " " + String(index + 1).padStart(2, "0");
      const title = document.createElement("strong");
      title.textContent = available.length ? (lang === "en" ? mod.titleEn : mod.title) : tr("Bloqueado", "Locked");
      label.append(number, title);
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = completed + " / " + mod.lessons.length;
      head.append(icon, label, badge);
      card.append(head);
      if (available.length) {
        const desc = document.createElement("p");
        desc.className = "m-desc";
        desc.textContent = lang === "en" ? mod.descEn : mod.desc;
        const list = document.createElement("div");
        list.className = "module-lessons";
        available.forEach(L => {
          const button = document.createElement("button");
          button.className = "module-lesson";
          const marker = document.createElement("span");
          marker.className = "lesson-marker";
          marker.textContent = state.progress[L.id]?.done ? "✓" : String(mod.lessons.indexOf(L) + 1).padStart(2, "0");
          const name = document.createElement("span");
          name.textContent = lang === "en" ? L.titleEn : L.title;
          const arrow = document.createElement("span");
          arrow.className = "lesson-arrow";
          arrow.textContent = needsExam(L) ? tr("Examen pendiente", "Pending exam") : state.progress[L.id]?.done ? tr("Repasar ↗", "Review ↗") : "↗";
          button.append(marker, name, arrow);
          button.addEventListener("click", () => openLesson(L.id));
          list.append(button);
        });
        card.append(desc, list);
      }
      grid.append(card);
    });
  }
  function sumXP(lessons){ return lessons.reduce((s,L)=>s+L.xp,0); }
  function examLabel(id){
    const final = id === "final";
    const title = final ? tr("Examen final","Final exam") : tr("Examen de lección","Lesson exam");
    const best = state.progress._exams?.[final ? "finalWritten" : id];
    const previous = state.progress._exams?.final;
    if (final && best==null && previous!=null) return title + tr(" · Nota anterior "," · Previous score ") + previous + "/" + window.LESSONS.length;
    return title + " · " + (best == null ? (final ? window.LESSONS.length+1 : 3) + tr(" preguntas"," questions") :
      tr("Mejor ","Best ") + best + "/" + (final ? window.LESSONS.length+1 : 3));
  }
  function examButtons(index){
    const id = window.LESSONS[index].id;
    const next = window.LESSONS[index+1];
    $("lessonExam").hidden = !state.progress[id]?.done;
    $("lessonExam").textContent = examLabel(id);
    const pending = pendingAtBoundary(index);
    $("examPending").hidden = !state.progress[id]?.done || (!pending && !needsExam(window.LESSONS[index]));
    $("examPending").textContent = pending ?
      tr("Antes de avanzar, entrega el examen de «"+pending.title+"».","Before moving on, submit the exam for “"+pending.titleEn+"”.") :
      tr("Entrega este examen antes de terminar el módulo.","Submit this exam before leaving the module.");
    $("nextLesson").hidden = pending?.id === id;
    if (pending) {
      $("nextLesson").textContent = tr("Ir al pendiente →","Go to pending exam →");
      $("nextLesson").disabled = false;
      return;
    }
    $("nextLesson").disabled = next ? !isUnlocked(next.id) : !!pickNextLesson();
    $("nextLesson").textContent = next ? window.t("journey.next") : tr("Examen final →","Final exam →");
  }
  function takeExam(id){
    const final = id === "final";
    if (state.busy || !state.user || (final ? !!pickNextLesson() : !state.progress[id]?.done)) return;
    $("modulesDialog").close();
    const index = window.LESSONS.findIndex(l=>l.id===id);
    const next = window.LESSONS[index+1];
    const pending = final ? null : window.LESSONS.find(l=>l.id!==id &&
      l.moduleId===window.LESSONS[index].moduleId && needsExam(l));
    const atEnd = !final && next?.moduleId!==window.LESSONS[index].moduleId;
    window.PVExam.start({
      id, suffix:state.user.suffix, en:state.settings.lang==="en",
      finish(score){
        state.progress = loadJSON(STORE.prog) || state.progress;
        const best = state.progress._exams ||= {};
        const scoreKey = final ? "finalWritten" : id;
        best[scoreKey] = Math.max(best[scoreKey] ?? 0,score);
        saveJSON(STORE.prog,state.progress);
        const days = new Set(loadJSON(STORE.days) || []);
        days.add(localDay(Date.now()));
        saveJSON(STORE.days,[...days]);
        account.queue();
        if (!final) { examButtons(index); renderSidebar(); }
        else renderMenu();
        return best[scoreKey];
      },
      nextLabel:final ? tr("Volver al menú","Back to menu") : atEnd && pending ? tr("Examen pendiente","Pending exam") : next ?
        tr("Siguiente lección","Next lesson") : tr("Examen final","Final exam"),
      advance(){
        if (final) onMenu();
        else if (atEnd && pending) { openLesson(pending.id); takeExam(pending.id); }
        else if (next) openLesson(next.id);
        else takeExam("final");
      }
    });
  }
  $("lessonExam").onclick = ()=>takeExam(state.currentLessonId);
  $("finalExam").onclick = ()=>takeExam("final");

  function computeTotalXP(){
    return window.LESSONS.reduce((s,L)=> s + (state.progress[L.id]?.done ? L.xp : 0), 0);
  }

  $("menuContinue").addEventListener("click", ()=>{
    const next = pickNextLesson();
    if (next) { openLesson(next.id); if (needsExam(next)) takeExam(next.id); }
    else takeExam("final");
  });
  $("showModules").onclick = () => $("modulesDialog").showModal();
  $("switchProfile").onclick = $("profileSwitch").onclick = async () => {
    if (!await account.queue() &&
        !confirm(tr("Hay cambios pendientes en este dispositivo. ¿Cambiar de perfil igualmente?", "Unsynced changes on this device. Switch anyway?"))) return;
    account.switchProfile();
  };
  $("btnLogout").onclick = async () => {
    if (account) {
      if (!await account.queue() &&
          !confirm(tr("Hay cambios locales sin sincronizar. ¿Cerrar sesión igualmente?", "Unsynced changes remain on this device. Sign out anyway?"))) return;
      return account.logout();
    }
    localStorage.removeItem(STORE.prof);
    setRoute(null, true);
    location.reload();
  };
  $("btnLang").addEventListener("click",  ()=>toggleLang());
  $("btnTheme").addEventListener("click", ()=>toggleTheme());
  $("btnLang2") && ($("btnLang2").onclick = ()=>toggleLang());
  $("btnTheme2")&& ($("btnTheme2").onclick= ()=>toggleTheme());

  function toggleLang(){
    if (state.busy) return;
    state.settings.lang = state.settings.lang === "es" ? "en" : "es";
    applyLang(state.settings.lang); saveSettings(state.settings);
    renderMenu();
    if (state.currentLessonId){
      saveCurrentDraft();
      renderLesson(state.currentLessonId);
    }
  }
  function toggleTheme(){
    state.settings.theme = state.settings.theme === "light" ? "dark" : "light";
    applyTheme(state.settings.theme); saveSettings(state.settings);
  }

  function pickNextLesson(){
    for (const mod of window.MODULES){
      const outstanding = mod.lessons.find(l=>!state.progress[l.id]?.done) || mod.lessons.find(needsExam);
      if (outstanding) return outstanding;
    }
    return null;
  }

  /* ---------------------- LESSON ---------------------- */
  function setRoute(id, replace = false){
    const url = id ? "#leccion/" + encodeURIComponent(id) : location.pathname + location.search;
    if (replace) history.replaceState(null, "", url);
    else if (location.hash !== (id ? "#leccion/" + encodeURIComponent(id) : "")) history.pushState(null, "", url);
  }
  function openLesson(id, updateRoute = true){
    if (state.busy || !state.user || !isUnlocked(id)) return;
    if (state.currentLessonId) saveCurrentDraft();
    state.currentLessonId = id;
    state.progress = loadJSON(STORE.prog) || {};
    $("screen-lesson").classList.remove("show-sidebar");
    $("btnSidebarMobile").setAttribute("aria-expanded", "false");
    $("modulesDialog").close();
    showScreen("screen-lesson");
    renderLesson(id);
    $("screen-lesson").querySelector(".main").scrollTop = 0;
    if (updateRoute) setRoute(id);
  }
  function syncRoute(){
    $("examDialog").close();
    if (!state.user) return;
    const match = location.hash.match(/^#leccion\/([^/]+)$/);
    let id = "";
    try { id = match ? decodeURIComponent(match[1]) : ""; } catch {}
    if (state.busy) { if (state.currentLessonId) setRoute(state.currentLessonId, true); return; }
    if (location.hash === "#perfil") {
      if (state.currentLessonId) onMenu(false);
      if (!$("screen-profile").classList.contains("active")) showProfile();
      return;
    }
    if (id && isUnlocked(id)) {
      if (state.currentLessonId !== id) openLesson(id, false);
    } else {
      if (location.hash) setRoute(null, true);
      if (state.currentLessonId || $("screen-profile").classList.contains("active")) onMenu(false);
    }
  }
  window.addEventListener("popstate", syncRoute);
  window.addEventListener("hashchange", syncRoute);

  function renderSidebar(){
    const list = $("lessonList");
    list.replaceChildren();
    list.classList.toggle("collapsed", !state.showLessonList);
    $("btnToggleLessons").textContent = window.t(state.showLessonList ? "lesson.hide_lessons" : "lesson.show_lessons");
    const lang = state.settings.lang;
    window.MODULES.forEach((mod, index) => {
      const available = mod.lessons.filter(L => isUnlocked(L.id));
      if (!available.length) return;
      const group = document.createElement("details");
      group.className = "sidebar-group";
      group.open = mod.lessons.some(L => L.id === state.currentLessonId);
      const heading = document.createElement("summary");
      heading.textContent = String(index + 1).padStart(2, "0") + " · " + (lang === "en" ? mod.titleEn : mod.title);
      group.append(heading);
      available.forEach(L => {
        const button = document.createElement("button");
        button.className = "lesson-item" + (L.id === state.currentLessonId ? " active" : "") + (state.progress[L.id]?.done ? " done" : "");
        if (L.id === state.currentLessonId) button.setAttribute("aria-current", "step");
        const marker = document.createElement("span");
        marker.className = "num";
        marker.textContent = needsExam(L) ? "!" : state.progress[L.id]?.done ? "✓" : "·";
        if(needsExam(L)) button.title = tr("Examen pendiente","Pending exam");
        const title = document.createElement("span");
        title.className = "title";
        title.textContent = lang === "en" ? L.titleEn : L.title;
        button.append(marker, title);
        button.addEventListener("click", () => goLesson(L.id));
        group.append(button);
      });
      list.append(group);
    });
    $$progressUI();
    $("lessonAvatar").src = window.AVATARS[state.user.avatar || 0];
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
    invalidateRun();
    state.currentLessonId = id;
    const L = window.LESSONS.find(x=>x.id===id);
    if (!L) return;
    const lang = state.settings.lang;
    const index = window.LESSONS.findIndex(x => x.id === id);
    const moduleIndex = window.MODULES.findIndex(m => m.id === L.moduleId);
    $("lessonTitle").textContent = (lang === "en" ? L.titleEn : L.title);
    $("lessonMeta").textContent = window.t("ui.module") + " " + String(moduleIndex + 1).padStart(2, "0") + " · " + (index + 1) + " / " + window.LESSONS.length;
    const note = window.LESSON_NOTES[L.id];
    $("lessonNote").textContent = note ? note[lang === "en" ? 1 : 0] : "";
    const brief = $("lessonNote").parentElement;
    if (brief.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      brief.getAnimations().forEach(animation => animation.cancel());
      brief.animate([
        {opacity:0, transform:"perspective(800px) translateY(8px) rotateX(5deg)"},
        {opacity:1, transform:"perspective(800px) translateY(0) rotateX(0)"}
      ], {duration:320, easing:"ease-out"});
    }
    $("prevLesson").disabled = index === 0;
    examButtons(index);
    renderHistory(id);
    $("theory").innerHTML = lang === "en" ? (L.theoryEn || L.theory || "") : (L.theory || "");
    const english = window.LESSON_ENGLISH[L.id];
    if (L.task) {
      const box = $("exerciseBox");
      const heading = document.createElement("div");
      heading.className = "ex-title";
      heading.textContent = L.id==="m8_e1" ? tr("Proyecto final","Final project") :
        L.exam ? tr("Examen","Exam") : tr("Ejercicio","Challenge");
      const instruction = document.createElement("p");
      instruction.textContent = L.task[lang==="en" ? 1 : 0];
      box.replaceChildren(heading,instruction);
      if (L.values) {
        const table = document.createElement("table");
        table.className = "exercise-values";
        const head = table.createTHead().insertRow();
        for (const title of [L.id==="m8_e1" ? tr("Clave","Key") : "Variable",tr("Valor inicial","Starting value")]){
          const th = document.createElement("th");
          th.scope = "col";
          th.textContent = title;
          head.append(th);
        }
        const body = table.createTBody();
        for (const [key,value] of Object.entries(L.values)){
          const row = body.insertRow();
          for (const item of [key,value]){
            const code = document.createElement("code");
            code.textContent = item;
            row.insertCell().append(code);
          }
        }
        box.append(table);
      }
      if (L.expected) {
        const label = document.createElement("strong");
        label.textContent = tr("Salida esperada","Expected output");
        const pre = document.createElement("pre");
        pre.textContent = L.expected;
        box.append(label,pre);
      }
    } else if (lang === "en" && english) {
      const heading = document.createElement("div");
      heading.className = "ex-title";
      heading.textContent = L.id==="m8_e1" ? "Final project" : L.exam ? "🎯 Exam" : "🎯 Challenge";
      const instructions = document.createElement("p");
      instructions.textContent = english[0];
      $("exerciseBox").replaceChildren(heading, instructions);
    } else {
      $("exerciseBox").innerHTML = L.exercise || "";
    }
    const sample = L.checks.find(c=>c.setup)?.setup.match(/_INPUTS\s*=\s*(\[[^\]]+\])/);
    if (sample) {
      const title = document.createElement("strong");
      title.textContent = tr("Ejemplo de entrada · un dato por línea","Sample input · one value per line");
      const data = document.createElement("pre");
      data.textContent = JSON.parse(sample[1]).join("\n");
      $("exerciseBox").append(title,data);
    }
    const taskTitle = $("exerciseBox").querySelector(".ex-title");
    if (taskTitle) taskTitle.textContent = taskTitle.textContent.replace(/^🎯\s*/, "");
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

  function recordWork(id, kind, code, stdin, result){
    const when = Date.now();
    if (kind === "run" || kind === "check"){
      const days = new Set(loadJSON(STORE.days) || []);
      days.add(localDay(when));
      saveJSON(STORE.days, [...days]);
      if (account) account.queue();
    }
    const entries = state.history[id] || [];
    entries.unshift({kind, code, stdin, result: String(result || "").slice(0, 3000), when});
    state.history[id] = entries.slice(0, 10);
    try { saveJSON(STORE.history, state.history); }
    catch { toast(tr("No se pudo guardar el historial local.", "Could not save local history.")); }
    if (state.currentLessonId === id) renderHistory(id);
  }
  function renderHistory(id){
    const list = $("historyList");
    list.replaceChildren();
    const entries = state.history[id] || [];
    if (!entries.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = tr("Ejecuta o comprueba código para guardar una copia aquí.", "Run or check code to save a copy here.");
      list.append(empty);
      return;
    }
    entries.forEach(entry => {
      const item = document.createElement("details");
      item.className = "history-entry";
      const head = document.createElement("summary");
      const kind = entry.kind === "check" ? tr("Comprobación", "Check") :
        entry.kind === "run" ? tr("Ejecución", "Run") :
        entry.kind === "legacy" ? tr("Borrador recuperado", "Recovered draft") : tr("Borrador", "Draft");
      const date = entry.when ? new Date(entry.when).toLocaleString(state.settings.lang === "en" ? "en" : "es") : "";
      head.textContent = kind + (date ? " · " + date : "");
      const code = document.createElement("pre");
      code.textContent = entry.code || "";
      const result = document.createElement("pre");
      result.textContent = entry.result || "";
      result.hidden = !entry.result;
      const inputs = document.createElement("p");
      inputs.textContent = entry.stdin ? "input(): " + entry.stdin : "";
      inputs.hidden = !entry.stdin;
      const restore = document.createElement("button");
      restore.textContent = tr("Recuperar copia", "Restore copy");
      restore.disabled = state.busy;
      restore.addEventListener("click", () => {
        if (state.busy || !confirm(tr("¿Cargar esta copia en el editor?", "Load this copy into the editor?"))) return;
        recordWork(id, "draft", $("code").value, $("stdin").value, "");
        invalidateRun();
        $("code").value = entry.code || "";
        $("stdin").value = entry.stdin || "";
        updateInputBox();
        saveCurrentDraft();
        toast(tr("Copia recuperada", "Copy restored"));
      });
      item.append(head, code, inputs, result, restore);
      list.append(item);
    });
  }
  let lastRun;
  function canCheck(){
    return lastRun && lastRun.id===state.currentLessonId && lastRun.code===$("code").value && lastRun.stdin===$("stdin").value;
  }
  function invalidateRun(){
    lastRun = null;
    $("checkBtn").disabled = true;
    $("runNotice").hidden = false;
    $("checkBar").style.display = "none";
  }
  async function runAction(action){
    if (state.busy) return;
    state.busy = true;
    const id = state.currentLessonId;
    $("runBtn").disabled = $("checkBtn").disabled = true;
    $("code").readOnly = $("stdin").readOnly = true;
    try { await action(); }
    catch (err) {
      $("output").textContent = String(err.message || err);
      $("output").className = "out err";
      toast(tr("No se pudo completar la ejecución.", "Could not complete the run."));
    } finally {
      state.busy = false;
      $("runBtn").disabled = false;
      $("checkBtn").disabled = !canCheck();
      $("runNotice").hidden = !!canCheck();
      $("code").readOnly = $("stdin").readOnly = false;
      if (id) renderHistory(id);
      if (pendingPreferences) syncPreferences();
    }
  }

  /* Run user code — the previously-broken button */
  async function onRun(){
    invalidateRun();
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
    if (r.ok && !r.error && code.split(/\r?\n/).some(line=>/^[^#\s]/.test(line.trim()))) lastRun = {id:state.currentLessonId,code,stdin:$("stdin").value};
    recordWork(state.currentLessonId, "run", code, $("stdin").value, banner + "\n" + (r.output || ""));
  }
  async function onCheck(){
    if (!canCheck()) return;
    const code = $("code").value;
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    $("checkBar").style.display = "flex";
    $("checkBar").innerHTML = "";
    let inputs = [];
    let setupPy = "";
    let allOK = true;
    const results = [];

    // Run each check independently
    for (const [checkIndex, c] of L.checks.entries()){
      const chip = document.createElement("span");
      chip.className = "chip";
      const label = state.settings.lang === "en" ? (c.labelEn || window.LESSON_ENGLISH[L.id]?.[1][checkIndex] || c.label) : c.label;
      chip.textContent = "⏳ " + label;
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
      let detail = tr("Revisa el resultado", "Check your output");
      if (c.field && r.detail==="FAIL:missing") detail = tr("Falta esta variable","Missing variable");
      else if (c.field && r.detail?.startsWith("FAIL:type:")) detail = tr("Tipo esperado","Expected type")+" · "+r.detail.slice(10);
      else if (c.field && r.detail==="FAIL:value") detail = tr("Revisa el valor","Check the value");
      else if (state.settings.lang!=="en" && r.detail?.startsWith("FAIL:")) detail = r.detail.slice(5);
      chip.textContent = (r.ok ? "✓ " : "✗ ") + label + (r.ok ? "" : " — " + detail);

      results.push(chip.textContent);
      if (!r.ok) allOK = false;
    }
    recordWork(L.id, "check", code, $("stdin").value, results.join("\n"));

    if (allOK){
      state.progress = loadJSON(STORE.prog) || state.progress;
      if (!state.progress[L.id]){
        state.progress[L.id] = { done:true, when: Date.now() };
        state.progress._lastVisit = state.progress._lastVisit || { streak:0, last:todayKey() };
        const today = todayKey();
        if (state.progress._lastVisit.last !== today){
          state.progress._lastVisit.streak = (state.progress._lastVisit.streak||0)+1;
          state.progress._lastVisit.last = today;
        }
        saveJSON(STORE.prog, state.progress);
        if (account) account.queue();
        toast(window.t("toast.xp",{xp:L.xp}));
        renderSidebar();
      } else {
        toast(window.t("toast.all_pass"));
      }
      const index = window.LESSONS.findIndex(item => item.id === L.id);
      examButtons(index);
      $("lessonExam").scrollIntoView({block:"nearest"});
    } else {
      toast(window.t("toast.fail"));
    }
  }
  function onHint(){
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    $("hintInline").style.display = "block";
    $("hintInline").textContent = window.PVTasks[L.id].hint[state.settings.lang==="en" ? 1 : 0];
    $("hintInline").scrollIntoView({block:"nearest"});
  }
  function onReset(){
    if (state.busy) return;
    invalidateRun();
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
  function onMenu(updateRoute = true){
    if (state.busy) return;
    saveCurrentDraft();
    state.currentLessonId = null;
    $("screen-lesson").classList.remove("show-sidebar");
    showScreen("screen-menu");
    renderMenu();
    if (updateRoute) setRoute(null);
  }
  function toggleSidebar(){
    const open = $("screen-lesson").classList.toggle("show-sidebar");
    $("btnSidebarMobile").setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && $("screen-lesson").classList.contains("show-sidebar")) toggleSidebar();
  });
  function goLesson(id){ openLesson(id); }
  $("btnSidebarMobile").onclick = toggleSidebar;
  $("sidebarBackdrop").onclick = toggleSidebar;
  $("prevLesson").onclick = () => {
    const index = window.LESSONS.findIndex(L => L.id === state.currentLessonId);
    if (index > 0) goLesson(window.LESSONS[index - 1].id);
  };
  $("nextLesson").onclick = () => {
    const index = window.LESSONS.findIndex(L => L.id === state.currentLessonId);
    if (state.busy || index<0) return;
    const pending = pendingAtBoundary(index);
    if (pending) { openLesson(pending.id); takeExam(pending.id); return; }
    if (index < window.LESSONS.length - 1) goLesson(window.LESSONS[index + 1].id);
    else if (index === window.LESSONS.length-1) takeExam("final");
  };
  $("btnToggleLessons").addEventListener("click", ()=>{
    state.showLessonList = !state.showLessonList;
    $("lessonList").classList.toggle("collapsed", !state.showLessonList);
    $("btnToggleLessons").textContent = window.t(state.showLessonList ? "lesson.hide_lessons" : "lesson.show_lessons");
  });

  // Wire lesson screen buttons
  $("runBtn").onclick   = () => runAction(onRun);
  $("checkBtn").onclick = () => runAction(onCheck);
  $("hintBtn").onclick  = onHint;

  $("resetBtn").onclick = onReset;
  $("btnMenu") && ($("btnMenu").onclick  = toggleSidebar);
  $("btnMenu2").onclick = () => onMenu();

  // ⌘+Enter to run while in textarea
  $("code").addEventListener("keydown", e=>{
    if (e.key === "Tab"){ e.preventDefault(); insertTab(); }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); runAction(onRun); }
  });
  $("code").addEventListener("input", ()=>{ updateInputBox(); saveCurrentDraft(); });
  $("stdin").addEventListener("input", saveCurrentDraft);
  for(const key of ["stdin","code"]) $(key).addEventListener("input",invalidateRun);
  function insertTab(){
    if (state.busy) return;
    invalidateRun();
    const ta = $("code"), s = ta.selectionStart, en = ta.selectionEnd;
    ta.value = ta.value.slice(0,s) + "    " + ta.value.slice(en);
    ta.selectionStart = ta.selectionEnd = s + 4;
  }

  /* ---------------------- UTILS ---------------------- */
  function showScreen(id){
    document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
    if (id === "screen-lesson" && !$("screen-lesson").isConnected) {
      lessonTemplate.after(lessonView);
      applyLang(state.settings.lang);
    } else if (id !== "screen-lesson" && $("screen-lesson").isConnected) {
      lessonView.append($("screen-lesson"), $("chatBubble"));
    }
    $(id).classList.add("active");
    window.scrollTo(0,0);
  }
  function applyTheme(t){
    document.documentElement.dataset.theme = t;
  }
  function applyLang(l){
    window.applyI18n(l);
    if ($("pyStatus").classList.contains("ok")) $("pyStatus").textContent = window.t("pyStatus.ready");
    else if ($("pyStatus").textContent.startsWith("⏳")) $("pyStatus").textContent = window.t("pyStatus.loading");
    $("langCode").textContent = l.toUpperCase();
    $("btnLang").setAttribute("aria-label", window.t("ui.language") + " · " + l.toUpperCase());
    $("modulesDialog").querySelector("button").setAttribute("aria-label", window.t("ui.close"));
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
