import course from "../server/course.js";
import {identity} from "../server/identity.js";
import {passes} from "../server/grades.js";
const {LESSONS,MODULES,LESSON_NOTES,LESSON_ENGLISH} = course;
const reply = (data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const valid = s=>typeof s==="string" && /^[a-f0-9]{64}$/.test(s);
const hash = async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
function catalog(done,admin=false){
  const notes={},english={},available=new Set();
  const lessons=LESSONS.map((l,i)=>{
    if(!admin && i>done) return {id:l.id};
    available.add(l.id);
    notes[l.id]=LESSON_NOTES[l.id];
    english[l.id]=LESSON_ENGLISH[l.id];
    const {solution,...item}=l;
    return admin ? l : item;
  });
  const modules=MODULES.map(m=>m.lessons.some(id=>available.has(id)) ? m : {id:m.id,lessons:m.lessons});
  return {lessons,modules,notes,english,done};
}
let ready;
async function handle(request,db){
  const url=new URL(request.url);
  if(request.method!=="POST" || request.headers.get("Content-Type")!=="application/json") return reply({},405);
  const origin=request.headers.get("origin");
  if(origin && origin!==url.origin) return reply({},403);
  if(Number(request.headers.get("content-length"))>64000) return reply({},413);
  const raw=await request.text();
  if(raw.length>64000) return reply({},413);
  let body;
  try {body=JSON.parse(raw)} catch {return reply({},400)}
  if(!body || typeof body!=="object") return reply({},400);
  const {action,key,id,outputs}=body;
  ready ??= db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS progress (profile TEXT PRIMARY KEY, completed INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS approvals (challenge TEXT PRIMARY KEY, actor TEXT NOT NULL, expires INTEGER NOT NULL)")
  ]).catch(e=>{ready=null;throw e});
  await ready;
  if(action==="approve"){
    if(!valid(body.challenge) || url.hostname!=="pyadventure.pages.dev") return reply({},403);
    const auth=request.headers.get("Authorization")||"";
    if(!auth.startsWith("Bearer ")) return reply({},403);
    const result=await identity(auth.slice(7),body.challenge).catch(()=>null);
    if(!result?.actor) return reply({error:result?.error||"identity"},403);
    const actor=result.actor;
    await db.batch([db.prepare("DELETE FROM approvals WHERE expires < ?").bind(Date.now()),
      db.prepare("INSERT OR IGNORE INTO approvals VALUES(?,?,?)").bind(body.challenge,actor,Date.now()+600000)]);
    return reply({ok:true});
  }
  if(!valid(key)) return reply({},403);
  if(action==="review"){
    const digest=await hash("review:"+key);
    const grant=await db.prepare("UPDATE approvals SET expires=0 WHERE challenge=? AND expires>? RETURNING actor").bind(digest,Date.now()).first();
    if(!grant) return reply({},403);
    return reply({...catalog(LESSONS.length,true),actor:grant.actor});
  }
  const profile=await hash("student:"+key);
  const row=await db.prepare("SELECT completed FROM progress WHERE profile=?").bind(profile).first();
  const done=row?.completed??0;
  if(action==="course") return reply(catalog(done));
  const index=LESSONS.findIndex(l=>l.id===id);
  if(index<0 || index>done) return reply({},403);
  if(action==="solution" && index<done) return reply({solution:LESSONS[index].solution});
  if(action!=="submit") return reply({},403);
  if(!passes(id,outputs)) return reply({},422);
  if(index===done){
    await db.prepare("INSERT INTO progress VALUES(?,?) ON CONFLICT(profile) DO UPDATE SET completed=MAX(completed,excluded.completed)").bind(profile,done+1).run();
    return reply(catalog(done+1));
  }
  return reply(catalog(done));
}
export async function onRequest({request,env}){
  try {return await handle(request,env.DB)} catch {return reply({error:"unavailable"},503)}
}
