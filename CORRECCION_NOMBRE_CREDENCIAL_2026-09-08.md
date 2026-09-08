# Corrección administrativa de nombre y revisión de impresión

Fecha: 8 de septiembre de 2026. Proyecto Firebase: `credencial-tup`.

## Objetivo y alcance

Permitir que administración corrija el nombre de una credencial de estudiante
sin obligarlo a reiniciar su trámite ni alterar los lotes que ya se están
entregando. La corrección se integra en el detalle de la solicitud, no en un
módulo adicional. Incluye solicitudes históricas sin `applicantType`.

La autorización de publicación comprende documentación, un commit, push a
`origin/main` y despliegue selectivo de la nueva función y Hosting. No incluye
migraciones, modificación masiva de registros, reglas ni extensión de correo.

## Guía para administración

1. Abrir **Solicitudes → Estudiantes** y buscar la solicitud. Para credenciales
   ya entregadas, cambiar el filtro de estatus a **Entregada** o **Todos**.
2. Abrir su detalle y pulsar **Corregir nombre**.
3. Revisar el nombre registrado, escribir el nombre correcto y el motivo.
4. Confirmar la corrección. Cancelar no guarda cambios.
5. Revisar el nombre en el detalle y en la vista de impresión. El mismo QR
   consulta el nombre corregido; no es necesario generar otro código.
6. Si la tarjeta física conserva el nombre incorrecto, usar **Imprimir
   credencial**. No volver a marcarla como impresa ni reabrir el lote por este
   motivo. El estado de entrega se conserva.

El aviso de corrección posterior a impresión es informativo y persistente:
abrir o cancelar el diálogo de impresión del navegador no certifica que se
haya producido una nueva tarjeta ni elimina el aviso.

## Ajustes implementados

- Botón exclusivo para estudiantes en el detalle de la solicitud.
- Ventana Angular Material con nombre anterior, nombre correcto, motivo,
  confirmación y cancelación. Ancho limitado a 94vw/560px, altura a 90dvh,
  foco inicial y restauración del foco al cerrar.
- Validación de nombre distinto, no vacío y de hasta 120 caracteres; motivo
  obligatorio de hasta 500. Se eliminan espacios extremos.
- Bloqueo de envíos duplicados y del cierre mientras se guarda. Los errores
  permanecen visibles y permiten volver a intentar o cancelar.
- Callable `correctCredentialName` con validación de autenticación y permisos
  administrativos en servidor. Rechaza docentes, colaboradores y registros
  inexistentes.
- Transacción que compara `expectedName` con el nombre vigente. Si otro
  administrador lo cambió, exige cerrar y volver a abrir la corrección.
- Actualización exclusiva de `name`, `updatedAt`, `nameCorrectedAt` y
  `nameCorrectedAfterPrint` en la solicitud seleccionada.
- Auditoría atómica `credential_request.name_corrected` con administrador,
  fecha, nombre anterior, nombre nuevo, motivo y estatus al corregir. La vista
  de auditoría incorpora etiqueta y resumen legibles para este evento.
- Actualización del detalle tras guardar sin sobrescribir un nombre más
  reciente recibido por el listener de Firestore.
- Aviso si al corregir el estatus era `PRINTED`, `READY_FOR_PICKUP` o
  `DELIVERED`. No constituye una nueva transición de estatus.
- Protección de impresión individual: bloqueo desde antes de preparar el QR,
  prevención de inicio durante una corrección u otra impresión y limpieza de
  estado, DOM temporal y listeners también si falla la preparación.

## Qué se conserva y cómo interactúa con Saeko

Se conservan folio, token e imagen QR existentes, estatus, historial de
transiciones, documentos, foto y vínculo con el lote. No se escriben otros
registros de credencial, perfiles institucionales, lotes ni correos.

La consulta pública del QR y la vista imprimible leen el nombre de la
solicitud, por lo que reflejan la corrección. La importación Saeko sigue
actualizando perfiles, no el nombre de credenciales ya registradas. Si el
perfil también contiene el error, debe corregirse en la fuente/importación
para evitar que se precargue en un trámite futuro. El comportamiento vigente
del cuatrimestre actualizado en QR no cambia.

## Resultado de la revisión del botón de impresión

El botón existente se muestra cuando hay folio y QR. Permite imprimir una
credencial **Impresa**, **Lista para entrega** o **Entregada**, con o sin lote.
Solo prepara la tarjeta y abre el diálogo del navegador; no cambia el estado
ni envía una notificación. Por eso se reutiliza y no se agrega otro botón de
reimpresión.

**Marcar impresa** es otra acción: mantiene las transiciones autorizadas y
las restricciones de solicitudes administradas por un lote. Ninguna de esas
reglas se elimina para permitir la reimpresión física individual.

## Validación automatizada de esta publicación

- `npm test -- --watch=false`: 51 pruebas frontend aprobadas en 11 archivos.
- `npm run build`: compilación de producción correcta. Advertencia no
  bloqueante: paquete inicial de 766.41 kB frente al presupuesto de 750 kB.
- `npm --prefix functions test`: 28 pruebas backend aprobadas; compila antes
  de ejecutar los tests.
- `npm --prefix functions run lint`: correcto.
- `npm --prefix functions run build`: correcto.

Las pruebas nuevas cubren autenticación, permisos, campos inválidos, conflictos
de nombre, los siete estatus, históricos, auditoría, QR sin regeneración,
aislamiento respecto de Saeko, cancelación, errores, bloqueo de doble envío,
actualizaciones concurrentes de la vista y reimpresión con/sin lote. El diálogo
del navegador se simula en pruebas; no demuestra una impresión física real.

## Archivos de la fase

Creados:

- Este documento.
- `functions/test/correct-name.test.mjs`.
- `src/app/features/admin/components/correct-name-dialog/correct-name-dialog.component.ts`.
- `src/app/features/admin/components/correct-name-dialog/correct-name-dialog.component.spec.ts`.

Modificados:

- `README.md`, `SPEC.md`, `SDD.md`.
- `functions/src/index.ts`.
- `src/app/core/models/audit-log.model.ts`.
- `src/app/core/models/credential-request.model.ts`.
- `src/app/core/services/credential-request.service.ts`.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts`.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.html`.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.spec.ts`.

No hay archivos eliminados ni cambios de dependencias.

## Publicación y comprobación

Base Git: `73f4223fd5b03f0a853711defd58144d2109d9c1`, rama `main`.
Antes de crear el commit se comprueban `git diff --check`, el contenido
preparado y que solo se incluyan los archivos anteriores. El commit que
contiene este documento identifica esta entrega.

Después de subir el commit a `origin/main`, publicar primero la función y
solo después la interfaz para que el botón tenga su backend disponible:

```bash
firebase deploy --only functions:correctCredentialName --project credencial-tup --non-interactive
firebase deploy --only hosting --project credencial-tup --non-interactive
```

Comprobar que la función esté disponible, que Hosting sirva el build publicado
y que Git termine limpio y sincronizado. El resultado efectivo del despliegue
y el SHA final se reportan en el cierre de la publicación; este procedimiento
no sustituye esa evidencia.

Pendiente de validación manual operativa: uso autenticado con una solicitud
autorizada, lectura de su QR antes/después, auditoría, uso en teléfono/tableta
y calidad/alineación de la tarjeta física reimpresa. No se corrigen nombres de
estudiantes reales solamente para probar una publicación.
