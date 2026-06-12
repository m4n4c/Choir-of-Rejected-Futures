````markdown
# PLAN.md — “Choir of Rejected Futures” MVP

Build a polished, self-contained browser artwork called:

# Choir of Rejected Futures / 棄却された未来の合唱

This is not a normal music toy, not a reactive visualizer, and not a conventional generative ambient piece.

The artwork is based on a new music theory:

Music is not the sequence of sounds that are played.
Music is the relation between:
- A(t): the one sound that becomes actual,
- R(t): the many possible sounds that were rejected,
- F(t): the sounds that became forbidden and can no longer occur.

The user should experience the pressure of unrealized music.

The final MVP must run entirely inside a personal computer.
No microphone.
No external samples.
No MIDI input.
No server-side generation.
No AI API calls.
No copyrighted assets.
Use browser-native technologies unless there is a strong reason not to.

The preferred implementation is vanilla HTML, CSS, and JavaScript using:
- Web Audio API for sound
- Canvas 2D or WebGL for visuals
- No heavy framework
- No required build step unless the repository already has one

If the repository is empty, create a simple static app with at least:
- index.html
- styles.css
- app.js or src modules
- README.md
- THEORY.md

The app must be enjoyable and complete enough that a user can open it, press Start, and experience a coherent audiovisual piece.

---

## 1. Conceptual Non-Negotiables

Do not implement a simple “particles make sounds” toy.

Do not implement a keyboard instrument.

Do not let mouse clicks directly play notes.

Do not make a standard audio visualizer.

Do not treat rejected sounds as irrelevant.

The core perceptual structure must be:

1. Many possible sounds are visible.
2. One sound collapses into actuality.
3. Nearby rejected sounds become faint ghost tones or afterimages.
4. Forbidden sounds become dark voids, gaps, or erased regions.
5. The user interacts mainly by making sounds impossible, not by triggering sounds.
6. The system internally censors its own recent sounds, so played sounds temporarily become less possible in the future.

The experience should feel like:
- listening to music that almost happened,
- watching possibility collapse,
- hearing the ghosts of discarded musical futures,
- encountering a system that loses future options as it expresses itself.

It does not need to be “beautiful” in the conventional sense.
It must be conceptually convincing, sensorially engaging, and not boring.

---

## 2. Required Subagent Workflow

Before implementation, use subagents if the Codex environment supports them.

Spawn separate subagents for the following roles, wait for all of them, then synthesize their findings before writing final implementation code.

If actual subagents are unavailable, simulate this process by writing a short internal design report with the same role headings before coding.

### Subagent A — Concept Integrity
Review the theory and identify implementation choices that would weaken the concept.
Ensure the final app does not collapse into a generic music visualizer.
Define how A(t), R(t), and F(t) are represented in both sound and image.

### Subagent B — Audio System
Design the Web Audio architecture.
Prioritize expressive sound, controlled volume, ghost tones, forbidden silence, and non-conventional musical behavior.
Make sure sound is interesting over multiple minutes.

### Subagent C — Visual System
Design the visual language.
The visuals should look like a counterfactual score: particles, afterimages, actual-event traces, forbidden voids, entropy haze, and collapsing possibility fields.

### Subagent D — Interaction
Design the user interaction.
The user must not “play notes.”
The user should censor, forbid, erase, bias, or destabilize possible sounds.

### Subagent E — Verification and Performance
Plan how to verify:
- the app runs locally,
- there are no console errors,
- audio starts only after user gesture,
- frame rate remains acceptable,
- controls work,
- the concept is legible.

### Subagent F — Documentation and Framing
Write the conceptual framing for README.md, THEORY.md, and the in-app intro overlay.
The text should be concise, poetic, and precise.

After collecting or simulating the subagent outputs, create a short implementation strategy and then implement.

Do not stop after planning.
Do not stop after a merely functional prototype.
Implement, run, inspect, revise, and polish.

---

## 3. Core System Model

Represent the artwork as a living possibility field.

Each candidate sound particle should have properties such as:

