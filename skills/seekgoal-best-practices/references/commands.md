# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal best-practice](#seekgoal-best-practice)
- [seekgoal best-practice archive](#seekgoal-best-practice-archive)
- [seekgoal best-practice create](#seekgoal-best-practice-create)
- [seekgoal best-practice get](#seekgoal-best-practice-get)
- [seekgoal best-practice list](#seekgoal-best-practice-list)
- [seekgoal best-practice restore](#seekgoal-best-practice-restore)
- [seekgoal best-practice update](#seekgoal-best-practice-update)
- [seekgoal repository technology](#seekgoal-repository-technology)
- [seekgoal repository technology list](#seekgoal-repository-technology-list)
- [seekgoal repository technology map](#seekgoal-repository-technology-map)
- [seekgoal repository technology set](#seekgoal-repository-technology-set)

## seekgoal best-practice

Manage the company technology stack and engineering practices

```text
seekgoal best-practice
```

Aliases: `practice`, `practices`.

Manage the company-shared best practices catalog that the App renders: the technology stack, tools and conventions SeekGoal projects should follow. These commands use the signed-in Human identity.

## seekgoal best-practice archive

Archive a best practice entry

```text
seekgoal best-practice archive <practiceId>
```

## seekgoal best-practice create

Add a technology stack or engineering practice entry

```text
seekgoal best-practice create [flags]
```

```text
      --brand-color string        brand colour as hex, for example 61DAFB
      --capability strings        capability chip; repeat or comma-separate values
      --category string           category: FRONTEND, BACKEND, DATABASE, INFRASTRUCTURE, TOOLING, DESIGN, TESTING, WORKFLOW, OTHER
      --description-file string   Markdown file to read; use - for stdin
      --docs-url string           documentation URL
      --logo-key string           Simple Icons slug, for example react or postgresql
      --logo-url string           custom logo image URL (overrides --logo-key)
      --name string               display name, for example React or PostgreSQL
      --pinned                    pin the entry to the top of its category
      --purpose string            role inside the category, for example UI 框架 or 构建工具
      --status string             status: ADOPTED, TRIAL, DEPRECATED
      --summary string            one-line summary shown on the card
      --tag strings               shared knowledge tags; repeat or comma-separate values
      --tenant string             tenant ID (defaults to the signed-in company)
      --version string            recommended version, for example 19 or 17.x
      --website-url string        official website URL
```

## seekgoal best-practice get

Read a best practice entry

```text
seekgoal best-practice get <practiceId> [flags]
```

```text
  -o, --output string   write only the Markdown description to this file
```

## seekgoal best-practice list

List and search company best practices

```text
seekgoal best-practice list [flags]
```

```text
      --category string   filter by category: FRONTEND, BACKEND, DATABASE, INFRASTRUCTURE, TOOLING, DESIGN, TESTING, WORKFLOW, OTHER
  -q, --query string      search names, summaries and exact capabilities
      --status string     list active or archived entries (default "active")
      --tag string        filter by a shared knowledge tag name
      --tenant string     tenant ID (defaults to the signed-in company)
```

## seekgoal best-practice restore

Restore an archived best practice entry

```text
seekgoal best-practice restore <practiceId>
```

## seekgoal best-practice update

Update a best practice entry

```text
seekgoal best-practice update <practiceId> [flags]
```

```text
      --brand-color string        replace the brand colour; pass an empty value to clear it
      --capability strings        replace the capability chips; repeat or comma-separate values
      --category string           replace the category
      --clear-capabilities        remove all capability chips
      --clear-description         remove the Markdown description
      --clear-tags                remove all tags
      --description-file string   replace the Markdown description from a file; use - for stdin
      --docs-url string           replace the documentation URL; pass an empty value to clear it
      --logo-key string           replace the Simple Icons slug; pass an empty value to clear it
      --logo-url string           replace the custom logo URL; pass an empty value to clear it
      --name string               replace the display name
      --pinned                    pin or unpin the entry
      --purpose string            replace the role inside the category; pass an empty value to clear it
      --status string             replace the status
      --summary string            replace the one-line summary; pass an empty value to clear it
      --tag strings               replace shared knowledge tags; repeat or comma-separate values
      --version string            replace the recommended version; pass an empty value to clear it
      --website-url string        replace the website URL; pass an empty value to clear it
```

## seekgoal repository technology

Show or replace the best practices a Repository uses

```text
seekgoal repository technology
```

Aliases: `tech`.

## seekgoal repository technology list

List the company best practices a Repository uses

```text
seekgoal repository technology list <repositoryId>
```

## seekgoal repository technology map

Show every Repository and the best practices it uses

```text
seekgoal repository technology map [flags]
```

```text
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal repository technology set

Replace the company best practices a Repository uses

```text
seekgoal repository technology set <repositoryId> [flags]
```

```text
      --clear              remove every linked best practice
      --practice strings   best practice ID to link; repeat or comma-separate
      --version strings    actual version as <practiceId>=<version>; repeat for each practice
```
