# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal agent](#seekgoal-agent)
- [seekgoal agent create](#seekgoal-agent-create)
- [seekgoal agent delete](#seekgoal-agent-delete)
- [seekgoal agent get](#seekgoal-agent-get)
- [seekgoal agent harness](#seekgoal-agent-harness)
- [seekgoal agent harness add](#seekgoal-agent-harness-add)
- [seekgoal agent harness list](#seekgoal-agent-harness-list)
- [seekgoal agent harness remove](#seekgoal-agent-harness-remove)
- [seekgoal agent harness update](#seekgoal-agent-harness-update)
- [seekgoal agent list](#seekgoal-agent-list)
- [seekgoal agent update](#seekgoal-agent-update)
- [seekgoal harness](#seekgoal-harness)
- [seekgoal harness list](#seekgoal-harness-list)
- [seekgoal harness realtime](#seekgoal-harness-realtime)
- [seekgoal repository](#seekgoal-repository)
- [seekgoal repository branch](#seekgoal-repository-branch)
- [seekgoal repository branch clean](#seekgoal-repository-branch-clean)
- [seekgoal repository branch scan](#seekgoal-repository-branch-scan)
- [seekgoal repository create](#seekgoal-repository-create)
- [seekgoal repository delete](#seekgoal-repository-delete)
- [seekgoal repository list](#seekgoal-repository-list)
- [seekgoal repository update](#seekgoal-repository-update)

## seekgoal agent

Manage Agents and their Harness bindings as the logged-in Human

```text
seekgoal agent
```

## seekgoal agent create

Create a company Agent

```text
seekgoal agent create [flags]
```

```text
      --dry-run         show the request without sending it
      --name string     Agent name
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal agent delete

Delete an Agent

```text
seekgoal agent delete <agentId> [flags]
```

```text
      --dry-run   show the request without sending it
      --yes       confirm deleting the Agent
```

## seekgoal agent get

Show Agent details

```text
seekgoal agent get <agentId>
```

## seekgoal agent harness

Manage an Agent's Harness bindings

```text
seekgoal agent harness
```

## seekgoal agent harness add

Bind an Agent to a Harness in a Workspace

```text
seekgoal agent harness add <agentId> [flags]
```

```text
      --cwd string         local working directory
      --dry-run            show the request without sending it
      --harness string     Harness ID
      --model string       default model
      --note string        binding note
      --workspace string   Workspace ID
```

## seekgoal agent harness list

List an Agent's Harness bindings

```text
seekgoal agent harness list <agentId>
```

## seekgoal agent harness remove

Remove a Harness binding from an Agent

```text
seekgoal agent harness remove <agentId> <bindingId> [flags]
```

```text
      --dry-run   show the request without sending it
      --yes       confirm removing the binding
```

## seekgoal agent harness update

Update an Agent's Harness binding

```text
seekgoal agent harness update <agentId> <bindingId> [flags]
```

```text
      --cwd string         new working directory
      --dry-run            show the request without sending it
      --model string       new default model
      --note string        new binding note
      --workspace string   new Workspace ID
```

## seekgoal agent list

List company Agents

```text
seekgoal agent list [flags]
```

```text
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal agent update

Rename an Agent

```text
seekgoal agent update <agentId> [flags]
```

```text
      --dry-run       show the request without sending it
      --name string   new Agent name
```

## seekgoal harness

Harness realtime status

```text
seekgoal harness
```

## seekgoal harness list

List company machines and their Harnesses for execution selection

```text
seekgoal harness list [flags]
```

```text
      --kind string     filter by Harness kind, for example CODEX
      --machines        show machine rows instead of Harness rows
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal harness realtime

Query harness realtime status (latest Redis snapshot; all harnesses by default)

```text
seekgoal harness realtime [harnessId] [flags]
```

```text
      --machine string   filter by machine
      --tenant string    filter by tenant
```

## seekgoal repository

Manage company Repositories as the logged-in Human

```text
seekgoal repository
```

Aliases: `repo`.

## seekgoal repository branch

Inspect remote branches and delete the merged ones nobody uses

```text
seekgoal repository branch
```

Aliases: `branches`.

## seekgoal repository branch clean

Delete the merged remote branches a scan reports as safe

```text
seekgoal repository branch clean [flags]
```

Deletes only branches GitLab confirms are fully merged into the development baseline, with no open
merge request and no running or unfinished task. Every branch is re-checked server-side before
deletion. Without --yes it only prints the plan.

```text
      --limit int             delete at most this many branches (0 means all)
      --older-than-days int   only delete branches whose tip is at least this old
      --repo string           Repository ID or name
      --tenant string         company ID (defaults to the logged-in account's company)
      --yes                   actually delete the listed branches
```

## seekgoal repository branch scan

List remote branches that are safe to delete, and why the rest are kept

```text
seekgoal repository branch scan [flags]
```

Read-only. A branch is reported as deletable only when GitLab confirms it is fully merged into the
Repository development baseline, it has no open merge request, and no running or unfinished
SeekGoal task or execution still uses it.

```text
      --repo string     Repository ID or name
      --show-skipped    also list every kept branch and its reason
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal repository create

Register a GitLab Repository

```text
seekgoal repository create [flags]
```

```text
      --display-name string       human-readable Repository name
      --dry-run                   show the request without sending it or reading a token
      --gitlab-project-id int     GitLab project ID
      --gitlab-token-env string   read the Repository token from this environment variable
      --gitlab-token-stdin        read the Repository token from stdin
      --remote-url string         GitLab clone URL
      --tenant string             company ID (defaults to the logged-in account's company)
```

## seekgoal repository delete

Remove a company Repository

```text
seekgoal repository delete <repositoryId> [flags]
```

```text
      --dry-run   show the request without sending it
      --yes       confirm deleting the Repository
```

## seekgoal repository list

List company Repositories

```text
seekgoal repository list [flags]
```

```text
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal repository update

Update Repository settings or rotate its token

```text
seekgoal repository update <repositoryId> [flags]
```

```text
      --base-branch string        development baseline branch
      --branch-cleanup-enabled    enable or disable stale branch cleanup
      --display-name string       new display name
      --dry-run                   show the request without sending it or reading a token
      --gitlab-token-env string   read a replacement Repository token from this environment variable
      --gitlab-token-stdin        read a replacement Repository token from stdin
      --remote-url string         new GitLab clone URL
```
