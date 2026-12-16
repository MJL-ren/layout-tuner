# Publishing Layout Tuner

The public editor API and release tag share a version. Increase the patch number for fixes, the minor number for compatible features and the major number for incompatible API changes. Keep the layout JSON version independent. Change it only when the saved format needs a migration.

1. Update `LayoutTuner.version` at the end of [layout-tuner.js](../skills/layout-tuner/assets/layout-tuner.js). Add a dated `## X.Y.Z - YYYY-MM-DD` section at the top of [CHANGELOG.md](../CHANGELOG.md). Its body becomes the GitHub release notes.
2. Rebuild the portable demo and run the browser tests from the repository root with Node.js, Playwright and Chromium available.

```sh
node tools/build.mjs
node tests/browser.mjs
node tests/languages.mjs
node tests/project.mjs
node tests/workbench.mjs
```

3. Review and commit the changes on `main`, including `index.html`. Run `node tools/package-release.mjs`. It checks the build and version and prepares the skill ZIP, standalone demo and notes in `dist/`. Check the printed commit and open the packaged demo.
4. Replace `vX.Y.Z` below with the printed tag. Publish that commit with Git and the authenticated GitHub CLI.

```sh
git tag -a vX.Y.Z -m "Layout Tuner vX.Y.Z"
git push --atomic origin main refs/tags/vX.Y.Z
gh release create vX.Y.Z --verify-tag --title "Layout Tuner vX.Y.Z" --notes-file dist/release-notes.md dist/layout-tuner-skill.zip dist/index.html
gh release view vX.Y.Z
```

Keep the asset names stable for the README download links. GitHub supplies the full source archive, which includes HUD Lab. Publish a new patch version for corrections to a published release.
