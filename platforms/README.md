# Cross-platform beta readiness

The current beta deliverable is a responsive PWA at [`../cloud-app/`](../cloud-app/) with dedicated AIFMA, INTE UNIVERSAL HUB, and designation-only INTE MECCA BANK spaces, plus the separate Roku developer channel at [`../roku-beta/`](../roku-beta/). The Cloud-of-Record manifest remains the only authority for fleet configuration and live status.

| Target | Beta path | Remaining release gate |
| --- | --- | --- |
| Web / desktop | Installable PWA source | Enable GitHub Pages with GitHub Actions and verify the deployment |
| Android / iOS | Install the PWA in a supported browser | Native store packages are not included; developer accounts, signing, privacy disclosures, device QA, and store review are required |
| Roku TV | SceneGraph/BrightScript developer package | Sideload and physical-device acceptance; Roku certification and publishing are not complete |
| Xbox / Sony / Xumo / Spectrum | No package claimed | Vendor-specific SDK access, partner approval, hardware QA, and distribution approval |
| YouTube / Facebook / Instagram / Meta | No platform API integration claimed | These are content/social destinations, not interchangeable app stores; API access and owner authorization would be separate |

The PWA is usable without backends; its status view requires a live connection to the canonical manifest. Offline mode caches only the application shell. No wallet, financial transaction, device telemetry, stream probe, or social-platform action is implemented.

INTE Wallet, crypto custody/trading, and self-learning decision automation are not connected to INTE MECCA BANK or this beta. The [`wallet-rails/`](../wallet-rails/) blueprint records provider and legal approval gates without enabling any API calls. Any future financial integration requires a separate design/review, licensed rails, legal/compliance approval, security audit, and an owner-authorized release; no private keys, customer records, or model-training data belong in this public static site.

The global release is currently blocked until the owner enables the Pages source in repository settings and the Pages workflow succeeds. Store and partner-channel publication additionally requires their respective accounts, credentials, approvals, and device testing. Never put signing keys or API tokens in the repository or PWA.
