# Alpha release checklist

Candidate: **0.1.0-alpha.1** — source preview, not published.

## Engineering

- [x] Linux workflow, TypeScript declarations, regression tests and offline package acceptance passed on December 23 (run [51397579358](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51397579358)).
- [x] Public README and project documentation updated.
- [x] Package name/version, Apache-2.0 attribution, entry points and restricted package file list reviewed.
- [x] Draft [release notes](releases/0.1.0-alpha.1.md) prepared.
- [x] Candidate `a4ba8b15cee83b1e20c9d656662282a4a48fc96a` passed all six Linux, macOS and Windows × Node 22 and 24 jobs on December 23 (run [51411729356, attempt 4](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51411729356)).
- [x] Internal source review completed for the CLI, validators, cross-document checks, package contents and CI workflow. Owner review and merge decision remain separate.

## Repository controls (administrator verification required)

- [x] Main branch protected by the active [AgentKit Main Branch Protection ruleset](https://github.com/Lucion-Open-Source/agentkit/rules/30347854): required PRs, stale review dismissal, conversation resolution, strict checks for all six matrix jobs, no force pushes or deletions, squash-only merges, and no bypass actors. Verified through the GitHub API on December 23.
- [x] Temporary solo-maintainer rule: zero required human PR approvals, verified December 23. Restore one required approving review when a second eligible maintainer joins. This does not waive the [organization security policy](https://github.com/Lucion-Open-Source/.github/blob/main/SECURITY.md).
- [ ] Document the owner's review of the final candidate and obtain explicit merge approval. High-risk changes require security review; critical releases and credential changes require independent verification and explicit approval.
- [x] Repository administrator enabled private vulnerability reporting, dependency graph, Dependabot alerts/security updates and grouped updates, and Secret Protection (settings screenshots, December 23).
- [x] CodeQL default setup completed successfully ([setup workflow](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51402875629)). This confirms setup, not a clean scan of the release candidate.
- [x] Administrator screenshots on December 23 showed no open CodeQL findings on main, no open Dependabot vulnerability alerts and no unresolved secret-scanning alerts. This is limited point-in-time evidence, not a clean scan of the final candidate.
- [ ] Review whether to enable push protection before accepting outside contributions. A settings screenshot showed this control Off, and it has not been changed here. Inspect final CodeQL/Dependabot/secret scanning findings before release. Do not publish vulnerable details publicly.
- [x] Owner confirmed GitHub Free and provided current-month Actions usage evidence of $0.51 consumed, $0.51 discounts and $0 billable. This is point-in-time Actions usage evidence and does not cover other products or future usage.

Inspection on December 23: the public repository now has an active default-branch ruleset and `main` reports `protected: true`. The user configured security settings in GitHub. Detailed alert and push-protection API endpoints remain unavailable to the integration; settings evidence and CodeQL setup are recorded above. An earlier matrix retry cancelled macOS Node 24 before assigning a runner. The required-check entry was present and matched the job in `.github/workflows/ci.yml`. A targeted retry assigned a GitHub-hosted macOS runner, and attempt 4 passed all six jobs on the candidate above. The documentation update recording this result will trigger its own fresh CI run. See PR #1 for the live status.

## Authorization and delivery

- [ ] Obtain documented owner merge approval and independent verification if required by the organization security policy. Obtain explicit release approval before tagging or creating a GitHub prerelease.
- [ ] After merge, run CI on the exact main commit and verify README status, changelog, release notes and package contents.
- [ ] Verify npm name availability and publishing permissions before any npm release.
- [ ] Separately approve npm publication before removing `private: true`.

Do not create a tag, publish the package, or claim general availability before all applicable gates are satisfied. Until then, keep the candidate private at the npm package level and use the public GitHub review branch for source preview. No external adoption is claimed.
