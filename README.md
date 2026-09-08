# Credenciales Institucionales TUP

Web app institucional para tramitar, revisar, imprimir, entregar y verificar
credenciales del Tecnologico Universitario Playacar.

Proyecto Firebase: `credencial-tup`

URL publica: `https://credencial-tup.web.app`

## Stack

- Frontend: Angular standalone, Reactive Forms, Angular Material y Tailwind.
- Autenticacion: Firebase Authentication con Google Workspace Education.
- Base de datos: Cloud Firestore.
- Archivos: Firebase Storage.
- Backend: Cloud Functions for Firebase, TypeScript.
- Correo: coleccion `mail` compatible con Firebase Trigger Email.
- Hosting: Firebase Hosting.

## Documentacion

- [SPEC.md](SPEC.md): especificacion funcional del producto.
- [SDD.md](SDD.md): diseno tecnico y arquitectura.
- [DATOS_ACADEMICOS_VIGENTES_2026-09-08.md](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md):
  alcance de actualización Saeko, estatus académicos, QR e impresión vigente.
- [CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md](CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md):
  corrección administrativa de nombres, reimpresión individual, alcance Saeko,
  pruebas y procedimiento de publicación.
- [AUDITORIA_MODULOS_2026-06-01.md](AUDITORIA_MODULOS_2026-06-01.md): auditoria operativa reciente.
- [CAMBIOS_LOTES_IMPRESION_2026-08-24.md](CAMBIOS_LOTES_IMPRESION_2026-08-24.md):
  diagnostico, correccion, validacion y despliegue de lotes de impresion.
- [MEJORAS_VISTAS_Y_FLUJO_LOTES_2026-08-24.md](MEJORAS_VISTAS_Y_FLUJO_LOTES_2026-08-24.md):
  reorganizacion visual por tipo de usuario y liberacion de lotes para entrega.

## Modulos principales

### Portal solicitante

- Acceso con cuenta institucional `@tecplayacar.edu.mx`.
- Clasificacion automatica:
  - Estudiante: `tup` + 4 o mas digitos.
  - Docente: `tup-d` + uno o mas digitos.
  - Colaborador/administrativo: nombre.apellido u otro correo institucional.
- Solicitud por primera vez y reposicion.
- Bloqueo de tramite por primera vez cuando ya existe credencial historica o
  solicitud previa.
- Comprobante obligatorio en reposicion.
- Guia de fotografia, carga desde camara o archivo, preview inmediato de imagen
  y limite maximo de 10 MB.
- Fotografia sintética de referencia con el encuadre correcto, optimizada para
  teléfono y tableta; al seleccionar un archivo se sustituye por la vista
  previa real del usuario.
- Optimizacion automatica de foto de credencial antes de subirla a Storage, con
  una barra de progreso visible mientras se procesa la imagen.
- Las tarjetas de foto y comprobante mantienen botones, previews y nombres de
  archivo dentro del card en escritorio y movil.
- Seguimiento de solicitudes rechazadas con carga de correcciones.
- Interfaz responsive por secciones: perfil detectado, datos, fotografia,
  comprobante cuando aplica, resumen de envio y seguimiento de solicitudes.
- El estado actual, la ultima actualizacion y el siguiente paso aparecen antes
  del formulario. Cuando ya existe una solicitud, el formulario queda plegado
  para priorizar el seguimiento.
- Refinamiento visual accesible: foco visible, mensajes `alert/status`, iconos
  SVG decorativos ocultos a lectores de pantalla y selector de tramite con
  etiqueta accesible.

### Portal administrativo

- Acceso `Mi credencial` para que cada administrador tramite y dé seguimiento
  a su propia credencial sin salir de su cuenta administrativa.
- Dashboard ejecutivo.
- Solicitudes separadas por tipo de credencial: estudiantes, docentes y
  administrativos.
- Busqueda por matricula, nombre, correo, programa o puesto.
- Corrección del nombre de una solicitud de estudiante con motivo y auditoría,
  sin cambiar estatus, lote, folio ni QR. Se reutiliza `Imprimir credencial`
  cuando la tarjeta física requiere reimpresión; no modifica el perfil Saeko.
- Flujo de estatus: enviada, en revision, rechazada, aprobada para impresion,
  impresa, lista para entrega y entregada.
- Lotes de impresion.
- Liberacion completa de lotes impresos a `Lista para entrega`, conservando
  estados posteriores y generando una notificacion por solicitud actualizada.
- Entrega de credenciales.
- Importacion de perfiles Saeko e historico de credenciales entregadas.
- Saeko actualiza solo licenciatura, cuatrimestre y estatus académico de
  estudiantes existentes; conserva nombre y matrícula. La impresión consulta
  datos académicos vigentes sin exigir una nueva reposición administrativa.
- Reportes exportables.
- Auditoria operativa.
- Administracion de usuarios administradores.
- Diseno visual de credenciales con plantillas PNG/SVG.
- Interfaz administrativa responsive con menu lateral accesible, cards
  ejecutivas, tablas con desplazamiento horizontal y foco visible en controles.

### Verificacion publica

- Cada credencial usa QR con token seguro.
- La ruta `/verify/:token` confirma la validez sin exponer datos sensibles.
- En estudiantes muestra licenciatura, cuatrimestre y estatus académico del
  perfil vigente, conservando el nombre de la credencial y el mismo QR.

## Comandos utiles

```bash
npm run build
npm test -- --watch=false
npm --prefix functions test
npm --prefix functions run lint
npm --prefix functions run build
firebase emulators:start
```

## Despliegue

```bash
firebase deploy --only firestore,storage,functions,hosting
```

Para cambios solo de interfaz:

```bash
npm run build
firebase deploy --only hosting
```

## Notas operativas

- Los correos transaccionales se escriben en `mail/{id}`.
- El remitente institucional se gestiona con OAuth2 en la extension Trigger
  Email.
- Las reglas criticas tambien se validan en Functions, no solo en la UI.
- Los administradores pueden crear y aprobar su propia solicitud. Las acciones
  de solicitud y cambio de estatus conservan la trazabilidad del UID en
  `audit_logs`.
- Las credenciales historicas importadas se consideran ya entregadas y obligan
  a que el siguiente tramite del alumno sea reposicion con comprobante.
- Las correcciones de solicitudes rechazadas suben archivos a subcarpetas
  `correction-*` dentro de `credential-requests/{uid}/{requestId}`.
- Las fotos de credencial se convierten a JPEG y se reducen en navegador; los
  comprobantes se conservan sin compresion para mantener legibilidad.
- La foto seleccionada se muestra antes de iniciar la compresion. Una vez que
  Angular pinta el preview, la interfaz muestra el estado `Optimizando` y una
  barra de progreso hasta sustituir el archivo por el JPEG optimizado.
- El preview inmediato y el indicador de optimizacion se aplican tanto a una
  solicitud nueva o reposicion como a la foto corregida de una solicitud
  rechazada, en escritorio y movil.
