# Layout Tuner guide

[한국어](FEATURES.ko.md) · [Back to the README](../README.md)

## Pick the right control

| Goal | Action |
| --- | --- |
| Select a button, label or icon | Click the button. Ctrl-click or Cmd-click to pick an element inside it. Press Ctrl or Cmd + ↑ to select the parent. Search Layers by name or ID. Alt-click repeatedly to cycle through overlapping targets, including decorations that normally pass clicks through. |
| Hide or reopen Layers | Click **×** in the Layers header. Reopen it with **☰** in the demo or the Layers icon in the floating toolbar. On narrow screens you can also dismiss the demo panel with Esc or a click on the shaded area. Both keep the current selection. |
| Move a group with no empty space | Drag the blue size badge below the selection. X and Y are offsets from the original position. Arrow keys move 1px, or 10px with Shift. |
| Align while dragging | Snap to the edges and centers of the parent and nearby siblings. Hold Alt to bypass snapping or toggle the snap icon above Layers. |
| Resize a box | Drag one of the eight handles. Small targets show just the corners. Enter W and H for the border box in layout pixels. Lock the aspect ratio or hold Shift during the drag to preserve proportions. |
| Scale the contents too | Choose **Scale all**. The text and images scale together. The layout still reserves the original space. |
| Fine-tune a number | Drag the field label horizontally. Shift changes values 10 times faster. Alt changes them in tenths. Right-click a number field to reset that property. |
| Change spacing | Select the parent group. Drag a pink handle between flex items, or enter column and row gaps for flex or grid. Use padding and margin for an individual edge. |
| Reorder items | Choose **Earlier** or **Later**, or drag a layer onto a sibling within a flex or grid container. This changes CSS display order. Tab order and the underlying data stay the same. Use Z-index to change stacking. |
| Select several items | Shift-click to add or remove items. Move or align the selection together. With three or more items you can distribute the gaps evenly. |
| Edit the appearance | Adjust the font, size, weight, letter spacing, line height, alignment, fill, border, corner radius and opacity. The eye icon hides an item while keeping its space. The lock icon protects it from movement. |
| Try another CSS property | In **Custom CSS**, enter a property and one supported value. For example, try `text-shadow` with `0 2px 4px #0006`. The field rejects URLs and multiple declarations. |
| Compare designs | Switch between A and B. Use the copy icon beside them to replace the other variant with the current one. **Original** temporarily removes layout edits while keeping the app’s current state. |
| Undo | Esc cancels a drag. Ctrl or Cmd + Z undoes an edit. Add Shift to redo. A drag is one undo step. |
| Use the app | Choose **Preview** to operate the page. Choose **Edit** to resume. In the demo, the four corners next to the zoom level fit the screen to the viewport. |
| Share changes | Use **Export → Copy changes** for just the active variant. **Save JSON** stores both variants and the active side. Load that JSON on the same screen. |

## Changing content

Use `data-lt-live` on values the app updates. Layout and typography stay editable. Keys for redrawn cards should include the menu and item ID. In Layers, **Duplicate** shows ambiguous IDs whose edits are paused. **Auto** lists structural paths that can change after a redraw. **Absent** shows edits that will reappear with their items in the active variant.

## Layout behavior

Changing a panel’s width can move its neighbors. X, Y and scale change its visual position or size without reflowing the surrounding layout. A parent that clips its children can hide part of a resized element. W and H use the layout size before the preview zoom and the element’s scale.

Use separate HTML elements for icons and labels you want to move independently. Text editing targets the first non-empty direct text node. Select a nested label to edit its content. SVGs, images, video and canvas elements act as single boxes. The editor does not expose objects inside them or traverse other documents or shadow roots. Precision resizing assumes axis-aligned elements without perspective.

## Connect to an app

