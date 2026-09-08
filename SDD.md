# SDD - Diseno tecnico Credenciales Institucionales TUP

## 1. Resumen de arquitectura

La aplicacion usa Angular en Firebase Hosting y Firebase como backend
serverless.

Componentes principales:

- Angular SPA.
- Firebase Authentication.
- Cloud Firestore.
- Firebase Storage.
- Cloud Functions for Firebase.
- Firebase Trigger Email.
- Firebase Hosting.

Proyecto Firebase: `credencial-tup`.

## 2. Estructura frontend

Rutas principales:

- `/login`: acceso con Google institucional.
- `/student`: portal del solicitante.
- `/my-credential`: portal de solicitud reutilizado por administradores.
- `/admin`: portal administrativo.
- `/verify/:token`: verificacion publica por QR.

Carpetas principales:

- `src/app/features/auth/pages/login-page/`
- `src/app/features/student/pages/student-dashboard/`
- `src/app/features/admin/pages/admin-dashboard/`
- `src/app/features/verification/pages/credential-verification/`
- `src/app/core/services/`
- `src/app/core/guards/`
- `src/app/core/models/`
- `src/app/core/auth/`
- `src/app/core/ui/`

## 3. Autenticacion y roles

La autenticacion se realiza con Google Workspace Education.

Dominio permitido:

- `tecplayacar.edu.mx`

Clasificacion de solicitantes:

- `STUDENT`: correo `tup` + 4 o mas digitos.
- `TEACHER`: correo `tup-d` + uno o mas digitos.
- `STAFF`: resto de correos institucionales.

Administradores:

- Se gestionan desde el modulo administrativo.
- El backend valida permisos con claims/coleccion de administradores antes de
  operaciones sensibles.
- Conservan el rol `admin` al entrar a `/my-credential`; el tipo de solicitante
  `STUDENT | TEACHER | STAFF` se resuelve por separado desde el perfil
  institucional o el correo.

## 4. Modelo de datos

### `credential_requests/{requestId}`

Campos principales:

- `uid`
- `email`
- `applicantType`: `STUDENT | TEACHER | STAFF`
- `requestType`: `FIRST_TIME | REPLACEMENT`
- `studentId`
- `name`
- `nameCorrectedAt` (opcional)
- `nameCorrectedAfterPrint` (opcional, aviso informativo; no cambia el estatus)
- `career`
- `cycle`
- `phone`
- `status`
- `photoUrl`
- `documents`
- `reviewNotes`
- `rejectionReason`
- `credentialNumber`
- `qrToken`
- `verificationUrl`
- `qrImageUrl`
- `qrImageStoragePath`
- `printBatchId`
- `studentFollowUpAt`
- `studentFollowUpNote`
- `studentFollowUpPending`
- `timeline`
- `submittedAt`
- `updatedAt`
- `reviewedAt`
- `printedAt`
- `printedBy`
- `readyForPickupAt`
- `readyForPickupBy`

Estados del lote: `CREATED`, `PRINTED`, `READY_FOR_PICKUP`.

- `readyForPickupAt`
- `deliveredAt`
- `source`
- `importedAt`

### `institutional_profiles/{email}`

Fuente operativa equivalente a Saeko/importacion manual.

La importación actualiza perfiles, no solicitudes existentes. Para estudiantes
existentes, `importInstitutionalProfiles` lee cada bloque de hasta 450 perfiles
dentro de una transacción y actualiza solo `academicStatus`, `active`, `career`,
`currentTerm`, `importedAt` y `updatedAt`. Preserva nombre, matrícula, tipo,
origen y datos históricos; `active` se deriva de `academicStatus === ACTIVE`.
Los perfiles nuevos reciben todos los datos validados del archivo. Se rechaza
convertir un perfil existente de estudiante a otro tipo o viceversa.
La importación de docentes/colaboradores mantiene su comportamiento anterior.
El resumen de auditoría identifica `studentUpdateScope: ACADEMIC_ONLY`.
No hay atomicidad global entre bloques: si falla uno posterior, pueden existir
bloques previos aplicados, igual que con el procesamiento por lotes anterior.

En la creación de solicitudes de estudiantes,
el programa importado es una precarga editable; la carrera enviada por el
solicitante es la que valida y persiste `createCredentialRequest`.
Nombre, matrícula, cuatrimestre, tipo de solicitante y bloqueo por estatus
institucional conservan su precedencia y validación actuales.
Una actualización del perfil en tiempo real no sobrescribe una carrera que el
estudiante ya editó en el formulario. Los programas importados que no coincidan
con el catálogo se mantienen como opción visible.

