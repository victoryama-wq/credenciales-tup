# SPEC - Credenciales Institucionales TUP

## 1. Objetivo

La plataforma permite gestionar el ciclo completo de credenciales
institucionales para estudiantes, docentes y colaboradores del Tecnologico
Universitario Playacar.

El sistema cubre:

- Solicitud de credencial.
- Validacion administrativa.
- Rechazo y seguimiento de correcciones.
- Generacion de folio y QR.
- Diseno e impresion de credenciales.
- Lotes de impresion.
- Control de entrega.
- Importacion de datos institucionales e historicos.
- Reportes, auditoria y administracion de permisos.

## 2. Alcance

### Incluido

- Acceso con Google Workspace Education para el dominio
  `tecplayacar.edu.mx`.
- Clasificacion automatica de solicitantes segun correo institucional.
- Portal de captura para solicitantes.
- Portal administrativo por modulos.
- Reglas de primera vez contra reposicion.
- Comprobante de pago obligatorio en reposicion.
- Foto obligatoria con preview inmediato, guia visual, optimizacion previa a la
  subida, indicador visible de procesamiento y limite de 10 MB.
- Validacion backend en Cloud Functions.
- Correo transaccional por estatus.
- Verificacion publica por QR.
- En estudiantes, la verificación QR muestra licenciatura, cuatrimestre y
  estatus académico actuales del perfil institucional. Para licenciatura y
  cuatrimestre ausentes, usa el dato registrado en la credencial y lo identifica
  como registrado. Conserva nombre, folio, solicitudes y QR existentes.
- Diseno visual de credenciales por tipo de solicitante.

### Fuera de alcance actual

- Integracion directa con Saeko por API, porque no hay API disponible.
- Integracion directa con Moodle para validar trayectoria academica.
- App movil nativa.
- Pago en linea dentro de la plataforma.

## 3. Tipos de usuario

### Solicitante estudiante

Correo esperado: `tup` + 4 o mas digitos + `@tecplayacar.edu.mx`.

Ejemplo: `tup3042@tecplayacar.edu.mx`.

Campos requeridos:

- Nombre completo.
- Matricula.
- Programa academico.
- Cuatrimestre.
- Telefono.
- Foto.
- Comprobante, solo en reposicion.

Reglas:

- La matricula se normaliza a formato `TUP####`.
- Si captura solo numeros, se antepone `TUP`.
- Solo puede realizar una solicitud de primera vez.
- Si existe credencial historica entregada, solo puede solicitar reposicion.
- La carrera se puede seleccionar en cada solicitud, incluida la reposición.
  Saeko precarga el programa, pero la elección del estudiante queda en la
  solicitud y requiere la revisión administrativa habitual.

### Solicitante docente

Correo esperado: `tup-d` + uno o mas digitos + `@tecplayacar.edu.mx`.

Ejemplo: `tup-d17@tecplayacar.edu.mx`.

Campos requeridos:

- Nombre completo.
- Foto.
- Comprobante, solo en reposicion.

Reglas:

- No captura carrera.
- No captura cuatrimestre.
- No captura telefono institucional dentro del flujo actual.

### Solicitante colaborador o administrativo

Correo esperado: correo institucional de colaborador, por ejemplo
`nombre.apellido@tecplayacar.edu.mx`.

Campos requeridos:

- Nombre completo.
- Puesto.
- Foto.
- Comprobante, solo en reposicion.

Reglas:

- No captura matricula.
- No captura carrera.
- No captura cuatrimestre.

### Administrador

Usuario autorizado para operar el panel administrativo.

Capacidades:

- Tramitar, revisar y aprobar su propia credencial institucional desde el
  acceso `Mi credencial`.
- Consultar dashboard.
- Revisar solicitudes.
- Cambiar estatus segun flujo permitido.
- Rechazar con motivo.
- Reabrir revision cuando el solicitante envia seguimiento.
- Crear y cerrar lotes de impresion.
- Registrar entrega.
- Importar perfiles Saeko.
- Importar historico de credenciales.
- Exportar reportes.
- Consultar auditoria.
- Administrar usuarios administradores.
- Configurar disenos de credencial.

