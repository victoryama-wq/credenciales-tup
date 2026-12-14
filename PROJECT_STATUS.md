# Estado vigente de Credenciales TUP

**Corte del 14 de diciembre de 2026 a las 15:38, America/Cancun.** Codex · Víctor TI · [IMP-2026-12-14-003](docs/implementation-log.md#imp-2026-12-14-003).

El objetivo es gestionar la credencial institucional desde la solicitud hasta la entrega y verificar su vigencia por QR. El responsable declara la aplicación concluida, en operación y bajo mantenimiento. **La versión efectivamente desplegada permanece sin comprobar.**

## Integración y base vigente

- **Fases 0 y 1 integradas.** Tras la revisión favorable de Sistemas, el [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) se integró por merge commit. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/1#issuecomment-7712402888) acredita padres `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` y `5f69a2cdad1e4e5c20ce5f3bebcebe064e41c311`, árbol idéntico al autorizado y solo cinco Markdown. Se conservó la rama. No se desplegó la aplicación.
- **Fase 2 integrada.** Tras revisión favorable, el [PR #2](https://github.com/victoryama-wq/credenciales-tup/pull/2) se integró mediante el [merge de main](https://github.com/victoryama-wq/credenciales-tup/commit/40070de115cb13e72d4e80dc2de2277ead8969ec) `40070de115cb13e72d4e80dc2de2277ead8969ec`. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/2#issuecomment-7712920704) verifica los dos padres y el árbol idéntico al SHA autorizado. El único commit revisado cambió cuatro Markdown. La rama se conserva. Sin CI configurada visible, sin controles ejecutados y sin despliegue.
- **Fase 3 preparada para revisión.** El [plan maestro](docs/plan-mantenimiento-tecplayacar.md) y la [matriz de 72 criterios](docs/matriz-seguimiento-mantenimiento.md) convierten la [auditoría histórica](docs/auditoria-estandar-tecplayacar-0.2.0.md) en 13 paquetes. Referencia de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. No se inició M0, M1 ni otro paquete.
- **Base técnica.** Se conserva la versión 1.1.0. Su etiqueta apunta a `d88f9ce`, 13 commits antes de la última base funcional `cdbeeaf`. Los dos merges posteriores fueron documentales.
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

- **Corte histórico.** Se mantienen 26 criterios acreditados, 20 brechas, 21 pendientes y cinco no aplicables. Las [ocho observaciones originales](docs/auditoria-estandar-tecplayacar-0.2.0.md#seguimiento-de-las-ocho-observaciones-originales) conservan su evidencia. La [validación parcial de Fase 2](docs/auditoria-estandar-tecplayacar-0.2.0.md#evidencia) dejó suites y compilaciones completas pendientes por caché insuficiente. Esta planificación no aporta una nueva evaluación técnica.
- **Base local y remota.** A las 15:38, `HEAD` de la rama `codex/plan-maestro-mantenimiento-tecplayacar` y `main` remota coincidían en el merge indicado. Se partió de un árbol limpio. En ese corte estaban el plan y la matriz nuevos sin preparar. README, estado y bitácora completan el alcance de cinco Markdown.
- **Entrega del plan.** La [entrada de Fase 3](docs/implementation-log.md#imp-2026-12-14-003) documenta los controles. Para comprobar commit, publicación y CI posteriores al corte, cotejar el [PR de planificación](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fplan-maestro-mantenimiento-tecplayacar) con la rama remota y el historial del plan. Integración y despliegue fuera del alcance.

## Pendientes y riesgos

Las [cinco brechas y siete comprobaciones P1](docs/plan-mantenimiento-tecplayacar.md#prioridades) se concentran en M0 a M5. Quedan por identificar la versión operativa y la recuperación por servicio, reproducir las validaciones y decidir el alcance de permisos, QR, eventos y exportaciones. La conciliación de cargas y las consultas acotadas deben preservar los trámites en curso. No se cerró ningún criterio por incluirlo en el plan.

## Punto de reanudación

**Siguiente acción de Sistemas.** Revisar el borrador de Fase 3. Leer [AGENTS](AGENTS.md), [README](README.md), [IMP-2026-12-14-003](docs/implementation-log.md#imp-2026-12-14-003), [secuencia](docs/plan-mantenimiento-tecplayacar.md#secuencia), [decisiones](docs/plan-mantenimiento-tecplayacar.md#decisiones) y [matriz](docs/matriz-seguimiento-mantenimiento.md). Contrastar el SHA y los cinco archivos del PR con el merge base.

El cierre de esta revisión requiere conformidad o ajustes explícitos sobre las prioridades, las metas y los límites de autorización. El primer paquete recomendado posteriormente es [M0](docs/plan-mantenimiento-tecplayacar.md#m0) para aclarar versiones y recuperación. Mantener el PR en borrador y esperar nuevas instrucciones antes de integrar o ejecutar cualquier paquete.
