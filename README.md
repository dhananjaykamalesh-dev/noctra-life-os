# Noctra — Life OS

Free, responsive, installable static workspace. Import your original Life Plan PDF on each device, or restore a portable .noctra backup. The public app contains no personal plan.

## Use

Choose a current phase, record optional daily check-ins, review your history and save pages from the original PDF. Nox searches source text locally. Optional local AI ranking downloads WebLLM and model files on request and needs WebGPU. It has no paid API dependency. Model downloads require internet and substantial storage.

Use Archive to export a .noctra file. Transfer it through your preferred cloud drive and restore it on another device. Older .hebi exports can also be restored. Browser storage is device-specific and can be cleared by the browser, so keep backups. Automatic sync is not included.

## Run locally

Serve this directory with any static HTTP server. For example, with Python installed, run `python -m http.server 8765` in this directory and open http://localhost:8765. Installation and offline caching require HTTPS or localhost.

## Source

Edit index.html, style.css and app.js. PDF.js is included in vendor under its accompanying license. Do not add personal PDFs or workspace backups to the public site.
