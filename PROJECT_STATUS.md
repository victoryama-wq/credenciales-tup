# Estado vigente de Credenciales TUP

**Corte de diagnóstico del 14 de diciembre de 2026 a las 14:00, America/Cancun.** Codex · Víctor TI · [IMP-2026-12-14-001](docs/implementation-log.md#imp-2026-12-14-001).

El objetivo es gestionar la credencial institucional desde la solicitud hasta la entrega y permitir verificar su vigencia por QR. El responsable declara la aplicación concluida, en operación y bajo mantenimiento. La inspección acredita el contenido de Git. **La versión en producción sigue sin comprobarse.**

## Alcance y base comprobada

- **Adopción documental.** En las fases 0 y 1 del proyecto se adoptó el protocolo de continuidad de [Tecplayacar Webapp Standards 0.2.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/aa81fbd97a833379107087ca81151764bc3c1cf0), commit `aa81fbd97a833379107087ca81151764bc3c1cf0`. Instrucciones, ficha, seguimiento y navegación listos para revisión. Auditoría integral de cumplimiento técnico y funcional sin iniciar.
- **Base de aplicación.** [main en GitHub](https://github.com/victoryama-wq/credenciales-tup/commit/cdbeeaf92c9f1077815200e19bd0674a9da75ed7), `cdbeeaf92c9f1077815200e19bd0674a9da75ed7`, coincide con la base local y `origin/main` al corte. La rama predeterminada es `main`. El manifiesto y el bloqueo raíz indican **1.1.0**. La etiqueta `v1.1.0` apunta a `d88f9ce`, 13 commits antes de esa base. Se conserva la versión.
- **Entrega documental.** Rama `codex/adopcion-estandar-tecplayacar-documental`. La carpeta inicial estaba vacía. Tras clonar, el árbol y el índice estaban limpios. Al comprobar la base durante la redacción había cambios propios sin preparar en README, AGENTS y la ficha. Este estado y la bitácora completan el diferencial de cinco Markdown.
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

Los [comandos disponibles](docs/project-profile.md#entornos-y-controles-disponibles) incluyen pruebas y compilación web, pruebas, lint y compilación de Functions. Los resultados anteriores son históricos. La [bitácora](docs/implementation-log.md#imp-2026-12-14-001) identifica los controles documentales de esta entrega. No se ejecutaron pruebas funcionales.

Al corte de redacción, el commit, la publicación y el borrador estaban pendientes. Para verificar el resultado posterior, consultar el commit de la entrada y los [PR de la rama](https://github.com/victoryama-wq/credenciales-tup/pulls?q=is%3Apr+head%3Acodex%2Fadopcion-estandar-tecplayacar-documental) y comparar sus SHA. GitHub no mostró workflows, ejecuciones de Actions ni controles para la base. La integración queda fuera del encargo. El despliegue no aplica.

## Pendientes de evaluación

Prioridades preliminares para una revisión posterior. Cada fila distingue una observación de lo que aún se necesita comprobar. No se aplicaron correcciones técnicas.

| Prioridad y evidencia | Observación e impacto potencial | Recomendación y comprobación pendiente |
| --- | --- | --- |
| Alta · [verifyCredential](functions/src/index.ts) y [SPEC, sección 12](SPEC.md) | La respuesta pública de una credencial encontrada incluye identidad y campos académicos aun sin vigencia. La afirmación genérica sobre ausencia de datos sensibles requiere revisión. | Acordar qué campos necesita cada resultado de verificación. Contrastar respuesta y pantalla para perfiles ficticios activos e inactivos y sin perfil. Falta el criterio institucional de minimización. |
| Alta · [reglas](firestore.rules), [Storage](storage.rules) y [sesión](src/app/core/services/auth.service.ts) | Los permisos dependen de las declaraciones de sesión. No hay evidencia suficiente sobre la retirada de acceso durante una sesión ni sobre el aislamiento entre cuentas. Un acceso residual afectaría archivos y solicitudes. | Verificar con emuladores denegaciones por titular y rol, cambio de cuenta y revocación. Confirmar vigencia, retención y alcance autorizado de las exportaciones. |
| Alta · [datos académicos](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md) y [Functions](functions/src/index.ts) | Una importación por bloques puede quedar parcial. La vigencia del QR y la impresión dependen del último perfil importado. | Acordar frecuencia y responsable de conciliación. Comprobar con datos ficticios la recuperación tras un bloque fallido y la evidencia de respaldo disponible. |
| Media · [SPEC, sección 7](SPEC.md), [SDD, secciones 4 y 15](SDD.md) y [panel](src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts) | SPEC describe históricos entregados y el resumen de riesgos del SDD menciona solo CSV. El código acepta impresas y entregadas, CSV y XLSX. Un estado vacío se interpreta como entregada. | Validar con Sistemas el tratamiento de estados vacíos y armonizar las guías en una revisión autorizada. Confirmar los casos de importación histórica aún impresa. |
| Media · [portal](src/app/features/student/pages/student-dashboard/student-dashboard.component.ts) y [reglas de archivos](storage.rules) | La interfaz acepta 10 MiB exactos y Storage exige menos. Un comprobante en el límite podría fallar tras seleccionarlo. | Probar los valores contiguos al límite con archivos sintéticos. Confirmar el criterio deseado antes de unificar mensajes y validaciones. |
| Media · [solicitudes](src/app/core/services/credential-request.service.ts), [lotes](src/app/core/services/print-batch.service.ts) y [presupuestos](angular.json) | El panel escucha colecciones sin límite explícito. Pueden crecer lecturas y tiempo de carga. En septiembre se reportaron 767.52 kB iniciales frente a 750 kB de aviso. | Medir por separado lecturas con volumen representativo y tamaño de una compilación reproducible. Confirmar el impacto antes de proponer paginación u optimización. |
| Media · [lotes](CAMBIOS_LOTES_IMPRESION_2026-08-24.md), [nombre](CORRECCION_NOMBRE_CREDENCIAL_2026-09-08.md) y [datos vigentes](DATOS_ACADEMICOS_VIGENTES_2026-09-08.md) | Siguen sin recibo las validaciones autenticadas de lotes, QR, corrección en móvil y alineación física. Una simulación del diálogo no demuestra la calidad de la tarjeta. | Localizar evidencia saneada de publicación por servicio y de las verificaciones manuales. Si falta, planificar pruebas aisladas con tarjeta ficticia. Confirmar transiciones, auditoría y entrega de avisos. |
| Media · [auditoría](AUDITORIA_MODULOS_2026-06-01.md) e [informe de agosto](CAMBIOS_LOTES_IMPRESION_2026-08-24.md) | Se recomendaron evaluar App Check, revisar errores de correo y atender un aviso de versión de Functions. No consta su resolución. Podrían afectar protección, notificaciones o mantenimiento. | Confirmar aplicabilidad actual, seguimiento del correo y compatibilidad del SDK bloqueado antes de programar intervenciones separadas. |

## Punto de reanudación

**Sistemas debe revisar** el borrador documental dirigido a `main`. Leer [AGENTS](AGENTS.md), [README](README.md), [IMP-2026-12-14-001](docs/implementation-log.md#imp-2026-12-14-001) y la [ficha](docs/project-profile.md). Contrastar la base, el SHA remoto de la rama, los cinco archivos Markdown y los controles del PR. Confirmar que los límites de evidencia y pendientes reflejan la operación conocida.

El cierre de la revisión requiere dejar constancia de la conformidad documental de Sistemas o de ajustes concretos. Si falta el borrador, revisar primero el recibo de publicación y el estado de Git. Mantener el PR en borrador sin integración automática. Esperar nuevas instrucciones antes de iniciar la auditoría o intervenir la aplicación.
