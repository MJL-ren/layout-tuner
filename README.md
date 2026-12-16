<h1 align="center">Layout Tuner</h1>

<p align="center">
  <strong>English</strong> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <strong>Fine-tune HTML apps and game HUDs in your browser.</strong><br>
  Drag elements, resize buttons or type exact values. Compare two layouts and save both as JSON.
</p>

<p align="center">
  <a href="https://github.com/MJL-ren/layout-tuner/archive/refs/heads/main.zip">Download ZIP</a> ·
  <a href="https://github.com/MJL-ren/layout-tuner/releases/latest">Latest release</a> ·
  <a href="docs/FEATURES.md">Controls</a> ·
  <a href="#save-a-layout-for-the-next-person-or-ai">Project saving</a> ·
  <a href="#add-it-to-your-app">App integration</a> ·
  <a href="LICENSE">MIT license</a>
</p>

## Quick start

**1. Install the skill.** Copy both lines into a Codex chat.

```text
Use $skill-installer to install Layout Tuner from this GitHub folder.
https://github.com/MJL-ren/layout-tuner/tree/main/skills/layout-tuner
```

**2. Open your project in Codex.** Try this request on an existing page.

```text
Add $layout-tuner to my settings page so I can resize and reorder buttons,
adjust the spacing and save the layout to the project.
```

