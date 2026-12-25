# AgentKit roadmap

This roadmap describes intended milestones, not delivery promises. The project is early-stage and does not claim established external usage.

| Milestone | Scope | State |
| --- | --- | --- |
| Foundation | Apache-2.0 licensing, TypeScript scaffold, locked CI | Established |
| Development preview | Instruction, task, context and handoff validation; local CLI; package acceptance | In review |
| Workflow consistency | Cross-document identity, public API, documentation, regression tests | In review |
| Alpha release readiness | Final review, repository security protections, billing verification and approval | Pending |
| Future iterations | Versioned schemas, richer instruction diagnostics, compatibility and integrations | Proposed |

## Priorities after review

- Define versioned manifest contracts and a migration strategy.
- Explore richer Markdown diagnostics without executing instructions.
- Verify cross-platform installation and usage on supported Node.js versions.
- Improve diagnostics and developer integration while retaining local-first defaults.
- Establish contributor feedback loops before pursuing more complex adapter integrations.

AgentKit is not intended to replace agent frameworks, model APIs or policy enforcement. New capabilities should remain independently testable and should not introduce automatic external actions. See the [release checklist](alpha-release-checklist.md) for gates before publication.
