"""Validación local sin dependencias. Ejecutar desde la raíz del repositorio."""
import hashlib
import re
import subprocess
from collections import Counter
from dataclasses import dataclass, replace
from pathlib import Path
from urllib.parse import unquote, urlsplit

STANDARD = "09899b0dbc43a5dd50133fd1cba11a28d8847bac"
AUDIT = "docs/auditoria-estandar-tecplayacar-0.2.0.md"
PLAN = "docs/plan-mantenimiento-tecplayacar.md"
MATRIX = "docs/matriz-seguimiento-mantenimiento.md"
LOG = "docs/implementation-log.md"
STATUS = "PROJECT_STATUS.md"
REQUIRED = ("README.md", "AGENTS.md", STATUS, LOG, MATRIX, PLAN, "docs/project-profile.md")
# Huellas de los cortes aceptados. La tabla de movimientos queda fuera de la huella.
AUDIT_DIGEST = "ab43bcd50ade2da65da4acb3f004b3bca5174f9076e4934b4c93bfbb8aaaa392"
HISTORY_DIGEST = "577b64190762a9af6c51e2fc5abc43c6a584206100e1fab2f18d77d893fd07e6"
LEDGER = "## Seguimiento posterior a M0.5"
ENTRY = r"IMP-\d{4}-\d{2}-\d{2}-\d{3}"


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def fields(line):
    return [v.strip() for v in line.strip().strip("|").split("|")]


def prose(text):
    # Conservar los números de línea. Los ejemplos cercados no definen anclas.
    return re.sub(r"^```.*?^```[ \t]*$", lambda m: "\n" * m[0].count("\n"),
                  text, flags=re.M | re.S)


def anchors(text):
    result = set()
    for title in re.findall(r"^#{1,6} (.*)$", text, re.M):
        slug = re.sub(r"[^\w -]", "", title.strip().lower()).replace(" ", "-")
        candidate = slug
        suffix = 0
        while candidate in result:
            suffix += 1
            candidate = f"{slug}-{suffix}"
        result.add(candidate)
    return result


def validate_links(docs, tracked):
    targets = {name: anchors(prose(text)) for name, text in docs.items()}
    directories = {str(d) for f in tracked for d in Path(f).parents}
    count = 0
    for name, text in docs.items():
        # Enlaces Markdown en línea, incluidas imágenes. No abrir URLs externas.
        content = prose(text)
        for match in re.finditer(r"\[[^\]\n]*\]\(([^)\n]*)\)", content):
            link = urlsplit(match[1].strip())
            if link.scheme in ("https", "http", "mailto") or link.netloc:
                continue
            where = f"{name}:{content.count(chr(10), 0, match.start()) + 1}"
            require(not link.scheme and link.geturl(), f"{where}: referencia inválida")
            target = Path(name)
            if link.path:
                path = unquote(link.path)
                target = Path(path.lstrip("/")) if path.startswith("/") else target.parent / path
            try:
                dest = str(target.resolve().relative_to(Path.cwd()))
            except ValueError as error:
                raise ValueError(f"{where}: destino fuera del repositorio") from error
            require(dest in tracked or dest in directories, f"{where}: ruta inexistente {dest}")
            if link.fragment:
                require(unquote(link.fragment) in targets.get(dest, set()),
                        f"{where}: ancla inexistente {link.fragment} en {dest}")
            count += 1
    return count


@dataclass(frozen=True)
class Criterion:
    level: str
    state: str
    priority: str
    owner: str


def unique(rows, key, value):
    require(key not in rows, f"ID repetido: {key}")
    rows[key] = value


def baseline(audit, matrix):
    require(hashlib.sha256(audit).hexdigest() == AUDIT_DIGEST, "Auditoría histórica alterada")
    history = matrix[matrix.index("## M0\n"):].split(LEDGER)[0].rstrip()
    require(hashlib.sha256(history.encode()).hexdigest() == HISTORY_DIGEST,
            "Matriz histórica alterada. Usar el seguimiento posterior")
    source = audit.decode().splitlines()
    original, additions, changes = {}, {}, {}
    owner = None
    for line in history.splitlines():
        if re.fullmatch(r"## M\d+", line):
            owner = line[3:]
        if line.startswith("| [A"):
            description, classification, *_ = fields(line)
            key, number = re.match(r"\[(A\d\d\.\d\d)\].*#L(\d+)\)", description).groups()
            level, result, priority = classification.split(" · ")
            row = source[int(number) - 1]
            require(row.startswith(f"| {key} · {level} |") and f"**{result}**" in row
                    and description.split(") · ", 1)[1] in row, f"{key}: origen discordante")
            unique(original, key, Criterion(level, result, priority, owner))
        elif line.startswith("| A18."):
            key, level, state, priority, package, _ = fields(line)
            unique(additions, key, Criterion(level, state, priority, package))
        elif "C → P" in line and line.startswith("| A"):
            unique(changes, fields(line)[0].split()[0], "P")
    require(len(original) == 72 and set(changes) == {"A05.02", "A05.04"}
            and set(additions) == {f"A18.0{i}" for i in range(1, 9)}, "Universo histórico")
    close6 = dict(original)
    close6["A08.03"] = replace(original["A08.03"], state="C")
    m05 = {**close6, **additions}
    for key, state in changes.items():
        require(m05[key].state == "C", key)
        m05[key] = replace(m05[key], state=state)
    return original, close6, m05


