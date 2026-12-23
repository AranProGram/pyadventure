/* i18n dictionary — swap strings via data-i18n="key" on any element */
window.I18N = {
  es: {
    "setup.welcome":"Bienvenido, futuro programador",
    "setup.tagline":"Aprende Python ejecutando código real, directamente en tu navegador.",
    "setup.username":"¿Cómo te llamas?",
    "setup.avatar":"Elige tu avatar",
    "setup.language":"Idioma",
    "setup.theme":"Tema",
    "setup.legal":"Acepto el <a href=\"legal/acuerdo.html\" target=\"_blank\">Acuerdo de Usuario</a> y los <a href=\"legal/terminos.html\" target=\"_blank\">Términos y Condiciones</a>.",
    "setup.start":"Empezar a programar →",
    "menu.level":"Nivel",
    "menu.contact":"Contacto",
    "menu.reset":"Borrar progreso",
    "menu.subtitle":"Curso interactivo de Python. Ejecuta código real, resuelve retos, sube de nivel.",
    "menu.continue":"Continuar donde lo dejé",
    "menu.start_over":"Empezar desde el principio",
    "lesson.back_menu":"← Menú",
    "lesson.explanation":"Explicación de esta lección",
    "lesson.show_lessons":"📚 Ver todas las lecciones",
    "lesson.hide_lessons":"Ocultar lecciones",
    "lesson.editor":"Tu código",
    "lesson.run":"Ejecutar",
    "lesson.check":"Comprobar",
    "lesson.hint":"Pista",
    "lesson.solution":"Ver solución",
    "lesson.reset_code":"Reiniciar",
    "lesson.output":"Salida",
    "lesson.input_values":"Valores para input() (uno por línea)",
    "chat.ask":"Pregunta a la IA",
    "ui.exam":"Examen",
    "ui.module":"Módulo",
    "ui.lessons":"lecciones",
    "toast.welcome":"¡Bienvenido, {name}!",
    "toast.xp":"🎉 +{xp} XP",
    "toast.all_pass":"✅ Todos los checks pasan",
    "toast.fail":"❌ Algún check no pasa. Mira la salida.",
    "toast.no_input":"Python aún no está listo. Espera un instante…",
    "toast.solution":"👁 Solución cargada. Ejecútala para ver cómo funciona.",
    "toast.hint":"💡 Pista: {hint}",
    "toast.reset_done":"Progreso borrado",
    "confirm.reset":"¿Borrar todo tu progreso? Esta acción no se puede deshacer.",
    "confirm.solution":"¿Ver la solución? Perderás XP en esta lección si aún no la has completado.",
    "pyStatus.loading":"⏳ Cargando Python…",
    "pyStatus.ready":"✅ Python listo",
    "pyStatus.error":"❌ Error al cargar Python",
    "out.ready":"Pulsa ▶ Ejecutar para lanzar tu código.",
    "out.running":"⏳ Ejecutando…",
    "out.killed":"⏹ Cancelado"
  },
  en: {
    "setup.welcome":"Welcome, future developer",
    "setup.tagline":"Learn Python by running real code, right in your browser.",
    "setup.username":"What's your name?",
    "setup.avatar":"Pick your avatar",
    "setup.language":"Language",
    "setup.theme":"Theme",
    "setup.legal":"I accept the <a href=\"legal/acuerdo.html?lang=en\" target=\"_blank\">User Agreement</a> and the <a href=\"legal/terminos.html?lang=en\" target=\"_blank\">Terms & Conditions</a>.",
    "setup.start":"Start coding →",
    "menu.level":"Level",
    "menu.contact":"Contact",
    "menu.reset":"Reset progress",
    "menu.subtitle":"Interactive Python course. Run real code, solve challenges, level up.",
    "menu.continue":"Continue where I left off",
    "menu.start_over":"Start from the beginning",
    "lesson.back_menu":"← Menu",
    "lesson.explanation":"Lesson explanation",
    "lesson.show_lessons":"📚 Show all lessons",
    "lesson.hide_lessons":"Hide lessons",
    "lesson.editor":"Your code",
    "lesson.run":"Run",
    "lesson.check":"Check",
    "lesson.hint":"Hint",
    "lesson.solution":"Show solution",
    "lesson.reset_code":"Reset",
    "lesson.output":"Output",
    "lesson.input_values":"Values for input() (one per line)",
    "chat.ask":"Ask the AI",
    "ui.exam":"Exam",
    "ui.module":"Module",
    "ui.lessons":"lessons",
    "toast.welcome":"Welcome aboard, {name}!",
    "toast.xp":"🎉 +{xp} XP",
    "toast.all_pass":"✅ All checks pass",
    "toast.fail":"❌ Some checks fail. Check the output.",
    "toast.no_input":"Python isn't ready yet. Hold on…",
    "toast.solution":"👁 Solution loaded. Run it to see how it works.",
    "toast.hint":"💡 Hint: {hint}",
    "toast.reset_done":"Progress reset",
    "confirm.reset":"Erase all your progress? This action cannot be undone.",
    "confirm.solution":"View the solution? You'll lose XP on this lesson if not yet completed.",
    "pyStatus.loading":"⏳ Loading Python…",
    "pyStatus.ready":"✅ Python ready",
    "pyStatus.error":"❌ Couldn't load Python",
    "out.ready":"Press ▶ Run to launch your code.",
    "out.running":"⏳ Running…",
    "out.killed":"⏹ Cancelled"
  }
};

// Apply translations to every element with [data-i18n].
window.applyI18n = function(lang){
  const dict = window.I18N[lang] || window.I18N.es;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k = el.getAttribute("data-i18n");
    const v = dict[k];
    if (typeof v === "string") el.innerHTML = v;
  });
  // Localised lesson content is loaded by app.js after i18n is applied.
  window.t = function(key, vars){
    let s = dict[key] || key;
    if (vars) for (const k2 in vars) s = s.replace("{"+k2+"}", vars[k2]);
    return s;
  };
};
