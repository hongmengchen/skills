# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal task](#seekgoal-task)
- [seekgoal task archive](#seekgoal-task-archive)
- [seekgoal task archive-preview](#seekgoal-task-archive-preview)
- [seekgoal task commit](#seekgoal-task-commit)
- [seekgoal task commit add](#seekgoal-task-commit-add)
- [seekgoal task commit list](#seekgoal-task-commit-list)
- [seekgoal task create](#seekgoal-task-create)
- [seekgoal task deliverable](#seekgoal-task-deliverable)
- [seekgoal task deliverable link](#seekgoal-task-deliverable-link)
- [seekgoal task deliverable list](#seekgoal-task-deliverable-list)
- [seekgoal task deliverable upload](#seekgoal-task-deliverable-upload)
- [seekgoal task get](#seekgoal-task-get)
- [seekgoal task list](#seekgoal-task-list)
- [seekgoal task move](#seekgoal-task-move)
- [seekgoal task restore](#seekgoal-task-restore)
- [seekgoal task status](#seekgoal-task-status)
- [seekgoal task tags](#seekgoal-task-tags)
- [seekgoal task tags add](#seekgoal-task-tags-add)
- [seekgoal task tags remove](#seekgoal-task-tags-remove)
- [seekgoal task tags set](#seekgoal-task-tags-set)
- [seekgoal task update](#seekgoal-task-update)
- [seekgoal thread](#seekgoal-thread)
- [seekgoal thread post](#seekgoal-thread-post)
- [seekgoal thread read](#seekgoal-thread-read)

## seekgoal task

Tasks

``	ext
seekgoal task
```

## seekgoal task archive

Archive a Task after reviewing its archive preview

``	ext
seekgoal task archive <taskId> [flags]
```

``	ext
      --dry-run          show the archive request without sending it
      --version string   version token returned by task archive-preview
      --yes              confirm after reviewing the archive preview
```

## seekgoal task archive-preview

Preview the complete archive set and blockers before archiving

``	ext
seekgoal task archive-preview <taskId>
```

## seekgoal task commit

Link pushed GitLab commits as evidence without changing task status

``	ext
seekgoal task commit
```

## seekgoal task commit add

Verify and link a full commit SHA to the task

``	ext
seekgoal task commit add <taskId> <sha> [flags]
```

``	ext
      --repository string   SeekGoal repository ID (required)
```

## seekgoal task commit list

List linked commits, newest first

``	ext
seekgoal task commit list <taskId>
```

## seekgoal task create

Create a task

``	ext
seekgoal task create [flags]
```

Create a Task as the logged-in Human.

--request-id makes retries safe on this machine: the same ID returns the Task it
already created. The Service itself does not deduplicate Task creation.

--dispatch creates the Task and its first Action in one call instead of a
follow-up "task run".

``	ext
      --agent string                  Agent ID for --dispatch
      --auto-delivery                 enable automatic task delivery
      --desc string                   task description
      --description string            task description
      --dispatch                      dispatch the first Action in the same call
      --dry-run                       show the request without sending it
      --due-date string               due date (RFC3339 or YYYY-MM-DD)
      --executor string               assigned Agent ID
      --harness string                Harness ID for --dispatch
      --implementation-mode string    who implements the task: AGENT (SeekGoal Agent) or HUMAN (local engineer)
      --model string                  model override for --dispatch
      --notes string                  task notes
      --owner string                  task owner Human ID
      --parent string                 parent task ID
      --planned-version-id string     Workspace Version ID
      --priority string               priority: P0, P1, or P2
      --purpose string                run purpose for --dispatch: IMPLEMENT, PLAN, or REFINE_PROMPT
      --repository string             Repository ID
      --request-id string             local idempotency key for safe retries (UUID)
      --start-date string             start date (RFC3339 or YYYY-MM-DD)
      --suggested-version string      suggested version
      --tag strings                   task tag ID (repeatable)
      --test-result string            test result: PASSED, DEFECT, or NEEDS_VERIFICATION
      --title string                  task title (required)
      --verification-command string   verification command
      --ws string                     workspace ID
```

## seekgoal task deliverable

Manage optional task files, links and GitLab evidence as the signed-in Human

``	ext
seekgoal task deliverable
```

Aliases: `deliverables`.

## seekgoal task deliverable link

Identify and add up to ten links with automatic page titles

``	ext
seekgoal task deliverable link <taskId> <url> [url...]
```

## seekgoal task deliverable list

List files, links, verified commits and eligible repositories

``	ext
seekgoal task deliverable list <taskId>
```

## seekgoal task deliverable upload

Upload private task files without changing task status

``	ext
seekgoal task deliverable upload <taskId> <file> [file...] [flags]
```

``	ext
      --dry-run   Check files and task without uploading
```

## seekgoal task get

Show task details (including Actions, delivery operations, merge requests and discussion)

``	ext
seekgoal task get <taskId>
```

## seekgoal task list

List tasks

``	ext
seekgoal task list [flags]
```

``	ext
      --ws string   workspace ID
```

## seekgoal task move

Move a Task to another Workspace

``	ext
seekgoal task move <taskId> [flags]
```

``	ext
      --dry-run                 show the request without sending it
      --expected-revision int   content revision to guard the move (read automatically by default)
      --workspace string        target Workspace ID
```

## seekgoal task restore

Restore an archived Task

``	ext
seekgoal task restore <taskId> [flags]
```

``	ext
      --dry-run   show the restore request without sending it
```

## seekgoal task status

Update task progress (Agent executions require task review to complete)

``	ext
seekgoal task status <taskId> <NEW|DISCUSSING|EXECUTING|VALIDATING|BLOCKING|TIMEOUT|CANCELLED|ARCHIVED|DONE> [flags]
```

``	ext
      --dry-run                        show the request without sending it
      --expected-status-revision int   task progress revision to guard the update
      --reason string                  audit reason or acceptance evidence for this progress change
```

## seekgoal task tags

Manage a Task's tags

``	ext
seekgoal task tags
```

## seekgoal task tags add

Add a tag to a Task

``	ext
seekgoal task tags add <taskId> <tagId> [flags]
```

``	ext
      --dry-run   show the request without sending it
```

## seekgoal task tags remove

Remove a tag from a Task

``	ext
seekgoal task tags remove <taskId> <tagId> [flags]
```

``	ext
      --dry-run   show the request without sending it
```

## seekgoal task tags set

Replace the complete Task tag set; omit IDs to clear all tags

``	ext
seekgoal task tags set <taskId> [tagId...] [flags]
```

``	ext
      --dry-run   show the request without sending it
```

## seekgoal task update

Update task fields as the logged-in Human

``	ext
seekgoal task update <taskId> [flags]
```

``	ext
      --auto-delivery                  enable or disable automatic delivery
      --description string             task description (empty clears it)
      --dry-run                        show the request without sending it
      --due-date string                due date (RFC3339 or YYYY-MM-DD)
      --executor string                assigned Agent ID
      --expected-revision int          content revision to guard the update (read automatically by default)
      --expected-status-revision int   task progress revision to guard the status change
      --implementation-mode string     who implements the task: AGENT (SeekGoal Agent) or HUMAN (local engineer)
      --notes string                   task notes (empty clears them)
      --owner string                   owner Human ID
      --parent string                  parent task ID
      --planned-version-id string      Workspace Version ID
      --priority string                priority: P0, P1, or P2
      --reason string                  audit reason or acceptance evidence for the status change
      --repository string              Repository ID
      --start-date string              start date (RFC3339 or YYYY-MM-DD)
      --status string                  task status
      --suggested-version string       suggested version
      --test-result string             test result
      --title string                   task title
      --verification-command string    verification command
```

## seekgoal thread

Task discussion (the main way agents take part)

``	ext
seekgoal thread
```

## seekgoal thread post

Post to a task discussion (as the configured agent by default)

``	ext
seekgoal thread post <taskId> [flags]
```

``	ext
      --agent string        post as this agent
      --human               post as a human
      --image stringArray   upload as a result image and embed it in Markdown (repeatable; only with --result)
  -m, --message string      message content (required)
      --question            ask a human to answer this message (agent key only)
      --result              mark as the Action result report (signals Action completion; agent key only)
```

## seekgoal thread read

Read a task discussion

``	ext
seekgoal thread read <taskId>
```
