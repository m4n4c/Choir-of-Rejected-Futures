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

## v0.3 Visual Dramaturgy Edition — 2026-06-13

Change intent:

- Keep the current audio structure intact.
- Strengthen visual hierarchy and quiet dramaturgy: latent field, pre-collapse tension, actual rupture, rejected afterglow, forbidden absorption, and memory scar.
- Make `A(t)`, `R(t)`, and `F(t)` more visually distinct without adding a VJ/game/neon layer.

Implementation checks:

- Added `fieldScars` and `fieldLabels` as visual score material.
- Added frame-local candidate position and pressure caching.
- Added pre-collapse tension drawing before the actual event.
- Changed `A(t)` to an austere pale incision plus residual score scar.
- Changed `R(t)` to favor faint relational threads/arcs around the actual event.
- Changed `F(t)` voids to draw darker membranes, event-horizon rings, absorption strokes, grid distortion, and longer black sediment.
- Removed click from `actualTraces`; click now records a hard-veto forbidden scar and does not call `playErasureGesture`.
- Added `drag-interdiction` handling in the score strip.
- Added `visualDramaturgy.fieldScars` to exported score JSON.
- Made **Observe silently** start muted visual collapse instead of only dismissing the overlay.
- Reduced the dashboard feel by fading the state readout after the first 16 seconds.

Static checks:

- `node --check app.js` passed.
- `git diff --check` passed.
- Local HTTP check returned `HTTP/1.0 200 OK`.

Local server:

- Command: `python3 -m http.server 5173 --bind 127.0.0.1`
- URL: `http://127.0.0.1:5173/?v03-check=20260613`
- Loaded cache-busted assets: `styles.css?v=20260613v03` and `app.js?v=20260613v03`

Initial in-app Browser state:

- `started`: `false`
- `audioState`: `uncreated`
- `audioSelfTest`: `passed`
- `candidateCount`: `500`
- `visualEdition`: `v0.3`
- `fieldScarCount`: `0`
- console `error`/`warn` count: `0`

Start / autonomous collapse:

- Start button count: `1`.
- After Start and about 3.6 seconds: `started: true`, `audioStarted: true`, `collapseCount: 3`, `actualTraceCount: 3`, `rejectedAfterimageCount: 81`, `forbiddenZoneCount: 3`, `fieldScarCount: 9`, `fieldLabelCount: 8`, and about `60 FPS`.
- First-time guidance reached `The others remain as rejected ghosts.`
- Control panel auto-collapsed.
- console `error`/`warn` count: `0`.

Interaction checks:

- Pointer move, drag, and click were run in the in-app Browser.
- Observed state after interaction: `interdictionCount: 2`, `erasureTrailCount: 1`, `erasureBurstCount: 2`, `lastInterdictionCount: 47`, `fieldScarCount: 65`, `forbiddenDensity: 0.4512`, and about `60 FPS`.
- Guidance updated to `47 nearby futures forbidden. Forbidden sound is active absence.`
- The state readout receded after the first 16 seconds.
- console `error`/`warn` count: `0`.
- Screenshot review showed a darker quiet field, pale actual incisions, faint rejected ghost threads, black forbidden scars/voids, and bottom score-strip notation.

Observe silently path:

- **Observe silently** button count: `1`.
- After clicking it: `started: true`, `muted: true`, `audioStarted: true`, `overlayVisible: false`, `collapseCount: 2`, `fieldScarCount: 6`, `fieldLabelCount: 6`.
- The same first-time visual sequence appeared while muted.
- console `error`/`warn` count: `0`.

Score snapshot:

- Hidden score snapshot parsed successfully.
- `visualEdition`: `v0.3 Visual Dramaturgy Edition`
- `visualDramaturgy.fieldScars` was present with `69` exported active scars in the observed muted run.
- Exported field scars included actual, rejected, and forbidden scar kinds.

Known verification limits:

- The in-app Browser still reported `AudioContext.state: suspended` after automated Start, matching the previous in-app audio backend limitation.
- A normal Chrome check was attempted through the Codex Chrome Extension, but new tab creation was blocked with `tabs.create blocked by ChatGPT Atlas: unresolved destination group`, and the extension reported `0` available tabs. Therefore `audioState: running` could not be re-confirmed in Chrome for v0.3.
- Audio synthesis was not structurally changed; click direct audio was reduced by removing its erasure-gesture call.

### v0.3 Easing Follow-Up — 2026-06-13

Change intent:

- Smooth the small void circles created during drag so they ease in and fade out instead of appearing or disappearing abruptly.
- Reduce drag jitter by removing direct `movementX` / `movementY` radius spikes.
- Make rejected / memory connector lines one step brighter so the score feels more visibly networked.

Checks:

- `node --check app.js` passed.
- `git diff --check` passed.
- In-app Browser loaded `styles.css?v=20260613v03b` and `app.js?v=20260613v03b`.
- After Start and a drag path, observed state included `erasureTrailCount: 1`, `erasureBurstCount: 1`, `interdictionCount: 1`, `forbiddenZoneCount: 7`, `rejectedAfterimageCount: 75`, and about `60 FPS`.
- Console `error`/`warn` count: `0`.
- Screenshot review showed smoother drag void presence and brighter connecting score lines while keeping the dark restrained field.

