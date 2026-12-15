# Estado vigente de Credenciales TUP

**Corte del 15 de diciembre de 2026 a las 10:15, America/Cancun.** Codex · Víctor TI · [IMP-2026-12-15-001](docs/implementation-log.md#imp-2026-12-15-001).

El objetivo es gestionar la credencial institucional desde la solicitud hasta la entrega y verificar su vigencia por QR. El responsable declara la aplicación concluida, en operación y bajo mantenimiento. **Sistemas identifica Hosting `f64b35` y 15 funciones propias. Falta vincular cada revisión activa con su fuente y comprobación posterior.**

## Integración y base vigente

- **Fases 0 y 1 integradas.** Tras la revisión favorable de Sistemas, el [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) se integró por merge commit. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/1#issuecomment-7712402888) acredita padres `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` y `5f69a2cdad1e4e5c20ce5f3bebcebe064e41c311`, árbol idéntico al autorizado y solo cinco Markdown. Se conservó la rama. No se desplegó la aplicación.
- **Fase 2 integrada.** Tras revisión favorable, el [PR #2](https://github.com/victoryama-wq/credenciales-tup/pull/2) se integró mediante el [merge de main](https://github.com/victoryama-wq/credenciales-tup/commit/40070de115cb13e72d4e80dc2de2277ead8969ec) `40070de115cb13e72d4e80dc2de2277ead8969ec`. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/2#issuecomment-7712920704) verifica los dos padres y el árbol idéntico al SHA autorizado. El único commit revisado cambió cuatro Markdown. La rama se conserva. Sin CI configurada visible, sin controles ejecutados y sin despliegue.
- **Fase 3 integrada.** El [PR #3](https://github.com/victoryama-wq/credenciales-tup/pull/3) incorporó el [plan maestro](docs/plan-mantenimiento-tecplayacar.md) y la [matriz](docs/matriz-seguimiento-mantenimiento.md) de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/3#issuecomment-7713664012) acredita el árbol autorizado y los cinco Markdown. Sin ejecución de CI ni despliegue.
- **Fase 4 · M0.1 integrado.** El [PR #4](https://github.com/victoryama-wq/credenciales-tup/pull/4) incorporó el [inventario](docs/evidencia-operativa-m0.md). El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/4#issuecomment-7714078140) acredita su integración.
- **M1.1 integrado.** El [PR #5](https://github.com/victoryama-wq/credenciales-tup/pull/5) conserva el [árbol autorizado](https://github.com/victoryama-wq/credenciales-tup/pull/5#issuecomment-7739447158). Sin CI visible. M1 sigue abierto y M1.2 sin iniciar.
- **M0.2 y M0.3 en revisión.** La [conciliación de Sistemas](docs/evidencia-operativa-m0.md#conciliación-operativa) y el [ADR de correo](docs/adr/0001-correo-workspace.md) se prepararon sobre `main` local y remota en `0c1b96e27d47ac880733198738229f938d2eda62`. M0 sigue abierto.
- **Base técnica.** Versión declarada 1.1.0. La etiqueta `v1.1.0` apunta a `d88f9ce`, 13 commits antes de la última revisión funcional de web y backend `cdbeeaf`. Los diez commits siguientes, incluidos cinco merges, solo modifican Markdown.
- **Operación.** SPA Angular con Material, Tailwind y servicios Firebase. El portal solicitante gestiona primera vez, reposición, fotos, comprobantes y seguimiento. Administración revisa, aprueba, rechaza, corrige nombres, mantiene accesos, importa Saeko e históricos, imprime y reimprime, libera lotes y registra entregas. La verificación pública usa el QR. Functions, reglas, auditoría y correo intervienen según el recorrido. Véanse [arquitectura y recorridos](docs/project-profile.md).
- **Entornos.** La Coordinación de Sistemas administra `credencial-tup` en Blaze. Firestore principal STANDARD, secundaria ENTERPRISE y bucket regional en us-central1. Google Workspace es el método objetivo. El proveedor de contraseña permanece habilitado y la extensión sigue instalada en el corte aportado. No se consultó producción durante la consolidación.

## Últimos cambios y evidencia histórica

| Referencia | Lo que acredita y su límite |
| --- | --- |
| [Auditoría de junio](AUDITORIA_MODULOS_2026-06-01.md) y [reconciliación de lotes](CAMBIOS_LOTES_IMPRESION_2026-08-24.md) | Los informes registran validaciones y publicaciones de sus respectivas entregas. El de agosto documenta Functions y Hosting, respuesta HTTP 200 y comprobación del paquete publicado. |
| `d1e2b42`, `3b02e57` y [vistas y entrega](MEJORAS_VISTAS_Y_FLUJO_LOTES_2026-08-24.md) | Git conserva la reorganización del panel y la clasificación por estado. La nota inicial de trabajo local en ese informe corresponde a un momento previo. |
| `462ffd1`, `61d235c` y `73f4223` | Selección y corrección de carrera, plantillas y exportación Excel, cuatrimestre vigente en verificación. |
| `7059a8a` y [corrección de nombre](CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md) | Corrección administrativa auditada y reimpresión individual. El informe consigna 51 pruebas web y 28 de backend aprobadas. |
| `cdbeeaf` y [datos académicos vigentes](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md) | Importación selectiva para estudiantes, QR e impresión con datos actuales. El informe consigna 59 pruebas web y 35 de backend aprobadas, compilaciones y lint. Ambos informes de septiembre describen procedimientos de publicación sin recibo final de despliegue. |

## Validación y entrega

- **Resultados vigentes.** La [auditoría original](docs/auditoria-estandar-tecplayacar-0.2.0.md) y los indicadores se conservan. Hay 26 acreditados, 20 brechas, 21 pendientes y cinco no aplicables. El bloqueo de caché de Fase 2 se superó abasteciendo los paquetes desde el registro oficial.
- **M1.1.** En la [validación local del 14 de diciembre](docs/validacion-base-m1.md), dos copias limpias reprodujeron 59 pruebas web y 35 de Functions sin fallos ni omisiones, ambas compilaciones y lint. Angular requiere la hoja pública Arvo para el build de producción y mantiene el aviso de 767,52 kB frente a 750 kB. El parser de lint queda fuera de su rango de soporte con TypeScript 6.0.3. [A01.04 permanece pendiente](docs/validacion-base-m1.md#criterios). Sin emulación, E2E ni validación operativa.
- **Entrega.** Rama `codex/consolidacion-m0-2-m0-3`. [Registro](docs/implementation-log.md#imp-2026-12-15-001) y [PR de consolidación](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fconsolidacion-m0-2-m0-3) para cotejar commit, push y controles posteriores al corte. Sin implementación ni despliegue.
- **Pendientes.** La ficha y la evidencia sustentan proponer el cierre documental de A08.03, aún B · P2 en este corte. A14.03 sigue P · P1. Confirmar procedencia, huellas, validación posterior y recuperación por servicio. Los [hallazgos H01 a H08](docs/evidencia-operativa-m0.md#decisiones-y-seguimiento-de-m03) no son criterios adicionales.

## Pendientes y riesgos

Sistemas informa cero respaldos nativos regionales observados y PITR y protección de eliminación desactivados. No se acreditó restauración. Evitar cambios o gasto automático. La administración de Firebase Extensions termina el 31-03-2027. [M7.1](docs/plan-mantenimiento-tecplayacar.md#m71) propone transición antes del 15-03-2027 y conservar un único emisor por aviso. Sin autorización para implementar, enviar o retirar.

## Punto de reanudación

**Siguiente acción de Sistemas.** Tras [AGENTS](AGENTS.md), [README](README.md) e [IMP-2026-12-15-001](docs/implementation-log.md#imp-2026-12-15-001), contrastar el borrador con las constancias de los días 14 y 15. Resolver la propuesta sobre [A08.03](docs/matriz-seguimiento-mantenimiento.md#m0), el alcance de la recuperación y el calendario de correo. Revisar la [estimación](docs/evidencia-operativa-m0.md#evaluación-económica) frente a la facturación consolidada y acordar responsables de cada autorización.

Mantener el PR en borrador hasta revisar la consolidación. El [desglose de M1](docs/plan-mantenimiento-tecplayacar.md#subdivisiones-de-m1) y la transición M7.1 son planificación. M1.2 y M0.4 requieren un encargo posterior.
