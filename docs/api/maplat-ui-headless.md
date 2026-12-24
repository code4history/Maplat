# `@maplat/ui/headless` API signatures

> Release-dependent signatures for the headless (DOM-free) logic of `@maplat/ui`.
> The release these signatures track is listed in the release block of the
> [README](../../README.md#quick-start).
> For the `<maplat-ui>` element see [`maplat-ui-element.md`](maplat-ui-element.md).

`@maplat/ui/headless` is the public entry for the pure logic that `<maplat-ui>`
also uses internally: state URLs, share URLs, byte formatting, localized string
selection, clipboard copy, QR SVG assembly, license icons, location providers
(search and routes), and on-device marker search. It lets you build
your own UI ("layer B") without reimplementing the same rules.

- Depends only on **types** from `@maplat/core/common` (`import type`). It never
  reaches `@maplat/core` itself, OpenLayers, or DOM globals at module scope.
- Works in plain Node: importing `dist/headless/index.js` in Node does not throw.
  The 12 license PNGs are inlined as `data:` URLs, so no asset fetch is needed.
- Only two functions use the DOM. `buildQrSvg` uses the `Document` you pass, and
  `copyText` checks for `navigator` / `document` when it is called (and returns
  `false` without them). Everything else runs without a DOM.
- Importing it never talks to the network. Network traffic happens only when a
  method of a [location provider](#location-providers-search-and-routes) is
  called.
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

## Location providers (search and routes)

Types for a "location provider" — the object that answers place search, routes
and reverse geocoding — and the functions that call it. A provider is **a bundle
of functions that take longitude/latitude and return longitude/latitude**; it
knows nothing about map coordinates, historical-map transformation, or the DOM.
Wrap your own location API in this type and your UI gets the same rules (warm
once, cancel the previous search, receive failures by kind). This is not the
"map provider" that declares a map's attribution.

Nothing here talks to the network when it is created or imported. Network
traffic happens only when a provider method is called. `AbortController`,
`navigator` and `fetch` are used at call time.

```typescript
import {
  createLocationSession,
  searchPois,
  groupSearchResults,
  type MaplatLocationProvider
} from '@maplat/ui/headless';

const myGeocoder: MaplatLocationProvider = {
  id: 'my-geocoder',
  async search(query, { signal, lang }) {
    const res = await fetch(`https://example.org/search?q=${encodeURIComponent(query.text)}`, { signal });
    const items = await res.json();
    return {
      results: items.map(item => ({
        name: item.title,
        group: 'poi',
        lnglat: [item.lng, item.lat]
      }))
    };
  }
};

const session = createLocationSession([myGeocoder], { lang: () => 'en' });
const app = document.querySelector('maplat-app');

