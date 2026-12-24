# Activar el correo de PyVenture

La base de datos de PyVenture ya está creada en París. El acceso por correo se mantiene desactivado hasta que se puedan entregar códigos a personas ajenas al equipo. Mientras tanto sigue disponible el perfil local.

## 1. Preparar una dirección de envío

Elige una cuenta de correo que controles y que puedas usar como remitente de PyVenture. Los alumnos verán esa dirección. Un proveedor de correo transaccional como [Brevo](https://www.brevo.com/es/) permite configurar un remitente. Consulta sus límites y requisitos de verificación antes de elegir un plan. No hace falta contratar un plan de Supabase de pago para configurar SMTP.

En el proveedor, verifica el remitente y abre **SMTP y API**. Genera una clave SMTP exclusiva para PyVenture. Guarda el servidor, puerto, usuario SMTP y clave en privado. Nunca subas esa clave a GitHub ni la pegues en el chat.

## 2. Conectar el remitente a Supabase

1. Abre el [proyecto PyVenture](https://supabase.com/dashboard/project/heieczpqexmrsgxafroj) y entra en **Authentication → Emails → SMTP Settings**.
2. Activa **Enable Custom SMTP**. Escribe la dirección verificada y el nombre PyVenture. Copia el servidor, puerto, usuario y clave SMTP directamente desde el proveedor. Guarda los cambios.
3. En **Authentication → URL Configuration**, configura **Site URL** con `https://aranprogram.github.io/pyadventure/`.
4. En **Authentication → Emails → Templates**, abre **Confirm signup** y **Magic Link**. En ambas plantillas usa como asunto «Tu código de PyVenture» y sustituye el contenido por este HTML. Guarda cada plantilla.

```html
<h2>Tu código de PyVenture</h2>
<p>Escribe este código en la pestaña donde lo solicitaste.</p>
<p style="font-size:28px;letter-spacing:4px"><strong>{{ .Token }}</strong></p>
<p>No lo compartas con nadie. Si no lo has pedido, ignora el mensaje.</p>
```

5. Mantén activados el proveedor Email, la confirmación del correo y el registro de usuarios. Revisa los límites de envío y configura una caducidad breve para el código, por ejemplo 600 segundos. El formulario admite entre 6 y 10 cifras.

## 3. Probar y publicar

Antes de publicar, activa `enabled: true` en una copia local de `assets/cloud-config.js` y ejecuta `python3 -m http.server 3000` desde la raíz. Usa una dirección propia ajena al equipo de Supabase. Comprueba el registro, el rechazo de códigos incorrectos, el cierre y el segundo inicio de sesión desde otro navegador. Verifica que una lección superada en el primero aparece en el segundo. La sesión se guarda por pestaña.

Tras confirmar el envío, publica el cambio de `enabled` en main y actualiza la versión de `cloud-config.js` en index.html para renovar la caché. El cliente solo admite una clave pública `sb_publishable_`. La migración de este directorio ya se aplicó en el proyecto original. No la vuelvas a ejecutar allí.

## Qué se recupera

El primer acceso permite elegir voluntariamente un perfil anterior en el dispositivo donde se practicaba. Se sincronizan nombre, avatar, lecciones completadas y días de práctica. Los XP y el nivel se calculan a partir de las lecciones. El código, los borradores y el historial se quedan en el dispositivo. Si aparece «Sin sincronizar», pulsa «Reintentar» antes de cambiar de dispositivo. El modo administrador no sube las soluciones de demostración.
