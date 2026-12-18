# Lucion AgentKit

Local-first agent instruction, task manifest and handoff validation toolkit.

Status: Phase 00 foundation. No working CLI or published package yet.

Licensed under [Apache-2.0](LICENSE).

## Development preview

Unreleased review branch; not an npm release. Requires Node.js 22 or later.

```sh
npm ci --ignore-scripts
npm test
node bin/cli.mjs instructions AGENTS.md
node bin/cli.mjs task task.json
node bin/cli.mjs handoff handoff.json
node bin/cli.mjs context context.json
```

Use `node bin/cli.mjs --help` for syntax. JSON results contain `ok` and `diagnostics`; exit codes: 0 success, 1 validation failure, 2 usage or input error. Inputs are local UTF-8 files up to 1 MiB. No network requests or telemetry.

Validation is structural only. Context references are inert strings and are never resolved. Instruction content is never executed. Task and handoff schemas are experimental.
