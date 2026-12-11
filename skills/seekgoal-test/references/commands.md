# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal test](#seekgoal-test)
- [seekgoal test env](#seekgoal-test-env)
- [seekgoal test env account](#seekgoal-test-env-account)
- [seekgoal test env account add](#seekgoal-test-env-account-add)
- [seekgoal test env account delete](#seekgoal-test-env-account-delete)
- [seekgoal test env account update](#seekgoal-test-env-account-update)
- [seekgoal test env create](#seekgoal-test-env-create)
- [seekgoal test env delete](#seekgoal-test-env-delete)
- [seekgoal test env export](#seekgoal-test-env-export)
- [seekgoal test env get](#seekgoal-test-env-get)
- [seekgoal test env import](#seekgoal-test-env-import)
- [seekgoal test env list](#seekgoal-test-env-list)
- [seekgoal test env update](#seekgoal-test-env-update)
- [seekgoal test round](#seekgoal-test-round)
- [seekgoal test round close](#seekgoal-test-round-close)
- [seekgoal test round create](#seekgoal-test-round-create)
- [seekgoal test round delete](#seekgoal-test-round-delete)
- [seekgoal test round feedback](#seekgoal-test-round-feedback)
- [seekgoal test round feedback create](#seekgoal-test-round-feedback-create)
- [seekgoal test round feedback delete](#seekgoal-test-round-feedback-delete)
- [seekgoal test round feedback list](#seekgoal-test-round-feedback-list)
- [seekgoal test round feedback update](#seekgoal-test-round-feedback-update)
- [seekgoal test round get](#seekgoal-test-round-get)
- [seekgoal test round list](#seekgoal-test-round-list)
- [seekgoal test round reopen](#seekgoal-test-round-reopen)
- [seekgoal test round update](#seekgoal-test-round-update)

## seekgoal test

Manage test environments, test accounts and test rounds

```text
seekgoal test
```

Test rounds record one acceptance pass in a Workspace; test environments
keep the systems under test with the accounts and long-lived notes testers need
on every device.

A round holds feedback, not Tasks. Register feedback with
"seekgoal test round feedback create <roundId> --owner seekgoal" to have
SeekGoal implement it, which also creates an implementation Task whose status
drives the feedback status. With "--owner human" no Task is created and the
feedback status is set by hand after the engineer finishes the work.

## seekgoal test env

Manage the test environments and test accounts of a Workspace

```text
seekgoal test env
```

Keep the systems a Workspace tests against, their accounts and long-lived
notes on the platform, so every device reads the same credentials.

Reading the data on another device:

  seekgoal test env list                       # names, addresses, account counts
  seekgoal test env get <environmentId|name>    # read one environment and its accounts
  seekgoal test env get <environmentId|name> --passwords
  seekgoal test env export <environmentId|name> -o example-system.json
  seekgoal test env import example-system.json --ws <workspaceId>

"get" and "export" accept the environment name as well as its ID, so a device
that has just signed in can search for "example-system" instead of copying an ID.

Passwords are stored as entered. The CLI never prints them unless you ask for
JSON output ("--json"), pass "--passwords" to "get", or export to a file.

## seekgoal test env account

Manage the accounts of a test environment

```text
seekgoal test env account
```

## seekgoal test env account add

Register one test account under an environment

```text
seekgoal test env account add <environmentId> [flags]
```

Register a test account.

The password is optional: leave it out when it has not been recorded yet. Use
--password-stdin to pipe it in without putting it in shell history.

```text
      --display-name string   how testers tell this account apart (required)
      --dry-run               show the request without sending it
      --note string           free-form note
      --password string       password exactly as stored; omit when not recorded yet
      --password-stdin        read the password from stdin
      --role string           role and department, for example "业务办理 / 模拟-审计部"
      --status string         ACTIVE (default), UNVERIFIED or DISABLED
      --username string       login account (required)
```

## seekgoal test env account delete

Delete one test account

```text
seekgoal test env account delete <environmentId> <accountId> [flags]
```

```text
      --yes   confirm deleting the account
```

## seekgoal test env account update

Update one test account

```text
seekgoal test env account update <environmentId> <accountId> [flags]
```

```text
      --display-name string   new display name
      --dry-run               show the request without sending it
      --note string           new note; pass "" to clear it
      --password string       new password; pass "" to clear it
      --password-stdin        read the new password from stdin
      --role string           new role and department; pass "" to clear it
      --status string         ACTIVE, UNVERIFIED or DISABLED
      --username string       new login account
```

## seekgoal test env create

Create a test environment

```text
seekgoal test env create [flags]
```

```text
      --address string   where the environment is opened; free text, so a host with a port works
      --dry-run          show the request without sending it
      --name string      environment name (required)
      --notes string     long-lived prerequisites and boundaries (Markdown)
      --ws string        Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test env delete

Delete a test environment and every account under it

```text
seekgoal test env delete <environmentId> [flags]
```

```text
      --yes   confirm deleting the environment and its accounts
```

## seekgoal test env export

Write one environment and its accounts as an importable JSON file

```text
seekgoal test env export <environmentId|name> [flags]
```

Write the environment in the shape "test env import" reads, so another
device or Workspace picks up the same address, notes and accounts:

  seekgoal test env export example-system -o example-system.json
  seekgoal test env import example-system.json --ws <workspaceId>

Passwords are included because signing in on the other device is the point;
pass --no-passwords to leave them out. Without -o the JSON goes to stdout.

```text
      --no-passwords    leave passwords out of the exported file
  -o, --output string   write the JSON to this file with 0600 permissions instead of stdout
      --ws string       Workspace ID used to look a name up (defaults to the logged-in account's Workspace)
```

## seekgoal test env get

Read one test environment with its accounts

```text
seekgoal test env get <environmentId|name> [flags]
```

Read one test environment, its address, notes and accounts.

The argument is an environment ID or (part of) its name; a name is looked up
in the Workspace given by --ws, or in the logged-in account's Workspace.

Passwords are hidden unless --passwords or --json is used.

```text
      --passwords   print every account's password as stored
      --ws string   Workspace ID used to look a name up (defaults to the logged-in account's Workspace)
```

## seekgoal test env import

Create an environment and its accounts from a JSON file

```text
seekgoal test env import <file> [flags]
```

Create an environment and its accounts from a JSON file shaped like:

  {
    "environment": { "name": "…", "url": "…", "notes": "…" },
    "accounts": [
      { "displayName": "…", "username": "…", "password": "…", "role": "…",
        "status": "ACTIVE", "note": "…" }
    ]
  }

Every account is created in order; the command stops at the first failure and
reports which account it was.

```text
      --dry-run     show the environment request without sending anything
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test env list

List the test environments of a Workspace

```text
seekgoal test env list [flags]
```

```text
      --q string    search environment names, addresses and notes
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test env update

Update a test environment's name, address or notes

```text
seekgoal test env update <environmentId> [flags]
```

```text
      --address string   new address; pass "" to clear it
      --dry-run          show the request without sending it
      --name string      new environment name
      --notes string     new notes (Markdown); pass "" to clear them
```

## seekgoal test round

Manage test rounds

```text
seekgoal test round
```

## seekgoal test round close

close a test round

```text
seekgoal test round close <roundId> [flags]
```

Only the round status changes; feedback status is never touched.

```text
      --dry-run   show the request without sending it
```

## seekgoal test round create

Create a test round

```text
seekgoal test round create [flags]
```

```text
      --conclusion string   where the round landed: what was verified and the result (Markdown)
      --dry-run             show the request without sending it
      --goal string         what this round verifies, with which devices and versions (Markdown)
      --title string        round title (required), for example "跨设备反馈链路 第 1 轮验收"
      --version string      Workspace Version ID this round verifies
      --ws string           Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test round delete

Delete a test round

```text
seekgoal test round delete <roundId> [flags]
```

Deleting a round removes its feedback records.

Implementation Tasks created for SeekGoal feedback are real work and survive the
round; only the round membership disappears.

```text
      --dry-run   show the request without sending it
      --yes       confirm deleting the round and its feedback
```

## seekgoal test round feedback

Register and track feedback inside a test round

```text
seekgoal test round feedback
```

Feedback is the round member; it is not a Task.

SeekGoal feedback (the default) also creates an implementation Task in the
Workspace and follows its status: the Task running means processing, done means
resolved, cancelled means dismissed. Human feedback has no Task; set its status
with "test round feedback update --status" once the engineer finishes.

## seekgoal test round feedback create

Register feedback in a round

```text
seekgoal test round feedback create <roundId> --title <title> [flags]
```

Register one feedback in a round.

--owner seekgoal (the default) also creates the implementation Task in the
round's Workspace; --owner human only records the feedback, so no Task exists and
the status is set by hand after the work is done.

```text
      --assignee string     the human engineer who owns a --owner human feedback
      --detail string       reproduction steps and evidence (Markdown)
      --dry-run             show the request without sending it
      --owner string        who implements it: seekgoal (creates a Task) or human (no Task) (default "seekgoal")
      --severity string     BLOCKER, MISLEADING, UX or OTHER (default OTHER)
      --suggestion string   what should change, kept with the problem (Markdown)
      --title string        feedback title (required)
```

## seekgoal test round feedback delete

Delete one feedback record

```text
seekgoal test round feedback delete <roundId> <feedbackId> [flags]
```

Delete a feedback record from a round.

A Task created for SeekGoal feedback is real work and is not deleted with it.

```text
      --dry-run   show the request without sending it
      --yes       confirm deleting the feedback record
```

## seekgoal test round feedback list

List feedback in a round or across a Workspace

```text
seekgoal test round feedback list [roundId] [flags]
```

```text
      --status string   filter by status: OPEN, IN_PROGRESS, RESOLVED or DISMISSED
      --ws string       Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test round feedback update

Update feedback status or details

```text
seekgoal test round feedback update <roundId> <feedbackId> [flags]
```

Update one feedback record.

Only human-implemented feedback takes --status. SeekGoal feedback follows its
implementation Task, so the service rejects a manual status.

```text
      --assignee string      the human engineer who owns it
      --detail string        new reproduction and evidence text
      --dry-run              show the request without sending it
      --result-note string   what was actually fixed or why it is dismissed
      --severity string      BLOCKER, MISLEADING, UX or OTHER
      --status string        OPEN, IN_PROGRESS, RESOLVED or DISMISSED (human feedback only)
      --suggestion string    new improvement suggestion text
      --title string         new feedback title
```

## seekgoal test round get

Show a test round with its feedback

```text
seekgoal test round get <roundId>
```

## seekgoal test round list

List test rounds in a Workspace

```text
seekgoal test round list [flags]
```

```text
      --q string        search round titles and goals
      --status string   filter by status: OPEN or CLOSED
      --ws string       Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal test round reopen

reopen a test round

```text
seekgoal test round reopen <roundId> [flags]
```

Only the round status changes; feedback status is never touched.

```text
      --dry-run   show the request without sending it
```

## seekgoal test round update

Update a round's title, goal or final result

```text
seekgoal test round update <roundId> [flags]
```

Update the round's own description.

--goal records what the round verifies; --conclusion records the final test
result, which the round page shows above its feedback. Feedback keeps its own
records and is edited through "test round feedback update".

```text
      --conclusion string   final test result (Markdown); pass "" to clear it
      --dry-run             show the request without sending it
      --goal string         what the round verifies (Markdown); pass "" to clear it
      --title string        new round title
```
