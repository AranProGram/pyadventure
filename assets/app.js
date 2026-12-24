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
  if (!window.PV_CLOUD || (!account && PV_CLOUD.enabled)) {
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
  const access = window.PVAccess;
  async function loadCourse(){
    if(!access) return true;
    try {
      await access.load(state.user.suffix);
      reconcile();
      return true;
    } catch {
      state.user=null;
      showSetup();
      $("setupInfo").textContent=tr("No se pudo cargar el curso. Recarga para reintentar.","Course unavailable. Reload to retry.");
      return false;
    }
  }
  function reconcile(){
    if(!access || reviewer) return;
    window.LESSONS.forEach(({id},index)=>{
      if(index>=access.done) delete state.progress[id];
      else if(!state.progress[id]?.done) state.progress[id]={done:true};
    });
  }
  async function init(){
    applyTheme(state.settings.theme);
    applyLang(state.settings.lang);
    if (account) {
      showSetup();
      const saved = profiles();
      const current = loadJSON(STORE.prof);
      if (current?.name && !findProfile(current.name)) {
        saved.push({...current,suffix:current.suffix ?? originalSuffix(current.name)});
      }
      account.start(async profile=>{
        loadProfile(profile);
        if(!await loadCourse()) return;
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
      if(!await loadCourse()) return;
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
    if (!account || !state.user || reviewer || !$("screen-menu").classList.contains("active")) return;
    if (await account.queue() && !reviewer && $("screen-menu").classList.contains("active")) {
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
    if (reviewer && [STORE.days, STORE.prog, STORE.drafts, STORE.history].includes(k)) return true;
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
    if (!reviewer) state.progress = loadJSON(STORE.prog) || {};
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
  if (!account) $("setupStart").addEventListener("click", async ()=>{
    const name = $("setupName").value.trim().slice(0,24);
    const profile = findProfile(name) || {
      name,
      avatar: Number($("avatarGrid").dataset.avatar),
      joined: todayKey(),
    };
    if (profile.suffix !== undefined && !saveJSON(STORE.prof, profile)) return;
    if (!loadProfile(profile)) return;
    $("setupStart").disabled=true;
    if(!await loadCourse()) return;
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
        if (!reviewer) state.progress = loadJSON(STORE.prog) || {};
        setRoute(null,true);
        onMenu(false);
        toast(window.t("profile.saved"));
      } catch {
        $("profileError").textContent = tr("No se pudo guardar. Vuelve a intentarlo.","Could not save. Try again.");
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
  // El modo de revisión vive en esta pestaña. Nunca se guarda una autorización local.
  let reviewer = "";
  let challenge = "";
  let deadline = 0;
  const dialog = $("reviewDialog");
  const exitReview = () => {
    if (!reviewer || state.busy) return;
    setRoute(null, true);
    location.reload();
  };
  $("reviewExit").onclick = $("lessonExit").onclick = exitReview;
  $("reviewStart").onclick = async () => {
    if (reviewer) return exitReview();
    challenge = access ? await access.challenge() : Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,"0")).join("");
    deadline = performance.now() + 600000;
    $("reviewCode").value = challenge;
    $("reviewTitle").textContent = tr("Modo administrador", "Admin mode");
    $("reviewInfo").textContent = tr(
      "Solo AranProGram y BeaaHer. Copia este código de 10 minutos. Nunca apruebes códigos de otras personas.",
      "For AranProGram and BeaaHer only. Copy this 10-minute code. Never approve someone else’s code.");
    $("reviewSteps").textContent = tr(
      "En GitHub Actions, pulsa Run workflow en main y pega el código. Confirma la ejecución y vuelve aquí cuando esté en verde. GitHub confirmará tu identidad. La revisión termina al recargar y no guarda cambios en tu progreso.",
      "In GitHub Actions, select Run workflow on main and paste the code. Confirm and return when the run turns green. GitHub will confirm your identity. Reloading ends review mode. Your progress stays unchanged.");
    $("reviewVerify").textContent = tr("Verificar acceso", "Verify access");
    $("reviewStatus").textContent = "";
    $("reviewVerify").disabled = false;
    dialog.showModal();
    $("reviewCode").select();
  };
  dialog.addEventListener("close", () => { challenge = ""; $("reviewCode").value = ""; });
  $("reviewCode").onclick = e => e.target.select();
  $("reviewVerify").onclick = async () => {
    const current = challenge;
    if (!current || !dialog.open || reviewer) return;
    const message = $("reviewStatus");
    const expired = () => {
      if (performance.now() < deadline) return false;
      message.textContent = tr("Código caducado. Cierra y vuelve a abrir esta ventana.", "Code expired. Close and reopen this dialog.");
      return true;
    };
    if (expired()) return;
    $("reviewVerify").disabled = true;
    message.textContent = tr("Consultando GitHub…", "Checking GitHub…");
    try {
      if (!access) throw Error();
      const grant=await access.review();
      if (challenge!==current || !dialog.open || expired()) return;
      access.apply(grant);
      reviewer=grant.actor;
      dialog.close();
      state.progress = Object.fromEntries(window.LESSONS.map(L => [L.id,{done:true}]));
      state.history = {};
      state.drafts = {};
      for (const lesson of window.LESSONS) {
        const sample = lesson.checks?.[0]?.setup?.split("=")[1];
        let stdin = "";
        if (sample) {
          try { stdin = JSON.parse(sample).join("\n"); } catch {}
        }
        state.drafts[lesson.id] = {code:lesson.solution, stdin};
      }
      onMenu();
    } catch {
      if (challenge === current) message.textContent = tr("Sin autorización. Espera al resultado de GitHub y vuelve a verificar.", "Not approved. Wait for GitHub to finish and retry.");
    } finally {
      if (challenge === current) $("reviewVerify").disabled = false;
    }
  };
  window.addEventListener("pageshow", e => { if (reviewer && e.persisted) exitReview(); });
  function renderMenu(){
    reconcile();
    const exitLabel = "Admin · @" + reviewer + tr(" · Salir", " · Exit");
    for (const id of ["reviewExit","lessonExit"]) {
      $(id).hidden = !reviewer;
      $(id).textContent = exitLabel;
    }
    $("reviewStart").textContent = reviewer ? exitLabel : tr("Modo administrador · GitHub", "Admin mode · GitHub");
    $("menuContinue").hidden = !!reviewer;
    $("menuContinue").style.display = reviewer ? "none" : "";
    if (reviewer) $("menuStart").textContent = tr("Repasar desde el inicio", "Review from the start");
    $("menuAvatar").src = window.AVATARS[state.user.avatar||0];
    $("menuName").textContent = state.user.name;
    const allXP = computeTotalXP();
    $("menuXp").textContent = allXP;
    $("menuLevel").textContent = 1 + Math.floor(allXP / 100);
    renderModulesGrid();
  }
  function tr(es, en){ return state.settings.lang === "en" ? en : es; }
  function isUnlocked(id){
    const index = window.LESSONS.findIndex(L => L.id === id);
    if(access) return index>=0 && (reviewer || index<=access.done);
    return index >= 0 && (state.progress[id]?.done || window.LESSONS.slice(0, index).every(L => state.progress[L.id]?.done));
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
          arrow.textContent = state.progress[L.id]?.done ? tr("Repasar ↗", "Review ↗") : "↗";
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
  function computeTotalXP(){
    return window.LESSONS.reduce((s,L)=> s + (state.progress[L.id]?.done ? L.xp : 0), 0);
  }

  $("menuContinue").addEventListener("click", ()=>{
    const next = pickNextLesson();
    if (next) openLesson(next.id);
    else toast(tr("🎉 ¡Has terminado todos los módulos!", "🎉 You completed every module!"));
  });
  $("menuStart").addEventListener("click", ()=> openLesson(window.LESSONS[0].id));
  $("showModules").onclick = () => $("modulesDialog").showModal();
  $("btnLogout").onclick = async () => {
    if (account) {
      if (!reviewer && !await account.queue() &&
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
    for (const L of window.LESSONS){
      if (!state.progress[L.id]?.done) return L;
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
    if (!reviewer) state.progress = loadJSON(STORE.prog) || {};
    reconcile();
    $("screen-lesson").classList.remove("show-sidebar");
    $("btnSidebarMobile").setAttribute("aria-expanded", "false");
    $("modulesDialog").close();
    showScreen("screen-lesson");
    renderLesson(id);
    $("screen-lesson").querySelector(".main").scrollTop = 0;
    if (updateRoute) setRoute(id);
  }
  function syncRoute(){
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
        marker.textContent = state.progress[L.id]?.done ? "✓" : "·";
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
    state.currentLessonId = id;
    const L = window.LESSONS.find(x=>x.id===id);
    if (!L) return;
    const lang = state.settings.lang;
    const index = window.LESSONS.findIndex(x => x.id === id);
    const moduleIndex = window.MODULES.findIndex(m => m.id === L.moduleId);
    $("lessonTitle").textContent = (lang === "en" ? L.titleEn : L.title) + (L.exam ? " · " + window.t("ui.exam") : "");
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
    $("nextLesson").disabled = index === window.LESSONS.length - 1 || !isUnlocked(window.LESSONS[index + 1]?.id);
    $("solBtn").hidden=!!access && !reviewer && index>=access.done;
    $("solBtn").style.display=$("solBtn").hidden?"none":"";
    $("historyNotice").hidden = !!reviewer;
    renderHistory(id);
    $("theory").innerHTML = lang === "en" ? (L.theoryEn || L.theory || "") : (L.theory || "");
    const english = window.LESSON_ENGLISH[L.id];
    if (lang === "en" && english) {
      const heading = document.createElement("div");
      heading.className = "ex-title";
      heading.textContent = L.exam ? "🎯 Exam" : "🎯 Challenge";
      const instructions = document.createElement("p");
      instructions.textContent = english[0];
      $("exerciseBox").replaceChildren(heading, instructions);
    } else {
      $("exerciseBox").innerHTML = L.exercise || "";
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
    if (access) $("checkBtn").title=tr("Se enviará la salida de las pruebas al servidor. Evita datos personales.","Test output will be sent to the server. Avoid personal data.");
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
      if (account && !reviewer) account.queue();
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
      $("runBtn").disabled = $("checkBtn").disabled = false;
      $("code").readOnly = $("stdin").readOnly = false;
      if (id) renderHistory(id);
      if (pendingPreferences) syncPreferences();
    }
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
    recordWork(state.currentLessonId, "run", code, $("stdin").value, banner + "\n" + (r.output || ""));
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
    const results = [];
    const outputs = [];

    // Run each check independently
    for (const [checkIndex, c] of L.checks.entries()){
      const chip = document.createElement("span");
      chip.className = "chip";
      const label = state.settings.lang === "en" ? (window.LESSON_ENGLISH[L.id]?.[1][checkIndex] || c.label) : c.label;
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
      outputs.push(r.output);
      chip.className = "chip " + (r.ok ? "pass" : "fail");
      chip.textContent = (r.ok ? "✓ " : "✗ ") + label +
        (r.ok ? "" : " — " + (state.settings.lang === "en" ? tr("Revisa el resultado", "Check your output") : r.detail.replace(/^FAIL:/,"")));

      results.push(chip.textContent);
      if (!r.ok) allOK = false;
    }
    recordWork(L.id, "check", code, $("stdin").value, results.join("\n"));

    if (allOK){
      if(access && !reviewer && !state.progress[L.id]?.done){
        await access.submit(L.id,outputs);
        $("solBtn").hidden=false;
        $("solBtn").style.display="";
      }
      if (!state.progress[L.id]){
        state.progress[L.id] = { done:true, when: Date.now() };
        state.progress._lastVisit = state.progress._lastVisit || { streak:0, last:todayKey() };
        const today = todayKey();
        if (state.progress._lastVisit.last !== today){
          state.progress._lastVisit.streak = (state.progress._lastVisit.streak||0)+1;
          state.progress._lastVisit.last = today;
        }
        saveJSON(STORE.prog, state.progress);
        if (account && !reviewer) account.queue();
        toast(window.t("toast.xp",{xp:L.xp}));
        renderSidebar();
      } else {
        toast(window.t("toast.all_pass"));
      }
      const index = window.LESSONS.findIndex(item => item.id === L.id);
      $("nextLesson").disabled = index === window.LESSONS.length - 1 || !isUnlocked(window.LESSONS[index + 1]?.id);
    } else {
      toast(window.t("toast.fail"));
    }
  }
  function onHint(){
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    const hint = state.settings.lang === "en" ? (L.hintEn || L.hint) : L.hint;
    $("hintInline").style.display = "inline-block";
    $("hintInline").textContent = hint;
    toast(window.t("toast.hint",{hint}));
  }
  async function onSolution(){
    if (!confirm(window.t("confirm.solution"))) return;
    const L = window.LESSONS.find(x=>x.id===state.currentLessonId);
    if (!L) return;
    try {
      const solution=reviewer || !access ? L.solution : await access.solution(L.id);
      if (state.currentLessonId!==L.id) return;
      $("code").value=solution;
      updateInputBox();
    } catch {toast(tr("Solución no disponible.","Solution unavailable."));return;}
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
  function onMenu(updateRoute = true){
    if (state.busy) return;
    saveCurrentDraft();
    state.currentLessonId = null;
    reconcile();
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
    if (index >= 0 && index < window.LESSONS.length - 1) goLesson(window.LESSONS[index + 1].id);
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
  $("solBtn").onclick   = onSolution;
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
  function insertTab(){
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
