# Alpha release checklist

Candidate: 0.1.0-alpha.1

- [x] Initial feature tests and Linux package acceptance passed (run 50235234152).
- [ ] Re-run acceptance on final reviewed commit.
- [ ] Verify main branch protection and required CI checks.
- [ ] Verify private vulnerability reporting and available secret/dependency scanning.
- [ ] Verify organization billing and free runner usage.
- [ ] Review package contents, license, changelog and known limitations.
- [ ] Obtain explicit release approval before merging for release, tagging or publishing.
- [ ] Verify package name availability and publishing permissions before any npm publication.

Keep private:true until publication is separately authorized. No publishing credentials or automated release workflow are needed for this candidate.

The Linux acceptance test does not establish macOS or Windows compatibility. Do not claim external adoption without evidence.
