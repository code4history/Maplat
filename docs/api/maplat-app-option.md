# MaplatAppOption

Key properties of the option object passed during initialization.

| Property           | Type                      | Description                                                                        |
| ------------------ | ------------------------- | ---------------------------------------------------------------------------------- |
| `appid`            | `string`                  | Application ID (Required)                                                          |
| `pwaManifest`      | `boolean \| string`       | Enable PWA manifest or specify path                                                |
| `pwaWorker`        | `string \| false \| null` | Service Worker path. `false` / `null`: do not register a Service Worker (see note) |
| `overlay`          | `boolean`                 | Enable overlay mode                                                                |
| `enableHideMarker` | `boolean`                 | Enable marker hiding                                                               |
| `enableMarkerList` | `boolean`                 | Marker List UI                                                                     |
| `enableBorder`     | `boolean`                 | Enable border display                                                              |
| `stateUrl`         | `boolean`                 | Enable URL state management                                                        |
| `enableShare`      | `boolean`                 | Enable share feature                                                               |
| `enableSearch`     | `boolean`                 | Enable the search button and panel (1.x only; see the note below)                  |
| `locationProviders` | `MaplatLocationProvider[]` | Location providers for search and routes (1.x only; see the note below)          |
| `inoApiKey`        | `string`                  | Key of the bundled reference location provider (1.x only; publishable keys only)   |
| `inoApiOrigin`     | `string`                  | Base URL of the reference provider's endpoints (1.x only; default in the `<maplat-ui>` reference) |
| `mapboxToken`      | `string`                  | Access token for Mapbox                                                            |

### Note on `pwaWorker`

- Omitted or `""`: registers `./service-worker.js` (unchanged). A non-empty string: registers that URL.
- `false` or `null`: does not register a Service Worker. The manifest `<link>` and the apple-touch-icon are still added when `pwaManifest` is set.
- A Service Worker that a browser has already registered is **not** unregistered. If a site switches to `false`, browsers that visited it before keep the old worker until it is removed.
- `enableCache` relies on the Service Worker. With `pwaWorker: false`, tile caching does not work (the map is still shown — the same as `pwaManifest: false` with `enableCache: true`).

### Note on the search keys (1.x only)

- `enableSearch`, `locationProviders`, `inoApiKey` and `inoApiOrigin` are copied as they are to the properties of the same names on `<maplat-ui>` (`enableSearch` syncs with the `enable-search` attribute). The behaviour is that of ["Marker search" and "Place search" of `<maplat-ui>`](maplat-ui-element.md#marker-search) (one implementation).
- The `MaplatUi` class closes in 2.0, so these four keys exist in 1.x only. When you move to `<maplat-ui>`, use the properties of the same names (`enableSearch` also works as an attribute).
- `inoApiKey` is readable by anyone who views the page. Pass only a publishable key with registered allowed sites and a usage limit. The key and the providers are held by `<maplat-ui>` and are not passed to the map's (`<maplat-app>`) `appOption`.

## See also

- [MaplatUi class](maplat-ui.md) — static methods, constructor, instance methods
