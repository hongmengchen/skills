# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal feedback](#seekgoal-feedback)
- [seekgoal feedback append](#seekgoal-feedback-append)
- [seekgoal feedback close](#seekgoal-feedback-close)
- [seekgoal feedback create](#seekgoal-feedback-create)
- [seekgoal feedback get](#seekgoal-feedback-get)
- [seekgoal feedback link](#seekgoal-feedback-link)
- [seekgoal feedback list](#seekgoal-feedback-list)
- [seekgoal feedback task](#seekgoal-feedback-task)
- [seekgoal feedback task create](#seekgoal-feedback-task-create)
- [seekgoal feedback unlink](#seekgoal-feedback-unlink)
- [seekgoal feedback update](#seekgoal-feedback-update)

## seekgoal feedback

Record and follow up on customer feedback

``	ext
seekgoal feedback
```

``	ext
      --ws string   workspace ID (default: current)
```

## seekgoal feedback append

Append a follow-up or private files

``	ext
seekgoal feedback append <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --file stringArray        private attachment path (repeatable)
      --request-id string       unique request ID, reuse on retry
      --text string             original text, follow-up, conclusion or task description
```

## seekgoal feedback close

Close feedback with a resolution

``	ext
seekgoal feedback close <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
      --text string             original text, follow-up, conclusion or task description
```

## seekgoal feedback create

Capture customer feedback with optional private attachments

``	ext
seekgoal feedback create [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --file stringArray        private attachment path (repeatable)
      --next string             next step (empty clears)
      --owner string            follow-up member UUID
      --received-at string      RFC3339 timestamp
      --request-id string       unique request ID, reuse on retry
      --source string           wechat, meeting, feishu, phone, email or other
      --text string             original text, follow-up, conclusion or task description
      --title string            title
```

## seekgoal feedback get

Read original feedback, attachments, follow-ups and tasks

``	ext
seekgoal feedback get <id>
```

## seekgoal feedback link

Link an existing workspace task

``	ext
seekgoal feedback link <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
      --task string             task ID
```

## seekgoal feedback list

List open feedback

``	ext
seekgoal feedback list [flags]
```

``	ext
      --all             include closed feedback
      --offset int      skip results (50 per page)
      --search string   search feedback and follow-ups
      --status string   pending, confirming, processing, reply or closed
      --task string     linked task ID
```

## seekgoal feedback task

Create a task from feedback

``	ext
seekgoal feedback task
```

## seekgoal feedback task create

Create and link a task without starting execution

``	ext
seekgoal feedback task create <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
      --text string             original text, follow-up, conclusion or task description
      --title string            title
```

## seekgoal feedback unlink

Remove a task link without deleting the task

``	ext
seekgoal feedback unlink <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --request-id string       unique request ID, reuse on retry
      --task string             task ID
```

## seekgoal feedback update

Change the title, status, owner or next step

``	ext
seekgoal feedback update <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --next string             next step (empty clears)
      --owner string            follow-up member UUID
      --request-id string       unique request ID, reuse on retry
      --status string           pending, confirming, processing or reply
      --title string            title
```
