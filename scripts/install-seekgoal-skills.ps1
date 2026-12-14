#Requires -Version 7.0
[CmdletBinding()]
param([string]$Source = 'git@git.s9t.fun:sought/seekgoal.git')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$dirty = & git -C $root status --porcelain --untracked-files=all -- seekgoal-skills.json 'skills/seekgoal-*'
if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Commit or restore SeekGoal skill changes before installing.' }
$stage = Join-Path ([IO.Path]::GetTempPath()) ('seekgoal-distribution-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
$checkout = Join-Path $stage 'source'
$install = Join-Path $stage 'install'
New-Item -ItemType Directory -Path $install | Out-Null
& git -c core.longpaths=true clone --quiet --no-checkout --depth 1 $Source $checkout
if ($LASTEXITCODE -ne 0) { throw 'Cannot clone the SeekGoal source. Nothing was published.' }
& git -C $checkout sparse-checkout init --cone
if ($LASTEXITCODE -ne 0) { throw 'Cannot initialize sparse checkout.' }
& git -C $checkout sparse-checkout set .agents
if ($LASTEXITCODE -ne 0) { throw 'Cannot select source skills.' }
& git -C $checkout -c core.longpaths=true checkout --quiet
if ($LASTEXITCODE -ne 0) { throw 'Cannot check out source skills.' }
$revision = (& git -C $checkout rev-parse HEAD).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Cannot identify the source revision.' }
$manifest = Get-Content -LiteralPath (Join-Path $checkout '.agents/seekgoal-cli-skills.json') -Raw | ConvertFrom-Json
$names = @($manifest.skills)
if (!$names.Count -or @($names | Select-Object -Unique).Count -ne $names.Count) { throw 'Invalid source skill manifest.' }
foreach ($name in $names) { if ($name -cnotmatch '^seekgoal-[a-z0-9]+(-[a-z0-9]+)*$') { throw 'Invalid source skill name.' } }
Push-Location $install
try {
 & npx --yes skills add $checkout --skill 'seekgoal-*' --agent codex --copy --yes
 if ($LASTEXITCODE -ne 0) { throw 'skills.sh installation failed.' }
} finally { Pop-Location }
$installed = Join-Path $install '.agents/skills'
$found = @(Get-ChildItem -LiteralPath $installed -Directory | Select-Object -ExpandProperty Name)
if (Compare-Object ($names | Sort-Object) ($found | Sort-Object)) { throw 'Installed skill names differ from the source manifest.' }
foreach ($name in $names) {
 $sourceDir = Join-Path $installed $name
 $destDir = Join-Path (Join-Path $root 'skills') $name
 if (!(Test-Path -LiteralPath (Join-Path $sourceDir 'SKILL.md'))) { throw "Missing $name" }
 if (Test-Path -LiteralPath $destDir) {
  $sourceFiles = @(Get-ChildItem -LiteralPath $sourceDir -Recurse -File | ForEach-Object { [IO.Path]::GetRelativePath($sourceDir,$_.FullName) })
  $extra = @(Get-ChildItem -LiteralPath $destDir -Recurse -File | ForEach-Object { [IO.Path]::GetRelativePath($destDir,$_.FullName) } | Where-Object { $_ -notin $sourceFiles })
  if ($extra.Count) { throw "Existing $name contains files absent from the source. Resolve before syncing: $($extra -join ', ')" }
 }
}
foreach ($name in $names) {
 $sourceDir = Join-Path $installed $name
 $destDir = Join-Path (Join-Path $root 'skills') $name
 New-Item -ItemType Directory -Path $destDir -Force | Out-Null
 Copy-Item -Path (Join-Path $sourceDir '*') -Destination $destDir -Recurse -Force
}
$record = [ordered]@{sourceRepository=$Source;sourceRef='default branch';sourceRevision=$revision;skills=$names}
[IO.File]::WriteAllText((Join-Path $root 'seekgoal-skills.json'),($record | ConvertTo-Json -Depth 6)+"`n",[Text.UTF8Encoding]::new($false))
Write-Output "Installed $($names.Count) SeekGoal skills from $revision. Temporary files: $stage"
