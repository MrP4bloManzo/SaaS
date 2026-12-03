# Conversión de FieldConnect a SaaS

## Punto de partida

Esta carpeta contiene una copia independiente del estado de trabajo de `../FieldConnect`, incluidos cambios sin commit. La referencia Git del original al copiar fue `d3063cca917d6c9ac50882c3fdafec0f262c6a14`; esa referencia por sí sola no representa todos los archivos copiados. La huella de cada archivo original se conserva localmente en `.local/source-manifest.json`.

Se excluyeron credenciales, historial Git, configuraciones locales, temporales, resultados, el portafolio ajeno a esta aplicación y los despliegues automáticos de GitHub/Render. Las dependencias instaladas se copiaron después como archivos independientes para trabajar sin conexión. No hay remoto Git configurado.

## Primera etapa implementada

- Frontend y API usan el mismo origen; se retiró el endpoint del Supabase original.
- `npm run dev:saas` inicia PostgreSQL embebido de desarrollo mediante PGlite en `.local/saas-db`, esquema `fieldconnect_saas`.
- El arranque local desactiva las credenciales de Supabase heredadas. No importa datos ni cuentas del original.
- Se crea un directivo local con contraseña aleatoria en `.local/ACCESOS-SAAS.txt`, excluido de Git.
- Los tickets, directorio, sesiones y reportes siguen usando la aplicación existente. La base empieza vacía.
- Storage de archivos y notificaciones Realtime requieren infraestructura independiente; este arranque no los activa. Las evidencias mediante enlaces conservan su comportamiento existente.

PGlite es exclusivamente para desarrollo local. La aplicación todavía representa una sola organización y no tiene suscripciones, cobros ni registro público.

## Siguientes etapas

1. **Organizaciones y membresías.** Distinguir la organización que contrata de las empresas atendidas en sus tickets. Definir propietario, directivo y administrador por organización.
2. **Aislamiento integral.** Aplicar contexto de organización autenticada a tickets, directorio, catálogos, reportes, auditoría, sesiones, notificaciones y archivos. Probar que un usuario de A no puede leer, modificar, descargar ni recibir eventos de B, incluso manipulando IDs. Comprobar membresía en el servidor.
3. **Alta y acceso.** Registro, creación de organización, invitaciones, verificación de correo y recuperación de contraseña. Preparar infraestructura nueva para correo y almacenamiento.
4. **Planes y límites.** Definir cuotas de usuarios, tickets y almacenamiento y aplicarlas en la API. Elegir precios, moneda y proveedor de pagos antes de implementar cobros; no se han fijado condiciones comerciales.
5. **Suscripciones.** Checkout, webhooks verificados e idempotentes, estados de suscripción y portal de facturación. Probar todo el ciclo en modo de pruebas.
6. **Operación.** Backups y restauración, monitorización, documentos definitivos de privacidad, pruebas de aislamiento y despliegue con dominio independiente.

## Criterio de lanzamiento

Demostrar aislamiento integral, altas e invitaciones, recuperación de acceso, límites del plan y recuperación de backups antes de ofrecer el servicio a varias organizaciones. Activar cobros después de validar las suscripciones en modo de pruebas.

`ORIGINAL-FIELDCONNECT.md` y `SUPABASE.md` se conservan como referencia histórica; sus destinos de publicación no pertenecen a esta copia.