## 4. Flujo de solicitud

1. El usuario inicia sesion con Google institucional.
2. El sistema valida dominio institucional.
3. El sistema detecta el tipo de solicitante.
4. El usuario llena solo los campos que le corresponden.
5. El usuario adjunta foto JPG/PNG de hasta 10 MB. La interfaz muestra el
   preview de inmediato y un indicador `Optimizando` con barra de progreso
   mientras el navegador la convierte y reduce a JPEG antes de subirla a
   Storage.
6. Si el tramite es reposicion, adjunta comprobante JPG/PNG/PDF de hasta 10 MB.
7. La solicitud se crea con estatus `SUBMITTED`.
8. El sistema registra timeline, auditoria y notificacion.

Un usuario con rol administrativo puede abrir `/my-credential` desde su panel
y utilizar este mismo flujo. Su rol de acceso permanece como `admin`, mientras
que el tipo de credencial se resuelve de manera independiente desde su perfil
institucional o correo. El administrador puede revisar y aprobar su propia
solicitud; cada acción queda registrada en auditoria.

## 5. Flujo de revision

Estatus permitidos:

- `SUBMITTED`: enviada.
- `UNDER_REVIEW`: en revision.
- `REJECTED`: rechazada.
- `APPROVED_FOR_PRINT`: aprobada para impresion.
- `PRINTED`: impresa.
- `READY_FOR_PICKUP`: lista para entrega.
- `DELIVERED`: entregada.

Transiciones:

- `SUBMITTED` -> `UNDER_REVIEW` o `REJECTED`.
- `UNDER_REVIEW` -> `APPROVED_FOR_PRINT` o `REJECTED`.
- `REJECTED` -> `UNDER_REVIEW`, solo cuando hay seguimiento del solicitante.
- `APPROVED_FOR_PRINT` -> `PRINTED`.
- `PRINTED` -> `READY_FOR_PICKUP`.
- `READY_FOR_PICKUP` -> `DELIVERED`.

### Corrección administrativa del nombre del estudiante

- En el detalle de una solicitud de estudiante, `Corregir nombre` abre una
  ventana de confirmación; no agrega un módulo de navegación.
- Exige un nombre distinto (máximo 120 caracteres) y un motivo (máximo 500).
  Muestra el nombre registrado y permite cancelar sin guardar.
- Solo cambia el nombre de la solicitud seleccionada. Su vista de impresión
  y la consulta del mismo QR muestran el nombre corregido. No modifica otras
  credenciales ni el perfil institucional importado de Saeko.
- Se permite en todos los estatus, incluidos históricos de estudiantes.
  Conserva folio, token QR, estatus, documentos y vínculo con el lote.
- Registra administrador, fecha, nombre anterior, nombre nuevo y motivo en
  auditoría. No envía correos ni reabre lotes.
- Si ya estaba impresa, lista para entrega o entregada, muestra un aviso
  informativo para revisar la tarjeta física y usar `Imprimir credencial`
  cuando conserve el nombre anterior. El aviso no confirma ni exige registrar
  una reimpresión física y no se borra al abrir el diálogo del navegador.
- Se reutiliza el botón de impresión existente cuando hay folio y QR,
  incluso para credenciales entregadas o vinculadas a lotes. Imprimir no
  equivale a `Marcar impresa`: esta última conserva sus reglas de transición
  y restricciones por lote.
- Corregir esta credencial no corrige el nombre que Saeko precarga para un
  trámite futuro. La importación periódica no sobrescribe el nombre de perfiles
  existentes; la corrección administrativa sigue limitada a la solicitud.

### Datos académicos vigentes e impresión administrativa

- Saeko identifica perfiles por correo. Para estudiantes existentes actualiza
  únicamente licenciatura, cuatrimestre y estatus académico, más indicador de
  activo y fechas de actualización. Conserva nombre, matrícula, tipo y datos
  históricos. Un perfil nuevo se inicializa con todos los datos requeridos.
