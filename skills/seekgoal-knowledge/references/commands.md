# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal knowledge](#seekgoal-knowledge)
- [seekgoal knowledge archive](#seekgoal-knowledge-archive)
- [seekgoal knowledge create](#seekgoal-knowledge-create)
- [seekgoal knowledge get](#seekgoal-knowledge-get)
- [seekgoal knowledge link](#seekgoal-knowledge-link)
- [seekgoal knowledge list](#seekgoal-knowledge-list)
- [seekgoal knowledge restore](#seekgoal-knowledge-restore)
- [seekgoal knowledge tag](#seekgoal-knowledge-tag)
- [seekgoal knowledge tag create](#seekgoal-knowledge-tag-create)
- [seekgoal knowledge tag delete](#seekgoal-knowledge-tag-delete)
- [seekgoal knowledge tag get](#seekgoal-knowledge-tag-get)
- [seekgoal knowledge tag list](#seekgoal-knowledge-tag-list)
- [seekgoal knowledge tag update](#seekgoal-knowledge-tag-update)
- [seekgoal knowledge update](#seekgoal-knowledge-update)
- [seekgoal skill](#seekgoal-skill)
- [seekgoal skill create](#seekgoal-skill-create)
- [seekgoal skill delete](#seekgoal-skill-delete)
- [seekgoal skill get](#seekgoal-skill-get)
- [seekgoal skill list](#seekgoal-skill-list)
- [seekgoal skill update](#seekgoal-skill-update)
- [seekgoal ws skills](#seekgoal-ws-skills)
- [seekgoal ws skills list](#seekgoal-ws-skills-list)
- [seekgoal ws skills set](#seekgoal-ws-skills-set)

## seekgoal knowledge

Manage company inspiration fragments

``	ext
seekgoal knowledge
```

## seekgoal knowledge archive

Archive an inspiration fragment

``	ext
seekgoal knowledge archive <entryId>
```

## seekgoal knowledge create

Create an inspiration fragment with Markdown details

``	ext
seekgoal knowledge create [flags]
```

``	ext
      --content-file string   Markdown file to read; use - for stdin (defaults to piped stdin)
      --prompt string         optional reusable prompt text
      --prompt-file string    read prompt text from a file
      --source-url string     optional source URL
      --summary string        brief summary
      --tenant string         tenant ID (defaults to the signed-in company)
      --title string          inspiration fragment title
```

## seekgoal knowledge get

Read an inspiration fragment

``	ext
seekgoal knowledge get <entryId> [flags]
```

``	ext
  -o, --output string   write only the Markdown body to this file
```

## seekgoal knowledge link

Link an inspiration fragment to related fragments, Agent Skills, or knowledge tags

``	ext
seekgoal knowledge link <entryId> [flags]
```

``	ext
      --clear-tags                  remove all knowledge tag links
      --related-entry stringArray   related inspiration fragment ID; repeat for multiple entries
      --related-skill stringArray   related Agent Skill ID; repeat for multiple Skills
      --remove-tag stringArray      knowledge tag entity ID to unlink; repeat for multiple tags
      --tag stringArray             knowledge tag entity ID to link; repeat for multiple tags
```

## seekgoal knowledge list

List and search company inspiration fragments

``	ext
seekgoal knowledge list [flags]
```

``	ext
  -q, --query string    search titles, summaries, Markdown content, and prompts
      --status string   list active or archived entries (default "active")
      --tag string      filter by an exact tag
      --tenant string   tenant ID (defaults to the signed-in company)
```

## seekgoal knowledge restore

Restore an inspiration fragment

``	ext
seekgoal knowledge restore <entryId>
```

## seekgoal knowledge tag

Manage company knowledge tags and their explanations

``	ext
seekgoal knowledge tag
```

## seekgoal knowledge tag create

Create a company knowledge tag with an explanation

``	ext
seekgoal knowledge tag create [flags]
```

``	ext
      --description string   explain what this tag represents and when it applies
      --dry-run              show the request without sending it
      --name string          tag name
      --tenant string        tenant ID (defaults to the signed-in company)
```

## seekgoal knowledge tag delete

Permanently delete an unused knowledge tag

``	ext
seekgoal knowledge tag delete <tagId> [flags]
```

Delete a knowledge tag only when no inspiration fragments or Agent Skills are linked to it.

``	ext
      --dry-run         show the request without sending it
      --tenant string   tenant ID (defaults to the signed-in company)
      --yes             confirm permanent deletion
```

## seekgoal knowledge tag get

Read a tag explanation and its linked inspiration fragments and Skills

``	ext
seekgoal knowledge tag get <tagId> [flags]
```

``	ext
      --tenant string   tenant ID (defaults to the signed-in company)
```

## seekgoal knowledge tag list

List company knowledge tags and their explanations

``	ext
seekgoal knowledge tag list [flags]
```

``	ext
  -q, --query string    search tag names and explanations
      --tenant string   tenant ID (defaults to the signed-in company)
```

## seekgoal knowledge tag update

Update a tag name or explanation

``	ext
seekgoal knowledge tag update <tagId> [flags]
```

``	ext
      --clear-description    remove the explanation
      --description string   replace the explanation
      --dry-run              show the request without sending it
      --name string          replace the tag name
      --tenant string        tenant ID (defaults to the signed-in company)
```

## seekgoal knowledge update

Update an inspiration fragment

``	ext
seekgoal knowledge update <entryId> [flags]
```

``	ext
      --clear-prompt          remove the prompt
      --clear-source-url      remove the source URL
      --clear-summary         remove the summary
      --content-file string   Markdown file to read; use - for stdin
      --prompt string         replace the reusable prompt text
      --prompt-file string    read replacement prompt text from a file
      --source-url string     replace the source URL; pass an empty value to clear it
      --summary string        replace the brief summary
      --title string          replace the title
```

## seekgoal skill

Manage company Agent Skills

``	ext
seekgoal skill
```

## seekgoal skill create

Create a company Skill from a standard SKILL.md file

``	ext
seekgoal skill create <SKILL.md> [flags]
```

``	ext
      --dry-run           show the request without sending it
      --name string       override the display name (defaults to frontmatter name)
      --slug string       override the Skill slug (defaults to frontmatter name)
      --tag stringArray   assign a knowledge tag; repeat for multiple tags
      --tenant string     tenant ID (defaults to the signed-in company)
```

## seekgoal skill delete

Permanently delete an unused company Skill

``	ext
seekgoal skill delete <skillId> [flags]
```

Delete a company Skill and its Workspace and knowledge links. The Service refuses deletion when Tasks retain references to its history.

``	ext
      --dry-run                      show the delete request without sending it
      --expected-updated-at string   Skill updatedAt value to guard the delete (read automatically by default)
      --yes                          confirm deleting this Skill
```

## seekgoal skill get

Read an immutable Skill version and print or export it as SKILL.md

``	ext
seekgoal skill get <skillId> [flags]
```

``	ext
  -o, --output string   write a standard SKILL.md to this path
      --version int     immutable version number (defaults to latest)
```

## seekgoal skill list

List company Agent Skills

``	ext
seekgoal skill list [flags]
```

``	ext
      --tag string      filter Skills by an exact tag name
      --tenant string   tenant ID (defaults to the signed-in company)
```

## seekgoal skill update

Update Skill tags or publish a new version from a standard SKILL.md file

``	ext
seekgoal skill update <skillId> [SKILL.md] [flags]
```

``	ext
      --clear-tags        remove all tags
      --dry-run           show the request without sending it
      --name string       override the display name (defaults to frontmatter name)
      --slug string       override the Skill slug (defaults to frontmatter name)
      --tag stringArray   replace tags; repeat for multiple tags
```

## seekgoal ws skills

Manage Workspace Agent Skills

``	ext
seekgoal ws skills
```

## seekgoal ws skills list

List company Skills and their Workspace enable state

``	ext
seekgoal ws skills list [flags]
```

``	ext
      --ws string   workspace ID (defaults to the configured workspace)
```

## seekgoal ws skills set

Replace the full set of Skills enabled in this Workspace; omit IDs to clear all

``	ext
seekgoal ws skills set [skillId...] [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   workspace ID (defaults to the configured workspace)
```
