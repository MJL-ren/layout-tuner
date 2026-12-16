@echo off
setlocal
cd /d "%~dp0"
echo HUD Lab       http://127.0.0.1:4174/demo/workbench/
echo Other demos   http://127.0.0.1:4174/
echo Keep this window open while editing.
node skills\layout-tuner\scripts\serve.mjs --web . --pages woodland-camp,fox-forest,daybook --port 4174
if errorlevel 1 pause