The [quick start](../README.md#add-it-to-your-app) uses movable floating panels. The [demo integration](../demo/demo.js) docks them outside the preview. [HUD Lab](../demo/workbench/index.html) shows a scaled scene, re-created cards, live text and separately editable clock parts. See the [host code](../demo/workbench/workbench.js) or the [small integration example](../skills/layout-tuner/references/existing-ui.md). All configuration below is optional.

| Option or method | Purpose |
| --- | --- |
| `id` | A stable page identifier for storage and file exchange. Use distinct IDs for different screens. |
| `toolbar`, `layers`, `inspector` | HTML containers outside the preview for each part of the editor. Give docked side panels a height. |
| `panels`, `tuner.setPanel(name, visible)` | Set initial floating visibility or toggle `layers` and `inspector`. On small screens choosing a layer brings back Properties. |
| `workspace`, `onPanelsChange(layout)`, `tuner.panelLayout()` | Get toolbar and panel rectangles, visibility and floating insets in screen pixels. Apply `--lt-top`, `--lt-right`, `--lt-bottom` and `--lt-left` on the host around the preview. |
| `toolsParent`, `fullscreenParent`, `focusOnEdit` | Place tools in unscaled containers. Optionally scroll the editor into view when entering edit mode. |
| `tuner.cycleAt(x, y)`, `tuner.diagnostics()` | Cycle using client coordinates or inspect duplicate, automatic and absent keys. |
| `onCloseLayers()` | For a custom `layers` container, supply this callback to show **×**. Hide the container in the callback and provide a separate way to reopen it. |
| `edit`, `onMode(editing)` | Set the initial mode and react to changes. Suspend conflicting application gestures while editing. |
| `locale`, `tuner.locale`, `tuner.setLocale(code)` | Choose an initial language, read the active language, or switch at runtime. Supported codes are `en` and `ko`. |
| `onLocaleChange(code)` | Runs at mount and on language changes. Use it to localize the host page when desired. Keep element IDs independent of translations. |
| `initial`, `storage: false`, `onChange(snapshot)` | Supply an initial layout or manage drafts after each edit. Disabling browser storage also disables persistence for the language preference and file handle. |
| `project`, `tuner.ready`, `tuner.saveProject()` | Configure [project saving](#project-saving). Await `ready` for the first read. The save method returns a promise that resolves to true only after a confirmed write. Call it from a user gesture for file access. |
| `onLayout(changes, side)` | Receive live changes and the active side during a drag. Use this to calculate values such as HUD coverage. Display results outside the edited subtree. |
| `tuner.select(key)`, `tuner.edit(true)` | Choose an element or change mode from your own controls. |
| `tuner.export()`, `tuner.load(snapshot)` | Exchange a complete A/B snapshot. Import checks the file format, version, page ID and property values. |
| `tuner.undo()`, `tuner.redo()` | Move through this session’s history. |
| `tuner.measure()`, `tuner.refresh()` | Remeasure after preview zoom or rescan the page. The editor detects child replacement automatically. |
| `tuner.destroy()` | Restore original styles and text, and remove editor controls. Call before replacing the entire preview root. |

### Element identity

- Use a unique `data-lt` key for repeatable elements. The editor falls back to HTML IDs and structural paths. Similar items without stable IDs can be ambiguous if they reorder.
- `data-lt-name` labels a layer. `data-lt-start` marks the initial selection on a keyed element. `data-lt-group` groups a composite control for selection. `data-lt-skip` excludes a subtree.
- Language preferences are separate from the layout JSON. People sharing the same design can work in different languages.

## Project saving

**Existing app.** Pass `project: {path, load, save}`. Show the plan name in `path`. Return a snapshot from `load()`, or `null` for a new plan. Reject failed reads. In `save(snapshot)`, update only that plan’s layout and wait for the app to confirm the write. Reject or return false on failure. The [integration examples](../skills/layout-tuner/references/project-saving.md) include callbacks and a handler you can import into a local Node HTTP server.

**Static project with Node.js.** Mount with `id: 'hud', project: 'local'`. From the project root, run `node skills/layout-tuner/scripts/serve.mjs --web web --pages hud,settings`. Point `--web` at the public web folder. Omit it to serve only a self-contained index.html. Open the printed address. The server writes only the listed screens under `ui-layouts/`. Set `--dir` for a different layout folder or `--port` for another port. The local server accepts layouts up to 1 MiB.

**No server.** Use `project: 'file'` and select `ui-layouts/hud.json` on the first save. If asked, reconnect the file to read it before saving again. Use **Export → Save file as…** to switch destinations. File pickers and retained permissions depend on the browser. If unavailable, move the downloaded JSON into the project. Use **Export → Load JSON** to open it in another browser.

**Portable demo.** `project: 'auto'` looks for the local route on HTTP localhost and 127.0.0.1. It uses file mode on disk and other hosts. Omitting `project` keeps the earlier browser-only draft and export controls.

The project file takes precedence on initial load. If another window has saved a newer version, reload it before overwriting anything. **Export → Restore browser draft** recovers a different draft when available. Editing, switching variants or importing a file does not write a project file until you save.

For handoff, match `page` and read `variants[active]`. Each key identifies an element. Unchanged properties inherit the original layout. For example, a width of `164px` sets the box size while `x: 12` adds 12 pixels to the original position. When applying changes to the app, count the offset once.
