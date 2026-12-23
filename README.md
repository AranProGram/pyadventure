# 🐍 PyVenture

Curso interactivo de **Python en el navegador**. Ejecuta código real, supera retos y gana XP.

> Diseñado y mantenido por **Arán Alfaro Fortuny** · <trisararan@gmail.com>

---

## ✨ Características

- 🐍 **Python real** ejecutado en el navegador vía [Pyodide](https://pyodide.org).
- 📚 **9 módulos · 33 lecciones**, con exámenes por módulo y un examen final integrador.
- ▶ **Ejecutar & ✅ Comprobar** — cada reto tiene tests automáticos. Los programas con `input()` reciben valores escritos uno por línea.
- 🌗 **Tema claro / oscuro** y **idioma Español / Inglés**.
- 👤 **Perfil** — nombre, avatar, progreso y borradores por lección en `localStorage` (sin servidor).
- 💬 **Burbuja de IA** para preguntas rápidas.
- 📜 Páginas legales: [Acuerdo](legal/acuerdo.html), [Términos](legal/terminos.html), [Contacto](legal/contacto.html).

---

## 📁 Estructura

```
/  · root
├── index.html
├── README.md
├── assets/
│   ├── css/styles.css
│   ├── i18n.js
│   ├── avatars.js          ← avatares SVG inline (sin imágenes externas)
│   ├── lessons.js          ← banco de 30 lecciones en ES + EN
│   ├── runner.js           ← loader + runner de Pyodide
│   └── app.js              ← orquestador de pantallas
└── legal/
    ├── acuerdo.html
    ├── terminos.html
    └── contacto.html
```

---

## 🚀 Desplegar en GitHub Pages

1. Sube el repositorio a tu cuenta de GitHub.
2. En **Settings → Pages**, elige la rama `main` y la carpeta `/ (root)`.
3. Espera 1-2 minutos y abre `https://<tu-usuario>.github.io/<repo>/`.

Ninguna variable de entorno, ningún servidor, ningún paso de build.
Sólo HTML + CSS + JS estáticos.

---

## 🧪 Probar localmente

```bash
# Opción 1: abrir directamente
open index.html          # macOS
xdg-open index.html      # Linux

# Opción 2: servidor estático (recomendado)
python3 -m http.server 8000
# → http://localhost:8000
```

> La primera carga descarga ~15 MB de Pyodide desde el CDN de jsDelivr.
> Después queda cacheado en tu navegador.

---

## 🔧 Personalizar

- **Avatares** → edita `assets/avatars.js` (`glyphs[…]`).
- **Lecciones** → añade entradas en `assets/lessons.js` (sigue el formato `checks:[{label,py}]`).
- **Color principal** → cambia `--accent` en `assets/css/styles.css`.

---

## 📜 Licencia

Uso personal y educativo. Para redistribución comercial pide permiso.
