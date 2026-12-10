"""Tests der Versionsprüfung."""

from tools import check_versions as check


def test_repository_versions_are_consistent() -> None:
    assert check.version_problems(check.read_versions(check.ROOT)) == []


def test_version_problems() -> None:
    manifest = f"{check.PACKAGE}/manifest.json"
    assert check.version_problems({manifest: "1.0.0", "x": "1.0.0"}) == []
    assert "0.9.0" in check.version_problems({manifest: "1.0.0", "x": "0.9.0"})[0]


def test_main_reports_success(capsys) -> None:
    assert check.main() == check.EXIT_OK
    assert check.MESSAGE_OK in capsys.readouterr().out
