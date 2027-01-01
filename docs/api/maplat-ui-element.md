# `<maplat-ui>` element API signatures

> Release-dependent signatures for the `<maplat-ui>` Custom Element of
> `@maplat/ui`.
> The release these signatures track is listed in the release block of the
> [README](../../README.md#quick-start).
> For the legacy `MaplatUi` class see [`maplat-ui.md`](maplat-ui.md).
> For the `::part()` names and CSS variables see the
> [migration guide](migration-ui-shadow-dom.md).
> For the conceptual guide see the
> [Wiki API-Reference](https://github.com/code4history/Maplat/wiki/API-Reference).

`<maplat-ui>` is the element form of the Maplat viewer ("layer B"). It lays
the viewer — the map title, the two map sliders, the control buttons, the POI
balloon, the dialogs, the toast — over a `<maplat-app>` element ("layer A",
the map itself) and uses **only the public surface** of that element. It
therefore runs on either implementation of `<maplat-app>`: MaplatCore
(`@maplat/core/element`, `implementation: "core"`) and the commercial
MaplatCore-Pro (`implementation: "core-pro"`). Which one it runs on is decided
by the page, by what it imports.

The legacy `MaplatUi` class remains available in the 1.x releases as a
compatibility layer on top of this element; see
[Relationship to the `MaplatUi` class](#relationship-to-the-maplatui-class).

## Getting started

```typescript
import 'ol/ol.css';               // REQUIRED by MaplatCore: OpenLayers CSS
import '@maplat/core/element';    // layer A: registers <maplat-app> (Core; for Core-Pro import its entry instead)
import '@maplat/ui/element';      // layer B: registers <maplat-ui> (side effect)
```

```html
<!-- minimal: reads the setting file apps/morioka.json; the <maplat-app> child is created for you -->
<maplat-ui app-id="morioka" lang="en" enable-share enable-border></maplat-ui>

<script type="module">
  const ui = document.querySelector('maplat-ui');
  ui.poiTemplate = '<h3>{{ name }}</h3>';       // property-only key, passed to the child
  await ui.ready;
  ui.addEventListener('mapChanged', (e) => console.log(e.detail.mapID)); // layer-A event, bubbles through
  console.log(ui.app.currentMapId, ui.currentLang);
</script>
```

```html
<!-- placing the <maplat-app> child yourself (slot="map" is required) -->
<maplat-ui lang="ja" enable-share state-url>
  <maplat-app slot="map" app-id="morioka" map-id="morioka_ndl" transparency="30" north-up="false"></maplat-app>
</maplat-ui>
```

- `@maplat/ui/element` is an ES module entry (`dist/element/index.js`); there
  is no UMD build of the element. It imports `@maplat/core/common` (and,
  lazily, `@c4h/quyuan` for POI media — it bundles `@c4h/chuci` — and `qrcode`
  for the share QR code), so it needs a bundler or an import map. It does **not** import a layer-A
  implementation: the page imports `@maplat/core/element` (or the Core-Pro
  entry) itself. The element does not use OpenLayers; `ol/ol.css` and the
  `ol` / `mapbox-gl` / `maplibre-gl` peer dependencies belong to the layer-A
  implementation (the package also declares them for the legacy class entry).
- The element renders its own parts into a **Shadow DOM (`mode: "open"`)**.
  The map is the light-DOM child `<maplat-app slot="map">`: if such a child
  exists it is used, otherwise the element creates one as its own light-DOM
  child (so page CSS and the layer-A keys written on the child keep working).
  A `<maplat-app>` child without `slot="map"` is not used, and the element
  then creates one more `<maplat-app slot="map">`: the page ends up with **two
  maps**, so always put `slot="map"` on a child you place yourself. The element
  looks for the child **only when it is connected to the document** (not when
  the children change later): to swap the child, remove the element, replace
  the child, and attach the element again. When the element is connected while
  the HTML is still being parsed, it waits for `DOMContentLoaded` before
  looking for the child. The element does not touch the inside of the child.
- The element is the viewer's box. Default style (inside the Shadow DOM):
  `:host { display: block; position: relative; height: 400px; overflow: hidden }`
  and `:host([hidden]) { display: none }`. The font family, the font size and
  the colour are **inherited from the page** (the element sets none of them;
  the size of the controls follows the page font size). The child
  `<maplat-app>` is stretched to fill the box
  (`position: absolute; inset: 0; width: 100%; height: 100%` with
  `!important`), so size the map by sizing `<maplat-ui>`.
- `ready` resolves after the child's `ready`, once the language file is loaded
  and the parts (map list, title, buttons) are assembled. Before that, the
  three state methods (`setShowBorder`, `setHideMarker`, `openMarker`) do
  nothing, `mapsAt` resolves `[]`, and the other four methods work. Property
  writes are accepted at any time.
- Removing the element from the document detaches it from the child (the
  child disposes its map when it is removed as well). Moving it within the
  same task does not detach. `el.remove()` is the standard
  `HTMLElement.remove()`. Re-attaching re-binds the child and yields a new
  `ready` Promise.
- If another implementation has already registered `<maplat-ui>`, the import
  does not redefine it and warns
  (`<maplat-ui> is already defined by another implementation; …`). One layer-B
  implementation per document.
- TypeScript: `import type { MaplatUiElement } from '@maplat/ui/element'` is
  the element class (all keys below). `@maplat/core/common` also exports a
  `MaplatUiElement` interface that holds the layer-B surface only (it has no
  layer-A keys and no `compassAction`).
  `HTMLElementTagNameMap` is **not** augmented, so cast:
  `document.querySelector('maplat-ui') as MaplatUiElement`.
  `MaplatUiElement` is also exported as a **value** (the class itself), for
  example for `instanceof` or `customElements.get("maplat-ui") === MaplatUiElement`.
- Also exported from `@maplat/ui/element`: `MAPLAT_UI_VERSION` (the package
  version), `defineMaplatUi(tagName = "maplat-ui"): boolean` (registers the
  element under a tag name; the import has already registered the default
  tag, so call it with another name, and only when a different layer-B
  implementation holds the default tag — registering the same constructor
  twice, for example under a second name after the import, throws a
  `NotSupportedError`) and the types `CompassAction`, `MaplatMenuItem` and
  `MaplatMenuOptions`.

## Attributes and properties

Every attribute has a camelCase property that reads and writes the **same
value**. Attribute values are interpreted exactly as on `<maplat-app>` (see
[`maplat-app.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#attribute-values)):
boolean attributes are read by **value** (`""`, `"true"` or the attribute's
own name = `true`; `"false"` = `false`; absent = unspecified), numbers by
`Number()`, `""` is unspecified, and assigning `null` to a property removes
the attribute. `pwa-manifest` is the one mixed key: `""`, `"true"` or its own
name = `true`, `"false"` = `false`, anything else is a URL.

The element holds two groups of keys: its own (layer B) and the layer-A keys
it passes on to the child.

### Layer-B keys (attribute-backed)

| Attribute | Property | Type | Default | Startup | Change after startup |
|---|---|---|---|---|---|
| `lang` | `lang` (the HTML global property) | string | resolved, see [Languages](#languages) | no | Loads the language file and redraws the texts (asynchronous; `currentLang` changes at once) |
| `enable-share` | `enableShare` | boolean | `false` | no | Shows / hides the share button, the share row of the help and the QR in the POI balloon; turning it off closes the share dialog |
| `enable-border` | `enableBorder` | boolean | `false` | no | Shows / hides the border button (only when the child `supports("envelopes")`); turning it off also clears the drawn borders (`setShowBorder(false)`) |
| `enable-hide-marker` | `enableHideMarker` | boolean | `false` | no | Shows / hides the hide-marker button |
| `enable-marker-list` | `enableMarkerList` | boolean | `false` | no | Shows / hides the marker-list button (shown only while the map has POIs); turning it off closes the list |
| `enable-memo` | `enableMemo` | boolean | unset (off) | no | Turns on map notes: the memo button (`memo`), and the long press / right-click menu on the map ([Map notes](#map-notes)). Off by default, so a page that does not use it keeps the browser's own right-click menu. Turning it off closes the screens and removes the notes from the map; the saved notes stay on the device |
| `enable-search` | `enableSearch` | boolean | unset (shown when there is at least one location provider) | no | Shows / hides the search button and panel ([Marker search](#marker-search), [Place search](#place-search-location-providers)). `true` always shows it (markers only when there is no provider); turning it off closes the panel and clears the search results |
| `enable-poi-html-no-scroll` | `enablePoiHtmlNoScroll` | boolean | `false` | no | From the next POI balloon opened: an `html` / `url` body gets no inner scroll |
| `presentation-mode` | `presentationMode` | boolean | `false` | no | `true` suppresses the toast shown on `outOfMap` and by the GPS button with `always-gps-on` (a `gps_out` result still shows its toast, and GPS errors still open the dialog) |
| `compass-action` | `compassAction` | `"auto"` \| `"north"` \| `"rotation"` | `"auto"` | no | What the compass button does: `north` = `resetDirection()` (north up), `rotation` = `resetRotation()` (screen rotation 0), `auto` = `north` when the child's `north-up` is `true`, otherwise `rotation`. Another value warns once and counts as `auto` |
| `tap-duration` | `tapDuration` | number (ms) | `3000` (`0` is valid) | no | From the next auto-hide of the controls |
| `tap-ui-vanish` | `tapUiVanish` | boolean | `false` | no | The controls are always hidden while the map is dragged, whatever this key says, and come back `tap-duration` after the map stops. This key decides only whether a **tap** on the map hides them: with `true` a tap hides them (they come back after `tap-duration`, or at the next tap while hidden) |
| `set-document-title` | `setDocumentTitle` | boolean | `true` | no | Whether `document.title` is set to the setting file's `appName` (in the current language) |
| `state-url` | `stateUrl` | boolean | `false` | **yes** | — (reads and writes the state in `location.hash`; see [State URL](#state-url)) |
| `pwa-manifest` | `pwaManifest` | boolean or string | unspecified (PWA off) | **yes** | — (`true` = `./pwa/${appId}_manifest.json`, a string = the manifest URL) |
| `pwa-worker` | `pwaWorker` | string | `./service-worker.js` | **yes** | — |
| `pwa-scope` | `pwaScope` | string | `./` | **yes** | — |
| `app-envelope` | `appEnvelope` | boolean | `false` | **yes** | — (development aid: logs the bounding box of all maps with an envelope once, `This app's envelope is: …`) |

The `enable-*` and `presentation-mode` keys are the former UI-only
`appOption` keys; `tap-duration` and `tap-ui-vanish` are the former layer-A
feature keys (`tapUIVanish` is now `tap-ui-vanish`). `set-document-title` and
`compass-action` are new with the element (`compass-action` is not in the
layer-B key table of the contract; this implementation decides which method
the compass calls).

### Layer-B keys (property-only)

| Property | Type | Startup | Note |
|---|---|---|---|
| `restore` | `Restore` + `showBorder?: boolean`, `openedMarker?: string` | yes | The layer-A keys of `Restore` (`mapID`, `backgroundID`, `position`, `transparency`, `hideMarker`, `hideLayer`) go to the child; `showBorder` and `openedMarker` are applied by the element at startup (with `restore-session` and no `restore`, the saved `showBorder` and `hideMarker` are used instead). Assigning the extension keys after startup warns once and is ignored (`… are read only at startup; the change was ignored (use setShowBorder() / openMarker()).`); the layer-A part is still passed on and follows the child's own rule. With `state-url`, a state in the URL **replaces** `restore` as a whole |
| `appOption` | object | yes | Migration entry: the whole legacy option object. It is passed **as is** to the child's `appOption` (layer-A keys). The element itself reads only `lang` (language resolution) and `appid` / `appId` (the default `pwa-manifest` path) from it; UI keys inside it (`enableShare`, `tapDuration`, …) are **not** applied — give them as attributes. Closes in the next major version |
| `locationProviders` | `MaplatLocationProvider[]` | no | Location providers for search and routes ([Place search](#place-search-location-providers)). Defaults to `[]`. Changing it after startup takes effect at once and clears the search results on screen. Not passed to the child (layer A) |
| `inoApiKey` | string | no | The key of the bundled reference location provider. Only when it is set is the reference provider added after `locationProviders`. **Anyone who views the page can read it**, so pass a publishable key only. Not passed to the child (layer A) |
| `inoApiOrigin` | string | no | The base URL of the reference provider's endpoints. Defaults to `https://lbs.nayuta-inc.co.jp`. Anything other than an absolute `http(s)` URL falls back to the default with a warning |

`locationProviders`, `inoApiKey` and `inoApiOrigin` inside `appOption` have no
effect (like the other UI keys).

### Layer-A keys passed to the child

All keys of `<maplat-app>` can be written on `<maplat-ui>`; the element passes
them to the child. The attribute-backed ones (19): `app-id`, `app-src`,
`map-id`, `transparency`, `no-rotate`, `north-up`, `home-margin-pixels`,
`always-gps-on`, `fake`, `enable-cache`, `restore-session`, `overlay`,
`debug`, `icon`, `selected-icon`, `no-center-marker`, `center-marker-src`,
`hide-outside-pois` (see [POIs outside the map](#pois-outside-the-map)) and
the Pro-only `display-mode`. The property-only ones (12): `setting`,
`restore`, `restoreExtensionKeys`, `googleApiKey`, `mapboxToken`,
`maplibregl`, `mapboxgl`, `uiHooks`, `appOption`, `poiTemplate`, `poiStyle`,
`iconTemplate`. Their meaning, defaults and startup rules are those of
[`maplat-app.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#attributes-and-properties).

`app-src` and `app-id` choose the setting file. See the [trust boundary note](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#attribute-backed-keys) in the `<maplat-app>` documentation.

The rules of the hand-off:

- **The nearer one wins.** A key the child holds itself is never touched by
  the element; only keys the child does not hold are passed. "Held" is judged
  by the child's **attribute** for an attribute-backed key and by the child's
  **property** (`!== undefined`) for a property-only key. For the state keys
  (`map-id`, `transparency`, `display-mode`), which the child writes back to
  its own attributes, "held" is decided when the child is first bound.
- Attribute-backed keys are passed **as attributes**, property-only keys **as
  properties** (this keeps the child's own precedence, property > attribute).
- A key the element passed is remembered: changing it on `<maplat-ui>` later
  passes the new value again, and removing it (or assigning `null`) removes
  it from the child.
- **Mirroring.** When the child writes a state key back (`map-id` on every
  map change, `transparency` once per frame, `display-mode` on Core-Pro) and
  `<maplat-ui>` passed that key **and has the attribute itself**, the element
  copies the new value to its own attribute, so `ui.mapId` stays current. A
  state key that is not written on `<maplat-ui>` is not mirrored (the element
  does not add the attribute); keys the child holds itself are not mirrored
  either — read them from `ui.app`.
- The layer-A startup-only keys are locked by the **child**: writing them on
  `<maplat-ui>` after startup passes the value on, the child warns once and
  ignores it, and `ui.app.appId` keeps the startup value.
- `restoreExtensionKeys` passed to the child always includes `"showBorder"`
  (so `restore-session` restores the border state from `localStorage`).
- Keys the element passed are tied to the child they were passed to. The
  child is looked up only when the element is connected (see
  [Getting started](#getting-started)); if the element is attached again and
  binds a different child, it passes the keys to that child.

The setting file is read **once, by the child**. The element reads
`appName` (title and document title), `lang` (language) and `splash` (splash
image under `img/`) from the child's `appData`. It does **not** read the
feature (presentation) keys from the setting file — `tapDuration`,
`tapUIVanish`, `controls`, `noRotate`, `northUp`, `homeMarginPixels`, … —
give them as attributes or properties (of `<maplat-ui>` or of the child). If
the setting file still holds such a key, the child (MaplatCore) warns once per
key that it is a presentation setting and ignores it. Only the legacy class
path still reads them, with a deprecation warning.

### Startup-only keys of the element

The element locks five keys at startup: `stateUrl`, `pwaManifest`,
`pwaWorker`, `pwaScope` and `appEnvelope`. Once the element has started
(first connection), changing one of them — by attribute or by property — is
**ignored with a warning**, once per key:

```
<maplat-ui>: attribute "state-url" is fixed at startup and cannot be changed after the UI has started; the change was ignored.
```

The property keeps returning the value used at startup. A registered Service
Worker is not unregistered. To change them, replace the element.

The layer-B extension keys of `restore` (`showBorder`, `openedMarker`) are
also read only at startup and warn in the same way when assigned later;
`appOption` is locked by the child, with the child's warning.

## Controls and screens

What the element shows and when. Every item is a `::part()` (names in
parentheses); the main parts are in the
[migration guide](migration-ui-shadow-dom.md).

| Item | Shown | Does |
|---|---|---|
| Map title (`map-title`) | after `ready` | The current map's `officialTitle` / `title` / `label` in the current language |
| Map sliders (`map-slider` `data-kind="base"` / `"overlay"`, `map-slide`, …) | populated after `ready` | Left: the basemaps; right: the historical / overlay maps, in `listMaps()` order. Selecting a card calls `changeMap()`. The current map is marked `map-slide-selected`. `overlay="false"` does not hide the sliders |
| Zoom (`zoom`, `zoom-in`, `zoom-out`) | always; hidden on touch devices | `zoomBy(±1)` |
| Home (`home`) | always | `goHome()` |
| Compass (`compass`) | always | `resetDirection()` or `resetRotation()` per `compass-action`; the needle shows the real-world direction; dimmed when pressing would change nothing |
| GPS (`gps`) | always | `handleGPS()` (toggle; with `always-gps-on` always on). Dimmed while GPS is off |
| Transparency slider (`slider`) | after `ready`, unless the child's `overlay` is `false`; enabled only while a non-basemap is shown | `setTransparency()` (slider value 100 = opaque) |
| Map info (`info`) + dialog (`map-info-modal`) | button after `ready` | Metadata (`map-meta`), licence, the attributions of the displayed maps (`map-meta-attributions`, see [Attributions of the displayed maps](#attributions-of-the-displayed-maps)), the IIIF bibliography table (`map-meta-iiif`, see [IIIF bibliography](#iiif-bibliography)), and the tile-cache section (`map-cache`) when all three hold: the child `supports("tile-cache")`, the child's `enable-cache` is true, and `getMapCacheEnable()` is true for the current map (it is false for a map whose image is delivered by an IIIF Image API service, so the section stays hidden there). The bulk-download button (`cache-fetch`) reads "Cancel download" while a fetch is running. The fetch counts as running until the callback passed to the child's `fetchAllMapTileCacheAsync()` receives a terminal notification (`finish`, `stop` or `canceled`) or the call rejects. When the call resolves does not matter (at the start of the fetch or at its end). If no notification arrives for 30 seconds after the call has resolved, the UI stops showing the fetch as running, and shows it as running again if a `proceed` arrives later |
| Border (`border`) | after `ready`, with `enable-border` and `supports("envelopes")` | `setShowBorder()`; draws the extent of the maps with `setEnvelopes()` (25 colours in `listMaps()` order). Only the extent of the map at the front (centre) of the overlay-map slider is filled, whether a base map or a historical map is shown: switching maps brings the current map to the front, and moving the slider moves the fill to the map at the front |
| Hide marker (`hide-marker`) | after `ready`, with `enable-hide-marker` | `setHideMarker()` |
| Marker list (`marker-list`) + dialog (`marker-list-modal`) | `enable-marker-list` and the map has POIs | Lists the POI layers (`marker-list-layer`) and POIs (`marker-list-poi`); a layer switch toggles `showPoiLayer` / `hidePoiLayer`. It is a two-level accordion: pressing a layer name opens the POIs of that layer (and closes the other layers), and pressing a POI row opens its content (`marker-list-poi-content`) below the row, inside the list. The content is drawn the same way as the POI balloon, without the share buttons. Opening it selects the marker (`selectMarker`); pressing the row again closes it and clears the selection (`unselectMarker`). The content of any other POI in the same layer closes. Closing the list closes every layer and content and clears the selection. When the map has annotation text, the button and the dialog are called "Markers and map text" (otherwise "Marker list"), the annotation layers carry a "Map text" tag, and a marker layer without a name is listed as "Markers". A row of annotation text that has no description has nothing to open: pressing it closes the list and moves the map to the text. While markers are hidden the dialog shows "Markers are hidden" with a "Show markers" button. The POI balloon (`poi-modal`) does not open, and nothing is written to `om:` in the state URL |
| Search (`search`) + panel (`search-panel`) | after `ready`, with `enable-search` (when unset: if there is a location provider) | Searches the markers on the map by name, address and description (on the device only; see [Marker search](#marker-search)). With location providers it also searches places ([Place search](#place-search-location-providers)). The button sits below Home in the top-left column. The panel is not a modal dialog, so the map and the list can be compared |
| Map notes (`memo`) + list (`memo-modal`) + editor (`memo-edit-modal`) | after `ready`, with `enable-memo` | Notes the user puts on the map (see [Map notes](#map-notes)). The button sits at the top of the bottom-right column |
| Share (`share`) + dialog (`share-modal`) | after `ready`, with `enable-share` | See [Sharing](#sharing) |
| About this map (`about`) + dialog (`about-modal`) | the setting file's `about` has a body or a usable link (a `description` alone does not show it) | The app title (`appName`), the short introduction (`description`), the body and the links. For the syntax and the allowed destinations see [`@maplat/core/about`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md) (a subset of Markdown; HTML is shown as text; images only from files delivered with the app). Links open in a new tab. With `pwa-manifest`, the images of the body are loaded ahead and kept, so an app opened once can be read without a connection (without it, images are loaded when the dialog opens). The content is `part="about-body"`. Sample: `demo/element.html?app=about-sample` |
| Help (`help`) + dialog (`help-modal`) | always (the button is there from the start, but the dialog opens only after `ready`) | The help text; the rows for share, border, hide-marker, marker-list, search and map notes appear with the matching `enable-*`. The transparency slider row appears only while the slider is shown; the annotation layer text appears when the setting file has annotations, and the tile cache sentence with `enable-cache`. Near the top, "Finding places and getting directions" (with search) and "Leaving notes" (with `enable-memo`) are short sections; long paragraphs are folded to three lines with a "Read more" button (`help-more`) |
| POI balloon (`poi-modal`, `poi-title`, `poi-body`, `poi-media`) | on `clickMarker` / `clickMarkers` with one POI, `openMarker()` | Name, media (Quyuan slider, `qy-swiper`), address, description; or the POI's `html` / `url`. A POI with `directgo` navigates instead of opening the balloon (only for `http`, `https` and relative URLs; for any other URL it does not navigate and shows the cannot-open-link toast below). The `url` iframe (`poi-iframe`, also in the marker list content) has `sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"` and `referrerpolicy="strict-origin-when-cross-origin"`, so the embedded page cannot move the app page itself to another page. Inside the frame, `alert` / `confirm` / `prompt` / `print` dialogs, `<a download>` downloads, pointer lock, presentation, screen orientation lock, `requestStorageAccess` and PDF display are blocked. In Chromium-based browsers a PDF put directly in `url` is not shown in the frame; open a PDF in a new tab with `directgo` (`blank`). For a same-origin (relative URL) page, the sandbox is not a boundary. The `Referer` sent to a cross-origin embedded page is the origin only (the full URL to the same origin, nothing from https to http). Selects the marker on the map |
| POI menu (`poi-menu`, `poi-menu-item`) | on `clickMarkers` with several POIs | Choose one of the overlapping POIs |
| GPS error dialog (`gps-modal`) | on GPS errors (denied, unavailable, timed out) | Title and message |
| Splash (`splash`), load error (`load-error`) | once at startup (`lifecycle:appdata-ready`); skipped when restoring (`state-url`, `restore`, 2nd `restore-session`, post-ready reattach) or when `map-id` is set | Covers `<maplat-ui>` in translucent white (`rgba(255, 255, 255, .92)`) with `appName`, loading text, and optional `splash` image; shows `load-error` in the same position if startup fails (see [Splash screen](#splash-screen)) |
| Toast (`toast`) | `showToast()` and after copying a share URL | 1.5 s for a short message, longer for a long one (up to 8 s), at the bottom centre of the map frame (or next to the copied control). With a button (`toast-action`, e.g. "Undo") it stays 8 s |
| Out-of-map toast (`toast`) | on `outOfMap` (unless `presentation-mode`), on a `gps_out` result, and when the GPS button is pressed outside the map with `always-gps-on` (unless `presentation-mode`) | 3 s, at the bottom centre of `<maplat-ui>`. Does not close open screens or move focus. The message says what happens: back to the default position, GPS turned off, or just out of map |
| Cannot-open-link toast (`toast`) | when a POI's `directgo` is not an `http`, `https` or relative URL (`javascript:`, `data:`, `blob:`, `file:`, etc.; also with `blank`) | The same toast as the out-of-map toast (3 s, at the bottom centre of `<maplat-ui>`). The message is `app.cannot_open_link` ("This link cannot be opened"). No navigation, no new tab and no balloon. Shown even with `presentation-mode` |

The controls, the transparency slider, the title and the map sliders are the
targets of the auto-hide: they hide while the map is dragged (always) and, with
`tap-ui-vanish`, on a tap on the map; they come back `tap-duration` after the
map stops. The search button follows the same rule, but the search panel is
never hidden (so that it does not disappear while you type or read the results).

### Marker search

With `enable-search`, a search button (`search`) appears in the top-left
column. Pressing it opens the search panel (`search-panel`) and focuses the
field (`search-input`).

```html
<maplat-ui app-id="sample" enable-search></maplat-ui>
```

- **What is searched**: the name, address and description (in the current
  language) of the markers on the map (every layer of `listPoiLayers()`,
  hidden layers included). The input is split at whitespace, and a marker
  matches when every term is found in its name, address or description
  (full-width / half-width and upper / lower case are not distinguished). Name
  matches come first, then address, then description. The rule is that of
  `searchPois` in `@maplat/ui/headless` (one implementation). At most 50
  matches are returned; when that limit is reached the status line says
  "50+ results".
- **How a search is sent**: with Enter or the Search button (`search-submit`).
  Nothing is searched while you type. The Enter that confirms an IME
  composition does not search. Submitting an empty field shows a prompt.
- **What leaves the device**: nothing, unless you pass location providers. The
  search runs on the device only; neither the term nor any marker data is sent
  anywhere (with location providers, the term is sent to them; marker data is
  not. See [Place search](#place-search-location-providers)). Nothing is written to
  the state URL (`om:` and so on) or to `restore-session` either. Result rows
  carry no marker image (fetching one would tell the image host which markers
  matched).
- **Results**: the status line (`search-status`, `role="status"`) shows **one
  total** ("15 results"; the count per group is in each group heading), and
  the list (`search-results`) follows. Beyond 10 rows per group,
  "Show more" (`search-more`) reveals the rest. With no match, the message
  quotes the term.
- **Opening a row**: pressing a row (`search-result`) opens its content
  (`search-result-detail`) right below and selects the marker
  (`selectMarker`; the map moves to it). Pressing it again closes the row and
  clears the selection. "Open marker details" (`search-open-marker`) opens the
  POI popup, like `openMarker()`. A marker on a hidden layer does not appear on
  the map when selected, so its row is labelled "Hidden layer".
- **Closing and clearing**: closing the panel with the close button
  (`search-close`), Esc or the search button keeps the results (the search
  button gets `data-has-results` and a darker colour, a `search-count` badge
  with the number of results on screen, and the count in its `title`). "Clear search results"
  (`search-clear`) sits at the right of the status line (it reads "Clear search
  results and route" while a route is shown).
- **While markers are hidden**: while markers are hidden
  (`setHideMarker(true)`), the panel says why the results are not visible on
  the map and offers "Show markers" (`search-show-markers`).
- **Marks on the map**: the markers that matched are ringed in blue on the map
  so that they can be told apart (the markers themselves are not changed; no
  ring is drawn for markers on hidden layers or without coordinates, and the
  rings follow when a layer is hidden or shown). Pressing
  a ring opens the popup of the marker it surrounds.
- **After a map or language switch**: the same term is searched again on the
  current map in the current language.
- **Narrow screens**: below 600px, and up to 900px on a portrait screen, the
  panel becomes a bottom sheet (as tall as its content, up to 45% of the
  frame). On a landscape screen it stays a side panel, at most `min(340px,
  calc(50% - 90px))` wide. When you select a place, the map moves it to the
  middle of the area the panel leaves visible (measured from the real size of
  the panel). While the sheet is open, the map's attribution box is lifted
  above it (`--maplat-attribution-bottom`). While it is open, the parts it would
  overlap (the map sliders, the transparency slider and the bottom-left and
  bottom-right columns) are hidden. When an on-screen keyboard narrows the
  visible area, the sheet moves up above it (`visualViewport`). The sheet's
  entrance motion stops under `prefers-reduced-motion: reduce`.
- On wide screens the map title is hidden while the panel overlaps it.
- **Touch devices** (`pointer: coarse`): every control in the panel is at least
  44px. The buttons of an opened row sit side by side with an 8px gap
  (`search-detail-actions`). On a short frame (480px or less: an embed, a
  landscape phone) the padding in the panel is tightened so that at least two
  result rows stay visible.
- **Map notes**: with `enable-memo`, the same term also searches the titles and
  texts of your map notes, on the device only (nothing is sent). They form the
  "Map notes" group. Pressing a row moves the map to the note and selects its
  mark; "Open note" (`search-open-memo`) opens the note editor.
- **Many results**: with more than 20 marks on the map, the rings are smaller
  and the pins of provider results are faint (the selected one is not).

To ring the markers it found, the search adds a reserved POI layer (id
`maplat-ui-search`) to the map (the layer goes away when the results are
cleared). The marker list and the marker search leave that layer out. Layer A's
`poi_number` counts these marks too.

### Place search (location providers)

When you pass location providers (the
[`MaplatLocationProvider`](maplat-ui-headless.md#location-providers-search-and-routes)
type of `@maplat/ui/headless`), the same search field also finds places such as
addresses, shops and facilities. A provider is "a bundle of functions that
take longitude/latitude and return longitude/latitude", so you can plug in your
own location API. It is a different thing from the "map provider" that declares
map attributions.

```javascript
const ui = document.querySelector('maplat-ui');
// Your own location API (an id and search are enough)
ui.locationProviders = [
  {
    id: 'my-geocoder',
    async search(query, context) {
      // query: { text, near?: [lng, lat], view?: [west, south, east, north] }; context: { signal, lang }
      return { results: [{ name: 'Sample Station', group: 'landmark', lnglat: [139.53, 36.25] }] };
    }
  }
];
// The bundled reference location provider (added only when a key is given)
ui.inoApiKey = '<publishable key>';
```

- **Registration**: `locationProviders` (an array), `inoApiKey` and
  `inoApiOrigin` are **property-only** (never attributes). Changing them after
  startup takes effect at once and clears the search results on screen. Only
  when `inoApiKey` is set does the element create the bundled reference
  provider (`createInoProvider` of `@maplat/ui/headless`) and add it **after**
  `locationProviders`. A provider whose `id` is malformed or duplicated is
  skipped with one warning (the earlier one stays).
- **When the search is shown**: with `enable-search` unset, the search appears
  when there is at least one provider. `true` always shows it (markers only when
  there is no provider), `false` never shows it. When a provider has `search`,
  the button and the field read "Search places".
- **Sending**: providers, too, are called only on Enter or the Search button —
  never while typing, and not on the Enter that confirms an IME composition.
  The previous search is cancelled.
- **Results**: the "Markers on this map" hits appear at once, and provider
  answers are added as they arrive, grouped by kind (addresses → landmarks →
  shops and facilities → kinds named by the provider → other). The status line
  gives the total (the count per kind is in the group headings). If a result is marked `best`, the map centre moves
  to it (the zoom stays). Rows are labelled "Best match" and, outside the range
  of the current map, "Outside this map".
- **Details**: pressing a row opens the detail text, opening hours, phone,
  website and that result's attribution below it and selects its mark on the
  map (the map moves to it). Items without a value are not shown. Provider
  values are not trusted: names and details are inserted as text, a website
  becomes a new-tab link only when it is an absolute `http(s)` URL, a phone
  becomes a `tel:` link only when it is digits and symbols, and attributions
  go through a narrow allow-list sanitizer.
- **Marks on the map**: results are added to the reserved layer
  (`maplat-ui-search`) as POIs with prefixed ids (`maplat-ui-search-<n>`; blue
  marks. The rings around marker hits are `maplat-ui-search-hit-<n>`). Layer A
  does the coordinate transform and the out-of-range handling as usual
  ([POIs outside the map](#pois-outside-the-map); a result that is not drawn
  because `hide-outside-pois` is on or `overlay="false"` is labelled "not shown
  on the map"). Pressing a result's mark on the map opens that row in the
  search panel instead of the POI popup (the `clickMarker` event still fires
  for these marks; tell them apart by the `namespaceID` prefix).
- **Closing and clearing**: results and marks stay after the panel is closed,
  and the search button shows a badge with the number of results on screen
  (`search-count`). "Clear search results" removes the list, the marks and the
  attributions.
- **Attributions**: the provider's `attributions`, the response's
  `attributions` and the `attribution` / `attributions` of the results on
  screen are put together, the same source is shown once (forms that differ
  only in how they are written count as the same), and they appear (1) at the
  bottom of the panel (`location-attribution`; clamped to two lines, with a
  "Show all" button [`location-attribution-toggle`] only while it is cut off —
  it shows everything, and pressing it again goes back to two lines), (2) in the attribution box at the bottom right of
  the map (layer A's `setExtraAttributions`, owner `maplat-ui-location`) and
  (3) in the attribution row of the map information screen (heading
  "Attribution for search and directions"). On a layer A that cannot add to the map's
  attribution box (`supports("attribution-extras")` is false) they are shown
  in (1) and (3) only, and **provider results are removed from the map when the
  panel is closed** (so that they never stay on the map without attribution).
- **First search**: when the search field first receives focus, providers that
  have `warm` are woken once (no search-related request is made before that).
  After waiting more than 2 seconds, "Searching…" changes to "Preparing the
  search service. The first search may take up to a minute" for providers with
  `warm`, and to "The search is taking longer than usual" for the others.
  Marker hits and the map stay usable while waiting.
- **Failures**: the reason is shown right above the result list in the panel
  (`search-errors` / `search-error`, `role="alert"`). The map, the marker
  search and the other providers keep working.

  | Failure (`code` of `LocationProviderError`) | Text | Next search |
  |---|---|---|
  | `unauthorized` (401) | "Place search is unavailable right now" (no word about the key) | that provider is not called again |
  | `forbidden` (403) | same text | same |
  | `rate-limited` (429) | usage limit reached (worded as the daily or monthly limit when `reason` is given) | if a wait (`retryAfterSec`) was announced, the provider is not called during it and the remaining seconds are shown; otherwise "Search again" (`search-retry`) or the next Enter |
  | `unreachable` (offline etc.) | Offline. Searched the markers on this map only | "Search again" or the next Enter |
  | `timeout`, `failed` | could not complete the search | same |

  The usage-limit and failure texts start with the provider's `name` (current
  language). A provider without `name` (including the bundled reference
  provider) is called "The search service". The reason for a key or site
  failure and the provider's own `message` are not shown on screen; they go to
  `console.warn` only. When no marker matches and a provider has failed, the
  status line says "No markers on this map match: …" (the failure is in the
  line above the list), so a failed provider is not reported as "nothing
  found".
- **What is sent out**:

  | Sent | When | Not sent |
  |---|---|---|
  | The term, the map centre and the visible range | when a search is run with Enter or the Search button (and there is a provider) | marker (POI) data, the settings file |
  | The key (reference provider; `X-Ino-Key` header) | with the search above and the wake-up on first focus | — (the key is never put in a URL) |

  There is one field, so **a term typed to find a marker by name is also sent
  to the providers when there are any** (marker data is not). On a public site
  with private marker names, pass no provider or turn `enable-search` off. The
  map centre and visible range are location data: mention in your page's
  privacy notice that they are sent to the provider. Search terms and results
  are not written to the state URL or `restore-session`.
- **Key**: `inoApiKey` is readable by anyone who views the HTML. Use only a
  publishable key with registered allowed sites (origins) and a usage limit.
  A site that is not allowed gets 403, and going over the limit gets 429.
- **CSP**: if your page has a `connect-src` CSP, add the provider's origin. A
  blocked request ends up as `unreachable` ("Offline").
- **Offline**: the field is shown, the marker search works, and the provider
  part says "Offline". The bundled reference provider is part of the element's
  bundle; no dynamic import and no remote image is used (marks are `data:`
  URLs).

### Routes (directions to a place)

When a provider has `route`, you can get directions to a search result.

- **Entry**: "Get directions to here" (`route-open`) appears at the top of an
  opened row (provider results, and markers whose longitude/latitude is known).
  It is not shown without a provider that has `route`. When the route provider
  is stopped by a key or site failure, the button is shown disabled with the
  reason right below it.
- **Route view**: pressing it replaces the list in the panel with the route
  view (`route`), with "Back to results" (`route-back`) and the destination
  name (`route-title`) at the top. Going back keeps the line, and "Show route"
  (`route-show`) in the row above the list (`route-bar`) returns to the route
  view without asking again.
- **Provider used**: the provider that returned the destination if it has
  `route`; otherwise (also when a marker is the destination) the first provider
  that has `route`.
- **Layout**: the result (duration and candidates) comes right under the
  title; the origin and the mode follow. Changing either scrolls back to the
  result.
- **Origin** (`route-origin`): "Current location" and "Map center when
  searched".
  - "Current location" can always be pressed. **Pressing it starts positioning**
    (the browser's permission prompt comes from this press), shows "Finding
    your location…", and recalculates from the position once it is known. If
    it is denied, times out or is unsupported, the reason is shown in the
    route view (not in a dialog) and another origin can still be chosen. The
    position goes only to the route provider, as the origin.
  - The default is the current location when known, otherwise the map center.
    Opening a row moves the map to the destination, so the first "Map center"
    is **the center at the time the search was submitted**. Choosing "Map
    center" again later uses the center at that moment (unless the map is
    still just sitting on the destination, in which case the first center is
    kept so that the origin never equals the destination).
  - After the map is moved, "Recalculate from the current map center"
    (`route-recenter`) appears (nothing is recalculated on its own).
- **Mode** (`route-mode`): "Walk" (default) and "Bus / train". Only the modes
  in the provider's `routeModes` are shown, and no switch appears when there is
  just one. Every change asks again (the previous call is cancelled).
- **Result**:
  - Summary (`route-summary`): "Walk 12 min · 0.9 km", "Bus / train 34 min ·
    10:05 → 10:39" (missing values are left out).
  - With several candidates (transit plans and direct plans without a vehicle),
    choose from the list (`route-options` / `route-option`, up to 6). The first
    one is selected, and only the selected one is drawn on the map.
  - Legs (`route-legs`): colour swatch, mode, line name, boarding and alighting
    points, minutes.
  - Step-by-step text (`steps`), when present, sits in a closed `details`
    "Show steps" (`route-steps`).
  - With no route: "No route found" (the mode switch stays).
- **Lines on the map**: each leg of the selected route is added with layer A's
  `addLine` (ids `maplat-ui-route-<n>`, style from `routeLegStroke` in
  `@maplat/ui/headless`), on top of a white edge (`ROUTE_CASING_STROKE`, 9px
  wide, ids `maplat-ui-routecase-<n>`) so the line stays readable on old maps,
  light maps and aerial photos. When a route arrives, the whole route (origin,
  destination and line) is fitted into the area the panel leaves visible; it
  is fitted again when you change the candidate or the mode, unless you moved
  the map yourself in the meantime. The origin is drawn as a round mark with a
  small point, different in shape from the destination's pin. Coordinates are passed as `[longitude, latitude]`;
  layer A converts them to the current map and redraws them after a map
  change. Only the element's own lines are removed (`removeLine`; lines your
  page added are left alone).

  | Leg | Colour | Line |
  |---|---|---|
  | Walk | `#1a5fd0` | dotted |
  | Bus | `#b3005f` | solid |
  | Train | `#1c8f4a` | solid |
  | Other | `#7a4fc9` | solid |

  A leg `color` (`#rrggbb`) from the provider is used as is (walking stays
  dotted whatever the colour).
- **Routes that leave a historical map**: the line is drawn where the front
  map's transformation, extended beyond the map, puts it (drawing does not
  fail). Inside the map it fits; the farther outside, the more it drifts from
  the roads of the base map behind (marks of results outside the map stand on
  the base map, so the end of the line and the mark can be apart). When the
  origin or the destination is outside the current map, the route view says so
  (`route-outside-note`). With a base map in front, the line follows the roads.
- **Clearing**: "Clear route" (`route-clear`) removes the line and returns to
  the list. "Clear search results" removes the line too. A new search keeps the
  route (when the destination leaves the list, its mark stays). Closing the
  panel keeps the line, shown by the colour of the search button. On a layer A
  that cannot add to the map's attribution box, **closing the panel removes the
  line as well**.
- **Attribution**: while a route is shown, the provider's `attributions` and
  the route response's `attributions` are added in the same three places as the
  search results' attributions.
- **Waiting and failures**: after more than 2 seconds, "Finding the route is
  taking longer than usual" (the preparing text for providers with `warm`).
  A failure shows its reason inside the route view (`route-error`,
  `role="alert"`) with "Try again" (`route-retry`; key and site failures show
  "Routes can't be looked up right now" only, with no word about the key). The map and the search keep working.
- **What is sent out**: the longitude/latitude of the origin (current location
  or map center) and of the destination, and the mode. **Even when a marker is
  the destination, only its coordinates go to the provider** (not its name,
  address or description). With the current location as the origin, that
  position goes to the provider: mention it in your page's privacy notice.

### Map notes

With `enable-memo`, the user can put notes of their own on the map. It is off by
default.

```html
<maplat-ui app-id="sample" enable-memo></maplat-ui>
```

- **Adding a note**: long-press the map (a finger or pen for about half a
  second; with a mouse, hold the left button, or right-click). A menu with "Add
  a note here" opens at the pressed place; choosing it opens the editor
  (`memo-edit-modal`) with the title (`memo-title-input`) and text
  (`memo-body-input`). "Add note" saves it. A drag, a pinch and a short tap are
  not long presses and still move the map as before. After a long press the map
  does not get the click it would otherwise make: the DOM `click`, and the
  marker clicks `<maplat-app>` raises when the button or finger is let go
  (`clickMarker` / `clickMarkers`, dropped by `<maplat-ui>` until the next press, 2.5 s at most), so no marker bubble or marker menu opens over the memo menu.
  If the hand moves more than 10 px while still pressed, the menu closes. On a
  touch or pen long press the menu items are 44 px tall; the right-click menu is
  unchanged. Without a long
  press — by keyboard, or where a long press is hard — use the memo button, then
  "Add a note at the map center".
- **What a note is**: a title (up to 100 characters), a text (up to 2000) and a
  position as `[longitude, latitude]` (7 decimals), with the times it was made
  and last changed. At least one of title and text is needed; at most 500 notes
  per app. Notes are plain text: they are drawn as text, never as HTML.
- **Where it is saved**: only in the `localStorage` of this browser on this
  device, under `maplat-memo:v1:<app-id>` (`sample` when `app-id` is unset, and then the
  notes of every app without an `app-id` on the same origin mix: set `app-id`;
  `enable-memo` without it logs one console warning), so
  every app keeps its own notes. **Nothing is sent anywhere**: not the notes, and
  not the positions; they are not written to the state URL or `restore-session`
  either. When the device cannot save (private browsing, quota), the notes work
  in the page and the screen says they will be lost when it is closed (export
  them to keep them). Notes changed in another tab are picked up.
- **On the map**: the notes are drawn as orange markers in a reserved POI layer
  (`maplat-ui-memo`) that is added to the map when it is shown and removed when it
  is hidden. It is separate from the markers of the page: it is left out of the
  marker list and the marker search, and its switch ("Show on map", in the list)
  does not touch the page's layers. The switch is saved, so the choice survives a
  reload. Adding a note while the switch is off turns it on. (The "hide markers"
  button hides every marker on the map, the notes included.)
- **The same place on every map**: the position is a longitude/latitude, never a
  map coordinate. `<maplat-app>` converts it for the map being shown, so the note
  stays at the same real-world place when you switch between a historical map and
  a modern one. A note outside the range of a map follows the same rule as the
  page's markers (`hide-outside-pois`).
- **Editing, deleting**: pressing a note's marker (or its row in the list) opens
  the editor ("Save changes"). "Delete note" asks for confirmation with the
  note's title; "Delete all notes" (inside "Export, import and delete all") asks with
  the number of notes. Deleting a single note can be undone with "Undo" (next to
  the "Deleted" message in the list, or in the toast when the list is closed);
  deleting all notes cannot. In the editor, "Move to the map center" sets the note's
  position to the center of the map (saved with "Save changes"). If the title or text
  was changed, a press on the dark area does not close the editor, and Esc, the close
  button and "Cancel" ask "Discard this unfinished note?" first. After saving, focus
  moves to the saved row; after deleting, to the next row (then the previous row,
  then the add button). Where a note overlaps a marker of the page, pressing the
  place opens the usual choice menu with the note in it.
- **From search results**: with `enable-memo`, an opened row of the search panel
  (a result of a location provider, or a marker hit; the marker needs a known
  longitude/latitude) has "Add to notes" (`part="search-add-memo"`), above the row's
  text and next to "Get directions to here". It adds a note whose title is the
  result's name (the address when the name is empty), whose text is the address, the
  kind of the result and, at the end, one "Attribution:" line per attribution (provider,
  response and result attributions, HTML removed, duplicates joined; the text is cut
  before the source lines when it would pass 2000 characters), and whose position is
  the result's longitude/latitude. A toast says the note was added and the button
  turns into a disabled "Added to notes"; the note's mark appears on the map (the
  notes layer is switched on if it was off). The same result is not added twice: a
  note with the same title and the same position (to 7 decimals) counts as the same,
  and a toast says it already exists. At 500 notes nothing is added and the toast
  gives the limit; the button stays enabled. Without `enable-memo` the button is not
  shown. Nothing is sent anywhere.
- **The list**: the memo button opens it. Each row has the title, the first
  lines of the text, the time, "Edit" and "Show on map" (centres the map on the note,
  turns markers back on if they were hidden, and closes the list). With more than 10
  notes, a filter field narrows the rows by title and text. When the notes cannot be
  saved on this device, the reason stays above the list. While markers are hidden
  the list (and the marker list) show "Markers are hidden" with a "Show markers"
  button, as the search panel does; adding a note also turns markers back on.
- **Export and import**: "Export notes (JSON)" downloads
  `maplat-memos-<app-id>-<date>.json`
  (`{ "format": "maplat-memos", "version": 1, "memos": [...] }`). "Import notes
  (JSON)" merges a file into the notes of this app (a note with the same id is
  replaced). A file that is not valid JSON, is not a memo export, has a newer
  version, is too large or has more than 500 notes is **refused as a whole** and
  the notes do not change; single entries that are malformed (bad position, empty,
  bad id) are skipped and counted in the message.
- **Parts**: `memo` (button), `memo-modal`, `memo-title`, `memo-close`,
  `memo-visible`, `memo-visible-switch`, `memo-add-center`, `memo-status`,
  `memo-empty`, `memo-items`, `memo-item`, `memo-item-main`, `memo-item-edit`,
  `memo-item-show`, `memo-notice`, `memo-hidden-notice`, `memo-show-markers`,
  `memo-undo`, `memo-filter`, `memo-filter-none`, `memo-more`, `memo-to-file`,
  `memo-from-file`, `memo-clear`, `memo-edit-modal`, `memo-edit-title`,
  `memo-edit-close`, `memo-form`, `memo-title-input`, `memo-body-input`,
  `memo-position`, `memo-move-center`, `memo-error`, `memo-discard`,
  `memo-discard-yes`, `memo-discard-no`, `memo-save`, `memo-cancel`,
  `memo-delete`. The marker list has `marker-list-hidden-notice` and
  `marker-list-show-markers`; the toast has `toast-action` (the "Undo" button). The
  menu is the common `poi-menu`.
- **Without the element**: `@maplat/ui/headless` exports `createMemoStore` and the
  helpers behind this screen ([Map notes](maplat-ui-headless.md#map-notes)).

### Annotation layers

Annotation layers put text of the map author's — translations of place names, short
explanations — on the map. They are **written by the author in the app's setting
file** (the `annotations` key) and delivered with the app; they are not the user's
notes (that is [Map notes](#map-notes), which stay on the user's device). They are
separate from the POI layers (`pois`): drawn as text instead of pins, and switched
on and off on their own. Nothing to enable: an app without `annotations` is
unchanged. Reading the setting file is `<maplat-app>`'s job; `<maplat-ui>` only
reads `annotations` from the app data it exposes (unknown keys are kept).

```json
{
  "annotations": [
    {
      "id": "translation",
      "name": { "ja": "地名の翻訳", "en": "Place name translations" },
      "minZoom": 15,
      "color": "#7a1f1f",
      "size": 15,
      "items": [
        { "text": { "ja": "見本城跡", "en": "Sample Castle Ruins" }, "lnglat": [139.5321, 36.2493] },
        {
          "text": { "ja": "見本神社", "en": "Sample Shrine" },
          "lnglat": [139.536, 36.251],
          "desc": { "ja": "架空の神社です。", "en": "A fictional shrine." }
        },
        { "text": { "ja": "見本\n商店街", "en": "Sample\nShopping Street" }, "lnglat": [139.53, 36.2468], "minZoom": 16 }
      ]
    },
    {
      "id": "old-map-note",
      "mapID": "tatebayashi_ojozu",
      "hide": true,
      "items": [{ "text": "古地図の上の注記", "x": 3698, "y": 1165 }]
    }
  ]
}
```

A complete sample is `public/apps/annotation-sample.json` (open the check page
with `?app=annotation-sample`). The place names are fictional. For a crowd of 3,000
labels (the upper limit) open `?app=annotation-sample-3000`.

- **Layer** (`annotations[]`): `id` (required; letters, digits, `_` and `-`, up to
  43, unique), `name` (a string or `{ "<lang>": "…" }`; shown in the marker list;
  without it the list says "Map text" in the app's language), `items` (required),
  `mapID` (show only while this map is displayed; **required for items placed by
  `x` and `y`**), `hide: true` (hidden at first), `minZoom` / `maxZoom` (see
  below), `color` (`#rgb` or `#rrggbb`, default `#2a2a2a`), `size` (text size in px,
  10 to 32, default 14). Up to 20 layers, **1,000 items per layer and 3,000 items in
  all**; the rest are ignored (with a one-time console warning).
- **Item** (`items[]`): `text` (required; a string or a value per language; up to
  200 characters; `\n` makes a new line, up to 4 lines; a line longer than 40
  characters is wrapped, up to 8 lines in all; markup in it is shown as text), a
  position (**either** `lnglat: [longitude, latitude]` **or** both `x` and `y`,
  which are passed to `<maplat-app>` unchanged, like the `x` and `y` of a POI; they
  need the layer's `mapID`; `0` is fine — a position outside the map image is simply
  not drawn),
  `desc` (optional explanation, a string or per language, up to 2000 characters;
  **the same sanitized HTML as the `desc` of a POI**: allowed tags such as `<b>` and
  `<a>` stay, `<script>`, event attributes and `javascript:` do nothing, and a line
  break becomes `<br>`), and `minZoom` / `maxZoom` of its own.
- **Languages**: `text`, `desc` and `name` are chosen like any localized value of
  the app: the current language, then `en`, then the first non-empty one
  (`pickLocalized`). Switching the language (the `lang` attribute) redraws the text.
- **Zoom range**: `minZoom` / `maxZoom` are the Web Mercator zoom of the viewpoint
  (`mercZoom`, ends included); an item is shown when both its layer's and its own
  range hold. Leave them out for no limit. `<maplat-app>` does the test, so
  crossing a limit shows or hides the text without `<maplat-ui>` doing anything.
- **How it is drawn**: each layer is handed to `<maplat-app>` as a **text layer**
  (the `text-layer` feature: `setTextLayer`, `removeTextLayer`, `showTextLayer`,
  `hideTextLayer`, `listTextLayers`, the `clickText` event and the
  `state.hideTextLayer` key) under the reserved id `maplat-ui-annotation:<id>`,
  once per layer: when the map is ready, when the language changes and when the
  setting file is replaced — not when the view moves or the map is switched.
  `<maplat-app>` draws the text (white outline, a light plate, a small dot at the
  exact position so the text sits just above the point), converts the position for
  the map being shown, shows a layer only while its `mapID` map is displayed, and
  **drops the labels that overlap: the one written first wins** (the layer written
  first, then the item written first). Text layers are not POIs: they are not counted
  as markers and do not appear in `listPoiLayers()` or `state.hideLayer`. The map
  text is plain text, never HTML. The setting file is validated: wrong entries are
  dropped with a one-time console warning each (`[maplat-ui] annotations[0].items[2]…`).
  **With a `<maplat-app>` that has no `text-layer` feature** (`supports("text-layer")`
  is false), no label is drawn and the console says so once; everything else works
  as before.
- **Switching**: the layers are in the marker list (`enable-marker-list`), after the
  POI layers, with a "Map text" tag (`part="marker-list-layer-kind"`) and a switch of
  their own (`showTextLayer("maplat-ui-annotation:<id>")` / `hideTextLayer(…)` do the
  same). They do not touch the POI layers. `<maplat-app>` keeps the hidden state
  (also across language changes, zoom changes and map switches) and it is written
  to the state URL as `ht:` — the `id`s of the hidden annotation layers without the
  reserved prefix, joined by `,` (for example `#!s:old1/…/ht:translation,guide`).
  A layer with `hide: true` that the user turns on is **not** recorded in the state
  URL (only hidden layers are), so reopening the URL hides it again. **The "hide
  markers" button does not hide annotations** (they are not markers): use the switch
  of the layer.
- **Pressing a label**: only an item with `desc` can be pressed (`clickable`); it
  opens the usual bubble with the text as its title and `desc` as its body (the
  bubble has no share buttons: copy, X, Facebook, QR). A label without `desc` is not
  there for a click: a click on it is a click on the map (`clickMap`). In the marker
  list a row without `desc` has no arrow and pressing it only moves the map to the
  label (into the label's zoom range if it is outside).
- **Texts**: the default layer name and the tag (`annotation.layer_name`,
  `annotation.badge`) come in 11 languages.
- **Without the element**: `@maplat/ui/headless` exports `parseAnnotations`
  ([Annotation layers](maplat-ui-headless.md#annotation-layers)).

### Animated markers

Write the key `iconAnimation` on a marker or on a POI layer and the markers move.
`<maplat-app>` draws them (feature `icon-animation`); `<maplat-ui>` needs no attribute or
property, and the values in the app's setting file or in a POI file are passed through.

```json
{
  "pois": {
    "event": {
      "name": "Events now on",
      "iconAnimation": "pulse",
      "pois": [
        { "name": "Reception", "lnglat": [139.53, 36.24], "iconAnimation": { "type": "ripple", "color": "#c0392b" } },
        { "name": "Main bailey", "lnglat": [139.54, 36.24], "iconAnimation": { "type": "bounce", "when": "selected" } },
        { "name": "Closed", "lnglat": [139.55, 36.24], "iconAnimation": false }
      ]
    }
  }
}
```

- **Kinds**: `"pulse"` (the size pulsates), `"ripple"` (a ring spreads from the foot of
  the marker), `"bounce"` (the marker hops) and `false` (does not move). The value on a
  marker wins over the value on its layer.
- **Frame-by-frame pictures**: with
  `{ "type": "sprite", "width": 40, "height": 48, "frames": 8, "fps": 10 }` the marker's `icon` is read as
  one picture holding 8 frames of 40 × 48 px side by side, and the frames are played in turn (write
  `"columns"` when the frames are laid out in several rows). A picture whose size does not match the frames is
  drawn as one ordinary picture. The marker list and
  the menu of overlapping markers show the first frame.
- **Only while selected**: with `"when": "selected"` the marker moves only while it is
  selected, whether it was pressed on the map or its row was pressed in the marker list or
  in the search results.
- **When it stops**: markers do not move when the user's device asks for reduced motion.
- All the keys of the values, how the value is chosen and how malformed values are treated are described under
  "Animated pins" in
  [`docs/api/maplat-app.md` of MaplatCore](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#animated-pins-feature-icon-animation).

The sample is `public/apps/animated-markers-sample.json` (open the check page with
`?app=animated-markers-sample`).

### POI media and templates

The POI media (`media` / `image`) is shown with the Quyuan slider
(`<qy-swiper>` / `<qy-swiper-slide>`, part `poi-swiper`). The element loads
`@c4h/quyuan` the first time it shows media, or the first time a POI's `html`
contains a `<qy-swiper>` after sanitizing. Quyuan registers the bundled Chuci
elements (`cc-swiper`, `cc-viewer`, …) only when they are not registered yet, so
`cc-swiper` stays available to pages that used it. If the page has already
registered another version of Chuci, the `cc-viewer` inside `qy-viewer` is the
page's version.

When a medium has no `type`, it is decided from the extension of `src`: first
without `?…` and `#…`, then, if that does not tell, from the end of `src`.

| Extension etc. | Kind |
|---|---|
| A YouTube URL | `youtube` |
| `mp4`, `webm` | `video` |
| `glb`, `gltf`, `obj` | `3dmodel` (give the material of an `obj` in `material-url`; glTF compressed with Draco or KTX2 cannot be read) |
| `splat`, `ply` | `gaussian` |
| Anything else | `image` (write `type: "panorama"` for a panorama) |

A POI template (`poiTemplate`, Nunjucks syntax) can write the same slider. It is
drawn inside the POI's `html` (part `poi-html`) with the same height and colour
variables as the media slider. Boolean attributes such as `has-thumb` are
written without a value. The attributes that remain after sanitizing are listed
in the `@maplat/core` documentation (`docs/api/maplat-app.md`, POI templates).

```html
<qy-swiper has-thumb>
  {% for p in photos %}
  <qy-swiper-slide image-url="{{ p.src }}" image-type="image" caption="{{ p.caption }}"></qy-swiper-slide>
  {% endfor %}
</qy-swiper>
```

The template is also applied when the POI is opened, so the same body appears
whether it is opened from the marker, `openMarker()`, the marker list, or the
state URL (`@maplat/core` 1.3 or later).

### Splash screen

- **When it appears**: Shown once at startup when the settings JSON arrives (`lifecycle:appdata-ready`; while waiting for that file, the splash stays hidden). It is skipped when restoring a previous state (`state-url`, `restore`, the second and subsequent runs of `restore-session`, or reattaching the element after `ready`) and when `<maplat-ui>` carries a `map-id` attribute (so embedded single-map views do not flash the app splash on every load). If the element is detached and reattached before `ready` settles, it is shown again once.
- **When and how it hides**: Hides with a 150 ms opacity fade once both the minimum display time and `ready` have completed (`prefers-reduced-motion: reduce` hides immediately without fading; tile loading is not awaited).
  - **With a `splash` image**: Fetches the image with `fetchpriority="high"`, reveals the image box only after `load` (preventing title/text jumps), and keeps the splash open for at least **1000 ms** after `load`, waiting at most **3 s** after `ready` for an unready image before hiding the image box and continuing. On `error` (e.g. 404), hides the image box and falls back to the no-image minimum time.
  - **Without an image**: If preparation finishes within **300 ms**, the splash is skipped completely; otherwise it appears at 300 ms and stays visible for at least **600 ms**.
- **Content and layout**: Stacks `appName` (18 px bold; row hidden when empty; wrapped up to 3 lines even without word breaks; `textContent`), the loading text (fixed 14 px), and the `splash` image (`alt=""`). The image scales inside `<maplat-ui>` with `object-fit: contain` without upscaling small images. Both title and loading text are always rendered in the same resolved `currentLang` and redrawn together on `lang` changes and `lifecycle:appdata-ready`.
- **Translucency and colors**: The default `rgba(255, 255, 255, .92)` background intentionally lets the preparing map show faintly underneath to indicate progress. Text colors are fixed dark (`#222` / `#555`) so pages with white text on a dark theme stay readable.
- **Interaction and accessibility**: While preparing (until `ready` settles or fails), sets `aria-busy="true"` on `<maplat-ui>`. While the splash is visible, announces loading once via a persistent live region and marks background UI controls and the child `<maplat-app>` as `inert` to block pointer, wheel, and keyboard input.
- **Startup failure**: If `ready` rejects (including when fetching the settings file fails before the splash appears), the splash is hidden and `load-error` (`load-error-message`, `role="alert"`) appears in the same position while keeping background controls `inert`.
- **`splash` value**: In addition to relative filenames under `img/`, the `splash` setting accepts `../` paths outside `img/` and `https://…` absolute URLs as author-configured values. Point to a bundled image when supporting offline use.

### HTML written by the map author

The POI `desc`, the map metadata, the attribution (`attr`) and the `text` of a
menu item are sanitized and inserted into the same Shadow DOM as the parts of
`<maplat-ui>`. Class names that the element's own CSS uses (`modal`, `splash`
and so on, compared case-insensitively) are removed from the `class` attributes
in this HTML, so the styles of the element's parts do not apply to it. Other
class names, the elements, the links and the text are kept as written. The
POI's `html` is drawn in its own Shadow DOM (part `poi-html`) and is not
affected.

### POIs outside the map

The child draws a POI that lies outside the historical map on the background
map, with the same icons as an inside POI (see
[POIs outside the map](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#pois-outside-the-map)
in `maplat-app.md`). `<maplat-ui>` adds no code of its own for it:

- **Pressing an outside pin opens the POI balloon** (`poi-modal`), the same
  screen as an inside POI, because the child reports the press with the same
  `clickMarker` / `clickMarkers` events.
- With `state-url`, the opened POI is written to the URL as `om:<id>` and
  opening that URL opens the same balloon again, also for an outside POI.
- A point that the paper covers never presses a background pin, whatever the
  transparency is.

Drawing is on by default. `hide-outside-pois` turns it off; it can be changed
after startup and redraws the markers. There are four ways to give it, and all
of them set the same field of the child:

| Way | How |
|---|---|
| Attribute | `<maplat-ui hide-outside-pois>` (passed to the child like the other layer-A keys) |
| Property | `ui.hideOutsidePois = true` |
| `appOption` property | `ui.appOption = { hideOutsidePois: true }` before the element starts (startup only) |
| `MaplatUi` class | `MaplatUi.createObject({ appid: "…", hideOutsidePois: true })` (startup only; the option is passed to the child as part of `appOption`. To change it later, set `hideOutsidePois` on the element) |

### Attributions of the displayed maps

The map information dialog shows the **full attribution text** of every map it
displays at that moment: the background map (basemap), an overlay map in front
of it, and the map behind when the front map is a historical map. Nothing is
clamped to two lines the way the attribution box at the bottom right of the map
is. Each map gets its own heading (its title in the current language) and its
entries, in the same top-to-bottom order as that box. The row is
`::part(map-meta-attributions)` (the cell `part="map-meta-attributions"` of the
metadata table).

Each entry comes from one of two places: the map's `attr` in its map data (the
same text as the "Map image attribution" row of a historical map), and the
credits the provider declares at runtime. The provider-declared credits are
read from the child `<maplat-app>` element — `app.providerAttributions`, one
group per map (the Google Map Tiles API copyright, a TileJSON `attribution`,
and so on) — and the element's `attributionChanged` event updates just that
cell while the dialog is open. Text that did not change is not redrawn, and
focus on a credit link stays on the matching link of the new text (or stays
inside the dialog when there is no match). A map with neither source gets no
heading, and when no displayed map has any text, the row is left out entirely
(no "none" placeholder).

### IIIF bibliography

A map whose map data holds an `iiif` section with copied metadata (written by
MaplatEditor from an IIIF Presentation manifest) can show that metadata as a
table at the end of the map information dialog. The table is shown only when
the setting file asks for it on the map's entry in `sources[]`:

```json
{ "mapID": "my_iiif_map", "iiifMetadata": "all" }
```

Without `iiifMetadata`, with `"hidden"`, or with any other value, the table is
not shown (the default is `"hidden"`; the child decides it and reports it as
`getMapMeta(mapID).iiif.display`). The keys copied into the regular metadata
(`title`, `attr`, …) are shown in their usual rows either way.

The table (`map-meta-iiif`) holds:

- the entries copied from the manifest (`iiif-manifest`) and from the canvas
  (`iiif-canvas`), each under its own heading and in the copied order; a group
  with no entries is left out;
- when the copy time is known, `copiedAt` as written (`iiif-copied-at`);
- a link to the manifest (`iiif-manifest-link`, opened in a new tab) when its
  URL is an absolute `http(s)` URL.

Labels are inserted as text. Values are inserted as HTML after the IIIF
sanitizer of `@maplat/core/common` (`sanitizeIiifHtml`), which keeps simple
formatting such as `<br>` and links and removes images, scripts and event
handlers. The viewer never fetches the manifest: the table shows only the
values copied into the map data.

## State (read-only properties)

- `ready: Promise<void>`
  - Resolves when the viewer is ready (see [Getting started](#getting-started)).
    Rejects if the child's `ready` rejects. A new Promise is created when the
    element is re-attached (the child is looked up again at that point).
- `implementation: "ui" | "ui-pro"`
  - The implementation name (`"ui"` for this package).
- `version: string`
  - The implementation's version (`@maplat/ui`'s version, `MAPLAT_UI_VERSION`).
- `app: MaplatAppElement | null`
  - The child `<maplat-app>` in use (its public surface only). `null` before
    the child is found or created.
- `currentLang: string`
  - The resolved language (see [Languages](#languages)).

## Methods (`MAPLAT_UI_METHODS`)

The 8 public methods. Before `ready`, `setShowBorder`, `setHideMarker` and
`openMarker` do nothing, `mapsAt` resolves `[]`, and `translateText`, `t`,
`getShareUrl` and `showToast` work.

- `translateText(fragment?: Localized): string | undefined`
  - Picks the `currentLang` value from a localized string
    (`"text"` or `{ ja: "…", en: "…" }`): the current language → `en` → the
    first non-empty language. `undefined` for `null` / `undefined`.
    (The former `MaplatUi.translate`; renamed so as not to clash with
    `HTMLElement.translate`.)
- `t(key: string, option?: object): string`
  - A UI string by key (`"control.zoom_in"`, `"html.share_title"`, …) in the
    current language, with `{{name}}` interpolation from `option`. Unknown keys
    return the key. Until the language file is loaded, the built-in dictionary
    (`ja`, `en`) answers.
- `setShowBorder(flag: boolean): void`
  - Shows or hides the extent of the maps (`setEnvelopes()` on the child;
    nothing is drawn on a child without `supports("envelopes")`). Written to
    the state as the extension key `showBorder` (so `updateState`,
    `restore-session` and the state URL `sb:` carry it).
- `setHideMarker(flag: boolean): void`
  - `hideAllMarkers()` / `showAllMarkers()` on the child (the child's state
    `hideMarker` is the truth; the state URL `hm:` follows).
- `openMarker(id: string): void`
  - Opens the POI balloon for the marker `id` (`getMarker(id)` on the child).
    Nothing happens for an unknown id. (The former `handleMarkerActionById`.)
- `mapsAt(point: LngLat, threshold = 10): Promise<string[]>`
  - The mapIDs of the maps whose envelope contains `point`
    (`{ longitude, latitude }`), smallest first. The current map is excluded,
    and so is a map whose envelope area is `threshold` times the viewport area
    or more (nothing is returned when the viewport corners cannot be
    converted). Computed from `getViewExtent()` and `getMapEnvelope()` of the
    child. (The former `xyToMapIDs(xy, threshold)`, which took map
    coordinates.)
- `getShareUrl(type: "app" | "view"): string`
  - `"app"`: `location.href` without query and hash. `"view"`: the current
    URL, after writing the current state into it when `state-url` is on.
- `showToast(message: string, target?: HTMLElement): void`
  - Shows `message` for 1.5 s inside the Shadow DOM: centred on `target` when
    given, otherwise at the bottom centre.

Any member of the element class that is not listed in this document is
internal (it serves the `MaplatUi` compatibility layer) and may change without
notice.

On MaplatCore-Pro the page can call the child's Pro-only methods through
`ui.app`, for example `ui.app.setDisplayMode(…)`; check
`ui.app.supports("display-mode")` first (MaplatCore does not define them).

## Events (`MAPLAT_UI_EVENTS`)

| Event | `detail` | When |
|---|---|---|
| `uiReady` | `{}` | Together with the resolution of `ready` (`bubbles: true`, `composed: false`) |
| all layer-A events (`mapChanged`, `changeViewpoint`, `clickMarker`, `lifecycle:*`, …) | those of [`maplat-app.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.md#events-maplat_app_events-element_own_events) | Dispatched by the child and **bubbling through** `<maplat-ui>` (the element does not re-dispatch them); listen on `<maplat-ui>` or on `ui.app` |

The element dispatches no other public event.

## Appearance (`::part()` and CSS variables)

The parts live in the Shadow DOM, so page selectors do not reach them; style
them with `maplat-ui::part(name)` and the CSS variables. The mapping from the
legacy class names, the list of parts and the CSS variables are in the
[migration guide](migration-ui-shadow-dom.md) (it lists the main
parts only); the source of truth for the part names is
`src/element/maplat-ui.ts`, `src/element/slider.ts`, `src/element/search.ts`
`src/element/search-places.ts` and `src/element/search-route.ts` (`search-*`, `location-attribution`, `route-*`), `src/element/memo.ts` (`memo-*`), `src/element/share.ts`
(`qr-code`) and `src/element/poi-html.ts` (`poi-html`, `poi-iframe`).
The three variables are `--maplat-poi-media-theme-color` /
`--maplat-poi-media-navigation-color` (the colours of the POI media swiper,
default `#007aff`), `--maplat-envelope-color` (the default colour of the
dashed frame on the map-slider cards while borders are shown; a card that has
an extent always carries a per-map colour set by the element, which wins, so
a value set by the page is not visible in the current release — see the
migration guide) and `--maplat-ui-control-gap` (the gap between the control
buttons in the top-left, bottom-left and bottom-right columns, default `7px`;
the same value is used on touch devices). When the element is 420px high or
less, the bottom-right and bottom-left columns wrap into two columns so that the
buttons never overlap each other or the compass; when the bottom-right column
wraps, the element sets `--maplat-attribution-right` and
`--maplat-attribution-max-width` on the child map so that its attribution moves
to the left of the buttons. The child map is styled as
`maplat-ui > maplat-app` (its inside is the layer-A DOM).

```css
maplat-ui { width: 100%; height: 100vh; --maplat-poi-media-theme-color: #a00; }
maplat-ui::part(zoom), maplat-ui::part(home), maplat-ui::part(gps) { background: rgba(0, 0, 0, 0.75); }
maplat-ui::part(map-slide-selected) { outline: 2px solid #a00; }

/* Dark background example for the splash screen */
maplat-ui::part(splash) { background: rgba(17, 17, 17, 0.92); }
maplat-ui::part(splash-title) { color: #f5f5f5; }
maplat-ui::part(splash-loading) { color: #ccc; }
```

## Languages

The UI texts exist in 11 languages: `de`, `en`, `es`, `fr`, `id`, `ja`,
`ko`, `th`, `vi`, `zh`, `zh-TW`. The language is resolved in this order
(`currentLang`):

```
lang attribute of <maplat-ui>  >  appOption.lang  >  the setting file's lang  >  the browser language  >  "en"
```

The element reads only its **own** `lang` attribute; `<html lang>` and other
ancestors are not inherited. `lang` is a layer-B key: it is not passed to the
child (the child keeps its own setting-file `lang`). `currentLang` is that
value with `zh-hk` / `zh-hant` turned into `zh-TW`; the language **file** is
looked up case-insensitively, an unknown region falls back to its base
language (`en-US` → `en`), and an unknown language to `en`.

Each language file is loaded with a dynamic `import()` when first needed (one
chunk per language). Until it is loaded, the built-in `ja` / `en` strings are
shown; a language that fails to load falls back to English with a warning.
Changing `lang` after startup redraws the texts, the title, the open dialogs
and the open balloon in the new language.

## Sharing, state URL and PWA

### Sharing

With `enable-share`, the share button opens a dialog with the app URL
(`getShareUrl("app")`) — copy to clipboard, X, Facebook, and a QR code
(`share-qr-app`) — and, when `state-url` is on, the URL of the current view
(`getShareUrl("view")`, `share-qr-view`). With `enable-share` **and**
`state-url`, the POI balloon also shows the QR code of the current view
(`poi-share`, `poi-qr`), which includes the opened POI. The QR encoder is
loaded on first use. Under the heading of the view URL, a note (`share-note`) says
that only the map type and the place being viewed are shared, and names what is
not included: search results, routes (only when route search is available) and map
notes. A feature that is not available in the page's settings is not named, and the
note is hidden when none is.

### State URL

With `state-url`, the element keeps the viewer state in `location.hash`, in
the same format as the legacy UI, so a URL made by one can be opened by the
other and by any Core / Core-Pro × UI combination:

```
#!s:<mapID>/b:<backgroundID>/t:<transparency>/x:<x>/y:<y>/z:<zoom>/r:<rotation>/sb:1/hm:1/hl:<hidden layers>/ht:<hidden annotation layers>/om:<opened POI>
```

- At startup the state in the URL is read and passed to the child as its
  `restore`: it is **stronger** than `restore`, `map-id` and `transparency`
  given to the element. The resulting map and transparency are mirrored to
  the element's own attributes only for the keys written on `<maplat-ui>`.
  If the child holds `restore` itself, or was created before the element
  could pass it, the state is applied with `changeMap()` after `ready`.
- A `hashchange` (back / forward, editing the URL) moves the viewer to that
  state.
- The URL is rewritten with `history.replaceState` (no history entries) on
  every map change, state change, end of a move, border toggle, and POI open
  / close.
- The IDs of the map, the background map, the hidden layers and the opened POI
  are written with `encodeURIComponent` (the `#` of a POI ID becomes `%23`; an
  ID of only letters, digits, `_`, `-` and `.` is unchanged). Reading decodes
  `%`, so URLs written by earlier versions without `%` still open.
- If the POI in `om:` has `directgo`, opening the URL neither navigates nor
  opens the balloon (opening a URL alone does not navigate). `openMarker()`
  and `openedMarker` of `restore` still navigate as before.

### PWA

With `pwa-manifest`, at startup the element (once per element; the document's
links and the registration are not duplicated):

- adds `<link rel="manifest" href="…">` to `<head>` unless one exists
  (`pwa-manifest=""` / `"true"` → `./pwa/${appId}_manifest.json`, where
  `appId` is the child's `app-id`, else `appOption.appid`, else `"sample"`);
- registers the Service Worker `pwa-worker` (default `./service-worker.js`)
  with scope `pwa-scope` (default `./`) — the same worker file as the legacy
  UI, which holds the tile-cache receiver, so the relation to
  `<maplat-app enable-cache>` is unchanged (`enable-cache` alone registers
  nothing; the same worker and scope are not registered twice). A failure is
  logged (`Failed to register service worker: …`) and does not stop the
  viewer;
- adds `<link rel="apple-touch-icon">` from the manifest's `icons` unless one
  exists.

The three URLs must be `http(s)` or relative; otherwise the PWA is not
enabled, with a warning.

When `enable-cache` is also on (on the element, or written on the child
`<maplat-app>`) and Service Workers are available, the element does not
connect the child `<maplat-app>` (no map is created) until the registration
(the `navigator.serviceWorker.register` promise) settles. Creating maps
earlier could leave the tile cache off on a first visit. If the registration
fails, or has not settled after 5 seconds, the element goes on loading the
maps anyway. It does not wait without `enable-cache`, where Service Workers
are unavailable, or with `pwa-worker="false"`.

## Relationship to the `MaplatUi` class

In the 1.x releases `@maplat/ui` exposes both the legacy `MaplatUi` class and
the element. **The class is a compatibility layer on top of `<maplat-ui>`**:
one code path draws the screen, and the class keeps its outer shape
(`new MaplatUi(option)`, `createObject`, `waitReady`, the methods and fields,
`uiHooks`, `ui.core`). Two things set it apart from the element:

- The class **runs on Core's `<maplat-app>` only** (`ui.core` is Core's
  `MaplatApp`). Core-Pro provides the element API only; a page on Core-Pro
  uses `<maplat-ui>` directly.
- The class still reads the feature keys (`tapDuration`, `tapUIVanish`,
  `noRotate`, `northUp`, …) from the setting file, with a deprecation
  warning; the element does not.

The class is deprecated and **closes in the next major version (2.0)**, which
keeps the element API only.

| `MaplatUi` class | `<maplat-ui>` |
|---|---|
| `MaplatUi.createObject({ appid, div, enableShare, … })` / `new MaplatUi(option)` | `<maplat-ui app-id="…" enable-share>` + attributes / properties; `await ui.ready` |
| `ui.waitReady` | `ui.ready` |
| `appOption.div` | the element itself |
| `ui.core` (`MaplatApp`) | `ui.app` (the `<maplat-app>` element; its public surface only) |
| UI keys of `appOption` (`enableShare`, `tapUIVanish`, `stateUrl`, `pwaManifest`, …) | the attributes of the [layer-B table](#layer-b-keys-attribute-backed) (`tapUIVanish` → `tap-ui-vanish`) |
| `appOption.hideOutsidePois` (startup only) | the `hide-outside-pois` attribute or the `hideOutsidePois` property (can be changed after startup) |
| `ui.translate(fragment)` | `ui.translateText(fragment)` (the class keeps `translate`) |
| `ui.t`, `setShowBorder`, `setHideMarker`, `getShareUrl`, `showToast` | same names |
| `ui.handleMarkerActionById(id)` | `ui.openMarker(id)` |
| `ui.xyToMapIDs(xy, threshold)` (map coordinates) | `ui.mapsAt({ longitude, latitude }, threshold)` |
| `ui.updateUrl()` | automatic with `state-url` (`getShareUrl("view")` also writes it) |
| `ui.remove()` | remove the element from the DOM |
| `ui.addEventListener(type, fn)` (`{ type, detail }`) | DOM `addEventListener` on `<maplat-ui>` (the layer-A events bubble through) |
| `ui.sliderNew`, `ui.contextMenu`, `ui.baseSwiper` / `overlaySwiper`, `ui.i18n`, `showContextMenu`, `modalSetting`, … | not on the element (internal) |
| Feature keys in the setting file: read, with a deprecation warning | not read |
