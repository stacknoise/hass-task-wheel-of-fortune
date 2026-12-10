"""CI-Prüfung: Alle Dateien mit der Versionsnummer des Releases stimmen überein."""

from __future__ import annotations

import json
import sys
import tomllib
from pathlib import Path
from typing import Final

ROOT: Final = Path(__file__).resolve().parent.parent
PACKAGE: Final = "custom_components/task_wheel"
ENCODING: Final = "utf-8"
EXIT_OK: Final = 0
EXIT_FAIL: Final = 1
MESSAGE_OK: Final = "Versionsprüfung bestanden."

# Dateien mit der Versionsnummer des Releases (Release-Anleitung in docs/DEVELOPMENT.md)
JSON_VERSION_FILES: Final = (
    f"{PACKAGE}/manifest.json",
    "frontend/package.json",
    "e2e/package.json",
)
LOCK_FILES: Final = ("frontend/package-lock.json", "e2e/package-lock.json")
PYPROJECT: Final = "pyproject.toml"


def read_versions(root: Path) -> dict[str, str]:
    """Liest die Versionen aller Dateien, die bei einem Release angehoben werden."""
    versions = {
        name: json.loads((root / name).read_text(ENCODING))["version"]
        for name in JSON_VERSION_FILES
    }
    for name in LOCK_FILES:
        lock = json.loads((root / name).read_text(ENCODING))
        versions[name] = lock["version"]
        versions[f"{name} (Wurzelpaket)"] = lock["packages"][""]["version"]
    pyproject = tomllib.loads((root / PYPROJECT).read_text(ENCODING))
    versions[PYPROJECT] = pyproject["project"]["version"]
    return versions


def version_problems(versions: dict[str, str]) -> list[str]:
    """Meldet Dateien, deren Version von der des Manifests abweicht."""
    expected = versions[f"{PACKAGE}/manifest.json"]
    return [
        f"{name}: Version {found} statt {expected} (wie manifest.json)"
        for name, found in versions.items()
        if found != expected
    ]


def main() -> int:
    """Einstiegspunkt für CI: gibt jeden Befund aus, Rückgabe 1 bei mindestens einem."""
    problems = version_problems(read_versions(ROOT))
    report = "\n".join(problems) if problems else MESSAGE_OK
    (sys.stderr if problems else sys.stdout).write(f"{report}\n")
    return EXIT_FAIL if problems else EXIT_OK


if __name__ == "__main__":
    sys.exit(main())
