# CI de Credenciales TUP

M1.2 · [Tecplayacar 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac) · [Workflow](../.github/workflows/ci.yml) · [Seguimiento](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05).

## Contrato

Cuatro trabajos independientes en Ubuntu 24.04 x64 estándar. Cada apertura, reapertura o sincronización de PR dirigido a `main` incluye borradores. Un push a `main` tiene su propia ejecución. Una revisión más reciente cancela las anteriores de ese PR. La publicación de otras ramas por sí sola no dispara CI. El SHA de PR señala la candidata y `GITHUB_SHA` la combinación temporal que GitHub prueba con la base. Comparar árbol y padres con los de la candidata. Registrar ambos SHA, evento, intento, URL y tiempos. La validación de un push a main solo se observa después de integrar.

| Trabajo | Controles y límite |
| --- | --- |
| Validación documental · 5 min | Git, espacios frente al primer padre, pruebas del validador, continuidad, rutas, anclas y cuatro cortes. Python estándar, sin consultas de enlaces web |
| Validación Angular · 20 min | Instalación, árbol, pruebas unitarias sin observación continua, build de producción y salida de tamaño y presupuestos del CLI. Distinguir el paquete de pruebas del productivo |
| Validación Cloud Functions · 15 min | Instalación y árbol independientes, TypeScript, ESLint y `npm test` desde Functions. Este último vuelve a compilar antes de Node Test Runner |
| Validación Firebase Emulator Suite · 15 min | [M1.3](validacion-emuladores.md). Preparar herramientas y dependencias, compilar en aislamiento y comprobar dos ciclos en Compose |

**Revisión de acciones del 16-12-2026.** Se cotejaron las etiquetas oficiales con Git y los commits con la API de GitHub (firmas verificadas), entradas y runtime Node 24. [checkout v7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) obtiene el código sin persistir credenciales. [setup-node v7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) selecciona Node 24.14.1 y restaura paquetes de npm por plataforma, arquitectura y hash del lock en Angular y Functions. Revisar SHA y permisos en cada actualización. Solo `contents: read`. Sin secretos operativos, escritura, OIDC, eventos privilegiados, despliegue o publicación de artefactos. Revisar cualquier modificación del propio workflow en PR público. No ejecutar entradas de títulos o ramas como shell.

## Reproducción local

Usar una copia desechable limpia del SHA en Linux x64 con Bash, Python 3.10+, Git, Node 24.14.1 con npm 11.11.0 y Bubblewrap con espacios de nombres permitidos. Los controles Node extraen el índice en un temporal. Un archivo sin añadir no se incluye. La validación documental lee la copia de trabajo de los archivos versionados. En Actions se usa Docker del ejecutor con la imagen oficial Node 24.14.1 bookworm-slim linux/amd64 fijada por el digest del manifiesto. Para probar esa misma vía localmente usar `CI_DOCKER=1` con Docker disponible. Se conserva la vía local de Bubblewrap para equipos sin acceso al daemon.

```bash
git status --short --branch
git diff --check
git diff --cached --check
python3 -I -B -m unittest discover -s scripts/ci -p 'test_*.py' -v
python3 -I -B scripts/ci/documents.py
bash scripts/ci/node.sh angular
bash scripts/ci/node.sh functions
```

Para repetir con caché local fría definir `npm_config_cache` con un directorio temporal vacío distinto por proyecto. Reutilizar esos mismos directorios para el ensayo caliente. No limpiar la caché ajena. En Actions revisar el resultado de restauración de setup-node y el guardado posterior. Una coincidencia de caché no sustituye `npm ci` ni garantiza cero transferencias. Registrar tiempos por trabajo sumando segundos de ejecución, sin confundirlos con tiempo transcurrido en paralelo o factura.

## Aislamiento y límites