`submitCredentialCorrection` acepta `career?: string` solo para solicitudes
de estudiantes rechazadas y del mismo UID. Valida texto no vacío de hasta 160
caracteres, permite corregir únicamente la carrera y conserva el flujo
`REJECTED` con `studentFollowUpPending=true`. Timeline y auditoría registran
el cambio. No se modifica el perfil Saeko ni otras credenciales del usuario.

Campos esperados:

- `email`
- `applicantType`
- `academicStatus`
- `studentId`
- `name`
- `career`
- `currentTerm`
- `position`
- `updatedAt`

### `print_batches/{batchId}`

- `createdBy`
- `requestIds`
- `status`
- `total`
- `createdAt`
- `printedAt`

### `audit_logs/{logId}`

- `actorUid`
- `action`
- `entity`
- `entityId`
- `before`
- `after`
- `timestamp`

### `mail/{mailId}`

Coleccion consumida por Trigger Email.

- `to`
- `message.subject`
- `message.html`
- `message.text`

### Descargas y carga de Excel en Importación

`ImportSpreadsheet` genera archivos XLSX en el navegador bajo demanda y lee la
primera hoja de los archivos recibidos. Los adaptadores XLSX se cargan mediante
imports dinámicos; CSV conserva su parser y ambas entradas comparten las mismas
normalizaciones y validaciones de filas. No cambia el contrato de las Functions.

Plantilla Saeko: `matricula, correo, nombre, programa, cuatrimestre, estatus,
puesto, tipo`. Plantilla histórica: `matricula, correo, nombre, programa,
cuatrimestre, folio, estatus, fecha_entrega, telefono`.
Las fechas de Excel se convierten a ISO para el importador. Matrículas, folios,
teléfonos y texto con prefijos de fórmula se exportan como texto literal.

`listProfilesForExport` y `listLegacyCredentialsForExport` realizan lecturas de
servidor paginadas de 500 documentos, ordenados por ID. La segunda filtra por
`source == LEGACY_IMPORT`. No usan filtros visuales ni datos parciales del
listener; un fallo en cualquier página impide descargar un resultado parcial.
Las reglas existentes requieren administración para estas consultas, sin cambios
de permisos. Es una consulta paginada del estado disponible durante la lectura,
no un snapshot transaccional para recuperación.

El archivo descargado agrega una hoja `Instrucciones` y columnas informativas.
Los estados históricos no se convierten artificialmente a entregados: estados
actuales distintos de `PRINTED`/`DELIVERED` son de consulta y el importador los
marca inválidos. La descarga nunca escribe en Firestore ni dispara correos.

