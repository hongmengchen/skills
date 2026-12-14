# CLI command reference

Generated from the registered command tree. Do not edit by hand.
Run `go run ./cmd/skill-docs` from the source repository's `go` directory.
Check the installed command's `--help` before execution; versions can differ.
Flags below are local flags; parent-group flags also apply.
Global flags are `--url`, `--as`, `--json`, and `--api-key`.
`--help` is available on every command. Server validation still applies.
Examples use generic project names for publication.

## Contents

- [seekgoal provider](#seekgoal-provider)
- [seekgoal provider env](#seekgoal-provider-env)
- [seekgoal provider env set](#seekgoal-provider-env-set)
- [seekgoal provider env unset](#seekgoal-provider-env-unset)
- [seekgoal provider show](#seekgoal-provider-show)
- [seekgoal provider template](#seekgoal-provider-template)
- [seekgoal provider template clear](#seekgoal-provider-template-clear)
- [seekgoal provider template set](#seekgoal-provider-template-set)
- [seekgoal ws](#seekgoal-ws)
- [seekgoal ws context](#seekgoal-ws-context)
- [seekgoal ws context env](#seekgoal-ws-context-env)
- [seekgoal ws context env list](#seekgoal-ws-context-env-list)
- [seekgoal ws context env set](#seekgoal-ws-context-env-set)
- [seekgoal ws context env unset](#seekgoal-ws-context-env-unset)
- [seekgoal ws context instructions](#seekgoal-ws-context-instructions)
- [seekgoal ws context instructions clear](#seekgoal-ws-context-instructions-clear)
- [seekgoal ws context instructions set](#seekgoal-ws-context-instructions-set)
- [seekgoal ws context instructions show](#seekgoal-ws-context-instructions-show)
- [seekgoal ws context models](#seekgoal-ws-context-models)
- [seekgoal ws context models add](#seekgoal-ws-context-models-add)
- [seekgoal ws context models list](#seekgoal-ws-context-models-list)
- [seekgoal ws context models remove](#seekgoal-ws-context-models-remove)
- [seekgoal ws context models set](#seekgoal-ws-context-models-set)
- [seekgoal ws context provider](#seekgoal-ws-context-provider)
- [seekgoal ws context provider clear](#seekgoal-ws-context-provider-clear)
- [seekgoal ws context provider set](#seekgoal-ws-context-provider-set)
- [seekgoal ws context provider show](#seekgoal-ws-context-provider-show)
- [seekgoal ws context repositories](#seekgoal-ws-context-repositories)
- [seekgoal ws context repositories add](#seekgoal-ws-context-repositories-add)
- [seekgoal ws context repositories list](#seekgoal-ws-context-repositories-list)
- [seekgoal ws context repositories remove](#seekgoal-ws-context-repositories-remove)
- [seekgoal ws context repositories set](#seekgoal-ws-context-repositories-set)
- [seekgoal ws context show](#seekgoal-ws-context-show)
- [seekgoal ws create](#seekgoal-ws-create)
- [seekgoal ws get](#seekgoal-ws-get)
- [seekgoal ws list](#seekgoal-ws-list)
- [seekgoal ws map](#seekgoal-ws-map)
- [seekgoal ws map create](#seekgoal-ws-map-create)
- [seekgoal ws map image](#seekgoal-ws-map-image)
- [seekgoal ws map list](#seekgoal-ws-map-list)
- [seekgoal ws map remove](#seekgoal-ws-map-remove)
- [seekgoal ws map show](#seekgoal-ws-map-show)
- [seekgoal ws map update](#seekgoal-ws-map-update)
- [seekgoal ws reference](#seekgoal-ws-reference)
- [seekgoal ws reference add](#seekgoal-ws-reference-add)
- [seekgoal ws reference list](#seekgoal-ws-reference-list)
- [seekgoal ws reference refresh](#seekgoal-ws-reference-refresh)
- [seekgoal ws reference remove](#seekgoal-ws-reference-remove)
- [seekgoal ws reference update](#seekgoal-ws-reference-update)
- [seekgoal ws rename](#seekgoal-ws-rename)
- [seekgoal ws summary](#seekgoal-ws-summary)
- [seekgoal ws summary get](#seekgoal-ws-summary-get)
- [seekgoal ws summary update](#seekgoal-ws-summary-update)
- [seekgoal ws update](#seekgoal-ws-update)
- [seekgoal ws versions](#seekgoal-ws-versions)
- [seekgoal ws versions create](#seekgoal-ws-versions-create)
- [seekgoal ws versions delete](#seekgoal-ws-versions-delete)
- [seekgoal ws versions get](#seekgoal-ws-versions-get)
- [seekgoal ws versions list](#seekgoal-ws-versions-list)
- [seekgoal ws versions release](#seekgoal-ws-versions-release)
- [seekgoal ws versions unrelease](#seekgoal-ws-versions-unrelease)
- [seekgoal ws versions update](#seekgoal-ws-versions-update)

## seekgoal provider

Inspect or update the company Codex Provider baseline as the logged-in Human

``	ext
seekgoal provider
```

## seekgoal provider env

Manage company Provider environment variables

``	ext
seekgoal provider env
```

## seekgoal provider env set

Set one company Provider environment variable without reading other values

``	ext
seekgoal provider env set <NAME> [flags]
```

``	ext
      --dry-run            show the request without sending it
      --tenant string      tenant ID (defaults to the logged-in account's tenant)
      --value string       plain-text value (prefer --value-env or --value-stdin for secrets)
      --value-env string   read the value from this local environment variable
      --value-stdin        read the value from stdin
```

## seekgoal provider env unset

Remove one company Provider environment variable

``	ext
seekgoal provider env unset <NAME> [flags]
```

``	ext
      --dry-run         show the request without sending it
      --tenant string   tenant ID (defaults to the logged-in account's tenant)
```

## seekgoal provider show

Show the company config.toml template and configured environment variable names

``	ext
seekgoal provider show [flags]
```

``	ext
      --tenant string   tenant ID (defaults to the logged-in account's tenant)
```

## seekgoal provider template

Manage the company config.toml template

``	ext
seekgoal provider template
```

## seekgoal provider template clear

Clear the company config.toml template while keeping provider environment variables

``	ext
seekgoal provider template clear [flags]
```

``	ext
      --dry-run         show the request without sending it
      --tenant string   tenant ID (defaults to the logged-in account's tenant)
```

## seekgoal provider template set

Replace the company config.toml template from a file or stdin

``	ext
seekgoal provider template set [flags]
```

``	ext
      --dry-run         show the request without sending it
      --file string     read the template from this file (- for stdin)
      --stdin           read the template from stdin
      --tenant string   tenant ID (defaults to the logged-in account's tenant)
```

## seekgoal ws

Workspaces

``	ext
seekgoal ws
```

## seekgoal ws context

Manage Workspace repositories, Provider, model and environment settings as the logged-in Human

``	ext
seekgoal ws context
```

## seekgoal ws context env

Manage the Workspace environment variables

``	ext
seekgoal ws context env
```

## seekgoal ws context env list

List environment variable names and their configured state (secrets are never printed)

``	ext
seekgoal ws context env list [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context env set

Set a Workspace environment variable; secret values must come from stdin or a local environment variable

``	ext
seekgoal ws context env set <NAME> [flags]
```

``	ext
      --dry-run            show the request without sending it
      --secret             store as a secret (default true; use --secret=false for plain text) (default true)
      --value string       plain-text value (never use for secrets)
      --value-env string   read the value from this local environment variable
      --value-stdin        read the value from stdin
      --ws string          Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context env unset

Remove Workspace environment variables

``	ext
seekgoal ws context env unset <NAME...> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context instructions

Manage the Workspace project instructions

``	ext
seekgoal ws context instructions
```

## seekgoal ws context instructions clear

Clear the Workspace instructions

``	ext
seekgoal ws context instructions clear [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context instructions set

Replace the Workspace instructions from a file or stdin

``	ext
seekgoal ws context instructions set [flags]
```

``	ext
      --dry-run       show the request without sending it
      --file string   read instructions from this file (- for stdin)
      --stdin         read instructions from stdin
      --ws string     Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context instructions show

Print the saved Workspace instructions

``	ext
seekgoal ws context instructions show [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context models

Manage the Workspace model candidate list

``	ext
seekgoal ws context models
```

## seekgoal ws context models add

Add models to the candidate list (idempotent)

``	ext
seekgoal ws context models add <model...> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context models list

List candidate models

``	ext
seekgoal ws context models list [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context models remove

Remove models from the candidate list (idempotent)

``	ext
seekgoal ws context models remove <model...> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context models set

Replace the candidate model list; omit models to clear it

``	ext
seekgoal ws context models set [model...] [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context provider

Manage the Workspace Codex config.toml overlay

``	ext
seekgoal ws context provider
```

## seekgoal ws context provider clear

Remove the Workspace provider overlay and inherit the company baseline

``	ext
seekgoal ws context provider clear [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context provider set

Replace the provider overlay from a file or stdin

``	ext
seekgoal ws context provider set [flags]
```

``	ext
      --dry-run       show the request without sending it
      --file string   read the provider overlay from this file (- for stdin)
      --stdin         read the provider overlay from stdin
      --ws string     Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context provider show

Print the saved provider overlay

``	ext
seekgoal ws context provider show [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context repositories

Manage the Workspace repository selection and default entry

``	ext
seekgoal ws context repositories
```

Aliases: `repos`.

## seekgoal ws context repositories add

Add repositories to the Workspace selection (idempotent)

``	ext
seekgoal ws context repositories add <repositoryId...> [flags]
```

``	ext
      --dry-run          show the request without sending it
      --primary string   Repository ID used as the default entry
      --ws string        Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context repositories list

List the repositories selected by the Workspace

``	ext
seekgoal ws context repositories list [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context repositories remove

Remove repositories from the Workspace selection (idempotent)

``	ext
seekgoal ws context repositories remove <repositoryId...> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context repositories set

Replace the repository selection; omit repositories to unbind all

``	ext
seekgoal ws context repositories set [repositoryId...] [flags]
```

``	ext
      --dry-run          show the request without sending it
      --primary string   Repository ID used as the default entry
      --ws string        Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws context show

Show the saved Workspace context

``	ext
seekgoal ws context show [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws create

Create a Workspace as the logged-in Human

``	ext
seekgoal ws create [flags]
```

``	ext
      --description string   Workspace description
      --dry-run              show the request without sending it
      --name string          Workspace name
      --sandbox              enable the Codex sandbox by default for new Actions
      --tenant string        company ID (defaults to the logged-in account's company)
```

## seekgoal ws get

Show one Workspace's basic information

``	ext
seekgoal ws get <workspaceId> [flags]
```

``	ext
      --tenant string   company ID (defaults to the logged-in account's company)
```

## seekgoal ws list

List workspaces

``	ext
seekgoal ws list [flags]
```

``	ext
      --tenant string   tenant ID
```

## seekgoal ws map

Workspace mind maps for grooming requirements

``	ext
seekgoal ws map
```

Mind maps belong to a Workspace and are maintained over time.

Write one as a Markdown outline: headings and nested bullets become nodes, and
a plain paragraph under a node becomes its note. The first line is the map
title unless --title says otherwise. The App renders the result; agents read,
revise and re-upload the outline with "seekgoal ws map show".

A business flowchart keeps that tree as its main path and adds process detail:
append "{code|tag|subtitle|edgeLabel|order=3|虚线}" to a node line, and put a
fenced "flow" block at the top with legend, notes, a footer, and extra arrows
such as "B07 -> B08 : 允许继续" or "B03 ~> B01 : 补料后重查". Bind the original
picture with "ws map image <mapId> --file <image>"; the App shows it beside the
canvas. See docs/mind-map-flowcharts.md for the full syntax.

## seekgoal ws map create

Create a mind map from a Markdown outline

``	ext
seekgoal ws map create --title <title> --file <outline.md|-> [flags]
```

Create a mind map from a Markdown outline.

--title is the map's name and its root node. Pass "-" as --file to read the
outline from stdin.

``	ext
      --dry-run          show the request without sending it
      --file string      Markdown outline file, or - for stdin
      --summary string   one line about what the map covers
      --title string     map title; also the root node
      --ws string        workspace ID
```

## seekgoal ws map image

Bind an original picture to a mind map, shown beside its canvas

``	ext
seekgoal ws map image <mapId> --file <image> [--alt <text>] | --clear [flags]
```

Bind one picture to a map, or remove it with --clear.

The picture is uploaded as a public Workspace attachment (three-stage upload),
then stored on the map, so the App can show it next to the generated flowchart.
Replacing the outline with "ws map update --file" keeps the bound picture.

``	ext
      --alt string    alternative text shown when the image cannot load
      --clear         remove the picture bound to the map
      --dry-run       show the request without sending it
      --file string   image file to upload (png, jpeg, gif, webp, bmp, tiff or svg)
      --ws string     workspace ID
```

## seekgoal ws map list

List a Workspace's mind maps, most recently updated first

``	ext
seekgoal ws map list [flags]
```

``	ext
      --ws string   workspace ID
```

## seekgoal ws map remove

Delete a mind map

``	ext
seekgoal ws map remove <mapId> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   workspace ID
```

## seekgoal ws map show

Print a mind map as a Markdown outline (edit it, then pass it to update)

``	ext
seekgoal ws map show <mapId> [flags]
```

Print a mind map as a completable Markdown outline.

The output round-trips: feed it back to "seekgoal ws map update <mapId> --file -"
after editing. Use --json for the raw API payload.

``	ext
      --ws string   workspace ID
```

## seekgoal ws map update

Replace a mind map's outline, title or summary

``	ext
seekgoal ws map update <mapId> [--file <outline.md|->] [--title <title>] [--summary <summary>] [flags]
```

Replace a mind map's outline, title or summary.

--file replaces the whole tree; without it only the title and summary change.
An explicit --summary "" clears the summary.

``	ext
      --dry-run          show the request without sending it
      --file string      Markdown outline file that replaces the tree, or - for stdin
      --summary string   new one line about the map (empty clears it)
      --title string     new title; also the root node label
      --ws string        workspace ID
```

## seekgoal ws reference

Workspace reference links (designs, products, articles)

``	ext
seekgoal ws reference
```

## seekgoal ws reference add

Add a reference link and cache its site icon

``	ext
seekgoal ws reference add [url] [flags]
```

Add a design, product or article reference to a Workspace.

The link may be the only argument. --title is optional: the Service
falls back to the page title, then to the link host. The Service fetches the
site icon once, so the App shows it without loading third-party assets.

``	ext
      --dry-run          show the request without sending it
      --kind string      DESIGN, PRODUCT, ARTICLE, or OTHER (default "PRODUCT")
      --link string      reference link (a bare host gets https://)
      --pinned           pin to the top of the Overview list
      --summary string   one line about why it matters
      --title string     display title (defaults to the page title, then the host)
      --ws string        workspace ID
```

## seekgoal ws reference list

List a Workspace's references and their cached site icons

``	ext
seekgoal ws reference list [flags]
```

``	ext
      --ws string   workspace ID
```

## seekgoal ws reference refresh

Re-fetch cached site icons (use --all to backfill a Workspace)

``	ext
seekgoal ws reference refresh [referenceId...] [flags]
```

``	ext
      --all         refresh every reference that has a link
      --ws string   workspace ID
```

## seekgoal ws reference remove

Remove a reference from the Workspace

``	ext
seekgoal ws reference remove <referenceId> [flags]
```

``	ext
      --dry-run     show the request without sending it
      --ws string   workspace ID
```

## seekgoal ws reference update

Update a reference; changing the link re-fetches its icon

``	ext
seekgoal ws reference update <referenceId> [flags]
```

``	ext
      --dry-run          show the request without sending it
      --kind string      DESIGN, PRODUCT, ARTICLE, or OTHER
      --link string      new link (empty clears it and its icon)
      --pinned           pin or unpin; pass --pinned=false to unpin
      --summary string   new one-line note (empty clears it)
      --title string     new display title
      --ws string        workspace ID
```

## seekgoal ws rename

Rename a Workspace as the logged-in Human

``	ext
seekgoal ws rename <workspaceId> <name> [flags]
```

``	ext
      --dry-run   show the request without sending it
```

## seekgoal ws summary

Read or update workspace progress

``	ext
seekgoal ws summary
```

``	ext
      --ws string   workspace ID
```

## seekgoal ws summary get

Read the latest project summary

``	ext
seekgoal ws summary get [flags]
```

``	ext
      --history   include previous revisions
```

## seekgoal ws summary update

Publish a project summary from Markdown

``	ext
seekgoal ws summary update [flags]
```

``	ext
      --assistant               mark as recorded by a local assistant
      --dry-run                 preview without publishing
      --expected-revision int   revision previously read, defaults to latest (default -1)
      --file string             UTF-8 Markdown file
      --request-id string       unique request ID, reuse on retry
```

## seekgoal ws update

Update a Workspace as the logged-in Human

``	ext
seekgoal ws update <workspaceId> [flags]
```

``	ext
      --default-repository string   default Repository ID
      --description string          new description (empty clears it)
      --dry-run                     show the request without sending it
      --name string                 new Workspace name
      --sandbox                     enable the Codex sandbox by default; pass --sandbox=false to disable it
```

## seekgoal ws versions

Manage Workspace Versions as the logged-in Human

``	ext
seekgoal ws versions
```

## seekgoal ws versions create

Create a Workspace Version

``	ext
seekgoal ws versions create [flags]
```

``	ext
      --description string    Version description
      --dry-run               show the request without sending it
      --name string           Version name
      --planned-date string   planned release date (YYYY-MM-DD)
      --release-goal string   release goal (Markdown)
      --ws string             Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws versions delete

Delete an empty Workspace Version

``	ext
seekgoal ws versions delete <versionId> [flags]
```

``	ext
      --dry-run                      show the delete request without sending it
      --expected-updated-at string   Version updatedAt value to guard the delete (read automatically by default)
      --yes                          confirm deleting this Version
```

## seekgoal ws versions get

Show a Version

``	ext
seekgoal ws versions get <versionId>
```

## seekgoal ws versions list

List Versions in a Workspace

``	ext
seekgoal ws versions list [flags]
```

``	ext
      --ws string   Workspace ID (defaults to the logged-in account's Workspace)
```

## seekgoal ws versions release

Mark a Version as released

``	ext
seekgoal ws versions release <versionId> [flags]
```

Mark a Version as released even when some linked Tasks are still open. Task status is never changed.

``	ext
      --dry-run                      show the request without sending it
      --expected-updated-at string   Version updatedAt value to guard the release (read automatically by default)
```

## seekgoal ws versions unrelease

Clear a Version's released state

``	ext
seekgoal ws versions unrelease <versionId> [flags]
```

Clear the manual release marker and restore the status inferred from linked Task progress. Task status is never changed.

``	ext
      --dry-run                      show the request without sending it
      --expected-updated-at string   Version updatedAt value to guard the change (read automatically by default)
      --yes                          confirm clearing the released state
```

## seekgoal ws versions update

Update Version fields with a concurrency check

``	ext
seekgoal ws versions update <versionId> [flags]
```

``	ext
      --description string           new description; pass an empty value to clear it
      --dry-run                      show the request without sending it
      --expected-updated-at string   Version updatedAt value to guard the update (read automatically by default)
      --name string                  new Version name
      --planned-date string          new date (YYYY-MM-DD); pass an empty value to clear it
      --release-goal string          new release goal; pass an empty value to clear it
```
