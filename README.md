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

## Documentación y continuidad

El proyecto adopta progresivamente [Tecplayacar Webapp Standards 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac), commit `09899b0dbc43a5dd50133fd1cba11a28d8847bac`.
La [auditoría original de 0.2.0](docs/auditoria-estandar-tecplayacar-0.2.0.md)
y el [seguimiento entre versiones](docs/plan-mantenimiento-tecplayacar.md#indicadores-reproducibles)
conservan sus cortes. El [diferencial de 0.3.0](docs/matriz-seguimiento-mantenimiento.md#diferencial-030)
separa las obligaciones de las recomendaciones. La [inspección estática](docs/project-profile.md#identidad-y-cobertura-visual)
orienta la [auditoría visual propuesta](docs/plan-mantenimiento-tecplayacar.md#m17).
Sistemas revisará las capturas por módulo antes de autorizar cambios visuales.

- [AGENTS.md](AGENTS.md) contiene las instrucciones de trabajo para Codex.
- [PROJECT_STATUS.md](PROJECT_STATUS.md) es la única fuente de estado vigente
  y señala dónde retomar el proyecto.
- [Bitácora de implementaciones](docs/implementation-log.md) conserva decisiones,
  comprobaciones y límites de cada entrega desde la adopción.
- [Ficha del proyecto](docs/project-profile.md) reúne versiones, entornos,
  servicios, recorridos críticos y comandos de validación.
- [Plan maestro de mantenimiento](docs/plan-mantenimiento-tecplayacar.md)
  organiza los paquetes, dependencias y decisiones de Sistemas.
- [Matriz de seguimiento](docs/matriz-seguimiento-mantenimiento.md) vincula
  cada criterio de la auditoría con su paquete y su validación de cierre.
- [Matriz de autorización de M1.4](docs/matriz-autorizacion-m1-4.md) distingue roles, operaciones, controles y pruebas propuestas.
- [Evidencia de M0](docs/evidencia-operativa-m0.md) reúne versiones, servicios,
  Functions y la guía de conciliación para Sistemas.
- [Validación base de M1](docs/validacion-base-m1.md) documenta el entorno,
  los resultados reproducidos y la propuesta de integración continua.
- [Conciliación de Sistemas](docs/evidencia-operativa-m0.md#conciliación-operativa)
  y [decisión de correo institucional](docs/adr/0001-correo-workspace.md).

### Especificación y diseño

- [SPEC.md](SPEC.md): especificacion funcional del producto.
- [SDD.md](SDD.md): diseno tecnico y arquitectura.

### Informes históricos

Cada informe describe su propia revisión. Los procedimientos de publicación
requieren autorización vigente y la evidencia de despliegue corresponde solo
a los servicios y fechas que cada informe acredita.

- [DATOS_ACADEMICOS_VIGENTES_2026-09-08.md](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md):
  alcance de actualización Saeko, estatus académicos, QR e impresión vigente.
- [CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md](CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md):
  corrección administrativa de nombres, reimpresión individual, alcance Saeko,
  pruebas y procedimiento de publicación.
- [AUDITORIA_MODULOS_2026-06-01.md](AUDITORIA_MODULOS_2026-06-01.md): auditoría operativa de junio de 2026.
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
- El histórico o una solicitud previa de primera vez bloquean otra primera vez.
  También se controla si ya hay una solicitud activa en el periodo.
- Comprobante obligatorio en reposicion.
- Guía de fotografía, carga desde cámara o archivo y vista previa inmediata.
  La interfaz admite hasta 10 MiB. Storage exige archivos menores de 10 MiB.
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
- Importación de perfiles Saeko e históricos de credenciales impresas o
  entregadas mediante CSV o XLSX.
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

- El QR dirige a `/verify/:token`. La consulta pública de una credencial
  encontrada devuelve su vigencia, estado, folio, nombre y tipo de solicitante.
- En estudiantes muestra licenciatura, cuatrimestre y estatus académico del
  perfil vigente, conservando el nombre de la credencial y el mismo QR.

## Integración continua

[Guía de CI y reproducción local](docs/validacion-ci.md) para PR a `main`, incluidos borradores, y push a `main`. Los cuatro trabajos independientes validan documentación, Angular, Cloud Functions y Firebase Emulator Suite sin publicar la aplicación. Consultar [seguimiento posterior a M0.5](docs/matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05).

## Comandos utiles

Para datos de prueba usa el [laboratorio M1.3](docs/validacion-emuladores.md) con Docker Compose o Bubblewrap. La [ficha de entornos](docs/project-profile.md) distingue los destinos. El arranque directo de Firebase en la raíz seleccionaría la configuración institucional.

```bash
npm run build
npm test -- --watch=false
npm --prefix functions test
npm --prefix functions run lint
npm --prefix functions run build
bash scripts/lab/run.sh test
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
- La importación histórica admite `PRINTED` y `DELIVERED`. La interfaz interpreta
  un estado vacío como entregada. El histórico bloquea otra primera vez y la
  reposición requiere comprobante.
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
