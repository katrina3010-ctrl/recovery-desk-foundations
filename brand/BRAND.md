# Recovery Desk brand

Never edit or add logo or icon files by hand in any app. Change only the master in
`recovery-desk-foundations/brand/`, run `node tools/build-icons.mjs`, release a new version,
and let each app copy the released files. `brand/check-brand.mjs` fails the build if anything drifts.

- Master logo: `brand/lockup.svg` (emerald gradient tile, cream swoosh, gold dot).
- Every icon is drawn from it by `tools/build-icons.mjs`. The share image is `brand/og-image.png`.
- Colours and fonts: `brand/contract.json`, generated into `brand/core.css`.

## App icons (v1.7.0)

There is one logo and one company colour. Product, Website and Hub, which the public sees, all use the emerald tile.
HQ (blue) and Readiness (slate) have a tile colour each for the tab, phone and taskbar icon only,
so people who keep several open can tell them apart. The logo inside each app and on every page does not change.

- Drawn by `tools/build-app-icons.mjs` into `app-icons/<app>/`. Each app copies its own folder only.
- Browsers keep a page's icon for days and don't ask for it again at the same address. So every icon a page or manifest
  names carries its picture's own fingerprint: `/app-icons/hq/favicon.ico?v=8a85a555`. A new picture is always a new address.
  `brand/check-brand.mjs` fails the build if any address is old. `node brand/check-brand.mjs --fix` puts the right ones in.
  It reads an icon line however it is written (v1.7.1), and refuses an icon set from a script, which it can't read.
- Small sizes (16 to 48) are drawn on whole pixels with the same gap, corners and line, so none has a faint edge.
