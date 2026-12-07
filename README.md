# SaaS

Aplicación de gestión de servicios, personal, seguimiento y reportes con identidad neutral.

## Usar la aplicación

- Web: https://mrp4blomanzo.github.io/SaaS/
- API: https://qgfnfpxjenjzmmdctqtp.supabase.co/functions/v1/saas-api
- Los accesos privados se conservan en `.local/ACCESOS-SAAS-PRODUCCION.txt`.

## Desarrollo local

Requiere Node.js 20 o posterior. Instala las dependencias con `npm ci` y ejecuta:

```powershell
npm run dev:saas
```

Abre `http://127.0.0.1:3100`. La cuenta local está en `.local/ACCESOS-SAAS.txt`. Los datos de desarrollo se guardan en `.local/saas-db` y son independientes de producción.

## Demos por empresa

GlobalSolutions tiene un [recorrido web interactivo sin registro](https://mrp4blomanzo.github.io/SaaS/demos/globalsolutions/) con datos ficticios. Sus cambios se guardan solo en el navegador y la muestra se puede reiniciar.

Las demos publicadas usan enlaces propios, por ejemplo `https://mrp4blomanzo.github.io/SaaS/?demo=nibble-internet`. Los accesos y mensajes para compartir se guardan únicamente en `.local/company-demos/PARA-ENVIAR.md`. Consulta el [modo de uso](docs/DEMOS.md).

Para pruebas locales independientes, ejecuta `npm run demos:prepare`; sus accesos están en `.local/company-demos/ACCESOS.md`.

## Verificar y construir

```powershell
npm test
npm run build:web
npm run build:edge
```

Si el sandbox de Windows impide resolver la ruta del perfil, configura `$env:NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main'` en esa terminal.

GitHub Actions verifica y publica la interfaz al actualizar `main`. La API se despliega por separado en Supabase. Consulta [la configuración de despliegue](docs/DEPLOYMENT.md).

La identidad es neutral. Esta versión conserva los módulos de operación actuales; no añade organizaciones múltiples, suscripciones ni cobros.