// Markers are searched on the device only (nothing is sent anywhere)
const hits = searchPois(app.listPoiLayers(), 'sample temple', 'en');
// Providers receive only the typed text and the map centre
const parts = await session.search({ text: 'sample temple', near: [141.15, 39.7] });
for (const part of parts) {
  if (part.ok) console.log(groupSearchResults(part.response.results, part.response.groups));
  else console.warn(part.providerId, part.error.code);
}
```

### Types

- **`type LocationLngLat`** — `[longitude, latitude]`. Every coordinate in the
  provider types has this shape (the same order as `MaplatPoi.lnglat` and the
  `lnglats` of `addLine`). It is not the `LngLat` (`{ longitude, latitude }`) of
  `@maplat/core/common`.
- **`interface MaplatLocationProvider`** — a provider. Everything except `id` is
  optional.

  | Member | Type | Meaning |
  |---|---|---|
  | `id` | `string` | `^[a-z][a-z0-9-]*$`. Unique within a session |
  | `name` | `Localized` | Display name. Without it, callers word their messages without a name |
  | `timeoutMs` | `number` | Limit for one call, in milliseconds. Defaults to the session's limit (30 s) |
  | `search(query, context)` | `Promise<LocationSearchResponse>` | Place search |
  | `route(query, context)` | `Promise<LocationRouteResponse>` | Routes |
  | `routeModes` | `readonly LocationRouteMode[]` | Modes `route` accepts. Defaults to `["walk"]` |
  | `reverse(point, context)` | `Promise<LocationReverseResult \| null>` | Reverse geocoding |
  | `warm(context)` | `Promise<"ready" \| "warming" \| void>` | Wakes a sleeping service. `session.warm()` calls it once per provider; the session does not call it by itself before `search` / `route`, so your UI calls `session.warm()` (for example, when the search box first gets focus) |
  | `attributions` | `readonly string[]` | Attributions that always apply |

- **`interface LocationCallContext`** — what a call receives: `signal` (the
  `AbortSignal` for cancellation and timeout; pass it to `fetch`) and `lang` (the
  UI language).
- **`interface LocationSearchQuery`** — `text` (the trimmed input), `near?` (the
  map centre) and `view?` (the visible range `[west, south, east, north]`).
- **`interface LocationSearchResult`** — `name`, `group`, `lnglat`, and optional
  `id`, `detail` (an address, for example), `attribution`, `attributions`,
  `best` (the single most likely hit) and `extra` (`openingHours`, `phone`,
  `website`, …). `attributions` lists this result's attributions one source per
  entry and, when present, is used instead of `attribution` (a single string).
  When you connect an API that joins several sources into one string, split it
  inside your provider and return `attributions` (callers never split the
  text, because the separator rules differ from API to API). The
  `group` values `"address"`, `"landmark"` and `"poi"` are well known. Name any
  other value with the response's `groups`. A provider without kinds uses
  `"other"`.
- **`interface LocationSearchResponse`** — `results`, and optional `groups`
  (names and order for kinds that are not well known; an array of
  `{ id, label }`) and `attributions` (attributions for the whole response).
- **`type LocationRouteMode`** — `"walk" | "transit"`.
- **`interface LocationRouteQuery`** — `from`, `to`, `mode`, and optional
  `departAt` (ISO 8601; now when omitted).
- **`interface LocationRouteResponse`** — `routes` (candidates; an array of
  `LocationRoute`) and optional `attributions`.
- **`interface LocationRoute`** — `legs`, and optional `minutes`, `km`, `start`,
  `end` (ISO 8601) and `steps` (turn-by-turn text; an array of `{ text }`).
- **`interface LocationRouteLeg`** — `mode` (`"walk"`, `"bus"` and `"rail"` are
  well known; anything else is treated as `"other"`), `line` (an array of
  `[longitude, latitude]`), and optional `label` (a line name, for example),
  `from`, `to`, `minutes` and `color` (`#rrggbb`).
- **`interface LocationReverseResult`** — `label` (one display line) and optional
  `parts` (a table of components).
- **`type LocationWarmState`** — `"ready" | "warming"`.

Treat everything a provider returns as untrusted. Insert `name`, `detail`,
`label` and `steps[].text` as text, sanitize `attribution` before showing it as
HTML, and link `website` only when it is an `http` / `https` URL.

### Failures

- **`class LocationProviderError extends Error`** — the failure a provider
  throws. `new LocationProviderError(code, message?, { retryAfterSec?, reason? })`.
  Its `name` is `"LocationProviderError"`.

  | `code` | When |
  |---|---|
  | `unauthorized` | The key is missing or invalid (HTTP 401) |
  | `forbidden` | Not allowed from this site (HTTP 403) |
  | `rate-limited` | The usage limit was reached (HTTP 429) |
  | `unreachable` | No connection (offline, CORS, DNS) |
  | `timeout` | The call timed out |
  | `failed` | Anything else (5xx, a malformed response) |

  - `retryAfterSec` — for `rate-limited`, the seconds to wait before the next
    request (only when the provider says so).
  - `reason` — the kind of `rate-limited` (`"daily-limit"` or `"monthly-limit"`;
    only when the provider says so).
  - `message` is for logs. It may carry the provider's own response text, so do
    not show it on screen; choose the wording from `code` (and `reason`).
- **`type LocationErrorCode`**, **`type LocationErrorReason`**,
  **`LOCATION_ERROR_CODES`** — the types of `code` and `reason` above, and the
  list of codes.
