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
- [seekgoal feedback message](#seekgoal-feedback-message)
- [seekgoal feedback task](#seekgoal-feedback-task)
- [seekgoal feedback task create](#seekgoal-feedback-task-create)
- [seekgoal feedback unlink](#seekgoal-feedback-unlink)
- [seekgoal feedback update](#seekgoal-feedback-update)
- [seekgoal feedback update-message](#seekgoal-feedback-update-message)
- [seekgoal feedback update-message-time](#seekgoal-feedback-update-message-time)

## seekgoal feedback

Record customer communication and follow up on replies

``	ext
seekgoal feedback
```

Aliases: `communication`.

``	ext
      --ws string   workspace ID (default: current)
```

## seekgoal feedback append

Add an internal note or private files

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

Record inbound or outbound communication with private attachments

``	ext
seekgoal feedback create [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --direction string        inbound (customer) or outbound (our team)
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --file stringArray        private attachment path (repeatable)
      --next string             next step (empty clears)
      --owner string            follow-up member UUID
      --received-at string      RFC3339 timestamp
      --request-id string       unique request ID, reuse on retry
      --sender-id string        company member UUID for an outbound message
      --sender-name string      custom sender display name (empty clears)
      --source string           wechat, meeting, feishu, phone, email or other
      --status string           pending, confirming, processing, reply (our turn) or waiting (customer turn)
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

List open conversations or browse the communication timeline

``	ext
seekgoal feedback list [flags]
```

``	ext
      --all                include closed feedback
      --direction string   inbound (customer) or outbound (our team)
      --offset int         skip results (50 per page)
      --search string      search feedback and follow-ups
      --status string      pending, confirming, processing, reply, waiting or closed
      --task string        linked task ID
      --timeline           order by communication time, newest first, including closed conversations
```

## seekgoal feedback message

Record a customer or team message without contacting anyone

``	ext
seekgoal feedback message <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --direction string        inbound (customer) or outbound (our team)
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --file stringArray        private attachment path (repeatable)
      --received-at string      RFC3339 timestamp
      --request-id string       unique request ID, reuse on retry
      --sender-id string        company member UUID for an outbound message
      --sender-name string      custom sender display name (empty clears)
      --text string             original text, follow-up, conclusion or task description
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

Edit communication details, status, owner or next step

``	ext
seekgoal feedback update <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --direction string        inbound (customer) or outbound (our team)
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --next string             next step (empty clears)
      --owner string            follow-up member UUID
      --received-at string      RFC3339 timestamp
      --request-id string       unique request ID, reuse on retry
      --sender-id string        company member UUID for an outbound message
      --sender-name string      custom sender display name (empty clears)
      --source string           wechat, meeting, feishu, phone, email or other
      --status string           pending, confirming, processing, reply (our turn) or waiting (customer turn)
      --text string             original text, follow-up, conclusion or task description
      --title string            title
```

## seekgoal feedback update-message

Edit text of one reply by its #revision shown in feedback get

``	ext
seekgoal feedback update-message <id> [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --message-revision int    reply # from feedback get (not the conversation revision)
      --request-id string       unique request ID, reuse on retry
      --text string             original text, follow-up, conclusion or task description
```

## seekgoal feedback update-message-time

Correct one reply by its #revision shown in feedback get

``	ext
seekgoal feedback update-message-time <id> [flags]
```

``	ext
      --after string            known lower bound when exact reply time is unknown (RFC3339 with timezone)
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --message-revision int    reply # from feedback get (not the conversation revision)
      --received-at string      exact reply time (RFC3339 with timezone)
      --request-id string       unique request ID, reuse on retry
```
