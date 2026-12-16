# Laboratorio Firebase de Credenciales TUP

M1.3 · [Plan](plan-mantenimiento-tecplayacar.md#m1) · [CI](validacion-ci.md) · [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9). Propósito limitado a comprobar destinos, aislamiento y comunicación. Solo datos ficticios.

## Reproducción

Desde la raíz, en Linux x86-64 con Git, Bash, Node 24.14.1, npm 11.11.0, curl, tar, unzip, coreutils y acceso a un daemon Docker local con Compose v2 o posterior. Revisar los archivos preparados. Se prueba **el índice de Git** en una copia temporal. Los cambios sin preparar no entran. Reservar varios GiB para descargas y compilación.

```bash
git status --short --branch
git diff --cached --stat
node -v
npm -v
bash scripts/lab/run.sh test
```

- Sin acceso al daemon en Ubuntu con espacios de nombres de usuario disponibles, usar `LAB_ENGINE=bwrap bash scripts/lab/run.sh test`. El operador selecciona la alternativa. Un fallo de aislamiento aborta el ensayo.
- Para mantener servicios y Angular en ejecución usar `bash scripts/lab/run.sh up`. Primero se comprueban y limpian los datos de muestra. El servidor 4200 y la UI solo se alcanzan dentro de la misma red aislada. En otra terminal identificar el contenedor efímero de esta ejecución con `docker compose ls --all` y `docker ps`. Una comprobación interior posible es `docker exec ID node -e "fetch('http://127.0.0.1:4200').then(r=>console.log(r.status))"` sustituyendo ID únicamente por ese contenedor. No conectar un navegador institucional.
- Detener con Ctrl+C. En Docker, ante interrupción del terminal detener solo ese contenedor con `docker stop ID`. Compose usa `run --rm`, sin servicios compartidos. El lanzador elimina su propio directorio temporal al salir. Si el proceso muere abruptamente, identificar y revisar la copia antes de retirarla. No usar limpieza global. Un nuevo arranque parte de cero. No persistir ni importar datos.
- Si falla una descarga, una huella, un puerto, la compilación o una comprobación, corregir la causa y repetir desde cero. Nunca cambiar a la configuración de raíz, introducir credenciales ni habilitar salida externa para resolverlo.

## Destinos

| Superficie | Operación del laboratorio |
| --- | --- |
| [Desarrollo](../src/environments/environment.ts) | Valida el proyecto `demo-credenciales-tup`, identificador de app sintético, clave ficticia, dominio local, bucket `demo-credenciales-tup.appspot.com`, región `us-central1`, base `(default)` y banderas antes de exportar la configuración congelada. Angular reemplaza ese módulo en producción. Antes de M1.3 se declaraba el proyecto institucional incluso con emulación activa. |
| [SDK cliente](../src/app/core/firebase/firebase.client.ts) | El módulo real conecta Auth 9099, Firestore 8080, Storage 9199 y Functions 5001 en 127.0.0.1. Esbuild del lock empaqueta el punto de entrada para comprobarlo con Node. Se compila también Angular en desarrollo. |
| [Admin](../functions/src/firebase-target.ts) e [inicialización](../functions/src/index.ts) | Antes el bucket era incondicional. En ejecución ordinaria se conserva el mismo valor. Las señales de emulación exigen proyecto y bucket demo en `FIREBASE_CONFIG`, `GCLOUD_PROJECT` y los destinos exactos de `requiredDemo`. La CLI omite `GOOGLE_CLOUD_PROJECT` durante descubrimiento, por lo que se exige coincidencia cuando existe. `LAB_FUNCTIONS_HOST` se comunica al descubrimiento mediante un archivo efímero sin secretos. La URL local de Database evita un valor remoto por defecto. No se inicia ni usa Realtime Database. |
| [Suite](../scripts/lab/firebase.json) | Configuración exclusiva en la copia temporal. Reglas e índices originales, sin Hosting, predeploy ni Extensions. UI 4000, Hub 4400 y logs 4500. La CLI también puede usar 9150 para WebSocket, 9299 para Eventarc, 9499 para tareas y puertos locales dinámicos de descubrimiento. Sin publicación de puertos. |
| Otros puntos | La configuración de raíz selecciona el proyecto operativo. Los scripts `serve` y `shell` de Functions no son lanzadores del laboratorio. La verificación pública conmuta por entorno. Las URL públicas de QR, logos y descargas, el acceso de Google y Arvo en producción requieren tratamiento aparte. No se siguen enlaces, se abre OAuth ni se envía correo. |

## Barreras y abastecimiento

1. El [lanzador](../scripts/lab/run.sh) descarta en la copia la selección de CLI y el entorno de producción. Rechaza archivos de entorno y secretos locales. El [abastecimiento](../scripts/lab/provision.sh) usa un hogar temporal, entorno mínimo, npm sin scripts y `npm ci` con ambos locks. No requiere login. Se verifican las cuatro huellas de manifiestos y locks antes y después.
2. El script registra los orígenes y huellas de [Temurin 21.0.13.1+2](https://github.com/adoptium/temurin21-binaries/releases/tag/jdk-21.0.13.1%2B2), Firebase CLI 15.38.1 y los binarios oficiales Firestore 1.22.0, Storage 1.1.3 y UI 1.15.0 según el [manifiesto de Firebase](https://github.com/firebase/firebase-tools/blob/v15.38.1/src/emulator/downloadableEmulatorInfo.json). Se instalan solo en la copia temporal. Se valida la integridad de la CLI directa. Su árbol transitivo se resuelve al abastecer y puede variar. No se redistribuyen binarios ni se altera la licencia de la aplicación. Conservar los avisos de cada herramienta y revisar fuentes y huellas antes de actualizar.
3. [Compose](../scripts/lab/compose.yaml) usa [Node oficial por digest](../scripts/ci/image.sh), [identidad según el motor](#selección-del-motor-e-identidad), sistema de archivos raíz de solo lectura, herramientas de solo lectura, copia desechable de escritura y /tmp efímero. Sin privilegios, capacidades, socket, credenciales ni red externa. Bubblewrap separa espacios de nombres y monta herramientas de lectura y la copia. Ninguna vía comparte la sesión de Firebase ni directorios personales. El SDK Admin conserva su mecanismo interno de descubrimiento pero carece de archivos de cuenta, variables de acceso y ruta a metadatos externos.
4. [Dentro del aislamiento](../scripts/lab/inside.sh) la [sonda](../scripts/ci/network.mjs) exige solo `lo`, sin ruta a direcciones IPv4 e IPv6 de documentación y con TCP local. No envía datagramas de prueba. Compila y ejecuta en el mismo espacio de red. Se verifica el Hub antes de importar los inicializadores de la prueba. Sin servicios o ante discrepancia no se intenta una alternativa remota.
5. No se activó caché de binarios. El primer trabajo de laboratorio duró 78 s incluyendo descargas. Si varía el coste, evaluar una clave por plataforma y hash de `provision.sh` que incluya todas las versiones, y verificar SHA-256 aun con acierto. Excluir sesiones, datos y logs.

## Evidencia

[Prueba ejecutable](../scripts/lab/test.mjs). Cada ciclo valida estos escenarios observables.

| Casos | Resultado exigido y observado |
| --- | --- |
| 1, 2 y 7 | Hub y UI responden, los cuatro destinos coinciden y los SDK usan el proyecto demo. La comunicación local funciona sin interfaz exterior. |
| 3 y 4 | Admin crea una identidad determinista de dominio reservado con contraseña efímera. El cliente se autentica y escribe un perfil de estudiante que Admin lee. Admin escribe una solicitud de laboratorio y el cliente la lee del servidor. |
| 5 | Cliente sube dos PNG sintéticos de un píxel como foto y comprobante. Coinciden el bucket de metadatos y el de Admin. Admin descarga y compara cada byte. |
| 6 | El cliente invoca la Function real `verifyCredential` emulada con un valor sintético inexistente. La consulta local devuelve `valid: false`. |
| 8 a 11 | Dobles de proyecto, app, bucket, región, base, banderas, credenciales, proxy, variables omitidas o incorrectas, Hub ausente y Storage faltante. Cero llamadas a la sonda de servicio real y cero inicializaciones de la prueba negativa. Además se exige `ECONNREFUSED` contra el Hub local detenido antes y después de cada ciclo. |
| 12 | Se crea y relee una entrada ficticia en `mail`. No existe procesador de correo en esta configuración ni ruta exterior. Se comprueba el contrato mínimo de persistencia, sin probar envío ni generación por flujos de negocio. |
| 13 y 14 | Se eliminan solo las dos rutas y tres documentos conocidos y la identidad de la muestra. Se comprueba ausencia, se detiene la suite y se repite desde cero. Si el ensayo falla se descarta la instancia. |

## Revisión del selector y del arranque

[IMP-2026-12-16-005](implementation-log.md#imp-2026-12-16-005) complementa el corte `2dbf08f`. En aquel ensayo, ante proyecto incorrecto o JSON inválido, `demoOptions` rechazaba la entrada antes de que se ejecutara `adminOptions`. La prueba negativa por sí sola no demostraba la selección del backend. Además, al comprobar el Hub detenido se reponían variables que correspondía validar.

- **Selector y arranque de Functions.** Ejecutar `bash scripts/ci/node.sh functions` desde el índice revisado. Las [pruebas del selector](../functions/test/firebase-target.test.mjs) tienen un contrato sintético propio y llaman directamente a `adminOptions`. Repiten los casos sobre el punto de entrada compilado con un conjunto cerrado de dobles en memoria. No se importa el SDK real ni se ejecutan manejadores. Se prueban configuración válida, descubrimiento, cada variable ausente o contradictoria, proyecto y bucket incorrectos, JSON parcial o inválido, marcadores aislados, alias en conflicto, credenciales y proxies ficticios. En los rechazos se exige que no se llame a inicialización ni servicios.
- **Ejecución ordinaria simulada.** Sin señales de emulación, tanto con un entorno vacío como con el proyecto sintético ordinario, el selector entrega únicamente el bucket original. Se comprueban una inicialización predeterminada, la región `us-central1` y los accesores predeterminados de Firestore, Auth y Storage. No se exige una bandera de laboratorio en producción. Se contrasta comportamiento, sin exigir binarios idénticos de Functions.
- **Arranque explícito.** Con `bash scripts/lab/run.sh test`, el [lanzador interior](../scripts/lab/inside.sh) ejecuta [la comprobación](../scripts/lab/test.mjs) antes de la CLI en ambos modos y tras cada ciclo de prueba. Se completan únicamente las cinco direcciones aún no suministradas por la CLI, sin sobrescribir valores presentes. Cada variable propia del lanzador se prueba por omisión. Ante pérdida simultánea se rechaza el arranque. Durante el ciclo, incluso si `adminOptions` devuelve opciones ordinarias, se exige por separado el proyecto y bucket ficticios antes de consultar el Hub, inicializar o limpiar. Los contadores de los casos rechazados deben quedar a cero. Se mantiene el aislamiento de red también durante los arranques de Functions.
- **A14.02.** La evidencia directa y el rechazo del laboratorio complementan las operaciones entre SDK y la ausencia de ruta externa. La acreditación se limita al lanzador comprobado. Arrancar Functions directamente fuera del laboratorio no proporciona esta garantía.

## Docker y disponibilidad

[Descarga](../scripts/ci/image.sh) de Node 24.14.1 bookworm-slim para Linux amd64. El digest `sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008` coincide con la entrada de [Docker Hub](https://hub.docker.com/v2/repositories/library/node/tags/24.14.1-bookworm-slim) y con el SHA-256 del [manifiesto del espejo](https://mirror.gcr.io/v2/library/node/manifests/sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008). El nombre de versión sirve para cotejar el origen. Las descargas usan solo el digest, con `--config` en un directorio vacío de la copia temporal. Compose conserva `pull_policy: never`.

### Selección del motor e identidad

[Resolución compartida](../scripts/ci/docker.sh) por el laboratorio y los trabajos Node de CI.

1. Antes de aislar la configuración del cliente se consulta el destino local del contexto seleccionado con `docker context inspect`. Se respeta `DOCKER_CONTEXT`. Si solo se especifica `DOCKER_HOST` se usa su valor. Si ambas variables tienen valor deben señalar exactamente al mismo destino. Ante conflicto se interrumpe la ejecución. Solo se admite una ruta absoluta `unix:///` que sea un socket. Se rechazan SSH, TCP y rutas inválidas antes de contactar con un motor.
2. Con el destino ya determinado se usan `--host` explícito, `--config` temporal inicialmente vacío y un hogar temporal para las consultas al motor, descargas y ejecución. No se copia la configuración personal. El entorno queda limitado al subproceso. La selección se pierde si se cambia primero el directorio de configuración, como ocurrió en la revisión anterior. El identificador de motor y sus `SecurityOptions` deben coincidir antes y después de la descarga y antes de ejecutar. Si el motor no responde, deniega acceso o cambia, detener el ensayo.
3. `name=rootless` en las opciones de seguridad selecciona `0:0` dentro del espacio de nombres. En el equipo comprobado corresponde al operador normal en el anfitrión. El nombre del contexto no decide la identidad. En Docker convencional se usa el UID y GID reales del operador y se rechaza el operador con UID cero. Compose recibe la identidad resuelta en `LAB_USER`. Tanto Compose como `docker run` tienen desactivada la descarga implícita.
4. Antes de usar la copia, un contenedor desechable escribe un testigo en un montaje privado. El anfitrión verifica propietario y grupo y elimina el testigo y su directorio. Si falla se detiene la ejecución sin cambiar identidad, permisos o propietarios. No se necesita modificar el socket. Los motores con otros mapeos de usuarios o sistemas de archivos incompatibles pueden fallar en esta comprobación.

### Diagnóstico y reproducción

Desde la raíz, con el índice revisado, el siguiente diagnóstico limita los cambios al subproceso. Si el contexto está mal configurado, detenerse y verificar la selección local. No publicar rutas personales ni configuración del cliente.

```bash
(
  set -euo pipefail
  docker context show
  source scripts/ci/docker.sh
  tmp=$(mktemp -d)
  trap 'rm -rf -- "$tmp"' EXIT
  select_docker "$tmp/docker"
  checked_docker info --format '{{.ServerVersion}} {{json .SecurityOptions}}'
  checked_docker compose version
)
```

Para la prueba completa, ejecutar `bash scripts/lab/run.sh test`. Para comprobar las dos cadenas Node con Docker usar `CI_DOCKER=1 bash scripts/ci/node.sh functions` y `CI_DOCKER=1 bash scripts/ci/node.sh angular`. La alternativa explícita `LAB_ENGINE=bwrap bash scripts/lab/run.sh test` no requiere daemon. El modo de pruebas detiene cada instancia, elimina los datos ficticios y descarta la copia temporal. La imagen puede permanecer en la caché local del motor. No borrar recursos compartidos.

### Evidencia del 16 de diciembre de 2026

| Contexto | Resultado |
| --- | --- |
| Equipo de Sistemas | Ubuntu 26.04.1 LTS, Engine 29.10.2, Compose 5.8.1, RootlessKit 3.4.0, slirp4netns 1.3.3, cgroups v2 y systemd de usuario. Sin variables de selección Docker en la sesión inicial |
| Terminal de Sistemas | En Rootless, repetir la identidad numérica del anfitrión dentro del contenedor impidió escribir. Con `0:0` interno se conservó el propietario anfitrión. Sistemas comprobó además Engine, 16 CPU, Node 24.14.1, red desactivada y limpieza con socket dinámico, configuración vacía e imagen ya disponible |
| Codex, antes de Rootless | Acceso denegado al socket convencional. Se comprobó Bubblewrap 0.11.1 |
| Codex, después de Rootless | Se reprodujeron la pérdida de contexto con configuración vacía y las dos escrituras. Descarga anónima real desde Docker Hub con digest verificado. Compose con red `none`, raíz y herramientas de solo lectura, copia de escritura, sin capacidades ni privilegios adicionales. Dos ciclos completos tanto con Docker Rootless como con Bubblewrap. También pasaron los trabajos Node mediante Docker Rootless |
| GitHub Actions | Comprobación independiente con Docker convencional del ejecutor Ubuntu. Consultar SHA, controles y resultados en el [PR #9](https://github.com/victoryama-wq/credenciales-tup/pull/9) |

La [simulación Bash](../scripts/lab/test-image.sh) se ejecuta en ambas vías aisladas. Usa un socket local de prueba y un doble del cliente, sin daemon. Verifica argumentos, identidad, configuración vacía, orden y salida. Cubre ambos tipos de motor, contexto y host, conflicto, socket ausente o inválido, acceso denegado, destinos remotos, cambio de motor, descarga principal, recuperación por espejo y fallo de ambos orígenes. El espejo y los fallos de registro son simulados. La escritura, el propietario, la limpieza y el laboratorio corresponden a ejecuciones reales.

## Límites

El laboratorio prueba inicialización y operaciones de SDK. No certifica navegación, roles, IAM, OAuth, paridad de índices, flujos de correo ni despliegues. No se compartió canal de Hosting. El control de red cubre la ejecución aislada, sin extenderse al abastecimiento ni al build productivo de M1.2. No se inspeccionó producción. Los logs brutos permanecen en la copia temporal. El aviso DEP0169 de dependencias de la CLI queda para evaluación en M11.

La muestra actual corresponde a un solo índice sintético. Para 100, 1000, 3000 o 5000 solicitudes, proponer después un generador con prefijo de laboratorio, número secuencial por caso, lotes limitados y manifiesto de limpieza. Sin carga masiva ni persistencia en esta fase. Un futuro navegador para M1.5 o M1.7 deberá compartir solo la red aislada y usar capturas ficticias con autorización propia. Recuperación mediante retirada del cambio en un PR autorizado, conservando las evidencias.
