# Plan maestro de mantenimiento progresivo de Credenciales TUP

**Fase 3 · Plan integrado el 14 de diciembre de 2026 · IMP-2026-12-14-003**

**Ajustes de Fase 4 integrados por el PR #6 · 15 de diciembre de 2026 · [IMP-2026-12-15-001](implementation-log.md#imp-2026-12-15-001)** · [Revisión de Sistemas](implementation-log.md#imp-2026-12-15-002) · [M0.2 y M0.3](evidencia-operativa-m0.md#conciliación-operativa) · [Desglose de M1](#subdivisiones-de-m1) · [M7.1](#m71)

[Secuencia](#secuencia) · [Prioridades](#prioridades) · [Decisiones](#decisiones) · [Seguimiento](#seguimiento) · [Metas](#metas) · [Paquetes](#paquetes) · [M1.7](#m17) · [Matriz de seguimiento](matriz-seguimiento-mantenimiento.md)

## Decisión de entrada

El inventario de M0 permitió validar M1.1 en aislamiento. La versión activa por servicio y la recuperación siguen condicionando cambios operativos. Los 13 paquetes, sus IDs y la línea base histórica se conservan. Las subdivisiones organizan el trabajo sin sumar criterios ni imponer un PR por apartado. Solo se inicia una intervención con autorización para su alcance.

La aplicación se considera concluida y en mantenimiento según su responsable. Se conserva la versión declarada 1.1.0. La base del plan es el [merge de la auditoría](https://github.com/victoryama-wq/credenciales-tup/commit/40070de115cb13e72d4e80dc2de2277ead8969ec) en `40070de115cb13e72d4e80dc2de2277ead8969ec`. La [auditoría de Fase 2](auditoria-estandar-tecplayacar-0.2.0.md) sigue evaluando su propia base funcional y documental. Su texto e indicadores permanecen intactos. Referencia histórica de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`.

**M0.5 · 16-12-2026.** Sistemas autoriza adoptar documentalmente [Tecplayacar 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac), commit `09899b0dbc43a5dd50133fd1cba11a28d8847bac`. Conservar los paquetes y aplicar el [diferencial](matriz-seguimiento-mantenimiento.md#diferencial-030) cuando se mantenga el área afectada. La selección ampliada es de TUP. Las mejoras visuales requieren decisión por módulo. [M1.7](#m17) prepara la evidencia y no ejecuta correcciones.

## Secuencia

M1.2 incorpora [Actions](validacion-ci.md). A15.03 pasa a aplicable en el [seguimiento posterior](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05). La tabla muestra la precedencia y los resultados vigentes de la matriz. El [corte histórico](#indicadores-reproducibles) se conserva por separado. Cada fila identifica los paquetes cuyos productos son necesarios. Una relación en la matriz solo atribuye colaboración. Los números de paquete conservan la propuesta original. La prioridad ordena la atención del paquete y no recalifica sus criterios.

| Paquete | Prioridad | Requiere | IDs | Aplic. | C | B | P | N |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [M0](#m0) · Evidencia y versión operativa | P1 | — | 2 | 2 | 1 | 0 | 1 | 0 |
| [M1](#m1) · Entorno, pruebas, CI y protección de main | P1 | M0 | 10 | 9 | 5 | 3 | 1 | 1 |
| [M2](#m2) · Autorización, sesiones y permisos | P1 | M1 | 7 | 6 | 3 | 1 | 2 | 1 |
| [M3](#m3) · Datos personales, QR, auditoría y exportaciones | P1 | M2 | 5 | 4 | 1 | 1 | 2 | 1 |
| [M4](#m4) · Saeko, históricos y recuperación | P1 | M3 | 3 | 3 | 0 | 2 | 1 | 0 |
| [M5](#m5) · Consultas, índices y rendimiento | P1 | M3 | 10 | 10 | 3 | 3 | 4 | 0 |
| [M6](#m6) · Fotografías, comprobantes y carga | P2 | M3 | 2 | 2 | 1 | 1 | 0 | 0 |
| [M7](#m7) · Impresión, reimpresión, entrega y avisos | P2 | M4, M5, M6 | 8 | 8 | 6 | 0 | 2 | 0 |
| [M8](#m8) · Accesibilidad, navegación y foco | P2 | M1 | 14 | 14 | 3 | 3 | 8 | 0 |
| [M9](#m9) · Diseño institucional y consistencia visual | P2 | M8 | 10 | 9 | 0 | 4 | 5 | 1 |
| [M10](#m10) · Arquitectura y mantenibilidad | P2 | M7, M9 | 3 | 3 | 2 | 1 | 0 | 0 |
| [M11](#m11) · Dependencias, licencias y liberaciones | P2 | M1 | 4 | 4 | 1 | 1 | 2 | 0 |
| [M12](#m12) · Regresión, auditoría final y continuidad | P2 | M10, M11 | 2 | 2 | 2 | 0 | 0 | 0 |
| Total | — | — | 80 | 76 | 28 | 20 | 28 | 4 |

1. **Establecer la referencia.** M0 entrega un inventario de lo comprobable y lo desconocido. Con este inventario, M1 puede preparar validaciones aisladas aunque falte un recibo operativo. Una laguna de versión o recuperación bloquea la intervención en el servicio afectado.
2. **Crear condiciones para cambios seguros.** A partir de las comprobaciones reproducibles de M1, priorizar M2 y después M3. M2 aporta la tabla de permisos y la evidencia de sesión que necesita M3 para delimitar campos y descargas. M11 puede empezar en paralelo para disponer de trazabilidad antes de cualquier liberación. M8 también puede avanzar sobre las rutas actuales.
3. **Proteger datos y operación.** Tras M3, abordar primero M4 y M5. Pueden avanzar por separado si usan el mismo contrato de datos. M6 aplica el alcance de adjuntos aprobado. M7 reúne las tres salidas para comprobar datos académicos, selección de lotes y fotografías en la tarjeta física. No se debe posponer una comprobación de alto impacto para emprender un cambio visual.
4. **Consolidar el mantenimiento.** M8 proporciona los casos de accesibilidad que M9 debe conservar. M10 recibe la referencia funcional de M7 y visual de M9. M12 consolida las evidencias de esas líneas y de M11. Si no se justifica una modificación, registrar la decisión y conservar abierta la desviación que corresponda.

Los paquetes pueden entregar por partes pruebas y decisiones sin liberar código. Una entrega parcial solo habilita la actividad que tenga todos sus insumos. La publicación operativa requiere además recuperar la versión anterior y documentar el procedimiento de liberación de M11. No se exige esperar al cierre global para validar un cambio acotado.

La secuencia anterior corresponde al cierre completo de cada paquete. La preparación anticipada de correo [M7.1](#m71) tiene dependencias propias. No necesita esperar al circuito físico de M7 ni desbloquea por sí sola M10.

## Prioridades

A08.03 se acreditó en el corte anterior. El diferencial incorpora dos B y seis P en P2 y reabre dos verificaciones P3. En M1.2 A15.01 se acredita y A15.03 pasa de N a aplicable y acreditado. Los siguientes totales solo cuentan B y P vigentes. M1.3 acredita A14.02. Quedan once asuntos P1.

| Prioridad | Brechas abiertas | Pendientes de comprobar |
| --- | ---: | ---: |
| P0 | 0 | 0 |
| P1 | 5 | 6 |
| P2 | 13 | 18 |
| P3 | 2 | 4 |
| Total | 20 | 28 |

### Once asuntos P1

| Responsable | Brechas confirmadas | Comprobación antes de modificar |
| --- | --- | --- |
| M0 | — | A14.03 · versión por servicio |
| M1 | A13.02 · pruebas de permisos | — |
| M2 | A09.06 · estructura de escrituras | A09.03 · revocación y A09.04 · sustitución de cuenta |
| M3 | A10.02 · minimización de eventos | A10.01 · campos QR y A10.03 · descargas y exportaciones |
| M4 | A12.03 · recuperación documentada | A11.03 · carga interrumpida y repetición |
| M5 | A08.01 · límites de consultas | — |

A10.02 es una recomendación de prioridad alta por su efecto sobre el volumen de información conservada. Las otras cuatro brechas P1 son obligatorias. La prioridad de una comprobación indica la importancia de resolver la incertidumbre. No acredita un defecto.

## Decisiones

Son alternativas para Sistemas. La recomendación de cada fila está pendiente de aprobación. Las pruebas deben utilizar casos ficticios que reproduzcan tanto el comportamiento actual como el acordado. Las políticas que no constan en el repositorio siguen sin determinarse.

| Decisión | Alternativas e impacto | Recomendación para evaluar y evidencia de decisión |
| --- | --- | --- |
| M3 · QR vigente | Solo vigencia y referencia mínima reduce exposición. Agregar campos de identificación podría facilitar cotejo presencial y ampliaría el alcance público. | Aprobar campo por campo la finalidad y la audiencia. Reservar datos adicionales para una vista autorizada cuando sea necesaria. Comparar contrato y pantalla con QR ya emitidos. |
| M3 · QR no vigente, inactivo o desconocido | Un mensaje común revela menos. Motivos detallados facilitan atención y pueden exponer condición académica. | Evaluar una respuesta pública mínima y derivar el detalle al canal autorizado. Distinguir en pruebas perfil ausente, baja, suspensión, egreso, identificador desconocido y vencimiento si existe una regla aprobada. No introducir caducidad por fecha ni equiparar entrega con vigencia. |
| M3 · Auditoría | Conservar objetos completos simplifica algunas revisiones y duplica datos. Una lista por acción exige diseñar su capacidad de reconstrucción. | Proponer identificador de evento, actor autorizado, instante, entidad, acción, resultado y cambios imprescindibles. Justificar motivos y valores anteriores necesarios. Evitar duplicar documentos, imágenes o enlaces de descarga. Resolver acceso, plazos y tratamiento histórico por separado. |
| M3 y M6 · Fotografías y comprobantes | Plazo uniforme simplifica gestión y puede retener en exceso. Reglas por finalidad y estado requieren distinguir trámite, corrección, entrega y reclamación. | Definir evento de inicio, plazo, suspensión por revisión, acceso, respaldo y disposición final por clase. Mientras falte decisión, preservar los objetos y referencias existentes. No ejecutar depuración por este plan. |
| M2 y M3 · Exportaciones | Permiso general de administración frente a autorización por informe, conjunto y campos. Una separación adicional cambia tareas del personal. | Acordar tabla de rol, alcance, finalidad, columnas y registro del evento. Confirmar que el archivo no amplíe la consulta permitida ni se confunda con un respaldo. |
| M2 · Revocación y acceso propio | Nueva comprobación inmediata para acciones sensibles frente a renovación periódica con ventana residual. Cada alternativa cambia costo y disponibilidad. | Fijar demora admisible y comportamiento en sesiones múltiples. Medir antes de elegir mecanismo. Preservar la administración y el trámite propio vigentes salvo nueva decisión expresa. |
| M4 · Datos académicos | Mantener última carga confirmada con fecha visible o detener operaciones dependientes ante información dudosa. El primer caso arriesga desactualización y el segundo, demoras. | Definir responsable institucional, periodicidad, fuente, campos, antigüedad aceptable y tratamiento del perfil ausente. Preservar la identidad de la solicitud, los folios y el nombre corregido. |
| M4 · Carga parcial e históricos | Reanudar desde avance confirmado puede ser rápido. Restaurar selectivamente puede requerir conciliar ediciones concurrentes. Aceptar un estado vacío como entregado puede inducir error. | Acordar criterio de parada, autorización de recuperación, duplicados y tratamiento de estados vacíos. Preferir conciliación previa y separar filas dudosas hasta resolverlas. Probar antes el comportamiento actual sin alterar históricos. |

## Salvaguardas comunes

- **Antes de intervenir**, identificar revisión, decisiones, alcance, campos y consumidores, servicios afectados, evidencia inicial y punto seguro de recuperación. Exigir para cada P una comprobación independiente del cambio. Si no es posible, mantener P sin aplicar una corrección especulativa.
- **Proteger lo existente.** Mantener enlaces QR y folios históricos, datos académicos y nombres corregidos, adjuntos y solicitudes en curso, lotes mixtos, reimpresiones, entregas, roles autorizados e historial de auditoría. Usar representaciones sintéticas de versiones antiguas. Un nuevo contrato debe poder convivir con los consumidores todavía activos.
- **Preparar una entrega pequeña** con un comportamiento observable, pruebas de regresión del área y evidencia antes y después. Evitar mezclar dependencias, permisos, presentación y cambios de datos en un único PR. Los controles críticos de autorización, integridad y privacidad se verifican también en el límite confiable.
- **Detener la liberación** si cambian identidades, se pierde información, aparecen lecturas indebidas, se duplican acciones o falta recuperación probada. Mantener la última versión segura, aislar el efecto y documentar la diferencia. Recuperar por servicio en orden compatible. Revertir Hosting no modifica Functions, reglas, datos, entregas físicas ni mensajes enviados.
- **Autorizaciones separadas.** Cada paquete presupone autorización específica de inicio. Distinguir lectura operativa de escritura, cambios de código de integración y publicación de despliegue. La aprobación de esta planificación no concede permisos sobre sistemas, ramas ni datos. Una autorización ya concedida conserva su alcance.

## Seguimiento

La [matriz](matriz-seguimiento-mantenimiento.md) conserva la fila de cada criterio. [PROJECT_STATUS.md](../PROJECT_STATUS.md) mantiene la única síntesis vigente y la [bitácora](implementation-log.md) conserva los cortes y decisiones. Actualizar estos puntos en la misma entrega cuando cambie un resultado. No reescribir los archivos de la auditoría para reflejar avances.

| Etapa de intervención | Evidencia mínima para avanzar |
| --- | --- |
| Planificado | ID, condición inicial, alcance y comprobación definida. No autoriza ejecución. |
| En desarrollo | Encargo autorizado, rama y base, trabajo concreto en curso y límites. |
| Implementado | Diferencial revisable con archivos afectados e identificador de commit si ya existe. |
| Validado | Comando o procedimiento, entorno, SHA o artefacto, resultado y límites, con omisiones expresas. |
| Integrado | PR y SHA realmente incorporado a la rama objetivo, con las comprobaciones aplicables. |
| Desplegado | Si corresponde, servicio, entorno, versión activa y comprobación posterior. Si solo hubo documentos o pruebas, indicar que no aplica y por qué. |
| Acreditado con evidencia | Requisito y método de la fila satisfechos sobre el alcance acordado, evidencia saneada y revisión registrada. No se deduce de la etapa anterior. |

Una comprobación favorable sin cambio de producto puede pasar de planificada a validada y acreditada, justificando las etapas no aplicables. Si hay una modificación funcional, el resultado permanece abierto mientras falte evidencia en el alcance exigido. Las filas C previas permanecen como controles de conservación sin atribuir nuevas acreditaciones a la Fase 3.

**Formato de actualización por ID.** Conservar etapa, resultado vigente C/B/P/N, prioridad, fecha y zona de observación, evidencia, revisión, PR y servicio si aplica. Registrar en bitácora transición, decisión y motivo, próxima acción y recuperación. En una regresión documentada pasar de C a B, o a P si solo se perdió la evidencia, distinguiendo el caso. Una pérdida de evidencia no demuestra una regresión funcional.

**Excepciones.** Registrar por ID la decisión expresa, autoridad institucional, alcance, motivo, riesgo, compensación, vigencia y condición de revisión. Identificar con ese estado la fila, conservar su resultado y mantenerla fuera del numerador C. Un B con excepción sigue visible entre brechas no corregidas. El vencimiento obliga a revisar su tratamiento. Una exclusión N solo procede por inaplicabilidad justificada.

### Indicadores reproducibles

Contar cada ID de la [matriz](matriz-seguimiento-mantenimiento.md) una sola vez. Para el corte histórico usar la columna original. Para el segundo corte aplicar la aceptación de A08.03. Para M0.5 aplicar después los cambios de A05.02 y A05.04 y sumar A18. Para el cuarto corte aplicar en orden los [movimientos por ID](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05) a M0.5. En adelante usar el último resultado sustentado por ID de esa versión. Excluir N de los aplicables. Evaluados = C + B. Redondear a un decimal al final. Con denominador cero informar «sin base».

| Indicador | Auditoría de Fase 2 | Seguimiento del 15-12-2026 | 0.3.0 · 16-12-2026 | Vigente · M1.3 |
| --- | ---: | ---: | ---: | ---: |
| Total / aplicables | 72 / 67 | 72 / 67 | 80 / 75 | 80 / 76 |
| C / B / P / N | 26 / 20 / 21 / 5 | 27 / 19 / 21 / 5 | 25 / 21 / 29 / 5 | 28 / 20 / 28 / 4 |
| DEBE · C / B / P / N | 23 / 16 / 19 / 3 | 24 / 15 / 19 / 3 | 23 / 17 / 26 / 3 | 26 / 16 / 25 / 2 |
| Cobertura de evaluación | 46 / 67 = 68,7 % | 46 / 67 = 68,7 % | 46 / 75 = 61,3 % | 48 / 76 = 63,2 % |
| Cumplimiento acreditado | 26 / 67 = 38,8 % | 27 / 67 = 40,3 % | 25 / 75 = 33,3 % | 28 / 76 = 36,8 % |
| Cumplimiento entre evaluados | 26 / 46 = 56,5 % | 27 / 46 = 58,7 % | 25 / 46 = 54,3 % | 28 / 48 = 58,3 % |
| Cumplimiento obligatorio | 23 / 58 = 39,7 % | 24 / 58 = 41,4 % | 23 / 66 = 34,8 % | 26 / 67 = 38,8 % |
| Brechas por prioridad P0 / P1 / P2 / P3 | 0 / 5 / 13 / 2 | 0 / 5 / 12 / 2 | 0 / 5 / 14 / 2 | 0 / 5 / 13 / 2 |
| Pendientes por prioridad P0 / P1 / P2 / P3 | 0 / 7 / 12 / 2 | 0 / 7 / 12 / 2 | 0 / 7 / 18 / 4 | 0 / 6 / 18 / 4 |
| Cierres nuevos con evidencia desde el inicio del plan | 0 | 1 · A08.03 | 1 · A08.03 | 4 · A08.03, A15.01, A15.03 y A14.02 |
| Excepciones documentadas / regresiones registradas | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

La [aceptación de Sistemas](evidencia-operativa-m0.md#decisiones-y-seguimiento-de-m03) cambia B a C en M0. En 0.2.0 la cobertura permaneció igual porque A08.03 ya estaba evaluado. En M0.5 los evaluados siguen siendo 46 al incorporar dos brechas documentales y reabrir dos comprobaciones. Cambian alcance y evidencia exigida. El descenso porcentual no prueba deterioro funcional. Conservar los 26 cumplimientos de origen y explicar cualquier cambio futuro de aplicabilidad frente a los 67 originales.

En M1.2 la aplicabilidad de A15.03 aumenta los denominadores global y obligatorio en uno. Su revisión y la recuperación controlada de A15.01 acreditan dos C respecto de M0.5. El primer fallo de infraestructura quedó documentado. Ninguna fila A18 cambia. El [recibo de integración](validacion-ci.md#integración-de-m12) separa validación en PR y fallo de abastecimiento en main. M1.2 cerró con 27 C, 20 B, 29 P y 4 N. En M1.3 solo cambia A14.02 de P a C por [evidencia de aislamiento](validacion-emuladores.md#evidencia). Conservar A13.02 como brecha para M1.4. A14.04 permanece N, sin canal de vista previa.

## Metas

Son propuestas de gestión de Credenciales TUP para evaluación de Sistemas. No añaden requisitos al estándar.

| Meta | Viabilidad y decisión de cierre |
| --- | --- |
| Cobertura 100 % | Requiere resolver los 28 P como C o B si se mantiene el alcance. Depende de pruebas físicas, aislamiento y constancias operativas. Comprobar un criterio y encontrar una brecha aumenta la cobertura, sin aumentar los cumplimientos. |
| Cumplimiento global de al menos 90 % | Con 76 aplicables se necesitan 69 C (90,8 %). Faltan 41 acreditaciones netas. Aun acreditando los 28 P quedan 13 brechas que resolver. |
| Obligatorios cubiertos o exceptuados | De 67 DEBE aplicables hay 26 C, 16 B y 25 P. Resolver los 41 restantes con evidencia o excepción formal por criterio. Mostrar por separado los cumplimientos y las excepciones. Una excepción no sustituye una comprobación pendiente ni permite inflar el 90 %. |
| Cero B de P0 o P1 y cero P de P1 | Partir de cinco B y seis P de prioridad alta. Resolver también cualquier brecha alta descubierta al verificar los pendientes. La mera aceptación de riesgo no satisface la meta de cero brechas. |
| CI operativa | Evidencia favorable en PR por SHA, fallo controlado y recuperación. Falta verificar el push posterior a una integración autorizada. |
| Protección de main | Condicionada a permisos, colaboradores disponibles y estabilidad de verificaciones. Confirmar configuración efectiva y rechazo de una propuesta no conforme en un escenario autorizado y seguro, sin alterar main para probar. |
| Versión operativa identificada | Vincular los servicios activos a evidencia de M0. Cuando no haya trazabilidad histórica suficiente, declarar el servicio desconocido hasta recuperar la relación o identificar una liberación posterior autorizada. |

## Paquetes

Cada ficha complementa los criterios de aceptación y métodos por fila de la matriz. El encabezado recoge dependencias directas, prioridad de trabajo y complejidad relativa. Las rutas son candidatas para una revisión futura y no una autorización para editarlas. Para cada cierre deben constar el resultado de los IDs asignados, los controles conservados y las limitaciones pendientes. Los paquetes de riesgo alto pueden ser principalmente de comprobación.

## M0

**Evidencia y versión operativa** · P1 · Dependencias —

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m0) · A08.03, A14.03

**Complejidad relativa.** Media. La correlación de versiones depende de fuentes que pueden faltar y no exige cambios de producto.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Identificar qué opera por servicio. La etiqueta 1.1.0 y los commits posteriores no prueban qué artefacto se publicó. |
| Incluye y excluye | Inventario y recibos de versión, respaldo y validación por servicio. Excluye consultas a expedientes, activación de recursos y restauración en producción. |
| Módulos y archivos previstos | Operación y documentación. `docs/project-profile.md`, `PROJECT_STATUS.md`, informes históricos. Solo lectura de `.firebaserc`, `firebase.json`, `angular.json`, reglas, índices y manifiestos. |
| Riesgo y evidencia inicial | Atribuir un despliegue al SHA equivocado haría insegura la reversión. Recuperar primero el último recibo conocido y su origen por servicio. |
| Estrategia y división en PR | Aplicar el protocolo de M0. PR de inventario y lagunas, seguido de un recibo documental si llega evidencia posterior. |
| Pruebas y aceptación | Contrastar artefactos y metadatos con dos fuentes cuando existan. Aceptar correspondencia solo si hay un vínculo verificable y no hay contradicción sin resolver. |
| Recuperación y despliegue | Conservar originales restringidos en su ubicación y rectificar por referencia cualquier atribución errónea. Ningún servicio requiere despliegue. |
| Decisión y autorización | Sistemas decide qué fuente acredita cada versión, quién custodia y qué evidencia puede compartirse. Toda nueva consulta operativa requiere permiso específico. |
| Condición de cierre | Inventario revisado, destinos y versiones acreditados por servicio o incertidumbres explícitas con decisión de seguimiento. Una incertidumbre sobre versión mantiene A14.03 abierto y bloquea la meta operativa. |

### Consolidación y recuperación

M0.1, M0.2 y M0.3 integrados. [Recibo de integración](https://github.com/victoryama-wq/credenciales-tup/pull/6#issuecomment-7778954501). M0.5 actualiza la norma y conserva la auditoría. M0 sigue abierto por A14.03 y las comprobaciones operativas pendientes, con A08.03 acreditado para el inventario. Para M0.2 y M0.3, revisar la [conciliación de Sistemas](evidencia-operativa-m0.md#conciliación-operativa) y los [ocho hallazgos operativos](evidencia-operativa-m0.md#decisiones-y-seguimiento-de-m03). Los H se vinculan a la matriz sin recalificar los 12 asuntos P1 de la auditoría. Conservar A14.03 pendiente hasta demostrar procedencia y validación de cada servicio.

**M0.4 propuesto · recuperación y costes.** Priorizar H01, H02 y H08. Identificar cobertura fuera de Firebase, pérdida y tiempo admisibles, retención por servicio y dependencias entre datos y objetos. Comparar alternativas y documentar una restauración futura en entorno segregado con conciliación académica y física. El cierre exige decisión de Sistemas, presupuesto y evidencia del ensayo o una limitación explícita. No activar servicios por defecto. M4 conserva A12.03.

**Criterio económico transversal.** Aplicar la [evaluación económica](evidencia-operativa-m0.md#evaluación-económica) a cada propuesta. M3 minimiza datos y retención. M5 mide lecturas, paginación, ciclo de suscripciones e incidencia de la base secundaria. M6 revisa conservación, acceso y tamaño de archivos. M11 revisa licencias, dependencias, cuotas y costes mensuales y anuales. M12 coteja consumo consolidado y riesgos residuales sin suspensiones automáticas.

### Procedimiento propuesto para M0

1. **Solo Git y GitHub.** A partir de referencias y PR autorizados, levantar manifiesto y bloqueos, etiquetas y commits posteriores, informes y objetos de publicación ya conservados. Revisar ejecuciones, artefactos disponibles y despliegues registrados por GitHub. Separar la fecha de un informe, la fecha de su commit y la fecha de publicación que sí se pueda demostrar.
2. **Pedir constancias a Sistemas antes de nuevas consultas.** Solicitar un extracto saneado por servicio, sin capturas que incluyan cuentas, claves, registros personales o archivos reales. Si requiere Firebase, limitar cualquier permiso posterior a lectura de metadatos del servicio acordado. La ausencia de un dato en GitHub no acredita ausencia en Firebase.
3. **Conciliar sin suposiciones.** Usar por fila servicio, ambiente, identificador público o referencia interna saneada, revisión activa, fecha y zona, SHA de origen, huella del artefacto si consta, evidencia de validación y punto de recuperación. Clasificar el vínculo como confirmado, parcial, contradictorio o desconocido. Un nombre de paquete, etiqueta o respuesta HTTP aislada no basta para identificar el código.
4. **Revisar pruebas y continuidad.** Asociar los resultados históricos solo a su revisión. Considerar por separado los seis casos puros de lotes de Fase 2 y las suites completas sin reproducir. Pedir constancias de inicio y salida, cambio de rol, carga académica, lectura QR, impresión por plantilla, reimpresión, entrega y aviso, con dispositivo y resultado. Todo ensayo faltante se deriva al paquete correspondiente y requiere autorización propia.

| Servicio | Alcance que GitHub permite documentar | Metadatos que requeriría recuperar de Sistemas o Firebase |
| --- | --- | --- |
| Hosting | Salida esperada, rutas y archivos con hash de builds conservados | Versión activa del sitio, fecha, manifiesto o huellas y versión segura recuperable |
| Functions | Funciones exportadas, región declarada, runtime esperado y cambios por archivo | Revisión activa por función, origen de compilación y versión previa. No asumir que todas se publicaron juntas |
| Firestore | Reglas declaradas e índices versionados | Edición, reglas efectivas y versión, índices activos y estado de construcción. Registrar diferencias sin corregir |
| Storage | Reglas y rutas lógicas | Versión de reglas aplicada y política de conservación, sin enumerar objetos |
| Auth y correo | Proveedor previsto, modelo de roles, versión declarada de la extensión y contrato de cola | Configuración operativa saneada, estado de extensión y evidencias agregadas de entrega y error. Sin usuarios ni contenido de mensajes |
| Recuperación | Guías previas y dependencias entre servicios | Cobertura y fecha del último respaldo, política de retención, responsable institucional, última restauración demostrada y objetivos de pérdida y tiempo admisibles por definir |

La constancia de un respaldo sin ensayo deja su restauración pendiente. No confundir archivos Excel con una instantánea transaccional. La [tabla conciliada](evidencia-operativa-m0.md#matriz-de-contraste-por-servicio) distingue las coincidencias documentales y las comprobaciones operativas pendientes.

## M1

**Entorno, pruebas, CI y protección de main** · P1 · Dependencias M0

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m1) · A01.04, A13.02, A13.03, A14.01, A14.02, A14.04, A15.01, A15.02, A15.03 y [A18.03](matriz-seguimiento-mantenimiento.md#diferencial-030)

**Complejidad relativa.** Alta. Dos cadenas de compilación, emuladores y controles de repositorio requieren aislamiento y resultados repetibles.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Conservar la validación reproducible de M1.1 antes de tocar lógica. Se resolvió el bloqueo de caché. Validar por separado el PR y el futuro push sin despliegue. |
| Incluye y excluye | Instalación limpia, pruebas, lint, compilación, emulación, E2E, diagnóstico M1.7 y controles progresivos. Excluye actualizaciones de dependencias por conveniencia, acceso operativo y despliegues. |
| Módulos y archivos previstos | Web y backend. `package.json`, bloqueos, `angular.json`, `functions/package.json`, `functions/test/`, `src/app/`, `firebase.json`. Posibles archivos futuros en `.github/workflows/` y controles de GitHub. |
| Riesgo y evidencia inicial | Una prueba mal dirigida puede escribir en servicios reales y un check inestable puede bloquear trabajo. Recuperar scripts, pares, artefactos de caché, errores de instalación y el inventario de destinos de M0. |
| Estrategia y división en PR | Seguir el diseño de M1. Separar PR de reproducibilidad, PR de aislamiento y permisos, PR de E2E y PR de CI. Configuración de protección solo mediante decisión independiente posterior. |
| Pruebas y aceptación | Dos instalaciones limpias con bloqueos intactos, pruebas positivas y negativas, control de destino y fallo deliberado en entorno desechable. El SHA y la causa deben coincidir con el resultado mostrado. |
| Recuperación y despliegue | Revertir el PR de validación defectuoso. Si una regla bloquea el flujo, corregir el check o recuperar la política previa con autorización registrada. Sin bypass ni despliegue Firebase. |
| Decisión y autorización | Autorizar herramientas, fuentes de paquetes, pruebas y CI por separado de permisos administrativos. Sistemas define checks requeridos, revisiones, política de excepciones y necesidad de staging. |
| Condición de cierre | Ejecución repetible registrada por SHA, red aislada, fallos detectables y revisión de permisos. Registrar por separado si la protección de main está verificada o pendiente. Revisar A15.03 al actualizar acciones o permisos. Para M1.7, registro por vista y dictamen conjunto con los pendientes identificados, sin exigir su corrección en M1. |

### Subdivisiones de M1

| Actividad | Criterios relacionados | Dependencia y salida |
| --- | --- | --- |
| M1.1 · Entorno reproducible | A01.04, A14.01, A14.02 y A15.01 | Integrado por [PR #5](https://github.com/victoryama-wq/credenciales-tup/pull/5). [94 pruebas locales](validacion-base-m1.md#resultados) y dos compilaciones reproducibles. Sin ejecución CI |
| M1.2 · CI sin despliegue | A15.01 y A15.03 | [PR #8 integrado](validacion-ci.md#integración-de-m12). Sistemas aceptó los resultados del PR. Distinguir la incidencia del push |
| M1.3 · Aislamiento y Emulator Suite | A14.01, A14.02 y A14.04 | [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9) en borrador. [Laboratorio](validacion-emuladores.md) reproducible con proyecto ficticio, cliente y Admin SDK, controles negativos y limpieza. Pendiente de revisión |
| M1.4 · Autorización e integración | A13.02 y A14.02 | Tras M1.3, casos permitidos y denegados por rol y titular, reglas, sesión y funciones con datos ficticios |
| M1.5 · Playwright | A13.03 y A14.04 si aplica | Tras aislamiento y datos de prueba de M1.4, recorridos críticos, efectos comprobables y trazas saneadas. Sin canal público obligatorio |
| M1.6 · Protección de main | A15.01, A15.02 y A15.03 | Tras estabilizar los controles que se decida exigir. Revisar permisos, bloqueo, recuperación y autorización administrativa por separado |
| M1.7 · Auditoría visual, experiencia de usuario y rendimiento percibido | A18.03 y evidencia transversal de A02, A03, A05, A07 y A18 | [Solo planificación](#m17). Diagnóstico con autorización, aislamiento y revisión conjunta. Los cambios se asignan por separado |

M1 sigue abierto con M1.1 y M1.2 integrados. M1.3 está en revisión. M1.4 a M1.7 conservan su planificación sin ejecución. Se pueden agrupar comprobaciones que compartan entorno y reversión, por ejemplo M1.3 y la primera verificación integrada de M1.4. Mantener distinguibles sus evidencias y autorizaciones. No introducir protección con un check que no se emita.

**Observaciones para revisión.** M11 evaluará la combinación del parser de ESLint 5.62.0 con TypeScript 6.0.3 fuera del rango admitido. M1.2 limita la resolución de Arvo durante la compilación. La medición en CI fue de 767,57 kB. M9 y M11 evaluarán alojamiento local con licencia, procedencia y comprobación visual. M5 medirá los 767,52 kB iniciales frente a 750 kB de aviso y el límite de error de 1,5 MB. Conservar los presupuestos. M1.3 no debe usar el bucket institucional en el ensayo.

### Propuesta para M1.2

Sistemas autorizó la implementación de M1.2. Consultar [diseño efectivo y reproducción](validacion-ci.md). Los tres trabajos se conservan y M1.3 añade un cuarto independiente. Sin agregador ni protección. El fallo de uno mantiene la ejecución en fallo aunque pasen los demás.

Mantener la separación de validación documental y las dos cadenas de compilación. Para Markdown comprobar referencias fijadas y huellas verificables, enlaces y anclas, unicidad de IDs, cobertura del universo, fórmulas, continuidad y ausencia de datos sensibles. Distinguir enlace inaccesible de referencia inválida. No exigir acceso privado al estándar desde contribuciones externas. Comprobar en una copia de ensayo un enlace roto y un recuento erróneo, observar el fallo y la recuperación por SHA.

Ante futuras modificaciones visuales verificar que el PR identifica consumidores, autorización y registro por vista según las dos listas. En M1.5 añadir selectores por rol y nombre y casos por perfil que produzcan evidencia local reproducible para M1.7. CI podrá detectar omisiones, sin otorgar dictamen visual ni subir la galería. La autorización de M1.2 no incluye protecciones, publicación de galerías ni despliegues.

### Diseño de validación para M1

**Candidato a reproducir.** Node.js 24.14.1 y npm 11.11.0 son las versiones observadas en Fase 2. La [raíz](../package.json) fija npm y [Functions](../functions/package.json) exige Node 24. En el [bloqueo web](../package-lock.json), Angular, CLI y build admiten Node 24 y el constructor requiere TypeScript desde 5.9 y anterior a 6.0. Mantener TypeScript web 5.9.3 separado del 6.0.3 de [Functions](../functions/package-lock.json). M1.1 acreditó instalación y ejecución locales. A01.04 requiere revisar compatibilidad y soporte y M1.2 reproducir los resultados en CI. No escoger automáticamente la versión más reciente.

| Paso futuro | Propuesta y condición de éxito |
| --- | --- |
| 1. Abastecimiento | En una copia limpia del SHA y con fuente autorizada, validar origen e integridad de las dependencias. Separar obtención de paquetes de la ejecución aislada. Revisar scripts de instalación y recursos externos, incluida la fuente web. Registrar versión del ejecutor, Node, npm y huellas de ambos bloqueos. |
| 2. Instalación reproducible | Usar `npm ci` en la raíz y `npm --prefix functions ci` en su proyecto. Verificar que no cambien los bloqueos y revisar pares. Claves de caché por plataforma, arquitectura, versión de herramienta y bloqueo. Probar caché fría y caliente. ENOTCACHED indicó insumos ausentes en una caché temporal. Recuperar los artefactos exactos desde origen aprobado o registrar bloqueo de infraestructura. No regenerar el lock ni declarar un fallo de producto. |
| 3. Comprobación de destinos | Verificar conexiones de Auth, Firestore, Storage y Functions para cada SDK, incluido Admin SDK cuando proceda. Exigir proyecto de prueba explícito, sin credenciales operativas, salida externa bloqueada durante los ensayos y transporte de correo simulado. Una configuración inadmisible debe detenerse antes de inicializar operaciones de datos. |
| 4. Web | Ejecutar `npm test -- --watch=false` y `npm run build` en ambiente controlado. Capturar resultados, presupuesto, advertencias y directorio del artefacto. Si un recurso remoto impide compilar, identificar la dependencia y acordar cómo reproducirla sin alterar silenciosamente la compilación. |
| 5. Functions | Ejecutar `npm --prefix functions run lint` y `npm --prefix functions test`. El script de pruebas ya llama a `npm run build`. Conservar el resultado de compilación y el de pruebas por separado. Para comprobar solo la compilación está disponible `npm --prefix functions run build`. |
| 6. Integración aislada | Preparar versiones verificadas de Firebase CLI, emuladores y sus prerrequisitos en el ejecutor. Iniciar una instancia desechable por ejecución con datos ficticios. Probar roles y titulares, permisos directos en reglas y funciones, rechazo de estructuras inválidas, cambio de cuenta y límites de archivos. Descartar solo los datos sintéticos del ensayo. |
| 7. E2E proporcional | Reservar navegador para inicio y salida simulados, solicitud a entrega, rechazo y corrección, QR, impresión simulada y navegación crítica. Conservar la validación física separada. Diferenciar pruebas fallidas, omitidas, bloqueadas e intermitentes. Un reintento no borra el primer resultado. |

**Diseño de referencia para las siguientes revisiones de GitHub Actions.** Empezar con ejecución informativa en PR contra `main` y verificación posterior del SHA integrado. Dar solo lectura de contenido al trabajo de validación, sin credenciales Firebase, escritura, secretos operativos ni federación de identidad para despliegues. Revisar procedencia y fijar acciones por SHA. Evitar ejecutar código de contribuciones no confiables con privilegios. Conservar evidencia saneada con retención acordada.

Para documentos, revisar enlaces, IDs, cálculos y diferencial. Para cambios funcionales ejecutar los trabajos afectados de web, Functions, reglas y E2E. Ante cambios compartidos o clasificación incierta, ampliar controles. Emitir siempre un resultado final estable que explique tareas no aplicables y falle si una tarea necesaria falla, se cancela o no produce resultado. El flujo de validación no contiene pasos de despliegue. Una eventual publicación usaría autorización, identidad y procedimiento separados.

**Protección gradual.** Primero observar ejecuciones satisfactorias y fallos controlados sin bloquear contribuciones. Después, si Sistemas lo aprueba, exigir PR y comprobaciones estables para `main`. Evaluar revisión independiente según disponibilidad de revisores y reglas para impedir reescritura o eliminación. Comprobar requisitos con PR de prueba autorizado sin integrarlo. Registrar el estado anterior y la recuperación administrativa antes de activar restricciones. No dejar un check obligatorio que jamás se emita para documentación.

### Emuladores y preproducción

| Opción | Beneficio | Costo y límite | Cuándo elegir |
| --- | --- | --- | --- |
| Emulator Suite como primera opción | Datos desechables, denegaciones repetibles y control de fallos sin contacto operativo | Mantenimiento de herramientas, fixtures y tiempo de ejecución. No demuestra paridad de IAM, proveedor externo, correo, caché real ni disponibilidad de índices desplegados | Base de M1 para lógica, reglas y recorridos con dobles. Mantenerla si resuelve el riesgo |
| Firebase de staging separado, eventual | Verificar diferencias de infraestructura, configuración, proveedores y publicación con mayor fidelidad | Proyecto, permisos, cuotas, observabilidad, mantenimiento y consumo potencialmente facturable. Riesgo de deriva y de mezclar datos | Solo ante un caso concreto no reproducible localmente, con presupuesto y aprobación de Sistemas, identidades de prueba, datos sintéticos, correo controlado y plan de retirada |

Un canal de vista previa del sitio conectado al backend operativo no resuelve el aislamiento. No se propone crear infraestructura durante esta fase.

### M1.7

**Auditoría visual, experiencia de usuario y rendimiento percibido. Solo planificación.** Sistemas autorizó incorporar el diagnóstico. Su ejecución requiere encargo posterior. Preparar inventario desde la [ficha](project-profile.md#identidad-y-cobertura-visual) y los 18 recorridos de origen. Antes de automatizar, exigir aislamiento preventivo de M1.3, identidades ficticias y denegaciones de M1.4 y base Playwright de M1.5. La protección de M1.6 sigue su propio trámite. No conectar servicios reales, usar credenciales operativas ni crear capturas en M0.5.

**Dirección de Sistemas.** Buscar una presentación moderna, limpia y minimalista con identidad institucional, color atractivo y legible, una jerarquía inmediata y uso proporcionado del espacio. Reducir saturación, repeticiones y botones sobredimensionados preservando el área táctil, la comprensión y los verbos esenciales. Usar iconos funcionales comunes entre módulos. Las muestras de color, fuentes, densidad y radios de la norma son ilustrativas. La revisión cubre también los elementos que conviene conservar.

| Actividad | Trabajo futuro y entrega verificable |
| --- | --- |
| M1.7.1 Inventario | Enumerar módulos, rutas y redirecciones, pestañas, paneles, menús, formularios, listados, detalles, ventanas, modales, diálogos y acciones individuales o masivas. Cruzar cada consumidor con perfil, estado y entrada. Registrar faltantes y causas |
| M1.7.2 Capturas por perfil | Automatizar con datos ficticios y semilla estable, rutas de entrada, preparación y limpieza local. Esperar la condición observable, capturar también estados intermedios inducidos y adjuntar prueba por rol y nombre. Entregar galería local |
| M1.7.3 Resoluciones | Aplicar las resoluciones del apartado de cobertura, medir recortes, solapamiento, objetivos, reflujo, ampliación, orientación, teclado virtual y barras fijas. Registrar combinaciones probadas y pendientes |
| M1.7.4 Navegación y experiencia | Acceso directo, recarga, regreso con filtros y selección, menú colapsado, permisos, sesión vencida, foco, recuperación y ausencia de efectos repetidos. Contrastar con la [lista de módulo](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/checklists/module-review.md) |
| M1.7.5 Tiempos | Aplicar el protocolo de tiempos de esta sección. Entregar resultados por operación, muestra y contexto y remitir problemas reproducibles a M5 o al dueño del flujo |
| M1.7.6 Consistencia | Aplicar la [lista visual](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/checklists/visual-review.md) completa por vista y estado. Comparar semántica, familia, contraste, tipografía, retroalimentación, indicadores y movimiento. Documentar inaplicabilidad, decisiones pendientes y alternativas |
| M1.7.7 Revisión conjunta | Sistemas revisa las capturas de **cada módulo** junto con las pruebas de interacción y las dependencias compartidas. Registrar dictamen por módulo, sin autorización implícita de ejecución |
| M1.7.8 Consolidación | Conciliar inventario y evidencias, agrupar causas comunes, priorizar por impacto, frecuencia, accesibilidad y riesgo. Enlazar ID, módulo, responsable, acción, aceptación y autorización pendiente. Cerrar diagnóstico con dictamen y pendientes explícitos |

#### Inventario y registro futuro

- Público o sesión ausente, acceso institucional, salida, caducidad y verificación QR con resultados ficticios válidos, no vigentes, desconocidos y error. Incluir los regresos al acceso y las rutas denegadas.
- Rol `student` para estudiante, docente y colaborador según solicitante, y `admin` en solicitud propia. Cubrir primera vez y reposición según reglas, fotografía, comprobante, validación, resumen, seguimiento, rechazo y corrección. Distinguir tipo de persona y rol.
- Administración base y delegada, también tras retirar el permiso en una simulación. Dashboard, reportes, solicitudes y sus filtros y detalles, lotes de impresión, entrega, importaciones Saeko e histórica, diseño de credencial, auditoría y administradores. Incluir corrección de nombre, impresión individual, reimpresión, liberación, confirmaciones y avisos compartidos. Simular los efectos externos.
- En cada superficie distinguir carga inicial, actualización, datos disponibles o desactualizados, vacío inicial, filtros sin coincidencias, validación fallida, error recuperable, denegación, confirmación, envío y éxito según corresponda. Incluir activos, deshabilitados y foco. Justificar lo que no aplique.

Crear **una entrada por vista y estado relevante** y separar variantes con diferencias de perfil o distribución. Clave estable de módulo, vista, estado, perfil y variante. Registrar ruta sin parámetros reales, tarea, acción y retorno, datos sintéticos, versión y SHA, navegador y tema, resolución, entrada, icono y propósito, texto visible, nombre accesible, objetivo y contraste medidos, pasos, captura, aserción de interacción, tiempos, hallazgo, recomendación, dueño y próxima acción. Usar Cumple, Incumple, Pendiente o No aplica con motivo. Una fila aporta evidencia al criterio correspondiente. Evitar sumar filas al universo de criterios o extrapolar éxito a casos omitidos.

#### Cobertura y aceptación por vista

- Propuesta mínima para cada módulo y perfil autorizado, cubrir el recorrido principal a 1366 × 768, 768 × 1024 y 390 × 844. En cada vista propia y estado relevante cubrir al menos escritorio y teléfono y ampliar a tableta al cambiar el diseño. Cubrir 320 px CSS de ancho y ampliación al 200 % por vista. Contener el desplazamiento bidimensional necesario en la tabla, con acciones accesibles y sin desplazamiento horizontal global.
- En cada módulo incluir 1920 × 1080 y 1536 × 864 para densidad y espacio, 1024 × 768 para tableta horizontal y 360 × 800 para teléfono estrecho. Repetir toda la serie en tablas densas, ventanas, carga de archivos, cambios de estructura y componentes compartidos afectados. Registrar zoom y ancho CSS efectivo, orientación, navegador, dispositivo y diferencias entre emulación y equipo físico. Conservar texto y foco con etiquetas largas, ampliación y teclado en pantalla.
- Comparar símbolo por intención y propósito visible incluso con menú oculto. Acción principal o de riesgo con icono, verbo, objeto y consecuencia cuando corresponda. Solo compactar acciones frecuentes, inequívocas y reversibles. Como referencia, hasta dos frecuentes más menú con texto. Mostrar nombre por fila que incluya el texto visible. Ayuda al enfocar y apuntar, persistente y accesible con puntero, descartable con Escape. No depender de `title`, color ni pulsación prolongada. Mantener texto en táctil si hay duda.
- Recorrer Tab y Mayús+Tab, botones con Enter y espacio, enlaces con Enter, menús y diálogos con Escape. Revisar lectura asistida, foco visible no oculto, retorno lógico, selección, estados `aria-pressed`, `aria-expanded` y `aria-current` según control. Probar dos filas ficticias distintas, editar una, cancelar, verificar foco y ausencia de cambios en ambas. En otra prueba activar guardar dos veces y acreditar un solo efecto simulado. Una captura no acredita estos resultados.
- Medir objetivo interactivo real de 24 × 24 px CSS o documentar excepción aplicable de WCAG 2.2 AA (por ejemplo espaciado suficiente), geometría y ausencia de solapamiento. Preferir 44 × 44 en táctil. Como orientación, dibujos de 18 px en acciones, 20 en navegación, 24 en indicadores y 40–48 en vacío, trazo 1,75–2 y separación de 8 px. Contraste mínimo de texto normal 4,5:1, grande 3:1 y gráficos funcionales 3:1 con colores adyacentes salvo excepción aplicable. Comprobar foco en su fondo y todos los temas habilitados. Distinguir estados estáticos sin foco de acciones, también sin color.
- Contrastar escala, legibilidad, alternativa de fuente, cifras y alineación. Revisar estados anunciables sin duplicidad, errores vinculados al campo, espera con equivalente textual y éxito solo tras confirmación. Ensayar movimiento reducido, transición de duración cero y respuesta inmediata. 150–250 ms es una sugerencia para transiciones breves. En tarjetas y barras comprobar unidad, periodo, vigencia, cero frente a dato ausente, alternativa textual o tabular y consulta sin puntero. Para cambios globales revisar al menos un formulario, listado y diálogo en ancho estrecho y escritorio además de los consumidores.

#### Protocolo de tiempos y galería

Medir desde inicio de navegación o activación hasta la primera respuesta visible y hasta que la información correcta sea utilizable. En guardados, hasta confirmación y reflejo en pantalla. En adjuntos ficticios separar selección, preparación, transferencia simulada y acuse. En documentos medir hasta archivo preparado o vista de impresión disponible y en QR hasta resultado útil. Registrar carga inicial, apertura de módulo y ventana, consultas, búsqueda, filtros, paginación, guardado, fotos, comprobantes, generación individual y por lote y verificación QR. Separar demora programada, red, consulta, procesamiento y presentación cuando sean observables.

Fijar SHA, sistema, equipo y CPU, navegador y versión, resolución, perfil, sesión, volumen, tamaño de archivos, datos semilla, latencia y ancho de banda, método e instrumentación. Separar primera ejecución con caché fría de repeticiones calientes. Repetir el mismo guion con condiciones comparables, contar lecturas y peticiones, bytes, errores y saltos de diseño. Conservar número de intentos, descartes motivados y tiempos individuales saneados. Proponer mediana y p95 por rango más próximo con muestra suficiente (objetivo local de 100 éxitos comparables para p95). Con pocas observaciones mostrar valores y limitación. No mezclar fallos con tiempos de éxito ni ocultarlos. Acordar presupuestos en M5 a partir de la línea base. Separar laboratorio de producción. Solo con autorización posterior y población suficiente informar métricas reales LCP, INP y CLS en p75 por periodo y dispositivo según [rendimiento](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/standards/performance.md).

**Entregable futuro.** Galería HTML navegable local sin recursos externos, filtrable por módulo, perfil, pantalla o ventana, resolución y estado. Vincular capturas, iconografía, pruebas de uso, tiempos de respuesta, hallazgos y recomendaciones mediante la clave del registro. Preparar comparación antes y después entre SHA autorizados con el mismo guion. Usar exclusivamente datos ficticios y marcadores neutros. Excluir fotografías, comprobantes, credenciales, QR utilizables e información personal. Custodiar localmente galería y capturas, fuera del repositorio público. En Git solo índices y conclusiones saneadas.

#### Dictamen y asignación

Antes de autorizar cualquier modificación visual, la Coordinación de Sistemas revisará las capturas de cada módulo. Registrar fecha, responsable, módulo, alcance, evidencia, decisión (conservar, corregir, optimizar, rediseñar o posponer), motivo y condición de revisión. Si afecta un componente compartido, identificar las vistas consumidoras y revisar el impacto en cada una. Se requiere después autorización específica para el alcance visual. Una excepción debe seguir el [procedimiento de seguimiento](#seguimiento) y enlazar su [registro](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/templates/exception.md).

Derivar tiempos y consultas a M5, carga y respuesta de fotos y comprobantes a M6, impresión, entrega y avisos a M7, accesibilidad y navegación a M8, identidad, tipografía, indicadores, familia y catálogo a M9, compatibilidad, licencias y recursos remotos a M11. Asignar cada causa a un solo paquete y vincular los demás como consumidores. Mantener [ADR 0001](adr/0001-correo-workspace.md), la alternativa propia de M7.1, el objetivo anterior al 15-03-2027 y la independencia del [Ecosistema Digital Tecplayacar](adr/0001-correo-workspace.md#ecosistema-digital-tecplayacar). M1.7 no condiciona la autorización independiente del correo.


## M2

**Decisión de acceso.** El objetivo es Google Workspace institucional. Para H05 evaluar el método residual de contraseña, clientes dependientes y mecanismo de recuperación antes de proponer retirada por etapas. Preservar acceso Google, administración y QR público. Evaluar MFA en Workspace. Para H06 revisar App Check por servicio con M3, sin exigirlo hasta comprobar clientes legítimos y acceso externo. Sin cambios de proveedores en esta entrega.

**Autorización, sesiones y permisos** · P1 · Dependencias M1

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m2) · A09.01, A09.02, A09.03, A09.04, A09.05, A09.06, A11.01

**Complejidad relativa.** Alta. La vigencia atraviesa sesión, reglas, servidor y datos heredados.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Garantizar que la sesión y los permisos efectivos correspondan a la asignación institucional sin alterar perfiles vigentes. |
| Incluye y excluye | Clasificación, titularidad, campos de usuarios y plantillas, cambio de cuenta, revocación y transiciones. Excluye cambios masivos de roles y redefinir sin decisión la solicitud propia de administradores. |
| Módulos y archivos previstos | Autenticación y administración. `src/app/core/services/auth.service.ts`, `src/app/core/guards/role.guard.ts`, `functions/src/index.ts`, `firestore.rules`, `storage.rules` y paneles. |
| Riesgo y evidencia inicial | Una denegación falsa bloquearía trámites legítimos. Recuperar contratos vigentes, variantes históricas, matriz rol × acción y resultados de M1. |
| Estrategia y división en PR | Primero observar revocación y aislamiento. Separar PR de contratos y pruebas, PR de reglas por colección y solo si procede PR de gestión de sesión o servidor. Confirmar compatibilidad antes de endurecer escrituras. |
| Pruebas y aceptación | Probar tres tipos de solicitante, administrador, cuenta ajena y sesión caducada. Conservar las ocho transiciones y validar solicitudes propias. Ninguna lectura residual tras el límite aprobado. |
| Recuperación y despliegue | Detener la liberación si cambia el acceso legítimo o aparece exposición. Restaurar la última combinación segura y compatible, nunca permisos amplios por defecto. Según el cambio, Hosting, Functions y reglas de Firestore o Storage por separado. |
| Decisión y autorización | Sistemas decide la vigencia de una revocación, el alcance por rol y los campos admitidos. Requiere autorización de pruebas y otra para modificar y publicar cada control de acceso. |
| Condición de cierre | Matriz de accesos reconciliada, dos sesiones aisladas, política de retirada demostrada y escrituras históricas válidas preservadas sin regresiones de permisos. |

## M3

**Datos personales, QR, auditoría y exportaciones** · P1 · Dependencias M2

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m3) · A10.01, A10.02, A10.03, A10.04, A12.02

**Complejidad relativa.** Alta. El contrato público del QR, las descargas y los registros tienen consumidores y ciclos de vida diferentes.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Limitar la exposición con trazabilidad suficiente. Un QR ya impreso debe seguir resolviendo conforme a la política aprobada. |
| Incluye y excluye | Campos de consulta y pantalla, auditoría futura, alcance de exportaciones y conservación de archivos. Excluye rotar identificadores, reescribir el historial o eliminar adjuntos. |
| Módulos y archivos previstos | Verificación y administración. `src/app/features/verification/`, `src/app/core/services/credential-verification.service.ts`, `src/app/core/services/import-spreadsheet.ts`, `functions/src/index.ts` y reglas. |
| Riesgo y evidencia inicial | Una reducción incompatible puede invalidar consultas o quitar evidencia necesaria. Recuperar decisiones de campos, finalidades, roles, retención y ejemplos sintéticos del contrato anterior. |
| Estrategia y división en PR | Medir primero respuesta y exportación por rol. PR de contrato y pruebas, PR compatible de consumidor y respuesta pública, PR de eventos mínimos y PR de descargas si procede. No depender de ocultar columnas en pantalla. |
| Pruebas y aceptación | Contrastar campos de respuesta y vista, repetir QR anterior y corregido, comparar exportación contra conjunto permitido y reconstruir acciones con datos mínimos. Rechazar campos excedentes. |
| Recuperación y despliegue | Conservar lectura de eventos antiguos y una respuesta previa segura. Ante exposición suspender la salida afectada mediante procedimiento autorizado. Hosting, Functions y reglas solo si cambian. Sin borrado retroactivo. |
| Decisión y autorización | Sistemas debe aprobar finalidad, campos por estado, acceso, conservación y evaluación opcional de App Check. Requiere autorización de cambios de contrato, protección de datos y publicación por servicio. |
| Condición de cierre | Lista de campos aprobada y contrastada por estado y rol, eventos reconstruibles y descargas acotadas. Toda decisión pendiente permanece visible. |

## M4

**Saeko, históricos y recuperación** · P1 · Dependencias M3

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m4) · A11.03, A12.03, A17.03

**Complejidad relativa.** Alta. Varias transacciones independientes pueden dejar un estado parcial y hay dos formatos de entrada.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Poder conciliar y reanudar cargas sin perder identidad ni vigencia académica. Los bloques confirmados sobreviven a fallos posteriores. |
| Incluye y excluye | Saeko, históricos, vista previa, estados vacíos, reintentos, respaldo y guías. Excluye cargas reales, migraciones, cambios al sistema escolar y sustitución de nombres o folios existentes. |
| Módulos y archivos previstos | Importadores del panel, `src/app/core/services/import-spreadsheet.ts`, `src/app/core/services/institutional-profile.service.ts`, `functions/src/index.ts`, `SPEC.md`, `SDD.md` y guías afectadas. |
| Riesgo y evidencia inicial | Una repetición puede duplicar efectos o sobrescribir cambios posteriores. Recuperar formatos, claves autorizadas, conteos esperados, alcance de respaldos y tratamiento de conflictos. |
| Estrategia y división en PR | Ensayar primero fallo y repetición. PR de contrato y conciliación, PR de recuperación por bloques si se demuestra necesidad y PR de mensajes y guías. Evaluar identificar cada operación y su avance sin replicar datos personales. |
| Pruebas y aceptación | Comparar CSV y XLSX con 449, 450 y 451 perfiles y archivos en el límite de 3000. Simular fallo entre bloques y antes del resumen. Un reintento debe igualar la carga única y preservar actividad concurrente. |
| Recuperación y despliegue | Detener nuevos intentos, determinar bloques confirmados, aislar conflictos y ensayar recuperación selectiva en copia. Verificar antes de reanudar. Un rollback de código no revierte datos. Posibles Functions y Hosting, reglas o índices solo con diseño aprobado. |
| Decisión y autorización | Sistemas y el área académica deciden fuente, periodicidad, tratamiento de filas dudosas y autoridad de recuperación. Cualquier escritura, carga o restauración exige permiso propio. |
| Condición de cierre | Conciliación por bloque y total demostrada, guía reproducible de recuperación y formatos y estados coherentes en interfaz, servidor y documentación. |

## M5

**Consultas, índices y rendimiento** · P1 · Dependencias M3

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m5) · A06.01, A06.04, A07.01, A07.02, A07.03, A07.04, A08.01, A08.02, A08.05, A08.06

**Complejidad relativa.** Alta. Limitar lecturas cambia la base de cálculo de listas, indicadores, exportaciones y lotes.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Reducir trabajo innecesario sin convertir una página de resultados en el universo de datos. El recorte visual actual no limita las lecturas. |
| Incluye y excluye | Consultas, cursores, índices, listeners, agregados y tamaño inicial. Excluye alterar permisos, cambiar métricas de negocio o elevar presupuestos para silenciar avisos. |
| Módulos y archivos previstos | Panel administrativo, `src/app/core/services/credential-request.service.ts`, `print-batch.service.ts`, `audit-log.service.ts`, `src/app/core/utils/export-pages.ts`, `firestore.indexes.json` y `angular.json`. |
| Riesgo y evidencia inicial | Pueden omitirse solicitudes o cambiar totales. Recuperar volúmenes no identificables, filtros, casos de empate, costos por operación y artefactos comparables. Si faltan, declarar la muestra sintética. |
| Estrategia y división en PR | PR de medición, PR de paginación por consulta y PR de agregados o carga diferida solo si conviene. Mantener selección por ID, orden con desempate y cursor reiniciado al filtrar. Validar índices antes de depender de ellos. |
| Pruebas y aceptación | Medir lecturas por acción, tiempo y memoria en iguales condiciones. Probar fechas coincidentes en 250, exportaciones de 0, 500 y 501, retorno y lote mixto. Comparar conjunto completo, indicadores y presupuesto aprobado. |
| Recuperación y despliegue | Retirar el consumidor nuevo si pierde filas o sobrepasa límites. Mantener índices compatibles mientras existan consumidores anteriores. Posibles Hosting e índices Firestore, Functions solo si se aprueban agregados de servidor. |
| Decisión y autorización | Sistemas decide presupuesto de lecturas, tamaño de página, vigencia de indicadores y tolerancias. Autorizar cambios por consulta y publicación independiente de índices. |
| Condición de cierre | Consultas acotadas, totales conciliados, ausencia de listeners residuales y medición antes y después. Registrar por separado el aviso de paquete inicial. |

## M6

**Fotografías, comprobantes y carga** · P2 · Dependencias M3

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m6) · A04.03, A12.01

**Complejidad relativa.** Media. Un ajuste localizado de umbral cruza selección, compresión, carga y reglas.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Evitar rechazos tardíos sin bloquear correcciones legítimas. La igualdad en 10 MiB se interpreta de manera distinta. |
| Incluye y excluye | Foto, comprobante y sustitución en correcciones, mensajes, estado de progreso y recuperación de captura. Excluye reconversión de objetos históricos, eliminación y ampliación automática de límites. |
| Módulos y archivos previstos | Portal solicitante, `src/app/core/services/image-compression.service.ts`, `src/app/core/services/credential-request.service.ts`, `storage.rules` y validación de Functions si se afecta el contrato. |
| Riesgo y evidencia inicial | Perder adjuntos interrumpiría solicitudes en curso. Recuperar tipos válidos, momento de medición antes y después de comprimir y decisión de retención. |
| Estrategia y división en PR | PR de casos frontera y mensajes. PR de validación alineada con la decisión. Mantener legibilidad del comprobante y diferenciar selección original de archivo enviado. |
| Pruebas y aceptación | Ensayar límite menos uno, igual y más uno en bytes, tipos admitidos y rechazados, cámara, reposición y carga interrumpida. No perder datos válidos ni crear otro trámite al reintentar. |
| Recuperación y despliegue | Recuperar consumidor previo compatible sin relajar controles. Preservar referencias existentes. Hosting si cambia la interfaz, reglas de Storage o Functions solo si cambia su validación. |
| Decisión y autorización | Sistemas decide máximo inclusivo o exclusivo, formatos y conservación. Autorizar por separado reglas, cliente y cualquier tratamiento futuro de archivos. |
| Condición de cierre | Selección y carga coherentes, criterio explicado al solicitante y regresión aprobada para primera vez, reposición y corrección. |

## M7

**Impresión, reimpresión, entrega y avisos** · P2 · Dependencias M4, M5, M6

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m7) · A04.04, A06.02, A06.03, A11.02, A11.04, A12.04, A13.01, A13.04

**Complejidad relativa.** Alta. La aceptación combina transacciones, correo, dispositivo y soporte físico.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Proteger emisión y entrega de credenciales nuevas e históricas. La validación de la política pura no acredita impresión ni recepción del aviso. |
| Incluye y excluye | Corrección de nombre, perfil actualizado, impresión individual, lotes, reimpresión, liberación, entrega y cola de avisos. Excluye envíos reales, regeneración de QR y reapertura masiva de lotes. |
| Módulos y archivos previstos | Panel, diálogo de nombre, servicios de impresión y perfiles, `functions/src/print-batch-policy.ts`, `functions/src/index.ts`, `src/styles.css` y configuración declarada de Trigger Email. |
| Riesgo y evidencia inicial | Una transición repetida o una tarjeta mal alineada tiene consecuencias físicas. Recuperar modelo de impresora, escala, plantillas aprobadas, prueba de lectura y evidencia saneada del correo. |
| Estrategia y división en PR | PR de regresión y protocolo físico, PR de corrección localizada solo por fallo demostrado, PR independiente para avisos si procede. Distinguir abrir diálogo, imprimir físicamente y confirmar un cambio de estado. |
| Pruebas y aceptación | Probar 99, 100 y 101 candidatas, pendientes y entregadas mezcladas, datos tardíos y fallo de lectura. Imprimir tarjetas sintéticas por plantilla. Leer el mismo QR tras corregir y reimprimir. Simular fallos de correo y comprobar la excepción histórica. |
| Recuperación y despliegue | Detener lote y reintentos, conciliar emisión física con estado confirmado y avisos antes de reanudar. No deshacer entregas automáticamente. Hosting, Functions o extensión de correo solo por cambios aprobados individualmente. |
| Decisión y autorización | Sistemas decide equipo y tolerancia física, constancia de entrega y tratamiento de avisos fallidos. Requiere autorización de prueba física y otra para cambios de servicio. Ningún correo a personas reales durante pruebas. |
| Condición de cierre | Muestra física aceptada, folio y QR conservados, transiciones selectivas verificadas y resultado de notificación distinguido del encolado. |

### M7.1

**Correo institucional · prioridad operativa alta H07 · A12.04 sigue pendiente P2.** La [decisión de arquitectura](adr/0001-correo-workspace.md) fija una función propia por aplicación y el objetivo interno adoptado por Sistemas de completar la transición antes del 15 de marzo de 2027. M7.1 puede anticiparse con autorización. Si la [biblioteca en evaluación](adr/0001-correo-workspace.md#biblioteca-institucional-en-evaluación) compromete ese calendario, prever un adaptador independiente en Credenciales bajo los mismos controles. No se modifican prioridades históricas. El 31 de marzo termina la administración de Extensions. La continuidad de ejecución obliga a impedir dos procesadores activos para el mismo aviso.

- **Entrada anticipada.** Usar M0.1, la evidencia de la extensión, M1.1 y los contratos existentes. No exigir M4, M5 o M6 completos para diseñar el transporte. Antes de probar flujos con datos, exigir aislamiento equivalente a M1.3, revisión de permisos y privacidad de M2 y M3 y evaluación de dependencias y costes de M11.
- **Alcance y complejidad.** Alta por la frontera entre transacción y aceptación externa. Afectaría Functions, plantillas, repositorio y contrato de las dos colecciones. Separar si procede PR de transporte simulado, PR de coordinación y pruebas y procedimiento operativo de corte. Sin servicio central ni credenciales compartidas.
- **Salida.** Probar duplicados, excepciones históricas y fallos parciales, conciliar la cola, ensayar recuperación y obtener aceptación de Sistemas. La publicación de Functions, cambios de Workspace, envíos y retirada requieren permisos específicos. Mantener pendientes las pruebas físicas de M7 aunque el transporte se adelante.

## M8

**Accesibilidad, navegación y foco** · P2 · Dependencias M1

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m8) · A03.01, A03.02, A03.03, A03.04, A04.01, A04.02, A04.05, A05.01, A05.02, A05.03, A05.04, A05.05 y [A18.04–05](matriz-seguimiento-mantenimiento.md#diferencial-030)

**Complejidad relativa.** Media. Varios recorridos comparten controles, pero los cambios pueden aislarse por pantalla.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Permitir completar tareas sin pérdida de contexto por navegación o foco. Los avisos y el diálogo de corrección tienen comportamientos distintos. |
| Incluye y excluye | Rutas, filtros, listas vacías, teclado, anuncios, contraste, ampliación y mensajes. Excluye rediseño general, cambios de identidad o permisos. |
| Módulos y archivos previstos | `src/app/app.routes.ts`, `src/app/core/services/institutional-dialog.service.ts`, `src/app/core/ui/`, vistas de acceso, solicitantes, administración y verificación, `src/styles.css`. |
| Riesgo y evidencia inicial | Un cambio de foco puede interrumpir una captura o dejar al usuario atrapado. Recuperar secuencias actuales de navegación, tareas principales, dispositivos y ayudas utilizados. |
| Estrategia y división en PR | PR de observación y navegación, PR de diálogos y errores, PR de estados de lista y reflujo. Tratar primero rutas críticas y conservar entradas y posición al volver. |
| Pruebas y aceptación | Recargar por rol y recorrer teclado, Escape, lector, movimiento reducido, zoom y 320 px. Comprobar vuelta de foco y diferencia entre vacío y filtro sin coincidencias. |
| Recuperación y despliegue | Revertir pantalla o componente afectado y repetir recorrido de control. Solo Hosting si cambia la web. |
| Decisión y autorización | Sistemas valida combinación de navegador y tecnología de apoyo, tamaños de referencia y aceptación de recorridos. Requiere permiso de cambios de interfaz y publicación. |
| Condición de cierre | Recorridos priorizados completos por teclado, resultados de contraste y reflujo registrados y barreras pendientes identificadas sin atribuir certificación global. |

## M9

**Diseño institucional y consistencia visual** · P2 · Dependencias M8

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m9) · A02.01, A02.02, A02.03, A02.04, A02.05 y [A18.01–02 y A18.06–08](matriz-seguimiento-mantenimiento.md#diferencial-030)

**Complejidad relativa.** Media. Las variantes compartidas amplifican el efecto de cambios pequeños.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Consolidar el uso de valores aprobados y APIs públicas. La dependencia de detalles internos de Material dificulta actualizaciones. |
| Incluye y excluye | Inventario de valores, controles compartidos, catálogo mínimo y demostración aislada. Excluye cambio de marca, tema oscuro no acordado o instalación automática de una plataforma de componentes. |
| Módulos y archivos previstos | `src/styles.css`, `src/material-theme.scss`, `src/app/core/ui/` y componentes compartidos del panel y portal solicitante. |
| Riesgo y evidencia inicial | Variaciones en tipografía y espaciado pueden afectar controles y tarjetas físicas. Obtener guía aprobada, inventario de consumidores y referencia visual sintética de M8. |
| Estrategia y división en PR | PR de inventario y contratos, PR por grupo de selectores frágiles y PR de ejemplos locales. Usar solo APIs compatibles con la versión fijada. Separar impresión de pantalla. |
| Pruebas y aceptación | Contrastar formulario, tabla y diálogo en dos anchos, estados normal, ocupado, error y deshabilitado. Revisar foco, contraste y previsualización de tarjeta. |
| Recuperación y despliegue | Revertir el grupo visual afectado y comparar contra la referencia. Solo Hosting para cambios servidos. Catálogo Markdown sin despliegue. |
| Decisión y autorización | Sistemas define autoridad visual, variantes admitidas y utilidad de ejemplos. Autorizar cambios de identidad o nuevas herramientas por separado si se solicitan. |
| Condición de cierre | Contratos verificables y ejemplos reproducibles, valores con origen y cambios visuales revisados sin afectar controles ni composición de impresión. |

## M10

**Arquitectura y mantenibilidad** · P2 · Dependencias M7, M9

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m10) · A01.01, A01.02, A01.03

**Complejidad relativa.** Media a alta. El costo depende del acoplamiento del límite seleccionado y del riesgo funcional que justifique moverlo.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Reducir el costo de mantener el panel solo donde haya un beneficio demostrado. Se preservan los límites que ya funcionan. |
| Incluye y excluye | Una responsabilidad candidata por vez, por ejemplo preparar reportes. Excluye reescribir la SPA, migrar frameworks o introducir un gestor global de estado sin evidencia. |
| Módulos y archivos previstos | `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts`, consumidores concretos de `src/app/core/services/` y contratos en `src/app/core/models/`. |
| Riesgo y evidencia inicial | Una extracción puede alterar llamadas o estados compartidos. Recuperar entradas, salidas, frecuencia de cambio, regresiones previas y casos de M7 y M9. |
| Estrategia y división en PR | PR de caracterización de un límite, seguido solo si se justifica de PR pequeño de extracción y adaptación de consumidores. No mezclar con cambios de comportamiento. |
| Pruebas y aceptación | Comparar resultados, errores, llamadas, suscripciones, impresión y reportes antes y después con las mismas muestras. No agregar consultas ni alterar contratos. |
| Recuperación y despliegue | Revertir extracción y consumidor juntos. Solo Hosting si se modifica la aplicación. Sin cambios de datos o backend previstos. |
| Decisión y autorización | Sistemas decide si el beneficio justifica el riesgo y qué límite tratar. Requiere autorización técnica específica. Si se difiere, registrar motivo y condición de revisión. |
| Condición de cierre | Un límite demostrablemente más aislado con paridad funcional, o decisión documentada de diferir la mejora sin acreditarla. |

## M11

**Dependencias, licencias y liberaciones** · P2 · Dependencias M1

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m11) · A08.04, A16.01, A16.02, A16.03

**Complejidad relativa.** Media. Incluye dos árboles de dependencias y activos distribuidos por canales distintos.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Asegurar versiones, procedencia y liberaciones rastreables. Un aviso antiguo de SDK o tamaño necesita verificación actual. |
| Incluye y excluye | Inventario de dependencias y activos, licencias, avisos, compatibilidad, caché y procedimiento de entrega. Excluye actualizar versiones, etiquetar o publicar por rutina. |
| Módulos y archivos previstos | `package.json`, `package-lock.json`, equivalentes de `functions/`, `public/`, `src/styles.css`, `angular.json`, `firebase.json` y documentación de liberación. |
| Riesgo y evidencia inicial | Una actualización puede alterar compilación y distribución. Recuperar fuentes de recursos, términos, bloqueos, decisiones sobre avisos y recibos de M0. |
| Estrategia y división en PR | PR de procedencia, PR de procedimiento por servicio y solo bajo decisión separada PR por actualización necesaria. Mantener identificados versión de aplicación, SHA, artefacto y versión de servicio. |
| Pruebas y aceptación | Verificar 38 entradas directas de referencia y diferencias posteriores, revisar avisos y alertas aplicables, reproducir compilaciones y comprobar HTML y recursos con hash entre dos builds aislados. |
| Recuperación y despliegue | Restituir conjunto coherente de manifiestos, bloqueos y artefactos aprobados. Ningún despliegue por inventario. Eventuales Hosting o Functions solo para su consumidor y con recibo diferenciado. |
| Decisión y autorización | Sistemas decide fuentes aceptadas, avisos, política de versión y liberación. Toda actualización, etiqueta, cambio de caché o despliegue requiere su autorización. |
| Condición de cierre | Inventario y decisiones auditables, comportamiento de caché contrastado y plantilla de recibo utilizable con identificación y recuperación por servicio. |

## M12

**Regresión, auditoría final y continuidad** · P2 · Dependencias M10, M11

[Detalle en la matriz](matriz-seguimiento-mantenimiento.md#m12) · A17.01, A17.02

**Complejidad relativa.** Media. La revisión cruza todos los paquetes y requiere reconstruir resultados sin duplicar conteos.

| Aspecto | Propuesta |
| --- | --- |
| Objetivo y justificación | Cerrar el ciclo con una evaluación reproducible y brechas residuales visibles. Evitar que un cierre administrativo o una excepción simulen cumplimiento. |
| Incluye y excluye | Revisión de los 80 IDs (72 de origen y ocho altas), recorridos críticos, controles de entrega, documentación y riesgos residuales. Excluye recalificar la historia, corregir durante el cierre o publicar servicios. |
| Módulos y archivos previstos | `PROJECT_STATUS.md`, `README.md`, `docs/implementation-log.md`, matriz, ficha y guías afectadas. Auditoría de Fase 2 de solo lectura. |
| Riesgo y evidencia inicial | Una acreditación sin evidencia ocultaría regresiones. Reunir recibos por paquete, cambios de aplicabilidad, excepciones vigentes y pruebas del SHA candidato. |
| Estrategia y división en PR | PR de reevaluación con corte fechado y PR de cierre si hace falta registrar decisiones posteriores. Cada hallazgo vuelve al paquete dueño en una nueva entrega, sin alterar el grafo de este ciclo. |
| Pruebas y aceptación | Recalcular por ID único, contrastar los 18 recorridos con el cambio acumulado, repetir controles proporcionales y reconstruir una entrega desde otra sesión. |
| Recuperación y despliegue | Retirar acreditaciones no sustentadas mediante rectificación enlazada, reabrir el criterio y preservar el corte anterior. Ningún despliegue propio. |
| Decisión y autorización | Sistemas resuelve aceptación de riesgos restantes, excepciones y decisión de cierre. Autorizar auditoría final, regresiones y cierre documental sin inferir permisos operativos. |
| Condición de cierre | Los doce paquetes anteriores tienen dictamen, todas las métricas son reproducibles y Sistemas deja decisión explícita por meta, excepción y trabajo abierto. |
