# Universal Keyboard Tester

A zero-dependency, browser-based keyboard diagnostic tool for testing key actuation, switch chatter (double-typing), NKRO rollover, and keycode mapping after keyboard repairs, soldering, or switch swaps.

Live demo: https://jebkerman2001.github.io/keyboard-tester/

## Features

- **Multiple Form Factors and Standards**:
  - 100% Full (ANSI and ISO)
  - TKL 80% (ANSI and ISO)
  - 75% Compact
  - 65% Compact
  - 60% Compact
- **OS Legend Switching**: Windows, macOS, and Linux modifier labels (auto-detected on load).
- **Switch Chatter Detection**: Measures release-to-repress intervals and flags double-actuation bounces below an adjustable threshold (20 ms to 150 ms, default 55 ms), while ignoring OS key-repeat events.
- **NKRO / Rollover Tracking**: Displays live held keys and peak simultaneous key presses.
- **Extra / Unmapped Key Tray**: Automatically renders any `event.code` not present in the currently selected layout (media keys, macro keys, numpad keys on a 60% view, etc.).
- **Key Inspector and Event Log**: Inspect per-key press count, hold duration, minimum repress gap, `event.code`, `event.key`, and `event.location`.
- **Optional Audio Feedback**: Synthesized click and chatter-alert tones via Web Audio API (off by default).
- **Fullscreen + Keyboard Lock**: Optional `navigator.keyboard.lock()` support in Chromium-based browsers to capture system shortcuts during testing.
- **JSON Report Export**: Download a structured diagnostic summary of tested keys and chatter events.

## Local Usage

No build step or server is required. Open `index.html` directly in any modern browser, or serve the directory with any static file server:

```bash
python3 -m http.server 8080
```

## Running Tests

Requires Node.js (v18+):

```bash
node --test tests/diagnostics.test.js
```

## Browser and OS Caveats

- Hardware `Fn` keys are handled by the keyboard firmware and do not emit OS key events on their own.
- Certain OS-reserved shortcuts (such as `Ctrl+Alt+Del`, `Win+L`, or `PrintScreen` on some desktop environments) may be intercepted by the operating system before reaching the browser.

## License

MIT
