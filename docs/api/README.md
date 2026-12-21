# Maplat API Reference

This directory holds the release-dependent API signatures of `@maplat/ui`.
The conceptual explanation and usage patterns live in the
[Wiki API-Reference](https://github.com/code4history/Maplat/wiki/API-Reference)
(release-independent reading material).

## Reference

- [`<maplat-ui>` Custom Element](maplat-ui-element.md) — attributes and
  properties, state, methods, events, `::part()` / CSS variables, and the
  relationship to the `MaplatUi` class (which closes in the next major version,
  2.0)
- [MaplatUi class](maplat-ui.md) — static methods, constructor, instance methods
  (**deprecated**; closes in 2.0)
- [`@maplat/ui/headless`](maplat-ui-headless.md) — DOM-free logic (state URLs,
  share URLs, byte formatting, localized strings, clipboard copy, QR SVG,
  license icons) for building your own layer B
- [MaplatAppOption](maplat-app-option.md) — option object properties
- [Migration from the legacy UI DOM (Shadow DOM)](migration-ui-shadow-dom.md) — `::part` / CSS variables mapping

## Related

- [UI core lifecycle](../ui-core-lifecycle.md) — lifecycle phases and uiHooks
- [Main README](../../README.md) — install / quick start / ecosystem
