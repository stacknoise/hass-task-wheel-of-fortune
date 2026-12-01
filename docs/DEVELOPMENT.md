# Development

For contributors. [← Back to the README](../README.md)

Short version of the rules (details in KONZEPT.md §10):

- Backend: Python 3.13, Home Assistant custom integration; frontend: Lit 3 + TypeScript (strict), built with Vite
- Factory + Strategy + Repository: factories create rule strategies by registration without `if/elif` chains, storage only through repositories
- Clear layers (constants, entry point, interfaces, application, domain, infrastructure); the import direction is checked in CI
- No literals in the code, everything through constants; no duplicated code
- Security and performance first: validated inputs, configuration for administrators only, drawing only in the backend
- **Every code change is logged in [docs/CODE_DOKU.md](CODE_DOKU.md)**; the README is updated for visible changes

Commands:

```bash
# Backend (Python 3.13)
python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements-dev.txt
ruff check . && ruff format --check . && mypy && lint-imports && pytest

# Frontend (Node 22)
cd frontend && npm ci && npm run lint && npm run typecheck && npm test && npm run build && npm run bundle-budget

# End-to-end test (Playwright against a real, fresh HA instance with the integration; runs in CI as job `e2e`)
# Procedure: build the frontend, start `hass -c <config>` with `custom_components/task_wheel`, then
cd e2e && npm ci && npx playwright install chromium && HA_URL=http://localhost:8123 npx playwright test

# Regenerate the README screenshots (a fresh HA instance with the integration is running on :8123, English UI)
cd e2e && npm ci && HA_LANGUAGE=en SHOT_DIR=../docs/screenshots npm run screenshots

# Generate the code documentation (code-doku/index.html) and check thresholds
python3 docs/code-doku/generate.py --check
```

## Continuous integration

Pull requests and `main` run the jobs `hassfest`, `HACS validation`, `lint`, `typecheck`, `architecture`
(import direction, duplicates), `test-backend`, `test-frontend`, `build-frontend` (incl. bundle budget), `e2e` (Playwright against a real Home Assistant), `audit` and
`docs-check` (code, tools, e2e tests or workflows changed ⇒ `docs/CODE_DOKU.md` has a new change-log row; versions and the module table are consistent) and `code-doku` (the generator runs, thresholds from `docs/CODE_DOKU.md` §1.1 are met). A weekly `Audit` workflow checks the npm and pip dependencies for new advisories. Dependabot keeps pip, npm and GitHub Actions up to date.

Please report security vulnerabilities confidentially, see [SECURITY.md](../SECURITY.md).


## CodeSkimr layers

`.codeskimr.toml` in the repository root defines the layers for CodeSkimr (Python backend and TypeScript panel). They mirror the layers of `docs/CODE_DOKU.md` §2 and the `import-linter` and `eslint-plugin-boundaries` rules. Layers only apply to folder projects in CodeSkimr (not to git projects). After a change: rescan the folder and run `check_rules`; violations are reported, not fixed by loosening `may_use`. Keep the file in sync when a package is added, renamed or moved.

### Convention check

`codeskimr check` (MCP: `check_conventions`) applies the default limits plus the `[conventions]` table of `.codeskimr.toml`. A field-assignment function whose duplicate finding (`CHK-102`) is a false positive gets the comment `codeskimr: allow CHK-102 <reason>` directly above it (`rg "codeskimr: allow CHK-102"` lists them). It only works for functions with cognitive complexity 0.

CodeSkimr 1.1.0-rc.9 does not count empty strings, `0.0`/`1.0` and texts passed directly to a raised exception, a parent constructor or a logging call as literals (`CHK-101`). A *plain constructor* is reported neither as `CHK-102` nor as `CHK-106` and needs no marker. It only stores parameters (also `value or Default()`) and calls the parent constructor. Storing a fixed value (`self._rounds = {}`, `this.label = ''`) makes a constructor a normal function again.

CodeSkimr (1.1.0-rc.9) has no setting for the following, so these findings are expected noise:

- `CHK-101` has no allow list. It reports field names passed to `ensure_*()`, `cast("T", x)`, keys in Python dict literals and, in TypeScript, Lit templates, union values, i18n keys and DOM names. The rule can only be switched off as a whole (`disabled_rules`); it stays on.
- `max_parameters` is global, there is no separate limit for constructors that are not plain, and `CHK-106` has no per-function exception (`DrawService.__init__`, `compose` in `runtime.py`).
- Test helpers named `*.testing.ts` are checked like production code (test detection uses folder names and the patterns of the language pack).

## Releasing (for developers)

1. Raise the version in all places, via pull request to `main`: `custom_components/task_wheel/manifest.json`,
   `pyproject.toml`, `frontend/package.json` and `e2e/package.json` (each with its `package-lock.json`, root package
   and top-level `version`), and the "Code-Version" in the header of `docs/CODE_DOKU.md`; add an entry to `CHANGELOG.md`
   and to the change log of `docs/CODE_DOKU.md`. `python3 tools/check_docs_consistency.py` (CI job `docs-check`) fails if
   the versions differ.
2. Wait until the CI of the merge commit on `main` is green, then set the tag: `git tag v0.9.4 && git push origin v0.9.4`,
   or enter the tag on GitHub under *Actions → Release → Run workflow* (the workflow creates it at the state of `main`)
3. The `Release` workflow checks that the tag and the manifest version match, that the commit is part of `main` and that
   all CI jobs are green on it (it waits for running jobs), builds the panel without write permissions on
   the repository and attaches `task_wheel.zip` and its checksum `SHA256SUMS` to the new GitHub release (see `hacs.json`:
   `zip_release`). Tags with a suffix (`v0.9.4-beta.1`) are published as a pre-release.
