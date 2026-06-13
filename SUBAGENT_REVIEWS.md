# Pre-Implementation Subagent Reviews

Six subagents reviewed `plan.md` before implementation. This file records the synthesized decisions used by the MVP.

## Subagent A — Concept Integrity

`R(t)` and `F(t)` are not decoration around `A(t)`. They are the piece. The user is not a performer; the user is a censor of possible music. Mouse and click actions must answer: what future did this make impossible?

## Subagent B — Audio System

Use Web Audio only after the Start gesture. Route actual events and ghost clouds through a safe gain/compressor chain. Actual tones should be varied and unstable. Rejected ghosts should be quiet, staggered, filtered, and spatial. Forbidden regions should subtract sound rather than add a new effect.

## Subagent C — Visual System

Use the canvas as a counterfactual score. Particles are possible sounds, actual events are ruptures, rejected events are ghost halos, and forbidden zones are dark erasures. The bottom strip records recent A/R/F events as notation, not analytics.

## Subagent D — Interaction

Mouse movement creates a forbidden lens. Dragging carves persistent erasure scars. Clicking performs a hard veto by freezing and deleting nearby possibilities. None of these gestures directly play notes.

## Subagent E — Verification and Performance

Verify local serving, no console errors, audio gesture gating, nonblank animation, controls, export JSON, and frame rate with about 500 candidates. Reject the result if it reads as a normal visualizer or trigger pad.

## Subagent F — Documentation and Framing

Frame the piece as counterfactual music: the pressure between what became real, what nearly happened, and what can no longer happen. Keep documentation concise and avoid calling the work an audio visualizer or generative synth.

## Post-Implementation Self-Review

### A — Concept Integrity

The implementation keeps the inversion: pointer, drag, click, policy changes, and controls alter eligibility and censorship rather than directly playing notes. `A(t)` is selected by scheduled collapse; `R(t)` remains as ghost sound/afterimage data; `F(t)` suppresses selection and appears as voids.

### B — Audio System

Web Audio uses a gated graph, compressor, actual voices, ghost grains, and an offline self-test. In automated in-app browser runs, `AudioContext` may remain `suspended`; the graph is still built only after Start, and real browser/user gestures can resume it.

### C — Visual System

Canvas rendering uses log-frequency space, particle readiness, dark forbidden voids, afterimage clouds, actual rupture marks, memory scars, and a bottom score strip. The visual state is driven by the counterfactual field rather than audio amplitude.

### D — Interaction

Mouse move creates a temporary forbidden lens. Dragging carves erasure. Click logs an interdiction and freezes nearby candidates; it does not call the audio engine. Keyboard and controls change laws and field conditions.

### E — Verification and Performance

Local static serving, JS syntax, DOM state, collapse continuation, forbidden-zone growth, policy switching, hidden JSON score parsing, and script-error filtering were verified. The in-app browser does not support download event capture, so the export path is verified by JSON snapshot and by the `Blob`/`download` implementation.

### F — Documentation and Framing

README and THEORY define A/R/F, interaction, export, constraints, and future microphone extension without reframing the work as an audio visualizer or synth toy.

## v0.2 Refinement Subagent Reviews

Six focused reviews were run again before and during the v0.2 pass. The synthesis below records the decisions applied to the implementation.

### A — Concept Integrity

The central risk was feature creep: adding more sound controls, synth behavior, or game-like feedback would weaken the work. The revision keeps `A(t)` scheduled by the system, makes `R(t)` relational to each actual scar, and moves `F(t)` to the foreground as the user's real agency.

### B — Audio Experience

Rejected tones needed to become "almost music" without turning into ambience. Audible ghosts were reduced to a smaller near-miss set, silent collapses gained a short non-pitched loss gesture, and hard vetoes duck the field instead of playing notes.

### C — Visual Legibility

Forbidden zones were too easy to read as dark decoration. v0.2 makes high-pressure candidates disappear as absences, draws drag scars as black cuts, strengthens the first moments of actual scars, and adds brief A/R/F lane labels inside the score strip.

### D — Interaction Semantics

Pointer movement, dragging, and clicking now separate their meanings. Movement creates a weak forbidden lens, dragging becomes a line scar, and clicking creates a hard-veto interdiction ledger with lost candidate summaries. The click still does not trigger a pitch.

### E — First-Time Viewer Experience

The first-time guide was implemented as a short score-synchronized whisper rather than a tutorial panel. It demonstrates possible field, actual collapse, rejected ghosts, and forbidden erasure, then fades away so the canvas remains the work.

### F — Verification

Verification focused on legibility rather than feature count: cache-busted local load, no console errors, Start overlay and panel behavior, 500-candidate runtime, score snapshot parsing, drag/click interdiction logging, Near-Silence policy behavior, pause/resume, and the known in-app browser audio limitation.