- Los estatus académicos son `ACTIVE` (Activo), `WITHDRAWN` (Baja), `GRADUATED`
  (Egresado) y `SUSPENDED` (Suspendido). Solo Activo habilita nuevos trámites y
  permite vigencia QR, junto con las reglas de estatus de la credencial.
  No existe un quinto estatus "No activo"; en el importador "inactivo" se
  interpreta como Baja. La consulta distingue estatus académico y de credencial.
- QR y vista imprimible priorizan licenciatura y cuatrimestre del perfil; el
  nombre sigue siendo el de la solicitud, incluida su corrección administrativa.
- `Imprimir credencial` consulta datos vigentes sin crear reposición ni pedir
  comprobante. Conserva folio, QR, lote, estado de entrega y solicitud original.
  Las reposiciones solicitadas por estudiantes mantienen el comprobante obligatorio.
- La vista previa del detalle muestra datos académicos consultados y estatus
  académico. Antes de imprimir se consulta nuevamente el servidor; un error o
  espera agotada detiene la impresión, no se utiliza silenciosamente una copia vieja.
- La misma regla académica se aplica a tarjetas pendientes de impresión por
  lote. No reimprime automáticamente tarjetas procesadas ni cambia transiciones.
- Docentes, colaboradores, reportes históricos y solicitudes guardadas conservan
  su comportamiento; no se envían correos por consultar o imprimir estos datos.

## 6. Rechazo y seguimiento

Cuando una solicitud se rechaza:

- El administrador debe registrar motivo.
- El solicitante ve el motivo en su portal.
- El solicitante puede cargar foto corregida, comprobante corregido o nota.
- El estudiante también puede corregir la carrera en la solicitud rechazada,
  con o sin una nueva foto. El cambio conserva el estado rechazado hasta que
  administración retome la revisión, y registra carrera anterior y nueva.
- Corregir una solicitud no modifica credenciales anteriores ni el perfil Saeko.
- Las fotos corregidas muestran preview inmediato y el mismo indicador de
  optimizacion antes de subirse a Storage.
- El boton administrativo para retomar revision debe habilitarse solo cuando
  existe seguimiento del solicitante.
- El seguimiento de correccion debe adjuntarse a la solicitud rechazada
  original; no debe crear una solicitud nueva.

## 7. Credenciales historicas

El modulo de importacion historica permite registrar credenciales entregadas
antes de implementar el sistema.

Efectos:

- Se crea una referencia institucional con estatus entregado.
- Se evita que el alumno realice tramite de primera vez.
- Si solicita una nueva credencial, el flujo sera reposicion y requerira
  comprobante de pago.
- No se deben enviar correos masivos por importaciones historicas.

### Archivos de importación y consulta

- Las pestañas Saeko e Histórica ofrecen una plantilla Excel `.xlsx` con las
  columnas de su importador. La hoja `Datos` inicia vacía; `Instrucciones`
  describe los campos, obligatoriedad y valores aceptados.
- Ambas aceptan `.xlsx` (primera hoja) y CSV. Se mantiene la vista previa y
  confirmación antes de escribir, con máximo de 3000 registros y 5 MB por carga.
- Descargar datos de Saeko consulta todos los perfiles institucionales actuales,
  no solo los perfiles de estudiantes ni los de origen Saeko.
- Descargar datos históricos consulta únicamente solicitudes con origen
  `LEGACY_IMPORT`, conservando su estado actual. No equivale al reporte general
  de solicitudes ni a un respaldo integral.
- Las exportaciones son solo para administración, incluyen columnas informativas
  de origen/actualización y no incluyen fotos, documentos, tokens QR ni auditoría.
- La descarga no cambia registros ni envía notificaciones. Reimportar conserva
  las reglas actuales: perfiles por correo e históricos existentes omitidos.

## 8. Lotes de impresion

El administrador puede seleccionar solicitudes aprobadas para impresion y crear
un lote.

Reglas:

- Solo entran solicitudes `APPROVED_FOR_PRINT`.
- Al cerrar el lote como impreso, las solicitudes pasan a `PRINTED`.
- Un lote `PRINTED` puede marcarse completo como `READY_FOR_PICKUP`.
- Al marcar el lote listo para entrega, solo las solicitudes que permanecen en
  `PRINTED` avanzan; las que ya están listas o entregadas conservan su estado.
