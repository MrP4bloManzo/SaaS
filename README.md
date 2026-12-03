# FieldConnect SaaS

Copia independiente de FieldConnect para comenzar su conversión a un servicio por suscripción. El proyecto original permanece en `../FieldConnect`.

## Arrancar aquí

Requisitos: Node.js 20 o posterior y dependencias instaladas. En una instalación nueva: `npm ci`.

```powershell
npm run dev:saas
```

Abre `http://127.0.0.1:3100`. El primer arranque crea una cuenta directiva con contraseña aleatoria; consulta `.local/ACCESOS-SAAS.txt`. Los datos se conservan en `.local/saas-db` al reiniciar. Puedes cambiar el puerto con `$env:SAAS_PORT='3101'`.

Este modo usa una base embebida local independiente, sin configurar PostgreSQL, Docker ni Supabase. No activa almacenamiento remoto de evidencias ni Realtime. Todavía no incorpora organizaciones, suscripciones o cobros.

## Validar y construir

```powershell
npm test
npm run build:web
npm run build:edge
```

Si un sandbox de Windows produce `EPERM` al resolver la ruta del perfil, configura solo para esa terminal `$env:NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main'` y repite el comando.

Para un PostgreSQL propio, `.env.example` contiene valores locales para una base y esquema `fieldconnect_saas`; `npm run db:init` y `npm start` usan esa configuración. No reutilices las credenciales del original. No hay despliegues automáticos ni remoto Git configurado.

El estado implementado y las siguientes etapas están en [docs/SAAS.md](docs/SAAS.md).

La configuración de publicación está documentada en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
