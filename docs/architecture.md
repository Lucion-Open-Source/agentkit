# Architecture and security boundaries

AgentKit uses a TypeScript-first, local-first design. The core library has no runtime dependencies. The Node.js CLI is a thin adapter.

## Data flow

```mermaid
flowchart TD
  A[Explicit local files] --> B[Bounded UTF-8 reader]
  B --> C[JSON decoding when required]
  C --> D[Structural validators]
  D --> E[Optional workflow identity check]
  E --> F[JSON diagnostics and exit code]
```

- `bin/cli.mjs`: opens only explicitly provided paths, inspects the opened descriptor, requires a regular file, bounds reads to 1 MiB per file and rejects malformed UTF-8.
- `src/cli.ts`: validates arguments and dispatches commands; parse or read failures are reported without printing input contents.
- `src/inspect.ts`: the structural checks, reporting each problem with its location and fix. Messages never repeat input content.
- `src/validation.ts`, `src/check.ts`, `src/context.ts`, `src/handoff.ts`: individual validators, which reduce an inspection to its diagnostic codes.
- `src/workflow.ts`: combines checks and verifies consistency of valid task identifiers.
- `src/index.ts`: experimental public API.

## What the tool does not do

- No agent execution, command execution from inputs, model calls, network requests or reference resolution.
- No authentication, authorization, sandbox or approval engine.
- No semantic Markdown analysis, truth verification or detection of malicious instructions.
- No automatic uploads or telemetry.

A valid result means only that the supplied inputs satisfy the documented structural checks. CLI file paths are explicit user choices; the reader does not confine paths to the current repository, and filesystem links can resolve to readable files. Do not run it against sensitive paths or grant an untrusted caller arbitrary path selection. Consumers must enforce their own project boundaries and authorization.

## Development checks

```sh
npm ci --ignore-scripts
npm test
npm run test:package
```

The test suite covers validation, CLI dispatch, process behavior, malformed and oversized inputs, workflow identity and package exports. The packaging check packs into a temporary directory, verifies a file allowlist and installs the tarball offline with lifecycle scripts disabled. It exercises the installed CLI and library without publishing anything.

CI uses pinned Node setup and checkout actions, a read-only repository token, locked dependencies and a Linux/macOS/Windows matrix on Node 22 and 24. Each matrix job runs tests and offline package acceptance. Repository-level security settings and successful final matrix results remain separate release gates.
