# Recovery Desk brand

Never edit or add logo or icon files by hand in any app. Change only the master in
`recovery-desk-foundations/brand/`, run `node tools/build-app-icons.mjs`, release a new version,
and let each app copy the released files. `brand/check-brand.mjs` fails the build if anything drifts.

- Master logo: `brand/lockup.svg` (emerald gradient tile, cream swoosh, gold dot).
- Every icon is drawn from it by `tools/build-app-icons.mjs`. The share image is `brand/og-image.png`.
- The share image shows a sample screen with made-up people and says so. Other websites keep a copy of it for weeks, so its
  address carries its own fingerprint too (v1.9.0): `https://.../og-image.png?v=f3f130e0`. `--fix` puts it in.
- Colours and fonts: `brand/contract.json`, generated into `brand/core.css`.

## App icons

There is one logo and one company colour. Product, Website and Hub, which the public sees, all use the emerald tile.
HQ (blue) and Readiness (slate) have a tile colour each, so people who keep several open can tell them apart.
**The logo inside an app matches that app's icon colour.** So the office shows the blue logo and Readiness the grey one.
Anything a customer sees or is sent from any app, like a signing page, quote or invoice, keeps the company's green logo.

- The curve in the logo is one smooth shape (v1.8.0). A page that draws the logo itself must use the same curve.
  `brand/check-brand.mjs` refuses an older one, and `--fix` replaces it.

- Drawn by `tools/build-app-icons.mjs` into `app-icons/<app>/`. Each app copies its own folder only.
- Browsers keep a page's icon for days and don't ask for it again at the same address. So every icon a page or manifest
  names carries its picture's own fingerprint: `/app-icons/hq/favicon.ico?v=8a85a555`. A new picture is always a new address.
  `brand/check-brand.mjs` fails the build if any address is old. `node brand/check-brand.mjs --fix` puts the right ones in.
  It reads an icon line however it is written (v1.7.1), and refuses an icon set from a script, which it can't read.
- Small sizes (16 to 48) are drawn on whole pixels with the same gap, corners and line, so none has a faint edge.
