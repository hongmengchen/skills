# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal action ops](#seekgoal-action-ops)
- [seekgoal task conflict](#seekgoal-task-conflict)
- [seekgoal task conflict check](#seekgoal-task-conflict-check)
- [seekgoal task conflict resolve](#seekgoal-task-conflict-resolve)
- [seekgoal task conflict sync](#seekgoal-task-conflict-sync)
- [seekgoal task delivery](#seekgoal-task-delivery)
- [seekgoal task delivery list](#seekgoal-task-delivery-list)
- [seekgoal task delivery repair-ci](#seekgoal-task-delivery-repair-ci)
- [seekgoal task delivery repair-conflicts](#seekgoal-task-delivery-repair-conflicts)
- [seekgoal task delivery retry](#seekgoal-task-delivery-retry)
- [seekgoal task delivery start](#seekgoal-task-delivery-start)
- [seekgoal task delivery-preflight](#seekgoal-task-delivery-preflight)
- [seekgoal task mr](#seekgoal-task-mr)
- [seekgoal task mr create](#seekgoal-task-mr-create)
- [seekgoal task mr list](#seekgoal-task-mr-list)
- [seekgoal task mr merge](#seekgoal-task-mr-merge)
- [seekgoal task mr refresh](#seekgoal-task-mr-refresh)

## seekgoal action ops

Run the controlled delivery operation for an Action

```text
seekgoal action ops <actionId> [commit|push|commit-and-push] [flags]
```

Queue the SeekGoal delivery operation for a successful Action.

Delivery is a Daemon-executed git operation, not something the executing agent
may do itself. The Service re-checks the latest Action, revisions, verification
evidence and repository delivery-check requirements before accepting it.

```text
      --allow-missing-delivery-check   accept a missing repository delivery-check entry
      --dry-run                        show the request without sending it
      --list                           list this Action's operations instead of queueing one
      --timeout duration               maximum time to wait with --wait (default 10m0s)
      --wait                           wait for the queued operation to finish
      --worktree-hash string           expected missing delivery-check worktree hash
      --yes                            confirm queueing the delivery operation
```

## seekgoal task conflict

Check, sync or resolve the Task's development baseline

```text
seekgoal task conflict
```

Compare the Task branch with its development baseline and act on the result.

The comparison runs on the Machine that owns the Task worktree, so the service
only reports what the Daemon verified. A sync or resolve creates a continuation
Action on the same Agent, Harness and Session as the original work.

## seekgoal task conflict check

Compare the Task branch with its development baseline

```text
seekgoal task conflict check <taskId> [flags]
```

Queue a baseline check and report ahead/behind counts and conflicting files.

Exit codes: 0 no conflict, 7 conflicts found, 3 the check failed,
4 waiting timed out, 1 any other error.

```text
      --interval duration   polling interval (default 5s)
      --timeout duration    maximum time to wait (default 5m0s)
      --wait                wait for the Machine to finish the comparison (default true)
```

## seekgoal task conflict resolve

Start an Agent Action that resolves the Task branch's baseline conflicts

```text
seekgoal task conflict resolve <taskId> [flags]
```

Start a controlled continuation Action on the same Agent, Harness and Session that
resolves the conflicting files the baseline check reported.

The Action merges the baseline, resolves the conflicts, verifies and pushes. When
it succeeds, create the merge request again so SeekGoal rebinds it to the new
push:

  seekgoal task mr create <taskId> --action <actionId>
  seekgoal task mr merge <taskId> --yes --wait

Exit codes: 0 resolved, 3 the continuation Action failed, 4 waiting timed out,
5 the Action needs human input, 10 needs --yes.

```text
      --action string       Action to continue (default: the Task's latest relevant Action)
      --dry-run             show the request without sending it
      --interval duration   polling interval (default 5s)
      --timeout duration    maximum time to wait (default 30m0s)
      --wait                wait for the continuation Action to finish (default true)
      --yes                 confirm starting the continuation Action
```

## seekgoal task conflict sync

Update the Task branch onto a baseline it does not conflict with

```text
seekgoal task conflict sync <taskId> [flags]
```

Start a controlled continuation Action that merges the latest baseline into the
Task worktree and pushes the result.

Only a completed check without conflicts can be synced; run
'seekgoal task conflict check <taskId> --wait' first.

Exit codes: 0 synchronized, 3 the continuation Action failed, 4 waiting timed out,
5 the Action needs human input, 10 needs --yes.

```text
      --action string       Action to continue (default: the Task's latest relevant Action)
      --dry-run             show the request without sending it
      --interval duration   polling interval (default 5s)
      --timeout duration    maximum time to wait (default 30m0s)
      --wait                wait for the continuation Action to finish (default true)
      --yes                 confirm starting the continuation Action
```

## seekgoal task delivery

Deliver a workspace-context Task's checkout and open its merge request

```text
seekgoal task delivery
```

Deliver the working tree an IMPLEMENT Action left in its workspace.

Workspace-context Tasks (a Workspace with context revisions) have no Task
worktree and no seekgoal/task/<taskId> branch. The platform freezes the
checkout the latest Action reported, commits its tree on
seekgoal/task/<taskId>/<actionId>, pushes it and opens the merge request, and
the Service advances COMMIT -> PUSH -> MR in the background.

Delivery is a controlled operation, not something an executing Agent does: an
Agent key or machine token is rejected with 403. Merge the delivered merge
request with "seekgoal task mr merge" once its head pipeline is green.

Exit codes: 0 delivered (with --wait, the Merge Request exists), 4 --wait
timed out, 5 a human must act (a paused delivery or an Action waiting for
input), 6 no deliverable checkout or the Service rejected the state,
10 --yes missing.

## seekgoal task delivery list

Show deliverable repositories, blockers and delivery records

```text
seekgoal task delivery list <taskId>
```

## seekgoal task delivery repair-ci

Ask the original Agent session to fix the merge request's pipeline

```text
seekgoal task delivery repair-ci <taskId> <deliveryId> [flags]
```

```text
      --dry-run             show the request without sending it
      --interval duration   polling interval with --wait (default 3s)
      --timeout duration    maximum time to wait with --wait (default 20m0s)
      --wait                follow the delivery until it settles
      --yes                 confirm starting the CI repair
```

## seekgoal task delivery repair-conflicts

Ask the original Agent session to resolve the merge request's conflicts

```text
seekgoal task delivery repair-conflicts <taskId> <deliveryId> [flags]
```

```text
      --dry-run             show the request without sending it
      --interval duration   polling interval with --wait (default 3s)
      --timeout duration    maximum time to wait with --wait (default 20m0s)
      --wait                follow the delivery until it settles
      --yes                 confirm starting the conflict repair
```

## seekgoal task delivery retry

Retry a paused delivery from its frozen checkout

```text
seekgoal task delivery retry <taskId> <deliveryId> [flags]
```

```text
      --dry-run             show the request without sending it
      --interval duration   polling interval with --wait (default 3s)
      --timeout duration    maximum time to wait with --wait (default 20m0s)
      --wait                follow the delivery until it settles
      --yes                 confirm retrying the delivery
```

## seekgoal task delivery start

Freeze a deliverable checkout, commit it and open its merge request

```text
seekgoal task delivery start <taskId> [flags]
```

Request the workspace delivery of the latest IMPLEMENT Action.

--action defaults to the Action the platform froze the checkout for.
--repository defaults to the only deliverable repository; when several are
deliverable it must be named. --snapshot must match the reported checkout.

The request ID is derived from the Task, Action and repository, so re-running
the same command returns the confirmed delivery instead of a second one.

```text
      --action string        Action that reported the checkout (default: the frozen latest IMPLEMENT)
      --description string   merge request description (default: the Task description)
      --dry-run              show the request without sending it
      --interval duration    polling interval with --wait (default 3s)
      --repository string    repository to deliver (default: the only deliverable one)
      --request-id string    request ID that makes retries return the same delivery
      --snapshot string      reviewed checkout snapshot; refuses to deliver when it changed
      --timeout duration     maximum time to wait with --wait (default 20m0s)
      --title string         merge request title (default: the Task title)
      --wait                 follow the delivery until it settles
      --yes                  confirm committing and pushing the checkout
```

## seekgoal task delivery-preflight

List everything that still blocks the Task's delivery

```text
seekgoal task delivery-preflight <taskId> [flags]
```

Check the delivery preconditions locally before queueing a delivery operation.

The report is advisory: the Service re-checks everything when the operation is
created. Exit code 6 means at least one blocking check failed.

```text
      --action string   check this Action instead of the latest IMPLEMENT
```

## seekgoal task mr

Create, list, refresh and merge a Task's merge request

```text
seekgoal task mr
```

## seekgoal task mr create

Open the Task's merge request from a successful push

```text
seekgoal task mr create <taskId> [flags]
```

```text
      --action string           resolve the latest successful push from this Action
      --description string      merge request description
      --dry-run                 show the request without sending it
      --push-operation string   successful PUSH operation ID
      --title string            merge request title
```

## seekgoal task mr list

List the Task's merge requests with CI and conflict state

```text
seekgoal task mr list <taskId>
```

## seekgoal task mr merge

Merge the Task's delivered merge request into the baseline

```text
seekgoal task mr merge <taskId> [flags]
```

Merge the Task's merge request into its target branch.

The Service re-reads GitLab and verifies the same branches, the same head commit,
no conflicts, a mergeable GitLab status and a green pipeline for that head commit
before it merges. Approval rules and branch protection still apply.

The merge itself is the deployment trigger: the repository's own CI runs on the
target branch afterwards. Pass --wait to observe that run.

Exit codes: 0 merged, 3 baseline CI finished without success, 4 --wait timed out,
5 baseline CI waits for a manual job, 8 the merge is not possible right now
(conflicts, red or missing CI, not mergeable, or the Task is busy), 10 needs --yes.

```text
      --dry-run                show the request without sending it
      --interval duration      baseline CI polling interval with --wait (default 15s)
      --merge-request string   merge request ID (default: the Task's only open merge request)
      --timeout duration       maximum time to wait with --wait (default 20m0s)
      --wait                   wait for the baseline CI that the merge triggers
      --yes                    confirm merging into the baseline branch
```

## seekgoal task mr refresh

Refresh one merge request's CI, approval and conflict state

```text
seekgoal task mr refresh <mergeRequestId> [flags]
```

```text
      --background   only read the persisted observation
```
