/* Passwordless accounts. Only the publishable key is used in the browser. */
(() => {
  const {url, publishableKey} = window.PV_CLOUD;
  if (!window.PV_CLOUD.enabled) return;
  const key = "pyventure-session";
  const selectionKey = "pyventure-selected-profile";
  let client, uid, activeProfile, request, pending = false;
  function profileSuffix(id){
    return "@account-" + uid + (id === uid ? "" : ":" + id);
  }
  function switchProfile(){
    sessionStorage.removeItem(selectionKey);
    history.replaceState(null,"",location.pathname);
    location.reload();
  }
  const $ = id => document.getElementById(id);
  const t = (es,en) => document.documentElement.lang === "en" ? en : es;
  const report = message => { $("authStatus").textContent = message; };
  const failed = () => report(t("No se pudo conectar. Inténtalo de nuevo.", "Could not connect. Try again."));
  async function connect(){
    if (client) return client;
    if (!url.startsWith("https://") || !publishableKey.startsWith("sb_publishable_")) throw Error("Configuration");
    if (!window.supabase) {
      await new Promise((resolve,reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js";
        script.integrity = "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p";
        script.crossOrigin = "anonymous";
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    client = window.supabase.createClient(url, publishableKey, {
      auth: {storage:localStorage, persistSession:true, autoRefreshToken:true, storageKey:key, detectSessionInUrl:false}
    });
    client.auth.onAuthStateChange((event, session) => {
      if (uid && (event === "SIGNED_OUT" || (session && session.user.id !== uid))) switchProfile();
    });
    return client;
  }
  async function logout(){
    uid = null;
    try { await client?.auth.signOut({scope:"local"}); }
    finally { localStorage.removeItem(key); switchProfile(); }
  }
  function forgetProfile(id){
    const suffix = profileSuffix(id);
    for (const prefix of ["pv_progress","pv_practice_days","pv_drafts","pv_work_history"]) {
      localStorage.removeItem(prefix+suffix);
    }
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith("pv_exam_model"+suffix+"/")) localStorage.removeItem(k);
    }
  }
  async function clearProfile(remove){
    const id = activeProfile;
    if (!uid || !id) throw Error("Missing session");
    if (request) await request;
    // Rotate the ID atomically on reset. An older client can no longer merge
    // its cached answers, XP or practice days into the reset profile.
    const table = client.from("pyventure_progress");
    const op = remove ? table.delete() : table.update({
      profile_id:crypto.randomUUID(), completed:{}, practice:{}
    });
    const {data,error} = await op.eq("user_id",uid).eq("profile_id",id).select("profile_id").single();
    if (error || !data) throw error || Error("Missing profile");
    activeProfile = null;
    forgetProfile(id);
    switchProfile();
  }
  async function sync(profile){
    if (!uid || !activeProfile) throw Error("Missing profile");
    const id = uid;
    const profileId = activeProfile;
    const suffix = profileSuffix(profileId);
    const progressKey = "pv_progress"+suffix, daysKey = "pv_practice_days"+suffix;
    const read = k => JSON.parse(localStorage.getItem(k) || "null");
    const completed = {};
    const progress = read(progressKey) || {};
    for (const {id} of window.LESSONS) {
      if (progress[id]?.done) completed[id] = progress[id].when || 0;
    }
    // Score keys are immutable so the server's set union keeps the highest
    // result even when a stale device syncs later. Never send answers or code.
    const exams = new Map(window.LESSONS.map(l=>[l.id,3]));
    for (const mod of window.MODULES) exams.set(mod.id,window.PVExam.size(mod.id));
    exams.set("final",window.LESSONS.length);
    exams.set("finalWritten",window.LESSONS.length+1);
    for (const [exam,max] of exams) {
      const best = progress._exams?.[exam];
      if (Number.isInteger(best) && best>=0 && best<=max) completed["exam/"+exam+"/"+best] = true;
    }
    const args = {p_profile:profileId, p_completed:completed, p_practice:Object.fromEntries((read(daysKey)||[]).map(d=>[d,true]))};
    if (profile) Object.assign(args,{p_name:profile.name,p_avatar:profile.avatar});
    const {data,error} = await client.rpc("pyventure_profile_sync",args).single();
    if (error?.code === "P0002" && uid===id && activeProfile===profileId) {
      forgetProfile(profileId);
      switchProfile();
    }
    if (error || data?.user_id !== id || uid !== id || data.profile_id !== profileId || activeProfile !== profileId) throw error || Error("Session changed");
    // Include any work completed while this request was in flight.
    const merged = read(progressKey) || {};
    for (const {id} of window.LESSONS) {
      if (Object.hasOwn(data.completed,id)) merged[id] = {done:true,when:Number(data.completed[id]) || null};
    }
    for (const [exam,max] of exams) {
      for (let score=max; score>=0; score--) {
        if (data.completed["exam/"+exam+"/"+score] !== true) continue;
        const best = merged._exams ||= {};
        best[exam] = Math.max(best[exam] ?? 0,score);
        break;
      }
    }
    const days = new Set([...(read(daysKey)||[]), ...Object.keys(data.practice)]);
    localStorage.setItem(progressKey,JSON.stringify(merged));
    localStorage.setItem(daysKey,JSON.stringify([...days]));
    return {name:data.display_name, avatar:data.avatar, suffix};
  }
  function queue(){
    pending = true;
    if (!request) request = (async()=>{
      try {
        while (pending) {
          pending = false;
          await sync();
        }
        $("syncRetry").hidden = true;
        return true;
      } catch {
        $("syncRetry").hidden = false;
        return false;
      } finally { request = null; }
    })();
    return request;
  }

  async function start(enter, localProfiles){
    const form = $("emailForm"), email = $("accountEmail"), code = $("accountCode");
    const register = $("setupStart"), legal = $("setupLegal");
    const submit = $("sendCode");
    const imports = $("importProfile");
    let choices = [];
    let phase = "email", busy = false, cooldown = 0;
    const action = (es,en) => {submit.textContent = t(es,en);};
    function view(step){
      phase = step;
      const picking = step === "choose";
      $("profilePicker").hidden = !picking;
      $("screen-setup").classList.toggle("choosing", picking);
      legal.closest("label").hidden = picking || step === "profile";
      form.hidden = picking || step === "profile";
      $("sendCode").hidden = form.hidden;
      $("registration").hidden = register.hidden = step !== "profile";
      $("otpBox").hidden = step !== "code";
      code.disabled = step !== "code";
      email.readOnly = step !== "email";
      $("changeEmail").hidden = step !== "code";
      $("cancelAccount").hidden = step !== "profile";
      $("setupTitle").textContent = form.hidden ? t("Crea tu perfil","Create your profile") : t("Accede a PyVenture","Access PyVenture");
      $("setupInfo").textContent = form.hidden ? t("Tu progreso se vinculará a tu correo verificado.","Your progress will be linked to your verified email.") :
        t("Accede con un código de un solo uso. La sesión seguirá abierta en este navegador. En equipos compartidos, cierra sesión al terminar.","Sign in or register with a one-time code. You’ll stay signed in on this browser. Sign out when you finish on a shared device.");
      if (picking) {
        $("setupTitle").textContent = t("¿Quién va a practicar?","Who’s practicing?");
        $("setupInfo").textContent = t("Cada perfil tiene su propio progreso.","Each profile has its own progress.");
        renderChoices();
      }
      if (step === "code") action("Verificar código","Verify code");
      else action("Enviar código","Send code");
      legal.disabled = step !== "email";
      if (step === "profile") legal.checked = true;
      if (step !== "code") clearInterval(cooldown);
    }
    function createForm(){
      view("profile");
      report("");
      $("setupName").focus();
    }
    function renderChoices(){
      const grid = $("profileChoices");
      grid.replaceChildren();
      for (const profile of choices){
        const button = document.createElement("button");
        const avatar = document.createElement("img");
        avatar.src = window.AVATARS[profile.avatar];
        avatar.alt = "";
        const name = document.createElement("strong");
        name.textContent = profile.display_name;
        const progress = document.createElement("small");
        const count = window.LESSONS.filter(l=>Object.hasOwn(profile.completed,l.id)).length;
        progress.textContent = count + " / " + window.LESSONS.length + t(" lecciones"," lessons");
        button.append(avatar,name,progress);
        button.onclick = ()=>perform(()=>selectProfile(profile.profile_id));
        grid.append(button);
      }
      const add = document.createElement("button");
      add.className = "new-profile";
      add.textContent = t("Añadir perfil","Add profile");
      add.onclick = ()=>{ if (!busy) createForm(); };
      grid.append(add);
    }
    async function selectProfile(id){
      activeProfile = id;
      const profile = await sync();
      sessionStorage.setItem(selectionKey,JSON.stringify({uid,id}));
      enter(profile);
    }
    async function resume(user, restore = false){
      if (!user?.email_confirmed_at) throw Error("Unverified");
      uid = user.id;
      const {data,error} = await client.from("pyventure_progress")
        .select("profile_id,display_name,avatar,completed").eq("user_id",uid).order("display_name");
      if (error) throw error;
      clearInterval(cooldown);
      choices = data;
      const saved = restore && JSON.parse(sessionStorage.getItem(selectionKey) || "null");
      if (saved?.uid === uid && choices.some(p=>p.profile_id === saved.id)) return selectProfile(saved.id);
      sessionStorage.removeItem(selectionKey);
      report("");
      if (!choices.length) return createForm();
      view("choose");
    }
    $("authArea").hidden = false;
    $("sendCode").hidden = false;
    $("setupTitle").removeAttribute("data-i18n");
    $("setupInfo").removeAttribute("data-i18n");
    document.querySelector('[data-i18n="setup.resume"]').hidden = true;
    $("profileHint").dataset.i18n = "account.hint";
    $("profileHint").textContent = window.t("account.hint");
    $("setupLang").addEventListener("change",()=>{ view(phase); report(""); });
    $("pickerLogout").onclick = logout;
    $("cancelAccount").onclick = ()=>{
      if (busy) return;
      if (!choices.length) return logout();
      report("");
      view("choose");
    };
    $("changeEmail").onclick = ()=>{
      if (busy) return;
      code.value = "";
      report("");
      view("email");
      email.focus();
    };
    $("syncRetry").onclick = ()=>queue().then(ok=>{if(ok) location.reload();});
    window.addEventListener("online",()=>{if(activeProfile && !$("screen-setup").classList.contains("active")) queue();});
    imports.add(new Option(t("Empezar sin importar","Start fresh"),""));
    localProfiles.forEach((p,i)=>imports.add(new Option(p.name,String(i))));
    $("importBox").hidden = !localProfiles.length;
    imports.onchange = ()=>{
      const old = localProfiles[imports.value];
      if (!old) return;
      $("setupName").value = old.name;
      $("avatarGrid").children[old.avatar || 0].click();
      $("setupName").dispatchEvent(new Event("input"));
    };
    function importLocal(old,id){
      const read = (prefix) => JSON.parse(localStorage.getItem(prefix + old.suffix) || "null");
      const suffix = profileSuffix(id);
      const progress = read("pv_progress") || {};
      const days = new Set(read("pv_practice_days") || []);
      for (const row of [...Object.values(progress), ...Object.values(read("pv_work_history") || {}).flat()]){
        if (row?.when && (row.done || ["check","run"].includes(row.kind))) {
          const d = new Date(row.when);
          days.add(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10));
        }
      }
      localStorage.setItem("pv_progress"+suffix,JSON.stringify(progress));
      localStorage.setItem("pv_practice_days"+suffix,JSON.stringify([...days]));
      for (const k of ["pv_drafts","pv_work_history"]) {
        const value = read(k);
        if (value) localStorage.setItem(k+suffix, JSON.stringify(value));
      }
    }
    async function perform(task){
      if (busy) return;
      busy = true;
      email.readOnly = true;
      submit.disabled = true;
      report(t("Conectando…","Connecting…"));
      try { await task(); } catch { failed(); }
      finally { busy = false; submit.disabled = false; email.readOnly = phase !== "email"; }
    }
    register.onclick = () => perform(async()=>{
      if (!uid || phase !== "profile" || !legal.checked || !$("setupName").value.trim()) return;
      const name = $("setupName").value.trim();
      const id = crypto.randomUUID();
      const row = {
        profile_id:id, display_name:name, avatar:Number($("avatarGrid").dataset.avatar)
      };
      const {error} = await client.from("pyventure_progress").insert(row);
      if (error?.code === "23505") return report(window.t("profile.taken"));
      if (error) throw error;
      choices.push({...row,completed:{}});
      try {
        if (imports.value) importLocal(localProfiles[imports.value],id);
        await selectProfile(id);
      } catch (error) {
        view("choose");
        throw error;
      }
    });
    form.onsubmit = event=>{
      event.preventDefault();
      perform(async()=>{
        if (!legal.checked) return report(t("Acepta el acuerdo y los términos para continuar.","Accept the agreement and terms to continue."));
        const {auth} = await connect();
        const address = email.value.trim();
        if (phase === "email"){
          const {error} = await auth.signInWithOtp({email:address,options:{shouldCreateUser:true}});
          if (error) return report(error.status === 429 ? t("Espera antes de pedir otro código.","Wait before requesting another code.") : t("No se pudo enviar el código. Revisa el correo e inténtalo de nuevo.","Could not send code. Check the email address and try again."));
          view("code");
          code.value = "";
          code.focus();
          report(t("Revisa tu correo y la carpeta de spam. Introduce el código aquí.","Check your inbox and spam folder. Enter the code here."));
          clearInterval(cooldown);
          let seconds = 60;
          const resend = $("resendCode");
          resend.disabled = true;
          resend.textContent = t("Reenviar en 60 s","Resend in 60 s");
          cooldown = setInterval(()=>{
            seconds--;
            resend.textContent = seconds ? t("Reenviar en ","Resend in ")+seconds+" s" : t("Reenviar código","Resend code");
            if (!seconds) {clearInterval(cooldown);resend.disabled=false;}
          },1000);
          return;
        }
        const {data,error} = await auth.verifyOtp({email:address,token:code.value.trim(),type:"email"});
        code.value = "";
        if (error) return report(t("Código incorrecto o caducado.","Invalid or expired code."));
        await resume(data.user);
      });
    };
    $("resendCode").onclick = ()=>{ if (!busy) {view("email");form.requestSubmit();} };
    view("email");
    // Only the account persists. New tabs can choose different profiles.
    window.addEventListener("storage", event => {
      if (activeProfile && event.key === "pv_progress"+profileSuffix(activeProfile) && event.newValue===null) switchProfile();
      if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
      if (!localStorage.getItem(key) && uid) switchProfile();
      else if (!uid && !busy && localStorage.getItem(key)) location.reload();
    });
    if (localStorage.getItem(key)) await perform(async()=>{
      const {auth} = await connect();
      const {data,error} = await auth.getUser();
      if (error) return report(t("Vuelve a iniciar sesión.","Please sign in again."));
      await resume(data.user,true);
    });
  }
  window.PVAccount = {start,logout,queue,sync,switchProfile,clearProfile};
})();

if (window.PVAccount) {
  let worker, sequence = 0;
  const calls = new Map();
  function call(method,...args){
    return new Promise((resolve,reject)=>{
      if (!worker) {
        worker = new Worker("assets/python-worker.js?v=otp1");
        worker.onmessage = ({data:{id,value,error}})=>{
          const job = calls.get(id);
          if (!job) return;
          clearTimeout(job.timer);
          calls.delete(id);
          if (error) job.reject(new Error(error));
          else job.resolve(value);
        };
        worker.onerror = ()=>{
          for (const job of calls.values()) { clearTimeout(job.timer); job.reject(new Error("Python unavailable")); }
          calls.clear();
          worker.terminate();
          worker = null;
        };
      }
      const id = ++sequence;
      // Stop an infinite loop without leaving the editor or the exam locked.
      const timer = setTimeout(()=>{
        if (calls.has(id)) worker.onerror();
      },60000);
      calls.set(id,{resolve,reject,timer});
      worker.postMessage({id,method,args});
    });
  }
  window.PyRunner = {
    boot:()=>call("boot"),
    run:(...args)=>call("run",...args),
    runCheck:(...args)=>call("runCheck",...args)
  };
}
