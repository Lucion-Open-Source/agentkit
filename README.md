# Lucion AgentKit

**A local-first toolkit for making AI agent workflows easier to validate, review and hand off.**

AgentKit is an Apache-2.0 open-source project maintained by [Lucion Open Source](https://github.com/Lucion-Open-Source). It provides a small TypeScript validation library and command-line tool for repository instructions, task manifests, context references and structured handoffs.

> **Project status:** Early development preview. The working implementation is being developed in [PR #1](https://github.com/Lucion-Open-Source/agentkit/pull/1) on `feat/f01-001-validation`. The default branch is the initial foundation until that work is reviewed and merged. No package has been published to npm.

## Why AgentKit exists

AI coding agents often receive instructions through Markdown files, chat messages and ad hoc notes. When work passes between agents or developers, missing acceptance criteria, inconsistent task identifiers and incomplete handoff notes can cause duplicated work and unclear ownership.

AgentKit gives those workflows an inspectable, repeatable structure that can be checked locally or in CI. It complements existing AI tools rather than replacing them. It is designed for individual developers, open-source maintainers and teams coordinating AI-assisted software development.

## What the development preview does

| Capability | What it checks |
| --- | --- |
| Instructions | A nonempty instructions file without NUL characters |
| Task manifest | Identifier, title, objective and nonempty acceptance criteria |
| Context manifest | Task identifier, summary and typed reference entries |
| Handoff | Sender, recipient, summary, next action, completed work and blockers |
| Complete workflow | All four inputs, including matching task identifiers |
| Machine-readable output | JSON diagnostics and predictable exit codes for CI |
| TypeScript API | Importable validators and generated type declarations |

These are structural checks, not a guarantee that instructions are safe, true or sufficient. Reference values are never opened or fetched. AgentKit does not run commands from manifests, invoke models, contact external services or collect telemetry.

## Try the development preview

Requires Git, Node.js **22 or later**, and npm. Clone the preview branch to build the tool from source:

```sh
git clone --branch feat/f01-001-validation https://github.com/Lucion-Open-Source/agentkit.git
cd agentkit
npm ci --ignore-scripts
npm test
```

Validate the included files individually:

```sh
node bin/cli.mjs instructions examples/AGENTS.md
node bin/cli.mjs task examples/task.json
node bin/cli.mjs context examples/context.json
node bin/cli.mjs handoff examples/handoff.json
```

Or check the entire workflow in one command:

```sh
node bin/cli.mjs workflow examples/AGENTS.md examples/task.json examples/context.json examples/handoff.json
```

A valid workflow returns:

```json
{"ok":true,"diagnostics":[]}
```

If the context references a different task, for example:

```json
{"ok":false,"diagnostics":[{"source":"context","code":"TASK_ID_MISMATCH"}]}
```

Add `--explain` to any check to see where each problem is and how to fix it:

```sh
node bin/cli.mjs workflow --explain AGENTS.md task.json context.json handoff.json
```

```text
context.json: /references/1/kind must be "file", "url" or "note" [INVALID_REFERENCES]
handoff.json: /nextAction is required [INVALID_NEXTACTION]
```

Exit codes: **0** valid, **1** validation failure, **2** invalid command, unreadable file or malformed JSON. Each explicitly supplied input is limited to 1 MiB of valid UTF-8. Use `node bin/cli.mjs --help` for syntax.

## Programmatic use

After building the development preview:

```js
import { validateTaskManifest } from './dist/index.js';

const result = validateTaskManifest({
  id: 'T1',
  title: 'Improve tests',
  objective: 'Add coverage for input validation',
  acceptanceCriteria: ['All regression tests pass']
});
console.log(result.ok);
```

The experimental API also exports `validateInstructions`, `validateContext`, `validateHandoff` and `validateWorkflow`. The latter returns structured source and diagnostic codes. All four individual validators retain their original string diagnostic arrays. Matching `inspect*` functions, such as `inspectWorkflow`, return the location and fix for each problem.

## How it fits into development

1. Define repository guidance in an instructions file.
2. Describe the work and acceptance criteria in a task manifest.
3. Record relevant context as inert references.
4. Capture completed steps, blockers and the next action in a handoff.
5. Validate the workflow before passing it to the next contributor or agent.

AgentKit can be useful as a pre-review check or a CI step. Your team decides who can approve, execute or publish changes; the tool does not grant those permissions.

## Documentation and contributing

- [Manifest reference](https://github.com/Lucion-Open-Source/agentkit/blob/feat/f01-001-validation/docs/manifest-reference.md) — field contracts, examples and errors.
- [Architecture and security boundaries](https://github.com/Lucion-Open-Source/agentkit/blob/feat/f01-001-validation/docs/architecture.md) — execution model and limitations.
- [Roadmap](https://github.com/Lucion-Open-Source/agentkit/blob/feat/f01-001-validation/docs/roadmap.md) — planned milestones and development priorities.
- [Runnable examples](https://github.com/Lucion-Open-Source/agentkit/tree/feat/f01-001-validation/examples)
- [Changelog](https://github.com/Lucion-Open-Source/agentkit/blob/feat/f01-001-validation/CHANGELOG.md)
- [Contributing guidelines](https://github.com/Lucion-Open-Source/.github/blob/main/CONTRIBUTING.md)
- [Security policy](https://github.com/Lucion-Open-Source/.github/blob/main/SECURITY.md)

Found a problem? Open an [issue](https://github.com/Lucion-Open-Source/agentkit/issues) for ordinary bugs or feature requests. For vulnerabilities, use the security policy instead of posting sensitive details publicly. Contributions are welcome, including tests, clearer examples and feedback on the experimental interfaces.

## License

[Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for attribution.