- **`isLocationProviderError(error): boolean`** — tells a provider failure by its
  `name` and `code` (it does not rely on `instanceof`, so a failure created by
  another bundle or another version is treated the same).
- **`isLocationAbortError(error): boolean`** — whether a rejection is a call the
  session cancelled (`name` is `"AbortError"`). A cancellation does not need to
  be reported as a failure.

### `createLocationSession`

- **`createLocationSession(providers, options?): LocationSession`** — creates a
  session that calls the providers together. Creating it calls nothing.
  - `providers` — an array of `MaplatLocationProvider`. A provider whose `id` is
    malformed or duplicated is skipped with a `console.warn` (the earlier one
    stays).
  - `options.lang` — a function that returns the UI language (`"en"` when
    omitted).
  - `options.timeoutMs` — the limit for providers without their own `timeoutMs`
    (defaults to `LOCATION_DEFAULT_TIMEOUT_MS`, 30000).

- **`interface LocationSession`**

  | Member | Meaning |
  |---|---|
  | `providers` | The accepted providers |
  | `warm(): Promise<ReadonlyMap<string, LocationWarmState>>` | Warms the providers that have `warm`. Each provider is called only once; later calls return the same result without calling the provider. The result maps provider id → warm state (providers without `warm`, and providers whose warm failed, are absent). It never throws |
  | `search(query, onPart?): Promise<LocationSearchPart[]>` | Calls every provider that has `search` in parallel and returns a result or a failure per provider (one failure does not stop the others). `onPart` is called each time a provider settles. Empty input calls nothing |
  | `route(providerId, query): Promise<LocationRouteResponse>` | Looks up routes with the given provider |
  | `reverse(point): Promise<LocationReverseResult \| null>` | Reverse-geocodes with the first provider that has `reverse` (`null` when there is none) |
  | `cancel(): void` | Cancels every search, route and reverse call in flight |
  | `disabled: ReadonlyMap<string, LocationErrorCode>` | Providers stopped by `unauthorized` / `forbidden` |

- **`type LocationSearchPart`** — `{ providerId, ok: true, response }` or
  `{ providerId, ok: false, error }`.

Rules:

- **Cancellation** — each `search`, `route` or `reverse` cancels the previous
  call of the same kind (the `signal` passed to the provider is aborted). A
  cancelled search returns nothing for that provider (it is not a failure). A
  cancelled `route` / `reverse` rejects with an `"AbortError"`. `cancel()` does
  not cancel `warm`.
- **Timeout** — after the provider's `timeoutMs` (or the default 30 s) the
  session aborts the `signal` and reports a `timeout` failure. The session, not
  whatever the provider throws, decides whether an abort was a timeout or a
  cancellation. A provider that ignores `signal` still settles on timeout.
  `signal.reason` is the string `"timeout"` or `"cancel"`, so a `fetch` that is
  aborted rejects with that string, not with a `DOMException` named
  `"AbortError"`. The session ignores whatever a provider throws after an abort,
  so do not map it to a failure of your own.
- **Stopping** — a provider that returns `unauthorized` or `forbidden` goes into
  `disabled` and is not called again in this session (no retries with a wrong
  key). Its part is returned as the same failure without a call.
  `rate-limited`, `timeout`, `unreachable` and `failed` do not stop a provider.
- **Waiting out a usage limit** — a provider that announced a wait
  (`retryAfterSec`) with `rate-limited` is not called until that time has
  passed. Calls made in the meantime fail, without calling the provider, with
  `rate-limited` carrying the remaining seconds in `retryAfterSec` (and the
  same `reason`). After that it is called again. A `rate-limited` without a
  wait is called again on the next call.
- **Offline** — when `navigator.onLine === false`, providers are not called and
  the result is `unreachable`.
- **Other exceptions** — anything a provider throws that is not a
  `LocationProviderError` becomes `failed`.
- **Response shape** — a response whose `results` / `routes` is not an array is
  `failed`. Results without a name or coordinates, legs whose line has fewer
  than two points, and candidates without legs are dropped.

### Marker search on the device

