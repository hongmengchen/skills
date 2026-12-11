# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal dev](#seekgoal-dev)
- [seekgoal dev plan](#seekgoal-dev-plan)
- [seekgoal dev plan apply](#seekgoal-dev-plan-apply)

## seekgoal dev

Publish workspace development rounds for machine-assigned prompts

```text
seekgoal dev
```

## seekgoal dev plan

Manage development rounds published for the workspace

```text
seekgoal dev plan
```

## seekgoal dev plan apply

Publish or update one development round from a JSON plan

```text
seekgoal dev plan apply [flags]
```

```text
      --file string        read the round plan from this file ('-' reads standard input)
      --workspace string   alias for --ws
      --ws string          workspace ID (defaults to the selected workspace)
```
