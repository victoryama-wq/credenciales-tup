# Datos académicos vigentes en QR e impresión

## Regla acordada

Saeko es la fuente de licenciatura, cuatrimestre y estatus académico. No
sobrescribe el nombre de estudiantes existentes ni el nombre corregido en
una credencial. La solicitud conserva su información histórica; QR e impresión
consultan los datos académicos vigentes sin crear una nueva solicitud.

Esta regla sustituye la prioridad anterior de la carrera de la solicitud en
QR e impresión. La corrección administrativa de nombre publicada en la fase
anterior sigue operando sobre la solicitud seleccionada.

## Estatus admitidos

| Valor del sistema | Etiqueta | Nuevos trámites y vigencia QR |
| --- | --- | --- |
| `ACTIVE` | Activo | Permitidos, sujetos a las demás reglas de la credencial |
| `WITHDRAWN` | Baja | No permitidos |
| `GRADUATED` | Egresado | No permitidos |
| `SUSPENDED` | Suspendido | No permitidos |

El importador acepta estas etiquetas en español y sus equivalentes en inglés.
`Inactivo` se interpreta como Baja. No se agregaron estatus ni transiciones.
El estatus académico no es el estado de producción/entrega de la credencial:
una credencial puede seguir registrada como Entregada y dejar de ser vigente
por una baja académica.

## Importación

- Mismas columnas y validaciones de archivo; el correo identifica al perfil.
- Perfiles nuevos: se inicializan con nombre, matrícula y datos académicos.
- Estudiantes existentes: solo cambian `career`, `currentTerm`, `academicStatus`,
  su indicador derivado `active` y fechas técnicas de importación/actualización.
- Se preservan nombre, matrícula, tipo, origen y metadatos históricos.
- Lectura y actualización por bloques transaccionales de hasta 450 perfiles.
  Se impide cambiar el tipo de un estudiante existente durante la importación.
- Se mantiene el límite de 3000 filas y la auditoría de importación. Los bloques
  son independientes: una falla posterior no revierte los ya aplicados.
- No se modifican solicitudes, lotes, folios, QR ni correos. La importación
  histórica es una operación distinta y no cambia en esta fase.

## Consulta QR

- Nombre: solicitud, incluida cualquier corrección administrativa.
- Licenciatura y cuatrimestre: perfil actual, con respaldo por campo al dato
  de la solicitud cuando el valor del perfil no existe o está vacío.
- Etiquetas distinguen dato actual del registrado; también se distingue el
  estatus académico del estado de la credencial.
- Se utiliza el mismo QR. No hay incremento automático de cuatrimestre por fecha:
  se muestra lo último importado, que debe actualizar Control Escolar.

## Impresión administrativa

Desde el detalle se reutiliza **Imprimir credencial**, disponible cuando hay
folio y QR, incluso si está impresa, lista para entrega o entregada y vinculada
a un lote. La vista previa usa los datos académicos actuales. Al imprimir se
consulta otra vez el servidor; no se usa silenciosamente una copia en caché
si falla la conexión. La espera por lectura tiene límite de 15 segundos.

No se crea reposición, no se solicita comprobante, no se reabre el lote ni se
cambia el estatus. Tampoco se registra automáticamente una impresión física
por abrir el diálogo del navegador. La reposición iniciada por el estudiante
conserva su comprobante obligatorio.

La impresión por lote utiliza la misma prioridad de datos para solicitudes
pendientes, sin reimprimir las que ya fueron procesadas. Docentes, colaboradores,
reportes y datos históricos conservan su comportamiento.

## Validación y publicación

Las pruebas cubren preservación de identidad y metadatos, perfiles nuevos,
estatus, importación por bloques, lectura del mismo QR tras actualizar el
perfil, respaldo por campo, nombre corregido, vista previa, impresión individual
y por lote, ausencia de escrituras operativas, errores y límite de espera.
Se verifica también que una respuesta tardía no reemplace datos de una consulta
más reciente completada.

Resultado local: 59 pruebas frontend y 35 backend aprobadas, builds Angular y
Functions correctos, lint Functions y `git diff --check` sin errores. Persiste
la advertencia no bloqueante de bundle inicial: 767.52 kB frente a 750 kB.

Validar antes de publicar con las suites frontend y Functions, build Angular,
build/lint Functions y `git diff --check`. Esta fase requiere desplegar
`functions:verifyCredential`, `functions:importInstitutionalProfiles` y Hosting.
No necesita migración ni cambios de reglas o de la extensión de correo.

La comprobación con una cuenta real, importación autorizada y tarjeta física
queda como validación manual. No se modifican datos de estudiantes reales para
ejecutar las pruebas automatizadas.

## Inventario de esta entrega

Creados:

- `DATOS_ACADEMICOS_VIGENTES_2026-09-08.md`.
- `functions/test/saeko-academic-update.test.mjs`.
- `src/app/core/services/institutional-profile.service.spec.ts`.

Modificados:

- `README.md`, `SPEC.md` y `SDD.md`: reglas e instrucciones vigentes.
- `functions/src/index.ts`: importación académica selectiva y respuesta QR.
- `functions/test/career-request.test.mjs`: compatibilidad con la importación transaccional.
- `functions/test/verification-current-term.test.mjs`: datos académicos actuales y nombre preservado.
- `src/app/core/models/credential-request.model.ts`: campos opcionales de la consulta QR.
- `src/app/core/services/import-spreadsheet.ts`: instrucciones de la plantilla descargable.
- `src/app/core/services/institutional-profile.service.ts`: consulta de servidor con espera limitada.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts`: preparación académica
  de vista previa e impresión, protección de concurrencia y limpieza tras errores.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.html`: vista previa y
  explicación del alcance de importación.
- `src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.spec.ts`: regresiones
  de impresión individual, por lote, respaldo por campo y respuestas tardías.
- `src/app/features/verification/pages/credential-verification/credential-verification.component.ts`,
  `credential-verification.component.html` y `credential-verification.component.spec.ts`, en la misma
  carpeta: etiquetas actuales/registradas y distinción entre estatus académico y de credencial.

No se eliminan archivos ni se actualizan dependencias en esta entrega.

## Procedimiento de publicación autorizado

Base de esta fase: `7059a8aec5f69ec31767e3f19bad6e776cd632dd`, rama `main`.
Crear un único commit con los cambios y esta documentación, después de aprobar
pruebas, compilaciones, lint y revisión del diff. Subir a `origin/main` sin
reescribir historia. El commit que contiene este documento identifica la entrega.

Publicar primero el backend; solo si termina correctamente publicar Hosting:

```bash
firebase deploy --only functions:verifyCredential,functions:importInstitutionalProfiles --project credencial-tup --non-interactive
firebase deploy --only hosting --project credencial-tup --non-interactive
```

Al terminar, comprobar funciones activas, Hosting HTTP 200 y correspondencia
entre los archivos publicados y el build validado. Confirmar Git limpio y SHA
idéntico en GitHub. El SHA final y el resultado efectivo del deploy se informan
en el cierre de la publicación; este procedimiento no sustituye esa evidencia.
