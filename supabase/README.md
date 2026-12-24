# Activar el correo de PyVenture

La base de datos de PyVenture ya está creada en París. El acceso por correo está activado. El envío depende de la configuración SMTP de Supabase y del remitente de Brevo. Los pasos de configuración se incluyen como referencia.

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

Para probar en una copia local, ejecuta `python3 -m http.server 3000` desde la raíz. Usa una dirección propia ajena al equipo de Supabase. Comprueba el registro, el rechazo de códigos incorrectos, el cierre y el segundo inicio de sesión desde otro navegador. Verifica que una lección superada en el primero aparece en el segundo. Cierra y vuelve a abrir el navegador en modo normal. Debe aparecer el selector de perfiles sin pedir otro código. La sesión se guarda en el navegador y cada pestaña mantiene su propio perfil. Comprueba que «Cerrar sesión» desconecta todas las pestañas de ese navegador y que al volver a abrirlo se pide el correo.

El cliente solo admite una clave pública `sb_publishable_`. La migración de este directorio ya se aplicó en el proyecto original. No la vuelvas a ejecutar allí.

## Qué se recupera

El primer acceso permite elegir voluntariamente un perfil anterior en el dispositivo donde se practicaba. Se sincronizan nombre, avatar, lecciones completadas y días de práctica. Los XP y el nivel se calculan a partir de las lecciones. El código, los borradores y el historial se quedan en el dispositivo. Si aparece «Sin sincronizar», pulsa «Reintentar» antes de cambiar de dispositivo.

## Varios perfiles por correo

Aplica las migraciones en orden en una instalación nueva. La segunda asigna a cada perfil original el identificador de su cuenta para conservar sus datos y sus borradores locales. Los demás perfiles tienen identificadores propios. La política de acceso restringe las filas a su cuenta y la sincronización filtra además por perfil.

Para probarlo, entra en «Cambiar perfil», añade otro nombre y comprueba que empieza con cero XP. Completa una lección y vuelve al primer perfil. Comprueba los dos avances desde otro navegador con el mismo correo. Cualquier persona con la sesión abierta puede cambiar de perfil sin otro código.
