# Fit a live preview into a workbench

Mount on a persistent element inside the preview. Keep controls and editor hosts outside the scaled subtree. Keep the app's renderer and its original coordinate system. Use its existing fit function if available.

## Reserve space for floating panels

This example fits a fixed 1200 × 720 scene with the default floating tools. Replace those dimensions and the save option with the app's own. The host owns its layout. Passing `workspace` writes four pixel values on that element. The CSS below consumes them.

```html
<section id="workbench">
  <div id="room">
    <div id="space">
      <div id="scene"><!-- existing live UI --></div>
    </div>
  </div>
</section>
<style>
  #workbench { position: relative; height: 100dvh; }
  #room {
    position: absolute;
    inset: var(--lt-top, 0px) var(--lt-right, 0px) var(--lt-bottom, 0px) var(--lt-left, 0px);
    display: grid;
    place-items: safe center;
    overflow: auto;
  }
  #space { position: relative; overflow: clip; }
  #scene { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; width: 1200px; height: 720px; }
</style>
<script src="./layout-tuner.js"></script>
<script>
  const bench = document.querySelector('#workbench')
  const room = document.querySelector('#room')
  const space = document.querySelector('#space')
  const scene = document.querySelector('#scene')
  const tuner = LayoutTuner.mount(scene, {
    id: 'camp',
    project: 'auto',
    workspace: bench,
    focusOnEdit: bench,
    edit: false
  })
  const observer = new ResizeObserver(() => {
    const zoom = Math.min(room.clientWidth / 1200, room.clientHeight / 720)
    if (zoom <= 0) return
    scene.style.transform = 'scale(' + zoom + ')'
    space.style.width = 1200 * zoom + 'px'
    space.style.height = 720 * zoom + 'px'
    tuner.measure()
  })
  observer.observe(room)
</script>
```

Call `observer.disconnect()` and `tuner.destroy()` at teardown. Keep any 100% or 200% zoom choices in the host. Allow scrolling when zoomed in. Leave the preview's normal rendering and input intact when editing is off.

- `focusOnEdit` is optional. Give it a workbench or toolbar to scroll past long controls on entry. It leaves keyboard focus alone.
- `tuner.setPanel('layers', false)` closes Layers. Use `true` to reopen, omit the value to toggle, or pass `'inspector'` for Properties. Set initial floating visibility with `panels: {layers: false}`. Compact windows start with Layers closed. In tight spaces, picking a layer switches back to Properties.
- `onPanelsChange(layout)` receives changes in screen pixels. `tuner.panelLayout()` reads the same shape with `editing`, `fullscreen`, `toolbar`, `layers`, `inspector` and `insets` for all four edges. Each rectangle is null when hidden. Insets reserve floating tools. Docked hosts already in the page flow occupy their own space. For a custom viewport, subtract only the overlap with that viewport, once. Keep measurements out of the saved layout.
- Request fullscreen on an unscaled wrapper containing the preview, for example `bench.requestFullscreen()` from a button. Tools outside that wrapper follow it and return on exit. Set `toolsParent` for a normal floating host or `fullscreenParent` to an element inside the fullscreen wrapper or a function receiving the fullscreen element. Use a dedicated unscaled tools container when the wrapper has grid or flex children. Recompute fit on geometry changes. Try Export near both edges.
- Keep integrations on these public methods and options so editor markup can change independently.

## Redrawn items and live text

```js
card.dataset.lt = menu.type + '-' + item.id
card.dataset.ltName = item.label
amount.dataset.lt = card.dataset.lt + '-amount'
amount.dataset.ltLive = ''
```

Update text as usual. `data-lt-live` on an element or ancestor prevents text replacement, including old saved copy, while keeping position and typography editable. Preserve source IDs across language and order changes. Layer search looks through collapsed branches.

`tuner.diagnostics()` returns duplicate entries as `{key, id}`, temporary structural keys and missing keys from the active variant. Duplicate IDs pause ambiguous edits. Fix the key at the render source. Structural paths work best on static markup. Preserve missing keys for closed menus and other views. Test by shifting a card, switching menus, and returning.

## Overlapping art and canvas

Alt-click cycles through targets at a point, including decorations with `pointer-events: none`. A host button can call `tuner.cycleAt(clientX, clientY)`. Alt-drag still bypasses snapping. Use X/Y and stacking for absolute items. Flex and grid items support sibling order.

For a single bitmap, offer ratio lock or **Scale all**. If the app draws distinct parts, expose each part as a positioned, transparent HTML sibling of the canvas with stable bounds and key. Put both in the same unscaled coordinate system. Set the bounds to `pointer-events: none` to preserve the app's clicks. In `onLayout`, read their rectangles relative to the drawing surface, convert to the renderer's units and redraw. For example, the drawing X coordinate is `(part.left - surface.left) * canvas.width / surface.width`. Skip zero-size surfaces. Keep the original renderer responsible for its own dynamic values and redraw loop. Use the normal selection, undo and variant APIs for the bounds. No bitmap segmentation is performed.
