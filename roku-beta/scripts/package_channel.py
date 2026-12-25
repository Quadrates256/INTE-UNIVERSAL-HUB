#!/usr/bin/env python3
import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_DIRECTORIES = ("source", "components", "images")


def package(output):
    required = [
        ROOT / "manifest",
        *(ROOT / directory for directory in PACKAGE_DIRECTORIES),
    ]
    for path in required:
        if not path.exists():
            raise FileNotFoundError(f"Required Roku package path is missing: {path}")

    files = [ROOT / "manifest"]
    for directory in PACKAGE_DIRECTORIES:
        files.extend(path for path in (ROOT / directory).rglob("*") if path.is_file())
    if not any(path.name == "hub-repository-qr.png" for path in files):
        raise FileNotFoundError("The generated Hub QR image is required in the Roku package.")

    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "w", ZIP_DEFLATED) as archive:
        for path in sorted(files):
            archive.write(path, path.relative_to(ROOT).as_posix())
    return output


def main():
    parser = argparse.ArgumentParser(description="Build the Roku Developer Installer package.")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("/tmp/inte-universal-cloud-roku-beta.zip"),
    )
    args = parser.parse_args()
    result = package(args.output)
    print(f"Created Roku sideload package: {result}")


if __name__ == "__main__":
    main()