- **`searchPois(layers: PoiLayer[], text: string, lang: string): PoiSearchHit[]`**
  — searches the markers (POIs) on the map **on the device only**. It is a pure
  function with no network access and sends nothing anywhere.
  - Target: the name, address and description (with tags stripped) in `lang` of
    every POI in the given layers, hidden layers included. The language is
    chosen the same way as `pickLocalized`.
  - Matching: the input and the targets are normalized to NFKC and lower-cased,
    and the input is split into words on whitespace. A POI matches when **every
    word** appears in its name, address or description.
  - Order: name matches → address → description; within each, layer order then
    POI order. At most `POI_SEARCH_LIMIT` (50) hits.
- **`interface PoiSearchHit`** — `poi`, `layer`, `name` (the name in `lang`) and
  `detail?` (the address in `lang`).

In a UI that calls `searchPois` and the providers with the same input, **marker
data never leaves the device, but the typed text is sent to the providers**. Do
not pass providers on a page that handles non-public marker names. Positions —
the map centre, the visible range, a route origin — are also sent to the
providers, so mention it in the notice for the users of the embedding page.

### Reference location provider

- **`createInoProvider(options: InoProviderOptions): MaplatLocationProvider`** —
  one implementation of a provider (the reference location provider). It calls
  HTTP endpoints and maps the responses to the provider types. Creating it does
  not talk to the network.
  - `options.apiKey` — the key. **Anyone who views the page can read it.** Pass
    only a publishable key that has registered allowed sites (origins) and a
    usage limit.
  - `options.origin` — the endpoint origin (defaults to the value of
    `INO_DEFAULT_ORIGIN`). Anything that is not an absolute `http(s)`
    URL falls back to the default with a `console.warn`.
  - `options.fetch` — a `fetch` replacement (for tests). Defaults to
    `globalThis.fetch` at call time.

  | Provider member | Endpoint / value | Mapping |
  |---|---|---|
  | (all) | Header `X-Ino-Key: <apiKey>` (`INO_KEY_HEADER`) | The key is never put in the URL |
  | `warm` | `POST /api/warm` | `"ready"` or `"warming"` |
  | `search` | `GET /api/search?q=&near=lat,lon&view=west,south,east,north` | `name`, `group`, `detail`, `extra` and `best` of `results[]` as they are; attributions: `attributions` (one source per entry) as it is, otherwise `attribution` (one joined string) split by source into `attributions`; `lat` / `lon` → `lnglat: [lon, lat]`; `extra.opening_hours` → `openingHours` |
  | `route` (`walk`) | `GET /api/walk?from=lat,lon&to=lat,lon` | One route. `minutes`, `km` and `steps[].text` as they are; `line` becomes a single `mode: "walk"` leg |
  | `route` (`transit`) | `GET /api/transit?from=lat,lon&to=lat,lon&time=ISO8601` | The transit plans `itineraries[]` and the direct plans without a vehicle `direct[]` go to `routes[]` in that order. The `mode` of `legs[]` is folded into `walk`, `bus`, `rail` or `other`; `route` → `label`; `from`, `to`, `line` and `minutes` (and a plan's `minutes`, `km`, `start`, `end`) as they are |
  | `reverse` | `GET /api/reverse?lat=<lat>&lon=<lon>` | `pref`, `city` and `chome` joined into `label`; the original values in `parts` |
  | `id` | `"ino"` | — |
  | `routeModes` | `["walk", "transit"]` | — |
  | `timeoutMs` | `90000` | The first response of a service that was asleep can take a while |
  | `name` | none | It has no display name |

  - **Coordinate order** depends on the direction. Points sent to the endpoints
    (`near`, `from`, `to`) are **"lat,lon"** strings (`reverse` sends `lat` and
    `lon` as separate parameters). Lines returned by the endpoints (the walking
    `line`, and `itineraries[].legs[].line` / `direct[].legs[].line` of transit)
    are **`[[lon, lat], …]`** (the GeoJSON order), and search result points come
    in named fields (`lat`, `lon`). The provider types (`LocationLngLat`) are
    always `[longitude, latitude]`, so the reference provider reorders only the
    points it sends and copies lines without reordering.
  - Attribution: search returns the per-result `attributions` (one source per
    entry). For a response without `attributions`, `attribution` (one string
    joined with " / ", "|" or "・") is split at those separators (never inside
    parentheses or a URL; a single source stays in `attribution`). Route
    responses carry `© OpenStreetMap contributors`.
  - Failures (the body is `{ error, reason }`): 401 → `unauthorized`, 403 →
    `forbidden`, 429 → `rate-limited` (the `reason` values `daily_limit` /
    `monthly_limit` become `"daily-limit"` / `"monthly-limit"`, and `Retry-After`,
    when present, becomes `retryAfterSec`; a browser exposes `Retry-After` of a
    cross-origin response only when the server lists it in
    `Access-Control-Expose-Headers`, so `reason` is the dependable hint), a
    `fetch` `TypeError` →
    `unreachable`, any other status, a body `{ error }`, or a non-JSON body →
    `failed`. The response's `error` goes into `message`.
  - When the page's CSP has `connect-src`, add the endpoint origin. A blocked
    request shows up as `unreachable`.
- **`interface InoProviderOptions`**, **`INO_DEFAULT_ORIGIN`**,
  **`INO_KEY_HEADER`** — the option type and the values above.

```typescript
import { createInoProvider, createLocationSession } from '@maplat/ui/headless';

const session = createLocationSession([createInoProvider({ apiKey: '<publishable key>' })]);
await session.warm();
const parts = await session.search({ text: 'sample station' });
```

### Display helpers

- **`LOCATION_GROUP_IDS`** — `["address", "landmark", "poi"]`. The well-known
  kinds (listed first, in this order).
- **`groupSearchResults(results, groups?): LocationResultGroup[]`** — groups
  search results by kind. The order is: well-known kinds → the order of the
  response's `groups` → the rest (in order of first appearance). Results keep
  their given order within a kind, and kinds without results are omitted. A
  result with an empty `group` goes into `"other"`.
- **`interface LocationResultGroup`** — `id`, `results`, and the `label?` given
  by the response's `groups` (well-known kinds have none; the UI uses its own
  translation).
