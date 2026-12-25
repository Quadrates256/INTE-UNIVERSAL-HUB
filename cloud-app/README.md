# INTE UNIVERSAL CLOUD · AIFMA Beta

This directory contains a self-contained installable web app with dedicated spaces for AIFMA, INTE UNIVERSAL HUB, and the INTE MECCA BANK designation-only concept. It reads fleet status directly from `INTE-UNIVERSAL-CLOUD-OF-RECORD/CLOUD-MANIFEST.json`; it does not keep a second status/configuration copy. The service worker caches only the app shell. Manifest requests are network-only and display an unavailable state rather than stale status when the control plane cannot be reached.

The AIFMA view is a navigation/status shell, not the full application. The supplied 66 MB HTML asset is deliberately not bundled; review its contents, dependencies, accessibility, and size before considering a separate distribution. Employee W-2/I-9 packets are not part of this public app and should remain in an approved private HR system. The Mecca Bank view is informational only; it provides no banking, payment, credit, or account functionality. The separate [`wallet-rails/`](../wallet-rails/) document is a non-live vendor-approval blueprint, not a connector implementation.

When the canonical manifest is paused, the app hides its workspaces and leaves the maintenance status visible. An offline-installed shell cannot receive a remote pause signal; it has no transaction or service actions, and live status remains unavailable until connectivity returns.

## Local preview

Serve the repository root over HTTP(S), then open `/cloud-app/`. For example:

```sh
python -m http.server 8000
```

PWA installation requires HTTPS (or localhost). The app shell remains cached for offline launch, but cloud status is unavailable offline.

## Release boundary

This is beta source, not a store listing or a claim of global deployment. GitHub Pages must be enabled with GitHub Actions as its source, and the deployment workflow must complete before the public PWA URL is usable. Native store builds, partner console channels, certification, and physical-device QA are separate gates; see [`../platforms/README.md`](../platforms/README.md).
