#Requires -Version 7.0

[CmdletBinding(DefaultParameterSetName = 'Update')]
param(
    [Parameter(Mandatory, ParameterSetName = 'List')]
    [switch]$List,

    [Parameter(ParameterSetName = 'Update')]
    [string[]]$Path,

    [Parameter(ParameterSetName = 'Update')]
    [switch]$Replace
)

$ErrorActionPreference = 'Stop'
$configPath = Join-Path $HOME '.config/hmck/reference-sources/paths.json'
$registered = @()

if (Test-Path -LiteralPath $configPath) {
    $registered = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($configPath)) -NoEnumerate
    if ($registered -isnot [array]) {
        throw "配置应为路径数组：$configPath"
    }
    foreach ($entry in $registered) {
        if ($entry -isnot [string] -or -not [IO.Path]::IsPathFullyQualified($entry)) {
            throw "配置中含有无效的绝对路径：$configPath"
        }
    }
}

if ($List) {
    ConvertTo-Json -InputObject $registered
    return
}

function Resolve-ReferenceDirectory([string]$InputPath) {
    $candidate = $InputPath.Trim()
    if ($candidate -match '^(["''])(.*)\1$') { $candidate = $Matches[2] }
    if (-not [IO.Path]::IsPathFullyQualified($candidate)) {
        throw "请输入目录的绝对路径：$InputPath"
    }
    if (-not [IO.Directory]::Exists($candidate)) {
        throw "当前无法访问该目录：$candidate"
    }
    [IO.Path]::TrimEndingDirectorySeparator([IO.Path]::GetFullPath($candidate))
}

$newPaths = [Collections.Generic.List[string]]::new()

if ($PSBoundParameters.ContainsKey('Path')) {
    foreach ($entry in $Path) {
        $newPaths.Add((Resolve-ReferenceDirectory $entry))
    }
} else {
    Write-Host '已登记的目录'
    if ($registered.Count -eq 0) { Write-Host '  （暂无）' }
    foreach ($entry in $registered) { Write-Host "  $entry" }
    if ($Replace) { Write-Host '请输入替换后的完整路径列表。' }
    Write-Host '每行输入一个目录，按回车提交空行即可结束。'
    while ($true) {
        $entry = Read-Host '参考目录绝对路径'
        if ([string]::IsNullOrWhiteSpace($entry)) { break }
        try {
            $newPaths.Add((Resolve-ReferenceDirectory $entry))
        } catch {
            Write-Warning $_.Exception.Message
        }
    }
}

if ($newPaths.Count -eq 0 -and -not ($Replace -and $PSBoundParameters.ContainsKey('Path'))) {
    Write-Host '未输入路径，本次登记已取消。'
    return
}

$comparer = [StringComparer]::Ordinal
if ($IsWindows) { $comparer = [StringComparer]::OrdinalIgnoreCase }
$seen = [Collections.Generic.HashSet[string]]::new($comparer)
if ($Replace) { $registered = @() }
$paths = @(foreach ($entry in ($registered + $newPaths.ToArray())) {
    if ($seen.Add($entry)) { $entry }
})

$null = [IO.Directory]::CreateDirectory((Split-Path -Parent $configPath))
$tempPath = "$configPath.$([guid]::NewGuid().ToString('N')).tmp"
try {
    [IO.File]::WriteAllText($tempPath, (ConvertTo-Json -InputObject $paths) + "`n")
    [IO.File]::Move($tempPath, $configPath, $true)
} finally {
    [IO.File]::Delete($tempPath)
}

Write-Host "已保存参考目录至 $configPath"
foreach ($entry in $paths) { Write-Host "  $entry" }
