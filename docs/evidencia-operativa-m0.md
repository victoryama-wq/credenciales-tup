# Evidencia de versión y recuperación de Credenciales TUP

**Actualización del 15 de diciembre de 2026.** Ir a [M0.2 y M0.3](#conciliación-operativa) para el contraste con Sistemas, [riesgos](#decisiones-y-seguimiento-de-m03) y [costes](#evaluación-económica). El inventario y las incógnitas siguientes corresponden al corte inicial de Git.

**Fase 4 · M0.1 · 14 de diciembre de 2026 · [IMP-2026-12-14-004](implementation-log.md#imp-2026-12-14-004)**

[Versiones](#versiones) · [Servicios](#servicios) · [Functions](#functions) · [Publicaciones](#publicaciones) · [Recuperación](#recuperación) · [Conciliación](#conciliación) · [M0.2](#guía-para-m02) · [M1](#continuidad-hacia-m1)

## Resumen ejecutivo

**La revisión que opera hoy sigue sin identificar.** Git permite reconstruir la fuente web y backend de septiembre. La última publicación con fecha explícita encontrada en los informes corresponde al 24 de agosto. Entre esa referencia y septiembre el número de funciones pasó de 13 a 15. Antes de asumir que el cliente y el backend son compatibles, hay que identificar por separado el sitio servido y cada función activa.

Este corte aporta evidencia al [paquete M0](plan-mantenimiento-tecplayacar.md#m0) de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). M0.1 cubre Git y GitHub. M0.2 conciliaría metadatos con autorización posterior. M0.3 consolidaría decisiones y evidencias. Se mantienen en la [matriz](matriz-seguimiento-mantenimiento.md#m0) **A08.03 como brecha P2** y **A14.03 pendiente P1**. El [estado vigente](../PROJECT_STATUS.md) indica cómo retomar el trabajo.

## Versiones

Base de lectura [main tras el PR #3](https://github.com/victoryama-wq/credenciales-tup/tree/dedca28e7488f7227d6884bc598aad2f10614296) `dedca28e7488f7227d6884bc598aad2f10614296`. Historial completo local de 100 commits alcanzables desde esa base. Etiquetas contrastadas con el remoto, fechas de Git por confirmación y de GitHub por integración, zona America/Cancun (UTC−05). Los informes conservan sus propias fechas sin inferir hora ni zona. Los enlaces relativos corresponden al repositorio y los SHA fijan el corte.

| Capa | Evidencia comprobada | Límite |
| --- | --- | --- |
| Web | [Manifiesto](../package.json) y [bloqueo](../package-lock.json) en `61d235c` del 07-09-2026. Versión 1.1.0 en manifiesto, cabecera y paquete raíz del bloqueo v3. npm 11.11.0 | La versión permaneció igual tras cambios funcionales |
| Backend | [Manifiesto](../functions/package.json) en `bb2d80f` del 24-08 y [bloqueo](../functions/package-lock.json) v3 en `aa850e0` del 02-06. Ambos sin versión propia del paquete raíz. Node 24 | [Rangos y resoluciones](project-profile.md#versiones-reproducibles-desde-el-repositorio) describen dependencias, sin acreditar instalaciones |
| Fuente | [`cdbeeaf92c9f1077815200e19bd0674a9da75ed7`](https://github.com/victoryama-wq/credenciales-tup/commit/cdbeeaf92c9f1077815200e19bd0674a9da75ed7) del 08-09-2026 a las 18:30:26. Último cambio en `src` y `functions/src` | Importación académica, QR e impresión. El historial posterior solo cambia Markdown |
| Compilación | Hay resultados históricos y un nombre de bundle de agosto. No se hallaron salidas versionadas en `dist/` o `functions/lib/`, activos de releases ni artefactos de Actions disponibles | Sin artefacto recuperado con huella que vincule build, revisión y servicio actual |
| Operación | Aplicación en mantenimiento según el responsable | Fecha, versión activa, comprobación posterior y versión recuperable pendientes por servicio |

### Etiquetas anotadas

| Etiqueta | Fecha de etiqueta | Commit destino | Fecha de commit |
| --- | --- | --- | --- |
| mvp-v1 | 27-04-2026 | `130efa2645cd9b99719e4e06171c324f7c317628` | 25-04-2026 |
| v1.0.0 | 03-06-2026 | `c9183987c868a8d1b789dc2d6e2fdf955ecd5236` | 03-06-2026 |
| v1.1.0 | 13-07-2026 15:52:18 | `d88f9ce08b90550d25c39a516a8166546846acbe` | 13-07-2026 |

El objeto de la última etiqueta es `e153db4e3cf0c1b495eb4f3b0ea5c9a0b180d18a`. En [GitHub Releases](https://github.com/victoryama-wq/credenciales-tup/releases) había cero publicaciones disponibles. Los mensajes de etiqueta usan la palabra release.

[Desde v1.1.0 hasta la última fuente](https://github.com/victoryama-wq/credenciales-tup/compare/v1.1.0...cdbeeaf92c9f1077815200e19bd0674a9da75ed7) hay 13 commits y 45 archivos con diferencias, incluidos configuración, pruebas y documentos. Las fechas siguientes son de 2026.

| Fecha | Revisiones en orden de confirmación | Diferencia |
| --- | --- | --- |
| 14-07 | `a7a61cb` | Vista previa de fotografía |
| 24-08 | `bb2d80f`, `d1e2b42`, `3b02e57` | Reconciliación, vistas, liberación y clasificación de lotes |
| 24-08 | `d85fe37`, `49d9ebc`, `168bdfd`, `0dc26da` | Guía fotográfica, versión y registro local de extensión, sesión en seguimiento |
| 07-09 | `462ffd1`, `61d235c` | Corrección de carrera, plantillas y exportación Excel |
| 08-09 | `73f4223`, `7059a8a`, `cdbeeaf` | Cuatrimestre vigente, corrección de nombre y actualización académica |

Los seis commits adicionales hasta la base son tres entregas documentales y sus tres merges, enumerados en [Publicaciones](#publicaciones). En suma, 19 commits desde la etiqueta. La comparación con `cdbeeaf` afecta ocho Markdown y conserva las fuentes y la configuración.

## Servicios

El [alias por defecto](../.firebaserc), [desarrollo](../src/environments/environment.ts) y [producción](../src/environments/environment.prod.ts) comparten `credencial-tup`. Desarrollo habilita cuatro conexiones locales y producción las desactiva. El [cliente](../src/app/core/firebase/firebase.client.ts) inicializa Auth, Firestore, Storage y Functions. No consta staging independiente. La [ficha](project-profile.md#arquitectura-y-límites-de-acceso), la [especificación](../SPEC.md) y el [diseño técnico](../SDD.md) delimitan los flujos.

**Cómo interpretar la tabla.** Cada fila remite por clave a su [conciliación](#conciliación) y [recuperación](#recuperación). El entorno es el destino Firebase declarado salvo emuladores. El responsable de operación de cada servicio queda por confirmar con Sistemas. Control Escolar interviene en la actualización académica y eso no le asigna custodia de infraestructura. La certeza es alta para declaraciones versionadas, histórica para informes y desconocida para el estado vivo. «Sin fijar» indica que el repositorio no determina ese dato.

| Clave y servicio | Finalidad y dependencias | Fuente y última revisión pertinente | Región y ejecución previstas | Publicación documentada e historia |
| --- | --- | --- | --- | --- |
| H · Hosting | Sirve SPA y rutas QR con reescritura a `index.html`. Consume los cuatro SDK | [firebase.json](../firebase.json) sección Hosting `907bcc5`, [Angular](../angular.json) `22b91b7`, web `cdbeeaf` | Sitio `credencial-tup`, estático en navegador, sin región fijada | [README](../README.md#despliegue) prevé compilar y publicar `dist/credenciales-escolares/browser`. Informes de junio y agosto |
| F · Cloud Functions | Lógica de negocio mediante Admin SDK, Auth, Firestore y Storage | [Configuración](../firebase.json), [entrada](../functions/src/index.ts) `cdbeeaf` y [política de lotes](../functions/src/print-batch-policy.ts) `d1e2b42` | `us-central1`, Node 24, v2, codebase `default`, entrada compilada `lib/index.js` | Lint y build previos. Publicación general o selectiva antes de Hosting según informes. Junio y agosto documentados |
| D · Cloud Firestore | Solicitudes, perfiles, históricos, roles, lotes, eventos y colas. Cliente directo sujeto a reglas y backend con Admin SDK | [Base](../firebase.json) `(default)` desde `c87dfd6`, cliente y backend `cdbeeaf` en sus usos funcionales | `us-central1` declarada, motor gestionado, edición sin fijar | El procedimiento del [SDD](../SDD.md) incluye configuración Firestore. No acredita aprovisionamiento ni respaldo de datos. Revisión histórica en junio |
| R · Firestore Rules | Acceso directo de clientes según identidad y objeto. Las funciones validan por separado | [firestore.rules](../firestore.rules) `aa850e0` del 02-06 | Motor de reglas asociado a D | Objetivo Firestore en SDD. Agosto excluyó reglas |
| I · Firestore Indexes | Cuatro compuestos de `credential_requests` a nivel colección. Pares uid/fecha de envío, estado/fecha de envío, uid/ciclo e identificador estudiantil/ciclo. Sin excepciones de campos | [firestore.indexes.json](../firestore.indexes.json) `97016f0` del 23-04 | Asociados a D | Objetivo Firestore. Agosto excluyó índices. Sin constancia de construcción |
| S · Storage | Fotos, comprobantes, correcciones y plantillas desde cliente. Imágenes QR desde F | [Cliente](../src/app/core/firebase/firebase.client.ts) `c87dfd6`, entornos y bucket en [backend](../functions/src/index.ts) `aa850e0` | Almacenamiento gestionado, ubicación sin fijar | Operaciones de archivo descritas en SDD. Publicar reglas no transfiere ni restaura objetos |
| T · Storage Rules | Control de cargas y lecturas de cliente con Auth | [storage.rules](../storage.rules) `3d24b63` del 02-06 | Motor asociado a S | Objetivo Storage en README. Reglas excluidas en agosto |
| A · Authentication | Google institucional, sesión y permisos mediante F y D | [AuthService](../src/app/core/services/auth.service.ts) y sesión `aa850e0` | SDK web y Admin, región propia sin fijar | Junio documenta navegación y clasificación. No consta procedimiento para configurar el proveedor |
| E · Extensions | Administración de la única extensión declarada | [firebase.json](../firebase.json) `49d9ebc` y metadato de instancia en [.firebaserc](../.firebaserc) `168bdfd` del 24-08 | Región y runtime efectivos sin fijar | Cambio de referencia y registro local. Sin recibo de instalación o actualización |
| Q · Trigger Email | F encola en `mail` y `notifications`. La extensión consume `mail` y depende del transporte de correo | `firebase/firestore-send-email@0.2.10`, antes 0.2.8. [Contrato](../SDD.md) y `queueStatusNotification` en F | Extensión E, región y runtime sin fijar | Junio describe entregas y errores. El registro de cola no prueba recepción. Sin procedimiento de liberación propio acreditado |
| C · App Check | Protección potencial de servicios. No se identificó inicialización explícita en web ni exigencia explícita en las invocables | Recomendación del [SDD](../SDD.md) desde `aa850e0` | Aplicación y servicios sujetos a confirmación | Informe de junio observó ausencia en las comprobaciones de entonces. Sin procedimiento ni activación demostrada |
| L · Emulator Suite | A 9099, F 5001, D 8080, S 9199, interfaz 4000. Modo de proyecto único | [Puertos](../firebase.json) `f5bb1ea`, conexiones `c87dfd6`, archivo de desarrollo `08bd7d8` y producción `c87dfd6` | Bucle local, versiones de emuladores sin fijar | [Guía local](project-profile.md#entornos-y-controles-disponibles). Sin publicación remota. El aislamiento integral sigue pendiente |

La última edición de `firebase.json` fue la de E. La de `.firebaserc` solo agregó metadatos de la extensión. Las referencias regionales de D y F no determinan las de S o E. Saeko aparece como intercambio por archivo CSV/XLSX, sin conexión directa acreditada. El apartado de riesgos del SDD menciona solo CSV, mientras su sección de datos y el [adaptador](../src/app/core/services/import-spreadsheet.ts) contemplan ambos formatos.

## Functions

**15 exportaciones de servicio en [functions/src/index.ts](../functions/src/index.ts)**. Todas son HTTPS invocables `onCall` de segunda generación, región global `us-central1` y Node 24. Usan opciones compartidas y los SDK de [Functions](../functions/package.json) y Admin resueltos en 7.2.5 y 13.8.0. La verificación QR admite consulta pública. El resto de las operaciones aplica las comprobaciones de sesión o administración del backend. Ninguna función fue invocada.

El número de línea corresponde a la base examinada. Para fechar cada definición se comparó el bloque exportado completo hasta su cierre con las versiones sucesivas de la entrada, siguiendo hacia atrás la historia de ese archivo. La fecha indica la última diferencia directa en ese bloque. Los cambios en tipos, auxiliares, dependencias, opciones globales y reglas pueden modificar su comportamiento sin tocarlo. Para reproducir la fuente completa usar `cdbeeaf` y los dos bloqueos. Las dependencias indicadas son las principales, incluidas las indirectas.

| Exportación | Línea | Finalidad y dependencias | Último cambio directo de 2026 |
| --- | ---: | --- | --- |
| `createCredentialRequest` | 306 | Registrar primera vez o reposición, validar referencias de adjuntos y encolar aviso. A, D, S, Q | `10b0601` 23-05 |
| `syncUserSession` | 421 | Validar identidad institucional, sincronizar permisos y vincular históricos. A, D | `aa850e0` 02-06 |
| `listAdminUsers` | 497 | Consultar accesos administrativos registrados y de base. A, D | `aa850e0` 02-06 |
| `addAdminUser` | 545 | Registrar administración y actualizar declaraciones de acceso. A, D | `aa850e0` 02-06 |
| `removeAdminUser` | 594 | Desactivar acceso y actualizar declaraciones. A, D | `aa850e0` 02-06 |
| `updateCredentialRequestStatus` | 654 | Validar transición, folio y QR cuando proceda, auditar y avisar. A, D, Q y política de lotes | `bb2d80f` 24-08 |
| `correctCredentialName` | 759 | Corregir nombre en la solicitud con motivo y auditoría. A, D | `7059a8a` 08-09 |
| `submitCredentialCorrection` | 797 | Registrar seguimiento, carrera o adjuntos corregidos. A, D, referencias S | `462ffd1` 07-09 |
| `createPrintBatch` | 892 | Agrupar aprobadas para imprimir. A, D | `8583473` 29-04 |
| `markPrintBatchPrinted` | 975 | Cerrar lote y avanzar únicamente aprobadas. A, D, Q y política de lotes | `d1e2b42` 24-08 |
| `markPrintBatchReadyForPickup` | 1083 | Liberar impresas para entrega conservando estados posteriores. A, D, Q y política de lotes | `d1e2b42` 24-08 |
| `verifyCredential` | 1203 | Resolver vigencia y datos académicos del QR. D | `cdbeeaf` 08-09 |
| `ensureCredentialQrImage` | 1254 | Generar o reutilizar imagen de verificación. A, D, S y `qrcode` 1.5.4 | `aa850e0` 02-06 |
| `importInstitutionalProfiles` | 1322 | Incorporar perfiles y actualizar datos académicos seleccionados por bloques. A, D | `cdbeeaf` 08-09 |
| `importLegacyCredentials` | 1408 | Incorporar primeras emisiones históricas y relacionar perfiles. A, D | `524e34f` 23-05 |

El [módulo de política de impresión](../functions/src/print-batch-policy.ts) aporta auxiliares internos. Se excluyen sus exportaciones y las posibles funciones administradas por Extensions. La comparación estática entre `bb2d80f` (13), `d1e2b42` (14) y `cdbeeaf` (15) permite priorizar la búsqueda de `markPrintBatchReadyForPickup` y `correctCredentialName`, además de contrastar las dos funciones académicas de septiembre. La cifra remota puede diferir.

## Publicaciones

**Cronología de 2026.** El día del informe es el que figura en el documento. La columna Git identifica el commit que lo incorpora y, donde procede, distingue la fuente descrita. Sin PR observable ni recibo equivalente, se desconoce el momento exacto de integración, incluso si la revisión hoy es ancestro de main.

| Informe o entrega y fecha | Commit y fecha | Integración comprobable | Publicación y servicio | Evidencia y límite |
| --- | --- | --- | --- | --- |
| [Auditoría de módulos](../AUDITORIA_MODULOS_2026-06-01.md) 01-06 | `aa850e0` 02-06 | Sin fecha independiente | Functions y Hosting reportados, sin fecha de despliegue separada ni SHA de build | Compilaciones, lint, siete pruebas web, revisión de rutas y logs. No identifica la revisión activa actual |
| [Corrección de lotes](../CAMBIOS_LOTES_IMPRESION_2026-08-24.md), secciones 7 a 10, 24-08 | Informe añadido en `d1e2b42` 24-08. Cita `a7a61cb` del 14-07 y cierre del código en `bb2d80f` del 24-08 | Informa publicación Git de ambos en main, sin hora de integración | **24-08**, Functions v2 Node 24 y Hosting. Sin reglas ni índices | 12 pruebas web y cuatro backend. Primer intento detenido durante descubrimiento. Reintento reportado correcto, dos funciones de lotes y estado confirmadas por el informe, HTTP 200 y `main-X5ABH7BT.js`. Sin huella íntegra ni ID de cada revisión |
| [Vistas y entrega](../MEJORAS_VISTAS_Y_FLUJO_LOTES_2026-08-24.md) 24-08 | `d1e2b42`, `3b02e57` y `d85fe37` 24-08 | Sin fecha independiente | Sin recibo para esos cambios | La nota local antecede al registro Git. Informa 12 pruebas web y seis de backend. El recibo de lotes anterior no cubre estas fuentes |
| Extensión 24-08, sin informe separado | `49d9ebc` y `168bdfd` 24-08 | Sin fecha independiente | Sin recibo de E o Q | Cambió la referencia y quedó metadato local de instancia. Falta versión instalada |
| [Corrección de nombre](../CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md) 08-09 | `7059a8a` 08-09 | Sin fecha independiente | Procedimiento para `correctCredentialName` y luego Hosting. Ejecución sin acreditar | 51 pruebas web y 28 backend, builds y lint informados. Validación física pendiente |
| [Datos vigentes](../DATOS_ACADEMICOS_VIGENTES_2026-09-08.md) 08-09 | `cdbeeaf` 08-09 | Sin fecha independiente | Procedimiento para `verifyCredential` e `importInstitutionalProfiles` y luego Hosting. Sin recibo final | 59 pruebas web y 35 backend, builds y lint informados. Aviso de paquete inicial de 767,52 kB frente a 750 kB |
| [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) 14-12 | `5f69a2c` 14-12 | `5af194c` 14-12 15:10:43 | Solo Markdown | Adopción y continuidad |
| [PR #2](https://github.com/victoryama-wq/credenciales-tup/pull/2) 14-12 | `532c9a5` 14-12 | `40070de` 14-12 15:29:38 | Solo Markdown | [Auditoría V1 a V6](auditoria-estandar-tecplayacar-0.2.0.md#evidencia). Seis pruebas del módulo puro de lotes. Instalación completa bloqueada por caché insuficiente |
| [PR #3](https://github.com/victoryama-wq/credenciales-tup/pull/3) 14-12 | `71bad2e` 14-12 | `dedca28` 14-12 15:57:18 | Solo Markdown | [Recibo](https://github.com/victoryama-wq/credenciales-tup/pull/3#issuecomment-7713664012) del plan y la matriz |

El reloj de integración de GitHub puede diferir del commit en segundos. Se revisaron los tres PR existentes al corte, etiquetas, historial, [Actions](https://github.com/victoryama-wq/credenciales-tup/actions), artefactos y registros de despliegue del repositorio. Cero workflows, ejecuciones, artefactos y deployments visibles. El merge de Fase 3 tenía cero checks y cero estados publicados. No hay CI acreditada. Los registros disponibles no excluyen publicaciones externas, artefactos caducados o constancias en custodia de Sistemas.

## Recuperación

**Alcance común.** Git conserva fuentes anteriores. En las evidencias consultadas no se halló respaldo operativo comprobado ni ensayo de restauración comprobado para los siguientes ámbitos. Ambos quedan pendientes por separado. Esta limitación describe el inventario, sin concluir si existen copias fuera del repositorio.

| Ámbito | Procedimiento o material documentado | Qué falta para considerarlo recuperable |
| --- | --- | --- |
| H y F | Etiquetas, fuentes, bloqueos, [secuencia de publicación](../SDD.md) e informe de agosto. El reintento resolvió un fallo previo a la publicación | Release anterior disponible del sitio y revisión recuperable por función, artefactos compatibles, orden de reversión y prueba posterior. Sin procedimiento ejecutado de vuelta atrás |
| D, perfiles Saeko e históricos | [SDD, modelo de datos](../SDD.md) documenta consulta paginada y exportación. El dato histórico de la solicitud sirve de alternativa por campo. Ninguno equivale a copia consistente | Fecha y alcance de copia o ventana recuperable, retención y ensayo segregado que preserve relaciones, roles, solicitudes y eventos |
| D, importación interrumpida | Las transacciones de perfiles cubren hasta 450 filas por bloque. No hay garantía de reversión conjunta. [M4](plan-mantenimiento-tecplayacar.md#m4) propone conciliación | Identificar último bloque confirmado, cambios posteriores y método de reanudación sin duplicados. Falta ensayo de interrupción y reconciliación de perfiles e históricos. No repetir la carga por inferencia |
| S, fotos, comprobantes, plantillas y QR | Rutas y correcciones descritas en SDD. Conservar una ruta o poder generar un QR no recupera un adjunto | Cobertura y retención de objetos y versiones, vínculo con D y constancia de restauración coherente sin exponer archivos |
| R, T e I | Fuentes en Git y objetivos de publicación documentados | Revisiones efectivas y anteriores, compatibilidad de reglas y consultas, estado de construcción y ensayo de recuperación. Una definición de índice no conserva su contenido |
| A, E, Q y C | Código de sesión, modelo de roles, configuración declarada y contrato de avisos | Custodia de configuración previa, estado de políticas y prueba controlada que evite reenvíos, pérdida de acceso o duplicados. Sin procedimiento de restauración demostrado |
| L | Puertos y guía local, entorno de prueba previsto como desechable | Demostrar reproducción aislada con datos sintéticos. Sin dependencia de copias operativas |
| Credenciales físicas | [Procedimiento de lotes, sección 11](../CAMBIOS_LOTES_IMPRESION_2026-08-24.md) y [reimpresión](../CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md). Se preservan estados posteriores | Conciliar folio, mismo QR, tarjeta, lote, entrega y auditoría antes de decidir una reposición. Una reversión de software no revierte una entrega. Falta acta de comprobación física |

Para cada ámbito Sistemas debe distinguir procedimiento existente, última copia válida, última restauración demostrada y objetivos admisibles de pérdida y tiempo de recuperación. Los dos últimos objetivos requieren decisión institucional. No se realizó respaldo, restauración ni ensayo en M0.1.

## Conciliación

**Una fila por servicio y entorno, una por función y otra por versión cuando difieran.** En este corte el entorno de referencia es el destino institucional declarado, salvo L. Para todas las filas permanecen desconocidos la revisión activa, la fecha con zona de su publicación, el SHA o huella del artefacto activo y el punto operativo de recuperación. En L esos campos de publicación no aplican. La última revisión de Git está en [Servicios](#servicios) y [Functions](#functions). Un vínculo parcial solo corresponde al antecedente indicado.

| Clave | Vínculo disponible | Pendiente antes de identificar el servicio efectivo |
| --- | --- | --- |
| H | Parcial. `bb2d80f`, versión web mencionada el 24-08, HTTP y nombre de bundle | Release vigente y anterior, build, huellas y validación posterior |
| F | Parcial. 13 definiciones en la referencia de agosto, informe de actualización general | Conciliar las 15 definiciones individualmente, incluidas altas, ausencias y diferencias de origen o generación |
| D | Parcial. Base y región declaradas, revisión histórica de consistencia | Destino, edición explícita, ubicación y custodia |
| R | Desconocido. Solo fuente | Release de reglas, fecha, huella y resultado de validación |
| I | Desconocido. Cuatro definiciones | Comparación por campos, orden, alcance y estado, incluidos índices adicionales |
| S | Parcial. Contrato de archivos y revisión histórica | Destino, ubicación, conservación y recuperación |
| T | Desconocido. Solo fuente | Release de reglas del bucket correcto y huella |
| A | Parcial. Pruebas históricas de rutas | Proveedor efectivo, política de acceso y constancia de sesión |
| E | Parcial. Referencia de versión y metadato local | Estado e instalación efectiva con fecha y región |
| Q | Parcial. Informe de junio sobre la cola | Correspondencia con E, transporte habilitado y resultado agregado posterior |
| C | Desconocido hoy. Observación histórica de junio | Aplicabilidad y modo efectivo por servicio |
| L | Parcial. Conexiones en código y comprobación aislada del módulo puro | Versiones instaladas, aislamiento de ambos SDK y ensayo futuro en M1 |

**Huella de referencia.** SHA-256 de los bytes del objeto de archivo Git en `dedca28`, sin conversión de finales de línea. Solo es comparable directamente con el mismo formato. Si el servicio transforma el archivo, contrastar definición normalizada y procedencia por separado.

| Archivo | SHA-256 |
| --- | --- |
| `firestore.rules` | `04a5e102b68b7935aef84bb4cf375268e279790a7ebc2f0ea14871836ec2811a` |
| `storage.rules` | `9ae3c966bd6f94022ef86968c237728d51006ab347824b18fa653bfa984e49bf` |
| `firestore.indexes.json` | `3c787c1ad1223451efb98426a41a58e839e5107a64d887947cc30b4bd1f05e64` |
| `firebase.json` | `cad07a6420d3504fbe8465595c5b054ae80a3bebb49f9be9e88a33cb3a74fb76` |
| `functions/src/index.ts` | `23de72df22b90a352ea8eb616cc7f30498e1c54cb1fca5abdfcea91562619c18` |
| `functions/src/print-batch-policy.ts` | `3ca194f7a969345b33a3a4622495af0bcdf50adcbbca6710b897af33743e26f9` |

## Guía para M0.2

**Propuesta pendiente de autorización.** Primero solicitar a Sistemas recibos ya existentes. Una constancia suficiente evita abrir la consola o conceder acceso. Si falta un dato, acordar quién lo consulta, el único destino autorizado, la lectura mínima de la fila y qué se puede retener. Usar preferentemente al custodio actual. Si la vista incluye datos de personas, archivos, variables, secretos o información ajena, detener la consulta y pedir un extracto saneado. No ampliar permisos, activar API, generar tráfico de prueba ni iniciar operaciones de pago para completar el inventario.

Cada recibo debe indicar servicio y ambiente, referencia saneada, área responsable, fuente y fecha de observación con zona, revisión activa y fecha de publicación si corresponde, vínculo con SHA o artefacto, prueba posterior existente y punto de recuperación. Separar observación de publicación. Indicar campos desconocidos o inaplicables y la razón. Retener solo los campos necesarios, sin capturas completas, cuentas, identificadores de personas, cargas, mensajes, registros crudos, claves o URL privadas.

| Clave y finalidad | Fuente y herramienta compatible con Ubuntu | Lectura mínima del custodio | Extracto aceptable y limitación |
| --- | --- | --- | --- |
| Todas · atribuir operación | Registro institucional y acta por área, visor local | Solo constancia autorizada | Alias de ambiente y área que confirma custodia por servicio, incluido correo y recuperación. Administración de la app no demuestra responsabilidad de infraestructura |
| H · identificar web | Recibo de build y historial del sitio en navegador | Solo metadatos de versiones y releases del sitio | Canal activo, referencia, hora, versión anterior y huellas vinculadas a SHA con comprobación posterior. Estado HTTP aislado insuficiente |
| F · conciliar backend | Tabla de funciones por CLI si procede y constancias de revisión y compilación por navegador | Inventario de funciones y lectura puntual de metadatos de revisión y origen por custodio | Nombre técnico, generación, región, runtime, revisión activa, fecha, origen, comprobación y anterior por función. Separar las de E. Una lista o fecha no identifica el código |
| D · precisar edición | Ficha de base en navegador o lectura puntual CLI | Metadatos de la base designada, sin acceso documental | Confirmar base, ubicación y edición explícita. Registrar discrepancias con `(default)` o `us-central1`. Tipo de base y plan comercial no acreditan edición |
| R y T · determinar reglas | Recibos o historial de reglas por destino en navegador | Metadatos de release y comparación de fuente por custodio, separada para D y S | Referencia activa y anterior, fecha y huella comparable o informe de diferencias más constancia de validación. La fecha sola no basta |
| I · comprobar consultas | Vista de índices de la base, navegador | Solo definiciones y estado de índices | Cuatro comparaciones por estructura, estado y diferencias adicionales. Registrar construcción o error sin ejecutar consultas |
| S · confirmar almacenamiento | Ficha de configuración del bucket por custodio, navegador | Metadatos y política de conservación del contenedor, sin listar objetos | Alias, ubicación, retención y cobertura por clase de adjunto. Una política no demuestra disponibilidad de una copia |
| A · comprobar acceso | Constancia del área de identidad o vista de proveedor por custodio | Solo estado de configuración de proveedor, sin listado de cuentas | Proveedor habilitado y política institucional confirmada, fecha y resultado de prueba de sesión ya existente. No inferir revocación efectiva |
| E · confirmar instalación | Ficha de instancia en navegador o recibo previo | Solo identidad técnica, versión y estado de instancia | Extensión, versión, región, estado y fecha. Separar versión instalada de la referencia 0.2.10 |
| Q · verificar circuito | Constancia del área de correo y resumen agregado preexistente | Lectura del resumen saneado, sin acceso a mensajes, cola o credenciales | Vínculo con instancia, transporte habilitado, período y resultado agregado. Si no hay resumen, dejar pendiente sin enviar correo |
| C · determinar cobertura | Acta o configuración por servicio en navegador | Solo modo de aplicación por servicio | Registrar habilitación y exigencia por servicio, o ausencia confirmada. El código no decide el estado efectivo |
| Recuperación · distinguir copia de ensayo | Catálogo de copias y actas de recuperación, visor local | Lectura de metadatos y actas, sin descarga ni restauración | Alcance, fecha, retención, punto anterior, fecha y resultado de último ensayo separado. Solicitar constancias de conciliación académica y física si existen |
| Validación posterior · asociar resultado | Recibos previos de pruebas, visor local | Solo actas saneadas | Por revisión, fecha, dispositivo y resultado de acceso, cambio de rol, carga, QR, impresión por plantilla, reimpresión, entrega y avisos. Derivar faltantes a futuros ensayos autorizados |

L solo requiere evidencia de aislamiento local en M1. Para las consultas por navegador, la tabla describe el alcance de lectura necesario, sin proponer roles completos ni asegurar que cada consola permita esa granularidad. Ante una vista demasiado amplia, usar únicamente certificación del custodio.

### Compatibilidad de la CLI

No se ejecutó ningún comando Firebase ni Google Cloud. La versión instalada en Ubuntu queda por verificar. Esta propuesta toma como referencia **firebase-tools 14.12.0**, sin indicar instalación o cambio de versión. Su [manifiesto oficial](https://github.com/firebase/firebase-tools/blob/v14.12.0/package.json) declara Node desde 20. El [manual de esa versión](https://github.com/firebase/firebase-tools/blob/v14.12.0/README.md#commands) documenta la ayuda y la opción de proyecto. Antes de cualquier lectura remota, Sistemas deberá contrastar la versión instalada, la ayuda local de cada comando y los permisos correspondientes a esa versión. En caso de diferencia, confirmar su documentación o conservar el método por constancia.

| Propuesta futura, sin ejecutar | Alcance comprobado en la referencia y precaución |
| --- | --- |
| `firebase --help`, `firebase firestore:databases:get --help` y `firebase functions:list --help` | Confirmar presencia y sintaxis en el equipo. La ayuda no acredita acceso ni instalación de servicios |
| `firebase firestore:databases:get '(default)' -P PROYECTO_AUTORIZADO --json` | [Comando oficial](https://github.com/firebase/firebase-tools/blob/v14.12.0/src/commands/firestore-databases-get.ts) y [lectura de la base](https://github.com/firebase/firebase-tools/blob/v14.12.0/src/firestore/api.ts#L575-L583). Requiere `datastore.databases.get` además de la comprobación común. Conservar solo edición explícita, ubicación y alias. Si `databaseEdition` falta o figura sin especificar, pedir confirmación. La [tabla de esta versión](https://github.com/firebase/firebase-tools/blob/v14.12.0/src/firestore/pretty-print.ts#L57-L67) puede presentar STANDARD por defecto |
| `firebase functions:list -P PROYECTO_AUTORIZADO` | [Tabla oficial](https://github.com/firebase/firebase-tools/blob/v14.12.0/src/commands/functions-list.ts). Requiere `cloudfunctions.functions.list` además de la comprobación común. Solo si el inventario del proyecto completo está autorizado. Usar tabla ordinaria sin volcado JSON o depuración. No incluye SHA ni acredita revisión activa |

La [comprobación común de permisos](https://github.com/firebase/firebase-tools/blob/v14.12.0/src/requirePermissions.ts) incluye `firebase.projects.get`. Son comprobaciones declaradas por esa CLI, no garantía de acceso efectivo. `PROYECTO_AUTORIZADO` es un marcador. Revisar la salida solo en el equipo autorizado, sin redirigirla al repositorio ni adjuntarla. Las demás filas requieren constancias o vistas restringidas. No se presupone Google Cloud CLI instalada.

### Decisión de conciliación

- **Confirmado** cuando destino, versión y comprobación estén respaldados por fuentes concordantes. Para código, exigir procedencia trazable entre SHA, build y revisión publicada.
- **Parcial** cuando haya evidencia de una etapa sin completar la cadena. **Desconocido** si no hay prueba suficiente del vínculo.
- **Contradictorio** cuando dos fuentes comparables discrepen. Conservar ambas referencias y elevar a Sistemas sin corregir la infraestructura. Diferencias de formato o fecha por sí solas requieren análisis.
- En M0.3, Sistemas decidiría si acepta la identificación de edición y custodios para A08.03 y la cadena por servicio para A14.03. Una laguna puede quedar registrada con seguimiento sin transformar el criterio en cumplimiento. La intervención operativa del servicio afectado sigue condicionada a conocer versión y recuperación.

## Continuidad hacia M1

**Es viable preparar M1 de manera aislada con autorización posterior.** El [diseño de M1](plan-mantenimiento-tecplayacar.md#m1) puede tomar este inventario como referencia. No se ha iniciado M1.

| Decisión futura | Condición de avance |
| --- | --- |
| Sin depender de M0.2 | Copia limpia por SHA, verificación de bloqueos y pares, abastecimiento aprobado, compilación y pruebas unitarias web y backend, lint, diseño de CI sin secretos ni publicación. Tratar `ENOTCACHED` como límite de la caché de Fase 2 |
| Después de demostrar aislamiento | Ensayos de reglas, titular y permisos, sesión, cargas, importación parcial, QR, lotes, corrección y entrega con datos ficticios. Antes de cualquier acceso comprobar los cuatro destinos del cliente y Admin SDK, bucket y enlaces configurados, proyecto de prueba explícito, correo simulado, ausencia de credenciales operativas y bloqueo de salida. Ante destino incierto detener el ensayo |
| Dependiente de M0.2 | Afirmar paridad con edición, región, funciones, reglas, índices, proveedores, extensión y controles realmente activos. Seleccionar una versión operativa para regresión o recuperación exige identificarla primero |
| Solo operación | Estado actual, copias reales, entregabilidad de correo, tarjetas ya emitidas y eficacia de recuperación en el servicio. Las pruebas aisladas no resuelven estas incógnitas |
| Decisión de Sistemas | Aprobar custodios, alcance y evidencia admisible, insumos y aislamiento de M1, necesidad de staging y, por separado, CI y protección de ramas. La ejecución de pruebas operativas y todo cambio de servicio requieren autorización específica |

## Conciliación operativa

**M0.2 y M0.3 · Corte del 14 y 15 de diciembre de 2026 · [IMP-2026-12-15-001](implementation-log.md#imp-2026-12-15-001)**

Las secciones de M0.1 anteriores preservan lo que podía comprobarse solo con Git y GitHub. Este complemento registra lo aportado posteriormente por la Coordinación de Sistemas y su contraste documental con [`0c1b96e27d47ac880733198738229f938d2eda62`](https://github.com/victoryama-wq/credenciales-tup/commit/0c1b96e27d47ac880733198738229f938d2eda62). No se reescribe el corte anterior. El [estado vigente](../PROJECT_STATUS.md) sigue siendo la única síntesis de continuidad.

**Procedencia.** Sistemas informa consultas con Firebase CLI, consolas Firebase y Google Cloud y Monitoring. El entorno informado fue Ubuntu 26.04.1 LTS, Node 24.14.1, npm 11.11.0, Firebase CLI 15.38.1, jq 1.8.1, Git 2.53.0 y GitHub CLI 2.107.0. Sin Java disponible ni Google Cloud CLI instalado al diagnóstico. Se usaron las decisiones, extractos textuales y resúmenes de observaciones disponibles. No se inspeccionaron directamente las capturas originales ni se repitieron consultas operativas. Las mediciones son de esas ventanas y no constituyen factura ni garantía de la situación posterior.

**Responsabilidad confirmada.** La Coordinación de Sistemas administra el proyecto institucional `credencial-tup` en plan Blaze, su infraestructura de Google Cloud y los servicios inventariados, mantenimiento técnico, despliegues, respaldos, recuperación y seguimiento de costes. Incluye ambos destinos Firestore, Hosting, Functions, reglas, índices, Storage, Auth, App Check y extensión de correo. Control Escolar mantiene su participación académica. Cualquier intervención de Workspace requiere autorización de su administración institucional.

### Datos y recuperación

| Dato informado por Sistemas | Principal | Secundaria |
| --- | --- | --- |
| Identificador | `(default)` | `credencial` |
| Edición y modo | STANDARD · FIRESTORE_NATIVE | ENTERPRISE · FIRESTORE_NATIVE |
| Región y concurrencia | us-central1 · PESSIMISTIC | us-central1 · OPTIMISTIC |
| Creación UTC | 2026-04-23T15:29:07Z | 2026-04-22T16:50:59Z |
| Protección de eliminación y PITR | Ambos desactivados | Ambos desactivados |
| Retención de versiones | 3600 s | 3600 s |
| Programaciones de respaldo | 0 | 0 |
| Compuestos y excepciones de campo | Cuatro habilitados, cero excepciones | Cero y cero |
| Uso observado | 495,12 MiB de datos e índices. Aproximadamente 94 000 lecturas y 732 escrituras en siete días | Sin actividad visible en 30 días ni serie de almacenamiento visible al agrupar por base |

La consulta regional de respaldos nativos reportó **cero en us-central1** y ninguna región inaccesible en su resultado. Esto no descarta exportaciones, copias externas u otras modalidades de custodia. Una hora de retención de versiones no prueba recuperación puntual habilitada. No consta restauración ensayada, pérdida máxima admisible ni tiempo de recuperación acordado.

La base secundaria precede a la principal y figura en el historial de `firebase.json` antes del cambio a `(default)`. Los dos entornos actuales apuntan a la principal. No inferir que la secundaria esté vacía, sea prescindible o se pueda eliminar. Confirmar propietario de cada consumidor, dependencias históricas, elegibilidad de cuotas y coste mediante constancias autorizadas. No cambiarla.

### Matriz de contraste por servicio

| Clave | Evidencia aportada por Sistemas | Contraste y límite |
| --- | --- | --- |
| H | Release visible `f64b35` del 08-09-2026 a las 18:32 según consola. Anteriores `882a9e`, `b925a2` y `a82e1a`. Descargas de 24,3 MB en siete días | El commit `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` es de las 23:30:26 UTC. Si la consola usa UTC−05 hay cercanía temporal, sin identidad demostrada. Faltan zona, vínculo del build, huella y comprobación posterior. Una versión visible no prueba reversión |
| F | 15 invocables propias de segunda generación, Node 24, us-central1, 256 MiB cada una. Otra función de extensión `ext-trigger-email-processqueue`, v2, Node 22, misma región y memoria, activada por escritura Firestore. 762 invocaciones agregadas en siete días | Los 15 nombres y atributos comunes de la tabla aportada coinciden con el [inventario](#functions) en lo declarado. La memoria es observación de Sistemas. Faltan revisiones activas y recibos individuales. El agregado no cuantifica correos |
| D e I | Dos bases y cuatro compuestos habilitados en la principal | Se cotejaron los pares de campos, dirección y alcance con [Git](../firestore.indexes.json), separando el orden final implícito de `__name__` y la representación `SPARSE_ALL`. Coinciden 4/4. Faltan pruebas de consultas, empates, consumo y paginación |
| R y T | Textos de reglas suministrados por Sistemas | Correspondencia con [Firestore](../firestore.rules) para ocho colecciones y [Storage](../storage.rules) tras normalizar espacios y escapes del pegado. No se verificó hash de release publicado, semántica con emuladores ni ACL efectivas |
| S | Bucket `credencial-tup.firebasestorage.app`, regional us-central1, 822 MB. Eliminación recuperable siete días, sin versionado, retención de bucket ni retención individual, sin reglas de ciclo de vida ni replicación entre buckets. Cifrado administrado por Google | Control de acceso preciso. Prevención de acceso público no habilitada. Sin `allUsers` ni `allAuthenticatedUsers` visibles en el listado IAM aportado. No acredita el acceso efectivo de todos los objetos. La recuperación temporal no sustituye respaldo ni ensayo |
| A | Google y correo con contraseña habilitados. Sin MFA SMS visible en Firebase. El responsable indica que se usa Workspace institucional | [Pantalla de ingreso](../src/app/features/auth/pages/login-page/login-page.component.ts) usa Google. [AuthService](../src/app/core/services/auth.service.ts) también conserva un método con contraseña. No se identificó llamada a ese método desde la pantalla. Confirmar dependencias externas y MFA en Workspace antes de cualquier retirada |
| C | Sin registro de aplicación visible ni exigencia observada en Firestore, Storage o Auth | En Functions no se identificó exigencia explícita en las invocables. Estado operativo pendiente por función. Evaluar sin bloquear verificación pública de QR |
| E y Q | Trigger Email 0.2.10 instalado según Sistemas, con actualización visible y función asociada presente | Coincide con [declaración](../firebase.json). Falta conciliar configuración, resultados y recuperación sin revisar mensajes. [Decisión de sustitución](adr/0001-correo-workspace.md) |
| L | Sin Java al corte | La [validación local](validacion-base-m1.md#emuladores) no inició la suite ni demostró aislamiento integral |

### Decisiones y seguimiento de M0.3

**A08.03 · Acreditado con evidencia documental (C · P2).** En la revisión de Sistemas del [PR #6](https://github.com/victoryama-wq/credenciales-tup/pull/6) sobre [3221b08](https://github.com/victoryama-wq/credenciales-tup/commit/3221b08f6170b47eb009a6635a433ce606af6a30), la Coordinación de Sistemas confirmó el 15-12-2026 la aceptación del inventario y su responsabilidad operativa. [Registro de la instrucción institucional](implementation-log.md#imp-2026-12-15-002). La [auditoría original](auditoria-estandar-tecplayacar-0.2.0.md) conserva B · P2.

Se cotejó el [requisito de Firebase](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/aa81fbd97a833379107087ca81151764bc3c1cf0/standards/firebase.md#L5) con la [ficha de entornos](project-profile.md#entornos-y-controles-disponibles), las [dos bases](#datos-y-recuperación) y la [matriz de servicios](#matriz-de-contraste-por-servicio). Constan proyecto, destinos de desarrollo y producción, región donde aplica, servicios, ediciones Standard y Enterprise y un área operativa común. Revisar si cambia un destino, edición o responsable. Esta aceptación se limita al inventario. Quedan fuera protección efectiva, pruebas de autorización, recuperación de respaldos, identidad de despliegues, facturación y cumplimiento funcional integral.

**A14.03 · Pendiente de comprobar (P · P1).** La [regla de entrega](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/aa81fbd97a833379107087ca81151764bc3c1cf0/standards/testing-and-delivery.md#L27) exige destino, versión, comprobación posterior y recuperación. Conservar el contraste parcial anterior y solicitar constancias saneadas por servicio.

| Evidencia parcial | Qué falta para cerrar |
| --- | --- |
| Hosting · versión visible `f64b35` | Recibo con sitio, instante y zona, identificador completo de versión, huella del artefacto y vínculo con compilación y SHA |
| Functions · inventario de 15 propias y procesador de extensión | Por función, revisión activa y fecha, región, compilación o imagen trazable a la fuente. Para la extensión, distinguir versión instalada de revisión ejecutada |
| Reglas Firestore y Storage · correspondencia textual | Identificador y fecha de cada publicación, base o bucket de destino y huella del conjunto activo cotejada con Git |
| Índices · cuatro definiciones coincidentes | Constancia de aplicación por base y fecha, configuración de origen versionada y verificación posterior de estado y consultas dependientes |

Para cada fila se requiere además resultado y fecha de la comprobación posterior y procedimiento de recuperación con punto identificable. Si faltan recibos, registrar el vacío y establecer trazabilidad en una futura liberación autorizada. Ni la compilación local de diciembre ni la proximidad de fechas acreditan la publicación de septiembre.

Los H siguientes agrupan riesgos para decidir. No amplían los 72 criterios, no cambian sus prioridades originales y no equivalen a excepciones aceptadas. Prioridades operativas preliminares.

| Hallazgo | Impacto | Paquete y referencia | Evidencia necesaria antes de actuar |
| --- | --- | --- | --- |
| H01 · P1 · Protección de eliminación desactivada | Pérdida accidental de una base | M0.4 y M4 · A12.03 | Decisión por base, permisos y procedimiento de recuperación |
| H02 · P1 · PITR desactivado | Ventana insuficiente ante escritura errónea | M0.4 y M4 · A12.03 | Medir necesidad, coste y pérdida admisible, sin activar |
| H03 · P3 · Enterprise sin actividad visible | Dependencia desconocida y posible incidencia en cuotas | M5 y M11 · A08.03 | Confirmar consumidores y facturación sin borrar ni migrar |
| H04 · P2 · Prevención pública no habilitada | Exposición potencial o rotura de descargas al endurecer | M6 y M2 · A09.02 | Revisar acceso efectivo y compatibilidad de QR, adjuntos y plantillas con casos ficticios |
| H05 · P2 · Dos proveedores habilitados | Método alternativo sin uso acreditado o bloqueo de acceso | M2 · A09.01 y A09.04 | Evaluar dependencia, reversión, acceso Google y MFA institucional |
| H06 · P2 · App Check sin exigencia acreditada | Abuso o bloqueo de clientes válidos | M3 y M2 · A10.04 | Evaluar proveedor, métricas, coste, accesibilidad y QR externo. Reevaluar aplicabilidad solo si se adopta |
| H07 · P1 · Cierre de Extensions | Pérdida de administración del envío | M7.1 · A12.04 | Aprobar transición, exclusión mutua, reversión y retirada específica |
| H08 · P1 · Sin copias nativas regionales observadas | Recuperación no demostrada para datos y dependencias | M0.4 y M4 · A12.03 | Aclarar copias alternativas, cobertura y ensayo aislado de restauración y conciliación |

### Evaluación económica

**Política institucional.** Sistemas busca mantener los costes lo más cerca posible de cero, aprovechando Workspace y midiendo el consumo consolidado. **200 a 300 MXN mensuales** es una señal de revisión presupuestaria de la cartera institucional, con alcance definitivo por confirmar. No autoriza gasto, activaciones ni suspensiones automáticas. Mantener inactivos los servicios adicionales. Evaluar también pérdida tolerable, tiempo de recuperación y privacidad.

#### Escenarios comparables

Corte del 15-12-2026. Se comparan únicamente los conceptos modelados para Credenciales TUP en us-central1. Precios públicos brutos antes de franquicias, descuentos e impuestos. Doce meses iguales y **20 MXN/USD solo como referencia ilustrativa**. Redondeo tras calcular cada columna con valores sin redondear. B, C y D son alternativas acumulativas de protección. E se calcula por separado y F suma únicamente D y E.

| Escenario | Hipótesis | USD/mes | USD/año | MXN/mes | MXN/año |
| --- | --- | ---: | ---: | ---: | ---: |
| A · Actual | Sin respaldos nativos observados ni PITR. Trigger Email instalado. Gasto actual sin acreditar | N/D | N/D | N/D | N/D |
| B · Diarios | Siete respaldos diarios retenidos | 0,102 | 1,22 | 2,03 | 24,37 |
| C · Diarios y semanales | Siete diarios y ocho semanales | 0,218 | 2,61 | 4,35 | 52,22 |
| D · Protección completa modelada | C más PITR de siete días | 0,290 | 3,48 | 5,80 | 69,63 |
| E · Correo propio | 1000 intentos mensuales con dos versiones de secretos | 0,154 | 1,85 | 3,09 | 37,04 |
| F · Combinado | D más E | 0,444 | 5,33 | 8,89 | 106,66 |

**Respaldo y recuperación.** La principal Standard tenía 495,12 MiB de datos e índices. Se aproxima cada copia y el promedio diario de la base a un volumen estable V = 495,12 / 1024 = 0,483515625 GiB. Con [tarifas de Firestore](https://cloud.google.com/firestore/pricing) y 730 horas mensuales, se usan aproximadamente 0,03 USD/GiB-mes de respaldo y 0,15 de PITR. B = 7 × V × 0,03. C = 15 × V × 0,03. D = C + V × 0,15. La [ventana PITR](https://firebase.google.com/docs/firestore/pitr) alcanza siete días, pero el cargo se basa en el tamaño medio de la base, unos 0,073 USD/mes o 0,87 USD/año para este supuesto.

Se modelan 15 copias equivalentes con ambas retenciones completas. La [guía de respaldos](https://firebase.google.com/docs/firestore/backups) admite una programación diaria y una semanal. Si una programación produce varias copias el mismo día del Pacífico, solo cobra una por ese día. No se presume un descuento entre programaciones. Contrastar el tamaño facturable, las coincidencias y el tiempo de retención efectivo. Restauración y pruebas, lecturas de verificación, Storage y la secundaria se evalúan aparte.

**Correo propio.** El supuesto de 1000 intentos incluye reintentos. Cada uno usa una solicitud, un segundo activo de 1 vCPU y 0,25 GiB, dos lecturas y tres escrituras adicionales. Con [Cloud Run por solicitud](https://cloud.google.com/run/pricing) a 0,000024 USD/vCPU-s, 0,0000025 USD/GiB-s y 0,40 USD por millón de solicitudes resultan 0,025025 USD. Firestore suma 0,0033 USD a 0,03 y 0,09 USD por 100 000 lecturas y escrituras respectivamente. [Secret Manager](https://cloud.google.com/secret-manager/pricing) añade, si se requiere, dos versiones activas en una ubicación a 0,06 USD por versión-mes y 2000 accesos a 0,03 USD por 10 000. E = 0,025025 + 0,0033 + 0,126 = 0,154325 USD/mes.

**Del bruto al incremento neto.** Confirmar franquicias restantes de la cuenta de facturación. Cloud Run por solicitud publica 180 000 vCPU-s, 360 000 GiB-s y dos millones de solicitudes mensuales. Secret Manager contempla seis versiones activas y 10 000 accesos al mes. Otros proyectos pueden consumir esos márgenes. Sumar arranques, Eventarc, transporte de eventos, compilaciones, imágenes, registros, almacenamiento, red y coexistencia temporal. Restar solo el gasto sustituido de la extensión que efectivamente cese. Sin factura por servicio, cuotas disponibles ni volumen real, el incremento neto sigue indeterminado. Usar cero instancias mínimas, eventos y concurrencia acotada, y medir por aplicación y remitente.

#### Cuota de Firestore y base secundaria

La [regla general](https://firebase.google.com/docs/firestore/pricing) y la [documentación de Enterprise](https://firebase.google.com/docs/firestore/enterprise/pricing) limitan la cuota gratuita a **una base por proyecto**. Es elegible la primera creada cuando el proyecto carece de una base con franquicia, independientemente del identificador. Si se elimina la elegible, la regla se refiere a la siguiente que se cree. No hay fundamento para suponer una transferencia automática a una base ya existente. Respaldos, PITR y restauraciones quedan fuera del uso gratuito.

Según Sistemas, Enterprise (`credencial`, 22-04-2026) precede a Standard (`(default)`, 23-04-2026). La principal podría facturar almacenamiento y operaciones desde la primera unidad aunque sus totales sean bajos. El nombre predeterminado y los agregados semanales no prueban elegibilidad ni consumo diario. Queda pendiente comprobar historial de altas y bajas, asignación efectiva y factura desglosada por base y SKU con Sistemas. No se atribuye la franquicia a ninguna base.

H03 sigue abierto. La falta de métricas visibles no justifica retirar Enterprise. Cualquier retirada exige identificar dependencias, validar la información existente, evaluar recuperación, comprobar el impacto económico y obtener autorización específica de Sistemas.

#### Cuotas de correo

La [tabla oficial de Gmail API](https://developers.google.com/workspace/gmail/api/guides/quotas) publica 100 unidades para `messages.send`, 6000 por minuto por usuario y proyecto y 1 200 000 por minuto por proyecto. Verificar límites efectivos, nivel y [restricciones de envío de Workspace](https://support.google.com/a/answer/166852) antes de fijar capacidad. Una identidad compartida por varias aplicaciones acumula uso. El nivel estándar de la API no añade cargo por uso dentro de su política. Para el nivel escalado se anuncian cargos desde el 01-04-2027 por encima de la franquicia diaria agregada por cuenta. Confirmar condiciones antes del corte. No asumir capacidad ilimitada ni coste cero de infraestructura.

La alternativa inicial es conservar temporalmente el envío actual y evaluar opciones sin activar servicios, con el riesgo de perder su gestión. Para recuperación, comparar retenciones escalonadas y copias existentes contra objetivos de pérdida y tiempo admisibles. Documentar por opción coste mensual y anual, supuestos, menor coste viable y riesgo residual antes de resolver M0.4.
