# Ficha técnica de Credenciales TUP

[Repositorio de la aplicación](https://github.com/victoryama-wq/credenciales-tup) · [Base examinada](https://github.com/victoryama-wq/credenciales-tup/tree/cdbeeaf92c9f1077815200e19bd0674a9da75ed7) · 14 de diciembre de 2026.

Adopción documental de [Tecplayacar Webapp Standards 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac), commit `09899b0dbc43a5dd50133fd1cba11a28d8847bac`. Esta ficha adapta `templates/project-profile.md` al inventario de mantenimiento. Describe el código de la base y su configuración. Quedan fuera la ejecución en producción, el piloto funcional y la calificación de cumplimiento por regla.

La referencia histórica fue [Tecplayacar Webapp Standards 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. La Coordinación de Sistemas autorizó la actualización documental de M0.5 el 16-12-2026. Control Escolar interviene en la actualización académica según la [guía de datos vigentes](../DATOS_ACADEMICOS_VIGENTES_2026-09-08.md). Según la [conciliación del 15-12-2026](evidencia-operativa-m0.md#conciliación-operativa), la Coordinación de Sistemas asume la operación técnica de todos los servicios del proyecto, infraestructura, recuperación, despliegues, mantenimiento y costes.

## Versiones reproducibles desde el repositorio

La aplicación declara 1.1.0. Los rangos proceden de los manifiestos [web](../package.json) y [Functions](../functions/package.json). Las resoluciones proceden de `packages` en los bloqueos npm v3 de [web](../package-lock.json) y [Functions](../functions/package-lock.json). No se inspeccionaron instalaciones ni runtimes en servicio.

| Componente | Declarado | Resuelto |
| --- | --- | --- |
| Angular core, common, compiler, forms, router y platform-browser | ^21.2.0 | 21.2.9 |
| Angular animations | ^21.2.9 | 21.2.9 |
| Material y CDK | ^21.2.7 | 21.2.7 |
| Angular CLI y build | ^21.2.7 | 21.2.8 |
| TypeScript web / RxJS | `~5.9.2` / `~7.8.0` | 5.9.3 / 7.8.2 |
| Tailwind y su adaptador PostCSS / PostCSS | ^4.2.4 / ^8.5.10 | 4.2.4 / 8.5.10 |
| Firebase JS modular / qrcode | ^12.12.1 / ^1.5.4 | 12.12.1 / 1.5.4 |
| read-excel-file / write-excel-file | 9.3.10 / 4.1.1 | 9.3.10 / 4.1.1 |
| Vitest / jsdom | ^4.0.8 / ^28.0.0 | 4.1.5 / 28.1.0 |
| Functions, firebase-admin / firebase-functions | ^13.6.0 / ^7.0.0 | 13.8.0 / 7.2.5 |
| Functions, TypeScript / ESLint | ^6.0.0 / ^8.9.0 | 6.0.3 / 8.57.1 |
| Functions, qrcode / firebase-functions-test | ^1.5.4 / ^3.4.1 | 1.5.4 / 3.4.1 |

La raíz declara npm 11.11.0. Functions fija Node 24. No se encontró una fijación equivalente de Node para la web, dependencia directa de AngularFire ni matriz explícita de navegadores probados. La [validación M1.1](validacion-base-m1.md#resultados) comprobó instalación, pares y compilaciones, con soporte del parser pendiente. Las licencias y avisos de dependencias, fuentes y recursos gráficos requieren evaluación propia.

## Arquitectura y límites de acceso

- [Rutas](../src/app/app.routes.ts) con carga diferida de pantallas standalone en [features](../src/app/features). Formularios reactivos, Material/CDK, Tailwind, RxJS y [servicios compartidos](../src/app/core/services). Los guards orientan la navegación.
- El [cliente Firebase](../src/app/core/firebase/firebase.client.ts) usa Authentication, Firestore, Storage y Functions. [Reglas de Firestore](../firestore.rules) y [Storage](../storage.rules) delimitan el acceso directo. Las solicitudes se leen por propietario o administrador. El cliente administrativo también gestiona ajustes y archivos de plantillas.
- Las [funciones invocables](../functions/src/index.ts) usan Admin SDK y validaciones propias para sesiones, administradores, solicitudes, importaciones, lotes y QR. Los cambios de estado actualizan la secuencia de la solicitud y registran acciones en `audit_logs`. El panel ofrece indicadores, búsqueda, reportes, auditoría y diseño de tarjetas.
- [AuthService](../src/app/core/services/auth.service.ts) inicia sesión institucional con Google, sincroniza el rol y renueva las declaraciones de acceso. Configura 30 minutos de inactividad. `syncUserSession` valida el dominio y el correo verificado. Resuelve administración base o asignación activa en `admin_users`. El rol `student` permite el portal solicitante, también para docentes y colaboradores. El rol `admin` da acceso al panel y a la solicitud propia. El perfil o la clasificación institucional determina el tipo de credencial. Falta comprobar vigencia efectiva tras una revocación en una sesión abierta.
- El [panel](../src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts) escucha solicitudes y lotes completos con `onSnapshot` y usa `takeUntilDestroyed`. La auditoría solicita los 250 registros recientes por defecto. Las exportaciones de perfiles e históricos usan páginas de [500 documentos](../src/app/core/utils/export-pages.ts), orden por ID y cursor, con lectura de servidor. Los [índices](../firestore.indexes.json) son los declarados. No se midieron lecturas ni se comprobó la invalidación de caché al cambiar de cuenta.

## Recorridos que deben preservarse

| Recorrido | Comportamiento observado en código |
| --- | --- |
| Acceso y permisos | `/login` lleva al portal `/student` o `/admin` según el rol. Desde `/my-credential` el administrador conserva el rol y puede tramitar y aprobar su propia solicitud. Las funciones de administración permiten listar, agregar y retirar accesos. El administrador no puede retirar su propio acceso ni el de administradores base. |
| Primera vez y reposición | El [portal solicitante](../src/app/features/student/pages/student-dashboard/student-dashboard.component.ts) y `createCredentialRequest` distinguen primera vez y reposición. Un histórico o una solicitud previa de primera vez impiden repetirla. Se comprueban solicitudes activas por periodo. Si existe perfil debe estar activo. La reposición exige comprobante. |
| Archivos y correcciones | Vista previa y optimización de foto JPG/PNG a JPEG. El comprobante admite además PDF y se conserva sin comprimir. Storage separa adjuntos por titular y permite crear correcciones en subcarpetas. La interfaz admite 10 MiB exactos y las reglas exigen menos. |
| Revisión | De enviada se pasa a revisión o rechazo motivado. Desde revisión se aprueba para impresión o se rechaza. Tras rechazo, el titular aporta nota, archivos o corrección de carrera cuando procede. `submitCredentialCorrection` deja seguimiento pendiente. Administración reabre la revisión. |
| Nombre y reimpresión | `correctCredentialName` verifica rol, tipo estudiante, nombre esperado, cambio y motivo. Audita y conserva perfil académico, estado, folio, QR y lote. [Imprimir de nuevo](../CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md) conserva el trámite, incluso tras entrega. |
| Saeko | Importación administrativa por archivo. No se identificó sincronización directa por API. [Plantillas](../src/app/core/services/import-spreadsheet.ts), CSV o primera hoja XLSX, vista previa, validación de filas y exportación. La interfaz limita a 5 MiB y las funciones a 3000 filas. El correo identifica el perfil. En estudiantes existentes se actualizan programa, cuatrimestre, estatus, indicador de actividad y fechas técnicas. Se conservan nombre e identificación. Las transacciones de hasta 450 perfiles son independientes. |
| Históricos | `importLegacyCredentials` registra primeras emisiones impresas o entregadas. La pantalla interpreta el estado vacío como entregada. El histórico queda diferenciado por origen. La exportación conserva el estado actual, que puede haber avanzado desde la carga. |
| Generación y verificación | Al aprobar se asignan o conservan el folio y el identificador del QR. `ensureCredentialQrImage` prepara su imagen. La [consulta pública](../src/app/core/services/credential-verification.service.ts) desde `/verify/:token` tiene espera de 12 s. `verifyCredential` admite desde aprobación hasta entrega si no hay perfil o si está activo. Al encontrar la credencial devuelve nombre, folio, tipo y estado incluso si no está vigente. Para estudiantes usa programa y cuatrimestre del perfil con respaldo por campo en la solicitud e informa el estatus académico disponible. |
| Impresión individual y por lotes | Se consultan la imagen del QR y los datos académicos antes de abrir el diálogo. La [lectura del perfil](../src/app/core/services/institutional-profile.service.ts) consulta servidor con espera de 15 s. Abrir el diálogo no marca la tarjeta como impresa. El lote admite hasta 100 solicitudes e imprime solo pendientes. La [política de lotes](../functions/src/print-batch-policy.ts) impide marcar individualmente como impresa una aprobación en lote creado. |
| Liberación y entrega | El cierre marca como impresas solo las aprobadas. La liberación marca como listas para entrega solo las impresas. Ambas operaciones conservan los estados posteriores. La entrega se registra por solicitud desde lista a entregada. La vista calcula el [ciclo del lote](../src/app/core/models/print-batch.model.ts) según sus integrantes. |
| Notificaciones y trazabilidad | `queueStatusNotification` escribe en `notifications` y `mail` para los estados con plantilla, incluida entrega salvo históricos en esa transición. El diseño prevé que Trigger Email procese la cola. El registro en cola no acredita recepción. La línea de tiempo y la auditoría permiten reconstruir cambios con actor y fecha. |

## Entornos y controles disponibles

[Angular](../angular.json) sirve desarrollo por defecto y compila producción por defecto. [Desarrollo](../src/environments/environment.ts) y [producción](../src/environments/environment.prod.ts) comparten el identificador `credencial-tup` de [.firebaserc](../.firebaserc). Desarrollo activa emuladores en la interfaz local para Auth (9099), Firestore (8080), Storage (9199) y Functions (5001). Producción los desactiva. Confirmar conexiones antes de probar. No se identificó un proyecto de preproducción separado.

[Firebase](../firebase.json) declara Firestore `(default)` y Functions en `us-central1` según la configuración y el código. Hosting sirve `dist/credenciales-escolares/browser` con reescritura SPA a `index.html`. La extensión declarada es `firebase/firestore-send-email@0.2.10`. Sistemas reporta Blaze, base principal STANDARD y secundaria `credencial` ENTERPRISE, ambas nativas en us-central1. La secundaria no aparece como destino actual del cliente. Sin respaldo nativo regional observado ni restauración acreditada. Consulte [servicios y límites](evidencia-operativa-m0.md#matriz-de-contraste-por-servicio) y el [ADR de correo](adr/0001-correo-workspace.md). La extensión permanece instalada según el corte. Una exportación paginada carece de garantía de instantánea transaccional.

| Uso | Comandos disponibles |
| --- | --- |
| Desarrollo en terminales separadas | `firebase emulators:start` y `npm start`. Para compilación continua, `npm run watch`. |
| Web | `npm test -- --watch=false` y `npm run build`. Hay 12 archivos de pruebas Angular. Presupuestos iniciales de aviso y error de 750 kB y 1.5 MB. Por estilo de componente, 4 kB y 8 kB. |
| Functions | `npm --prefix functions test` compila y usa el ejecutor de Node sobre [cinco archivos](../functions/test). También existen `npm --prefix functions run lint` y `npm --prefix functions run build`. |

La [guía de M1.2](validacion-ci.md) detalla ejecución en Ubuntu 24.04, herramientas fijadas, aislamiento, cachés y límites de las comprobaciones. No hay despliegue en el workflow. Los comandos describen capacidades. Consulta el [estado vigente](../PROJECT_STATUS.md) para la última base, validación, CI y siguiente acción, la [bitácora](implementation-log.md) para resultados por entrega y el [README](../README.md) para los documentos funcionales e históricos. Las [instrucciones de raíz](../AGENTS.md) abarcan el repositorio. No se encontraron instrucciones por carpeta en la base examinada.

## Identidad y cobertura visual

[IMP-2026-12-16-001](implementation-log.md#imp-2026-12-16-001) · Lectura estática sobre [14ece8b70aa44ad09749b563213e3689518ea35c](https://github.com/victoryama-wq/credenciales-tup/tree/14ece8b70aa44ad09749b563213e3689518ea35c). [SPEC](../SPEC.md) describe los recorridos y [SDD, secciones 8 y 9](../SDD.md) explica el SVG integrado. No se renderizó la interfaz. Todo el alcance queda pendiente de [M1.7](plan-mantenimiento-tecplayacar.md#m17), sin excepciones aprobadas ni elección de familia.

### Qué existe en las plantillas

Recuento de etiquetas literales `<svg` y `<button` en las cuatro plantillas de página y en los dos diálogos con plantilla TypeScript. Incluye ramas excluyentes y cuenta una sola vez cada bucle. De 58 botones declarados, 6 contienen SVG en alguna rama y 52 carecen de SVG interno. Las cifras no miden botones visibles, etiquetas accesibles ni iconos generados por Material.

| Superficie de [rutas](../src/app/app.routes.ts) o componente | SVG | Botones | Señales observables y cuestiones abiertas |
| --- | ---: | ---: | --- |
| [Acceso](../src/app/features/auth/pages/login-page/login-page.component.html) · `/login` | 1 | 1 | La marca de Google acompaña al verbo de acceso. Revisar propósito durante la espera y el error. La marca por sí sola no acredita orientación |
| [Solicitante](../src/app/features/student/pages/student-dashboard/student-dashboard.component.html) · `/student` y `/my-credential` | 10 | 12 | Secciones, seguimiento, cámara, carga y comprobante. Comparar los botones con símbolo de las líneas 396–536 con «Cargar foto corregida» y «Cargar comprobante corregido» (757–769), solo texto |
| [Administración](../src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.html) · `/admin` | 10 | 42 | Menú de tres trazos con nombre y estado expandido, y nueve variantes de navegación. Verificar la ayuda del botón que declara `title` y qué permanece visible al plegar. «Limpiar filtros», «Exportar CSV» y «Editar» usan texto. Cinco tarjetas y barras con cantidades en 236–310 |
| [Consulta pública](../src/app/features/verification/pages/credential-verification/credential-verification.component.html) · `/verify/:token` | 0 | 1 | Espera Material, alerta y «Intentar de nuevo». Verificar también el resultado sin depender de logotipo, color o animación |
| [Aviso institucional](../src/app/core/ui/institutional-dialog/institutional-dialog.component.ts) | 3 | 1 | Componente compartido con variantes de información, advertencia y error. Dos triángulos con exclamación muy parecidos para advertencia y error. Comprobar lectura del texto y diferenciación sin color |
| [Corrección de nombre](../src/app/features/admin/components/correct-name-dialog/correct-name-dialog.component.ts) | 0 | 2 | Cancelar y confirmar por texto. Conservar objeto y consecuencia. Comprobar símbolo del diálogo en contexto, foco y retorno |

La flecha de carga de foto y la de comprobante dentro de un documento podrían expresar una misma intención con variantes por objeto. Validar su comprensión antes de unificar. Revisar anchura y salto de «Esperando seguimiento del alumno» (administración, 1193), estado presentado en un botón deshabilitado, y los textos de corrección. No se ha demostrado recorte ni ambigüedad real. Evaluar compactar abrir menú, limpiar filtros o editar un campo inequívoco con nombre contextual, ayuda y opción táctil. Conservar texto en importar, aprobar, rechazar, imprimir, liberar, entregar y retirar acceso.

### Recursos y alternativas para Sistemas

- [Manifiesto](../package.json) y [lock](../package-lock.json) fijan la resolución de Material y CDK 21.2.7 (MIT según metadatos del lock, sin dictamen sobre los activos). Esta copia carece de `node_modules`. No se detectó uso de `MatIcon`, fuente Material Icons, Material Symbols, Lucide, Font Awesome ni otro paquete de pictogramas de interfaz en manifiesto, lock e importaciones de `src`. El uso de componentes Material no identifica la familia de los trazados.
- Los 24 SVG están en el código, sin fuente remota de iconos detectada. No se acreditó autoría ni licencia individual de las rutas SVG. Separar la marca de acceso, [favicon](../public/favicon.svg), recursos de identidad y plantillas físicas de la iconografía operativa. [Tema](../src/material-theme.scss) y [estilos](../src/styles.css) usan azul `#252a86`, secundario `#271e5d`, superficies claras, Arvo 400/700 desde Google Fonts con Georgia/serif y cuerpo Segoe UI/Arial/sans-serif. Hay tarjetas, espaciado Tailwind, contorno de foco, alturas de 44 px en ciertos controles administrativos y reducción de transiciones. Pendientes autoridad de la escala, temas efectivos, distancias, área real, contraste y carga sin red. Arvo ya condiciona la [compilación](validacion-base-m1.md).
- **Conservar y normalizar SVG local.** Aprovecha los trazados y evita otra descarga. Investigar procedencia, repetición en plantillas, peso y contrato compartido. Hipótesis de equivalencia con el [catálogo](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/references/icon-catalog.md) para discutir por intención. Menú ↔ `menu`, edición ↔ `pencil`, impresión ↔ `printer`, reintento ↔ `rotate-cw`. Distinguir advertencia y error antes de mapearlos. No es un catálogo aprobado.
- **Lucide progresivo.** El [ADR institucional](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/decisiones/ADR-001-iconografia.md) lo recomienda como punto de partida. La [referencia](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/references/repositories.md) fija `be85796d945d8cdbda1a65a811d5ed3fb1dc423f` e identifica ISC y avisos MIT de derivados de Feather. Antes de decidir, comprobar versión compatible con Angular, nombres exportados, archivos y avisos, importación selectiva, peso incremental, caché y coste de coexistencia y reversión por módulo.
- **Otra familia equivalente.** Considerar, por ejemplo, Material Symbols local solo ante una carencia demostrada de cobertura, compatibilidad o coste. Exigir equivalencias, licencia específica de los activos, comparación con las dos alternativas y prueba de disponibilidad sin red. Evitar un segundo catálogo para un único símbolo. M11 revisará atribuciones y M5 medirá carga. M9 esperará el dictamen conjunto.