**Try it without Codex.** [Download the ZIP](https://github.com/MJL-ren/layout-tuner/archive/refs/heads/main.zip), extract it and open `index.html`. Both examples work offline without Node.js.

**HUD Lab** · Open `demo/workbench/index.html` in the extracted folder. Move a card, switch from **Build** to **Research** and back, then Alt-click the star to select the decoration. Choose **Clock hand** to move just the hands of the clock.

## Examples

**Game HUD** · Drag a pink handle to change the spacing between all four action buttons.

![Layout Tuner with the action bar selected, pink spacing handles between buttons and size controls in the inspector](docs/editor-en.png)

**Existing app** · In the Daybook planner, the **Add task** button is set to 160 × 56 px with a 12 px gap between the plus sign and the label.

![Daybook with Add task selected, resize handles around the button and its width, height and gap highlighted in Properties](docs/editor-app-en.png)

## Try it in a browser

For the demo alone, open [index.html on GitHub](index.html), choose **Download raw file** and open the downloaded file in your browser.

1. In **Game HUD**, drag a pink handle between the bottom buttons. The entire row updates.
2. Click **Bag**. Enter `160` for **W** and `64` for **H**, or drag the field labels horizontally.
3. Ctrl-click or Cmd-click the word **Bag** to edit the label without moving the icon. Try **Text → Letter spacing**.
4. Select **Companion panel** in Layers. Drag its left edge to give the map more room. Switch to **Scale all** and drag again to scale the portrait and text together.
5. Open **Existing app** to try the same controls on a planner. Select **Preview** to add a task, check it off or filter the list.

Choose **EN** or **한국어** in the toolbar at any time. The first visit uses Korean for a Korean browser and English otherwise. The demo remembers the choice when browser storage is available. The examples translate their own sample content. Text you entered stays as you wrote it.

## Save a layout for the next person or AI

To try one-click project saving, extract the whole repository. With Node.js installed, run [start-demo.cmd](start-demo.cmd) on Windows or run this command from the repository root.

```sh
node skills/layout-tuner/scripts/serve.mjs --pages fox-forest,daybook
```

Open [the local editor](http://127.0.0.1:4173/) while the server is running. Pick A or B and choose **Save to project**. The server creates `fox-forest.json` for the HUD and `daybook.json` for the planner inside [ui-layouts](ui-layouts/). Your next browser session at the same address opens the saved design. Stop the server with Ctrl+C.

For **HUD Lab**, run [start-hud-lab.cmd](start-hud-lab.cmd) or the command below from the extracted repository. Open [HUD Lab](http://127.0.0.1:4174/demo/workbench/). Its layout goes to `ui-layouts/woodland-camp.json`.

```sh
node skills/layout-tuner/scripts/serve.mjs --web . --pages woodland-camp,fox-forest,daybook --port 4174
```

| Where you edit | Where the design goes |
| --- | --- |
| App with a save system | Connect the page to its existing plan or local server using the [integration guide](docs/FEATURES.md#project-saving). |
| Local preview with the bundled server | **Save to project** writes the screen’s JSON. The editor shows the destination and confirms the write. |
| Standalone HTML or a project that cannot run a server | Choose **Save to file** and select the suggested filename inside `ui-layouts/`. If you see **Download JSON**, move the downloaded file there. A web page cannot choose a project folder for you. |

Browser autosave keeps a draft. A saved project takes priority when reopening. If a different draft is available, choose **Export → Restore browser draft**. Both variants are saved together and `active` records which one to use. An orange dot marks unsaved changes. A save leaves app source untouched. Ask the next developer or AI to read the saved file and apply the active variant.

## Share

| Goal | What to share |
| --- | --- |
| Let someone try the editor | Send `index.html` by itself. |
| Share a design | Choose **Export → Save JSON**. Send the file with the same page. The recipient opens that example and chooses **Export → Load JSON**. |
| Hand changes to a developer | **Export → Copy changes** copies the active variant’s IDs and values. Apply them to the app’s styles or layout data. |
| Add the editor to another page | Copy [layout-tuner.js](skills/layout-tuner/assets/layout-tuner.js) and [layout-tuner.css](skills/layout-tuner/assets/layout-tuner.css) together. |

Variants A and B have independent edits. **Original** temporarily shows the underlying page. Preview actions such as adding a task are temporary.

## Add it to your app

Layout Tuner works with HTML elements. Use the two files above on a development page and mount the editor after the preview exists. No framework or Codex installation is required.

```html
<div id="preview">
  <div data-lt="actions" data-lt-name="Actions" style="display:flex; gap:12px">
    <button data-lt="bag"><span>Bag</span></button>
    <button data-lt="map"><span>Map</span></button>
  </div>
</div>
<script src="./layout-tuner.js"></script>
<script>
  const tuner = LayoutTuner.mount(document.querySelector('#preview'), {
    id: 'my-app-toolbar',
    project: 'auto',
    selected: 'actions',
    edit: true
  })
</script>
```

`project: 'auto'` uses the bundled endpoint on HTTP localhost or 127.0.0.1 when available. Opening the HTML directly uses file mode. For a specific setup, choose an [explicit save connection](docs/FEATURES.md#project-saving).

**New screen.** Give repeated elements stable `data-lt` keys and readable `data-lt-name` labels. Keep icons and text in separate elements. Use flex or grid for groups that need spacing and visual reordering.

**Existing screen.** Mount on a container that survives re-renders. Existing HTML IDs work. For a changing list, key each row by its persistent data ID. Start with `edit: false` to keep the app interactive until someone chooses **Edit**. See the [minimal example](tests/retrofit.html). The [HUD Lab](demo/workbench/index.html) shows floating panels around a zoomable scene, dynamic lists, live values and a canvas with individually editable parts. See [the integration example](skills/layout-tuner/references/existing-ui.md) for the setup.

**Language.** Omit `locale` to use the saved preference or browser language. Pass `locale: 'en'` or `locale: 'ko'` to choose the initial language. Call `tuner.setLocale('ko')` to switch later. Changing the editor language leaves your app’s content and HTML language alone. Use `onLocaleChange` if your app also wants to switch languages.

The editor can move or resize an image, SVG or canvas as a whole. Editing objects drawn inside it requires support from the renderer. The [integration guide](docs/FEATURES.md) covers stable IDs, callbacks, saving and cleanup.

## Optional Codex workflow

Use [Quick start](#quick-start) or manually copy the entire [skills/layout-tuner](skills/layout-tuner) folder to `$HOME/.agents/skills/layout-tuner`.

**When building a new screen**

> Build a settings page with `$layout-tuner`. Let me adjust each icon and label separately. Keep the controls working in Preview.

**After saving a design**

> Apply my saved settings layout to the app. Use the active variant and keep the other one for comparison.

## Development

The [latest release](https://github.com/MJL-ren/layout-tuner/releases/latest) includes a [skill ZIP](https://github.com/MJL-ren/layout-tuner/releases/latest/download/layout-tuner-skill.zip) and a [standalone demo](https://github.com/MJL-ren/layout-tuner/releases/latest/download/index.html). Check `LayoutTuner.version` in your app's browser console. See the [changelog](CHANGELOG.md) and [release steps](docs/RELEASING.md).

Edit [demo/](demo/) and [the shared assets](skills/layout-tuner/assets/), then run `node tools/build.mjs` to regenerate the portable file. Run `node tools/build.mjs --check` to check it against the sources.

For browser tests, make Playwright and Chromium available to Node.js. Run `node tests/browser.mjs`, `node tests/languages.mjs`, `node tests/project.mjs` and `node tests/workbench.mjs`. Tested with Node.js 24 and Playwright 1.62.1.

Interaction references include [Moveable](https://github.com/daybrush/moveable), [interact.js](https://interactjs.io/docs/resizable/), [VisBug](https://github.com/GoogleChromeLabs/ProjectVisBug) and [Design Mode](https://github.com/SandeepBaskaran/design-mode). The editor has no third-party runtime dependencies.

## License

[MIT](LICENSE) © 2026 MJL-ren. Keep the included copyright and permission notice when distributing the editor.