### v0.3 Recovery Softening Follow-Up — 2026-06-13

Change intent:

- Further soften drag-spawned small void circles by lengthening their ease-in/ease-out windows and removing minimum ring/spoke opacity.
- Make forbidden candidate absences fade out before release.
- Make returning sound particles fade and scale back in over about 3.6 seconds instead of reappearing at full size.

Checks:

- `node --check app.js` passed.
- `git diff --check` passed.
- In-app Browser loaded `styles.css?v=20260613v03c` and `app.js?v=20260613v03c`.
- After Start and a drag path, observed state included `erasureTrailCount: 1`, `erasureBurstCount: 1`, `interdictionCount: 1`, `forbiddenZoneCount: 7`, `fieldScarCount: 13`, and about `60 FPS`.
- After waiting into the recovery phase, observed state included `collapseCount: 24`, `fieldScarCount: 65`, `rejectedAfterimageCount: 53`, and about `60 FPS`.
- Console `error`/`warn` count: `0`.
- Screenshot review showed softer void persistence and less abrupt particle return while preserving the dark score field.

### v0.3 Drag Disappearance Final Tuning - 2026-06-13

User follow-up: drag-born small voids now entered softly, and recovering sound particles were smooth, but the disappearance still felt too abrupt.

Changes made:

- Split drag prohibition timing into semantic expiry and visual expiry: `expiresAt` still ends the forbidden pressure, while `visualExpiresAt` keeps the small voids and drag trail fading for a few additional seconds.
- Added semantic guards in `pressureForCandidate` so visually fading expired zones/trails do not continue to suppress candidates.
- Extended drag-zone outro easing and lowered the drag detail cutoff so the fine ring/dash layer does not blink away before the void body has faded.
- Extended erasure-trail visual life while preserving the original interdiction duration.
- Cache-busted browser assets to `styles.css?v=20260613v03e` and `app.js?v=20260613v03e`.

Checks:

- `node --check app.js` passed.
- `git diff --check` passed.
- In-app Browser loaded `styles.css?v=20260613v03e` and `app.js?v=20260613v03e`.
- After Start and a drag path, observed dataset included `candidateCount: 500`, `collapseCount: 2`, `forbiddenZoneCount: 6`, `erasureTrailCount: 1`, `erasureBurstCount: 1`, `interdictionCount: 1`, `lastInterdictionCount: 11`, and about `60 FPS`.
- Around 10 seconds after drag, observed `erasureTrailCount: 1`, `erasureBurstCount: 0`, `interdictionPressure: 0.0000`, and about `60 FPS`, confirming the trail remained as visual residue without active interdiction pressure.
- Around 18 seconds after drag, observed `erasureTrailCount: 0`, continued autonomous collapse, and about `60 FPS`.
- Console `error`/`warn` count: `0`.
- Screenshot review across early/mid/late drag states showed the drag scar and small voids easing out instead of cutting off, while the particle recovery behavior from the prior pass stayed unchanged.

### v0.3 Drag Erasure Reframing - 2026-06-13

User follow-up: drag could still read as drawing sound. The desired interaction is closer to the v0.1 eraser feeling: drag removes stars / possible sounds, and possibility slowly returns.

Review:

- Concept / interaction review confirmed the risk that continuous trail marks and repeated small void circles can read as musical inscription.
- Decision: drag should be treated as erasure, not drawing. Candidate loss and broken score grid should carry the gesture; trail marks should remain subordinate as dark absence.

Changes made:

- Drag-spawned circular voids are no longer drawn as individual marks.
- Active drag trails now render after the possibility particles, so the drag pass visibly removes or darkens the particles beneath it.
- The score grid now breaks near active erasure trails instead of simply bending continuously through them.
- Drag candidate absences use a darker hole treatment without pale ring decoration.
- Persistent drag field scars render as rubbed-out corridors and black sediment rather than decorative stroked lines.
- Overlay / documentation wording now says drag erases possible futures rather than writing or carving a scar.
- Cache-busted browser assets to `styles.css?v=20260613v03g` and `app.js?v=20260613v03g`.

Checks:

- `node --check app.js` passed.
- `git diff --check` passed.
- In-app Browser loaded `styles.css?v=20260613v03g` and `app.js?v=20260613v03g`.
- Overlay hint read: `Move to forbid. Drag to erase possible futures. Click to collapse a local future. Press H to return to this theory.`
- After Start and a drag path, observed dataset included `candidateCount: 500`, `collapseCount: 1`, `forbiddenZoneCount: 5`, `erasureTrailCount: 1`, `erasureBurstCount: 1`, `interdictionCount: 1`, `lastInterdictionCount: 32`, and about `60 FPS`.
- Around 12 seconds after drag, observed `erasureTrailCount: 1`, `erasureBurstCount: 0`, `interdictionPressure: 0.0000`, and about `60 FPS`, confirming visual residue without active interdiction pressure.
- Around 18 seconds after drag, observed `erasureTrailCount: 0`, continued autonomous collapse, and about `60 FPS`.
- Console `error`/`warn` count: `0`.
- Screenshot review showed the drag area as a rubbed-out absence in the particle/grid field rather than a chain of newly drawn circles.
