# Estado vigente de Credenciales TUP

**Corte del 14 de diciembre de 2026 a las 16:19, America/Cancun.** Codex · Víctor TI · [IMP-2026-12-14-005](docs/implementation-log.md#imp-2026-12-14-005).

El objetivo es gestionar la credencial institucional desde la solicitud hasta la entrega y verificar su vigencia por QR. El responsable declara la aplicación concluida, en operación y bajo mantenimiento. **La versión efectivamente desplegada permanece sin comprobar.**

## Integración y base vigente

- **Fases 0 y 1 integradas.** Tras la revisión favorable de Sistemas, el [PR #1](https://github.com/victoryama-wq/credenciales-tup/pull/1) se integró por merge commit. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/1#issuecomment-7712402888) acredita padres `cdbeeaf92c9f1077815200e19bd0674a9da75ed7` y `5f69a2cdad1e4e5c20ce5f3bebcebe064e41c311`, árbol idéntico al autorizado y solo cinco Markdown. Se conservó la rama. No se desplegó la aplicación.
- **Fase 2 integrada.** Tras revisión favorable, el [PR #2](https://github.com/victoryama-wq/credenciales-tup/pull/2) se integró mediante el [merge de main](https://github.com/victoryama-wq/credenciales-tup/commit/40070de115cb13e72d4e80dc2de2277ead8969ec) `40070de115cb13e72d4e80dc2de2277ead8969ec`. El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/2#issuecomment-7712920704) verifica los dos padres y el árbol idéntico al SHA autorizado. El único commit revisado cambió cuatro Markdown. La rama se conserva. Sin CI configurada visible, sin controles ejecutados y sin despliegue.
- **Fase 3 integrada.** El [PR #3](https://github.com/victoryama-wq/credenciales-tup/pull/3) incorporó el [plan maestro](docs/plan-mantenimiento-tecplayacar.md) y la [matriz](docs/matriz-seguimiento-mantenimiento.md) de [Tecplayacar 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0). El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/3#issuecomment-7713664012) acredita el árbol autorizado y los cinco Markdown. Sin ejecución de CI ni despliegue.
- **Fase 4 · M0.1 integrado.** El [PR #4](https://github.com/victoryama-wq/credenciales-tup/pull/4) incorporó el [inventario](docs/evidencia-operativa-m0.md). El [recibo](https://github.com/victoryama-wq/credenciales-tup/pull/4#issuecomment-7714078140) acredita el árbol autorizado y los cinco Markdown. M0 sigue abierto. Sistemas gestiona M0.2 de manera independiente y falta M0.3.
- **M1.1 en revisión documental.** [Validación local](docs/validacion-base-m1.md) desde `main` local y remota en `53d326270d9d3cc24c264e403151d17df05a4ade`. M1 permanece abierto. M1.2 sin iniciar.
- **Base técnica.** Versión declarada 1.1.0. La etiqueta `v1.1.0` apunta a `d88f9ce`, 13 commits antes de la última revisión funcional de web y backend `cdbeeaf`. Los ocho commits siguientes, incluidos cuatro merges, solo modifican Markdown.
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

- **Resultados vigentes.** La [auditoría original](docs/auditoria-estandar-tecplayacar-0.2.0.md) y los indicadores se conservan. Hay 26 acreditados, 20 brechas, 21 pendientes y cinco no aplicables. El bloqueo de caché de Fase 2 se superó abasteciendo los paquetes desde el registro oficial.
- **M1.1.** Dos copias limpias reprodujeron 59 pruebas web y 35 de Functions sin fallos ni omisiones, ambas compilaciones y lint. Angular requiere la hoja pública Arvo para el build de producción y mantiene el aviso de 767,52 kB frente a 750 kB. El parser de lint queda fuera de su rango de soporte con TypeScript 6.0.3. [A01.04 permanece pendiente](docs/validacion-base-m1.md#criterios). Sin emulación, E2E ni validación operativa.
- **Entrega.** Rama `codex/m1-1-entorno-reproducible-validacion-base`. [Registro de M1.1](docs/implementation-log.md#imp-2026-12-14-005) y [PR de validación](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fm1-1-entorno-reproducible-validacion-base) para cotejar commit, push y controles posteriores al corte. Sin CI configurada en la base.
- **Pendientes operativos.** A08.03 sigue como brecha P2 hasta confirmar edición y custodios. A14.03 permanece pendiente P1. La [publicación del 24 de agosto](docs/evidencia-operativa-m0.md#publicaciones) no demuestra la presencia de las 15 funciones de septiembre. Sin constancia suficiente de versión activa, respaldo o restauración.

## Pendientes y riesgos

Las [cinco brechas y siete comprobaciones P1](docs/plan-mantenimiento-tecplayacar.md#prioridades) se concentran en M0 a M5. Quedan por identificar la versión operativa y la recuperación por servicio, demostrar el aislamiento integral y decidir el alcance de permisos, QR, eventos y exportaciones. La conciliación de cargas y las consultas acotadas deben preservar los trámites en curso. No se cerró ningún criterio por incluirlo en el plan.

## Punto de reanudación

**Siguiente acción de Sistemas.** Revisar el borrador de M1.1 desde [AGENTS](AGENTS.md), [README](README.md), [IMP-2026-12-14-005](docs/implementation-log.md#imp-2026-12-14-005), [resultados](docs/validacion-base-m1.md#resultados) y [matriz de M1](docs/matriz-seguimiento-mantenimiento.md#m1). Contrastar SHA, controles y límites antes de decidir sobre la [propuesta de M1.2](docs/validacion-base-m1.md#propuesta-de-ci).

Acordar el tratamiento de la hoja externa y del analizador de lint. Para emulación posterior faltan Java 21 o superior, binarios comprobados y control preventivo del destino en ambos SDK. Mantener el PR en borrador. Esperar autorización para integrar o iniciar otra actividad. La [conciliación de M0.2](docs/evidencia-operativa-m0.md#guía-para-m02) queda con Sistemas.
