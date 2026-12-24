/* Controles comunes de idioma y tema para las páginas informativas. */
(function(){
  const prefs = window.PVPreferences;
  let settings = prefs.load();
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested === "es" || requested === "en") settings = prefs.save({lang:requested});

  function render(){
    prefs.apply(settings);
    document.querySelectorAll("[data-language]").forEach(el => {
      el.hidden = el.dataset.language !== settings.lang;
    });
    document.querySelectorAll("[data-es][data-en]").forEach(el => {
      el.textContent = settings.lang === "en" ? el.dataset.en : el.dataset.es;
    });
    const lang = document.getElementById("legalLang");
    const theme = document.getElementById("legalTheme");
    lang.textContent = settings.lang === "en" ? "Español" : "English";
    theme.textContent = settings.lang === "en" ?
      (settings.theme === "dark" ? "Light theme" : "Dark theme") :
      (settings.theme === "dark" ? "Tema claro" : "Tema oscuro");
    document.title = document.querySelector("[data-language='" + settings.lang + "'] h1").textContent + " · PyVenture";
  }
  document.getElementById("legalLang").addEventListener("click", () => {
    settings = prefs.save({lang:settings.lang === "es" ? "en" : "es"});
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", settings.lang);
      history.replaceState(null, "", url);
    }
    render();
  });
  document.getElementById("legalTheme").addEventListener("click", () => {
    settings = prefs.save({theme:settings.theme === "dark" ? "light" : "dark"});
    render();
  });
  window.addEventListener("storage", event => {
    if (event.key === prefs.key) {
      settings = prefs.load();
      render();
    }
  });
  render();
})();
