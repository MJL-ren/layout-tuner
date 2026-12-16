# Layout Tuner changelog

Release tags use `vMAJOR.MINOR.PATCH`. The version in a saved layout describes its file format and changes separately.

## 1.0.0 - 2026-12-16

The first tagged release includes the Codex skill, the framework-free editor and three examples.

- Fit a scaled preview between floating panels, collapse layers on small screens and keep editing in fullscreen. Export opens toward the available space.
- Find layers by name or ID. Alt-click to cycle through overlapping elements, including decorations that let clicks pass through.
- Restore edits when a list or menu returns. Layers distinguishes duplicate IDs, automatic paths and temporarily absent items. Mark live text with `data-lt-live` so the app can keep updating it.
- Try HUD Lab in `demo/workbench/index.html`. Move a card, switch menus or adjust the hands of a clock independently of its ring. Editing individual canvas parts requires a connection to the renderer.
- Serve nested pages and local TrueType fonts with the bundled Node server.

Existing version 1 JSON layouts, both variants and browser drafts remain compatible. To upgrade a project that copied the editor, replace both `layout-tuner.js` and `layout-tuner.css`. Read `LayoutTuner.version` to check the installed version.

**Downloads** · Use `index.html` for the standalone HUD and planner. Extract `layout-tuner-skill.zip` for the Codex skill. The source archive includes HUD Lab and the local launchers.
