#Requires -Version 7.0
$ErrorActionPreference = 'Stop'
$testRoot = [IO.Path]::GetFullPath((Join-Path ([IO.Path]::GetTempPath()) ('seekgoal-sync-test-' + [Guid]::NewGuid().ToString('N'))))
New-Item -ItemType Directory -Path (Join-Path $testRoot 'scripts') -Force | Out-Null
$testScript = Join-Path $testRoot 'scripts/sync-seekgoal-skills.ps1'
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'sync-seekgoal-skills.ps1') -Destination $testScript
$utf8 = [Text.UTF8Encoding]::new($false)
$global:seekgoalSyncTestSha = 'a' * 40
$global:seekgoalSyncTestFailPath = ''
$global:seekgoalSyncTestSource = [ordered]@{
    '.agents/seekgoal-cli-skills.json' = '{"skills":["seekgoal-use","seekgoal-task","seekgoal-unapproved"]}'
    '.agents/skills/seekgoal-use/SKILL.md' = "---`nname: seekgoal-use`ndescription: Test entry`n---`nnew entry`n"
    '.agents/skills/seekgoal-use/references/guide.md' = "new reference`n"
    '.agents/skills/seekgoal-task/SKILL.md' = "---`nname: seekgoal-task`ndescription: Test tasks`n---`nnew tasks`n"
}

function Assert-True([bool]$Condition, [string]$Message) { if (!$Condition) { throw $Message } }
function Save-Text([string]$Relative, [string]$Text) {
    $path = Join-Path $testRoot $Relative
    New-Item -ItemType Directory -Path (Split-Path -Parent $path) -Force | Out-Null
    [IO.File]::WriteAllText($path, $Text, $utf8)
}
function Commit-Fixture {
    & git -C $testRoot add .
    & git -C $testRoot -c user.name=SkillTest -c user.email=skill-test@example.invalid commit --quiet -m 'test fixture'
    if ($LASTEXITCODE -ne 0) { throw 'Cannot commit test fixture.' }
}
function Expect-Failure([scriptblock]$Action, [string]$Pattern) {
    $failed = $false
    try { & $Action | Out-Null } catch { $failed = $_.Exception.Message -like $Pattern }
    Assert-True $failed "Expected failure matching: $Pattern"
}
function glab {
    param([Parameter(ValueFromRemainingArguments)][string[]]$Arguments)
    $global:LASTEXITCODE = 0
    $endpoint = $Arguments[1]
    Assert-True ($Arguments -contains '--hostname' -and $Arguments -contains 'test.invalid') 'Requests must select the configured host.'
    if ($endpoint -eq 'projects/test%2Fseekgoal') { return '{"default_branch":"main"}' }
    if ($endpoint -eq 'projects/test%2Fseekgoal/repository/commits/main') { return (@{ id = $global:seekgoalSyncTestSha } | ConvertTo-Json) }
    Assert-True ($endpoint -match "[?&]ref=$($global:seekgoalSyncTestSha)(&|$)") 'Every download must be pinned to the resolved SHA.'
    if ($endpoint -match '/repository/files/([^?]+)[?]') {
        $path = [Uri]::UnescapeDataString($Matches[1])
        if ($path -eq $global:seekgoalSyncTestFailPath) { $global:LASTEXITCODE = 1; return }
        Assert-True ($global:seekgoalSyncTestSource.Contains($path)) "Unexpected file download: $path"
        $bytes = [Text.Encoding]::UTF8.GetBytes($global:seekgoalSyncTestSource[$path])
        return (@{ file_path = $path; encoding = 'base64'; content = [Convert]::ToBase64String($bytes); content_sha256 = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)).ToLowerInvariant() } | ConvertTo-Json)
    }
    if ($endpoint -match '/repository/tree[?]path=([^&]+)') {
        Assert-True ($Arguments -contains '--paginate' -and $Arguments -contains 'ndjson') 'Tree listing must request every page as NDJSON.'
        $prefix = [Uri]::UnescapeDataString($Matches[1]) + '/'
        foreach ($path in $global:seekgoalSyncTestSource.Keys) {
            if ($path.StartsWith($prefix, [StringComparison]::Ordinal)) { @{ path = $path; type = 'blob'; mode = '100644' } | ConvertTo-Json -Compress }
        }
        return
    }
    throw "Unexpected GitLab endpoint: $endpoint"
}

