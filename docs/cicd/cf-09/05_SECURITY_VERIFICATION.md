# 05 — Security Verification

## Secret Scanning

- **Gitleaks (Git History)**: `gitleaks detect --source .` scanned 8 commits (4.93 MB) -> **0 leaks found** (exit 0).
- **Gitleaks (Working Tree)**: `gitleaks detect --source . --no-git` scanned 156.22 MB -> **0 leaks found** (exit 0).
- **CI Tracked-File Secret Scan**: `node scripts/ci/check-secrets.mjs` -> **PASS** (0 forbidden files, 0 secret patterns).
- **Dependency Vulnerability Audit**: `pnpm audit --audit-level=high` -> **No known vulnerabilities found** (exit 0).

## GitHub Token & Repository Access

- Current `gh` CLI PAT (`github_pat_*`) has `Contents: Read & Write` (verified via `git push`) and `Metadata: Read`, but returned HTTP 403 for:
  - `Pull requests` (`createPullRequest`)
  - `Secrets` (`/actions/secrets`)
  - `Variables` (`/actions/variables`)
  - `Environments` (`/environments`)
  - `Administration` (`/branches/main/protection`)
- See `08_REMAINING_OWNER_ACTIONS.md` for exact least-privilege PAT permissions and GitHub UI steps.

## Frontend Integrity

- **Protected files**: 298 files in `src/main/resources/static/`
- **Content diff vs `feature/cf-full-integration` (`7bcc21e`)**: `0` changes (`git diff --stat --ignore-cr-at-eol feature/cf-full-integration HEAD -- src/main/resources/static` = empty).