- **`collectAttributions(items): string[]`** — collects attributions without
  duplicates, in order of appearance. Strings, arrays of strings, `null` and
  `undefined` can be mixed (a provider's `attributions`, a response's
  `attributions`, per-result `attribution` / `attributions`). Each array entry
  and each string is one attribution (the text is never split at separators).
  Entries that differ only in how they are written (full-width / half-width,
  case, spaces, parentheses and commas, the copyright sign, with or without a
  URL) count as the same one: the form with the most URLs (the longest on a
  tie) is kept, at the position where it first appeared. Entries whose URLs
  (including link targets) disagree — for example two licence URLs, or two
  names that differ only in a domain — are different sources and both stay.
- **`resultAttributions(result): string[]`** — the attributions of one result
  (`attributions` when present, otherwise the single `attribution`).
- **`viewBounds(corners: LngLat[] | null): [number, number, number, number] | undefined`**
  — turns the four screen corners (the return value of `<maplat-app>`'s
  `getViewExtent()`) into the visible range `[west, south, east, north]`.
  `undefined` when there are no corners or a value is not a number.
- **`routeLegStroke(leg): LocationLegStroke`** — the line style of a route leg
  (`{ color, width, lineDash? }`, ready for the `stroke` of `<maplat-app>`'s
  `addLine`). Walking is dotted so the distinction does not rely on colour
  alone. A leg's `color` (`#rrggbb`) wins when present (walking stays dotted).

  | `mode` | Colour | Width | Line |
  |---|---|---|---|
  | `walk` | `#1a5fd0` | 5 | Dotted (`lineDash: [1, 9]`) |
  | `bus` | `#d96b00` | 5 | Solid |
  | `rail` | `#1c8f4a` | 5 | Solid |
  | anything else | `#7a4fc9` | 5 | Solid |

## Map notes

The storage, validation and export of the map notes behind the `enable-memo`
screen. It touches no DOM and no network: the storage is passed in as an object
shaped like `localStorage`.

