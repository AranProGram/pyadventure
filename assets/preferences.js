/* Preferencias compartidas por el curso y las páginas informativas. */
(function(){
  const key = "pv_settings";
  function load(){
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch {}
    return {
      ...saved,
      theme: saved.theme === "light" ? "light" : "dark",
      lang: saved.lang === "en" ? "en" : "es"
    };
  }
  function apply(settings){
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.lang = settings.lang;
    document.documentElement.lang = settings.lang;
  }
  function save(changes){
    const settings = {...load(), ...changes};
    try { localStorage.setItem(key, JSON.stringify(settings)); } catch {}
    apply(settings);
    return settings;
  }
  window.PVPreferences = {load, apply, save, key};
  apply(load());
})();
