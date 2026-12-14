# Validación base de Credenciales TUP

**Fase 4 · M1.1 · 14 de diciembre de 2026, 16:17, America/Cancun · [IMP-2026-12-14-005](implementation-log.md#imp-2026-12-14-005)**

[Entorno](#entorno) · [Reproducción](#reproducción) · [Resultados](#resultados) · [Emuladores](#emuladores) · [Criterios](#criterios) · [Propuesta de CI](#propuesta-de-ci)

**94 casos distintos aprobados, cero fallidos y cero omitidos** en dos ejecuciones completas sobre [`53d326270d9d3cc24c264e403151d17df05a4ade`](https://github.com/victoryama-wq/credenciales-tup/commit/53d326270d9d3cc24c264e403151d17df05a4ade), merge de M0.1. El primer intento web se detuvo antes de ejecutar casos por falta de resolución de localhost. La primera compilación Angular aislada tampoco pudo obtener una hoja de estilo pública. Se registraron los dos intentos y se repitieron los controles con los insumos necesarios. No se modificó el producto.

M1.1 establece una referencia local para [M1](plan-mantenimiento-tecplayacar.md#m1). Quedan abiertos el soporte de la herramienta de lint, la automatización, la validación integrada de permisos y el aislamiento con emuladores. [M0.2 y M0.3](evidencia-operativa-m0.md#continuidad-hacia-m1) siguen pendientes. M1.2 es una propuesta. El [estado vigente](../PROJECT_STATUS.md) determina el punto de reanudación.

## Entorno

| Elemento | Resultado verificado | Contraste |
| --- | --- | --- |
| Equipo | Ubuntu 26.04.1 LTS x86_64, Git 2.53.0 y Bubblewrap 0.11.1 | Dos extracciones temporales de Git, sin instalaciones previas en el checkout |
| Node.js y npm | 24.14.1 y 11.11.0 | Node 24 en [Functions](../functions/package.json), npm 11.11.0 en la [raíz](../package.json). La web no fija Node directamente |
| Angular | Core 21.2.9, CLI y build locales 21.2.8, Material y CDK 21.2.7 | `ng version` local. Material requiere CDK 21.2.7 y acepta core 21 o 22 |
| Web | TypeScript 5.9.3, RxJS 7.8.2, Zone.js 0.16.1, SDK Firebase modular 12.12.1 | Sin AngularFire directo. [Compatibilidad oficial de Angular 21](https://angular.dev/reference/versions) con Node 24, TypeScript desde 5.9 y anterior a 6, RxJS 7.8. El constructor instalado también exige TypeScript menor que 6 |
| Pruebas web | Vitest 4.1.5, jsdom 28.1.0, constructor `@angular/build:unit-test` | Entorno simulado de DOM. Chrome 159.0.8154.58 y Firefox 161.0.1-1 detectados por metadatos locales. No se abrieron navegadores |
| Backend | TypeScript 6.0.3, firebase-admin 13.8.0, firebase-functions 7.2.5, pruebas de Node 24.14.1 | Functions admite Admin 13. Compilador propio separado del web. Sin invocaciones a funciones desplegadas |
| Lint de Functions | ESLint 8.57.1, parser, plugin y typescript-estree de typescript-eslint 5.62.0 | Advertencia de soporte de TypeScript detallada abajo. La web carece de script de lint |
| Emulación | Firebase CLI 15.38.1 local, compatible por su manifiesto con Node 24. Java ausente del PATH y sin JDK detectado en la ruta convencional | Solo versión y lectura de configuración local. La referencia 14.12.0 de M0.1 no acredita la sintaxis de la instalación actual |

Las 27 entradas directas web y 11 de Functions coincidieron con las versiones de ambos bloqueos npm v3 en las dos copias. La [ficha técnica](project-profile.md#versiones-reproducibles-desde-el-repositorio) conserva rangos y resoluciones del corte original.

## Reproducción

1. Extraer dos copias limpias mediante `git archive` del SHA indicado, en directorios temporales separados. Conservar sin cambios los cuatro archivos de entrada de la tabla. El proveedor de paquetes fue `https://registry.npmjs.org/`. Todas las 721 entradas web y 758 de Functions con URL apuntaban allí y tenían integridad declarada. Los recuentos incluyen dependencias opcionales de otras plataformas.
2. Ejecutar mediante `env -i` con PATH del Node seleccionado y binarios de sistema, HOME, TMPDIR y caché npm temporales, configuración npm de usuario y global vacía en rutas distintas, `CI=true` y `NG_CLI_ANALYTICS=false`. Sin credenciales, perfiles de nube, configuración Git ni directorio personal real. Montar en Bubblewrap el directorio temporal con escritura y herramientas de sistema, certificados y distribución de Node en lectura. Mantener los entornos de ejecución separados del checkout.
3. Para el abastecimiento usar red con resolución normal, caché temporal inicialmente vacía y scripts desactivados. Ejecutar en la raíz y, de forma independiente, dentro de `functions/`. Desactivar auditoría y financiación automáticas. Ningún fallo `ENOTCACHED` con el registro accesible.
4. Revisar los hooks antes de habilitarlos. No hay ciclo de instalación propio que publique. Los hooks instalados corresponden a utilidades Firebase, protobufjs y preparación o selección de binarios de Parcel, esbuild, lmdb, msgpackr y unrs-resolver. El script de publicación de Functions y los pasos previos de Firebase son independientes de los controles seleccionados y no se ejecutaron.
5. Para las instalaciones completas, inspección de pares, pruebas, compilación backend y lint usar `bwrap --unshare-all` sin compartir red. Comprobar ausencia de rutas de salida y resolución local de `localhost` en `/etc/hosts` mediante `127.0.0.1` y `::1`. Reutilizar la caché npm abastecida, sin imponer modo offline. Una descarga pendiente debe bloquear la ejecución aislada y revisarse antes de volver a abastecer.
6. Compilar la web en proceso separado sin credenciales. El [estilo existente](../src/styles.css) importa Arvo 400 y 700. Para las compilaciones satisfactorias se compartió red solo en este paso de ejecución, con resolución mediante archivos, sin resolutor DNS del sistema dentro del proceso y con una entrada temporal para `fonts.googleapis.com` además de localhost. Resolver la dirección antes de cada ejecución. Esta restricción de nombres no equivale a un cortafuegos por destino. No ejecutar pruebas ni abrir la aplicación en ese contexto.

### Comandos empleados

Los bloques presuponen los límites anteriores. No ejecutarlos sobre una instalación de trabajo. Las opciones de registro, financiación y auditoría también se fijaron en el entorno de npm.

**Abastecimiento desde la raíz de la primera copia**

```bash
npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=1
(cd functions && npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=1)
```

**Instalaciones completas en aislamiento**

En la primera copia se ejecutó la primera pareja y en la segunda, desde el mismo SHA, la segunda pareja.

```bash
npm ci --no-audit --no-fund --fetch-retries=0
(cd functions && npm ci --no-audit --no-fund --fetch-retries=0)
```

```bash
npm ci --engine-strict --strict-peer-deps --fetch-retries=0
(cd functions && npm ci --engine-strict --strict-peer-deps --fetch-retries=0)
```

**Inspección y controles sin red**

```bash
npm ls --all --json
(cd functions && npm ls --all --json)
./node_modules/.bin/ng version
./node_modules/.bin/tsc --version
(cd functions && ./node_modules/.bin/tsc --version && ./node_modules/.bin/eslint --version)
npm test -- --watch=false
(cd functions && npm run build)
(cd functions && npm run lint)
(cd functions && npm test)
```

La inspección de versiones se realizó en la primera copia. Repetir las suites y compilaciones en la segunda. Registrar el código de salida por control y revisar el campo `problems` de npm incluso con salida cero. `npm test` en Functions vuelve a compilar antes de `node --test test/*.test.mjs`. Como diagnóstico adicional, en la primera copia se repitió lint en una pseudoterminal con `script -qec 'npm run lint' /dev/null` dentro de Functions.

**Compilación web con hoja pública disponible**

```bash
npm run build -- --configuration production
```

### Integridad

Las 118 rutas versionadas de cada extracción se compararon byte a byte con la base antes de editar la documentación. Ninguna cambió. La tabla conserva los SHA-256 de los insumos originales en ambas ejecuciones.

| Archivo | SHA-256 |
| --- | --- |
| [package.json](../package.json) | `92f8b8cf9d40f4229b8326179edd527fe09133bd08162eb5a04a423ab3487909` |
| [package-lock.json](../package-lock.json) | `ee9f239154c3081e4ea4569cb0a3ae2f6a9e38362c5a524aded957491f449b5a` |
| [functions/package.json](../functions/package.json) | `a801e90f1d00d82e961ce9bfd83a2b920aef60fe9257a43f4ac663a00ee98634` |
| [functions/package-lock.json](../functions/package-lock.json) | `c346655a575ab0e448f127408e29ddfe1c6ab3d9bd0b3c25a6d48531bedd78e8` |

## Resultados

### Instalación y pares

- Se instalaron 599 paquetes web y 734 de Functions. Ambos proyectos terminaron correctamente tanto en la instalación ordinaria como en la estricta. Los dos árboles de cada proyecto coincidieron al normalizar únicamente la ruta absoluta de la copia en el JSON de npm.
- Se contrastó cada versión instalada con su entrada del bloqueo. Para cada dependencia par declarada se buscó la instalación resoluble desde el paquete y se evaluó el rango con `semver`. Se comprobaron 111 relaciones web y 38 de Functions sin incumplimientos. Quedaron fuera 28 y 11 relaciones opcionales ausentes respectivamente. No se usaron opciones para ignorar pares.
- `npm ls` terminó con código cero en ambos proyectos. La web informó cinco entradas `extraneous`, todas opcionales y presentes en el lock. Son `@emnapi/core`, `@emnapi/runtime`, `@emnapi/wasi-threads`, `@napi-rs/wasm-runtime` y `@tybys/wasm-util`. Las ramas opcionales WASM de Tailwind y Rolldown las referencian. En Linux x64 se instalaron los binarios de esa plataforma. El hallazgo se repitió en la segunda copia y no constituye un fallo de pares. Revisar cambios de este conjunto en M11.
- En Functions cada instalación completa emitió nueve avisos de obsolescencia para ocho combinaciones de nombre y versión. ESLint 8.57.1, glob 7.2.3 dos veces y 10.5.0, inflight 1.0.6, rimraf 3.0.2, node-domexception 1.0.0 y los paquetes de Humanwhocodes config-array 0.13.0 y object-schema 2.0.3. Evaluar por separado en M11. No se ejecutó una auditoría de vulnerabilidades ni se actualizaron paquetes.

### Comparación con el 8 de septiembre de 2026

La referencia es [Datos académicos vigentes](../DATOS_ACADEMICOS_VIGENTES_2026-09-08.md). Cada columna de ejecución describe una copia. Se cuentan 94 casos únicos, sin sumar historia ni repeticiones.

| Control | Septiembre, informado | Primera copia, resultado final | Segunda copia |
| --- | --- | --- | --- |
| Unitarias web | 59 aprobadas | 59/59 en 12 archivos | 59/59 en 12 archivos |
| Unitarias Functions | 35 aprobadas | 35/35 en cinco suites | 35/35 en cinco suites |
| Compilación web de producción | Correcta con aviso | Correcta con aviso | Correcta con aviso |
| Paquete inicial | 767,52 kB | 767,52 kB | 767,52 kB |
| Compilación TypeScript de Functions | Correcta | Salida 0 | Salida 0 |
| Lint de Functions | Correcto | Salida 0 | Salida 0 |

- **Web**. En el primer intento Vitest no pudo resolver `localhost` y terminó antes de ejecutar las pruebas. Se añadió la resolución de bucle local solo en el entorno temporal. Después, cero fallos y cero omisiones. Cinco mensajes por ejecución advierten que el SDK está configurado para Auth Emulator. Esos mensajes no demuestran que el emulador esté en marcha.
- **Producción Angular**. El intento sin red falló al incorporar la hoja externa de Arvo. No se desactivaron optimizaciones. Con el recurso disponible se obtuvo una transferencia inicial estimada de 201,73 kB. El tamaño bruto excede en 17,52 kB el aviso de 750 kB y queda bajo el límite de error de 1,5 MB. Sin avisos adicionales de estilos por componente, con umbrales de 4 y 8 kB en [angular.json](../angular.json).
- **Backend**. Los [casos existentes](../functions/test) emplean dobles de operaciones de Firestore y lógica de lotes en memoria. Se cargó código local de Functions sin credenciales ni ruta de salida. Cero fallos, omisiones, cancelaciones o casos pendientes. El alcance excluye comunicación con servicios reales.
- **Lint**. En ejecución sin terminal no aparecieron diagnósticos. En pseudoterminal el mismo [lint](../functions/.eslintrc.js) terminó con salida 0 y el analizador advirtió que admite TypeScript `>=3.3.1 <5.2.0`. Functions utiliza 6.0.3. Este límite interno de typescript-estree 5.62.0 no se detecta como conflicto de pares en npm. El resultado local no prueba soporte oficial de esa combinación. Evaluar opciones compatibles en M11 antes de exigir el control como garantía de compatibilidad.

### Repetibilidad de las salidas

Se compararon todos los archivos generados. Ambas copias fueron idénticas byte a byte en los dos directorios. Para reproducir cada huella de conjunto, ordenar las rutas relativas por nombre, concatenar por archivo su SHA-256 hexadecimal, dos espacios, ruta relativa con barras y salto LF, y calcular SHA-256 del texto UTF-8 resultante.

| Salida local | Archivos | Huella de conjunto |
| --- | ---: | --- |
| `dist/` | 34 | `b7ac0e318534b3bb4c7bcc6af416a5475a8260e109b12e09990d356a48521e27` |
| `functions/lib/` | 4 | `a527c8d3ab730e80741604fcc41fa6d1a5d122dba4f60a89548639ef07917106` |

Es una comparación entre dos compilaciones del mismo día y equipo. La hoja externa puede variar. La coincidencia de tamaño con septiembre no identifica el artefacto de entonces ni la versión en servicio. No se publicaron binarios.

## Emuladores

Solo inspección. El [cliente](../src/app/core/firebase/firebase.client.ts) conecta a `127.0.0.1` si no está en producción y `useEmulators` está activo. [Desarrollo](../src/environments/environment.ts) y [producción](../src/environments/environment.prod.ts) comparten el identificador institucional. La compilación de producción sustituye el archivo y desactiva las conexiones locales. No abrir esa salida para pruebas contra datos.

| Componente en [firebase.json](../firebase.json) | Puerto | Requisito o límite |
| --- | ---: | --- |
| Authentication | 9099 | Cliente configurado. Confirmar también el destino de Admin Auth y usar identidades ficticias |
| Firestore | 8080 | Base por defecto. Requiere Java y reglas locales. Faltan casos de autorización real del SDK cliente |
| Storage | 9199 | Requiere Java para reglas. El [backend](../functions/src/index.ts) fija un bucket institucional. Comprobar sustitución o contención antes de cualquier operación |
| Functions | 5001 | Node 24, región us-central1. El script local de servicio arranca solo Functions. No garantiza emulación de sus dependencias |
| UI | 4000 | Habilitada y en modo de proyecto único. No verifica por sí sola el destino de los SDK |

La [CLI 15.38.1 exige Java 21 como mínimo](https://github.com/firebase/firebase-tools/blob/v15.38.1/src/emulator/commandUtils.ts#L656) para los objetivos que requieren Java. Se comprobó el límite y los objetivos Firestore y Storage en la instalación local. No se detectó caché de emuladores en la ruta habitual. No se descargaron ni arrancaron emuladores. El ajuste de Node es compatible por rango, pero falta probar CLI, binarios y conjunto en ejecución.

**Condiciones para el ensayo futuro**. Sistemas debe autorizar el entorno. Verificar los binarios y un proyecto ficticio explícito. Comprobar cliente, Admin SDK y destinos de Auth, Firestore, Storage y Functions, incluidas las variables de emulador y el bucket efectivo. Revisar `firebase.json`, `.firebaserc`, los dos entornos, el cliente, `functions/src/index.ts` y el lanzador de pruebas antes de decidir cambios. Desactivar toda salida externa de los ensayos, evitar credenciales y simular el transporte de correo. Exigir aborto previo al primer acceso ante cualquier destino ausente o ajeno. No basta con configurar solo el frontend ni con el éxito de pruebas con dobles.

## Criterios

El [seguimiento de M1](matriz-seguimiento-mantenimiento.md#m1) conserva los nueve criterios y el dictamen original de la [auditoría](auditoria-estandar-tecplayacar-0.2.0.md#matriz). M1.1 cubre directamente la reproducción local y aporta evidencia parcial de los límites de aislamiento y automatización. Se incluye la revisión del merge como conservación del control de integración.

| ID | Estado vigente | Alcance comprobado y decisión |
| --- | --- | --- |
| A01.04 | P · P2 | Objeto principal. Superado el bloqueo de caché. Instalaciones estrictas, pares declarados y dos compilaciones por proyecto satisfactorias. Se conserva **pendiente** la aceptación conjunta de los árboles por el soporte sin resolver entre el analizador y TypeScript de Functions. La compatibilidad del conjunto Angular sí fue comprobada. Reevaluar con M11 y evidencia del soporte del lint |
| A13.02 | B · P1 | Las suites existentes cubren lógica y dobles. Sigue faltando prueba integrada de permisos positivos y negativos en cliente, reglas y servidor |
| A13.03 | B · P2 | Sin recorridos E2E reales en esta actividad |
| A14.01 | C · P3 | Conservación mediante revisión de banderas, sustitución de entornos y cuatro conexiones. Sin modificación del destino |
| A14.02 | P · P1 | Pruebas unitarias sin red y sin credenciales. Falta demostrar el rechazo preventivo de un destino incorrecto en integración con datos |
| A14.04 | N | No se compartió ningún canal de vista previa |
| A15.01 | B · P2 | Base local reproducida. Sin ejecución CI ni comprobación de bloqueo ante fallos |
| A15.02 | C · P3 | [Recibo del PR #4](https://github.com/victoryama-wq/credenciales-tup/pull/4#issuecomment-7714078140) con SHA autorizado y árbol verificado |
| A15.03 | N | No hay workflow. Revisar aplicabilidad al proponer acciones concretas |

Se mantiene el universo de 72 criterios, con 67 aplicables, 26 acreditados, 20 brechas, 21 pendientes y cinco no aplicables. Sin excepción nueva. La revisión de herramientas no altera retrospectivamente la [evidencia V2 y V4](auditoria-estandar-tecplayacar-0.2.0.md#evidencia).

## Propuesta de CI

**M1.2 requiere autorización posterior.** Se contrastaron en lectura el [workflow de Indicadores Academia](https://github.com/victoryama-wq/indicadores_academia/blob/13b88c0be7446d561193c04c6ea83bf82e7e01ba/.github/workflows/ci.yml), su [validación Linux](https://github.com/victoryama-wq/indicadores_academia/blob/13b88c0be7446d561193c04c6ea83bf82e7e01ba/docs/VALIDACION-LINUX.md) y su [configuración de Playwright](https://github.com/victoryama-wq/indicadores_academia/blob/13b88c0be7446d561193c04c6ea83bf82e7e01ba/playwright.config.ts). Los tres objetos locales coincidían con esa revisión remota. Son reutilizables la fijación de Node 24.14.1, instalación por bloqueo, separación del navegador, trazas al fallar y retención limitada. Su Node 22 para otra función, Edge y sus pruebas específicas no determinan las versiones ni los navegadores de TUP.

| Control propuesto | Preparación local | Condición para automatizar |
| --- | --- | --- |
| Documentación | Disponible | Contrastar diferencial, enlaces, 72 IDs, indicadores e integridad. No requerir navegador para cambios solo documentales |
| Instalación y pares | Reproducida en ambos proyectos | Dos trabajos independientes con Node 24.14.1, npm 11.11.0 verificado y sus propios bloqueos. Cachear paquetes de npm por sistema, arquitectura, Node, npm y huella del lock. Evitar compartir `node_modules`. Comprobar caché fría y caliente y revisar anomalías además del código de salida |
| Unitarias web | 59 casos | Sin watch, localhost resoluble y ejecución sin acceso a servicios. Registrar fallos, omisiones y cambios de recuento, sin forzar un número fijo |
| Producción Angular | Repetida con acceso a Arvo | Resolver primero la obtención controlada de la hoja pública o aprobar otra estrategia reproducible. No omitir optimización. Conservar tamaño, transferencia y avisos. Fallar al superar los límites de error. Tratar aumentos de tamaño como asunto de revisión |
| Backend | Compilación y 35 casos reproducidos | Ejecutar dentro de Functions. Separar resultados de compilación y pruebas, sin ocultar la recompilación del script |
| Lint | Ejecutable con limitación | Registrar estado del parser aunque la terminal no lo muestre. Visibilizar errores de lint y mantener el soporte de TypeScript como pendiente explícito |
| Emuladores y E2E | Bloqueados para integración | Preparar Java 21, emuladores y control de destino antes de probar reglas. Incorporar posteriormente navegador con datos sintéticos y correo simulado. Separar comprobación física de tarjetas |

**Diseño para revisión.** Ejecutar sobre PR a main y verificar después el SHA integrado. Fijar las acciones por SHA tras revisión y otorgar solo lectura de contenido, sin persistir credenciales de checkout ni pasar secretos, permisos de escritura o identidad de despliegue a los trabajos. Separar abastecimiento y ejecución. El trabajo de validación no publica servicios. Emitir un resultado estable que diferencie fallo de producto, infraestructura indisponible, omisión y éxito. No aceptar cancelaciones ni bloqueos como aprobación.

**Evidencia y protección.** Asociar SHA, versiones, huellas, pruebas y advertencias a un resumen saneado. Proponer siete días para informes temporales, sujeto a decisión de Sistemas. En E2E, conservar trazas revisadas solo ante fallos y con datos ficticios. Excluir binarios de despliegue, archivos de entorno y logs crudos. Empezar con controles informativos. Antes de exigirlos en main, demostrar un caso válido y un fallo controlado sin publicación, validar recuperación de la política anterior y acordar revisiones y permisos por separado. No se crearon workflows ni se modificaron protecciones.
