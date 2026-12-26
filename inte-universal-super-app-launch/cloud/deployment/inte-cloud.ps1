<# INTE UNIVERSAL CLOUD — PowerShell 7 completion manager (SANDBOX / blueprint only)
   Actions: Check | Build | Test | Sandbox | Status
   Guards: TRANSACTIONS_ENABLED=false, MINTING_ENABLED=false, PRODUCTION_DEPLOYMENT_LOCKED=true.
   This script creates NO Azure/AWS/ICP resource, connects NO wallet, moves NO money.
   Real cloud launch is the owner's hand in the owner's Azure/AWS/ICP accounts.
   Azure is Microsoft's; AWS is Amazon's; ICP/Plug are theirs. #>
[CmdletBinding()]
param(
  [ValidateSet('Check','Build','Test','Sandbox','Status')]
  [string]$Action = 'Status'
)
$ErrorActionPreference = 'Stop'
$Root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$Guards = [ordered]@{
  ENVIRONMENT = 'SANDBOX'
  TRANSACTIONS_ENABLED = 'false'
  MINTING_ENABLED = 'false'
  PRODUCTION_DEPLOYMENT_LOCKED = 'true'
}
function Assert-Guards {
  $envFile = Join-Path $Root '.env.example'
  if (-not (Test-Path $envFile)) { throw 'Missing .env.example' }
  $text = Get-Content $envFile -Raw
  foreach ($k in $Guards.Keys) {
    if ($text -notmatch "(?m)^$k=$($Guards[$k])\s*$") { throw "Guard failed: $k must be $($Guards[$k])" }
  }
  Write-Host 'Guards OK: SANDBOX, transactions OFF, minting OFF, production LOCKED.'
}
function Show-Status {
  Write-Host 'INTE UNIVERSAL CLOUD — SANDBOX / blueprint only'
  Write-Host 'Azure pipeline: design only (no deployment verified). AWS pipeline: design only.'
  Write-Host 'ICP/Motoko pipeline: design only (no canister deployed). Plug Wallet: adapter only (not connected).'
  Write-Host 'Balances —. Real launch: owner hand / owner accounts.'
}
switch ($Action) {
  'Check'   { Assert-Guards; @('apps/web','apps/mobile','apps/admin','cloud/infrastructure','cloud/deployment','cloud/monitoring','cloud/security','services/identity','services/wallet','services/exchange','services/social','services/music','services/video','services/ai-skills','services/payments','services/storage','services/notifications','packages/shared','packages/ui','packages/config','scripts','tests','docs') | ForEach-Object { if (-not (Test-Path (Join-Path $Root $_))) { throw "Missing folder: $_" } }; Write-Host 'Structure OK.' }
  'Build'   { Assert-Guards; Write-Host 'Sandbox build: static index.html + manifest.json (no cloud build, no deploy).' }
  'Test'    { Assert-Guards; if (-not (Test-Path (Join-Path $Root 'index.html'))) { throw 'Missing index.html' }; Write-Host 'Sandbox tests OK (structure + guards).' }
  'Sandbox' { Assert-Guards; Write-Host "Open locally: $(Join-Path $Root 'index.html')" }
  'Status'  { Assert-Guards; Show-Status }
}