- Cada solicitud que avance a `READY_FOR_PICKUP` genera su notificación
  individual al solicitante.
- Si una solicitud del lote ya avanzo a `PRINTED`, `READY_FOR_PICKUP` o
  `DELIVERED`, el cierre conserva ese estado y solo marca como impresas las que
  aun permanecen en `APPROVED_FOR_PRINT`.
- Una solicitud vinculada a un lote activo no puede marcarse individualmente
  como impresa; el cambio debe realizarse desde el lote.
- El lote mantiene trazabilidad de solicitudes incluidas.
- La vista de impresion incluye unicamente credenciales pendientes para evitar
  reimpresiones accidentales de credenciales ya procesadas o entregadas.
- La impresion debe respetar plantilla, medidas PVC 8.6 cm x 5.4 cm, datos y
  QR configurados.

## 9. Diseno de credencial

El modulo de diseno permite cargar plantillas PNG/SVG por tipo y lado:

- Estudiante frente.
- Estudiante reverso.
- Docente frente.
- Docente reverso.
- Administrativo frente.
- Administrativo reverso.

El administrador puede ajustar:

- Posicion.
- Tamano.
- Visibilidad.
- Color de texto.
- Foto.
- Nombre.
- Matricula o identificador, cuando aplique.
- Nivel/ciclo, cuando aplique.
- Programa/puesto, cuando aplique.
- QR.

Regla especial:

- Administrativo frente muestra nombre y puesto; no muestra matricula ni nivel.

## 10. Reportes y auditoria

El dashboard debe mostrar:

- Solicitudes totales.
- Credenciales impresas.
- Credenciales entregadas.
- Por imprimir.
- Listas para entrega.
- Distribucion por estatus.
- Distribucion por tipo de solicitante.
- Impresas por nivel, carrera y tipo de credencial.

El sistema registra cambios operativos en `audit_logs`.

## 11. Notificaciones

Se generan correos institucionales para eventos clave:

- Solicitud recibida.
- Solicitud en revision.
- Solicitud rechazada.
- Aprobada para impresion.
- Impresa.
- Lista para entrega.

Los mensajes deben usar formato institucional HTML, logo TUP, asunto claro y
llamado a accion. El area de entrega indicada es el area de sistemas.

## 12. Criterios de aceptacion

- Build Angular correcto.
- Pruebas unitarias correctas.
- Pruebas de politica de lotes en Functions correctas.
- Lint y build de Functions correctos.
- Rutas protegidas redirigen si no hay sesion.
- Solicitud de estudiante exige matricula, programa, cuatrimestre, telefono y
  foto.
- Solicitud docente exige solo nombre y foto.
- Solicitud colaborador exige nombre, puesto y foto.
- Reposicion exige comprobante.
- Portal solicitante muestra interfaz responsive por secciones, con iconos
  alineados, alerta de accion requerida y seguimiento visible de solicitudes.
- Carga de foto y comprobante conserva botones, previews y nombres de archivo
  dentro de sus tarjetas en escritorio y movil.
- La foto seleccionada aparece antes de iniciar la compresion y mantiene un
  estado visible `Optimizando` con barra de progreso durante el procesamiento.
- El preview inmediato y el indicador de optimizacion funcionan tanto en el
  formulario principal como en las correcciones de solicitudes rechazadas, en
  escritorio y movil.
- Portal solicitante conserva jerarquia visual, foco visible, mensajes
  accesibles y controles tactiles legibles en movil.
- Portal administrativo conserva menu lateral accesible, foco visible, cards
  ejecutivas, formularios claros y tablas responsivas sin cambiar logica de
  negocio.
- Historicos bloquean primera vez.
- QR valido muestra verificacion publica.
- No se exponen datos sensibles en QR.
- Cambios administrativos quedan auditados.
- Un administrador puede abrir `Mi credencial`, crear su solicitud, regresar al
  panel y procesar su propio flujo sin perder permisos administrativos.
