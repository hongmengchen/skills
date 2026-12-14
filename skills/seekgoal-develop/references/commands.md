# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal dev](#seekgoal-dev)
- [seekgoal dev bind](#seekgoal-dev-bind)
- [seekgoal dev plan](#seekgoal-dev-plan)
- [seekgoal dev plan apply](#seekgoal-dev-plan-apply)

## seekgoal dev

Publish workspace development rounds for machine-assigned prompts

``	ext
seekgoal dev
```

## seekgoal dev bind

Bind a development task to the desktop agent session running in this directory

``	ext
seekgoal dev bind <taskId> [flags]
```

The 开发 page's "复制并绑定" context asks the agent to run this command at the start of a session. The Service resolves the active Codex/Claude session on this machine from its working directory and reuses the 会话 module's live status.

``	ext
      --cwd string       session working directory (defaults to the current directory)
      --machine string   machine ID (defaults to this machine's registration)
      --session string   exact desktop session ID (defaults to the newest active session in cwd)
```

## seekgoal dev plan

Manage development rounds published for the workspace

``	ext
seekgoal dev plan
```

## seekgoal dev plan apply

Publish or update one development round from a JSON plan

``	ext
seekgoal dev plan apply [flags]
```

``	ext
      --file string        read the round plan from this file ('-' reads standard input)
      --workspace string   alias for --ws
      --ws string          workspace ID (defaults to the selected workspace)
```
