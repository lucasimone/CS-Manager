# Close CS-Manager, PM review and team attendance before running this script.
[CmdletBinding(SupportsShouldProcess)]
param([Parameter(Mandatory)][string]$AnnualFolder)

$ErrorActionPreference = 'Stop'
$root = Get-Item -LiteralPath $AnnualFolder
if (-not $root.PSIsContainer -or $root.Name -eq 'CS-Manager-config') {
    throw 'Select the annual timesheet folder.'
}
$config = Join-Path $root.FullName 'CS-Manager-config'
$files = @('CS-Manager-controls.json', 'CS-Manager-team.json')
$folders = @('PM-Review', 'CS-Team-attendance')
$entries = @(Get-ChildItem -LiteralPath $root.FullName | Where-Object {
    if ($_.PSIsContainer) { $folders -contains $_.Name }
    else { $files -contains $_.Name -or $_.Name -match '^Working_hours_[0-9]{4}\.xlsx$' }
})

# Check every destination before moving the first entry.
foreach ($entry in $entries) {
    $target = Join-Path $config $entry.Name
    if (Test-Path -LiteralPath $target) { throw "Destination already exists: $target" }
}
if ($entries.Count -eq 0) { Write-Output 'No root-level control files to move.'; return }
if ($PSCmdlet.ShouldProcess($config, "Move $($entries.Count) entries into the configuration folder")) {
    [void][System.IO.Directory]::CreateDirectory($config)
    foreach ($entry in $entries) {
        $target = Join-Path $config $entry.Name
        if ($entry.PSIsContainer) { [System.IO.Directory]::Move($entry.FullName, $target) }
        else { [System.IO.File]::Move($entry.FullName, $target) }
        Write-Output $target
    }
}