try {
    Save-Text 'seekgoal-skills.json' '{"sourceRepository":"seekgoal","sourceRevision":"old","skills":["seekgoal-use","seekgoal-task"]}'
    Save-Text 'skills/seekgoal-use/SKILL.md' "old entry`n"
    Save-Text 'skills/seekgoal-use/obsolete.md' "old reference`n"
    Save-Text 'skills/seekgoal-task/SKILL.md' "old tasks`n"
    Save-Text 'skills/unrelated-skill/SKILL.md' "keep this`n"
    & git -C $testRoot init --quiet
    Commit-Fixture
    Save-Text 'skills/unrelated-skill/SKILL.md' "uncommitted unrelated work`n"
    & $testScript -GitLabHost test.invalid -Project test/seekgoal | Out-Null
    Assert-True ((Get-Content -LiteralPath (Join-Path $testRoot 'skills/seekgoal-use/SKILL.md') -Raw) -match 'new entry') 'Changed skill was not replaced.'
    Assert-True (!(Test-Path -LiteralPath (Join-Path $testRoot 'skills/seekgoal-use/obsolete.md'))) 'Removed source files must disappear from the owned skill.'
    Assert-True (!(Test-Path -LiteralPath (Join-Path $testRoot 'skills/seekgoal-unapproved'))) 'An unapproved source skill was installed.'
    Assert-True ((Get-Content -LiteralPath (Join-Path $testRoot 'skills/unrelated-skill/SKILL.md') -Raw) -ceq "uncommitted unrelated work`n") 'Other skills were changed.'
    $record = Get-Content -LiteralPath (Join-Path $testRoot 'seekgoal-skills.json') -Raw | ConvertFrom-Json
    Assert-True ($record.sourceRevision -eq $global:seekgoalSyncTestSha -and $record.skillHashes.'seekgoal-use' -match '^[a-f0-9]{64}$') 'Version record lacks a pinned SHA or skill hash.'
    Commit-Fixture
    $before = (Get-FileHash -LiteralPath (Join-Path $testRoot 'seekgoal-skills.json')).Hash
    $global:seekgoalSyncTestSha = 'b' * 40
    & $testScript -GitLabHost test.invalid -Project test/seekgoal | Out-Null
    Assert-True ((Get-FileHash -LiteralPath (Join-Path $testRoot 'seekgoal-skills.json')).Hash -eq $before) 'Unrelated upstream commits changed the version record.'
    $global:seekgoalSyncTestFailPath = '.agents/skills/seekgoal-task/SKILL.md'
    $global:seekgoalSyncTestSource['.agents/skills/seekgoal-use/SKILL.md'] += 'pending change'
    Expect-Failure { & $testScript -GitLabHost test.invalid -Project test/seekgoal } '*GitLab read failed*'
    Assert-True ((Get-FileHash -LiteralPath (Join-Path $testRoot 'seekgoal-skills.json')).Hash -eq $before) 'A partial download changed the version record.'
    Assert-True (!(Get-Content -LiteralPath (Join-Path $testRoot 'skills/seekgoal-use/SKILL.md') -Raw).Contains('pending change')) 'A partial download changed an installed skill.'
    $global:seekgoalSyncTestFailPath = ''
    $global:seekgoalSyncTestSource['.agents/skills/seekgoal-use/../../unrelated-skill/injected.md'] = 'bad path'
    Expect-Failure { & $testScript -GitLabHost test.invalid -Project test/seekgoal } '*Unsafe repository path*'
    Assert-True (!(Test-Path -LiteralPath (Join-Path $testRoot 'skills/unrelated-skill/injected.md'))) 'A repository path escaped the approved skill.'
    $global:seekgoalSyncTestSource.Remove('.agents/skills/seekgoal-use/../../unrelated-skill/injected.md')
    Save-Text 'skills/seekgoal-use/SKILL.md' "local work`n"
    Expect-Failure { & $testScript -GitLabHost test.invalid -Project test/seekgoal } '*local SeekGoal skill changes*'
    Assert-True ((Get-Content -LiteralPath (Join-Path $testRoot 'skills/seekgoal-use/SKILL.md') -Raw) -ceq "local work`n") 'Local work was overwritten.'
    & git -C $testRoot restore -- skills/seekgoal-use/SKILL.md
    $global:seekgoalSyncTestSource['.agents/skills/seekgoal-task/SKILL.md'] += 'pending tasks'
    $global:seekgoalSyncTestFailPromotion = $true
    function Move-Item {
        param([string]$LiteralPath, [string]$Destination)
        if ($global:seekgoalSyncTestFailPromotion -and $LiteralPath.EndsWith([IO.Path]::Combine('new', 'seekgoal-task'))) {
            $global:seekgoalSyncTestFailPromotion = $false
            throw 'Injected promotion failure'
        }
        Microsoft.PowerShell.Management\Move-Item -LiteralPath $LiteralPath -Destination $Destination
    }
    try {
        Expect-Failure { & $testScript -GitLabHost test.invalid -Project test/seekgoal } '*Injected promotion failure*'
    } finally { Remove-Item Function:\Move-Item }
    Assert-True ((Get-FileHash -LiteralPath (Join-Path $testRoot 'seekgoal-skills.json')).Hash -eq $before) 'Failed replacement changed the version record.'
    Assert-True (!(Get-Content -LiteralPath (Join-Path $testRoot 'skills/seekgoal-use/SKILL.md') -Raw).Contains('pending change')) 'Rollback did not restore the first skill.'
    Assert-True (!(Get-Content -LiteralPath (Join-Path $testRoot 'skills/seekgoal-task/SKILL.md') -Raw).Contains('pending tasks')) 'Rollback did not restore the second skill.'
    Assert-True (@(Get-ChildItem -LiteralPath $testRoot -Force -Filter '.seekgoal-sync-*').Count -eq 0) 'Staging directories were not cleaned.'
    Write-Output 'PASS: fixed-SHA downloads, change detection, stale-file removal, allowlist isolation, no-op versions, failed downloads, path validation, dirty-file protection, rollback and cleanup.'
} finally {
    # Only remove this invocation's verified temporary fixture directory.
    $temporaryRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd([IO.Path]::DirectorySeparatorChar)
    if (!$testRoot.StartsWith($temporaryRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase) -or
        [IO.Path]::GetFileName($testRoot) -notlike 'seekgoal-sync-test-*') { throw 'Refusing to remove an unexpected fixture path.' }
    Remove-Item -LiteralPath $testRoot -Recurse -Force
    Remove-Variable seekgoalSyncTestSha,seekgoalSyncTestFailPath,seekgoalSyncTestSource,seekgoalSyncTestFailPromotion -Scope Global -ErrorAction SilentlyContinue
}