Dependencias de interfaz: [write-excel-file](https://github.com/catamphetamine/write-excel-file)
y [read-excel-file](https://github.com/catamphetamine/read-excel-file), entradas
`universal` compatibles con navegador. No se integran herramientas de autoría
de documentos del entorno de desarrollo en la aplicación.

## 5. Storage

Rutas:

- `credential-requests/{uid}/{folder}/photo-{fileName}`
- `credential-requests/{uid}/{folder}/evidence-{fileName}`
- `credential-requests/{uid}/{requestId}/correction-{timestamp}/photo-{fileName}`
- `credential-requests/{uid}/{requestId}/correction-{timestamp}/evidence-{fileName}`
- `credential-templates/{type}-{side}.png`
- `credential-templates/{type}-{side}.svg`

Reglas:

- Fotos: JPG/PNG, maximo 10 MB.
- Comprobantes: JPG/PNG/PDF, maximo 10 MB.
- Templates: PNG/SVG, maximo 5 MB.
- Usuarios solo crean archivos propios.
- Administradores pueden leer archivos de solicitudes.
- Las correcciones de solicitudes rechazadas se guardan en subcarpetas
  `correction-*` bajo el `requestId` original.

El frontend normaliza MIME de `.jpg` a `image/jpeg` para compatibilidad con
celulares y reglas de Storage.

Las fotos de credencial se comprimen en el navegador antes de subirse:

- Salida: JPEG.
- Dimension maxima: 1200 px por lado.
- Calidad inicial: 0.86.
- Objetivo aproximado: menor a 900 KB cuando sea posible.
- Aplica a solicitudes nuevas, reposiciones y correcciones.

Secuencia de experiencia durante la compresion:

1. El componente conserva temporalmente el archivo original y crea su URL de
   preview en cuanto el usuario lo selecciona.
2. El componente fuerza la deteccion de cambios y `waitForPreviewPaint()`
   espera dos `requestAnimationFrame()` consecutivos para permitir que Angular
   actualice el DOM y el navegador pinte la vista previa antes de comenzar el
   procesamiento.
3. Durante la compresion, la tarjeta muestra el estado `Optimizando` y un
   `mat-progress-bar` indeterminado dentro de una region `status` con
   `aria-live="polite"`.
4. Al terminar, el archivo y el preview temporales se sustituyen por el JPEG
   optimizado y se refresca explicitamente la vista. Si ocurre un error, se
   limpian el archivo y la URL temporal.

El input de archivo se limpia inmediatamente despues de capturar la referencia
al `File`, de modo que el usuario pueda volver a seleccionar la misma imagen si
necesita reintentar, sin borrar cache ni reiniciar la sesion.

La misma secuencia se utiliza para la foto del formulario principal y para las
fotos corregidas de solicitudes rechazadas. El comportamiento es comun para
escritorio y movil.

Los comprobantes no se comprimen por defecto para conservar legibilidad de
recibos y documentos PDF.

## 6. Cloud Functions

Funciones callable principales:

- `createCredentialRequest`
- `updateCredentialRequestStatus`
- `correctCredentialName`
- `submitCredentialCorrection`
- `createPrintBatch`
- `markPrintBatchPrinted`
- `markCredentialDelivered`
- `importInstitutionalProfiles`
- `importLegacyCredentials`
- `ensureCredentialQrImage`
- `verifyCredential`
- `upsertAdminUser`
- `deleteAdminUser`

Responsabilidades:

- Validar usuario autenticado.
- Validar rol administrativo.
- Validar dominio institucional.
- Validar tipo de solicitante.
- Validar estatus y transiciones.
- Validar primera vez contra reposicion.
- Validar comprobante obligatorio en reposicion.
- Generar folio.
- Generar token QR.
- Crear auditoria.
- Crear documentos de correo.

`verifyCredential` consulta el perfil institucional y, para estudiantes
(incluidos históricos sin `applicantType`), devuelve la licenciatura y el
cuatrimestre no vacíos del perfil o, por campo, el dato de la credencial.
`careerSource` y `cycleSource` (`PROFILE | CREDENTIAL`) distinguen datos actuales
y registrados. El campo opcional `academicStatus` muestra Activo, Baja, Egresado
o Suspendido; sin perfil se devuelve `null` y no se inventa un estatus académico.
El nombre siempre proviene de la credencial, incluidas correcciones administrativas.
Docentes y colaboradores mantienen su respuesta anterior. Se conserva la
validación de vigencia y el token QR. No se escriben datos ni notificaciones.

### Corrección administrativa del nombre

`correctCredentialName({ requestId, name, expectedName, reason })` requiere
autenticación y rol administrativo validado en el servidor. Acepta únicamente
solicitudes `STUDENT` o históricas sin `applicantType`. Valida campos no vacíos,
nombre de hasta 120 caracteres y motivo de hasta 500; elimina espacios extremos
y rechaza nombres sin cambios.

Una transacción compara `expectedName` con el nombre vigente para evitar
sobrescribir una corrección concurrente. Actualiza solamente `name`, `updatedAt`
y los campos opcionales `nameCorrectedAt` y `nameCorrectedAfterPrint` de la
solicitud. Este último indica que, al corregir, el estatus era `PRINTED`,
`READY_FOR_PICKUP` o `DELIVERED`; no es un estado de producción ni una constancia
de reimpresión. La misma transacción crea auditoría
`credential_request.name_corrected` con actor, fecha, nombre anterior, nombre
nuevo, motivo y estatus existente. No escribe perfiles, lotes ni correo.

La ventana `CorrectNameDialogComponent`, abierta desde el detalle de la
solicitud, bloquea envío duplicado y cierre mientras guarda, muestra errores
y restaura el foco al cerrar. Su ancho se limita a 94vw/560px y su altura a
90dvh. El panel conserva el nombre recibido por el listener si ya cambió de
nuevo antes de cerrar la ventana. La auditoría presenta nombres y motivo.

La vista imprimible y `verifyCredential` leen el nombre de la solicitud, por
lo que no se regenera el token ni la imagen QR. Se reutiliza `printCredential`:
prepara la tarjeta y abre la impresión del navegador sin cambiar estatus,
notificar o mover lotes. Su bloqueo empieza antes de preparar imágenes y se
libera también si esa preparación falla. La corrección y la impresión no
se inician simultáneamente desde el mismo panel.

Para licenciatura y cuatrimestre, el panel administrativo mantiene una vista
de perfiles separada en una señal, sin mutar `requests` ni `requestsById`.
Al seleccionar una solicitud carga su perfil; al imprimir individualmente o
por lote vuelve a consultarlo mediante `getDocFromServer`. La dependencia
`INSTITUTIONAL_PROFILE_READER` permite pruebas aisladas con TestBed.
Las lecturas se agrupan de diez en diez, deduplicadas por correo, con límite
de 15 segundos por lectura. Un fallo interrumpe la impresión y libera el
estado ocupado; solo un perfil realmente ausente permite el respaldo histórico.
`credentialTemplatePrograma` y `credentialTemplateNivel` aplican la prioridad
del perfil por campo, tanto a la vista previa como a las tarjetas del lote.
Estos cambios no alteran las reglas de reposición con comprobante ni de lotes.

Pruebas automatizadas cubren permisos, validación, concurrencia, los siete
estatus, históricos, auditoría, QR sin regeneración, cancelación, errores y
reimpresión individual con/sin lote. La impresión física y el uso con cuentas
reales requieren validación manual. La publicación de esta mejora requiere
desplegar la nueva callable `correctCredentialName` y Hosting; no requiere
migración de datos ni cambio de reglas.

## 7. Reglas de negocio backend

Reglas criticas implementadas tambien en Functions:

- Solo correos institucionales pueden operar.
- Solicitante bloqueado por baja, egreso o suspension no puede crear solicitud.
- Primera vez solo se permite una vez.
- Credencial historica importada bloquea primera vez.
- Reposicion requiere comprobante.
- `REJECTED` solo vuelve a `UNDER_REVIEW` cuando existe seguimiento del
  solicitante.
- `APPROVED_FOR_PRINT` no puede avanzar individualmente a `PRINTED` cuando la
  solicitud pertenece a un lote con estado `CREATED`.
- El cierre de un lote reconcilia solicitudes ya avanzadas: conserva
  `PRINTED`, `READY_FOR_PICKUP` y `DELIVERED`, y actualiza unicamente las que
  siguen en `APPROVED_FOR_PRINT`.
- Campos de folio, QR y estatus se controlan desde backend/rol autorizado.

## 8. Frontend solicitante

El portal del solicitante usa una interfaz responsive y modular para
estudiantes, docentes y colaboradores.

Estructura visual:

- Encabezado institucional con logo, tipo de cuenta y cierre de sesion.
- Alerta superior cuando una solicitud rechazada requiere seguimiento.
- Tarjeta de perfil detectado por correo institucional.
- Formulario dividido en datos para credencial, guia de fotografia y carga de
  archivos.
- Vista previa inmediata de la foto de credencial y del comprobante cuando es
  imagen.
- Estado `Optimizando` y barra de progreso indeterminada mientras se procesa la
  foto principal o una foto corregida, sin esperar al envio del formulario.
- Las tarjetas de carga usan contenedores flexibles, truncado de nombres largos
  y ancho maximo para evitar desbordes en botones o previews.
- Resumen de envio con boton principal.
- Panel lateral o inferior de solicitudes con timeline y correcciones.
- Accesibilidad basica con `aria-labelledby`, regiones `alert/status`, foco
  visible, botones tipados y controles de archivo fuera del orden de tabulacion
  cuando se activan mediante botones visibles.

Los iconos son SVG inline para mantener alineacion, evitar dependencias
adicionales y conservar nitidez en escritorio y movil.

## 9. Frontend administrativo

El panel administrativo se organiza por menu lateral:

- Dashboard.
- Solicitudes.
- Lotes de impresion.
- Entrega de credenciales.
- Importacion.
- Reportes.
- Auditoria.
- Administradores.
- Diseno credencial.

El encabezado ofrece la acción `Mi credencial`, que navega a
`/my-credential`. Esta ruta está protegida para el rol `admin` y carga el mismo
`StudentDashboardComponent` del portal solicitante con una marca de ruta para
mostrar `Volver al panel`. No se duplican formularios, servicios, validaciones,
subidas ni reglas de solicitud.

Los administradores pueden procesar su propia solicitud con las transiciones
existentes. `createCredentialRequest` registra al administrador como propietario
por UID y `updateCredentialRequestStatus` registra al mismo UID como actor de la
acción administrativa, manteniendo trazabilidad en timeline y `audit_logs`.

El modulo de solicitudes usa pestañas por tipo de credencial y busqueda
transversal por identificador, nombre, correo, programa o puesto.

La interfaz administrativa mantiene una capa visual transversal:

- Menu lateral colapsable con `aria-current`, foco visible y botones tipados.
- Encabezado y topbar con jerarquia clara y textos que ajustan linea en movil.
- Cards con borde institucional, sombra ligera y espaciado consistente.
- Formularios y acciones con ancho flexible para evitar desbordes.
- Tablas de reportes e importacion con desplazamiento horizontal controlado.
- Iconografia SVG inline, decorativa cuando no aporta informacion adicional.

Esta capa no modifica rutas, servicios, modelos, validaciones ni contratos de
datos; solo afecta plantillas y estilos.

El modulo de administradores precarga accesos en segundo plano y actualiza la
lista local al agregar o quitar usuarios para evitar botones bloqueados por
recargas completas de la lista.

## 10. Diseno e impresion de credenciales

El editor visual guarda configuracion por tipo y lado de credencial.

Elementos configurables:

- Foto.
- Nombre.
- Identificador.
- Nivel/ciclo.
- Programa/puesto.
- QR.

El render de impresion usa medida PVC:

- 8.6 cm x 5.4 cm.

Las credenciales se imprimen por pagina y deben conservar posicion y tamano
del diseñador.

Para lotes, el frontend renderiza la fuente imprimible solo durante la
preparacion del lote seleccionado. La impresion incluye unicamente solicitudes
`APPROVED_FOR_PRINT`, muestra la etapa de preparacion, limita la espera de
imagenes y limpia el estado de carga aunque el navegador no emita el evento
`afterprint`.

## 11. Correo institucional

Functions generan correos HTML institucionales en `mail`.

Trigger Email envia los mensajes usando la cuenta configurada:

- Remitente: `noreply@tecplayacar.edu.mx`.

Plantillas:

- Solicitud recibida.
- En revision.
- Rechazo.
- Aprobada para impresion.
- Impresa.
- Lista para entrega.

No se envian correos masivos por importacion historica.

## 12. Seguridad

Capas:

- Guards de Angular para UX y navegacion.
- Firebase Auth para identidad.
- Firestore Rules para lectura/escritura basica.
- Storage Rules para archivos.
- Cloud Functions para reglas criticas.

La UI no se considera fuente de verdad para permisos ni transiciones.

## 13. Pruebas y validacion

Comandos requeridos antes de versionar:

```bash
npm run build
npm test -- --watch=false
npm --prefix functions test
npm --prefix functions run lint
npm --prefix functions run build
```

Validaciones manuales recomendadas:

- `/login` carga sin errores.
- `/student` sin sesion redirige a `/login`.
- `/admin` sin sesion redirige a `/login`.
- `/verify/token-invalido` muestra estado invalido.
- QR real muestra credencial valida.
- Carga de foto muestra preview.
- Carga de foto muestra el preview antes de iniciar la compresion y mantiene
  visible la barra de optimizacion hasta obtener el JPEG procesado.
- Correccion de foto rechazada conserva el mismo preview inmediato e indicador
  de optimizacion que el formulario principal.
- Reposicion exige comprobante.
- Lote de impresion genera vista imprimible.

## 14. Despliegue

Despliegue completo:

```bash
firebase deploy --only firestore,storage,functions,hosting
```

Solo frontend:

```bash
npm run build
firebase deploy --only hosting
```

## 15. Riesgos y seguimiento

- Saeko no tiene API; la sincronizacion depende de importacion CSV.
- App Check esta recomendado para endurecer produccion cuando el flujo este
  estabilizado.
- Revisar periodicamente `mail.delivery.state == ERROR`.
- Mantener plantillas de credencial versionadas por ciclo institucional.
- Validar historicos antes de cargas masivas para evitar estatus incorrectos.
