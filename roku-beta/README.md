# INTE Universal Cloud — Roku beta

This is a native Roku SceneGraph/BrightScript beta channel, not a web browser wrapper. It reads the public `CLOUD-MANIFEST.json` from `INTE-UNIVERSAL-CLOUD-OF-RECORD` and displays read-only fleet/platform placeholders. It does not collect device data, sign in, show balances, or connect to payment, wallet, or banking rails.

Roku deep links select screens inside this channel only:

| `contentId` | Screen |
|---|---|
| `overview` or `home` | Overview |
| `platforms` | Platform status |
| `services` or `status` | Probe/service status |

Roku does not launch arbitrary Hub websites from channel deep links. The channel instead shows a locally generated QR code and the public Hub repository address for a phone or computer. The QR contains only `https://github.com/Quadrates256/INTE-UNIVERSAL-HUB`; it does not encode credentials or user data. If that public repository URL changes, regenerate the PNG with `qrencode -o images/hub-repository-qr.png -s 8 -m 4 '<new-public-hub-url>'` and verify it with a QR scanner.

## Sideload to a Roku device

1. Build the installer ZIP with `python3 scripts/package_channel.py --output /tmp/inte-universal-cloud-roku-beta.zip`.
2. Use a Roku device you own on a trusted local network. Enable Developer Application Installer from the Roku developer settings and note the device IP.
3. Open `http://<roku-ip>` on the same LAN and sign in with the device's developer installer credentials.
4. Upload the generated ZIP through the installer. Keep the developer installer private and do not expose it to the public internet.
5. Start the channel and use the Roku remote. Use the right/left keys to focus channel buttons and OK to select. Use refresh to re-read the central manifest.
6. To test internal deep links, launch the installed channel with `contentId=overview`, `contentId=platforms`, and `contentId=services` through the Roku developer deep-link test flow. Deep links are navigation tests, not website launching.

## Beta scope and limitations

- Primary target: Roku OS / SceneGraph, 720p UI.
- Requires internet access to fetch the canonical manifest. If that request fails, the UI reports `CONTROL PLANE UNAVAILABLE` and does not invent a status.
- The QR/repository destination is a source-code link. It is not evidence that GitHub Pages is enabled or that a Roku app is published in the Roku Channel Store.
- There is no account, analytics, telemetry, remote control plane command, or financial activity.
- This package is a developer sideload beta. It has not been certified or submitted to the Roku Channel Store.

See [`TEST-PLAN.md`](TEST-PLAN.md) for device acceptance coverage.
