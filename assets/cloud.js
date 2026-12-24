/* Passwordless accounts. Only the publishable key is used in the browser. */
(() => {
  const {url, publishableKey} = window.PV_CLOUD;
  if (!window.PV_CLOUD.enabled) return;
  const key = "pyventure-session";
  let client, uid, request, pending = false;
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
      auth: {storage:sessionStorage, storageKey:key, detectSessionInUrl:false}
    });
    client.auth.onAuthStateChange(event => {
      if (event === "SIGNED_OUT" && uid) location.reload();
    });
    return client;
  }
  async function logout(){
    uid = null;
    try { await client?.auth.signOut({scope:"local"}); }
    finally { sessionStorage.removeItem(key); history.replaceState(null,"",location.pathname); location.reload(); }
  }
  async function sync(profile){
    if (!uid) throw Error("Missing session");
    const id = uid;
    const suffix = "@account-" + id;
    const progressKey = "pv_progress"+suffix, daysKey = "pv_practice_days"+suffix;
    const read = k => JSON.parse(localStorage.getItem(k) || "null");
    const completed = {};
    const progress = read(progressKey) || {};
    for (const {id} of window.LESSONS) {
      if (progress[id]?.done) completed[id] = progress[id].when || 0;
    }
    const args = {p_completed:completed, p_practice:Object.fromEntries((read(daysKey)||[]).map(d=>[d,true]))};
    if (profile) Object.assign(args,{p_name:profile.name,p_avatar:profile.avatar});
    const {data,error} = await client.rpc("pyventure_sync",args).single();
    if (error || data?.user_id !== id || uid !== id) throw error || Error("Session changed");
    // Include any work completed while this request was in flight.
    const merged = read(progressKey) || {};
    for (const {id} of window.LESSONS) {
      if (Object.hasOwn(data.completed,id)) merged[id] = {done:true,when:Number(data.completed[id]) || null};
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
    let phase = "email", busy = false, cooldown = 0;
    const action = (es,en) => {submit.textContent = t(es,en);};
    function view(step){
      phase = step;
      form.hidden = step === "profile";
      $("sendCode").hidden = form.hidden;
      $("registration").hidden = register.hidden = !form.hidden;
      $("otpBox").hidden = step !== "code";
      code.disabled = step !== "code";
      email.readOnly = step !== "email";
      $("changeEmail").hidden = step !== "code";
      $("cancelAccount").hidden = step !== "profile";
      $("setupTitle").textContent = form.hidden ? t("Crea tu perfil","Create your profile") : t("Accede a PyVenture","Access PyVenture");
      $("setupInfo").textContent = form.hidden ? t("Tu progreso se vinculará a tu correo verificado.","Your progress will be linked to your verified email.") :
        t("Regístrate o inicia sesión con un código de un solo uso. Sin contraseña.","Sign up or sign in with a one-time code. No password needed.");
      if (step === "code") action("Verificar código","Verify code");
      else action("Enviar código","Send code");
      legal.disabled = step !== "email";
      if (step === "profile") legal.checked = true;
      if (step !== "code") clearInterval(cooldown);
    }
    async function resume(user){
      if (!user?.email_confirmed_at) throw Error("Unverified");
      uid = user.id;
      const {data,error} = await client.from("pyventure_progress").select("user_id").eq("user_id",uid).maybeSingle();
      if (error) throw error;
      clearInterval(cooldown);
      if (data) return enter(await sync());
      view("profile");
      report(t("Correo verificado. Elige tu nombre y avatar.","Email verified. Choose your name and avatar."));
      $("setupName").focus();
    }
    $("authArea").hidden = false;
    $("sendCode").hidden = false;
    $("setupTitle").removeAttribute("data-i18n");
    $("setupInfo").removeAttribute("data-i18n");
    document.querySelector('[data-i18n="setup.resume"]').hidden = true;
    $("profileHint").dataset.i18n = "account.hint";
    $("profileHint").textContent = window.t("account.hint");
    $("setupLang").addEventListener("change",()=>{ view(phase); report(""); });
    $("cancelAccount").onclick = logout;
    $("changeEmail").onclick = ()=>{
      if (busy) return;
      code.value = "";
      report("");
      view("email");
      email.focus();
    };
    $("syncRetry").onclick = ()=>queue().then(ok=>{if(ok) location.reload();});
    window.addEventListener("online",()=>{if(uid && !$("screen-setup").classList.contains("active")) queue();});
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
    function importLocal(old){
      const read = (prefix) => JSON.parse(localStorage.getItem(prefix + old.suffix) || "null");
      const suffix = "@account-" + uid;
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
      if (imports.value) importLocal(localProfiles[imports.value]);
      enter(await sync({name:$("setupName").value.trim(),avatar:Number($("avatarGrid").dataset.avatar)}));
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
    if (sessionStorage.getItem(key)) await perform(async()=>{
      const {auth} = await connect();
      const {data,error} = await auth.getUser();
      if (error) return report(t("Vuelve a iniciar sesión.","Please sign in again."));
      await resume(data.user);
    });
  }
  window.PVAccount = {start,logout,queue,sync};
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
          calls.delete(id);
          if (error) job.reject(new Error(error));
          else job.resolve(value);
        };
        worker.onerror = ()=>{
          for (const job of calls.values()) job.reject(new Error("Python unavailable"));
          calls.clear();
          worker.terminate();
          worker = null;
        };
      }
      const id = ++sequence;
      calls.set(id,{resolve,reject});
      worker.postMessage({id,method,args});
    });
  }
  window.PyRunner = {
    boot:()=>call("boot"),
    run:(...args)=>call("run",...args),
    runCheck:(...args)=>call("runCheck",...args)
  };
}
