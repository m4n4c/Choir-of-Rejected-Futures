# Verification Notes

Local server:

- Command: `python3 -m http.server 5173 --bind 127.0.0.1`
- URL: `http://127.0.0.1:5173/`

Automated and local checks performed:

- `node --check app.js` passed.
- The local server returned `HTTP/1.0 200 OK`.
- The in-app Browser loaded the current cache-busted script URL.
- No console errors were reported for the current script version.
- Before Start, the audio state was `uncreated`.
- After Start, the overlay hid, `started` became `true`, and autonomous collapse advanced.
- A 500-candidate field ran around 60 FPS in the browser dataset.
- Collapse events created actual traces, rejected afterimages, forbidden zones, and silent collapses.
- Mouse movement, drag, and click increased forbidden density and created an interdiction; these actions did not call the audio engine as note triggers.
- Policy switching to Self-Censoring Field updated the exported score state.
- Hidden JSON score snapshot parsed successfully and included metadata, settings, candidate count, collapse events, rejected summaries, forbidden density, silent events, policy changes, and interdictions.
- The export implementation uses `Blob`, `URL.createObjectURL`, and an anchor `download` filename. The Codex in-app Browser does not support download-event capture, so automated verification used the same generated JSON snapshot.
- Offline Web Audio self-test passed in-browser with a safe nonzero peak (`0.00529` in the observed run).

Known verification limit:

- The Codex in-app Browser can keep the output `AudioContext.state` at `suspended` after automated clicks. The implementation builds the audio graph only after Start, retries resume on pointer/key gestures, and schedules sound through Web Audio. Audible speaker playback should be checked in a normal user browser if the in-app Browser audio backend remains unavailable.

## Post-Implementation Subagent Self-Review

## Publication Safety Review

- Repository contents were checked before the first public commit.
- In-scope files: `.gitignore`, `index.html`, `styles.css`, `app.js`, `README.md`, `THEORY.md`, `SUBAGENT_REVIEWS.md`, `VERIFICATION.md`, and `plan.md`.
- No API keys, GitHub tokens, passwords, private keys, `.env` contents, or credential-like strings were found.
- No external network calls were found. The app does not use `fetch`, `XMLHttpRequest`, or `WebSocket`.
- No microphone, camera, MIDI, or storage access was found.
- No dynamic code execution through `eval`, `new Function`, or `document.write` was found.
- The only browser capabilities used by the artwork are Canvas 2D, Web Audio, pointer/keyboard events, optional fullscreen, and local JSON download through `Blob` and `URL.createObjectURL`.
- `.gitignore` excludes `.env`, `.env.*`, `.DS_Store`, `node_modules/`, and generated `counterfactual-score-*.json` exports.

### Subagent A — Concept Integrity

The user interactions forbid futures instead of playing notes. Movement creates a forbidden lens, drag creates scars, and click creates a hard veto. Actual sound is selected by system collapse, while rejected and forbidden states remain visible and logged.

### Subagent B — Audio System

The audio graph uses Web Audio with master gain, compressor, delay smear, actual and ghost buses, oscillators, filtered noise, FM-like movement, panning, and conservative gain. Ghosts are quiet and actual events are suppressed during silent collapses.

### Subagent C — Visual System

The canvas reads as a counterfactual score: possible particles, actual vertical scars, rejected halos, black forbidden voids, entropy haze, memory paths, and a bottom score strip.

### Subagent D — Interaction

Mouse and click behavior does not map to pitch triggering. Interactions alter eligibility and future possibility. Keyboard controls cover pause, reset, export, overlay, fullscreen request, and policy selection.

### Subagent E — Verification and Performance

Local serving, browser load, script checks, autonomous progression, pointer interdiction, policy selection, score JSON parsing, and FPS were verified. Screenshot and download-event APIs are limited in the in-app Browser, so evidence used DOM state, app readouts, generated JSON, and console logs.

### Subagent F — Documentation and Framing

`README.md`, `THEORY.md`, and the overlay frame the work as counterfactual music and preserve the inversion: the user erases futures.
