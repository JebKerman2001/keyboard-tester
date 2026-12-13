# AGENTS.md

## Project Overview
Zero-dependency static web application for testing keyboard switches, chatter, NKRO rollover, and keycodes. Designed to work both via `file://` (plain `<script defer>` tags, UMD modules) and static hosting (GitHub Pages).

## Architecture and Layout
- `index.html`: App shell loading `styles.css` and `src/*.js` in dependency order (`layouts.js`, `diagnostics.js`, `audio.js`, `app.js`).
- `styles.css`: Dark hardware-diagnostic UI using CSS Grid (`0.25u` column units).
- `src/layouts.js`: UMD module (`window.KeyboardLayouts` / `module.exports`) defining ANSI/ISO 100%, TKL, 75%, 65%, and 60% layouts and OS legend overrides.
- `src/diagnostics.js`: UMD module (`window.KeyboardDiagnostics` / `module.exports`) implementing `createDiagnosticsEngine()` for press/release tracking, OS repeat filtering, chatter detection, NKRO peak, and JSON export.
- `src/audio.js`: UMD module (`window.KeyboardAudio`) for optional Web Audio API click/chatter tones.
- `src/app.js`: DOM controller wiring keyboard events, layout rendering, inspector, and event log.
- `tests/diagnostics.test.js`: Node built-in test suite (`node:test`) validating layout grid geometry and diagnostics engine behavior.

## Build and Test Commands
- Syntax check: `node --check src/layouts.js src/diagnostics.js src/audio.js src/app.js`
- Run unit tests: `node --test tests/diagnostics.test.js`
- Local preview: `python3 -m http.server 8080`

## Conventions
- Keep all browser code compatible with `file://` (no ES module `import`/`export` syntax in `index.html` scripts).
- Keep `src/layouts.js` and `src/diagnostics.js` free of DOM dependencies so they remain testable in Node.
- No emojis in code, UI, documentation, or commits.
