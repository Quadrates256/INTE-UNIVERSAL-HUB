import re
import sys
import struct
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from shutil import which
from subprocess import run
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from package_channel import package


class RokuPackageTest(unittest.TestCase):
    def test_scenegraph_xml_is_well_formed(self):
        for path in (ROOT / "components").glob("*.xml"):
            with self.subTest(path=path.name):
                ET.parse(path)

    def test_scene_and_task_scripts_are_in_the_package(self):
        scene = ET.parse(ROOT / "components/HomeScene.xml").getroot()
        component = ET.parse(ROOT / "components/ManifestTask.xml").getroot()
        self.assertEqual("HomeScene", scene.attrib["name"])
        self.assertEqual("ManifestTask", component.attrib["name"])
        for path in (
            ROOT / "source/main.brs",
            ROOT / "components/HomeScene.brs",
            ROOT / "components/ManifestTask.brs",
        ):
            self.assertTrue(path.is_file(), path)

    def test_scenegraph_buttons_are_populated_by_scene_script(self):
        source = (ROOT / "components/HomeScene.brs").read_text(encoding="utf-8")
        self.assertIn('m.navigation.buttons = ["Overview", "Platforms", "Services", "Refresh status"]', source)

    def test_manifest_fetch_points_to_canonical_control_plane(self):
        source = (ROOT / "components/HomeScene.brs").read_text(encoding="utf-8")
        self.assertIn(
            "raw.githubusercontent.com/Quadrates256/INTE-UNIVERSAL-CLOUD-OF-RECORD/main/CLOUD-MANIFEST.json",
            source,
        )

    def test_manifest_rejects_invalid_mode_instead_of_reporting_active(self):
        source = (ROOT / "components/ManifestTask.brs").read_text(encoding="utf-8")
        self.assertIn('manifest.fleet.mode <> "active"', source)
        self.assertIn('manifest.fleet.mode <> "paused"', source)
        self.assertIn('type(manifest) <> "roAssociativeArray"', source)

    def test_deep_link_ids_are_internal_screens_only(self):
        source = (ROOT / "components/HomeScene.brs").read_text(encoding="utf-8")
        for content_id in ("overview", "home", "platforms", "services", "status"):
            with self.subTest(content_id=content_id):
                self.assertIn(f'"{content_id}"', source)
        self.assertIn("return -1", source)

    def test_qr_asset_and_visible_destination_match(self):
        scene = ET.parse(ROOT / "components/HomeScene.xml").getroot()
        poster = scene.find(".//Poster[@id='hubQr']")
        self.assertIsNotNone(poster)
        image_path = ROOT / poster.attrib["uri"].removeprefix("pkg:/")
        self.assertTrue(image_path.is_file())

        url = "https://github.com/Quadrates256/INTE-UNIVERSAL-HUB"
        text = scene.find(".//Label[@id='hubUrl']").attrib["text"]
        self.assertEqual(url.removeprefix("https://"), text)
        self.assertGreater(image_path.stat().st_size, 100)
        self.assertEqual(b"\x89PNG\r\n\x1a\n", image_path.read_bytes()[:8])

    def test_qr_png_decodes_to_the_visible_public_hub_url_when_scanner_is_installed(self):
        scanner = which("zbarimg")
        if scanner is None:
            self.skipTest("zbarimg is not installed; device QR scan remains a manual beta check")
        image_path = ROOT / "images/hub-repository-qr.png"
        result = run([scanner, "--quiet", "--raw", str(image_path)], check=True, capture_output=True, text=True)
        self.assertEqual("https://github.com/Quadrates256/INTE-UNIVERSAL-HUB", result.stdout.strip())

    def test_qr_png_contains_valid_png_dimensions_and_payload(self):
        image = (ROOT / "images/hub-repository-qr.png").read_bytes()
        self.assertEqual(b"\x89PNG\r\n\x1a\n", image[:8])
        width, height = struct.unpack(">II", image[16:24])
        self.assertGreaterEqual(width, 256)
        self.assertEqual(width, height)

    def test_developer_installer_zip_has_roku_files_at_archive_root(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = package(Path(temp_dir) / "roku-beta.zip")
            with ZipFile(output) as archive:
                paths = set(archive.namelist())

        self.assertIn("manifest", paths)
        self.assertIn("source/main.brs", paths)
        self.assertIn("components/HomeScene.xml", paths)
        self.assertIn("components/ManifestTask.brs", paths)
        self.assertIn("images/hub-repository-qr.png", paths)
        self.assertFalse(any(path.startswith("roku-beta/") for path in paths))

    def test_status_labels_keep_unconfigured_and_prototype_states_explicit(self):
        source = (ROOT / "components/HomeScene.brs").read_text(encoding="utf-8")
        self.assertIn('deviceStatus = "not-configured"', source)
        self.assertIn('walletStatus = "prototype-not-connected"', source)
        self.assertRegex(source, re.compile(r"CONTROL PLANE UNAVAILABLE"))
        self.assertIn("m.platforms = result.platforms", source)
        self.assertIn('m.routeTitle.text = "STATUS UNAVAILABLE"', source)
        self.assertIn("UCase(platform.status)", source)
        self.assertIn("No balances, transfers, or financial actions", source)


if __name__ == "__main__":
    unittest.main()
