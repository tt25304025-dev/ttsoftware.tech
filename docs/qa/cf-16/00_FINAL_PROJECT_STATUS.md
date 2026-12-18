# CF-16 production acceptance

18 December 2026 UTC · Released and serving 100% of production traffic. Retain the release. No critical regression reproduced. The [issue register](01_BUG_TRACKER.md) separates functional evidence from outstanding business decisions and incomplete verification.

| Disposition | Count |
|---|---:|
| Fixed and verified in the stated scope | 25 |
| Fixed on staging only | 1 |
| Implemented with incomplete verification | 8 |
| Owner information required | 6 |

[PR 24](https://github.com/tt25304025-dev/ttsoftware.tech/pull/24) merged as 43728a76f5097fc991ac602278e7f99b77c58742. The [main gate](https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/50296653896), [staging](https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/50297141218) and [approved production run](https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/50297846375) passed. The release SHA refers to the application deployed by this run. Subsequent QA documentation commits do not change production.

The four-to-three transition did not recur. Production data now supports one completed project, two internal products and two team members. Years is omitted. No production business data was edited for testing. Dragon Sha HTTPS remains unverified due to a TLS failure. See [acceptance evidence](03_TEST_EVIDENCE.md), [performance](04_PERFORMANCE_AND_SECURITY.md) and [remaining decisions](06_REMAINING_OWNER_ACTIONS.md).
