# CI de Credenciales TUP

M1.2 · [Tecplayacar 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/09899b0dbc43a5dd50133fd1cba11a28d8847bac) · [Workflow](../.github/workflows/ci.yml) · [Seguimiento](matriz-seguimiento-mantenimiento.md#seguimiento-posterior-a-m05).

## Contrato

Tres trabajos independientes en Ubuntu 24.04 x64 estándar. Cada apertura, reapertura o sincronización de PR dirigido a `main` incluye borradores. Un push a `main` tiene su propia ejecución. Una revisión más reciente cancela las anteriores de ese PR. La publicación de otras ramas por sí sola no dispara CI. El SHA de PR señala la candidata y `GITHUB_SHA` la combinación temporal que GitHub prueba con la base. Comparar árbol y padres con los de la candidata. Registrar ambos SHA, evento, intento, URL y tiempos. La validación de un push a main solo se observa después de integrar.

| Trabajo | Controles y límite |
| --- | --- |
| Validación documental · 5 min | Git, espacios frente al primer padre, pruebas del validador, continuidad, rutas, anclas y cuatro cortes. Python estándar, sin consultas de enlaces web |
| Validación Angular · 20 min | Instalación, árbol, pruebas unitarias sin observación continua, build de producción y salida de tamaño y presupuestos del CLI. Distinguir el paquete de pruebas del productivo |
| Validación Cloud Functions · 15 min | Instalación y árbol independientes, TypeScript, ESLint y `npm test` desde Functions. Este último vuelve a compilar antes de Node Test Runner |

**Revisión de acciones del 16-12-2026.** Se cotejaron las etiquetas oficiales con Git y los commits con la API de GitHub (firmas verificadas), entradas y runtime Node 24. [checkout v7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) obtiene el código sin persistir credenciales. [setup-node v7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) selecciona Node 24.14.1 y restaura paquetes de npm por plataforma, arquitectura y hash del lock de cada trabajo. Revisar SHA y permisos en cada actualización. Solo `contents: read`. Sin secretos operativos, escritura, OIDC, eventos privilegiados, despliegue o publicación de artefactos. Revisar cualquier modificación del propio workflow en PR público. No ejecutar entradas de títulos o ramas como shell.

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

Las pruebas, inspección del árbol, lint y compilación del backend no comparten red con el anfitrión. Cada proceso comprueba que solo existe `lo`, que no hay ruta IPv4/IPv6 a direcciones de documentación (sin enviar paquetes) y que se puede abrir y aceptar una conexión TCP por localhost. Ante fallo de preparación o de la sonda se interrumpe el trabajo. En CI se usa `--network none`, UID y GID sin privilegios, sin capacidades, con `no-new-privileges`, copia temporal de fuentes y contenedor desechable sin montar el socket Docker. Sin credenciales ni sockets de servicio del anfitrión. Usar dobles y datos ficticios. El aislamiento de las unitarias no acredita destinos de los SDK, permisos, emuladores ni el aborto de una integración mal dirigida.

Solo el build Angular tiene salida externa dentro de estos controles para obtener la hoja pública de Arvo. Se fija una dirección pública de `fonts.googleapis.com` en hosts. En Docker se usa red bridge con DNS dirigido al loopback del contenedor y en Bubblewrap solo resolución por archivos. El límite de nombres no es un cortafuegos por IP. No se afirma ausencia de todo tráfico del ejecutor. Distinguir dependencias de red de fallos del producto. No desactivar controles ni cambiar presupuestos para superar bloqueos. M11 conserva la revisión del parser 5.62.0 (rango interno de TypeScript desde 3.3.1 hasta antes de 5.2.0) frente a TypeScript 6.0.3. El aviso se emite incluso sin terminal. Registrar advertencias de instalación y tamaño aunque el proceso termine con éxito.

## Seguimiento reproducible

El [validador](../scripts/ci/documents.py) comprueba los enlaces Markdown en línea a rutas versionadas y anclas de títulos simples. No comprueba destinos remotos, HTML arbitrario o toda la gramática Markdown. Conserva huellas SHA-256 de la auditoría y del tramo de la matriz entre M0 y el seguimiento posterior (sin blancos finales). Las huellas protegen contra cambios accidentales. Revisar independientemente cualquier cambio del propio validador. Para cada corte posterior añadir movimientos al final de la tabla, uno por ID y registro IMP, con estado anterior efectivo, estado nuevo, prioridad y referencia a evidencia o motivo de N. No editar la historia para mejorar un porcentaje. Recalcular el plan con la salida, actualizar paquetes y prioridades, estado y bitácora juntos. Los [casos ficticios](../scripts/ci/test_documents.py) incluyen transición futura, duplicados y denominadores erróneos.

Para M1.7 enlazar desde la evidencia del movimiento el registro saneado con clave de vista, perfil, estado y variante del [plan](plan-mantenimiento-tecplayacar.md#m17). No exigir ni adjuntar capturas hoy. El validador no sustituye revisión de interacción, licencias, exposición de datos ni dictamen de Sistemas. Antes de cualquier modificación visual se requiere revisión conjunta de capturas de cada módulo y autorización del alcance, incluidos consumidores compartidos.

## Evidencia de ejecuciones

Pendiente de publicación y ensayo de fallo controlado del índice documental. Para recuperar la versión anterior de CI, revisar y revertir solamente el diferencial de M1.2 mediante PR autorizado, preservando bitácora, evidencias y aplicación.

Ensayo reversible de M1.2 para detectar un [ancla inexistente](#prueba-negativa-m12).
