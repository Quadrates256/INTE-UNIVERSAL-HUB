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
        "<meta name=\"theme-color\" content=\"#08111f\">"
        "<title>INTE UNIVERSAL CLOUD</title>"
        "<style>body{margin:0;padding:4rem 1.25rem;background:#08111f;color:#eef4ff;"
        "font:1rem system-ui,sans-serif}main{max-width:48rem;margin:auto}h1{font-size:clamp(2rem,8vw,4rem)}"
        "a{display:inline-block;margin:.5rem .5rem .5rem 0;padding:1rem 1.25rem;border-radius:.6rem;"
        "background:#162b43;color:#9ce2ff;text-decoration:none;font-weight:700}</style>"
        "<main><p>INTE UNIVERSAL CLOUD</p><h1>Choose your beta experience</h1>"
        "<p>The Cloud of Record remains the single source of configuration and status.</p>"
        "<a href=\"inte-universe-hub.html\">Open the INTE UNIVERSAL HUB</a>"
        "<a href=\"cloud-app/\">Open the Cloud + AIFMA beta app</a></main>"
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
