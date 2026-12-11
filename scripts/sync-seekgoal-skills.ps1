#Requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$GitLabHost,
    [string]$Project = 'sought/seekgoal',
    [string]$Ref
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$root = [IO.Path]::GetFullPath((Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path)
$skillsRoot = Join-Path $root 'skills'
$recordPath = Join-Path $root 'seekgoal-skills.json'
$record = Get-Content -LiteralPath $recordPath -Raw | ConvertFrom-Json
$names = @($record.skills)
$skillPaths = @($names | ForEach-Object { "skills/$_" })
if (!$names.Count -or @($names | Select-Object -Unique).Count -ne $names.Count) { throw 'Invalid skill allowlist.' }
foreach ($name in $names) {
    if ($name -cnotmatch '^seekgoal-[a-z0-9]+(-[a-z0-9]+)*$') { throw "Invalid skill name: $name" }
}
if (!(Get-Command glab -ErrorAction SilentlyContinue)) { throw 'Install glab and sign in to the company GitLab first.' }
if ($GitLabHost -notmatch '^[a-zA-Z0-9.-]+(:[0-9]+)?$') { throw 'GitLabHost must be a hostname, optionally with a port; no URL or credentials.' }
$dirty = & git -C $root status --porcelain --untracked-files=all -- seekgoal-skills.json @skillPaths
if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect the destination Git checkout.' }
if ($dirty) { throw 'Commit or restore local SeekGoal skill changes before syncing; other skills are not checked or changed.' }

function Get-ChildPath([string]$Parent, [string]$Relative) {
    if ($Relative -match '(^|/)[.][.]?(/|$)|[\\:\x00-\x1f]' -or [IO.Path]::IsPathRooted($Relative)) {
        throw "Unsafe repository path: $Relative"
    }
    $path = [IO.Path]::GetFullPath((Join-Path $Parent $Relative))
    if (!$path.StartsWith($Parent + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Path escapes the intended directory: $Relative"
    }
    return $path
}

function Assert-NoLinks([string]$Path) {
    if (Test-Path -LiteralPath $Path) {
        $items = @(Get-Item -LiteralPath $Path -Force) + @(Get-ChildItem -LiteralPath $Path -Force -Recurse)
        if ($items | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) {
            throw "Review symlinks before syncing: $Path"
        }
    }
}

function Invoke-GitLab([string]$Endpoint, [switch]$Paginate) {
    $arguments = @('api', $Endpoint, '--hostname', $GitLabHost, '--method', 'GET')
    if ($Paginate) { $arguments += @('--paginate', '--output', 'ndjson') }
    # glab owns authentication. Suppress diagnostic bodies that may contain private data.
    $response = & glab @arguments 2>$null
    if ($LASTEXITCODE -ne 0) { throw "GitLab read failed: $Endpoint. Check glab authentication, connectivity and the source ref; published files were not changed." }
    return ($response -join "`n")
}

function Get-GitLabFile([string]$Path, [string]$Revision) {
    $encoded = [Uri]::EscapeDataString($Path)
    $file = Invoke-GitLab "$projectApi/repository/files/${encoded}?ref=$Revision" | ConvertFrom-Json
    if ($file.encoding -ne 'base64' -or $file.file_path -cne $Path) { throw "Unexpected GitLab file response: $Path" }
    $bytes = [Convert]::FromBase64String($file.content)
    $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)).ToLowerInvariant()
    if ($hash -cne $file.content_sha256) { throw "GitLab file checksum mismatch: $Path" }
    return ,$bytes
}

function Get-SkillHash([string]$Directory) {
    if (!(Test-Path -LiteralPath $Directory)) { return '' }
    $paths = [string[]]@(Get-ChildItem -LiteralPath $Directory -Recurse -File -Force | ForEach-Object {
        [IO.Path]::GetRelativePath($Directory, $_.FullName).Replace('\', '/')
    })
    [Array]::Sort($paths, [StringComparer]::Ordinal)
    $lines = foreach ($path in $paths) {
        $hash = (Get-FileHash -LiteralPath (Get-ChildPath $Directory $path) -Algorithm SHA256).Hash.ToLowerInvariant()
        "$path`0$hash`n"
    }
    return [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes(($lines -join '')))).ToLowerInvariant()
}

foreach ($name in $names) { Assert-NoLinks (Get-ChildPath $skillsRoot $name) }
Assert-NoLinks $recordPath
$projectApi = 'projects/' + [Uri]::EscapeDataString($Project)
if (!$Ref) { $Ref = (Invoke-GitLab $projectApi | ConvertFrom-Json).default_branch }
if (!$Ref) { throw 'The source project has no default branch.' }
$commit = Invoke-GitLab "$projectApi/repository/commits/$([Uri]::EscapeDataString($Ref))" | ConvertFrom-Json
$revision = $commit.id
if ($revision -notmatch '^([a-f0-9]{40}|[a-f0-9]{64})$') { throw 'Invalid source commit SHA.' }
if ($revision -ceq $record.sourceRevision -and $record.skillHashes) {
    $matches = @($names | Where-Object {
        $property = $record.skillHashes.PSObject.Properties[$_]
        !$property -or $property.Value -cne (Get-SkillHash (Get-ChildPath $skillsRoot $_))
    }).Count -eq 0
    if ($matches) { Write-Output "Source SHA and all SeekGoal content hashes are unchanged ($revision)."; return }
}
$manifest = [Text.Encoding]::UTF8.GetString((Get-GitLabFile '.agents/seekgoal-cli-skills.json' $revision)) | ConvertFrom-Json
foreach ($name in $names) {
    if ($name -cnotin $manifest.skills) { throw "Source ref is missing approved skill $name. Merge the source suite or choose its published branch; nothing was changed." }
}

