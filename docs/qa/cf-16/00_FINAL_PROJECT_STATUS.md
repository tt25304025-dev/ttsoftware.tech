# CF-16 release record

18 December 2026 · Candidate for staging, production on hold.

The baseline is a8d2b6b9046c885b7d19dc6f57c28d714a39e11d. The workbook has 40 unique findings, including five P1, twenty P2 and fifteen P3. This branch changes application code and adds two nullable-column migrations. It does not publish projects or change existing business records.

Use the tracker for issue-level status and the linked GitHub runs for the exact release commit. A local pass establishes no deployment status. Keep production on the current release until the required CI gate, automatic staging deployment, staging acceptance, fresh backup and protected approval all succeed.
