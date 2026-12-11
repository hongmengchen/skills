# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal machine](#seekgoal-machine)
- [seekgoal machine codex-home](#seekgoal-machine-codex-home)
- [seekgoal machine codex-home init](#seekgoal-machine-codex-home-init)
- [seekgoal machine install](#seekgoal-machine-install)
- [seekgoal machine prefetch-update](#seekgoal-machine-prefetch-update)
- [seekgoal machine restart](#seekgoal-machine-restart)
- [seekgoal machine run](#seekgoal-machine-run)
- [seekgoal machine setup](#seekgoal-machine-setup)
- [seekgoal machine start](#seekgoal-machine-start)
- [seekgoal machine status](#seekgoal-machine-status)
- [seekgoal machine stop](#seekgoal-machine-stop)
- [seekgoal machine tools](#seekgoal-machine-tools)
- [seekgoal machine tray](#seekgoal-machine-tray)
- [seekgoal machine uninstall](#seekgoal-machine-uninstall)
- [seekgoal machine update](#seekgoal-machine-update)
- [seekgoal tui](#seekgoal-tui)

## seekgoal machine

Install, connect and manage this machine

```text
seekgoal machine
```

```text
      --data-dir string      private state and work directory (default ~/.seekgoal/<profile>)
      --install-dir string   program directory (default per-user installation)
      --profile string       independent machine installation profile (default "canary")
```

## seekgoal machine codex-home

Manage the optional machine-local Codex Home

```text
seekgoal machine codex-home
```

## seekgoal machine codex-home init

Configure a machine-scoped Codex Home with a safe template

```text
seekgoal machine codex-home init
```

## seekgoal machine install

Download and verify a release; preserve an enrolled machine

```text
seekgoal machine install [flags]
```

```text
      --channel string    channel URL, or canary (default "https://daemon-canary.seekgoal.pages.dev")
      --manifest string   fixed release manifest URL (otherwise use channel pointer)
```

## seekgoal machine prefetch-update

Download and verify a release for the next machine restart

```text
seekgoal machine prefetch-update
```

Internal service entry point. Use the public lifecycle commands instead.

## seekgoal machine restart

Restart the user service and verify registration/heartbeat

```text
seekgoal machine restart [flags]
```

```text
      --linger   Linux only: explicitly enable user linger
```

## seekgoal machine run



```text
seekgoal machine run
```

Internal service entry point. Use the public lifecycle commands instead.

## seekgoal machine setup

Connect once using a hidden enrollment key; install user autostart

```text
seekgoal machine setup [flags]
```

```text
      --codex-home string   selected Codex Home (must contain config.toml)
      --linger              Linux only: explicitly enable running after logout with loginctl
      --name string         machine display name (default hostname or saved name)
      --re-enroll           explicitly replace invalid authorization, preserving machine identity
      --url string          SeekGoal Service API URL
```

## seekgoal machine start

Start user service and verify registration/heartbeat

```text
seekgoal machine start [flags]
```

```text
      --linger   Linux only: explicitly enable user linger
```

## seekgoal machine status

Show local registration and actual Daemon readiness

```text
seekgoal machine status
```

## seekgoal machine stop

Stop only when no pending claims or live sessions exist

```text
seekgoal machine stop
```

## seekgoal machine tools

Inspect or upgrade Codex, pnpm and git

```text
seekgoal machine tools [flags]
```

```text
      --install-missing   allow installing tools that are not present
```

## seekgoal machine tray



```text
seekgoal machine tray
```

Internal service entry point. Use the public lifecycle commands instead.

## seekgoal machine uninstall

Remove programs and autostart; preserve data and online machine

```text
seekgoal machine uninstall
```

## seekgoal machine update

Download and verify a release; preserve an enrolled machine

```text
seekgoal machine update [flags]
```

```text
      --channel string    channel URL, or canary (default "https://daemon-canary.seekgoal.pages.dev")
      --manifest string   fixed release manifest URL (otherwise use channel pointer)
```

## seekgoal tui

Open the local harness upgrade TUI

```text
seekgoal tui
```

Open a terminal UI that detects local coding harnesses and their installed versions.
Select an installed harness to upgrade, or an uninstalled one to install its official release.
Press Enter to review the fixed command, then y to run it.
