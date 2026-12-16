import unittest

import documents as doc


class DocumentsTest(unittest.TestCase):
    entry = "IMP-2099-01-01-001"
    base = {"A99.01": doc.Criterion("DEBE", "N", "—", "M1")}
    movement = "| IMP-2099-01-01-001 | A99.01 | N | P | P2 | [Motivo](guia.md) |"

    def test_relative_paths_and_anchors(self):
        docs = {"README.md": "[Ir](docs/a.md#secci%C3%B3n-12)", "docs/a.md": "# Sección 1.2"}
        self.assertEqual(doc.validate_links(docs, set(docs)), 1)

    def test_missing_file(self):
        with self.assertRaisesRegex(ValueError, "ruta inexistente"):
            doc.validate_links({"a.md": "[Ir](missing.md)"}, {"a.md"})

    def test_missing_anchor(self):
        with self.assertRaisesRegex(ValueError, "ancla inexistente"):
            doc.validate_links({"a.md": "[Ir](#falta)"}, {"a.md"})

    def test_ignore_remote_and_code(self):
        text = "[Externo](https://example.invalid)\n```md\n[Ir](#falta)\n```"
        self.assertEqual(doc.validate_links({"a.md": text}, {"a.md"}), 0)

    def test_duplicate_id(self):
        with self.assertRaisesRegex(ValueError, "ID repetido"):
            doc.unique(self.base.copy(), "A99.01", self.base["A99.01"])

    def test_history_protected(self):
        with self.assertRaisesRegex(ValueError, "Auditoría"):
            doc.baseline(b"modificado", "")

    def test_movement_preserves_history(self):
        updated = doc.advance(self.base, self.movement, [self.entry])
        self.assertEqual(doc.metrics(self.base)[0], "1 / 0")
        self.assertEqual(doc.metrics(updated)[0], "1 / 1")
        self.assertEqual(doc.metrics(updated)[5], "sin base")
        progress = self.movement.replace("N | P", "P | C").replace(self.entry, self.entry[:-1] + "2")
        result = doc.advance(updated, progress, [self.entry[:-1] + "2"])
        self.assertEqual(doc.metrics(result)[6], "1 / 1 = 100,0 %")

    def test_invalid_movements(self):
        for invalid in [self.movement.replace(" N ", " C "), self.movement.replace("P2", "—"),
                        self.movement.replace("A99", "A98"), self.movement.replace("](", " "),
                        self.movement + "\n" + self.movement]:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                doc.advance(self.base, invalid, [self.entry])

    def test_wrong_denominator(self):
        with self.assertRaisesRegex(ValueError, "Aplicables"):
            doc.check_totals("| Indicador | Auditoría |\n| --- | --- |\n| Aplicables | 1 / 1 |",
                             [self.base])

    def test_anchor_inside_code_is_not_a_target(self):
        text = "```bash\n# falsa\n```\n[Ir](#falsa)"
        with self.assertRaisesRegex(ValueError, "a.md:4: ancla inexistente"):
            doc.validate_links({"a.md": text}, {"a.md"})

    def test_continuity_requires_pin_and_latest_entry(self):
        link = f"https://github.com/victoryama-wq/tecplayacar-webapp-standards/tree/{doc.STANDARD}"
        docs = dict.fromkeys(doc.REQUIRED, f"[Tecplayacar Webapp Standards 0.3.0]({link})")
        docs[doc.STATUS] = (f"[Tecplayacar 0.3.0]({link}) "
                            f"[{self.entry}](docs/implementation-log.md#{self.entry.lower()})")
        docs[doc.LOG] += "\n## " + self.entry
        self.assertEqual(doc.continuity(docs), [self.entry])
        for key, value in [("AGENTS.md", doc.STANDARD), (doc.LOG, docs[doc.LOG] + "\n" + docs[doc.LOG]),
                           (doc.STATUS, docs[doc.STATUS].split(" [IMP")[0])]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                doc.continuity({**docs, key: value})