```typescript
import { createMemoStore, parseMemoJson } from '@maplat/ui/headless';

const store = createMemoStore({ storage: localStorage, appKey: 'sample' });
const memo = store.add({ title: 'Old well', body: 'Stone well', lnglat: [139.54, 36.25] });
store.update(memo.id, { body: 'Stone well, cold in summer' });
store.list();                       // MapMemo[]
store.visible = false;              // the "show on map" choice (saved)
const json = store.exportJson();    // { format: 'maplat-memos', version: 1, memos }
store.importMemos(parseMemoJson(json), 'merge');
store.remove(memo.id);
```

- **`createMemoStore({ storage, appKey, now?, newId? }): MemoStore`** — reads and
  writes the synchronous `MemoStorage` (`getItem` / `setItem`) under
  `memoStorageKey(appKey)` (`maplat-memo:v1:<appKey>`), so each app has its own
  notes. With `storage: null` it works in memory only.
  - `list()`, `get(id)`, `add({ title?, body?, lnglat })`, `update(id, patch)`,
    `remove(id)`, `clear()`: the values returned are copies. A note needs a title
    or a text (`MemoError` code `empty`), a valid `[longitude, latitude]`
    (`position`) and at most `MEMO_MAX_COUNT` (500) notes (`limit`); an unknown id
    is `not-found`. Titles are cut at `MEMO_TITLE_MAX` (100) and text at
    `MEMO_BODY_MAX` (2000) code points; control characters and unpaired
    surrogates are removed.
  - `visible` (get / set): the "show on map" choice, saved with the notes.
  - `exportJson()` / `importMemos(parsed, 'merge' | 'replace')` (checks every
    entry again with the same rules as `parseMemoJson`, so a hand-made `parsed`
    cannot put an invalid note in; it returns the number taken in) /
    `reload()` (re-read the storage, e.g. on the `storage` event; notes that
    could not be saved are kept and merged back, and if the storage cannot be read
    the current notes stay) /
    `subscribe(listener)`.
  - A write that fails (quota, no storage) does not throw and does not lose the
    input: the notes stay in memory and `persistent` becomes `false` (it returns to
    `true` after the next write that works). A stored value that is broken or from
    a newer version is not read: it is copied to `<key>:broken` and the store
    starts empty (`recovered` is `true`). A stored value with more than
    `MEMO_MAX_COUNT` notes is read in full, not cut (adding is refused until you
    delete some); a `version` must be a positive integer.
- **`parseMemoJson(text): { memos, skipped }`** — reads an export. Invalid JSON, a
  wrong `format`, an unknown `version`, `memos` not an array, more than
  `MEMO_MAX_COUNT` notes or more than `MEMO_IMPORT_MAX_CHARS` characters throws
  `MemoError` (`format`, `limit`, `too-large`) **without reading anything**.
  `MEMO_IMPORT_MAX_CHARS` (2,500,000) is sized so that the largest file the store
  itself can export (500 notes, title and text at their limits, pretty-printed)
  can be read back.
  Entries that are malformed (bad `id`, position outside ±180 / ±90, no title and
  no text) or repeat an id are skipped and counted in `skipped`; unknown keys are
  dropped.
- **`serializeMemos(memos)`**, **`normalizeMemo(raw)`**, **`cleanMemoTitle`**,
  **`cleanMemoBody`**, **`isValidLngLat`**, **`memoDisplayTitle`**,
  **`isMemoError`** and the types `MapMemo`, `MemoInput`, `MemoStorage`,
  `MemoStore`, `ParsedMemos`, `MemoErrorCode`.

