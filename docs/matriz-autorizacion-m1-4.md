# M1.4 · Quién puede operar sobre qué datos

**Propuesta para dictamen de Sistemas · 16-12-2026.** Lectura estática del [merge de M1.3](https://github.com/victoryama-wq/credenciales-tup/tree/f535dbc465d3db0a7f45e4fbcf993b5654c40873) bajo [Tecplayacar 0.3.0](https://github.com/victoryama-wq/tecplayacar-webapp-standards/blob/09899b0dbc43a5dd50133fd1cba11a28d8847bac/standards/security.md). Las operaciones desglosan [A13.02](matriz-seguimiento-mantenimiento.md#m1) sin añadir criterios al seguimiento. El [laboratorio](validacion-emuladores.md) acredita aislamiento en su alcance. Las expectativas aquí propuestas requieren dictamen y ejecución posterior. Sin comprobación de servicios desplegados.

## Identidades y límites

- **Anónimo** indica ausencia de sesión. **Autenticado** significa que Firebase reconoce un UID. **Titular** y **tercero** son relaciones con cada recurso, incluso al cambiar de sesión. La coincidencia se comprueba por UID en solicitudes, por ruta en archivos y por correo del token en perfiles.
- Los [roles de acceso](../src/app/core/models/user-role.model.ts) son `student` (portal solicitante, incluye personal) y `admin`. La sincronización consulta la lista inicial protegida y `admin_users.active`. Actualiza claims y `users`. Las acciones administrativas posteriores consultan el token. En Functions basta `admin === true` o `role` igual a `admin` o `ADMIN`. Las reglas expresan esas alternativas, pero hay que medir también claims ausentes y contradictorios en cada motor. El campo de un documento de usuario por sí solo no concede un claim.
- **Estudiante**, **docente** y **administrativo** son tipos `STUDENT`, `TEACHER` y `STAFF`. El perfil institucional prevalece sobre el [patrón de correo](../src/app/core/auth/institutional-email.util.ts) (F1494–1547 y 2856–2868). `STAFF` no otorga administración. Un administrador conserva su rol al solicitar para sí. El estado académico (activo, baja, egreso o suspensión) es otra dimensión.
- **Servicios internos** son Functions con Admin SDK, sincronización de Auth y productores de avisos y auditoría. Comprobar sus precondiciones por separado de las reglas del SDK cliente. El consumidor operativo de correo queda fuera. El acceso IAM efectivo y la configuración real de proveedores siguen sin comprobar en esta revisión.

## Cómo leer la matriz

Cada ID comienza con el número del módulo. **P** permitido, **D** denegado y **C** condicionado según el control indicado, con alcance propio, ajeno, general o público. Las filas de interfaz describen navegación o presentación. Para permisos efectivos mandan la regla o la función. Las rutas de datos sin concesión de cliente se tratan como denegadas. En las filas condicionadas a titular o admin se espera denegación al anónimo y a quien no cumpla la relación o el rol exigido. Probar las denegaciones en cada capa sin inferirlas de la ocultación de un control. Prioridades preliminares P1 para identidad, acceso, integridad o exposición y P2 para comprobaciones complementarias. Q remite a [decisiones](#decisiones-de-sistemas). Un guion indica que no se identificó prueba específica o decisión adicional.

Las letras junto a un número indican archivo y línea en la base anterior. Los enlaces relativos facilitan revisar el árbol de trabajo.

- **F** [Functions](../functions/src/index.ts), **B** [política de lotes](../functions/src/print-batch-policy.ts), **D** [Firestore](../firestore.rules), **S** [Storage](../storage.rules). Para cada operación administrativa aplicar también F2646, D9 y S9 según la capa.
- **A** [sesión](../src/app/core/services/auth.service.ts), **R** [rutas](../src/app/app.routes.ts) y [guard de rol](../src/app/core/guards/role.guard.ts), **G** [login](../src/app/features/auth/pages/login-page/login-page.component.ts), **U** [administradores](../src/app/core/services/admin-user.service.ts).
- **C** [solicitudes](../src/app/core/services/credential-request.service.ts), **I** [perfiles](../src/app/core/services/institutional-profile.service.ts), **T** [plantillas](../src/app/core/services/credential-template.service.ts), **L** [lotes](../src/app/core/services/print-batch.service.ts), **V** [verificación](../src/app/core/services/credential-verification.service.ts), **J** [auditoría](../src/app/core/services/audit-log.service.ts), **H** [panel](../src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.ts).
- Evidencia existente parcial. **Lab** [escenario básico](../scripts/lab/test.mjs) líneas 93–145. **Ruta** [metadatos](../src/app/app.routes.spec.ts), **Dominio** [clasificación](../src/app/core/auth/institutional-email.util.spec.ts), **Panel** [interfaz administrativa](../src/app/features/admin/pages/admin-dashboard/admin-dashboard.component.spec.ts), **Perfil** [servicio](../src/app/core/services/institutional-profile.service.spec.ts). En Functions, **Alta** [solicitud y corrección](../functions/test/career-request.test.mjs), **Nombre** [rectificación](../functions/test/correct-name.test.mjs), **Saeko** [importación](../functions/test/saeko-academic-update.test.mjs), **Lote** [transiciones](../functions/test/print-batch-policy.test.mjs) y **QR** [vigencia](../functions/test/verification-current-term.test.mjs). Los dobles y las pruebas de interfaz no acreditan permisos en reglas.

## Identidad, sesión y perfiles

| ID · prioridad | Perfil · acción y recurso | Resultado observado y propiedad | Control | Existe | Falta comprobar · decisión |
| --- | --- | --- | --- | --- | --- |
| 01a P1 | Anónimo o autenticado · abrir portales | D sin sesión, C según rol propio. `student` a solicitante y `admin` a panel o credencial propia | R, A112, solo navegación | Ruta | Redirecciones, error al sincronizar y cambio de actor |
| 01b P1 | Autenticado · cerrar sesión propia | P manual o tras 30 min de inactividad en cliente | A25,79–81,252–309 | Lab salida SDK | Reloj simulado, pestañas, listeners y datos residuales al cambiar UID · Q2 |
| 02a P1 | Anónimo · entrar por Google | C ventana Google con orientación de dominio y validación de correo propio al volver | G60, A63–74,135–153, F420–438 | Dominio | Proveedor simulado, cancelación, dominio ajeno y fallo de sincronización · Q1 |
| 02b P1 | Anónimo · entrar con contraseña | C método del servicio para cuenta propia sujeto a Auth y comprobación institucional. Login visible ofrece Google | A55–61, G60 | Lab solo Auth ficticio | Distinguir disponibilidad, política y acceso al portal · Q1 |
| 03a P1 | Autenticado · sincronizar cuenta | C correo institucional del token, rechaza verificación explícitamente falsa. Calcula rol, conserva claims ajenos y crea o fusiona `users` propio. Cliente fuerza renovación | F420–493,2663–2681, A144 | — | Verificación ausente, perfil ausente, rol previo y renovación · Q1 Q2 |
| 03b P1 | Cliente · crear y leer `users` | C alta solo UID propio con rol student. Lectura propia o admin. Sin lista cerrada de otros campos en alta | D21–25 | Lab alta | Tercero, campos extra y divergencia entre documento y claims · Q2 |
| 03c P1 | Cliente · editar o borrar `users` | C admin actualiza cualquier UID. D borrado para todos | D24–25 | — | Edición por titular y admin, comprobar independencia de claims · Q2 |
| 04a P1 | Cliente · consultar perfiles | C coincidencia exacta del correo con ID o admin global. D escritura directa incluso admin | D34–40, I44–86 | Perfil | Mayúsculas, correo ausente, tercero, listado global y denegación de escritura · Q3 |
| 04b P1 | Servicio · vincular historial | C al sincronizar perfil con marca histórica, mismo correo, origen importado y UID provisional exacto | F489–490,1717–1743 | — | Repetición, otro UID ya asignado y correo distinto · Q5 |

## Solicitud, archivos y revisión

| ID · prioridad | Perfil · acción y recurso | Resultado observado y propiedad | Control | Existe | Falta comprobar · decisión |
| --- | --- | --- | --- | --- | --- |
| 05a P1 | Titular de cualquier tipo · primera vez | C UID de sesión, correo institucional con alternativa desde datos, foto, perfil activo si existe, sin primera previa ni marca histórica. Control de solicitud activa por UID o identificador y ciclo | F305–415,1494–1547,2626–2644 | Alta | Identidad incompleta, tres tipos, ausencia de perfil, duplicado concurrente · Q1 Q3 |
| 05b P1 | Titular · reposición | C mismos controles comunes, comprobante obligatorio además de foto. Sin exigencia explícita de primera previa en la función | C117, F305–370,1514–1518 | Alta | Sin antecedente, con histórico, comprobante ausente y duplicado · Q3 |
| 05c P1 | Cliente · consultar solicitudes | C lectura por UID propio o admin general. La vista propia filtra por UID | D28–32, C97–105,246 | Lab lectura | Documento ajeno, consulta filtrada y global, baja de listener |
| 05d P1 | Cliente · crear, modificar o borrar solicitudes | D cualquier UID, incluso admin directo. Cambios por Functions | D28–32 | — | Denegación por operación y estado intacto |
| 06a P1 | Titular · subir foto o comprobante | C ruta de UID propio, prefijo, menos de 10 MiB, JPEG o PNG y además PDF para comprobante. En corrección exige carpeta con prefijo específico | S17–27,35–52, C175–204,234 | Lab PNG | Umbrales, MIME, otro UID, carga sin solicitud o estado compatible · Q4 |
| 06b P1 | Cliente · consultar o alterar archivos | C lectura de ruta propia o admin. D actualización y borrado incluso admin por SDK cliente | S35–52 | Lab metadatos | Descarga ajena, sobrescritura, borrado y distinción de URL de descarga · Q4 |
| 06c P1 | Servicio · asociar documento | C comprueba UID en ruta, prefijo, tipo y origen de URL. No se observa cotejo completo entre URL, objeto y solicitud | F1935–1981,2013–2019 | Alta | Objeto ficticio ausente o discordante y asociación cruzada · Q4 |
| 07a P1 | Titular · corregir solicitud | C solo propia rechazada con documento, nota o cambio válido. Carrera solo estudiante. Sigue rechazada con seguimiento pendiente y auditoría | C175, F796–889 | Alta | Tercero, admin ajeno, repetición, seguimiento sin cambios y adjuntos · Q3 Q4 |
| 08a P1 | Admin · corregir nombre | C solicitud estudiantil incluso histórica sin tipo, nombre previo coincidente, cambio y motivo. Conserva estado y registra si fue posterior a impresión | C151, F758–794 | Nombre, Panel | Conflicto concurrente, autogestión, trazas y ausencia de correo · Q6 |
| 09a P1 | Admin · revisar, rechazar y reabrir | C cualquier solicitud enviada pasa a revisión o rechazo. También rechazo desde revisión con nota. Reapertura desde rechazo requiere seguimiento pendiente | F284–296,653–704 | — | Matriz de transiciones, nota vacía y doble reapertura · Q6 |
| 09b P1 | Admin · aprobar para impresión | C en revisión, incluida propia. Asigna identidad y registra evento en transacción | F730–753,2085–2118 | Ruta solo acceso propio | Actor sin rol, concurrencia y autoaprobación con trazabilidad · Q6 |

## Administración, importación y plantillas

| ID · prioridad | Perfil · acción y recurso | Resultado observado y propiedad | Control | Existe | Falta comprobar · decisión |
| --- | --- | --- | --- | --- | --- |
| 10a P1 | Admin · consultar administradores | C lectura global directa. La función combina iniciales y registros, omite desactivados ordinarios. D escritura directa | D61–64, U22, F496–542 | — | Listado frente a lectura directa, tercero y registro sin indicador activo · Q2 |
| 10b P1 | Admin · dar acceso | C por correo institucional de destino. Activa registro, actualiza claims si existe cuenta y audita por separado | U32, F544–591,2700–2720 | — | Cuenta futura, actor ordinario, fallo parcial y reintento · Q2 |
| 10c P1 | Admin · revocar acceso | C otro registro activo. D autorrevocación y retiro de iniciales. Desactiva registro y ajusta claims si hay cuenta | U45, F593–650,2700–2720 | — | Simular iniciales con dobles, revocación, sesión anterior y token renovado · Q2 |
| 11a P1 | Admin · importar perfiles Saeko | C 1–3000 filas, bloques transaccionales de 450. Para estudiantes existentes conserva identidad, limita cambios académicos e impide cambio de tipo | I87, F1321–1405,1550–1602 | Saeko, Alta | Actor ajeno, límites, cambio concurrente, fallo parcial y rastro · Q5 |
| 11b P1 | Admin · importar históricas | C 1–3000 filas de estudiante institucional, estados impresa o entregada, omite primera previa por identificador o correo. Crea solicitud con UID localizado o provisional, fusiona perfil activo, confirma por bloques | C205, H2829, F1407–1492,1603–1661,1782–1876 | Panel solo archivo | Estado vacío, repetición, conflicto con perfil inactivo, enlace posterior, fallo parcial y ausencia de correo masivo · Q5 |
| 12a P1 | Admin · leer y guardar ajustes comunes | C lectura y escritura en `current` y `layouts`. La regla de escritura incluye eliminar. D otros IDs | T24–65,89, D42–44 | — | Campos, eliminación, actor ordinario e ID distinto · Q7 |
| 12b P2 | Admin · administrar fondos | C lectura, creación y reemplazo compartidos con nombre de tipo y cara, PNG o SVG de menos de 5 MiB. D borrar | T67–103, S29–33,54–58 | — | Nombre, extensión frente a MIME, límite y fallo entre carga y ajuste · Q7 |

## Lotes, impresión y entrega

| ID · prioridad | Perfil · acción y recurso | Resultado observado y propiedad | Control | Existe | Falta comprobar · decisión |
| --- | --- | --- | --- | --- | --- |
| 13a P1 | Admin · consultar lotes | C lectura global, D toda escritura directa, incluso admin | L40, D46–49 | — | Titular de solicitud incluida, listado y mutación directa |
| 13b P1 | Admin · crear lote | C de 1 a 100 IDs distintos tras normalizar, todos aprobados sin lote vinculado. Asigna en transacción | L58, F891–972,2819–2842 | — | Selección mixta, repetidos, concurrencia y atomicidad · Q6 |
| 13c P1 | Admin · cerrar lote impreso | C lote creado, conserva estados avanzados y solo avanza aprobadas. Actualiza lote y registra eventos | L68, F974–1080, B1–16 | Lote | Faltante, estado incompatible, vínculo incoherente y doble cierre · Q6 |
| 13d P1 | Admin · preparar entrega por lote | C lote impreso, solo avanza impresas. Conserva listas y entregadas, rechaza repetir lote ya listo | L77, F1082–1200, B17–32 | Lote | Mezcla de estados, repetición, totales y avisos únicos |
| 14a P2 | Admin · imprimir lote | C panel prepara pendientes con identidad y abre impresión del navegador. Cierre separado | H1625–1714, D28,46 | Panel, Lote parcial | Simular cancelación, sin cambio de estado ni duplicados · Q6 |
| 14b P2 | Admin · imprimir o reimprimir una credencial | C vista de admin con lecturas de perfil e imagen, impresión local sin transición automática | H2357–2398, I44, C217 | Panel | Reimpresión tras corrección, fallo al refrescar y registro requerido · Q6 |
| 14c P1 | Admin · marcar impresa | C aprobada, bloquea si el lote asociado existe y está creado. No hay exigencia de ser titular | F705–752, B función `shouldBlockIndividualPrintTransition` | Lote | Lote ausente, activo o avanzado y concurrencia · Q6 |
| 14d P1 | Admin · dejar lista y entregar | C de impresa a lista y de lista a entregada, sin salida posterior. Sin comprobación específica del receptor en la transición | F284–296,653–753,2021–2083 | — | Salto, repetición, propia, histórica y constancia de recepción · Q6 |

## QR, comunicaciones y datos personales

| ID · prioridad | Perfil · acción y recurso | Resultado observado y propiedad | Control | Existe | Falta comprobar · decisión |
| --- | --- | --- | --- | --- | --- |
| 15a P1 | Servicio · asignar folio y QR | C aprobación autorizada, reutiliza identidad existente o asigna contador por año y prefijo. D escritura directa del contador | F731,2085–2118, D21–65 | — | Dos aprobaciones, folio previo y acceso directo |
| 15b P1 | Admin · obtener o generar imagen | C solicitud existente, reutiliza URL o exige token y guarda PNG mediante Admin. Sin concesión directa al cliente para esa ruta | C217, F1253–1319, S35–59 | — | Sin rol, sin token, concurrencia, objeto y enlace simulados · Q4 |
| 15c P1 | Público · verificar QR | P sin sesión por función, formato obligatorio. Validez desde aprobación hasta entrega si perfil activo o ausente. Si hay coincidencia devuelve campos aun cuando no esté vigente | R, V20–42, F1202–1251 | QR, Lab solo inexistente con sesión | Anónimo real del emulador, inválido, desconocido, inactivo y lista de campos · Q8 |
| 16a P1 | Cliente · leer avisos | C `notifications` de UID propio o admin. D escritura directa y acceso cliente a `mail` | D51–54, D21–65 | — | Tercero, consulta sin filtro y escritura incluso admin · Q9 |
| 16b P1 | Servicio · encolar correo | C por alta o transición con plantilla, par de documentos con ID común para el titular. Omite entrega histórica. Sin transporte en laboratorio | F414,752,1053,1171,2160–2227 | Lab siembra manual, Saeko parcial | Comprobar generación efectiva por evento, omisiones, destino ficticio y reintento · Q9 |
| 17a P1 | Admin · consultar y exportar auditoría | C lectura general, panel limita consulta reciente y exporta localmente. D escritura directa de clientes | D56–59, J20–30, H1181 | — | Lectura ordinaria, manipulación, cambio de sesión y alcance CSV · Q9 |
| 17b P1 | Servicio · registrar acciones | C por operación autorizada. Solicitudes y lotes en transacción, gestión de administradores e importaciones con pasos separados | F413,577,641,744,790,878,960,1380–1404,1469,2573–2624 | Alta, Nombre, Saeko | Actor, entidad, antes/después, operación denegada y fallo parcial · Q9 |
| 18a P1 | Admin · exportar perfiles e histórico | C lectura global paginada, histórico filtrado por origen en cliente. Reportes procesan datos ya leídos | I61, C107, H1106, D28–40 | Perfil, Panel | Tercero, revocación entre páginas, campos y ausencia de escrituras · Q9 |
| 18b P1 | Titular o admin · consultar datos asociados | C lectura de documento autorizado completo. Alcance propio en solicitudes y avisos, acceso general administrativo. Auditoría puede conservar copias de datos previos | D28–40,51–59, F2180–2212,2573–2624 | Lab lectura parcial | Inventario de campos permitidos por canal, persistencia y desuscripción · Q8 Q9 |

## Decisiones de Sistemas

Las siguientes son preguntas de política y alcance. La prioridad ordena la revisión de M1.4 sin reclasificar los hallazgos operativos. El comportamiento que se aparta de una expectativa propuesta se debe registrar antes de plantear correcciones.

| Ref. | Diferencia observada e impacto potencial | Dictamen solicitado |
| --- | --- | --- |
| Q1 P1 · 02–05 | [SDD `3 y `7](../SDD.md) describe Google institucional. [H05](evidencia-operativa-m0.md) recoge históricamente dos proveedores. F2663 rechaza solo el valor falso de verificación. F313 admite correo de los datos en ausencia del claim. Las reglas de titularidad no repiten ese control institucional | ¿Se exige exclusivamente Google, correo del token y verificación positiva en cada operación? ¿Qué hacer con identidad incompleta y qué representación sintética se aprueba para la política de dominio? |
| Q2 P1 · 01,03,10 | La resolución del rol usa registro activo o lista inicial, mientras que las operaciones leen claims. Un cambio de registro no prueba la revocación inmediata de sesiones ni del acceso a datos ya leídos | ¿Qué plazo se acepta para hacer efectiva la baja, qué sesiones deben cerrarse y qué campos puede crear el titular? ¿Qué prevalece con claims contradictorios? |
| Q3 P1 · 04,05,07 | El perfil ausente permite valores derivados. La restricción académica de alta no aparece en el seguimiento de rechazadas. Reposición pide evidencia sin consultar una primera previa como requisito | ¿Se admite solicitud sin perfil o reposición sin antecedente? ¿Qué lecturas y correcciones conserva quien deja de estar activo? |
| Q4 P1 · 06,07,15 | Las reglas comprueban ruta y metadatos. La vinculación de adjuntos en F1935 y la disponibilidad mediante URL tienen alcance distinto. Posibles archivos huérfanos o referencias sin correspondencia demostrada | ¿Qué vínculo entre UID, solicitud, objeto, bucket y URL debe probarse? ¿Qué vigencia y tratamiento de referencias y objetos sobrantes se requiere? |
| Q5 P1 · 04,11 | [SPEC, líneas 246–255](../SPEC.md) describe entregadas. H2829 interpreta estado vacío como entregada y F1649 también admite impresas. F1855 fusiona estado activo. La importación por bloques puede dejar avance parcial | ¿Qué fuente prevalece ante perfil inactivo, UID o datos discrepantes? ¿Se admiten ambos estados y el valor por defecto? ¿Cómo conciliar fallos parciales sin reactivar ni duplicar por error? |
| Q6 P1 · 08,09,13,14 | [SPEC, líneas 150–154](../SPEC.md) y [SDD, líneas 423–429](../SDD.md) permiten autoaprobación. El bloqueo por lote afecta la transición individual. Imprimir en navegador y acreditar entrega son operaciones distintas | ¿Se ratifica la autogestión también en corrección y entrega? ¿Qué constancia se exige de reimpresión y receptor? ¿Cómo resolver vínculos de lote incoherentes? |
| Q7 P2 · 12 | La interfaz guarda fondos y diseños. El permiso de escritura de ajustes incluye borrar, a diferencia de los objetos de Storage | ¿Qué campos y acciones de borrado se admiten y qué cambios de plantilla requieren auditoría? |
| Q8 P1 · 15,18 | La verificación pública devuelve datos de una coincidencia aunque resulte no vigente y puede validar sin perfil. Riesgo de divulgar información innecesaria | ¿Qué campos y vigencia aprobar para perfil ausente, baja, suspensión, egreso o credencial histórica? ¿Qué conservar en respuestas negativas? |
| Q9 P1 · 16–18 | Las copias de datos en avisos, auditoría y exportaciones amplían la superficie de lectura. [SPEC](../SPEC.md) pide trazabilidad administrativa. No se observa registro equivalente para toda descarga o modificación de plantilla | ¿Qué destinatarios, columnas, retención y trazas por operación se autorizan? ¿Cómo conciliar eventos parciales y avisos repetidos? |

## Propuesta de pruebas

**Estimación inicial de 148 escenarios**. Contar cada caso una vez por objetivo principal. Los de integración recorren varias capas y se cuentan aparte aunque comprueben también un rechazo. Las variantes de datos pueden ampliar la estimación. Orden sugerido de arriba abajo, con prioridad P1 para las barreras de acceso. En cada módulo resolver primero la expectativa de su fila. Ningún caso nuevo está implementado o ejecutado.

| Módulo | Positivos | Negativos | Integración | Dependencia |
| --- | ---: | ---: | ---: | --- |
| 01 Sesión | 2 | 2 | 2 | Reloj y dos sesiones |
| 02 Identidad | 1 | 3 | 1 | Proveedor simulado · Q1 |
| 03 Usuarios | 3 | 5 | 2 | Claims de prueba · Q2 |
| 10 Administradores | 3 | 5 | 2 | Usuarios y renovación |
| 04 Perfiles | 2 | 3 | 1 | Usuarios y correo |
| 06 Archivos | 4 | 7 | 2 | Dos UID y objetos mínimos |
| 05 Solicitudes | 4 | 6 | 2 | Perfiles y archivos |
| 07 Correcciones | 2 | 4 | 1 | Rechazo y adjuntos |
| 08 Nombre | 1 | 3 | 1 | Estado, rol y nombre previo |
| 09 Transiciones | 3 | 5 | 2 | Solicitudes y actor |
| 15 QR | 3 | 5 | 2 | Estados y perfil |
| 11 Importación | 2 | 4 | 2 | Perfiles, roles e historial |
| 13 Lotes | 3 | 5 | 2 | Aprobaciones |
| 14 Impresión y entrega | 3 | 4 | 2 | Lotes y QR |
| 16 Avisos | 2 | 3 | 2 | Transiciones y cola local |
| 17 Auditoría | 2 | 3 | 2 | Eventos y actor |
| 18 Datos y exportaciones | 1 | 3 | 2 | Sesión, páginas y trazas |
| 12 Plantillas | 2 | 4 | 1 | Admin, reglas y archivos |
| Total | 43 | 74 | 31 | Alcance sujeto a dictamen |

1. **Preparar el aislamiento.** Reutilizar [M1.3](validacion-emuladores.md#reproducción) y sus dos ciclos. Aprovisionar antes de cortar red. Exigir solo loopback, proyecto `demo-credenciales-tup`, bucket de prueba, Auth 9099, Firestore 8080, Storage 9199 y Functions 5001. Detener antes de inicializar si falta una señal. Cargar las mismas reglas versionadas, sin relajarlas.
2. **Preparar identidades.** Crear sesiones separadas para anónimo, dos titulares y admin con claims sintéticos, cruzando los tres tipos, perfiles ausentes y estados académicos. Usar dominios reservados, archivos sintéticos y referencias locales. La identidad de Lab no supera por sí sola el filtro institucional. Proponer un doble de la frontera de identidad para positivos de dominio y administradores iniciales. Mantener identificadas esas pruebas unitarias. Dejar los positivos integrados sujetos a una identidad ficticia aceptada por Sistemas sin conexiones externas ni excepciones en reglas.
3. **Separar permisos de preparación.** Reservar Admin SDK para siembra, inspección y limpieza dentro del laboratorio. Ejecutar cada operación protegida con cliente sin sesión, titular, tercero y admin según corresponda. Contrastar navegación con dobles Angular, lectura puntual, consulta, suscripción, mutación directa y función invocable. Probar sesión previa y renovada después de quitar acceso. Confirmar que la cuenta nueva no herede datos.
4. **Verificar efectos.** En positivos comprobar contenido permitido, propietario, estado, trazas, folio único y documentos asociados. En negativos distinguir autenticación, permiso, dato inválido y precondición. Comparar antes y después para detectar lecturas indebidas, escrituras, contadores o avisos inesperados. Simular concurrencia y fallos entre pasos. En integración recorrer alta, rechazo, seguimiento, aprobación, lote, entrega y verificación pública, y por separado histórico y revocación. Correlacionar avisos por ID en Firestore sin extensión ni transporte.
5. **Cerrar cada caso.** Cancelar listeners, cerrar sesión y retirar solo datos sintéticos del caso en el proyecto validado, incluso tras fallo. Verificar ausencia de residuos y repetir desde vacío. Conservar ID, SHA, capa, perfil ficticio, resultado esperado y real, evidencia saneada y motivos de omisión. Separar fallos de infraestructura y producto. Informar discrepancias a Sistemas sin modificar reglas. Para cerrar A13.02 exigir resultados de cada permiso y denegación aplicable de la matriz aprobada, incluidos interfaz y límite de datos.