[Ejecutor](../scripts/ci/node.sh) y [sonda](../scripts/ci/network.mjs). El abastecimiento admite únicamente entradas con integridad y origen npm público en el lock y ejecuta `npm ci --ignore-scripts` sin auditoría, sin configuración de usuario y con entorno mínimo. Las descargas necesitan red. La instalación estricta con scripts usa `npm ci --offline --engine-strict --strict-peer-deps` en un espacio de red nuevo, con acceso a la caché de paquetes. Verificar las huellas de ambos manifiestos y bloqueos y las versiones directas. [Control de dependencias](../scripts/ci/dependencies.mjs) exige éxito de `npm ls --all` y revisa problemas, con la excepción documentada de cinco opcionales WASM identificados en [M1.1](validacion-base-m1.md#resultados) solo para la web y en su versión del lock.

Las pruebas, inspección del árbol, lint y compilación del backend no comparten red con el anfitrión. Cada proceso comprueba que solo existe `lo`, que no hay ruta IPv4/IPv6 a direcciones de documentación (sin enviar paquetes) y que se puede abrir y aceptar una conexión TCP por localhost. Ante fallo de preparación o de la sonda se interrumpe el trabajo. En CI se usa `--network none`, [identidad según el motor](validacion-emuladores.md#selección-del-motor-e-identidad), sin capacidades, con `no-new-privileges`, copia temporal de fuentes y contenedor desechable sin montar el socket Docker. Sin credenciales ni sockets de servicio del anfitrión. Usar dobles y datos ficticios. El aislamiento de las unitarias no acredita destinos de los SDK, permisos, emuladores ni el aborto de una integración mal dirigida.

Tras el abastecimiento, solo el build Angular de producción tiene salida externa dentro de estos controles para obtener la hoja pública de Arvo. Se fija una dirección pública de `fonts.googleapis.com` en hosts. En Docker se usa red bridge con DNS dirigido al loopback del contenedor y en Bubblewrap solo resolución por archivos. El límite de nombres no es un cortafuegos por IP. No se afirma ausencia de todo tráfico del ejecutor. Distinguir dependencias de red de fallos del producto. No desactivar controles ni cambiar presupuestos para superar bloqueos. M11 conserva la revisión del parser 5.62.0 (rango interno de TypeScript desde 3.3.1 hasta antes de 5.2.0) frente a TypeScript 6.0.3. El aviso se emite incluso sin terminal. Registrar advertencias de instalación y tamaño aunque el proceso termine con éxito.

## Seguimiento reproducible

El [validador](../scripts/ci/documents.py) comprueba los enlaces Markdown en línea a rutas versionadas y anclas de títulos simples. No comprueba destinos remotos, HTML arbitrario o toda la gramática Markdown. Conserva huellas SHA-256 de la auditoría y del tramo de la matriz entre M0 y el seguimiento posterior (sin blancos finales). Las huellas protegen contra cambios accidentales. Revisar independientemente cualquier cambio del propio validador. Para cada corte posterior añadir movimientos al final de la tabla, uno por ID y registro IMP, con estado anterior efectivo, estado nuevo, prioridad y referencia a evidencia o motivo de N. No editar la historia para mejorar un porcentaje. Recalcular el plan con la salida, actualizar paquetes y prioridades, estado y bitácora juntos. Los [casos ficticios](../scripts/ci/test_documents.py) incluyen transición futura, duplicados y denominadores erróneos.

Para M1.7 enlazar desde la evidencia del movimiento el registro saneado con clave de vista, perfil, estado y variante del [plan](plan-mantenimiento-tecplayacar.md#m17). No exigir ni adjuntar capturas hoy. El validador no sustituye revisión de interacción, licencias, exposición de datos ni dictamen de Sistemas. Antes de cualquier modificación visual se requiere revisión conjunta de capturas de cada módulo y autorización del alcance, incluidos consumidores compartidos.

## Evidencia de ejecuciones

Se verificaron los padres y la igualdad del árbol entre cada candidata y la combinación temporal con `14f82eb66f4df973ea88d223a6801e4e2ce6d0b5`. Estos SHA de prueba se refieren a GitHub Actions en el [PR #8](https://github.com/victoryama-wq/credenciales-tup/pull/8). No son commits integrados en main.

| Ejecución | SHA de rama → SHA probado | Documental | Angular | Functions | Caché npm |
| --- | --- | --- | --- | --- | --- |
| [Preparación inicial](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49865535121) | `43115392fd486b114e8cb15d1b2ae05d59d42a12` → `d353b58af574181cdfe189e936a4a574b51b9911` | Fallo previsto, 11 s | Bloqueo, 27 s | Bloqueo, 31 s | Sin restauración en ambos |
| [Fallo aislado](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49866036897) | `d70afefe8b7ef9f6e29e7539d33e932072efa4c1` → `ecf023fd8aeadecda83c4ed98f954d0f596cc691` | Fallo previsto, 4 s | Pasa, 62 s | Pasa, 43 s | Fría en ambos, guardado por lock |
| [Recuperación](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49866358854) | `89536b90d64301ea125c3980d379e94f29145446` → `b7e163a24a6d70ea515fd07342f273f02c479c61` | Pasa, 4 s | Pasa, 67 s | Pasa, 43 s | Dos coincidencias exactas |

1. El [enlace ficticio](https://github.com/victoryama-wq/credenciales-tup/commit/43115392fd486b114e8cb15d1b2ae05d59d42a12) a `#prueba-negativa-m12` disparó el rechazo previsto tras nueve pruebas del validador aprobadas. Bubblewrap falló al configurar loopback en los ejecutores (`RTM_NEWADDR`). Ninguna suite de aplicación se ejecutó en ese intento. Se mantuvo la denegación de salida.
2. El [cambio de aislamiento](https://github.com/victoryama-wq/credenciales-tup/commit/d70afefe8b7ef9f6e29e7539d33e932072efa4c1) usó [Node oficial](https://hub.docker.com/_/node) `24.14.1-bookworm-slim`, manifiesto linux/amd64 `sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008` cotejado con el registro e imagen observada. El control de enlaces volvió a fallar por la misma ancla. Las suites independientes completaron las 59 pruebas Angular y 35 backend con cero fallos y omisiones.
3. La [corrección](https://github.com/victoryama-wq/credenciales-tup/commit/89536b90d64301ea125c3980d379e94f29145446) retiró únicamente el enlace de prueba. Se aprobaron 9 casos del validador, las comprobaciones del expediente y 59 + 35 unitarias sin fallos ni omisiones. Instalaciones estrictas, dependencias, compilaciones y lint correctos. Las cachés restauradas coinciden con las guardadas. La duración no demuestra aceleración. Los primeros tres intentos acumularon 292 s de trabajo (4 min 52 s). Consultar el PR para el SHA final, nuevas pruebas y consumo agregado.

En los dos últimos ensayos el paquete inicial de producción fue de 767,57 kB, 17,57 por encima de 750 kB. La referencia local fue 767,52 kB. No se ha aislado la causa de la diferencia. Se mantuvieron el aviso de soporte de M11, los presupuestos y las huellas de ambos locks. Los registros de permisos muestran lectura de contenido y metadatos, checkout sin persistencia y los dos SHA de acciones revisados. Las sondas validaron loopback sin ruta externa antes de cada control aislado. No hubo despliegue observado. La ausencia de acceso operativo se sustenta en el alcance, entorno y aislamiento de los procesos, sin inspección de tráfico de terceros ni de registros productivos.

**Recuperación.** Si se requiere retirar la CI, revisar y revertir solamente el diferencial de M1.2 en un PR autorizado, preservando bitácora, evidencias y aplicación. Una modificación del mecanismo debe volver a demostrar fallo y recuperación.

## Integración de M1.2

[Recibo #8](https://github.com/victoryama-wq/credenciales-tup/pull/8#issuecomment-7784815254) del 16-12-2026. Sistemas acepta A15.01 y A15.03 con evidencia de PR, incluidas [11 pruebas documentales, 59 web y 35 backend](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49867131410), rechazo controlado, recuperación, cachés fría y caliente y aislamiento de unitarias. El merge `867ec93e39d5b2d04e37838c05a6244aecf15d2b` conserva exactamente el árbol revisado. Sin despliegue.

El [push de main](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49896890975) disparó los tres trabajos. Pasó documentación. Angular y Functions se detuvieron en la descarga de Node por rechazo de autenticación o límite de intentos de Docker Hub. Persistió hasta el [intento 5](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49896890975/attempts/5). No llegaron a pruebas. El contraste local de las 105 sobre ese mismo merge pasó. Mantener separadas ambas evidencias.

En M1.3 los tres consumidores de Docker usan [configuración efímera de descarga](../scripts/ci/image.sh) sin sesión del ejecutor. Si falla el origen, el único segundo origen es `mirror.gcr.io/library/node` con idéntico digest, contrastado en ambos registros. Si falla también, se detiene el trabajo. El [primer ensayo del PR #9](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49899156466) pasó por la vía primaria. La comprobación posterior se detalla a continuación.

## Integración de M1.3

[Recibo #9](https://github.com/victoryama-wq/credenciales-tup/pull/9#issuecomment-7787054844) · 16-12-2026. La [CI del PR](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49911202794) validó la combinación temporal `b92a11d147bb431459d8c5633ee72ae328505360`. El merge `f535dbc465d3db0a7f45e4fbcf993b5654c40873` tiene por padres `867ec93e39d5b2d04e37838c05a6244aecf15d2b` y `509aa19f462bd7398e13245891e1f033fcb57ba2`. Árbol idéntico al de la rama autorizada y al de la prueba previa, `912178ed7185f69cf66268ae25d177945934c891`. Rama original conservada.

El [push en main](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643) validó directamente el merge al primer intento, sin despliegues. **Recuperada la CI de main y cerrado M1.3.** La incidencia del push anterior permanece en el historial.

| Trabajo | Resultado | Tiempo |
| --- | --- | ---: |
| [Documentación](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643/job/153835595459) | 11 pruebas, 518 enlaces y seguimiento coherente | 5 s |
| [Angular](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643/job/153835594793) | 59 pruebas y build. Aviso de 767,57 kB frente a 750 kB. Se conserva la dependencia externa de Arvo | 68 s |
| [Functions](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643/job/153835595496) | Compilación, lint y 61 pruebas. Sigue el aviso de soporte de TypeScript 6.0.3 con typescript-eslint 5.62.0 en M11 | 48 s |
| [Emuladores](https://github.com/victoryama-wq/credenciales-tup/actions/runs/49914271643/job/153835595289) | Dos ciclos con Auth, Firestore, Storage, Functions y correo ficticio. Rechazos antes de inicializar, solo loopback, cierre y limpieza | 113 s |

234 segundos de trabajo acumulados, sin inferir facturación. Angular y Functions sin coincidencia exacta de caché npm. Los tres consumidores de Docker convencional descargaron desde Docker Hub `node@sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008` y comprobaron escritura y limpieza. No se necesitó el espejo. Diferenciar este resultado de la [prueba local Rootless](validacion-emuladores.md#docker-y-disponibilidad). La recuperación observada no garantiza disponibilidad futura del registro.
