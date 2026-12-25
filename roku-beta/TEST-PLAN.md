# Roku beta test plan

## Test setup

- Roku device or Roku SDK simulator on a trusted network.
- Developer Application Installer enabled for a personally controlled test device.
- Current `CLOUD-MANIFEST.json` available over HTTPS.
- Phone camera available to scan the Hub QR code.

## Acceptance cases

| ID | Test | Expected result |
|---|---|---|
| ROKU-01 | Sideload the package and launch with a Roku remote | 720p SceneGraph screen renders without a browser or keyboard requirement. |
| ROKU-02 | Load manifest with `fleet.mode=active` | Screen displays `FLEET ACTIVE`; source is identified as the Cloud-of-Record. |
| ROKU-03 | Load manifest with `fleet.mode=paused` | Screen displays `FLEET PAUSED`; no financial or fabricated operational status appears. |
| ROKU-04 | Return an invalid manifest or make the endpoint unavailable | Screen displays `CONTROL PLANE UNAVAILABLE`; it does not show stale status as current. |
| ROKU-05 | Select Overview, Platforms, and Services with remote | Each selection changes the information panel and remains within the channel. |
| ROKU-06 | Select Refresh status | Channel re-fetches the canonical manifest and updates its displayed mode. |
| ROKU-07 | Launch with `contentId=overview`, `home`, `platforms`, `services`, and `status` | Each supported ID selects the corresponding screen; an unknown ID safely stays on Overview. |
| ROKU-08 | Scan the on-screen QR code | Phone opens the public Hub GitHub repository; QR contains no private configuration. |
| ROKU-09 | Inspect all channel screens for account/financial functions | No login, balance, transfer, purchase, wallet, or banking controls are present. |
| ROKU-10 | Use back and directional keys repeatedly | Focus stays visible, no input traps, and app remains responsive. |

## Automation status

Repository checks validate the SceneGraph XML, package paths, manifest contract, and internal deep-link IDs. Roku SDK compilation, device rendering, real remote navigation, deep-link launch behavior, and camera QR scanning require a Roku simulator or physical Roku device and are manual beta gates. Do not report those device checks as passed without running them.
