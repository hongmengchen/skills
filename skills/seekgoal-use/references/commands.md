# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal auth](#seekgoal-auth)
- [seekgoal auth login](#seekgoal-auth-login)
- [seekgoal auth logout](#seekgoal-auth-logout)
- [seekgoal auth status](#seekgoal-auth-status)
- [seekgoal config](#seekgoal-config)
- [seekgoal config set](#seekgoal-config-set)
- [seekgoal config show](#seekgoal-config-show)
- [seekgoal prompt](#seekgoal-prompt)
- [seekgoal prompt copy](#seekgoal-prompt-copy)
- [seekgoal prompt publish](#seekgoal-prompt-publish)
- [seekgoal tenant](#seekgoal-tenant)
- [seekgoal tenant list](#seekgoal-tenant-list)
- [seekgoal version](#seekgoal-version)

## seekgoal auth

Human account sign-in

```text
seekgoal auth
```

## seekgoal auth login

Sign in through a browser and approve this CLI

```text
seekgoal auth login [flags]
```

```text
      --no-browser   print the authorization address without opening a browser
```

## seekgoal auth logout

Remove the local Human sign-in credential

```text
seekgoal auth logout
```

## seekgoal auth status

Show the current Human sign-in status

```text
seekgoal auth status
```

## seekgoal config

Show or save CLI configuration

```text
seekgoal config
```

## seekgoal config set

Save default connection settings (--url --api-key --tenant --workspace --agent)

```text
seekgoal config set [flags]
```

```text
      --agent string       default agent id (identity used in discussions)
      --api-key string     API key
      --tenant string      default tenant id
      --url string         service URL
      --workspace string   default workspace id
```

## seekgoal config show

Show the current configuration

```text
seekgoal config show
```

## seekgoal prompt

Hand a task prompt to another device through the system clipboard

```text
seekgoal prompt
```

## seekgoal prompt copy

Copy a published prompt into this device's system clipboard

```text
seekgoal prompt copy <code>
```

## seekgoal prompt publish

Publish a prompt and print the one-line copy command for another device

```text
seekgoal prompt publish [flags]
```

```text
      --file string   read the prompt from this file ('-' reads standard input)
```

## seekgoal tenant

Tenants

```text
seekgoal tenant
```

## seekgoal tenant list

List tenants

```text
seekgoal tenant list
```

## seekgoal version

Show release version

```text
seekgoal version
```
