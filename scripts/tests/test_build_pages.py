import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


SCRIPT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPT_DIR))

import build_pages


class BuildPagesTest(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.root = Path(self.tempdir.name) / "source"
        self.root.mkdir()
        (self.root / "inte-universe-hub.html").write_text("<h1>Hub</h1>", encoding="utf-8")
        (self.root / "cloud-app").mkdir()
        (self.root / "cloud-app" / "index.html").write_text("<h1>Beta app</h1>", encoding="utf-8")
        (self.root / "wallet-rails").mkdir()
        (self.root / "wallet-rails" / "README.md").write_text("# Approval blueprint", encoding="utf-8")
        (self.root / "about.txt").write_text("static asset", encoding="utf-8")
        self.manifest = Path(self.tempdir.name) / "manifest.json"
        self.output = Path(self.tempdir.name) / "site"

    def tearDown(self):
        self.tempdir.cleanup()

    def write_manifest(self, mode, message="Owner maintenance."):
        self.manifest.write_text(
            json.dumps({
                "fleet": {
                    "mode": mode,
                    "maintenanceMessage": message,
                },
            }),
            encoding="utf-8",
        )

    def test_active_build_preserves_static_payload_and_links_to_both_apps(self):
        self.write_manifest("active")

        with patch.object(build_pages, "ROOT", self.root):
            mode = build_pages.build(self.manifest, self.output)

        self.assertEqual("active", mode)
        self.assertEqual("<h1>Hub</h1>", (self.output / "inte-universe-hub.html").read_text(encoding="utf-8"))
        self.assertEqual("<h1>Beta app</h1>", (self.output / "cloud-app" / "index.html").read_text(encoding="utf-8"))
        self.assertEqual("# Approval blueprint", (self.output / "wallet-rails" / "README.md").read_text(encoding="utf-8"))
        entrypoint = (self.output / "index.html").read_text(encoding="utf-8")
        self.assertIn("inte-universe-hub.html", entrypoint)
        self.assertIn("cloud-app/", entrypoint)

    def test_paused_build_publishes_only_the_maintenance_entrypoint(self):
        self.write_manifest("paused", "<script>alert(1)</script>")

        mode = build_pages.build(self.manifest, self.output)

        self.assertEqual("paused", mode)
        self.assertFalse((self.output / "inte-universe-hub.html").exists())
        content = (self.output / "index.html").read_text(encoding="utf-8")
        self.assertIn("&lt;script&gt;", content)
        self.assertNotIn("<script>alert", content)

    def test_invalid_fleet_mode_fails_instead_of_publishing(self):
        self.write_manifest("unknown")

        with self.assertRaises(ValueError):
            build_pages.build(self.manifest, self.output)

    def test_existing_output_fails_instead_of_leaking_stale_site_content(self):
        self.write_manifest("paused")
        self.output.mkdir()
        (self.output / "inte-universe-hub.html").write_text("stale site", encoding="utf-8")

        with self.assertRaises(FileExistsError):
            build_pages.build(self.manifest, self.output)


if __name__ == "__main__":
    unittest.main()
