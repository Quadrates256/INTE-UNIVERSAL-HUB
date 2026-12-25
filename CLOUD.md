# INTE UNIVERSAL CLOUD — Linked of Record

This repository is under the **INTE UNIVERSAL CLOUD OF RECORD** control plane.

**Central Cloud:** https://github.com/Quadrates256/INTE-UNIVERSAL-CLOUD-OF-RECORD

**Owner:** Octavious Blackmon · Independent Owner  
**Powered by:** OBSOFTWARE™ · OBSOFTWARE@COPYRIGHT.ITC  
**Full Launch Date:** 2026-12-25

## Role of this Repo
Primary Hub payload · large `inte-universe-hub.html` · registers of record · Console · App modes.

All financial / token language remains designation and prototype only.

## Orchestration

`INTE-UNIVERSAL-CLOUD-OF-RECORD/CLOUD-MANIFEST.json` is the only fleet configuration authority. The Cloudflare Worker in `worker/` reads that public manifest for status and pause state; it contains no credentialed service endpoints and exposes no balance or transaction API.

The GitHub Actions workflow publishes the static Hub through GitHub Pages and deploys the Worker only when `CLOUDFLARE_WORKER_CONFIGURED=true` is set and `CLOUDFLARE_API_TOKEN` plus `CLOUDFLARE_ACCOUNT_ID` are configured. Enable GitHub Pages with the GitHub Actions source before merging the deployment workflow. The 39 MB Hub HTML is served from GitHub Pages as a static origin; it is not bundled into the Worker or Cloudflare Pages asset upload. Wrangler is pinned to `4.177.0` for repeatable CI.

The Worker `/api/health` reports Worker and static-origin reachability. `/api/status` reads platform and prototype status from the canonical manifest. Device telemetry, radio/TV stream checks, and wallet-node status remain unconfigured until explicit endpoints and allowlists are reviewed. The owner-only pause workflow also causes the Pages deployment to publish a maintenance page; GitHub Pages' origin URL remains directly addressable, so a complete takedown of that origin still requires owner action in GitHub repository settings.

## Web and mobile beta

The installable Cloud PWA is in [`cloud-app/`](cloud-app/) with AIFMA and INTE UNIVERSAL HUB workspaces plus an informational, designation-only INTE MECCA BANK concept. [`platforms/README.md`](platforms/README.md) records per-platform release gates. The PWA reads status directly from the canonical manifest and caches only its static app shell. Employee W-2/I-9 packets and the large AIFMA source HTML are not bundled. The [`wallet-rails/`](wallet-rails/) document is a non-live approval blueprint only; no wallet, banking, or trading connectors exist. The Pages entrypoint links to both the Hub and the PWA. Native store packages, social API integrations, and non-Roku console packages are not claimed; see the readiness matrix before distribution.

## Roku beta

The native SceneGraph/BrightScript developer package and device acceptance plan are in [`roku-beta/`](roku-beta/). It reads only the public Cloud-of-Record manifest and includes internal Roku content-ID routes plus a QR to the Hub repository. Roku cannot use channel deep links to open arbitrary websites. The package is not Roku device-tested, certified, or published; it must be sideloaded to a personally controlled test device.
