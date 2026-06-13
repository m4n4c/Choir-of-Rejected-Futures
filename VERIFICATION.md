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

## v0.2 Verification — 2026-06-13

Local server:

- Command: `python3 -m http.server 5173 --bind 127.0.0.1`
- URL: `http://127.0.0.1:5173/`
- HTTP check: `HTTP/1.0 200 OK`
- Loaded cache-busted assets: `styles.css?v=202606130345` and `app.js?v=202606130345`

Static checks:

- `node --check app.js` passed.
- No browser console `error` or `warn` entries were observed during the v0.2 checks.

Initial browser state:

- `policy`: `self`
- `candidateCount`: `500`
- `audioState`: `uncreated`
- `audioSelfTest`: `passed`
- observed `audioSelfTestPeak`: `0.00804` to `0.00871`
- `interdictionCount`: `0`
- `erasureTrailCount`: `0`
- `erasureBurstCount`: `0`

Start / first-time sequence:

- Start hid the theory overlay.
- The control panel auto-collapsed, leaving the small `Policy` affordance.
- `has-started` title recession class was applied.
- First-time guidance appeared as score text, including `One future becomes actual.` and `The others remain as rejected ghosts.`
- Guidance was moved above the bottom score strip so it does not overlap the A/R/F lane labels.
- After Start, observed state included `collapseCount: 2`, `rejectedAfterimageCount: 51`, `forbiddenZoneCount: 2`, and about `60 FPS`.

Normal Chrome verification:

- Browser: Google Chrome through the Codex Chrome Extension.
- URL: `http://127.0.0.1:5173/?chrome=...`
- Loaded cache-busted assets: `styles.css?v=202606130345` and `app.js?v=202606130345`
- Initial Chrome state: `audioState: uncreated`, `audioSelfTest: passed`, `audioSelfTestPeak: 0.00843`, `policy: self`, `candidateCount: 500`.
- After the Start gesture in Chrome: `audioStarted: true`, `audioState: running`, `started: true`, `panelCollapsed: true`, `guidanceText: One future becomes actual.`, `collapseCount: 1`, `rejectedAfterimageCount: 25`, and about `60 FPS`.
- No Chrome console `error` or `warn` entries were observed during the normal-browser checks.

Interaction checks:

- Pointer movement increased forbidden pressure without triggering notes.
- Dragging produced one `drag-interdiction`, one `erasureTrail`, and a black scar through the field.
- The observed drag interdiction recorded `lostCount: 24`.
- Clicking produced one `hard-veto` interdiction and one erasure burst.
- The observed click interdiction recorded `lostCount: 46`, `highestLostProbability: 0.9592`, and `lostFrequencyRange: [143.58, 427.51]`.
- The score snapshot included `interdictions`, `lostCandidates`, `recentInterdictionPressure`, forbidden zones, collapse events, silent events, and policy changes.
- The guidance text updated to `46 nearby futures forbidden. Forbidden sound is active absence.`

Chrome interaction checks:

- Drag/click/Near-Silence were also verified in Chrome while `audioState` stayed `running`.
- Chrome drag produced a `drag-interdiction` event.
- Chrome click produced a `hard-veto` interdiction with `lostCount: 14`, `highestLostProbability: 0.8881`, and `lostFrequencyRange: [101.63, 213.9]`.
- Chrome score snapshot included `interdictions`, `lostCandidates`, collapse events, silent events, and policy changes.
- Chrome guidance text updated to `14 nearby futures forbidden. Forbidden sound is active absence.`

Policy and keyboard checks:

- Pressing `5` switched to `Near-Silence Collapse`.
- Near-Silence produced repeated silent collapses; observed state reached `silentCollapseCount: 17` with recent `policyKey: silence` collapse events.
- `Space` paused and resumed collapse; observed `paused: true`, then `paused: false`.

Known verification limit:

- In the Codex in-app Browser, `AudioContext.state` remained `suspended` after automated clicks, which matches the earlier automation limitation.
- In normal Chrome, the same Start gesture moved `AudioContext.state` to `running`.
- The v0.2 offline audio self-test includes the added loss-gesture path and passed with a bounded nonzero peak.
- Automated verification can prove Web Audio graph construction, browser audio state, scheduling, score state, and visual behavior. It cannot make a human aesthetic judgment about speaker playback quality, so the "almost music" quality should still be judged by listening during review.

## Volume Calibration — 2026-06-13

Change intent:

- Raised the default listening level so viewers do not need to turn the computer speaker volume unusually high.
- Kept the piece quiet and sparse in character; this is a baseline gain calibration, not a conversion into a normal synth or louder musical interface.

Code-level changes checked:

- `Volume` control default: `0.52` -> `0.72`.
- `Volume` control maximum: `0.8` -> `1.05`.
- `Ghosts` control default: `0.58` -> `0.68`.
- Master gain fallback now uses the shared default volume constant.
- Final output trim was raised from `0.84` to `0.96`.
- Actual collapse tones, rejected ghost tones, and loss/interdiction gestures were each raised moderately while preserving their relative hierarchy.
- Offline audio self-test tone/loss levels were raised to match the new baseline.

Static checks:

- `node --check app.js` passed.
- `git diff --check` passed.

In-app Browser verification:

- URL: `http://127.0.0.1:5173/?volume-check=202606130430`
- Loaded cache-busted assets: `styles.css?v=202606130430` and `app.js?v=202606130430`.
- Initial control values: `volumeValue: 0.72`, `volumeMax: 1.05`, `ghostValue: 0.68`.
- `audioSelfTest`: `passed`.
- Observed `audioSelfTestPeak`: `0.01253`.
- After `Start collapse`: `started: true`, `audioStarted: true`, `collapseCount: 1`, `rejectedAfterimageCount: 28`.
- Console `error`/`warn` count: `0`.

Known verification limit for this calibration:

- The Codex in-app Browser still reported `AudioContext.state: suspended` after automated Start, matching the earlier in-app audio backend limitation.
- A normal Chrome re-check was attempted, but the Chrome extension environment had no available tabs and blocked new tab creation, so `audioState: running` could not be re-confirmed for this specific volume-calibration patch.
