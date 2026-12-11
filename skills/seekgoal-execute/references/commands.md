# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal action](#seekgoal-action)
- [seekgoal action cancel](#seekgoal-action-cancel)
- [seekgoal action continue](#seekgoal-action-continue)
- [seekgoal action get](#seekgoal-action-get)
- [seekgoal action list](#seekgoal-action-list)
- [seekgoal action retry-preparation](#seekgoal-action-retry-preparation)
- [seekgoal action watch](#seekgoal-action-watch)
- [seekgoal task review](#seekgoal-task-review)
- [seekgoal task run](#seekgoal-task-run)

## seekgoal action

Query and manage Actions

```text
seekgoal action
```

## seekgoal action cancel

Cancel a stuck Action as a Tenant owner

```text
seekgoal action cancel <actionId> [flags]
```

Stop an active Action and record its terminal result. The command uses the logged-in Human identity.

```text
      --dry-run   show the cancellation request without sending it
      --yes       confirm cancelling this Action
```

## seekgoal action continue

Continue an Action as the logged-in Human

```text
seekgoal action continue <actionId> [flags]
```

Create a follow-up Action that keeps the source Action's Workspace, Provider, environment and directory snapshot while allowing a model override for this run.

```text
      --dry-run           show the request without creating an Action
      --markdown string   optional Markdown source
  -m, --message string    follow-up instruction (required)
      --model string      override the model for the new Action
```

## seekgoal action get

Show Action details (including output)

```text
seekgoal action get <actionId>
```

## seekgoal action list

List a task's Actions (recent tenant Actions when --task is omitted)

```text
seekgoal action list [flags]
```

```text
      --task string   task ID
```

## seekgoal action retry-preparation

Retry a safe Task run preparation failure as the logged-in Human

```text
seekgoal action retry-preparation <actionId> [flags]
```

Create a recovery Action for a Task Action whose run preparation failed safely. The command uses the logged-in Human identity.

```text
      --dry-run             show the request without creating a recovery Action
      --request-id string   stable UUID for safely retrying an uncertain request
```

## seekgoal action watch

Wait for an Action to finish and print its result brief

```text
seekgoal action watch <actionId> [flags]
```

Poll one Action until it reaches a terminal state and print a brief an agent can act on.

Exit codes: 0 succeeded, 3 Action did not succeed, 4 watch timed out,
5 Action is waiting for human input, 1 any other error.

```text
      --interval duration   polling interval (default 5s)
      --quiet               suppress progress lines
      --timeout duration    maximum time to wait (default 30m0s)
```

## seekgoal task review

Submit a Tenant owner review for a validating Task

```text
seekgoal task review <taskId> [flags]
```

Submit a Tenant owner review for a Task's latest implementation Action. APPROVED completes the Task only when the Service confirms the current Action and configured verifier.

```text
      --action-id string     latest implementation Action ID
      --comment string       review comment (required for CHANGES_REQUESTED or REJECTED)
      --decision string      review decision: APPROVED, CHANGES_REQUESTED, or REJECTED
      --dry-run              show the request without sending it
      --model string         override the model for a CHANGES_REQUESTED continuation
      --snapshot-id string   current diff evidence ID from task get
```

## seekgoal task run

Start a Task run as the logged-in Human

```text
seekgoal task run <taskId> [flags]
```

Aliases: `execute`.

Queue a planning, refinement, or implementation Action for the Task's assigned Agent. The command uses the logged-in Human identity.

```text
      --agent string        override the Task's assigned Agent
      --dry-run             show the request without creating an Action
      --harness string      Harness ID (defaults when the Agent has one Workspace binding)
      --model string        override the Agent binding's model
      --no-sandbox          disable the Codex sandbox for this Action
      --prompt string       override the default Task title and description prompt
      --purpose string      run purpose: IMPLEMENT, PLAN, or REFINE_PROMPT (default "IMPLEMENT")
      --request-id string   stable UUID for safely retrying an uncertain request
```