def advance(base, ledger, log_ids):
    current = dict(base)
    seen = set()
    for line in ledger.splitlines():
        if not line.startswith("|") or line.startswith(("| Registro |", "| ---")):
            continue
        entry, key, old, state, priority, proof = fields(line)
        require(entry in log_ids and key in current, f"Registro o criterio sin origen: {key}")
        require((entry, key) not in seen, f"Movimiento duplicado: {entry} {key}")
        seen.add((entry, key))
        require(old == current[key].state and state in {"C", "B", "P", "N"},
                f"{key}: transición incoherente")
        require(priority in ({"—"} if state == "N" else {"P0", "P1", "P2", "P3"}),
                f"{key}: prioridad inválida")
        require("](" in proof, f"{key}: falta referencia a evidencia o justificación")
        current[key] = replace(current[key], state=state, priority=priority)
    require(seen, "Faltan movimientos de seguimiento")
    return current


def counts(rows):
    c = Counter(row.state for row in rows)
    return tuple(c[key] for key in "CBPN")


def ratio(x, y):
    return f"{x} / {y} = {100*x/y:.1f} %".replace(".", ",") if y else "sin base"


def metrics(rows):
    data = list(rows.values())
    c, b, p, n = counts(data)
    mc, mb, mp, mn = counts(r for r in data if r.level == "DEBE")
    return [f"{len(data)} / {c+b+p}", f"{c} / {b} / {p} / {n}", f"{mc} / {mb} / {mp} / {mn}",
            ratio(c+b, c+b+p), ratio(c, c+b+p), ratio(c, c+b), ratio(mc, mc+mb+mp),
            *[" / ".join(str(sum(r.state == s and r.priority == f"P{i}" for r in data))
                         for i in range(4)) for s in "BP"]]


def check_totals(plan, snapshots):
    table = plan.split("| Indicador | Auditoría", 1)[1].split("\n\n", 1)[0].splitlines()
    for index, values in enumerate(zip(*(metrics(rows) for rows in snapshots)), 2):
        cells = fields(table[index])
        require(cells[1:] == list(values), f"{cells[0]}: se esperaba {values}")
    current = snapshots[-1]
    totals = {**{f"M{i}": [] for i in range(13)}, "Total": list(current.values())}
    for row in current.values():
        totals[row.owner].append(row)
    sequence = plan.split("| Paquete | Prioridad |")[1].split("\n\n")[0].splitlines()[2:]
    for line in sequence:
        name, _, _, *numbers = fields(line)
        key = "Total" if name == "Total" else name.split("]")[0][1:]
        group = totals.pop(key)
        c, b, p, n = counts(group)
        require(list(map(int, numbers)) == [len(group), c+b+p, c, b, p, n], f"Totales {key}")
    require(not totals, "Paquetes ausentes")
    for priority in ("P0", "P1", "P2", "P3", "Total"):
        _, b, p, _ = counts(r for r in current.values() if priority in (r.priority, "Total"))
        require(f"| {priority} | {b} | {p} |" in plan, f"Prioridad {priority}")


def continuity(docs):
    for name in REQUIRED:
        require(name in docs and STANDARD in docs[name], f"{name}: falta documento o SHA normativo")
    link = f"https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/{STANDARD}"
    for name in ("README.md", "AGENTS.md", STATUS, "docs/project-profile.md"):
        label = "Tecplayacar" if name == STATUS else "Tecplayacar Webapp Standards"
        require(f"[{label} 0.3.0]({link})" in docs[name], f"Referencia activa incorrecta: {name}")
    log_ids = re.findall(r"^## (IMP-.*)$", docs[LOG], re.M)
    require(log_ids and all(re.fullmatch(ENTRY, item) for item in log_ids)
            and len(set(log_ids)) == len(log_ids), "Identificadores IMP repetidos o inválidos")
    require(f"[{log_ids[-1]}](docs/implementation-log.md#{log_ids[-1].lower()})" in docs[STATUS],
            "Estado sin enlace al último IMP")
    return log_ids


def validate():
    files = set(subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")[:-1])
    docs = {f: Path(f).read_text(encoding="utf-8") for f in sorted(files) if f.endswith(".md")}
    log_ids = continuity(docs)
    print("Enlaces locales comprobados:", validate_links(docs, files))
    matrix = docs[MATRIX]
    require(matrix.count(LEDGER) == 1, "Falta seguimiento único")
    snapshots = baseline(Path(AUDIT).read_bytes(), matrix)
    current = advance(snapshots[-1], matrix.split(LEDGER)[1], log_ids)
    for name, rows in zip(("Auditoría", "PR #6", "M0.5", "Vigente"), (*snapshots, current)):
        print(name, *metrics(rows)[:7], sep=" | ")
    check_totals(docs[PLAN], (*snapshots, current))


if __name__ == "__main__":
    validate()
