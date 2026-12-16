# 08 — Remaining Owner Actions

Because the active GitHub fine-grained PAT lacked repository administration, pull-request write, secrets, and environments permissions (HTTP 403), the repository owner must complete these final GitHub & Cloudflare UI steps:

## 1. Open and Merge the Pull Request into `main`

1. Visit: `https://github.com/tt25304025-dev/ttsoftware.tech/pull/new/feature/cf-09-portable-cicd`
2. Create the Pull Request targeting `main`.
3. Confirm `Required CI Gate` passes on the PR.
4. Merge the Pull Request into `main`.

## 2. Configure GitHub `staging` Environment & Secrets

In **Settings -> Environments -> `staging`**:
- Add **Secrets**:
  - `CLOUDFLARE_ACCOUNT_ID` = `ab1b767ed8ca3e4a99cfee764a2dc833`
  - `CLOUDFLARE_API_TOKEN_STAGING` = least-privilege Cloudflare API token (`Workers Scripts: Edit`, `D1: Edit`, `Account Settings: Read`)
- Add **Variables**:
  - `STAGING_URL` = `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`

## 3. Configure `main` Branch Protection

In **Settings -> Branches -> Add branch protection rule** for `main`:
- Require a pull request before merging (do not require an external reviewer if working solo, or allow owner bypass).
- Require status checks to pass before merging -> select **`Required CI Gate`**.
- Block force-pushes and branch deletions.

## 4. Verify First Automated `deploy-staging.yml` Run

Once steps 1–2 are complete, merging into `main` automatically triggers `.github/workflows/deploy-staging.yml` and deploys to `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`.

## 5. Future Production & R2 Activation (Only When Authorized)

- **R2 Blocker (`10042`)**: Enable R2 in Cloudflare Dashboard when ready to authorize billing/R2 activation.
- **Production**: Create `production` GitHub environment with **Required reviewers**, provision production D1 & Access, update `wrangler.cicd.jsonc`, and run `.github/workflows/deploy-production.yml` manually.
