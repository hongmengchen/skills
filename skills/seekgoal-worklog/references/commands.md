# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal worklog](#seekgoal-worklog)
- [seekgoal worklog add](#seekgoal-worklog-add)
- [seekgoal worklog append](#seekgoal-worklog-append)
- [seekgoal worklog convert](#seekgoal-worklog-convert)
- [seekgoal worklog finish](#seekgoal-worklog-finish)
- [seekgoal worklog list](#seekgoal-worklog-list)
- [seekgoal worklog pause](#seekgoal-worklog-pause)
- [seekgoal worklog resume](#seekgoal-worklog-resume)
- [seekgoal worklog update](#seekgoal-worklog-update)

## seekgoal worklog

Share work with company members

``	ext
seekgoal worklog
```

## seekgoal worklog add

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog add <text> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --next string             next step (empty clears)
      --request-id string       unique request ID, reuse on retry
      --status string           ACTIVE, UPDATE, TODO, BLOCKED, DONE, PAUSED
      --task string             link to task ID
      --ws string               workspace ID
```

## seekgoal worklog append

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog append <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --next string             next step (empty clears)
      --request-id string       unique request ID, reuse on retry
      --status string           ACTIVE, UPDATE, TODO, BLOCKED, DONE, PAUSED
      --text string             Markdown progress
```

## seekgoal worklog convert

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog convert <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
      --title string            new task title
      --ws string               workspace ID
```

## seekgoal worklog finish

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog finish <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
```

## seekgoal worklog list

List recent work

``	ext
seekgoal worklog list [flags]
```

``	ext
      --mine          only my work
      --task string   task ID
      --ws string     workspace ID
```

## seekgoal worklog pause

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog pause <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
```

## seekgoal worklog resume

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog resume <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
```

## seekgoal worklog update

Publish a worklog change as the signed-in Human

``	ext
seekgoal worklog update <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --next string             next step (empty clears)
      --request-id string       unique request ID, reuse on retry
      --status string           ACTIVE, UPDATE, TODO, BLOCKED, DONE, PAUSED
      --text string             Markdown progress
```
