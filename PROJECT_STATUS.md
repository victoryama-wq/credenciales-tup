# Estado vigente de Credenciales TUP

**Corte del 14 de diciembre de 2026 a las 15:19, America/Cancun.** Codex · Víctor TI · [IMP-2026-12-14-002](docs/implementation-log.md#imp-2026-12-14-002).

El objetivo es gestionar la credencial institucional desde la solicitud hasta la entrega y verificar su vigencia por QR. El responsable declara la aplicación concluida, en operación y bajo mantenimiento. **La versión efectivamente desplegada permanece sin comprobar.**

## Integración y base vigente

- **Fases 0 y 1 integradas.** Tras la revisión favorable de Sistemas, el [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) se integró por merge commit. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/1#issuecomment-7712402888) acredita padres `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` y `5f69a2cdad1e4e5c20ce5f3bebcebe064e41c311`, árbol idéntico al autorizado y solo cinco Markdown. Se conservó la rama. No se desplegó la aplicación.
- **Base de Fase 2.** [main integrado](https://github.com/victoryama-wq/credenciales-tup/commit/5af194c826318e71e89994f809a720ca671c1686) en `5af194c826318e71e89994f809a720ca671c1686`. Al corte coincidía con la referencia remota y la base de trabajo local. Se mantiene la versión 1.1.0. La etiqueta `v1.1.0` apunta a `d88f9ce`, 13 commits antes de la última base funcional `cdbeeaf`.
- **Alcance.** Protocolo documental adoptado y [línea base de auditoría](docs/auditoria-estandar-tecplayacar-0.2.0.md) preparada contra [Tecplayacar Webapp Standards 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. Pendiente de revisión de Sistemas. No se han corregido brechas ni iniciado la Fase 3.
- **Operación.** SPA Angular con Material, Tailwind y servicios Firebase. El portal solicitante gestiona primera vez, reposición, fotos, comprobantes y seguimiento. Administración revisa, aprueba, rechaza, corrige nombres, mantiene accesos, importa Saeko e históricos, imprime y reimprime, libera lotes y registra entregas. La verificación pública usa el QR. Functions, reglas, auditoría y correo intervienen según el recorrido. Véanse [arquitectura y recorridos](docs/project-profile.md).
- **Entornos.** Emuladores locales configurados y destino Firebase `credencial-tup` para Hosting, autenticación, datos, archivos y funciones. No se consultaron servicios operativos, datos reales, registros de producción ni configuración efectiva de la extensión de correo.

## Últimos cambios y evidencia histórica

| Referencia | Lo que acredita y su límite |
| --- | --- |
| [Auditoría de junio](AUDITORIA_MODULOS_2026-06-01.md) y [reconciliación de lotes](CAMBIOS_LOTES_IMPRESION_2026-08-24.md) | Los informes registran validaciones y publicaciones de sus respectivas entregas. El de agosto documenta Functions y Hosting, respuesta HTTP 200 y comprobación del paquete publicado. |
| `d1e2b42`, `3b02e57` y [vistas y entrega](MEJORAS_VISTAS_Y_FLUJO_LOTES_2026-08-24.md) | Git conserva la reorganización del panel y la clasificación por estado. La nota inicial de trabajo local en ese informe corresponde a un momento previo. |
| `462ffd1`, `61d235c` y `73f4223` | Selección y corrección de carrera, plantillas y exportación Excel, cuatrimestre vigente en verificación. |
| `7059a8a` y [corrección de nombre](CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md) | Corrección administrativa auditada y reimpresión individual. El informe consigna 51 pruebas web y 28 de backend aprobadas. |
| `cdbeeaf` y [datos académicos vigentes](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md) | Importación selectiva para estudiantes, QR e impresión con datos actuales. El informe consigna 59 pruebas web y 35 de backend aprobadas, compilaciones y lint. Ambos informes de septiembre describen procedimientos de publicación sin recibo final de despliegue. |

## Validación y entrega

- **Resultados de Fase 2.** De 72 criterios, 67 son aplicables. Hay 26 acreditados, 20 brechas, 21 pendientes y 5 no aplicables. La [matriz](docs/auditoria-estandar-tecplayacar-0.2.0.md#matriz) identifica requisito, prioridad y cierre por criterio. La evaluación documental y estática no certifica cumplimiento integral.
- **Ejecución aislada.** Seis pruebas de la política de lotes aprobadas con compilación parcial. Los bloqueos npm no pudieron instalarse por completo sin red. No se completaron suites, compilaciones integrales, lint ni pruebas con servicios. Véanse [evidencia y límites](docs/auditoria-estandar-tecplayacar-0.2.0.md#evidencia) y [comandos disponibles](docs/project-profile.md#entornos-y-controles-disponibles).
- **Git y CI.** Rama `codex/auditoria-integral-estandar-tecplayacar` creada desde el merge con árbol limpio. Al comprobar la base durante la redacción solo estaban el README modificado y el informe nuevo sin preparar. Esta actualización y la bitácora completan los cuatro Markdown propios. Para comprobar commit, push y borrador posteriores, comparar la revisión de la entrada con el [PR de auditoría](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fauditoria-integral-estandar-tecplayacar). En la base se observaron cero ejecuciones y checks. No se autorizaron integración de la auditoría ni despliegue.

## Pendientes de evaluación

La [revisión de las ocho observaciones originales](docs/auditoria-estandar-tecplayacar-0.2.0.md#seguimiento-de-las-ocho-observaciones-originales) conserva el vínculo con la versión integrada y separa hechos, riesgos y pruebas faltantes.

1. Revisar las cinco brechas P1 de alcance de consultas, estructura de escrituras, minimización de registros, recuperación y cobertura de permisos. Validar la propuesta de prioridad antes de decidir correcciones.
2. Acordar el alcance público del QR, los permisos de exportación y la evidencia necesaria para revocación y cambio de cuenta. Verificar después reintentos de importación, aislamiento y antecedentes de publicación. Estas siete comprobaciones P1 permanecen abiertas.
3. Recuperar las dependencias exactas en un entorno autorizado antes de repetir controles completos. Faltan mediciones de lecturas y tamaño, accesibilidad, pruebas físicas y constancia de entrega de avisos. No inferir su resultado de las suites históricas.

## Punto de reanudación

**Siguiente acción de Sistemas.** Revisar el borrador de Fase 2 contra el SHA integrado. Leer [AGENTS](AGENTS.md), [README](README.md), [última entrada](docs/implementation-log.md#imp-2026-12-14-002) y [resultados](docs/auditoria-estandar-tecplayacar-0.2.0.md#resultados). Comparar los cuatro archivos y los controles del PR. El cierre de revisión requiere registrar conformidad o ajustes de criterios, prioridades y evidencia faltante. Mantener el borrador sin integrar y esperar instrucciones para Fase 3.
