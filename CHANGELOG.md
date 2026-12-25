# Changelog

## Unreleased

- Add `--explain` to every CLI check for readable output that names the file, field and fix, including which input could not be read or parsed.
- Add `inspect*` API functions that return each problem with a JSON Pointer path and message. Existing validators, JSON output and exit codes are unchanged.

- Prepare alpha.1 draft release notes and a documented administrator release checklist.
- Test source and installed-package behavior across Linux, macOS and Windows on Node 22 and 24 using standard hosted runners.

- Add a workflow-wide CLI and API check with source-qualified errors and cross-document task ID matching.
- Reject sparse arrays in direct API validation to match JSON entry checks.
- Expose the TypeScript validation API with generated declarations and package exports.
- Expand public documentation, contributor guidance, examples and package acceptance coverage.

- Add instruction, task, handoff and context validation.
- Add local CLI, JSON diagnostics and bounded UTF-8 input.
- Keep context references inert.
- Add regression tests and developer examples.

- Establish project foundation and Apache-2.0 licensing.
