---
name: layout-tuner
description: Add visual layout editing to a new or existing HTML UI, HUD, app screen, or workbench when the user wants to fine-tune it themselves. Use for requests to make a page directly adjustable with the mouse and shared numeric controls. Skip one-off styling fixes.
---

# Layout Tuner

Use [the editor](assets/layout-tuner.js) and [its stylesheet](assets/layout-tuner.css) together. Copy them beside each other in the project's local web assets, respecting the project's existing entry point. One selection inspector handles all elements. Keep domain controls that change actual application data.

## Connect the preview

For plain HTML, load the script after the preview exists. Adjust the paths and page identity. Use a stable ID for each independently saved screen.

```html
<script src="./layout-tuner.js"></script>
<script>
  const tuner = LayoutTuner.mount(document.querySelector('#preview'), {
    id: 'project-screen',
    edit: false
  });
</script>
```

The default toolbar opens editing. For a dedicated workbench, pass visible host elements as `toolbar`, `layers` and `inspector` outside the preview, with a defined height for each sidebar. Use `edit: true` for an editor-first page. In bundled apps pass `stylesheet` as the served CSS URL if the script URL is unavailable. Call `destroy()` before replacing the entire root.

Keep the EN / 한국어 switch available. Omit `locale` to follow the user's last choice or browser language. Set `locale: 'en'` or `locale: 'ko'` for a requested starting language. Localize editor labels independently of the application's content. Write new layer names in the user's language, keep IDs stable across translations, and leave existing copy intact unless the user asks for translation.

**New screen** — Use real text and separate visible children for labels, icons, portraits and controls. Give important or repeated objects unique `data-lt` keys and short `data-lt-name` labels. Use flex or grid for gaps and sibling order, including single rows. Reserve absolute positioning for free overlays. Link sizes that should reflow together through the owning layout. Use `data-lt-start` on an element with a key for initial selection.

**Existing screen** — Mount on a persistent ancestor of the live preview. Preserve the app's renderer, focus, clicks and normal layout. Prefer existing stable HTML IDs, add data keys to changing or repeated items at their rendering source, and keep fallback structural paths for static markup. Use `data-lt-skip` to exclude tools or reference panes and `data-lt-group` for composite controls. Keep controls clickable outside edit mode. Use `onMode(editing)` to suspend conflicting app gestures. The editor manages touch-action on its root. A canvas or image can be tuned as one box. Connect the renderer separately for its internal objects.

Show the user how to pick a button normally, Ctrl/Cmd-click its inner text or icon, and select the parent for gap controls. The default floating panels can be dragged by the header or hidden from the toolbar. For a collapsible custom `layers` panel, pass `onCloseLayers` to hide it and put the reopen button outside the panel.

## Keep the user's edits

The default is browser storage by page ID. If the app owns saved plans, use `storage: false`, pass a compatible saved snapshot as `initial` and use `onChange(snapshot)` to update the current plan. Preserve previous formats and plan isolation. `export()` and `load(snapshot)` exchange a complete Layout Tuner file. `onLayout(changes, side)` is for live dependent measurements such as HUD coverage. Keep it read-only with respect to the edited subtree. Call `measure()` after changing the preview scale, and `refresh()` after layout changes the DOM observer cannot see.

Test a small button by pointer and exact W/H, sibling gap and order, a nested label, undo and a saved reload. Verify normal clicks in preview mode and stable targets after the app redraws. Distinguish browser edits from changes committed to the app's source. Use exported changes to modify the source only within the user's request.