```js
{
  id,
  x,
  y,
  frequency,
  duration,
  amplitude,
  waveform,
  probability,
  brightness,
  roughness,
  pan,
  timbre,
  age,
  memoryWeight,
  forbiddenUntil
}
````

At any time, the field contains hundreds of possible sounds.

Recommended default:

* 500 candidates
* frequency range roughly 35 Hz to 6000 Hz
* log-frequency mapping rather than linear pitch mapping
* no strict 12-tone equal temperament
* microtonal and continuous pitch behavior is preferred
* candidates drift slowly over time
* probabilities evolve over time
* the field should never feel completely static

Every collapse cycle:

1. Update the field.
2. Remove or penalize forbidden candidates.
3. Select one candidate as A(t), the actual event.
4. Select nearby or related rejected candidates as R(t), the ghost cloud.
5. Render forbidden zones F(t) as voids or erasures.
6. Play the actual sound clearly.
7. Play rejected sounds very quietly as ghost tones.
8. Record the event in a counterfactual score log.
9. Apply self-censorship so the actual event creates a temporary forbidden shadow.

Collapse interval:

* Randomized between roughly 700 ms and 1600 ms by default.
* User controls may adjust this.

Sometimes the correct actual event is silence.
A silent collapse should still create a visual event.
This is important: silence is not absence; silence is maximum unrealized pressure.

---

## 4. Selection Policies

Implement at least 4 selectable policies.

The policies should change the philosophical behavior of the piece, not just randomize notes.

Suggested policies:

### Policy 1: Probable Collapse

Selects a candidate with high probability.
This feels closest to “normal” musical expectation.

### Policy 2: Rejected Gravity

Selects a candidate that is surrounded by many strong rejected candidates.
This makes the rejected cloud perceptually important.

### Policy 3: Improbable Continuity

Selects a low-probability candidate that still has some relation to recent memory.
This creates strange but not totally random continuity.

### Policy 4: Self-Censoring Field

Strongly avoids frequencies and timbres that were recently actualized.
The piece loses access to its own voice over time.

Optional additional policy:

### Policy 5: Near-Silence Collapse

As forbidden density increases, actual events become rarer and ghosts become more prominent.

---

## 5. Audio Design Requirements

Use Web Audio API.

There must be a clear audio start button because browser audio should begin after user interaction.

Implement a safe audio chain:

* AudioContext
* master gain
* compressor or limiter
* optional delay/reverb-like feedback
* volume control
* mute control

Sound sources may include:

* sine oscillator
* triangle oscillator
* saw oscillator used sparingly
* filtered noise
* FM-like tones
* short grain-like bursts
* resonant filtered impulses
* subtle stereo panning

Actual sounds:

* audible and distinct
* shaped with envelopes
* not too loud
* not always tonal
* not locked to a beat grid
* sometimes unstable, rough, or fragile

Rejected ghost tones:

* very quiet
* short or mist-like
* related to the selected actual sound
* should feel like nearby possible futures
* do not overpower actual sounds
* use lower gain, filtering, detuning, and stereo spread

Forbidden regions:

* should not produce normal sound
* may create perceptual holes by suppressing ghost density or reducing local sonic activity
* should be felt as absence, not as another effect

Internal self-censorship:
After a sound becomes actual, similar frequency/timbre regions become temporarily forbidden.
This simulates a system that cannot immediately repeat what it has already said.

The result should not be a conventional melody generator.
It should feel like a sound-world negotiating with its own erased futures.

---

## 6. Visual Design Requirements

The visual system should be a “counterfactual score,” not a music video.

Use a dark background.

Represent:

* possible sounds as particles or field nodes,
* actual events as bright flares, lines, or ruptures,
* rejected candidates as fading afterimages or ghost clouds,
* forbidden regions as dark voids, dead zones, black membranes, or erasures,
* entropy as haze, density, instability, or visual noise,
* memory as trails or scars.

Recommended mapping:

* x-axis: log frequency or spectral position
* y-axis: timbre / roughness / probability / pan hybrid
* particle size: probability or amplitude
* opacity: readiness to become actual
* color or brightness: timbre / spectral centroid / actuality status
* dark circles or distorted fields: forbidden zones

There should be a visible actual-event history.
This may appear as a thin line, scars, constellation paths, or collapsed score traces.

There should be a bottom or side “score strip” showing recent A/R/F events:

* actual events as marks
* rejected density as haze
* forbidden density as black intervals

Use high-DPI canvas handling.
Resize cleanly.
Performance should remain acceptable with 500 particles.

The visuals should remain interesting even if the user does nothing.

---

## 7. Interaction Design

The user should not play notes.

The user should make futures impossible.

Required interactions:

### Mouse movement

Creates or moves a temporary forbidden zone.
Candidates near the cursor cannot be selected while the zone is active.

### Mouse drag

Intensifies erasure.
Dragging should carve a stronger forbidden path through the possibility field.

### Click

Does not play a note.
Click should perform a hard local deletion, temporary freeze, or immediate counterfactual collapse near the cursor.
Make clear through behavior that clicking removes or forbids possibilities rather than performing them.

### Keyboard

Implement:

* Space: pause/resume collapse
* R: reset field with a new seed
* S: export counterfactual score JSON
* H: show/hide theory overlay
* F: fullscreen if feasible
* 1–4: switch selection policies

### Controls

Add a compact control panel with:

* master volume
* ghost volume
* entropy
* collapse speed
* forbidden radius
* self-censorship duration
* candidate count if feasible
* policy selector
* reset button
* export score button

Controls should not dominate the artwork.
Default mode should feel like an artwork, not a dashboard.

---

## 8. In-App Text

On load, show a brief intro overlay.

Suggested text:

“Music is not what sounded.
Music is the shape of everything that was lost when one sound became real.

In this piece, every particle is a possible sound.
Only one becomes actual.
The others remain as ghosts.
Some become forbidden.

You do not play this instrument.
You erase its futures.”

Button:
“Start collapse”

Include the title:
“Choir of Rejected Futures / 棄却された未来の合唱”

The overlay should be dismissible.
The theory should be viewable again with H.

---

## 9. Counterfactual Score Export

Implement an export function that downloads a JSON file.

The score should include:

* metadata
* seed
* settings
* candidate count
* event history
* actual events
* rejected ghost summaries
* forbidden zones
* policy changes
* timestamps

Example structure:

```json
{
  "title": "Choir of Rejected Futures",
  "theory": "Counterfactual Music",
  "seed": 123456,
  "settings": {},
  "events": [
    {
      "time": 1.42,
      "type": "collapse",
      "actual": {
        "frequency": 432.1,
        "duration": 0.8,
        "timbre": "fm",
        "probability": 0.31
      },
      "rejected": {
        "count": 16,
        "frequencyRange": [390, 510],
        "averageProbability": 0.22
      },
      "forbiddenDensity": 0.18,
      "policy": "Rejected Gravity"
    }
  ]
}
```

This JSON is both documentation and a new form of score.

---

## 10. Documentation

Create README.md with:

* what the piece is,
* how to run it,
* how to interact with it,
* what A(t), R(t), and F(t) mean,
* why the mouse forbids instead of playing,
* how to export the score,
* how to extend it later with microphone input.

Create THEORY.md with:

* the conceptual theory,
* definitions of actual, rejected, and forbidden sound,
* explanation of counterfactual harmony, melody, rhythm, silence, and cadence,
* relationship to conceptual music and contemporary art,
* note that the MVP is PC-internal and intentionally does not use microphone input.

Keep the writing concise and strong.
Avoid academic bloat.
Make the concept legible to artists, designers, musicians, and programmers.

---

## 11. Verification Requirements

Before declaring completion:

1. Run the app locally.
2. Confirm there are no obvious console errors.
3. Confirm audio starts after pressing Start.
4. Confirm the piece continues automatically without user input.
5. Confirm mouse movement forbids candidates rather than playing notes.
6. Confirm clicks erase, forbid, or collapse possibilities without acting like a normal trigger pad.
7. Confirm all controls work.
8. Confirm exported JSON downloads correctly.
9. Confirm visuals remain active and meaningful.
10. Confirm sound is audible but not dangerously loud or clipping.
11. Perform at least one self-review pass from the perspective of each subagent role.
12. Revise at least once after initial implementation.

If automated browser testing is available, use it.
If Playwright or an equivalent tool is available, open the app and inspect it interactively.
If no browser automation is available, provide clear manual verification steps in README.md.

---

## 12. Aesthetic Acceptance Criteria

The MVP is successful only if:

* It feels like a coherent artwork, not just a technical demo.
* The user can perceive that many possible sounds exist before one is selected.
* Rejected sounds matter perceptually.
* Forbidden regions matter perceptually.
* Interaction is conceptually inverted: the user removes futures instead of performing notes.
* The sound is not merely random beeps.
* The visual world makes the theory understandable without a long explanation.
* Silence and absence feel active.
* The system has memory.
* The result can run for several minutes without becoming immediately exhausted.

If the first implementation feels too ordinary, revise it.

Do not choose the easiest implementation if it weakens the idea.
Do not conclude early.
Prioritize conceptual clarity, audio-visual experience, and a polished first encounter.

---

## 13. Final Response Expected from Codex

When finished, report:

* files created or changed,
* how to run the app,
* what was verified,
* remaining limitations,
* how the MVP preserves the theory,
* suggested next step for a future microphone version.

The final product should be a local browser artwork that lets the user hear and see a new music theory:
not music as sounded notes,
but music as the collapse, rejection, and censorship of possible sounds.

````
