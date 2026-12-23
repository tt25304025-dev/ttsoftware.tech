# Deployment procedure

Use the protected main branch and a feature pull request. Wait for the Required CI Gate on the final main commit. Confirm staging ran against that SHA. Compare the Asset, D1 and R2 binding names in wrangler.cicd.jsonc privately and record a fresh D1 Time Travel bookmark. Run Deploy Production with the verified SHA and backup confirmation, then clear the repository's existing environment approval gate. Cloudflare deployment and post-release smoke checks must pass before live sign-off.

Use public desktop and mobile checks to verify the shared background, FAQ, CTA and default imagery in English and Japanese. For authenticated production verification, sign in through Cloudflare Access and use temporary media and an unpublished record. Keep permissions in the existing owner account. Take screenshots with test content and remove or archive only disposable objects and drafts. No authentic customer or inquiry data belongs in captures.

If a serious regression occurs, restore the compatible Worker through the existing rollback workflow. Evaluate D1 and media changes separately. See [migration and recovery](04-DATABASE-MIGRATIONS.md).