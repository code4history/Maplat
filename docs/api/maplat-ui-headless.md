# `@maplat/ui/headless` API signatures

> Release-dependent signatures for the headless (DOM-free) logic of `@maplat/ui`.
> The release these signatures track is listed in the release block of the
> [README](../../README.md#quick-start).
> For the `<maplat-ui>` element see [`maplat-ui-element.md`](maplat-ui-element.md).

`@maplat/ui/headless` is the public entry for the pure logic that `<maplat-ui>`
also uses internally: state URLs, share URLs, byte formatting, localized string
selection, clipboard copy, QR SVG assembly, and license icons. It lets you build
your own UI ("layer B") without reimplementing the same rules.

- Depends only on **types** from `@maplat/core/common` (`import type`). It never
  reaches `@maplat/core` itself, OpenLayers, or DOM globals at module scope.
- Works in plain Node: importing `dist/headless/index.js` in Node does not throw.
  The 12 license PNGs are inlined as `data:` URLs, so no asset fetch is needed.
- Only two functions use the DOM. `buildQrSvg` uses the `Document` you pass, and
  `copyText` checks for `navigator` / `document` when it is called (and returns
  `false` without them). Everything else runs without a DOM.
- `<maplat-ui>` itself calls these functions (one implementation).

```typescript
import {
  parseStateHash,
  buildStatePath,
  buildAppStatePath,
  buildShareUrl,
  shareUrlOf,
  encBytes,
  pickLocalized,
  copyText
} from '@maplat/ui/headless';
```

## State URL

The state URL format is the same as the legacy `#!` hashbang:

```
#!s:<map>/b:<background>/t:<transparency>/x:<x>/y:<y>/z:<zoom>/r:<rotation>/sb:1/hm:1/hl:<hidden layers>/om:<opened POI>
```

- **`type StateUrlValues`** — the values written to (and read from) the state
  URL: `mapID`, `backgroundID`, `transparency`, `x`, `y`, `zoom`, `rotation`,
  `showBorder`, `hideMarker`, `hideLayer`, `openedMarker`.
- **`parseStateHash(hash: string): Restore | null`** — reads the state from
  `location.hash`. Returns `null` when the hash does not start with `#!` or has
  no map (`s:`). Transparency and rotation default to 0.
- **`buildStatePath(v: StateUrlValues): string`** — writes the `#!` suffix path
  (without the `#!` prefix). IDs are `encodeURIComponent`-encoded, so `/`, `?`,
  `#` in IDs survive a round trip. Zero transparency/rotation and a background
  equal to the map are omitted, as in the legacy `updateUrl`.
- **`LAYER_B_RESTORE_KEYS`** — `["showBorder", "openedMarker"]`. These are the
  layer B restore keys: strip them before passing a `Restore` to layer A.

### Building from the `<maplat-app>` state

- **`buildAppStatePath(app, options?): string | null`** — builds the `#!` suffix
  path from the current state of a `<maplat-app>`, with the same rules
  `<maplat-ui>` uses when it writes the URL. Returns `null` when no map ID is
  available.
  - `app: ShareApp | null` — the `<maplat-app>` (only `currentMapId`, `state`,
    `viewpoint`, `getViewpoint()` and `getTransparency()` are used).
  - `options.overrides` — state your own UI holds: `showBorder`, `openedMarker`.
    When a key is present it wins over the `<maplat-app>` `state`.
    `showBorder: false` and `openedMarker: undefined` (or `null`) drop the value
    even if `state` still has one. When a key is absent, the `state` value is
    read (`showBorder` as a boolean, `openedMarker` as a string).
  - `options.fallbacks` — values used only when the `<maplat-app>` does not
    provide one: `currentMapId`, `viewpoint`, `hideMarker`.

  | Value | Resolution order |
  |---|---|
  | Map | `app.currentMapId` → `fallbacks.currentMapId` |
  | Background map, hidden layers | `app.state.backgroundID`, `app.state.hideLayer` (when strings) |
  | Transparency | `app.state.transparency` (when a number) → `app.getTransparency()` (omitted when not numeric) |
  | Viewpoint | `app.viewpoint` → `fallbacks.viewpoint` (when the key is present; `getViewpoint()` is not called even for `null`) → `app.getViewpoint()` |
  | Hide markers | `app.state.hideMarker` (when a number; non-zero is true) → `fallbacks.hideMarker` |
  | Border, opened POI | `overrides` (when the key is present) → `app.state` |

- **`type ShareApp`**, **`interface BuildAppStatePathOptions`**,
  **`interface StateViewpoint`** — the types of the arguments above.

## Share URLs

- **`type ShareUrlType`** — `"app" | "view"`.
- **`shareUrlOf(type: string, href: string): string`** — `"view"` returns `href`
  as-is (state URL included); anything else drops `?…` and `#…`.
- **`twitterShareUrl(uri: string, text: string): string`** — the X (Twitter)
  intent URL (same as the legacy UI).
- **`facebookShareUrl(uri: string): string`** — the Facebook sharer URL (same
  as the legacy UI).
- **`lineShareUrl(uri: string, text: string): string`** — the LINE share URL.
- **`buildShareUrl(type, app, href, options?): string`** — builds a share URL
  from the current state of a `<maplat-app>`. `"app"` is the same as
  `shareUrlOf("app", href)`. `"view"` attaches the state from
  `buildAppStatePath(app, options)` as `#!…` (the `?…` query is kept and any
  `#…` in `href` is replaced). When no map ID is available, `href` is returned
  unchanged. `options` is the same as for `buildAppStatePath`.

```typescript
const app = document.querySelector('maplat-app');
const url = buildShareUrl('view', app, location.href, {
  // state held by your own UI (the opened POI, the border)
  overrides: { showBorder: true, openedMarker: 'main#p1' }
});
// → "https://example.com/app/?x=1#!s:old1/x:1/y:2/z:3/sb:1/om:main%23p1"
```

`getShareUrl("view")` of `<maplat-ui>` writes the state to the URL only when
`state-url` is set, and then returns the current URL (without `state-url` it
returns the current URL as-is). Use `buildShareUrl("view", …)` when your own UI
needs a URL with the state.

## Byte formatting

- **`encBytes(bytes: number): string`** — the legacy `encBytes` rule (divide by
  1000, one decimal): `0 Bytes`, `1.5 KBytes`, `1 MBytes`, `1 GBytes`. Negative
  values round to `0 Bytes`.

## Localized strings

- **`normalizeLang(lang: string): string`** — the legacy normalization
  (`zh-hk` / `zh-hant` → `zh-TW`); anything else is returned unchanged.
- **`pickLocalized(fragment, lang, options?): string | undefined`** — picks a
  value from a localized fragment: exact `lang` → `en` → first non-empty.
  Empty-string entries are never candidates. A string fragment is returned
  as-is, `null` / `undefined` gives `undefined`, and an all-empty fragment gives
  `""`. With `{ matchBase: true }`, `lang` is first normalized with
  `normalizeLang` (`zh-hk` → `zh-TW`) and the order becomes exact → base
  language (`en-US` → `en`) → `en` → first non-empty. The default (`false`)
  only looks for the exact `lang` as given (this is what `<maplat-ui>` does).

## Clipboard copy

- **`copyText(text: string): Promise<boolean>`** — copies to the clipboard via
  `navigator.clipboard`, falling back to a `textarea` + `execCommand('copy')`.
  Returns `false` instead of throwing when neither works. Loadable in Node
  (missing `navigator` / `document` return `false`).

## QR SVG

- **`interface QrModules`** — `{ size: number; get(row, col): boolean | number }`
  (the `modules` field of `qrcode`'s `create` result).
- **`buildQrSvg(modules, text, label, doc: Document): SVGSVGElement`** — builds
  the QR SVG (128 px, margin 1 module, dark modules merged into one `path`; it
  carries `role="img"`, `aria-label` (`label`), `data-url` (`text`) and
  `part="qr-code"`). The `Document` is a parameter: the function never touches
  a DOM global. Loading `qrcode` stays the caller's job.

```typescript
import QRCode from 'qrcode';
const { modules } = QRCode.create(url, { errorCorrectionLevel: 'M' });
container.replaceChildren(buildQrSvg(modules, url, 'QR code', container.ownerDocument));
```

## License icons

- **`LICENSE_ICONS`** — `Record<string, string>` from the license filename
  (`cc_by.png`, …) to the icon URL (a `data:image/png;base64,…` string in the
  bundle). 12 entries.
- **`LICENSE_WITHOUT_ICON`** — `"Custom"` (a license vocabulary with no icon).
- **`licenseIconUrl(license: string): string | undefined`** — the icon URL for a
  license vocabulary (`"CC BY"` → `cc_by.png`); `undefined` for `Custom`, empty,
  or unknown vocabularies (show the text instead of an image).
- **`licenseFallback(key, value, isWmts): string`** — the default when a license
  is empty: `"All right reserved"` for `license` and for `dataLicense` on a WMTS
  base map, `"CC BY-SA"` for `dataLicense` on a Maplat map.

## See also

- [`<maplat-ui>` element API](maplat-ui-element.md) — the Custom Element that
  uses these functions
- [Main README](../../README.md) — install / quick start / ecosystem
