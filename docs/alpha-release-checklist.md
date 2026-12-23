# Alpha release checklist

Candidate: **0.1.0-alpha.1** — source preview, not published.

## Engineering

- [x] Linux workflow, TypeScript declarations, regression tests and offline package acceptance passed on December 23 (run [51397579358](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51397579358)).
- [x] Public README and project documentation updated.
- [x] Package name/version, Apache-2.0 attribution, entry points and restricted package file list reviewed.
- [x] Draft [release notes](releases/0.1.0-alpha.1.md) prepared.
- [ ] Verify final commit on the Linux, macOS and Windows × Node 22 and 24 CI matrix.
- [ ] Review final commit and resolve any failures.

## Repository controls (administrator verification required)

- [x] Main branch protected by the active [AgentKit Main Branch Protection ruleset](https://github.com/Lucion-Open-Source/agentkit/rules/30347854): required PRs, stale review dismissal, conversation resolution, strict checks for all six matrix jobs, no force pushes or deletions, squash-only merges, and no bypass actors. Verified through the GitHub API on December 23.
- [x] Temporary solo-maintainer rule: zero required human PR approvals, verified December 23. Restore one required approving review when a second eligible maintainer joins. This does not waive the [organization security policy](https://github.com/Lucion-Open-Source/.github/blob/main/SECURITY.md).
- [ ] Document the owner's review of the final candidate and obtain explicit merge approval. High-risk changes require security review; critical releases and credential changes require independent verification and explicit approval.
- [x] Repository administrator enabled private vulnerability reporting, dependency graph, Dependabot alerts/security updates and grouped updates, and Secret Protection (settings screenshot, December 23). Administrator confirmed saving push protection; the detailed state is not exposed through the integration.
- [x] CodeQL default setup completed successfully ([setup workflow](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51402875629)). This confirms setup, not a clean scan of the release candidate.
- [x] Administrator screenshots on December 23 showed no open CodeQL findings on main, no open Dependabot vulnerability alerts and no unresolved secret-scanning alerts. This is limited point-in-time evidence, not a clean scan of the final candidate.
- [ ] Confirm push protection remains enabled and inspect final CodeQL/Dependabot/secret scanning findings before release. Do not publish vulnerable details publicly.
- [ ] Confirm actual organization billing settings; standard GitHub-hosted runners on public repositories are free under GitHub’s published policy. No larger runners, paid products or publishing credentials are needed.

Inspection on December 23: the public repository now has an active default-branch ruleset and `main` reports `protected: true`. The user configured security settings in GitHub. Detailed alert and push-protection API endpoints remain unavailable to the integration; settings evidence and CodeQL setup are recorded above. The synchronized candidate's [matrix run 51403547954](https://github.com/Lucion-Open-Source/agentkit/actions/runs/51403547954) had five successful checks and repeated macOS Node 24 cancellations/retries. This documentation correction supersedes that commit; all six checks must pass for the new head before merge. Record current evidence in PR #1.

## Authorization and delivery

- [ ] Obtain documented owner merge approval and independent verification if required by the organization security policy. Obtain explicit release approval before tagging or creating a GitHub prerelease.
- [ ] After merge, run CI on the exact main commit and verify README status, changelog, release notes and package contents.
- [ ] Verify npm name availability and publishing permissions before any npm release.
- [ ] Separately approve npm publication before removing `private: true`.

Do not create a tag, publish the package, or claim general availability before all applicable gates are satisfied. Until then, keep the candidate private at the npm package level and use the public GitHub review branch for source preview. No external adoption is claimed.
