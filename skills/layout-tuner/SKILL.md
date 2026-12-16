---
name: layout-tuner
description: Add visual layout editing to a new or existing HTML UI, HUD, app screen, or workbench, or continue from a saved Layout Tuner design. Use when the user wants to fine-tune a screen with the mouse and numeric controls or apply their saved adjustments. Skip unrelated one-off styling fixes.
---

# Layout Tuner

For an existing design, first read the screen's last explicit save from `ui-layouts/<id>.json`, its project plan or a user-provided export. Use `variants[active]` unless the user chooses another variant. Match stable element keys. When asked to apply a design, keep the other variant intact and account for offsets already in the source or applied at runtime so each shift takes effect once. A request to apply saved values alone does not require installing the editor.

Use [the editor](assets/layout-tuner.js) and [its stylesheet](assets/layout-tuner.css) together. Copy them beside each other in the project's local web assets, respecting the project's existing entry point. One selection inspector handles all elements. Keep domain controls that change actual application data.

## Connect the preview

For plain HTML, load the script after the preview exists. Adjust the paths, page ID and [save connection](references/project-saving.md) for the project.

```html
<script src="./layout-tuner.js"></script>
<script>
  const tuner = LayoutTuner.mount(document.querySelector('#preview'), {
    id: 'project-screen',
    project: 'auto',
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

Treat browser edits as drafts. Connect the explicit save button using the [matching integration](references/project-saving.md).

- **Existing server** — Use the app's save path and format through `project: {path, load, save}` or mount the bundled handler on a local Node server. Keep plans isolated.
- **No server yet** — Use the [bundled local server](scripts/serve.mjs) with `project: 'local'` when local serving is allowed. Provide a repeatable way to open the page.
- **Server unavailable** — Use `project: 'file'`. Prepare the destination folder, show which file to choose and keep the download fallback. A download alone does not update the project.

Give each screen a stable ID. Record where its saved layout lives near the integration so future work can find it. Keep `onChange` for drafts and `onLayout` for live measurements outside the preview. Use `measure()` after changing preview scale and `refresh()` for changes a DOM observer cannot see.

Test a small button by pointer and exact W/H, sibling gap and order, a nested label, undo and normal preview clicks after a redraw. Verify the saved values and active variant using a test layout and a fresh browser context or a file import. Tell the user what was saved and whether you changed the consuming app.