$stage = Get-ChildPath $root ('.seekgoal-sync-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
$keepStage = $false
try {
    $hashes = [ordered]@{}
    $changed = @()
    foreach ($name in $names) {
        Write-Host "Reading $name at $revision"
        $sourcePrefix = ".agents/skills/$name/"
        $directory = Get-ChildPath $stage "new/$name"
        New-Item -ItemType Directory -Path $directory -Force | Out-Null
        $treePath = [Uri]::EscapeDataString($sourcePrefix.TrimEnd('/'))
        $entries = Invoke-GitLab "$projectApi/repository/tree?path=$treePath&ref=$revision&recursive=true&per_page=100" -Paginate
        $seen = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
        foreach ($line in ($entries -split "`n" | Where-Object { $_.Trim() })) {
            $entry = $line | ConvertFrom-Json
            if (!$entry.path.StartsWith($sourcePrefix, [StringComparison]::Ordinal)) { throw 'GitLab tree entry escapes the selected skill.' }
            if ($entry.type -eq 'tree') { continue }
            if ($entry.type -ne 'blob' -or $entry.mode -notin @('100644', '100755')) { throw "Unsupported Git object: $($entry.path)" }
            $relative = $entry.path.Substring($sourcePrefix.Length)
            if ($relative -match '(^|/)[.]git(/|$)') { throw 'A skill cannot contain Git metadata.' }
            if (!$seen.Add($relative)) { throw "Duplicate or case-colliding source path: $relative" }
            $output = Get-ChildPath $directory $relative
            if (Test-Path -LiteralPath $output) { throw "Duplicate or case-colliding source path: $relative" }
            $bytes = Get-GitLabFile $entry.path $revision
            New-Item -ItemType Directory -Path (Split-Path -Parent $output) -Force | Out-Null
            [IO.File]::WriteAllBytes($output, $bytes)
        }
        $skillFile = Get-ChildPath $directory 'SKILL.md'
        $text = Get-Content -LiteralPath $skillFile -Raw
        if ($text -notmatch "(?ms)\A---\r?\n.*?^name: $([Regex]::Escape($name))\r?$.*?^---\r?$" ) { throw "Invalid skill frontmatter: $name" }
        $hashes[$name] = Get-SkillHash $directory
        if ($hashes[$name] -cne (Get-SkillHash (Get-ChildPath $skillsRoot $name))) { $changed += $name }
    }
    if (!$changed.Count -and $record.skillHashes -and $record.sourceRef) {
        Write-Output "No SeekGoal skill changes at $revision; files and version record were left unchanged."
        return
    }
    $updated = [ordered]@{ sourceRepository = 'seekgoal'; sourceRef = $Ref; sourceRevision = $revision; skills = $names; skillHashes = $hashes }
    $newRecord = Get-ChildPath $stage 'new/seekgoal-skills.json'
    $json = ($updated | ConvertTo-Json -Depth 5).Replace("`r`n", "`n") + "`n"
    [IO.File]::WriteAllText($newRecord, $json, [Text.UTF8Encoding]::new($false))
    # Recheck just before replacing; only the approved directories and version record are owned here.
    $dirty = & git -C $root status --porcelain --untracked-files=all -- seekgoal-skills.json @skillPaths
    if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'SeekGoal files changed during download; nothing was replaced.' }
    $operations = @()
    try {
        foreach ($relative in (@($changed) + @('seekgoal-skills.json'))) {
            $target = if ($relative -eq 'seekgoal-skills.json') { $recordPath } else { Get-ChildPath $skillsRoot $relative }
            Assert-NoLinks $target
            $backup = Get-ChildPath $stage "backup/$relative"
            New-Item -ItemType Directory -Path (Split-Path -Parent $backup) -Force | Out-Null
            $operation = @{ target = $target; backup = $backup; installed = $false }
            $operations += $operation
            if (Test-Path -LiteralPath $target) { Move-Item -LiteralPath $target -Destination $backup }
            Move-Item -LiteralPath (Get-ChildPath $stage "new/$relative") -Destination $target
            $operation.installed = $true
        }
    } catch {
        try {
            foreach ($operation in $operations) {
                if ($operation.installed) { Remove-Item -LiteralPath $operation.target -Recurse -Force }
                if (Test-Path -LiteralPath $operation.backup) { Move-Item -LiteralPath $operation.backup -Destination $operation.target }
            }
        } catch {
            $keepStage = $true
            throw "Rollback could not finish. Backups are retained at $stage; restore them before syncing again."
        }
        throw
    }
    Write-Output "Synced $($changed.Count) changed SeekGoal skills and recorded $Ref ($revision). Review git diff, then commit and push to publish."
} finally {
    # stage is a verified child of this checkout and contains only files created by this invocation.
    if (!$keepStage) { Remove-Item -LiteralPath $stage -Recurse -Force }
}
