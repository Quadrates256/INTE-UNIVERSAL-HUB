<#
.SYNOPSIS
    AIFMA independent-ledger local sandbox generator (blueprint package, 2026-12-27).

.DESCRIPTION
    Config-only by default: prints the 11-ledger blueprint plan and writes nothing,
    deploys nothing, and calls no network.

    -ExecuteLocal is guarded:
      * Refuses any non-local network (only 'local' / '127.0.0.1' / 'localhost' pass).
      * Requires -VerifiedReleaseTag (a non-empty, owner-verified ICRC ledger
        release tag supplied by the operator; this script does not fetch or
        verify releases itself and never guesses a tag).
      * Prints the full plan before any step.
      * Even then, this package version stops after printing the plan and
        instructs the operator to run the local-replica steps by hand
        (prepare-to-final-tap). It performs no deployment.

    Controls encoded for every ledger: independent ICRC-1 blueprint,
    sandbox-only ICP local replica, zero initial supply, minting disabled
    (anonymous minting account), ICRC-2 approvals disabled, wallet
    transactions disabled, mainnet/production locked, canister ID unset,
    max supply not numerically defined, cap not enforced.

    Owner: Jermaine Octavious Blackmon. Office: Master Musesa.
    Credit: Octavious Blackmon
    OBSOFTWARE@COPYRIGHT.ITC - Powered by OBSOFTWARE - AIFMA (c) All Rights Reserved.
#>
[CmdletBinding()]
param(
    [switch]$ExecuteLocal,
    [string]$Network = 'local',
    [string]$VerifiedReleaseTag = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Assets = @('RAHE','HELI','AIFMA','EMAN','JERM','ICPL','BLAC','MARK','HAUM','MECC','INTE')
$LocalNetworks = @('local','127.0.0.1','localhost')

function Write-Plan {
    Write-Host 'AIFMA independent ledgers - INTE Wallet local sandbox blueprint (2026-12-27)'
    Write-Host 'Mode: sandbox-only, ICP local replica. Mainnet/production: LOCKED.'
    Write-Host 'Live canisters/tokens/transactions under this blueprint: none.'
    Write-Host ''
    foreach ($symbol in $Assets) {
        Write-Host ("  {0,-6} independent ICRC-1 blueprint | canister_id: null (unset) | initial_supply: 0 | minting: disabled (anonymous) | ICRC-2: disabled | wallet transactions: disabled | max supply: not defined | cap enforced: false" -f $symbol)
    }
    Write-Host ''
    Write-Host 'Note: standard ICRC-1 exposes a transfer interface; INTE Wallet blocks wallet transactions.'
}

if (-not $ExecuteLocal) {
    Write-Plan
    Write-Host 'Config-only run complete. Nothing written, nothing deployed, no network called.'
    Write-Host 'To review the guarded local path, re-run with -ExecuteLocal -Network local -VerifiedReleaseTag <owner-verified-tag>.'
    return
}

# --- Guarded local path ---
if ($LocalNetworks -notcontains $Network.ToLowerInvariant()) {
    throw "Refused: network '$Network' is not local. Mainnet/production are locked under this blueprint."
}
if ([string]::IsNullOrWhiteSpace($VerifiedReleaseTag)) {
    throw 'Refused: -VerifiedReleaseTag is required for -ExecuteLocal. Supply an owner-verified ICRC ledger release tag; this script never guesses or fetches one.'
}

Write-Plan
Write-Host ("Guarded local plan: network={0}; verified release tag (operator-supplied)={1}" -f $Network, $VerifiedReleaseTag)
Write-Host 'Plan steps (operator runs by hand, prepare-to-final-tap):'
Write-Host '  1. Start the ICP local replica.'
Write-Host '  2. For each of the 11 symbols, install the verified-release ICRC-1 ledger'
Write-Host '     with zero initial supply and the anonymous principal as minting account.'
Write-Host '  3. Leave ICRC-2 approvals disabled; keep INTE Wallet transactions disabled.'
Write-Host '  4. Record resulting local canister IDs in a local copy of ledger-map.json only.'
Write-Host 'Stopping here by design: this script performs no deployment.'
