# Project saving

Give each screen a stable `id` and each tunable component a stable `data-lt` or HTML ID. The editor adds a save button when `project` is set. Choose one route below. Omitting `project` keeps the original browser draft and JSON export behavior.

## App with an existing save system

Mount with a `project` object. The following example assumes the host exposes `readPlan` and `updatePlan`. Capture the plan identity at mount and destroy the editor before switching plans.

```js
const planId = currentPlan.id
const tuner = LayoutTuner.mount(preview, {
  id: 'hud-' + planId,
  project: {
    path: 'HUD / ' + planId,
    async load() {
      const plan = await readPlan(planId)
      return plan.layoutTuner ?? null
    },
    async save(snapshot) {
      await updatePlan(planId, {layoutTuner: snapshot})
    }
  }
})
await tuner.ready
```

Use the project's real read and write functions. Preserve unrelated plan fields, access checks and version checks. For a strict plan schema, add a compatible field or a separate per-plan file. Return a complete snapshot or `null` for a new design. Reject failed reads. Resolve a save only after persistence succeeds. Throw or return `false` on failure. An HTTP wrapper must check `response.ok`. If the app owns drafts too, use `storage: false` and keep its draft writes separate from explicit saves.

For a loopback HTTP Node server without a suitable save route, import the [handler](../scripts/serve.mjs) in the server. Call it before a static GET-only check. Keep the existing route handling for other requests. Use `project: 'local'` in the browser.

```js
import {createLayoutHandler} from './serve.mjs'
const layouts = createLayoutHandler({pages: ['hud', 'settings'], dir: 'ui-layouts'})
// Inside the existing async request handler
if (await layouts(req, res)) return
```

## Static project that can run a local server

Copy [serve.mjs](../scripts/serve.mjs) into the project, for example to `tools/`. Run from the project root using Node.js. Use the project's public web folder for `--web` and list the actual page IDs. Keep private source and data outside that folder.

```sh
node tools/serve.mjs --web web --pages hud,settings --dir ui-layouts --port 4173
```

Use `project: 'local'` and open the printed HTTP address, appending the page path if needed. With `--web`, `/concepts/hud/` serves `concepts/hud/index.html`, and local `.ttf`, `.woff` and `.woff2` fonts load from the web folder. The layout directory and hidden paths stay outside static serving. Without `--web`, only `index.html` from the working directory is served. The server binds to 127.0.0.1. Port 0 picks a free port. Keep a consistent port for browser drafts. Both the handler and server accept screen IDs of 1–96 ASCII letters, digits, hyphens or underscores starting with a letter or digit. Each save replaces one validated JSON file of at most 1 MiB. A stale save requires reloading the file first.

## No local server allowed

Use `project: 'file'`. Create `ui-layouts/` in the project and show the user the intended filename, for example `ui-layouts/hud.json`. The browser controls the picker. It may remember a handle and request permission again. Open the same layout on another browser via **Export → Load JSON**. If direct write is unavailable, move the downloaded JSON into the intended folder before treating it as the project version. Inspect the actual file before claiming project persistence.

## Portable pages and follow-up work

The demo uses `project: 'auto'`. It tries the bundled route on HTTP localhost or 127.0.0.1, then uses file mode on static hosts or when opened from disk. Use an explicit route for a known deployment.

`await tuner.ready` waits for the initial read. `await tuner.saveProject()` returns true only after a confirmed write. Trigger it from a user gesture for the file picker. `tuner.export()` and `tuner.load(snapshot)` exchange the same version 1 data. Saving a draft or importing JSON does not write the project.

The file stores `format`, `version`, `page`, `active` and `variants.A` / `variants.B`. Each variant contains changes keyed by stable IDs. Omitted properties inherit the source layout. Older snapshots may retain `text` under a `data-lt-live` element. Preserve that history but skip the text when transferring edits to app code. Width and height are CSS sizes before preview zoom. X/Y are offsets and scale is a percentage. CSS order changes presentation. Preserve the original baseline when the runtime applies the file. If baking a change into the same source, account for the corresponding saved deltas in both variants before replaying them. Verify the intended app output separately.
