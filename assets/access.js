(() => {
  const hex = bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("");
  const random = ()=>hex(crypto.getRandomValues(new Uint8Array(32)));
  let key, reviewKey;
  async function api(body){
    const r=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(20000)});
    if(!r.ok) throw Error("PyVenture · "+r.status);
    return r.json();
  }
  function apply(data){
    window.LESSONS=data.lessons;
    const items=new Map(data.lessons.map(l=>[l.id,l]));
    window.MODULES=data.modules.map(m=>({...m,lessons:m.lessons.map(id=>items.get(id))}));
    window.LESSON_NOTES=data.notes;
    window.LESSON_ENGLISH=data.english;
    window.PVAccess.done=data.done;
  }
  window.PVAccess={
    async load(suffix){
      const name="pv_access:"+suffix;
      key=localStorage.getItem(name)||random();
      localStorage.setItem(name,key);
      apply(await api({action:"course",key}));
    },
    async submit(id,outputs){apply(await api({action:"submit",id,outputs,key}))},
    async solution(id){return (await api({action:"solution",id,key})).solution},
    async challenge(){
      reviewKey=random();
      return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("review:"+reviewKey))));
    },
    async review(){
      const result=await api({action:"review",key:reviewKey});
      if(!result.actor) throw Error();
      return result;
    },
    apply
  };
})();

// Migración explícita de borradores. El sitio anterior no acredita lecciones aprobadas.
if(location.hash==="#traslado" && window.opener){
  const source=window.opener, originOld="https://aranprogram.github.io";
  window.addEventListener("message",function receive(e){
    if(e.origin!==originOld || e.source!==source || e.data?.type!=="pv-transfer")return;
    window.removeEventListener("message",receive);
    const name=String(e.data.name).trim().slice(0,24);
    const profiles=JSON.parse(localStorage.getItem("pv_profiles")||"[]");
    if(!name || profiles.some(p=>p.name.toLowerCase()===name.toLowerCase()))return alert("Ya existe un perfil con ese nombre. No se ha sobrescrito.");
    if(!confirm("¿Guardar los borradores y el historial de "+name+" en este navegador? Revisa el código antes de ejecutarlo."))return;
    const suffix="@"+crypto.randomUUID();
    const clean=o=>({code:String(o?.code||""),stdin:String(o?.stdin||""),when:Number(o?.when)||null,result:String(o?.result||""),kind:"legacy"});
    const drafts={},history={};
    for(const [id,d] of Object.entries(e.data.drafts||{}))if(/^m\d_[le]\d$/.test(id))drafts[id]=clean(d);
    for(const [id,h] of Object.entries(e.data.history||{}))if(/^m\d_[le]\d$/.test(id)&&Array.isArray(h))history[id]=h.slice(0,10).map(clean);
    const profile={name,suffix,avatar:Number(e.data.avatar)||0};
    localStorage.setItem("pv_drafts"+suffix,JSON.stringify(drafts));
    localStorage.setItem("pv_work_history"+suffix,JSON.stringify(history));
    localStorage.setItem("pv_profiles",JSON.stringify([...profiles,profile]));
    source.postMessage("pv-received",originOld);
    window.opener=null;
    location.replace("/");
    alert("Trabajo importado. Entra con el nombre "+name+" para recuperarlo.");
  });
  source.postMessage("pv-ready",originOld);
}
