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

- [ ] Enable a main-branch rule requiring pull requests, at least one approving review where a separate reviewer is available, all six CI matrix checks, and no force push or deletion. Require review of the latest changes. Verify effective rules actually protect main.
- [ ] Verify private vulnerability reporting, available secret scanning, push protection and dependency alerts. Do not publish vulnerable details publicly.
- [ ] Confirm actual organization billing settings; standard GitHub-hosted runners on public repositories are free under GitHub’s published policy. No larger runners, paid products or publishing credentials are needed.

Inspection on December 23: public repository; main reported `protected: false`; the visible rulesets list was empty. Detailed branch protection returned integration permission denied, and private vulnerability reporting and scanning settings were not exposed. No settings were changed.

## Authorization and delivery

- [ ] Confirm release approval before merging, tagging or creating a GitHub prerelease.
- [ ] After merge, run CI on the exact main commit and verify README status, changelog, release notes and package contents.
- [ ] Verify npm name availability and publishing permissions before any npm release.
- [ ] Separately approve npm publication before removing `private: true`.

Do not create a tag, publish the package, or claim general availability before all applicable gates are satisfied. Until then, keep the candidate private at the npm package level and use the public GitHub review branch for source preview. No external adoption is claimed.
