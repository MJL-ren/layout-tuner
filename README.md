# Layout Tuner

**English** · [한국어](README.ko.md)

Adjust a web interface by dragging elements or typing exact values. Select a button, change the gap around it, then pick the label inside to adjust its font size or letter spacing. The same inspector works on a new game HUD and an existing app.

**[Open the demo file](index.html)** · [Controls and shortcuts](docs/FEATURES.md) · [Codex skill](skills/layout-tuner/SKILL.md)

![Layout Tuner with the action bar selected, pink spacing handles between buttons and size controls in the inspector](docs/editor-en.png)

## Try it in a browser

Download [index.html](index.html) and open the file locally. On GitHub, use **Download raw file**. This one file contains the editor, two examples and their artwork. It runs offline without a server, package manager or account.

1. In **Game HUD**, drag a pink handle between the bottom buttons. The entire row updates.
2. Click **Bag**. Enter `160` for **W** and `64` for **H**, or drag the field labels horizontally.
3. Ctrl-click or Cmd-click the word **Bag** to edit the label without moving the icon. Try **Text → Letter spacing**.
4. Select **Companion panel** in Layers. Drag its left edge to give the map more room. Switch to **Scale all** and drag again to scale the portrait and text together.
5. Open **Existing app** to try the same controls on a planner. Select **Preview** to add a task, check it off or filter the list.

Choose **EN** or **한국어** in the toolbar at any time. The first visit uses Korean for a Korean browser and English otherwise. The demo remembers the choice when browser storage is available. The examples translate their own sample content. Text you entered stays as you wrote it.

## Save and share

| Goal | What to share |
| --- | --- |
| Let someone try the editor | Send `index.html` by itself. |
| Share a design | Choose **Export → Save JSON**. Send the file with the same page. The recipient opens that example and chooses **Export → Load JSON**. |
| Hand changes to a developer | **Export → Copy changes** copies the active variant’s IDs and values. Apply them to the app’s styles or layout data. |
| Add the editor to another page | Copy [layout-tuner.js](skills/layout-tuner/assets/layout-tuner.js) and [layout-tuner.css](skills/layout-tuner/assets/layout-tuner.css) together. |

Variants A and B have independent edits. **Original** temporarily shows the underlying page. Browser drafts are local to the page and browser, so export JSON before moving the file or changing browsers. The JSON includes both variants. Preview actions such as adding a task are temporary. Editing does not write to your source files.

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
    selected: 'actions',
    edit: true
  })
</script>
```

**New screen.** Give repeated elements stable `data-lt` keys and readable `data-lt-name` labels. Keep icons and text in separate elements. Use flex or grid for groups that need spacing and visual reordering.

**Existing screen.** Mount on a container that survives re-renders. Existing HTML IDs work. For a changing list, key each row by its persistent data ID. Start with `edit: false` to keep the app interactive until someone chooses **Edit**. See the [minimal example](tests/retrofit.html).

**Language.** Omit `locale` to use the saved preference or browser language. Pass `locale: 'en'` or `locale: 'ko'` to choose the initial language. Call `tuner.setLocale('ko')` to switch later. Changing the editor language leaves your app’s content and HTML language alone. Use `onLocaleChange` if your app also wants to switch languages.

The editor can move or resize an image, SVG or canvas as a whole. Editing objects drawn inside it requires support from the renderer. The [integration guide](docs/FEATURES.md) covers stable IDs, callbacks, saving and cleanup.

## Optional Codex workflow

Copy the entire [skills/layout-tuner](skills/layout-tuner) directory to `$HOME/.agents/skills/layout-tuner`. Then ask Codex to connect it to a screen.

> Use $layout-tuner on the settings page. Let me resize buttons, reorder them and adjust the spacing. Keep the existing controls working in Preview.

## Development

Edit [demo/](demo/) and [the shared assets](skills/layout-tuner/assets/), then run `node tools/build.mjs` to regenerate the portable file. Run `node tools/build.mjs --check` to check it against the sources.

For browser tests, make Playwright and Chromium available to Node.js. Run `node tests/browser.mjs` and `node tests/languages.mjs`. Tested with Node.js 24 and Playwright 1.62.1.

Interaction references include [Moveable](https://github.com/daybrush/moveable), [interact.js](https://interactjs.io/docs/resizable/), [VisBug](https://github.com/GoogleChromeLabs/ProjectVisBug) and [Design Mode](https://github.com/SandeepBaskaran/design-mode). The editor has no third-party runtime dependencies.