- **`addPlaceToMemo(store, seed, { sourceLabel?, moreLabel? }): { status, memo }`**,
  **`memoInputFromPlace(seed, options?)`**, **`findPlaceMemo(store, seed, options?)`** and
  **`attributionText(html)`** — put a search result into the notes
  (the same rules as the "Add to notes" button of the search panel). `seed` is
  `{ name, detail?, groupLabel?, lnglat, attributions? }` (`PlaceMemoSeed`): the
  title is the name (the detail when the name is empty), the text is the detail,
  the `groupLabel` and one `<sourceLabel> <attribution>` line per attribution.
  Tags are removed from the name, detail and attributions, and entities (named,
  decimal, hex) are turned back into characters. A link in an attribution keeps
  its URL as `text (URL)` (http(s) only); a link without text (a logo) takes its
  `alt`, then `title`, then the URL as text. Duplicate sources are joined. When
  the text would pass `MEMO_BODY_MAX` the detail is cut first; when the sources
  alone pass it, whole source lines are kept from the front and the rest are
  folded into one `moreLabel(count)` line (default `+N more`); `sourceLabel`
  defaults to `Source:`. A note with the same title and the same position (7
  decimals) — with an empty title, the same position and text — is the same
  result: nothing is added and `status` is `"duplicate"` with the existing note (`"added"` otherwise; `findPlaceMemo` only reports whether such a note exists). At
  `MEMO_MAX_COUNT` it throws `MemoError` `limit`; a position that is not a
  longitude/latitude throws `position`. No network access. Types:
  `PlaceMemoSeed`, `PlaceMemoOptions`, `PlaceMemoResult`.

A `MapMemo` is `{ id, title, body, lnglat: [lng, lat], createdAt, updatedAt }`
(ISO 8601 UTC times). The position is always a longitude/latitude: draw it with
whatever converts it for the map being shown.

## Annotation layers

The validation and drawing rules behind the annotation layers of `<maplat-ui>` (the
`annotations` key of the app's setting file; see
[Annotation layers](maplat-ui-element.md#annotation-layers)). It touches no DOM and
no network.

```typescript
import { parseAnnotations, selectAnnotations, buildAnnotationIcon, pickLocalized } from '@maplat/ui/headless';

const { layers, warnings } = parseAnnotations(appData.annotations);   // untrusted input → checked layers
const visible = selectAnnotations(layers, { mapId: 'old1', zoom: 16.5 });
for (const { layer, items } of visible) {
  for (const item of items) {
    const text = pickLocalized(item.text, 'en') ?? '';
    const icon = buildAnnotationIcon(text, { color: layer.color, size: layer.size, lang: 'en' });
    // icon.url is a data: URL of an SVG whose bottom centre is the position
  }
}
```

- **`parseAnnotations(raw): { layers, warnings }`** — checks the setting value
  (`AnnotationLayer[]`: `id`, `key`, `name`, `mapID`, `hide`, `minZoom`, `maxZoom`,
  `color`, `size`, `items`). Wrong entries are dropped and explained in `warnings`;
  texts are cleaned (control characters, line count, length; the line breaks of
  `desc` are kept, and its markup is left for the drawing step to sanitize like the
  `desc` of a POI) and the counts are limited (`ANNOTATION_MAX_LAYERS` 20,
  `ANNOTATION_MAX_ITEMS_PER_LAYER` 200, `ANNOTATION_MAX_ITEMS` 300). `x` and `y`
  must be 0 or greater (a negative value is dropped with a warning).
- **`selectAnnotations(layers, { mapId?, zoom? })`** — the layers and items that
  show for that map and Web Mercator zoom (`inZoomRange` is the single-range test).
  A layer without a visible item is left out.
- **`buildAnnotationIcon(text, { color, size, selected?, lang?, measure? })`** — an
  SVG image of the text (`\n` splits lines; a line over `ANNOTATION_LINE_MAX` (40)
  characters is wrapped, up to `ANNOTATION_MAX_RENDER_LINES` (8) lines; see
  `wrapAnnotationText`) with a white outline and a dot at the bottom centre. `lang`
  is written to the SVG and picks the font list (`annotationFontStack(lang)`:
  Japanese, Simplified and Traditional Chinese, Korean, others).
  `measure(text, sizePx)` can be given (for example from a canvas); without it a
  width estimate is used. Text and colour are escaped and checked, so no markup can
  be injected.
- **`annotationLayerKey(id)` / `isAnnotationKey(key)`** — the reserved POI layer id
  (`maplat-ui-annotation:<id>`) and its test.

## See also

- [`<maplat-ui>` element API](maplat-ui-element.md) — the Custom Element that
  uses these functions
- [Main README](../../README.md) — install / quick start / ecosystem
