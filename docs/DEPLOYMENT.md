# Configuración de despliegue

- Repositorio: https://github.com/MrP4bloManzo/SaaS
- Web: https://mrp4blomanzo.github.io/SaaS/
- Proyecto Supabase: qgfnfpxjenjzmmdctqtp
- API: https://qgfnfpxjenjzmmdctqtp.supabase.co/functions/v1/saas-api
- Esquema privado: saas
- Archivos privados: saas-evidence
- Canal privado por cuenta: saas:notifications:<id>

## Publicar

1. Ejecutar `npm test`, `npm run build:web` y `npm run build:edge`.
2. Desplegar `supabase/functions/saas-api/index.ts` junto con `deno.json` y `shared/`.
3. Mantener `verify_jwt=false` en el gateway: la función comprueba sus propias sesiones opacas. Los endpoints protegidos exigen cuenta activa, versión de sesión y permisos vigentes.
4. La API obtiene la conexión y las claves del entorno privado de Supabase. Prioriza `SUPABASE_SECRET_KEYS` y admite `SUPABASE_SERVICE_ROLE_KEY` como respaldo.
5. GitHub Actions publica el frontend al actualizar `main`.

El origen permitido es `https://mrp4blomanzo.github.io`. Las tablas tienen RLS y el esquema no admite acceso directo de los roles públicos del navegador. Storage usa un bucket privado con archivos de hasta 5 MB y enlaces firmados de corta duración.

Los accesos de producción están únicamente en `.local/ACCESOS-SAAS-PRODUCCION.txt`. Las contraseñas, claves y tokens nunca se publican en Git ni en el frontend.
