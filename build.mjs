// Publicar sólo los recursos que necesita el navegador.
import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync, rmSync} from "node:fs";
import vm from "node:vm";
const data = {};
for (const name of ["lessons","lesson-notes","lesson-english"]) {
  vm.runInNewContext(read("assets/"+name+".js","utf8"),{window:data});
}
const {LESSONS, MODULES, LESSON_NOTES, LESSON_ENGLISH} = data;
if (LESSONS.length !== 33 || LESSONS.some(l=>!l.solution || !LESSON_NOTES[l.id] || !LESSON_ENGLISH[l.id])) throw Error("Incomplete course");
const modules = MODULES.map(({lessons,...m})=>({...m,lessons:lessons.map(l=>l.id)}));
write("server/course.js","export default "+JSON.stringify({...data,MODULES:modules})+";\n");
rmSync("dist",{recursive:true,force:true});
for (const dir of ["assets/css","legal"]) mkdirSync("dist/"+dir,{recursive:true});
for (const file of ["preferences","avatars","i18n","runner","cloud-config","cloud","app","legal-portal","access"]) {
  copyFileSync("assets/"+file+".js","dist/assets/"+file+".js");
}
for (const style of ["styles","experience","studio","legal","review"]) copyFileSync("assets/css/"+style+".css","dist/assets/css/"+style+".css");
for (const name of ["terminos","privacidad","contacto","acuerdo"]) copyFileSync("legal/"+name+".html","dist/legal/"+name+".html");
const html = read("index.html","utf8").replace(/<script src="assets\/lessons.js"[\s\S]*?lesson-english.js"><\/script>/,'<script src="assets/access.js"></script>');
if (html.includes("assets/lessons.js") || !html.includes("assets/access.js")) throw Error("Private content referenced");
write("dist/index.html",html);
write("dist/404.html","<!doctype html><meta charset=utf-8><title>404</title><a href='/'>PyVenture</a>");
write("dist/_routes.json",JSON.stringify({version:1,include:["/api"],exclude:[]}));
write("dist/_headers","/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: frame-ancestors 'none'; base-uri 'none'; object-src 'none'\n  Cache-Control: no-cache\n");
