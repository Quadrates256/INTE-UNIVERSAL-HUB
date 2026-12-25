#!/usr/bin/env python3
import argparse
import html
import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IGNORED = shutil.ignore_patterns(
    ".git",
    ".github",
    "worker",
    "infra",
    "scripts",
    "node_modules",
)


def build(manifest_path, output_path):
    manifest = json.loads(Path(manifest_path).read_text(encoding="utf-8"))
    mode = manifest.get("fleet", {}).get("mode")
    if mode not in {"active", "paused"}:
        raise ValueError("manifest fleet.mode must be active or paused")

    output = Path(output_path)
    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise FileExistsError(f"Pages output directory must be empty: {output}")

    if mode == "paused":
        message = html.escape(manifest["fleet"]["maintenanceMessage"])
        (output / "index.html").write_text(
            "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            f"<title>INTE UNIVERSAL CLOUD — Paused</title><main><h1>Service paused</h1><p>{message}</p></main>"
            "</html>\n",
            encoding="utf-8",
        )
        return "paused"

    shutil.copytree(ROOT, output, ignore=IGNORED, dirs_exist_ok=True)
    (output / "index.html").write_text(
        "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\">"
        "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
        "<meta http-equiv=\"refresh\" content=\"0;url=inte-universe-hub.html\">"
        "<title>INTE UNIVERSAL HUB</title>"
        "<p><a href=\"inte-universe-hub.html\">Open the INTE UNIVERSAL HUB</a></p>"
        "</html>\n",
        encoding="utf-8",
    )
    return "active"


def main():
    parser = argparse.ArgumentParser(description="Build the static Hub Pages artifact.")
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()
    mode = build(args.manifest, args.output)
    print(f"Built {mode} static Pages artifact at {args.output}.")


if __name__ == "__main__":
    main()
