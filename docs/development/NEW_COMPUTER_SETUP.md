# New Computer Setup (Home, School, Windows, Linux, macOS)

This guide enables a developer to clone `ttsoftware.tech` on any new machine and run the full stack locally without access to the original home computer or production secrets.

## 1. Install Required Tools

| Tool | Required Version | Notes |
|---|---|---|
| Node.js | `24.x` (`>=24.0.0`) | Matches `.node-version` and CI |
| pnpm | `12.23.0` (`>=10.0.0`) | Declared in `package.json` `packageManager` |
| Git | `2.40+` | Standard HTTPS or SSH |
| GitHub CLI (`gh`) | Optional | Useful for PRs and CI status |

Wrangler, TypeScript, Vitest, and Playwright are **project-local devDependencies** — do not install Wrangler globally.

## 2. Authenticate with GitHub

On personal machines:
```bash
gh auth login
```
On **shared or school-managed computers**:
- Use individual authenticated sessions only.
- Never store persistent production Cloudflare tokens or admin PATs in shared folders.
- Sign out (`gh auth logout`) and remove local `.dev.vars` / `.wrangler` when finished if the machine is shared.

## 3. Clone and Bootstrap

```bash
git clone https://github.com/tt25304025-dev/ttsoftware.tech.git
cd ttsoftware.tech
pnpm install --frozen-lockfile
pnpm run setup:dev
```

If you also want to run Playwright browser tests locally:
```bash
pnpm run setup:dev -- --with-browsers
pnpm run test:browser
```

## 4. Platform-Specific Notes

- **Windows 11 / PowerShell**: All scripts use cross-platform Node.js (`node scripts/...`). Do not run `&&` in Windows PowerShell 5.1; use `;` or separate lines.
- **Linux / macOS**: Same `pnpm` commands work identically.
- **School-Managed Computers**: Docker is **not** required. If Playwright browser downloads are blocked by school network/admin policies, `pnpm test`, `pnpm run typecheck`, `pnpm run build`, and `pnpm run dev` still work natively.
