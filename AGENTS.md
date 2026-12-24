<div align="center">
  <img src="./assets/readme-banner.svg" alt="PyVenture · Aprende Python a tu ritmo" width="640">
  <p><strong>Guía de trabajo del agente</strong> · <a href="https://aranprogram.github.io/pyadventure/">Abrir el curso ↗</a></p>
</div>

# Cómo trabajar en PyVenture

Trabaja en remoto. Respeta las instrucciones de Arán y conserva el trabajo que él y Bea hayan incorporado al proyecto.

> [!IMPORTANT]
> **`fix/beta` es exclusiva de Bea.** No la modifiques, sincronices, fusiones, renombres ni elimines. Si necesitas un cambio de Bea, incorpóralo desde `main` cuando ya esté publicado allí.

## 01 · Ramas y publicación

| Rama | Uso | Qué puedes hacer |
| --- | --- | --- |
| `webnewbeta` | Desarrollo y pruebas del agente | Incorporar las novedades de `main`, editar y probar. Conservarla al terminar. |
| `main` | Producción en GitHub Pages | Integrar únicamente la versión comprobada en `webnewbeta`. |
| `fix/beta` | Trabajo de Bea | Dejarla intacta. |

1. **Revisa el punto de partida.** Compara `webnewbeta` con `main`. Identifica los cambios pendientes y conserva el trabajo ajeno. Evita sobrescribir el historial o publicar cambios ajenos al encargo.
2. **Prepara la prueba.** Incorpora las novedades de `main` en `webnewbeta`. Si falta la rama de trabajo, créala desde `main`. Haz allí todos los cambios del encargo.
3. **Comprueba el resultado.** Revisa las diferencias y prueba las funciones afectadas. Si algo falla, corrígelo y repite la prueba. Si falta una comprobación esencial, deja los cambios en `webnewbeta` y explica el bloqueo.
4. **Publica sin pedir otra aprobación.** Comprueba de nuevo si `main` ha avanzado. Si ha cambiado, incorpora las novedades en `webnewbeta` y repite las pruebas. Integra en `main` la versión verificada sin forzar la actualización.
5. **Verifica la entrega.** Confirma que ambas ramas contienen los cambios y quedan sincronizadas. Si cambia la web, comprueba el despliegue y abre la sección afectada en [GitHub Pages](https://aranprogram.github.io/pyadventure/).

## 02 · Identidad visual

Conserva el estilo de PyVenture. Usa los colores de [la hoja de estilos](./assets/css/styles.css), con violeta para las acciones principales y verde para indicar aciertos. Prioriza el contraste, el espacio de lectura y los iconos coherentes.

- **Lecciones.** Presenta una idea breve, un ejemplo y un reto. Mantén juntos el editor, la ejecución y el resultado. Deja las pistas cerca del ejercicio.
- **Movimiento.** Usa animaciones discretas que ayuden a seguir la acción. Respeta la preferencia de movimiento reducido y evita distraer mientras se escribe código.
- **README.** Conserva únicamente la imagen y el enlace directo al curso. Mantén las instrucciones de trabajo en este archivo.

## 03 · Antes de publicar

Aplica las comprobaciones que correspondan al cambio.

- [ ] **Idioma.** Revisa español e inglés, incluidos botones, avisos, errores, pistas y páginas informativas.
- [ ] **Tema.** Comprueba claro y oscuro en todas las vistas afectadas. Revisa el contraste del editor y de los mensajes de éxito y error.
- [ ] **Pantallas y teclado.** Prueba móvil y escritorio. Comprueba el foco visible, la navegación por teclado y que ningún control tape el contenido.
- [ ] **Curso.** Desde un perfil nuevo, verifica que las lecciones futuras permanecen ocultas y bloqueadas incluso con un enlace directo. Completa una lección, abre la siguiente y vuelve a repasar la anterior.
- [ ] **Datos.** Desde un perfil existente, verifica que se conservan el progreso, los borradores, el historial y las preferencias. Usa datos de prueba para las comprobaciones que cambien el estado.
- [ ] **Documentación.** Comprueba los enlaces, las imágenes y la coherencia de las instrucciones con el funcionamiento actual.

## 04 · Límites y comunicación

- Usa las conexiones remotas disponibles. No manejes el ordenador de Arán ni abras sus aplicaciones locales sin una petición expresa.
- Mantén GitHub Pages como alojamiento. No reactives Cloudflare ni el modo administrador salvo que Arán lo pida expresamente.
- No publiques credenciales ni datos personales de los estudiantes. Recuerda que los archivos entregados al navegador son públicos.
- Informa en español y con brevedad. Pide intervención solo ante un bloqueo real, una autenticación necesaria o una confirmación de seguridad obligatoria.
- Al terminar, indica qué cambió, qué pruebas pasaron y qué quedó sin verificar. Incluye el enlace al resultado y distingue entre una integración en GitHub y un despliegue confirmado.
