@echo off
setlocal
cd /d "%~dp0"
echo Open the printed address in your browser. Keep this window open while editing.
node skills\layout-tuner\scripts\serve.mjs --pages fox-forest,daybook
if errorlevel 1 pause
