# Despliegue de SaaS

- Repositorio: https://github.com/MrP4bloManzo/SaaS
- Frontend publicado: https://mrp4blomanzo.github.io/SaaS/
- Proyecto Supabase: qgfnfpxjenjzmmdctqtp
- API desplegada: https://qgfnfpxjenjzmmdctqtp.supabase.co/functions/v1/fieldconnect-api
- Esquema privado: fieldconnect_saas

El workflow `.github/workflows/pages.yml` instala dependencias, ejecuta pruebas, construye la web y publica con GitHub Pages al actualizar `main`.

La base y la API se despliegan por separado. No basta con publicar el frontend para habilitar el login. La configuración pública solo contiene la URL de la API; las claves se conservan en el entorno privado de Supabase.

## Backend

1. Verificar acceso al proyecto `qgfnfpxjenjzmmdctqtp` y revisar las tablas antes de inicializar.
2. Generar el SQL con `schemaBundle('fieldconnect_saas')` de `src/database-schema.js` y aplicarlo únicamente a ese proyecto. No importar datos reales del proyecto original.
3. Crear cuentas nuevas con contraseñas aleatorias y guardar los accesos solo en `.local/`. No reutilizar las cuentas locales o las del sistema original.
4. Ejecutar `npm run build:edge` y desplegar `supabase/functions/fieldconnect-api/index.ts`, incluyendo `deno.json` y `shared/`.
5. La función usa autenticación propia; configurar `verify_jwt=false` en el gateway. Verifica las sesiones opacas en cada endpoint protegido. El origen permitido por defecto es `https://mrp4blomanzo.github.io`.
6. Revisar RLS y permisos del esquema, comprobar login, rechazo de peticiones anónimas y acceso a datos. Verificar Storage privado y Realtime con las credenciales del entorno del proyecto nuevo.

La documentación en `ORIGINAL-FIELDCONNECT.md` y `SUPABASE.md` describe el proyecto anterior y se conserva solo como referencia histórica.

## Estado verificado

Despliegue completado en el proyecto SaaS (`qgfnfpxjenjzmmdctqtp`). La función `fieldconnect-api` está activa y prioriza las claves modernas de `SUPABASE_SECRET_KEYS`; conserva el respaldo de `SUPABASE_SERVICE_ROLE_KEY` para entornos anteriores.

Se verificaron los accesos de administrador y directivo, consultas de tickets, catálogos, analítica y notificaciones, cookies HttpOnly/Secure/Partitioned, CORS y rechazo de solicitudes sin sesión u orígenes ajenos. Storage usa un bucket privado y pasó una carga temporal y descarga firmada con limpieza posterior. El WebSocket autenticado de notificaciones pasó la conexión al canal privado; el navegador mostró el panel y el estado conectado en tiempo real.

Las cuentas de producción son nuevas. Sus accesos se guardan únicamente en `.local/ACCESOS-SAAS-PRODUCCION.txt`; los accesos de `dev:saas` continúan siendo independientes. No se importaron datos del proyecto FieldConnect original. El token temporal de administración se conserva localmente y no forma parte de la aplicación publicada.
