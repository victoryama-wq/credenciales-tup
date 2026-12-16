# Bitácora de implementaciones

El historial comienza con la adopción documental. Los [informes anteriores](../README.md#informes-históricos) conservan su contexto y fechas. Para retomar el trabajo, consultar el [estado vigente](../PROJECT_STATUS.md).

## IMP-2026-12-14-001

**Diagnóstico y adopción documental de Tecplayacar** · 14 de diciembre de 2026, 14:01, America/Cancun · Codex, proyecto Víctor TI.

- **Encargo.** Establecer continuidad para el mantenimiento sin alterar el funcionamiento. Fases 0 y 1, con autorización para un commit documental, publicación de rama y PR en borrador a `main` sujetos a comprobación previa de automatizaciones.
- **Rama y base.** `codex/adopcion-estandar-tecplayacar-documental` desde [origin/main](https://github.com/victoryama-wq/credenciales-tup/commit/cdbeeaf92c9f1077815200e19bd0674a9da75ed7), `cdbeeaf92c9f1077815200e19bd0674a9da75ed7`.
- **Referencia.** [Tecplayacar Webapp Standards 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. Se consultaron el README, el documento rector, la adopción progresiva, la política de licencias, el protocolo de continuidad, los criterios técnicos relacionados y las plantillas de instrucciones, perfil, estado e implementación.

### Resultado y decisiones

Los informes fechados describían entregas específicas. Faltaban instrucciones persistentes, una síntesis vigente y una bitácora acumulativa. Se conservan [SPEC](../SPEC.md), [SDD](../SDD.md) y los cinco informes sin reescribir sus resultados.

| Archivo | Función en esta entrega |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Establece lectura, preservación de trabajo, límites, validaciones y cierre entre sesiones. |
| [PROJECT_STATUS.md](../PROJECT_STATUS.md) | Centraliza el estado, pendientes por prioridad, base y punto de reanudación. |
| [docs/implementation-log.md](implementation-log.md) | Inicia el historial con esta entrada. |
| [docs/project-profile.md](project-profile.md) | Separa el inventario de versiones resueltas, entornos, permisos y recorridos de la especificación y del estado cambiante. |
| [README.md](../README.md) | Mapea los documentos y precisa primera vez, históricos, formatos, límite de archivos y respuesta pública del QR. |

Se mantiene la versión 1.1.0. El cambio carece de efectos sobre contratos, código, configuración y datos. No hay decisión nueva de arquitectura ni cambio de versión que justifique ADR o CHANGELOG. Una rectificación documental posterior debe citar este ID y conservar los antecedentes.

### Comprobaciones y límites

| Ámbito | Método y resultado |
| --- | --- |
| Base y trabajo previo | Directorio vacío antes de clonar. `git status --short --branch`, diferencias locales y preparadas, historial y `git ls-remote --symref origin HEAD 'refs/heads/*'` confirmaron base limpia, solo `main` remota y coincidencia de SHA. GitHub no mostró PR previos. |
| Estándar | Checkout separado en el SHA solicitado. `git rev-parse HEAD HEAD^{tree}` identificó la revisión y el árbol `a7be2155a616928fc870bf5877cafbf029d29d19`. Árbol de trabajo limpio. README y documento rector declaran 0.2.0. |
| Diagnóstico | Lectura estática de manifiestos y bloqueos, rutas, servicios, paneles, Functions, reglas, índices, configuración, pruebas y documentos. Se contrastaron versiones y transiciones. Las discrepancias y sus límites se registraron en el estado. |
| Publicación | En la base no había workflows versionados. GitHub informó cero workflows, ejecuciones de Actions, webhooks del repositorio, entornos y despliegues registrados. Pages desactivado. Los comandos Firebase de despliegue son explícitos y el predeploy de Functions se limita a lint y compilación. No se identificó un despliegue operativo por push o PR. La inspección no cubre integraciones externas invisibles para el repositorio. |
| Diferencial de esta entrada | Revisión del contenido completo, incluidos archivos nuevos, lista cerrada de cinco Markdown, enlaces relativos, anclas, versión y SHA institucional, estado único y búsqueda de datos sensibles en las adiciones. `git diff --check`, `git diff --cached --check` y comprobación contra la base sin incidencias. |
| Alcance de pruebas | Sin validador Markdown propio en la aplicación. El validador del repositorio del estándar comprueba su propia estructura. No se incrementó la versión de la aplicación ni se ejecutaron las suites, lint, compilaciones o emuladores de una entrega funcional. Sin acceso a producción, validación física ni auditoría integral. |

### Entrega y seguimiento

- **Local.** Documentación preparada para revisión. La recuperación de esta entrega se limita al diferencial Markdown. No requiere reversión de aplicación o datos.
- **Commit y push.** Pendientes en el corte previo a publicación. El commit contenedor se localiza con `git log -1 --diff-filter=A -- docs/implementation-log.md`. Comparar con la referencia remota de la rama y el [PR asociado](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fadopcion-estandar-tecplayacar-documental).
- **CI.** Sin controles observados para la base. Consultar los resultados del SHA de entrega en GitHub. **Integración** fuera de alcance. **Despliegue** no realizado y no aplicable.
- **Pendiente.** Revisión documental de Sistemas según el [punto de reanudación](../PROJECT_STATUS.md#punto-de-reanudación). La evaluación técnica y funcional queda para otro encargo.

## IMP-2026-12-14-002

**Cierre documental y auditoría del estándar** · 14 de diciembre de 2026, 15:19, America/Cancun · Codex, proyecto Víctor TI.

### Integración comprobada

Tras revisión favorable y autorización de Sistemas se convirtió el [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) a listo y se integró por merge commit sin conflictos, bypass ni auto-merge. Se verificó un único commit de cinco Markdown, sin controles o revisiones obligatorios visibles ni disparadores operativos identificados. La rama original se conserva. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/1#issuecomment-7712402888) completa IMP-2026-12-14-001.

- Base anterior `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` y segundo padre autorizado `5f69a2cdad1e4e5c20ce5f3bebcebe064e41c311`.
- Merge en `main` y base de la auditoría `5af194c826318e71e89994f809a720ca671c1686`. Árbol `e012f067ac76efca69b3b9c28bf980ea8a898d6b` idéntico al segundo padre. Cero checks y ejecuciones de Actions observados. Sin despliegue.

### Objetivo y decisiones de Fase 2

Evaluar los recorridos de la aplicación en mantenimiento contra [Tecplayacar Webapp Standards 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. Se abrió la rama `codex/auditoria-integral-estandar-tecplayacar` desde el merge verificado. Alcance autorizado de inspección defensiva, validación local aislada, documentación y publicación de un borrador independiente.

Se añadió la [auditoría](auditoria-estandar-tecplayacar-0.2.0.md), se actualizó el [estado único](../PROJECT_STATUS.md), se enlazó desde [README](../README.md) y se añadió esta entrada. La [ficha](project-profile.md) continúa describiendo la misma base técnica. Sus versiones y recorridos no cambiaron. Se conserva 1.1.0 sin ADR ni CHANGELOG. La recuperación se limita al diferencial documental.

### Controles y resultados

| Comprobación | Alcance y resultado |
| --- | --- |
| Inspección de la base integrada | 17 áreas y 18 recorridos. De 72 criterios, 26 acreditados, 20 brechas, 21 pendientes y 5 no aplicables. Las ocho observaciones originales se revisaron en el informe. |
| Aislamiento y dependencias | Copia temporal sin salida de red. `npm ci --offline --ignore-scripts --no-audit --no-fund` en raíz y Functions terminó con ENOTCACHED. Impedimento local para compilación integral, lint y suites completas. |
| Comprobación parcial | Sintaxis de 51 archivos TypeScript sin diagnósticos. Siete estados y ocho transiciones coincidentes. Se compiló solo la política de lotes con TypeScript web 5.9.3 verificado por integridad. `node --test functions/test/print-batch-policy.test.mjs` aprobó seis casos en Node 24.14.1. El compilador bloqueado de Functions 6.0.3 no estaba disponible sin red. |
| Control documental | Se revisaron el diferencial completo de cuatro Markdown, enlaces y líneas de evidencia contra Git, unicidad de IDs, conservación de la entrada previa y privacidad de las adiciones. Recálculo desde las filas por área y nivel, y de las prioridades, sin discrepancias. `git diff --check` y revisión del índice sin errores. |
| Límites | Sin contacto con servicios operativos, sin emuladores ni pruebas físicas. La revisión no acredita comportamiento desplegado. [Detalle V1 a V6](auditoria-estandar-tecplayacar-0.2.0.md#evidencia). |

### Entrega y continuidad

Local al corte de redacción. Consultar el commit que introduce el informe con `git log -1 --diff-filter=A -- docs/auditoria-estandar-tecplayacar-0.2.0.md`. La publicación, el SHA remoto y la CI posterior se verifican en el [PR de esta rama](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fauditoria-integral-estandar-tecplayacar). Integración del segundo PR fuera del encargo. Despliegue no realizado. Pendiente la [revisión de Sistemas](../PROJECT_STATUS.md#punto-de-reanudación) antes de cualquier decisión sobre Fase 3.

## IMP-2026-12-14-003

**Cierre de Fase 2 y planificación de mantenimiento** · 14 de diciembre de 2026, 15:38, America/Cancun · Codex, proyecto Víctor TI.

### Recibo posterior de IMP-2026-12-14-002

Con autorización expresa tras revisión favorable de Sistemas se pasó el [PR #2](https://github.com/victoryama-wq/credenciales-tup/pull/2) de borrador a listo y se integró mediante merge commit. Se revisaron el único commit, los cuatro archivos Markdown y sus objetos Git, ausencia de conflictos, comentarios o revisiones pendientes y controles visibles. No se identificó automatización de despliegue operativo. La rama de auditoría permanece disponible.

- Primer padre `5af194c826318e71e89994f809a720ca671c1686` y segundo padre autorizado `532c9a591ee90dbc17a7112702c6f614ed03973f`.
- Merge en `main` `40070de115cb13e72d4e80dc2de2277ead8969ec`. Árbol `8ee85079ac6b485c68eaeea37f9ba21358565cb2` igual al del segundo padre. [Recibo de integración](https://github.com/victoryama-wq/credenciales-tup/pull/2#issuecomment-7712920704).
- Sin CI visible. Cero ejecuciones de Actions, checks y estados publicados. El agregado pending sin estados no acredita aprobación. Sin bypass, auto-merge, cambios funcionales ni despliegue.

### Encargo y resultado de Fase 3

Planificar la conservación de Credenciales TUP bajo [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. Se creó `codex/plan-maestro-mantenimiento-tecplayacar` desde el merge verificado. El alcance autoriza documentación, publicación de rama y PR en borrador. Los paquetes quedan sin ejecutar.

- Se añadió el [plan maestro](plan-mantenimiento-tecplayacar.md) con dependencias, decisiones, pruebas, recuperación, autorizaciones y metas internas. M0 precede a M1 para aclarar qué está publicado y qué se puede recuperar. M11 puede avanzar tras M1 antes de una liberación.
- Se añadió la [matriz](matriz-seguimiento-mantenimiento.md) con un responsable por criterio y vínculos a las líneas de la [auditoría histórica](auditoria-estandar-tecplayacar-0.2.0.md). Se conservaron los 26 cumplimientos, 20 brechas, 21 pendientes y cinco no aplicables. Las excepciones no suman cumplimiento.
- Se enlazaron ambos documentos en [README](../README.md), se actualizó el [estado único](../PROJECT_STATUS.md) y se añadió esta entrada. Sin cambios a la ficha, la versión ni la auditoría. No se introdujo una decisión arquitectónica implementada ni una liberación de producto.

### Verificación, límites y entrega

| Control | Resultado documental |
| --- | --- |
| Cobertura | Comparación por ID, texto, nivel, estado y prioridad contra las 72 filas originales. Sin omisiones ni duplicados. Cinco brechas P1 y siete comprobaciones P1 diferenciadas. |
| Paquetes e indicadores | Asignaciones y totales conciliados por paquete, nivel y prioridad. Dependencias de los 13 paquetes sin ciclos. Recálculo independiente de porcentajes y umbral de 61 acreditados sobre 67 aplicables. |
| Integridad | Revisión del diferencial de cinco Markdown, enlaces, anclas y referencias a Git. Auditoría histórica y entradas anteriores intactas. Sin datos sensibles detectados en adiciones. `git diff --check` y comprobación del índice sin incidencias. |
| Límites | Sin nuevas pruebas de aplicación, instalaciones, cambios operativos ni acceso a producción. Las medidas de M0 a M12 son propuestas. Una rectificación documental debe conservar la historia y citar el ID afectado. |

Al corte de redacción la entrega estaba local. Localizar el commit con `git log -1 --diff-filter=A -- docs/plan-mantenimiento-tecplayacar.md`. Cotejar push, SHA y comprobaciones posteriores en el [PR del plan](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fplan-maestro-mantenimiento-tecplayacar). Sin integración del plan ni despliegue. [Próximo paso](../PROJECT_STATUS.md#punto-de-reanudación) de revisión por Sistemas.

## IMP-2026-12-14-004

**Cierre de Fase 3 y recuperación de evidencia M0.1** · 14 de diciembre de 2026, 16:04, America/Cancun · Codex, proyecto Víctor TI.

### Recibo posterior de IMP-2026-12-14-003

Tras revisión independiente favorable y autorización del SHA exacto, se convirtió el [PR #3](https://github.com/victoryama-wq/credenciales-tup/pull/3) en listo. Se integró mediante merge commit sin bypass ni auto-merge. Se comprobaron cinco Markdown, auditoría intacta, ausencia de conflictos y de comentarios o revisiones pendientes. Sin disparadores de despliegue identificados en GitHub. Se conserva la rama original.

- Primer padre `40070de115cb13e72d4e80dc2de2277ead8969ec` y segundo padre autorizado `71bad2e20a5078af459dd8ecb9c44c641a146f55`.
- [Merge en main](https://github.com/victoryama-wq/credenciales-tup/commit/dedca28e7488f7227d6884bc598aad2f10614296) `dedca28e7488f7227d6884bc598aad2f10614296`. Árbol `69ce3c57ee9ee2609a58adb84f46f59dcb00d727` idéntico al autorizado. [Recibo](https://github.com/victoryama-wq/credenciales-tup/pull/3#issuecomment-7713664012).
- Sin CI visible. Cero ejecuciones, checks y estados publicados para el merge. El agregado pending con cero estados no acredita aprobación. Sin despliegue.

### Fase 4 · M0.1

Desde el merge comprobado en local y remoto se abrió `codex/m0-evidencia-version-operativa`. Objetivo de reconstruir versiones y antecedentes disponibles según [M0](plan-mantenimiento-tecplayacar.md#m0) y [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). La subdivisión de M0 organiza la obtención de evidencia sin cambiar criterios ni paquetes.

- Nuevo [inventario](evidencia-operativa-m0.md) con fuentes por servicio, 15 funciones declaradas, cronología, límites de recuperación y guía para la conciliación posterior. La etiqueta 1.1.0 y la revisión de septiembre no acreditan la versión desplegada.
- Solo seguimiento de A08.03 y A14.03 en la [matriz](matriz-seguimiento-mantenimiento.md#m0). Se conserva la brecha P2 y el pendiente P1. [README](../README.md) incorpora navegación. [PROJECT_STATUS](../PROJECT_STATUS.md) concentra el estado vigente. Esta entrada completa los cinco Markdown. Sin corrección necesaria de la ficha ni incremento de versión.
- Comprobaciones documentales de SHA, fechas, etiquetas, archivos, huellas, definiciones de funciones y evidencia histórica. Revisión de enlaces, tablas, adiciones sensibles, diferencial completo, `git diff --check` y variante preparada. Sin incidencias al cierre. Auditoría y plan intactos. Se conservaron 72 criterios, 67 aplicables, 26 acreditados, 20 brechas, 21 pendientes y cinco no aplicables.
- Fuente de compatibilidad para las propuestas de consola de comandos en la [guía](evidencia-operativa-m0.md#compatibilidad-de-la-cli). Sin ejecutar Firebase CLI ni Google Cloud CLI, acceder a servicios o datos reales, comprobar copias, restaurar, compilar o probar la aplicación. Los informes históricos no sustituyen los recibos operativos. La recuperación de este cambio se limita al diferencial Markdown.

Al corte de redacción el trabajo era local. Identificar el commit de alta de `docs/evidencia-operativa-m0.md` y contrastar el SHA remoto y los controles posteriores en el [PR de M0.1](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fm0-evidencia-version-operativa). Conservar el borrador para revisión de Sistemas. Sin integración de M0.1 ni despliegue. M0.2, M0.3 y M1 quedan sujetos a instrucciones posteriores.

## IMP-2026-12-14-005

**Cierre de M0.1 y validación aislada M1.1** · 14 de diciembre de 2026, 16:19, America/Cancun · Codex, proyecto Víctor TI.

### Recibo posterior de IMP-2026-12-14-004

Tras revisión independiente favorable y autorización expresa, se marcó el [PR #4](https://github.com/victoryama-wq/credenciales-tup/pull/4) como listo y se integró mediante merge commit. Sin conflictos, observaciones pendientes, bypass ni auto-merge. La rama original se conserva. Se verificaron los cinco Markdown, las huellas del inventario, las 15 funciones y los 72 criterios. Auditoría y plan intactos.

- Primer padre `dedca28e7488f7227d6884bc598aad2f10614296` y segundo padre autorizado `1f5ba99bee8b136539f3c4315d610af8bd316ddd`.
- [Merge de main](https://github.com/victoryama-wq/credenciales-tup/commit/53d326270d9d3cc24c264e403151d17df05a4ade) `53d326270d9d3cc24c264e403151d17df05a4ade`. Árbol `395112422363b956d6f0e38d0856262398927135` idéntico al autorizado. [Recibo](https://github.com/victoryama-wq/credenciales-tup/pull/4#issuecomment-7714078140).
- Sin automatización de despliegue identificada en GitHub. Sin CI visible, ejecuciones, checks ni estados publicados para el merge. El agregado pending vacío no acredita aprobación. Cierra únicamente M0.1. M0.2 corresponde a Sistemas y M0.3 queda pendiente.

### M1.1 · Entorno reproducible y validación base

La rama `codex/m1-1-entorno-reproducible-validacion-base` parte del merge anterior comprobado en local y remoto. El encargo permite reproducir controles existentes sin cambios de producto, en el marco de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). Se consultó Indicadores Academia en lectura.

- Se creó [validacion-base-m1.md](validacion-base-m1.md), se enlazó desde [README](../README.md) y se actualizaron el [estado](../PROJECT_STATUS.md), la [matriz](matriz-seguimiento-mantenimiento.md) y esta bitácora. Sin cambios a ficha, versión, fuentes, pruebas, manifiestos, bloqueos, configuración, workflows o protecciones.
- Dos extracciones del SHA con Node 24.14.1 y npm 11.11.0. Abastecimiento oficial sin scripts, instalaciones completas sin salida de red y repetición estricta. El primer intento de Vitest se bloqueó antes de ejecutar casos por resolución local. La compilación Angular sin red falló por Arvo. Tras habilitar localhost en el entorno temporal y resolver la hoja pública por separado durante la compilación se reprodujeron [los resultados](validacion-base-m1.md#resultados) en ambas copias.
- 59/59 web y 35/35 backend, sin omisiones. Builds idénticos entre copias. Paquete inicial de 767,52 kB, aviso a 750 kB. Lint con salida cero y advertencia de soporte en terminal. Sin cambios de clasificación. A01.04 sigue P2 por el analizador de Functions, A14.02 pendiente P1 y A15.01 brecha P2. Conservación de A14.01 y A15.02. Sin nuevas excepciones ni cierre de M1.
- La comprobación local no incluyó servicios operativos, consultas de M0.2, emuladores, E2E, pruebas físicas o despliegues. Sin Java detectado. M1.2 queda como [propuesta](validacion-base-m1.md#propuesta-de-ci). Pendientes de revisión el acceso controlado a la fuente web y la compatibilidad del parser.
- Controles de entrega sobre el diferencial completo, cinco Markdown, enlaces, indicadores, privacidad, integridad de manifiestos y bloqueos, plan y auditoría, `git diff --check` y variante preparada. Sin incidencias documentales. La recuperación se limita al diferencial Markdown y a descartar las copias temporales. No se incluyen artefactos generados.

Al corte de redacción la documentación era local. Identificar el commit de alta de `docs/validacion-base-m1.md` y contrastar publicación, SHA y controles posteriores en el [PR de M1.1](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fm1-1-entorno-reproducible-validacion-base). Mantener el borrador para revisión de Sistemas. Sin integración de M1.1 ni despliegue.

## IMP-2026-12-15-001

**Cierre documental de M1.1 y consolidación de M0.2 y M0.3** · 15 de diciembre de 2026, 10:15, America/Cancun · Codex, proyecto Víctor TI.

### Recibo posterior de IMP-2026-12-14-005

Tras revisión favorable de Sistemas se convirtió en listo el [PR #5](https://github.com/victoryama-wq/credenciales-tup/pull/5). Se integró el SHA autorizado mediante merge commit sin bypass ni auto-merge. Sin conflictos, comentarios o revisiones pendientes, ni automatizaciones de despliegue identificadas en GitHub. Se conservó la rama. Cinco Markdown y 72 criterios verificados. Sin cambios a aplicación, configuración o dependencias.

- Primer padre `53d326270d9d3cc24c264e403151d17df05a4ade` y segundo padre autorizado `bd95dbc17ea4488cdf34ee61241f858cd8d28ec0`.
- [Merge en main](https://github.com/victoryama-wq/credenciales-tup/commit/0c1b96e27d47ac880733198738229f938d2eda62) `0c1b96e27d47ac880733198738229f938d2eda62`. Árbol `53534e04e51fe915321d36c6b0591409883563ac` idéntico al autorizado. [Recibo](https://github.com/victoryama-wq/credenciales-tup/pull/5#issuecomment-7739447158).
- Sin CI visible. Cero ejecuciones, checks y estados publicados. El agregado pending sin estados no acredita aprobación. Los 94 casos corresponden a la validación local documentada. No se repitieron las suites para integrar documentación. M1 sigue abierto.

### Consolidación para revisión de Sistemas

Desde el merge verificado en local y remoto se abrió `codex/consolidacion-m0-2-m0-3`. Se documentan evidencias y decisiones con [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). El alcance reúne en un solo PR la infraestructura y el diseño de correo.

- [M0](evidencia-operativa-m0.md#conciliación-operativa) incorpora el contraste con los extractos y resúmenes aportados por Sistemas, los ocho riesgos operativos y escenarios de coste. Se conserva el inventario histórico. La [ficha](project-profile.md) identifica custodio y bases. La [matriz](matriz-seguimiento-mantenimiento.md) conserva resultados y prioridades de los 72 criterios. Se propone acreditar A08.03 al revisar la evidencia. A14.03 sigue pendiente.
- El [plan](plan-mantenimiento-tecplayacar.md) recoge las dependencias y subdivisiones propuestas. El [ADR 0001](adr/0001-correo-workspace.md) registra una decisión duradera, sus alternativas, transición y recuperación. Referencia de Reservas en `8d7d7d2f90cda4c174bb14556e01990650844a1d`, solo lectura. Ninguna incorporación de software de terceros. [README](../README.md), [estado](../PROJECT_STATUS.md) y esta entrada completan la entrega.
- Se cotejaron los nombres y metadatos de 15 funciones, las cuatro definiciones de índice y los textos normalizados de reglas aportados. No equivalen a comprobación criptográfica de producción. Se revisaron enlaces, referencias Git, fórmulas, indicadores, contenido sensible, diferencial completo, `git diff --check` y variante preparada. Auditoría inalterada y controles documentales sin incidencias al cierre.
- Sin repetir validaciones funcionales, acceder a Firebase, Google Cloud o Workspace operativos, consultar mensajes, instalar o retirar extensiones, activar servicios ni desplegar. La recuperación de esta entrega se limita al diferencial Markdown. Las condiciones del ADR se aplicarán a una intervención posterior autorizada.

Al redactar, los cambios eran locales. Identificar el commit que incorpora el ADR y contrastar SHA, push y controles en el [PR de consolidación](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fconsolidacion-m0-2-m0-3). Pendiente la revisión de Sistemas. Sin integración de esta entrega, inicio de M1.2 ni migración.

## IMP-2026-12-15-002

**Ajustes de Sistemas a M0.2 y M0.3** · 15 de diciembre de 2026, corte de evidencia a las 13:04, America/Cancun · Codex, proyecto Víctor TI.

Continuación de [IMP-2026-12-15-001](#imp-2026-12-15-001) en el [PR #6](https://github.com/victoryama-wq/credenciales-tup/pull/6), rama `codex/consolidacion-m0-2-m0-3`. Base `0c1b96e27d47ac880733198738229f938d2eda62` y [revisión anterior](https://github.com/victoryama-wq/credenciales-tup/commit/3221b08f6170b47eb009a6635a433ce606af6a30) `3221b08f6170b47eb009a6635a433ce606af6a30` comprobadas en Git y GitHub. Borrador sin comentarios, revisiones ni CI visibles al inicio. Referencia [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0).

**Aceptación institucional.** En el encargo «Revisión de Sistemas del PR #6», apartado 2, la Coordinación de Sistemas confirmó su responsabilidad sobre los servicios documentados y aceptó A08.03 para inventario de infraestructura, ediciones aplicables, destinos y responsabilidad operativa. Es una instrucción del responsable en esta sesión. No se atribuye una aprobación formal de GitHub. Cotejadas la norma, la fila original, la ficha y la constancia, [Seguimiento](matriz-seguimiento-mantenimiento.md#m0) pasa solo A08.03 de B a C con prioridad P2 conservada. Sin cambio de producto ni despliegue necesario. Se excluyen protección efectiva, pruebas de autorización, restauración, identidad desplegada, facturación y conformidad funcional completa. A14.03 sigue P · P1.

- La [evidencia de M0](evidencia-operativa-m0.md#decisiones-y-seguimiento-de-m03) identifica faltantes por servicio, escenarios A–F, supuestos y cuota de Firestore pendiente de conciliación. H01 a H08 siguen abiertos.
- El [ADR 0001](adr/0001-correo-workspace.md) recoge la evaluación de `tecplayacar-mail-core`, alternativa independiente y objetivo interno anterior al 15-03-2027. El [plan](plan-mantenimiento-tecplayacar.md#indicadores-reproducibles) y el [estado](../PROJECT_STATUS.md) distinguen cortes, M0.4 propuesto, M1.1 integrado, M1.2 recomendado y M7.1 anticipable. Esta entrada completa los seis Markdown ajustados.
- Controles documentales del diferencial adicional y acumulado, enlaces, referencias, tablas, información sensible y `git diff --check` local y preparado. Auditoría intacta. Se recalcularon 72 IDs, 67 aplicables, 27 C, 19 B, 21 P y 5 N, con 24 C de 58 obligatorios aplicables. Se verificaron tarifas, cálculos y disposiciones de Extensions con las fuentes enlazadas. Sin incidencias documentales al cierre.
- Sin pruebas funcionales por el alcance documental, acceso operativo, verificación de factura, cambios de servicios, biblioteca ni migración. Para corregir, conservar esta entrada y rectificar por ID o revertir únicamente el diferencial adicional mediante revisión. El PR registra el nuevo commit, push y controles posteriores al corte. Queda en borrador para Sistemas, sin integración ni inicio de M1.2.

## IMP-2026-12-15-003

**Revisión final de M0.2 y M0.3** · 15 de diciembre de 2026, corte de las 16:03, America/Cancun · Codex, proyecto Víctor TI.

Continuación de [IMP-2026-12-15-002](#imp-2026-12-15-002) en el [PR #6](https://github.com/victoryama-wq/credenciales-tup/pull/6), rama `codex/consolidacion-m0-2-m0-3`. Base `0c1b96e27d47ac880733198738229f938d2eda62` y [SHA revisado](https://github.com/victoryama-wq/credenciales-tup/commit/46dadf667702acca09d89af1cfc916eecddaad53) `46dadf667702acca09d89af1cfc916eecddaad53` cotejados con GitHub. Se mantiene [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0).

En el encargo de revisión final, Sistemas confirmó el alcance documental de A08.03, A14.03 pendiente P1, los indicadores vigentes, los escenarios económicos preliminares, la evaluación de la biblioteca y el objetivo de transición antes del 15-03-2027. Esta confirmación no autoriza integración, gastos ni ejecución operativa.

- Se complementó el [ADR 0001](adr/0001-correo-workspace.md#biblioteca-institucional-en-evaluación) con la candidatura de Credenciales a piloto, contrato entre aplicaciones, separación de identidades y contexto futuro del Ecosistema Digital Tecplayacar. Se conserva la alternativa local para M7.1. Solo se ajustaron el ADR, el [estado vigente](../PROJECT_STATUS.md) y esta bitácora.
- Se contrastaron los nueve documentos de continuidad y arquitectura, el diferencial y los enlaces, las referencias, el contenido sensible y `git diff --check` local y preparado. Auditoría, matriz y plan sin cambios respecto de la revisión anterior. Se mantienen 72 criterios, 27 C, 19 B, 21 P y 5 N. Sin acreditaciones nuevas.
- Sin ejecución de pruebas funcionales por tratarse de documentación. Sin CI observada al inicio. No se implementaron M1.2, la biblioteca ni el portal. No hubo acceso operativo, envíos o despliegue. Para rectificar, citar este ID y revisar solo el ajuste documental. Consultar el PR para el commit adicional, push y controles posteriores. Pendientes la revisión del complemento y autorizaciones separadas de integración e inicio de M1.2.

## IMP-2026-12-16-001

**M0.5 · Adopción documental progresiva** · 16-12-2026, 12:09 America/Cancun · Codex, Víctor TI · Autorización de la Coordinación de Sistemas. Continúa [IMP-2026-12-15-003](#imp-2026-12-15-003).

**Integridad y cierre anterior.** Antes de escribir se verificaron estado limpio, objetos y referencias (`git fsck --full --no-dangling`, `git refs verify --strict` y contraste remoto). Cero objetos vacíos, 400 GiB disponibles, 4 % de inodos utilizados. Sin errores activos de E/S observados en el volumen de trabajo en los registros accesibles. El diario conserva incidentes del 07-12 en otro dispositivo. Lectura directa de `dmesg` restringida. Sin elevación, reparación ni diagnóstico físico concluyente.

El [PR #6](https://github.com/victoryama-wq/credenciales-tup/pull/6#issuecomment-7778954501) se integró bajo 0.2.0. Padres `0c1b96e27d47ac880733198738229f938d2eda62` y `3779a41d1607dcdf0ac227c5a287bd0e340cb541`, árbol idéntico `a16ca0beb1cb38fcacbfccfd5bfa84b1be08c67e`. Se conservaron rama y auditoría. Tres commits y ocho Markdown. `main` sincronizada por avance directo a [14ece8b70aa44ad09749b563213e3689518ea35c](https://github.com/victoryama-wq/credenciales-tup/commit/14ece8b70aa44ad09749b563213e3689518ea35c). GitHub no mostró checks, ejecuciones ni despliegues asociados. M0 permanece abierto por A14.03 y H01–H08.

**Base de M0.5.** Sin asignación anterior del identificador en documentos, PR o incidencias observadas. Rama [`codex/m0-5-adopcion-estandar-0-3-0`](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fm0-5-adopcion-estandar-0-3-0) creada desde ese merge. Versiones de solo lectura [0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0) y [0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac). Se cotejaron commits y reconstruyeron los árboles de los archivos descargados con sus modos y hashes Git. Resultados `a7be2155a616928fc870bf5877cafbf029d29d19` (47 archivos) y `df3bf5c3a5c44c7298977a420b5f38d6f4190bea` (60), [32 rutas diferentes](https://github.com/victoryama-wq/tecplayacar-webapp-standards/compare/aa81fbd97a833379107087ca81151764bc3c1cf0...09899b0dbc43a5dd50133fd1cba11a28d8847bac).

**Lectura y decisión.** [README](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/README.md), [CHANGELOG](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/CHANGELOG.md), [instrucciones](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/AGENTS.md), [rector](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/estandar-rector.md), [adopción progresiva](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/adopcion-progresiva.md), [ruta de mantenimiento](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/adopcion-por-etapa.md), [uso con Codex](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/uso-con-codex.md), [plantilla de instrucciones](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/templates/agents-project.md) y [ficha](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/templates/project-profile.md). Las guías por etapa aclaran el proceso. Se mantienen la [continuidad](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/standards/project-continuity.md), la sustancia de la [política de licencias](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/LICENSE_POLICY.md), controles de datos, seguridad, pruebas y rendimiento. [ADR-001 del estándar](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/docs/decisiones/ADR-001-iconografia.md), catálogo y listas de módulo y vista guían las nuevas obligaciones y opciones. Separamos la recomendación de Lucide, medidas orientativas y posibles excepciones de las condiciones exigibles. Se conserva [ADR 0001 del proyecto](adr/0001-correo-workspace.md), plazos de correo y separación del portal institucional.

**Archivos y resultados.** [AGENTS](../AGENTS.md), [README](../README.md), [estado](../PROJECT_STATUS.md), [ficha](project-profile.md#identidad-y-cobertura-visual), [matriz](matriz-seguimiento-mantenimiento.md#diferencial-030), [plan](plan-mantenimiento-tecplayacar.md#indicadores-reproducibles) y esta bitácora. Se reutiliza la matriz para mantener un único seguimiento. De los 72 IDs, 70 conservan resultado y A05.02 y A05.04 requieren interacción adicional. A18 incorpora dos brechas documentales y seis pendientes. 25 C de 75 aplicables (33,3 %). Versión de aplicación sin cambios. Se planificaron [M1.2](plan-mantenimiento-tecplayacar.md#propuesta-para-m12) y [M1.7](plan-mantenimiento-tecplayacar.md#m17) sin iniciarlas.

**Controles locales de M0.5.** Revisión de los siete Markdown y su diferencial, rutas, anclas, referencias fijadas, ausencia de información sensible añadida y coherencia entre plan, instrucciones, estado y ficha. Se cotejaron las 72 filas de origen contra la auditoría en `532c9a5`, su texto contra la base integrada y los resultados de los tres cortes. Recuento por ID, nivel, prioridad y paquete, verificación de los porcentajes y controles de espacios con `git diff --check` y `git diff --cached --check`. Sin incidencias documentales al cierre. El control de enlaces externos se limita a las referencias de trabajo, sin recorrer destinos operativos.

**Validación y límites.** Revisar el recibo del PR de M0.5 para commit, publicación y controles remotos. Sin suites funcionales por alcance Markdown, sin ejecutar vistas ni medir tiempos, sin instalaciones, escrituras en servicios, activaciones ni despliegues. Quedan revisión de Sistemas, acreditación visual, procedencia de trazados y decisión de familia. Para rectificar, citar este ID. Si se revoca la adopción, revisar reversión coordinada solo del diferencial de M0.5 sobre el merge del PR #6, conservando el historial y documentando la referencia que se restablece.

## IMP-2026-12-16-002

**Integración de M0.5 y CI sin despliegues** · 16-12-2026, 12:55 America/Cancun · Codex, proyecto Víctor TI · [Tecplayacar 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac).

Sistemas aceptó la [adopción documental](#imp-2026-12-16-001), los ocho A18, A05.02 y A05.04 de C a P, A08.03 C limitado al inventario y A14.03 P1 pendiente. Se preservan auditoría y corte de 80 criterios, 75 aplicables, 25 C, 21 B, 29 P, 5 N, 33,3 % acreditado y 34,8 % obligatorio. Se aceptan la planificación de M1.7, la galería HTML local futura y la revisión conjunta de capturas por módulo antes de autorizar modificaciones visuales. Lucide es alternativa preferente para evaluar. Familia y licencias de SVG pendientes.

[Recibo PR #7](https://github.com/victoryama-wq/credenciales-tup/pull/7#issuecomment-7780332071). Base `14ece8b70aa44ad09749b563213e3689518ea35c` y SHA autorizado `9fbc622a81d6352ddabc357ede8500513b612e4b` integrados con árbol idéntico `a5852b05c1d4b8310ed6dc2215af1dfdae8e527b` y rama conservada. Integridad Git, referencias y cero objetos vacíos comprobados. Sin CI o despliegues observados en ese merge.

M1.2 desde [main sincronizada](https://github.com/victoryama-wq/credenciales-tup/commit/14f82eb66f4df973ea88d223a6801e4e2ce6d0b5) en `codex/m1-2-integracion-continua-sin-despliegues`. [Workflow](../.github/workflows/ci.yml), [scripts y pruebas](../scripts/ci), [guía](validacion-ci.md), README, estado, plan, matriz y bitácora. A15.03 se reabre como aplicable. En local se validaron 59 pruebas Angular y 35 de Functions, instalación, dependencias, builds y lint en copias temporales. Persisten avisos de presupuesto y parser. Validación de fallo y recuperación en PR pendiente en este corte. Sin integración de M1.2, protección, acceso operativo ni despliegue. Recuperación mediante reversión revisada del diferencial de CI. Mantener M0.4, M1.3 a M1.7 y M7.1 pendientes.

## IMP-2026-12-16-003

**Comprobación de M1.2 en PR** · 16-12-2026, 13:03 America/Cancun · Codex, proyecto Víctor TI. Continuación de [IMP-2026-12-16-002](#imp-2026-12-16-002) sobre `14f82eb66f4df973ea88d223a6801e4e2ce6d0b5`, rama `codex/m1-2-integracion-continua-sin-despliegues` del [PR #8](https://github.com/victoryama-wq/credenciales-tup/pull/8).

- [Ejecuciones y recuperación](validacion-ci.md#evidencia-de-ejecuciones). La primera detectó el ancla ficticia y un bloqueo de infraestructura en la preparación de loopback. Se sustituyó Bubblewrap en CI por contenedores sin red para las pruebas, manteniendo Bubblewrap local. La segunda aisló el fallo documental con ambas suites aprobadas. Tras retirar el ancla, la tercera recuperó el resultado global y las dos cachés. El código de producto y los bloqueos permanecieron idénticos.
- [Seguimiento](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05) de seis criterios. A15.01 y A15.03 acreditados por su alcance de validación en PR. A15.02 y A14.01 conservados. A01.04 y A14.02 pendientes. 27 C de 76 aplicables, 25 C de 67 obligatorios. Sin alteraciones de A18, la auditoría ni los tres cortes anteriores.
- Además del workflow, scripts y guía, se ajustaron AGENTS, ficha, README, plan, estado, matriz y bitácora. Las pruebas locales del validador se ampliaron de nueve a once para comprobar anclas en ejemplos, referencia normativa y continuidad. La guía distingue bloqueos, éxitos, tiempos y limitaciones de red. Consultar el PR para la revisión final, su SHA probado y controles posteriores.
- Esperar dictamen. Sin cambios de protecciones ni autorizaciones de M1.3 o posteriores. Tras una integración autorizada comprobar el nuevo SHA de main, sus tres trabajos y ausencia de despliegues. Si falla, preservar evidencias y proponer corrección o reversión revisada de CI, sin omitir controles.

## IMP-2026-12-16-004

**Integración M1.2 y aislamiento M1.3** · 16-12-2026, 15:41 America/Cancun · Codex, Víctor TI · Dictamen y autorización de la Coordinación de Sistemas.

- [Integración #8](validacion-ci.md#integración-de-m12). Base `14f82eb66f4df973ea88d223a6801e4e2ce6d0b5` y candidata `2bb21d2e49d71aa60d5cd3388a2030f1fc61af1f`. Dos padres y árbol `bc87228087b9cd93182f96d5425c85813f28961a` comprobados. Rama conservada. Incidencia de abastecimiento en main investigada y comunicada antes de cambiar M1.3.
- [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9) en `codex/m1-3-aislamiento-firebase-emulator-suite` desde `867ec93e39d5b2d04e37838c05a6244aecf15d2b`. Selección de destinos en el entorno de desarrollo y la inicialización de Functions. Scripts de laboratorio, descarga anónima por digest y cuarto trabajo de CI. Sin cambios de reglas, índices, dependencias, contratos, vistas o configuración productiva.
- [Guía y evidencia](validacion-emuladores.md#evidencia). En Ubuntu local el daemon Docker denegó acceso. Se validó Compose y se ejecutó con Bubblewrap. Durante el primer descubrimiento faltó una variable secundaria y el control preventivo abortó la inicialización. Se mantuvo obligatorio `GCLOUD_PROJECT` y se contrasta el alias cuando existe. El [primer ensayo en Actions](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49899156466) validó `70d41dd66bbc00f09744b57c477f07179bdae31c` en `3b5615e0d80045b1eb00487ae8def72c69056200`, árbol coincidente. Documentación 7 s, Angular 52 s, Functions 43 s y laboratorio 78 s. Total 180 s de ejecutor. Después se reforzó la comprobación del Hub detenido y el modo servidor en `f1183e5`. Los resultados de la candidata final se registran en el PR.
- Se actualizan instrucciones, README, estado, ficha, plan, guías de operación y CI, [matriz](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05) y esta bitácora. Solo A14.02 cambia a C en laboratorio. M1.2 conservaba 80 criterios, 76 aplicables, 27 C, 20 B, 29 P y 4 N, 35,5 % global y 25/67 obligatorio. La nueva evidencia no modifica A18 ni la auditoría.
- Recuperación mediante descarte de la copia temporal y, si procede, reversión revisada de los cambios técnicos. No se accedió a datos productivos ni se desplegó. Pendiente dictamen sobre M1.3. Sin iniciar M1.4 ni fases posteriores.

## IMP-2026-12-16-005

**Revisión complementaria de M1.3** · 16-12-2026, 16:19 America/Cancun · Codex para Víctor TI por encargo de Sistemas. Continúa [IMP-2026-12-16-004](#imp-2026-12-16-004) en el [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9), rama `codex/m1-3-aislamiento-firebase-emulator-suite`, desde la revisión `2dbf08f87391eb0277edc8737b8a97404d668442` sobre `867ec93e39d5b2d04e37838c05a6244aecf15d2b`.

- **Observación confirmada.** Con proyecto incorrecto y JSON inválido, el ensayo anterior llamaba a `demoOptions` y no alcanzaba `adminOptions`. Al simular el Hub detenido se reponían incluso variables del lanzador. Esta limitación afectaba a la evidencia de rechazo directo. No se observó acceso operativo.
- **Cambios.** [Pruebas de Functions](../functions/test/firebase-target.test.mjs), [arranque interior](../scripts/lab/inside.sh), [comprobación de destinos](../scripts/lab/test.mjs) y [doble Docker](../scripts/lab/test-image.sh). Se exige la selección demo independientemente de las señales recibidas. Sin cambios de código productivo, configuración de despliegue, reglas, permisos, dependencias ni workflow.
- **Evidencia local.** En Bubblewrap pasaron las 61 pruebas de Functions, incluidas 26 nuevas, las 59 de Angular y dos ciclos del laboratorio en 87,7 s. En una comparación temporal sin red se ejecutó con los mismos dobles el punto de entrada de main transpilado y el compilado de la rama. Con entorno vacío y con proyecto ordinario sintético coincidieron inicialización, opciones, región y accesores predeterminados. Sin cargar el SDK real en esa comparación. Se cotejó el digest y se simularon los tres resultados de descarga.
- **Continuidad.** Se actualizan [guía](validacion-emuladores.md#revisión-del-selector-y-del-arranque), [matriz](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05), estado y bitácora. A14.02 conserva C en el laboratorio. Comprobar la evidencia documental, la equivalencia Angular y los cuatro trabajos definitivos en el PR. La incidencia de main sigue abierta. Ante fallo, detener y descartar solo el laboratorio. Esperar dictamen sin integrar ni iniciar M1.4.

## IMP-2026-12-16-006

**Compatibilidad de M1.3 con Docker Rootless** · 16-12-2026, 16:36 America/Cancun · Codex para Víctor TI. [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9) en `codex/m1-3-aislamiento-firebase-emulator-suite`. Base `867ec93e39d5b2d04e37838c05a6244aecf15d2b` y revisión aceptada `f36e7e2650c661d2ffde7d2e6d6927c17d9dece0`. Sistemas confirma el alcance de [IMP-2026-12-16-005](#imp-2026-12-16-005) y A14.02 para el laboratorio.

- **Diagnóstico.** Se reprodujeron los dos problemas comunicados por Sistemas. En Rootless el usuario numérico del anfitrión no podía escribir dentro del montaje. Sustituir la configuración del cliente perdía el contexto activo. [Evidencia y reproducción](validacion-emuladores.md#docker-y-disponibilidad).
- **Cambios.** [Selección compartida](../scripts/ci/docker.sh) de socket, motor e identidad para [imagen](../scripts/ci/image.sh), [CI Node](../scripts/ci/node.sh) y [laboratorio](../scripts/lab/run.sh). Se reutiliza la variable de usuario de Compose. [Simulación](../scripts/lab/test-image.sh), guías de CI y laboratorio, estado y bitácora. Sin modificar el workflow, el sistema operativo ni la aplicación.
- **Pruebas.** Descarga anónima por digest y comprobación real de escritura, propietario y limpieza. Pasaron en Rootless Angular (59), Functions (61), builds y lint. Docker Compose y Bubblewrap completaron los dos ciclos de datos ficticios con 14 escenarios de Docker simulados. Una comprobación externa al lanzador encontró la caché de compilación de Node en el directorio padre. Se reprodujo con `npm -v` y se repitió el ensayo desactivando esa caché solo para la comprobación de limpieza.
- **Continuidad.** Conservar las cifras y decisiones vigentes. La validación del PR por SHA se registra en GitHub. No cerrar la incidencia de main antes de una ejecución posterior a la integración autorizada. Ante fallo de selección o escritura, abortar y descartar únicamente el temporal propio. Esperar dictamen de Sistemas. Sin iniciar M1.4.

## IMP-2026-12-16-007

**Cierre de M1.3 y preparación de M1.4** · 16-12-2026, 17:01 America/Cancun · Codex para Víctor TI. Rama `codex/m1-4-matriz-autorizacion` desde `f535dbc465d3db0a7f45e4fbcf993b5654c40873`, tras [integración autorizada del PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9#issuecomment-7787054844) y [push aprobado en main](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643).

- **Integración.** Integridad Git, base, HEAD, árbol y cuatro controles del PR verificados. Merge con dos padres y árbol autorizado, sin bypass, rama conservada y avance rápido local. [Recuperación de CI](validacion-ci.md#integración-de-m13) en los cuatro trabajos, incluidos descarga por digest y dos ciclos con limpieza. Sistemas acepta Rootless. M1.3 cerrado y A14.02 limitado al laboratorio.
- **Alcance.** Se incorpora la [matriz de autorización](matriz-autorizacion-m1-4.md) para revisar 44 operaciones de 18 módulos sin duplicar los 80 criterios de seguimiento. Se actualizan README, estado, ficha, plan, matriz de seguimiento, guía de CI y esta bitácora. Se contrastan especificación, diseño, reglas, servicios, funciones y pruebas existentes. Se separan roles, tipo, titularidad y autoridad de cada capa.
- **Control y límites.** Pasaron 11 pruebas de validadores, 572 enlaces locales, recálculo de indicadores y controles de formato. Revisado el diferencial de ocho Markdown. Contrastar los cuatro resultados del PR por SHA en GitHub. Sin nuevas pruebas de autorización, cambios funcionales, consultas productivas ni despliegues. A13.02 sigue en brecha. M0 y M1 abiertos.
- **Continuidad.** Mantener el borrador para [dictamen de Sistemas](matriz-autorizacion-m1-4.md#decisiones-de-sistemas). Resolver identidad ficticia y expectativas antes de autorizar ejecución. Si se descarta la propuesta, conservar el recibo y los cortes históricos. Revisar solo la documentación afectada.
