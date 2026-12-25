# Manifest reference

This is the experimental contract for the development preview. Unknown additional JSON fields are allowed and ignored; required fields must be own properties. Nonempty text means a string containing at least one non-whitespace character. Identifiers are matched exactly, with case and whitespace significant. No version field is required yet.

## Instructions

The CLI reads a local Markdown or text file. The current check requires nonempty text and rejects NUL characters. It does not interpret Markdown, search parent directories, resolve includes, enforce policy headings or detect prompt injection.

## Task

```json
{
  "id": "T1",
  "title": "Review changes",
  "objective": "Check tests and documentation",
  "acceptanceCriteria": ["All tests pass", "Documentation is accurate"]
}
```

Required nonempty strings: `id`, `title`, `objective`. `acceptanceCriteria` is a nonempty array of nonempty strings.

## Context

```json
{
  "taskId": "T1",
  "summary": "Files relevant to the review",
  "references": [
    {"kind": "file", "value": "src/index.ts"},
    {"kind": "note", "value": "Check public exports"}
  ]
}
```

Required nonempty strings: `taskId`, `summary`. `references` must be an array (empty is allowed). Each entry requires a `kind` of `file`, `url` or `note`, and a nonempty string `value`. References are inert; they are never resolved and their existence or accuracy is not verified.

## Handoff

```json
{
  "taskId": "T1",
  "from": "Builder",
  "to": "Reviewer",
  "summary": "Implementation is ready for review",
  "nextAction": "Review test results",
  "completed": ["Implementation"],
  "blockers": []
}
```

Required nonempty strings: `taskId`, `from`, `to`, `summary`, `nextAction`. `completed` and `blockers` must be arrays of nonempty strings; either can be empty.

## Complete workflow

Run:

```sh
node bin/cli.mjs workflow examples/AGENTS.md examples/task.json examples/context.json examples/handoff.json
```

The workflow check first runs all structural validators in instructions, task, context and handoff order. It then compares the valid context and handoff identifiers to the valid task ID. If a document fails structural validation, its ID is not compared. Multiple failures are reported together. Diagnostics are shaped like `{"source":"handoff","code":"TASK_ID_MISMATCH"}`.

Individual validators return `{ok, diagnostics}` with string codes. Common codes include `INVALID_MANIFEST`, `INVALID_ACCEPTANCE_CRITERIA`, `EMPTY_INSTRUCTIONS`, `INVALID_REFERENCES`, `INVALID_NEXTACTION` and `INVALID_BLOCKERS`. CLI input and argument failures return an `error` code instead and exit 2.

## API

```js
import { validateWorkflow } from '../dist/index.js';

const result = validateWorkflow({ instructions, task, context, handoff });
if (!result.ok) {
  for (const diagnostic of result.diagnostics) {
    console.error(diagnostic.source, diagnostic.code);
  }
}
```

The API takes an instructions string and parsed JSON-compatible values. The TypeScript type contract applies to programmatic callers. The CLI handles file and JSON parsing errors separately. No validator verifies claims or permissions.
