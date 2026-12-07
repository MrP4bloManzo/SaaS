# Demos por empresa

## Recorrido web de GlobalSolutions

Enlace directo: https://mrp4blomanzo.github.io/SaaS/demos/globalsolutions/

Es una vista previa interactiva, sin registro, para mostrar en unos tres minutos el seguimiento de una instalación de cámaras, su avance, checklist, evidencia ficticia y cierre. Incluye servicios de redes, soporte y proyectos web, directorio de ejemplo, búsqueda y filtros, creación de servicios ficticios y descarga de PDF y CSV.

Esta demostración funciona completamente en el navegador. No se conecta a la API ni a bases de datos de producción. Los cambios se conservan en el almacenamiento local con la clave `gs-operations-demo-v1`; el botón **Reiniciar** restaura únicamente esta muestra. Cada navegador tiene su propia copia. No introducir datos reales. Las evidencias son documentos generados de ejemplo, no archivos de instalaciones reales.

Los archivos fuente están en `public/demos/globalsolutions/` y se incluyen en `npm run build:web`. Las bibliotecas de PDF y las fuentes se sirven desde los recursos existentes del SaaS. La demo no modifica los accesos ni las demos autenticadas descritas abajo.

## Demos publicadas

Cada empresa tiene un enlace `https://mrp4blomanzo.github.io/SaaS/?demo=<empresa>`. La interfaz comparte los archivos estáticos; cada demo utiliza su propia API `demo-<empresa>`, esquema privado `demo_<empresa>`, cookie de sesión, bucket privado y canal de notificaciones. El esquema queda fijado en el código de cada API y no se elige mediante parámetros de la solicitud. Las tablas tienen RLS y los roles públicos no tienen permisos sobre los esquemas privados.

Los mensajes individuales con enlace y credenciales están en `.local/company-demos/<empresa>/INVITACION.txt`. El documento `.local/company-demos/PARA-ENVIAR.md` reúne los 20 mensajes y contactos pendientes. Estos archivos están excluidos de Git; no deben copiarse al sitio público.

Para publicar una actualización autorizada: ejecutar `npm test`, `npm run build:edge`, `npm run build:web` y `node scripts/publish-company-demos.js publish`. El comando usa la configuración privada existente de Supabase o `SUPABASE_ACCESS_TOKEN`. Conserva las cuentas y los servicios existentes, sin reiniciar las contraseñas. `node scripts/publish-company-demos.js verify` comprueba acceso, datos propios, cookie independiente y rechazo de sesiones de otra empresa y acceso anónimo. Después, `node scripts/publish-company-demos.js invitations` prepara los mensajes privados. GitHub Actions despliega la web al actualizar `main`.

No se envían correos automáticamente. Los usuarios de acceso son direcciones sintéticas `.test`. Los contactos recibidos no están verificados; InfraTec y AST Comunicaciones siguen pendientes. Las demos son entornos para evaluar el producto con datos ficticios.

## Demos locales

Preparar las 20 demos locales con `npm run demos:prepare`. Los accesos privados se guardan en `.local/company-demos/ACCESOS.md`, excluido de Git y de los archivos web públicos.

Cada demo tiene una base PGlite independiente, una cuenta de dirección con contraseña aleatoria propia, dos colaboradores ficticios y tres servicios de ejemplo. Los servicios muestran asignación, trabajo en progreso y cierre, con importes ilustrativos. Los giros se deducen del nombre y sirven únicamente como supuestos de demostración.

Para iniciar una empresa:

```powershell
npm run demo:empresa -- nibble-internet
```

Abre la URL indicada y usa las credenciales del archivo privado. Cada empresa tiene un puerto propio entre 3201 y 3220. Las cookies del navegador se comparten entre puertos del mismo host: al cambiar de empresa puede ser necesario iniciar sesión de nuevo. Las sesiones y los datos se validan en la base independiente de cada demo.

Detén la demo con Ctrl+C. Repetir la preparación conserva contraseñas, datos y cambios realizados; no restaura las muestras. El comando de inicio también prepara la empresa si todavía no existe; en ese caso consulta su archivo privado `.local/company-demos/<empresa>/access.json`.

Los correos aportados por el usuario se conservan como contactos sin verificar únicamente en `.local/company-demos/contacts.json`. InfraTec y AST Comunicaciones quedan pendientes. Las cuentas de acceso utilizan direcciones sintéticas `.test`; no representan identidades verificadas de las empresas y no se envían correos.

El modo local funciona solo en esta computadora y mantiene sus datos separados de los entornos publicados. Las evidencias en almacenamiento remoto y la suscripción Realtime no están configuradas en local.
