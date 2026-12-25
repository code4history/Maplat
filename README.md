<!-- SECTION 1: Header (logo, badges, title) -->
<p align="center">
  <img src="page_imgs/maplat.png" alt="Maplat logo" width="200" />
</p>

<h1 align="center">Maplat</h1>

<p align="center">
  <a href="https://github.com/code4history/Maplat/actions/workflows/ci.yml"><img src="https://github.com/code4history/Maplat/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/@maplat/ui" alt="License" /></a>
</p>

<!-- SECTION 2: Elevator Pitch -->
## About Maplat

Maplat is the cool Historical Map / Illustrated Map Viewer.
It can transform each map's coordinates with a nonlinear but homeomorphic
projection, which lets the maps collaborate with GPS and accurate maps without
distorting the original map image.
The companion data editor is provided as another project,
[MaplatEditor](https://github.com/code4history/MaplatEditor/).
This project won the Grand Prize / Educational Effectiveness Prize / Visitors
Selection Prize on the Geo-Activity Contest 2018 held by the Ministry of Land,
Infrastructure, Transport and Tourism.

Maplat is open-source under the Apache License 2.0 (from version 0.12.2).

<!-- SECTION 3: Language switch link -->
**[Read this document in Japanese / 日本語で読む](README.ja.md)**

<!-- SECTION 4: Key Features -->
## Key Features

- Historical map / illustrated map viewer with nonlinear but homeomorphic coordinate transformation
- GPS / accurate map collaboration without distorting the original map image
- Pluggable base maps (OpenLayers-based; optional Mapbox GL JS / MapLibre GL JS for vector tiles)
- PWA-ready application shell (manifest, Service Worker, share, URL state)
- Viewer UI available in 11 languages: English, Japanese, German, Spanish,
  French, Indonesian, Korean, Thai, Vietnamese, Chinese (Simplified), and
  Chinese (Traditional)
- Open-source (Apache 2.0 from version 0.12.2) with a companion desktop editor (MaplatEditor)

<!-- SECTION 5: Quick Start -->
## Quick Start

<!-- release-pinned:start -->
> **Current release: `1.3.0`**. This block is the only place in
> this repository that carries a release version; everything outside it is
> written against the 1.0 release.
> npm: [`@maplat/ui`](https://www.npmjs.com/package/@maplat/ui)
> [![npm](https://img.shields.io/npm/v/@maplat/ui)](https://www.npmjs.com/package/@maplat/ui)

### Install

```bash
# pnpm (recommended)
pnpm add @maplat/ui

# npm
npm install @maplat/ui
```

### Minimal usage

> **Deprecated.** The `MaplatUi` class closes in the next major version (2.0);
> new code should use the `<maplat-ui>` element instead
> ([Custom Element `<maplat-ui>`](#custom-element-maplat-ui)). The example below
> keeps working in 1.x.

```typescript
import { MaplatUi } from '@maplat/ui';
import '@maplat/ui/dist/maplat_ui.css'; // Import styles

const option = {
  appid: 'myMark',
  // ...
};

MaplatUi.createObject(option).then(app => {
  // Application initialized
});
```

### Custom Element `<maplat-ui>`

The viewer is also available as a Custom Element. Import `@maplat/core/element`
(the map; it registers `<maplat-app>`) and `@maplat/ui/element` (the viewer; it
registers the tag) once, and write the tag; the element lays the viewer over
the map and its methods and events are on the element.

```typescript
import 'ol/ol.css';
import '@maplat/core/element';
import '@maplat/ui/element';
```

```html
<maplat-ui app-id="morioka" enable-share></maplat-ui>
<script type="module">
  const ui = document.querySelector('maplat-ui');
  await ui.ready;
  ui.addEventListener('mapChanged', (e) => console.log(e.detail.mapID));
</script>
```

With `enable-search` the viewer gets a search panel for the markers on the map
(on the device only). Pass location providers — your own location API as a
`MaplatLocationProvider`, or the bundled reference provider enabled by a
publishable key — and the same field also searches places (addresses, shops,
facilities), lists them by kind and marks them on the map. When a provider has
`route`, you can also get directions to a result (walking, or bus / train),
drawn as lines on the map, starting from your current location or the map
center:

```javascript
ui.locationProviders = [{ id: 'my-geocoder', search: async (query) => ({ results: [/* … */] }) }];
```

With `enable-memo` users can put their own notes on the map. Long-press the map
(on a mouse: hold the button, or right-click) and choose "Add a note here", then
type a title and text. The notes are saved only in the browser on that device
(never sent anywhere; kept separately per `app-id`), drawn as orange markers in a
layer of their own that can be switched on and off apart from your markers, and
shown at the same place on every map of the app, old or modern. The memo button
(bottom right) opens the list, where notes can be edited, shown on the map,
exported to a JSON file and imported again:

```html
<maplat-ui app-id="sample" enable-memo></maplat-ui>
```

When search is on as well, opening a search result (a place from a location
provider, or a marker of the map) shows an "Add to notes" button. It puts the
result into the notes: the name becomes the title, the address and kind the
text (with the provider's attribution as a source line at the end), and the
result's longitude/latitude the position. The same result is not added twice, and
a note says why when the 500-note limit is reached.

Map authors can also put labels of their own on the map — translations of place
names, short explanations — as **annotation layers**. They are written in the app's
setting file under `annotations`, separate from the POI layers, and shown as text on
the map. They follow the app's language, can be limited to a zoom range, and appear
in the marker list (with a "Map text" tag) with a switch of their own, so they can be
shown and hidden apart from your POI layers. (The notes above belong to the user and
stay on the device; annotations belong to the map author and are delivered with the
app.) The text on the map is plain text; the explanation (`desc`) is the same
sanitized HTML as the `desc` of a POI. Up to 3,000 labels in all (1,000 per layer).
`<maplat-app>`'s text layer (`text-layer`) draws them and drops overlapping labels
(the one written first stays); "hide markers" does not hide them, and hidden ones
are kept in the state URL (`ht:`). With a `<maplat-app>` without `text-layer`, no
label is drawn. The place names below are fictional:

```json
{
  "annotations": [
    {
      "id": "translation",
      "name": { "ja": "地名の翻訳", "en": "Place name translations" },
      "minZoom": 15,
      "color": "#7a1f1f",
      "items": [
        {
          "text": { "ja": "見本神社", "en": "Sample Shrine" },
          "lnglat": [139.536, 36.251],
          "desc": { "ja": "架空の神社です。", "en": "A fictional shrine." }
        }
      ]
    }
  ]
}
```

See [`docs/api/maplat-ui-element.md`](docs/api/maplat-ui-element.md) for the
attributes, properties, methods and events and the `::part()` / CSS variables.
The `MaplatUi` class is deprecated and stays available in 1.x; it closes in the
next major version (2.0).

### Headless logic (`@maplat/ui/headless`)

The pure, DOM-free logic the viewer itself uses — state URLs, share URLs, byte
formatting, localized string selection, clipboard copy, QR SVG assembly,
license icons, the location provider types (search and routes) with their
session, and on-device marker search — is published as `@maplat/ui/headless`. Use it when you build
your own viewer UI ("layer B") without `<maplat-ui>`; the rules stay the same
and the implementation is shared with the element.

```typescript
import { parseStateHash, buildShareUrl, copyText } from '@maplat/ui/headless';
```

See [`docs/api/maplat-ui-headless.md`](docs/api/maplat-ui-headless.md) for the
full signature list.

### CDN (jsDelivr)

For usage directly in the browser without a bundler, you must load OpenLayers
before loading Maplat UI. Maplat Core is bundled, so you do not need to load it
separately.

```html
<!-- OpenLayers -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@10/ol.min.css">
<script src="https://cdn.jsdelivr.net/npm/ol@10/dist/ol.min.js"></script>

<!-- Maplat UI -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@maplat/ui@1.3.0/dist/maplat_ui.css">
<script src="https://cdn.jsdelivr.net/npm/@maplat/ui@1.3.0/dist/maplat_ui.umd.js"></script>

<div id="map_div"></div>
<script>
  var appOption = {
    appid: "tm",
    // ... options
  };
  MaplatUi.createObject(appOption).then(function(app) {
    console.log("Maplat initialized");
  });
</script>
```

*Note: Make sure to use the latest compatible versions.*

### Package entry points and compatibility

What the npm tarball of `@maplat/ui` provides in 1.x (measured with `npm pack`, and checked on every build by `scripts/verify-package-consumer.mjs`):

| Use | Entry | Notes |
|---|---|---|
| `import` | `@maplat/ui`, `@maplat/ui/element`, `@maplat/ui/headless` | ESM. `dist/maplat_ui.es.js` and `dist/element/index.js` re-export hashed chunks (`dist/*-<hash>.js`), and the chunks are in the tarball, so the entry resolves from the tarball alone. `./headless` loads in plain Node |
| `require` | the same three | Node 22.12 or later (`require(esm)`). Node 20 and earlier cannot `require` them |
| `<script>` tag | `dist/maplat_ui.umd.js` + `dist/maplat_ui.css` | UMD with the global `MaplatUi`. Load OpenLayers (`ol`) first. The file names are used by MaplatEditor's export and are not changed |
| TypeScript | `moduleResolution`: `bundler`, `node16`, `nodenext` | types are `dist/index.d.ts`, `dist/element/index.d.ts`, `dist/headless/index.d.ts` |

`main` still points to the UMD file and `module` to the ESM file. Bundlers and Node read `exports`, not `main`.

**Planned for 2.0 (not in 1.x):** drop the UMD build (a `<script>` user moves to `import` through a bundler, or pins 1.x), make `main` the ESM entry, and publish a single self-contained ESM file or an explicit chunk directory. Nothing in this list changes in 1.x.

### POI specification (`setting.pois`)

Maplat UI passes the `pois` field of an app/map setting straight through to
`MaplatApp.createObject`, so every form accepted by MaplatCore is accepted here
unchanged. The common ways to point at POI data are:

- **URL string** — `"pois/landmarks.geojson"`, fetched at initialization
- **Map-embedded POI** — an inline `FeatureCollection` written directly in the
  setting
- **Layer ref (wrapper)** — `{ layer: <URL|FeatureCollection>, hide?, title?,
  icon?, selectedIcon? }`, which references a layer and overrides only its
  presentation for this app without editing the referenced file

The full list of accepted forms, the override precedence, and the rule for
unknown keys are documented once in MaplatCore; see
[POI specification (`setting.pois`)](https://github.com/code4history/MaplatCore#poi-specification-settingpois)
in the MaplatCore README.

### Lifecycle

- See [docs/ui-core-lifecycle.md](docs/ui-core-lifecycle.md) for lifecycle phases and uiHooks.

### API reference

- **API signatures** (release-dependent): see [`docs/api/`](docs/api/)
  (the `<maplat-ui>` element: [docs/api/maplat-ui-element.md](docs/api/maplat-ui-element.md))
- **Conceptual guide** (release-independent): see the
  [Wiki API-Reference](https://github.com/code4history/Maplat/wiki/API-Reference)
- Migrating from the legacy DOM: see
  [docs/api/migration-ui-shadow-dom.md](docs/api/migration-ui-shadow-dom.md)

#### Legacy styles (`src/styles/`)

The SCSS files in `src/styles/` (`ui.scss`, `maplat-specific.scss`, `contextmenu.scss`) are kept **only for backward
compatibility with the legacy `MaplatUi` API**. The UI is drawn by `<maplat-ui>` with its own CSS inside a Shadow DOM,
so these files no longer affect the viewer's appearance and nothing in the package imports them. Since the unification,
the shipped `dist/maplat_ui.css` contains only the OpenLayers CSS (about 5 KB; previously about 494 KB including the legacy
UI CSS), so the legacy SCSS reaches users only as source files bundled through `files: ["src/"]` in `package.json`.
They will be removed in the next major version.

### Development

#### Setup
Clone the repository and install dependencies.

```bash
git clone https://github.com/code4history/Maplat.git
cd Maplat
pnpm install
```

#### Development Server
Start the development server with hot reload.

```bash
pnpm dev
```

Access `http://localhost:5173/` in your browser.

The check page for the `<maplat-ui>` element (on Core's `<maplat-app>`) is
`http://localhost:5173/demo/element.html`. It opens `public/apps/sample.json` by
default, and accepts these query parameters (they are read at startup only):

- `?app=<appID>` — open `public/apps/<appID>.json` instead (sets `app-id`;
  letters, digits, `_` and `-` only). Sample apps:
  - [`outside-pois-sample`](public/apps/outside-pois-sample.json) — POIs outside
    the old map (`/demo/element.html?app=outside-pois-sample`)
  - [`iiif-bibliography-sample`](public/apps/iiif-bibliography-sample.json) —
    the IIIF bibliography table in the map information
    (`/demo/element.html?app=iiif-bibliography-sample`)
  - [`animated-markers-sample`](public/apps/animated-markers-sample.json) —
    animated markers (`/demo/element.html?app=animated-markers-sample`)
- `?cache=1` — turn on the tile cache section of the map information (sets
  `enable-cache`); shown only for maps that can be cached (not for IIIF maps)
- `?pwa` — turn on the PWA (sets `pwa-manifest`)
- `?always-gps` — sets `always-gps-on`

Parameters can be combined, e.g. `/demo/element.html?app=outside-pois-sample&cache=1`.

#### Build

```bash
pnpm build        # Build npm package (dist/)
pnpm build:demo   # Build demo application (dist-demo/)
```

#### Test

```bash
pnpm test         # Run tests (Vitest)
pnpm typecheck    # Run type checks (TypeScript)
pnpm lint         # Run linter and formatter (ESLint/Prettier)
```

Browser end-to-end tests (Playwright, headless) live in `e2e/`. For example, the transformation-shape maps (A: CRS + world file only / B: CRS + TIN with a global world-file extrapolation / C: CRS + TIN with a fan extrapolation, compared against a legacy V2 map) are covered by:

```bash
# First time only: install Chromium (PLAYWRIGHT_SKIP_BROWSER_GC=1 keeps other versions in the shared browser cache)
PLAYWRIGHT_SKIP_BROWSER_GC=1 node_modules/.bin/playwright install chromium

# Run headless (CI=1). The dev server is started by the Playwright config.
CI=1 PLAYWRIGHT_SKIP_BROWSER_GC=1 node_modules/.bin/playwright test e2e/abc-maps.spec.ts
```

Without `CI=1`, Playwright opens a visible browser window in an environment that has a `DISPLAY` (it runs headless only when `DISPLAY` is unset), which takes the keyboard focus. Add `CI=1` when you do not want that.
<!-- release-pinned:end -->

<!-- SECTION 6: Prerequisites -->
## Prerequisites

> Derived from the `engines` field in `package.json` (release-dependent).

- Node.js: v20 or v22 (LTS tested via GitHub Actions)
- pnpm: 12.x (required; `package.json` enforces pnpm, and CI is pinned to 12.x)

### Browser (POI media)

POI media (`media` / `image`, and `<qy-swiper>` in POI templates) is shown with
the bundled Quyuan 2.0 (Chuci 2.0 inside). Depending on the features you use,
it needs the following.

- **WebGL 2** — panorama, 3D model and Gaussian viewing, and automatic
  thumbnails for them.
- **IndexedDB** — a slide without a thumbnail gets an automatic one: the source
  media is fetched and the result is stored in IndexedDB (up to 50 MB). Without
  IndexedDB the thumbnails are just not stored; viewing still works. An image in
  `media` uses itself as its thumbnail, so automatic thumbnails apply to videos,
  YouTube, 3D models, Gaussian and panoramas without `thumbnail`, and to
  template slides without `thumbnail-url`. Write `thumbnail` (`thumbnail-url`)
  on a slide that should not get an automatic thumbnail.
- **`https://i.ytimg.com`** — thumbnails of YouTube slides are fetched from here.

If the page sets a Content Security Policy, allow the following for the features
you use.

- YouTube thumbnails: `https://i.ytimg.com` in `connect-src` and `img-src`.
  Playback uses `https://www.youtube.com` and `https://www.youtube-nocookie.com`
  in `frame-src`.
- Automatic thumbnails: `blob:` and `data:` in `img-src`, and `blob:` in
  `media-src` for videos. The source media is fetched, so add the origins that
  serve your media to `connect-src`.
- Gaussian: `'wasm-unsafe-eval'` in `script-src` and `blob:` in `worker-src`.

See the [Chuci README](https://github.com/code4history/Chuci#content-security-policy)
for details. A page that uses POI templates (`poiTemplate` / `iconTemplate`)
also needs `'unsafe-eval'` in `script-src`, as the MaplatCore README says.

<!-- SECTION 7: Peer Dependencies -->
## Peer Dependencies

Maplat UI depends on the following libraries as peer dependencies. You must
install them manually.

- **OpenLayers (`ol`)** — `^9.0.0 || ^10.0.0` (peer dependency of Maplat
  `@maplat/ui` and MaplatCore `@maplat/core`)

```bash
pnpm add ol
```

If you use Vector Tiles, you may also need Mapbox GL JS or MapLibre GL JS:

- `mapbox-gl`: `^2.0.0 || ^3.0.0`
- `maplibre-gl`: `^5.0.0 || ^6.0.0`

<!-- SECTION 8: Ecosystem / Related Repositories -->
## Ecosystem

Maplat is part of the Maplat ecosystem by [Code for History](https://github.com/code4history).
See the full ecosystem map (8 repositories + product/corporate sites):

📖 **Ecosystem Map** — *(the diagram is currently kept in a private planning
repository; the Sister repositories table below is the public substitute)*

### Sister repositories

| Repository | License | npm | Role |
|---|---|---|---|
| [Maplat](https://github.com/code4history/Maplat) | Apache 2.0 | `@maplat/ui` | Main viewer |
| [MaplatCore](https://github.com/code4history/MaplatCore) | Apache 2.0 | `@maplat/core` | Core library |
| [MaplatTin](https://github.com/code4history/MaplatTin) | Apache 2.0 | `@maplat/tin` | TIN conversion |
| [MaplatTransform](https://github.com/code4history/MaplatTransform) | Apache 2.0 | `@maplat/transform` | Coordinate transform |
| [MaplatEditor](https://github.com/code4history/MaplatEditor) | Apache 2.0 | — | Data authoring tool (desktop) |
| [Chuci](https://github.com/code4history/Chuci) | MIT | `@c4h/chuci` | Multimedia swiper & viewer Web Components |
| [Quyuan](https://github.com/code4history/Quyuan) | MIT | `@c4h/quyuan` | GeoJSON template engine + multimedia viewer Web Components |
| [Weiwudi](https://github.com/code4history/Weiwudi) | MIT | `@c4h/weiwudi` | Service Worker for tile cache |

> MaplatEditor is the data authoring tool used to create the maps and POIs
> that the viewers above render. The Maplat ecosystem is end-to-end:
> author with MaplatEditor, serve with any of the viewer libraries.

<!-- SECTION 9: Nayuta links -->
## Links

| Audience | Link | Purpose |
|---|---|---|
| Project info / features / cases | <https://www.maplat.jp/en/> | Product site |
| Sponsor / business inquiry | <https://www.nayuta-inc.co.jp/en/> | Corporate site (Nayuta, Inc.) |

> Apache-licensed repositories (this one) link to both sites.
> MIT-licensed sister repos (Weiwudi / Quyuan / Chuci) carry no Nayuta link.

<!-- SECTION 10: License -->
## License

Apache License 2.0 — see [LICENSE](LICENSE).

```
Copyright 2019-2026 Kohei Otsuka, Code for History / Nayuta, Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

> **Patent notice**: The Maplat coordinate-transform technology is patented
> in Japan (Patent No. 6684776).

> **Past versions**: Versions before 0.12.2 were distributed under the
> Maplat Limited License 1.1. The license restoration to Apache 2.0 takes
> effect from version 1.0.0-rc1 onward. Earlier versions available on npmjs.com
> remain under their original limited-license terms.

<!-- SECTION 11: Contributors / Sponsors -->
## Contributors

This project exists thanks to all the people who contribute. <!--[[Contribute](CONTRIBUTING.md)].-->
<a href="https://github.com/code4history/Maplat/graphs/contributors"><img src="https://opencollective.com/maplat/contributors.svg?width=890&button=false" /></a>

## Sponsors

Maplat is supported by
<a href="https://www.locazing.com/" target="_blank"><img src="img/locazing.png" width="150"></a>
<a href="https://www.thedesignium.com/" target="_blank"><img src="img/logo_TheDesignium.png" width="150"></a>
<a href="https://www.browserstack.com/" target="_blank"><img src="img/browserstack-logo-600x315.png" width="150"></a>
<a href="https://zender.co.jp/" target="_blank"><img src="img/Zender_logo_y_color.png" width="150"></a>
<a href="https://www.webimpact.co.jp/" target="_blank"><img src="img/webimpact.jpg" width="150"></a>

Thank you to all our backers! 🙏 [[Become a backer](https://opencollective.com/maplat#backer)]
<a href="https://opencollective.com/maplat#backers" target="_blank"><img src="https://opencollective.com/maplat/backers.svg?width=890"></a>

Support this project by becoming a sponsor. Your logo will show up here with a link to your website. [[Become a sponsor](https://opencollective.com/maplat#sponsor)]
