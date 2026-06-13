# Choir of Rejected Futures / 棄却された未来の合唱

**Counterfactual Music / 反実仮想音楽**

## Caption

この作品では、音楽は「鳴った音」の連なりではなく、ひとつの音が現実化するたびに失われていく無数の可能性として現れる。画面に漂う粒は、まだ鳴っていない音の候補であり、システムはその中からただひとつを選び、残りを幽かなゴーストとして場に残す。鑑賞者は音を演奏するのではない。マウスの動きやクリックによって、これから鳴るはずだった未来を禁じ、消し、沈黙へ近づけていく。ここで聴こえるのは、音そのものだけではなく、選ばれなかった音、禁じられた音、そして二度と起こらないかもしれない未来たちの合唱である。

## Concept

`Choir of Rejected Futures` is a self-contained browser sound artwork based on a counterfactual music theory:

- `A(t)` is the one sound that becomes actual.
- `R(t)` is the cloud of sounds that almost happened and remain as ghosts.
- `F(t)` is the field of sounds that became forbidden and can no longer occur.

The user does not play notes. The user forbids futures.

## v0.2 Refinement

This revision keeps the MVP small and makes the inversion more immediate:

- The first law is **Self-Censoring Field**, so the system begins by losing access to its own recent voice.
- Start now opens a short score-synchronized guidance sequence: possible field, actual collapse, rejected ghosts, forbidden erasure.
- `F(t)` removes visible candidates and leaves black scars, not just dark decoration.
- Dragging and clicking record interdictions: nearby futures become unavailable and remain in the score ledger.
- Silent collapses and hard vetoes create brief loss gestures in the audio graph instead of new playable notes.

## v0.3 Visual Dramaturgy Edition

This revision keeps the audio structure intact and strengthens the visual score:

- Collapse now has a clearer time shape: latent field, pre-collapse tension, actual rupture, rejected afterglow, forbidden absorption, and memory scar.
- `A(t)` is drawn as a pale incision and a residual score wound, not a decorative burst.
- `R(t)` is more relational: near-miss ghosts leave faint arcs and threads around the actual event.
- `F(t)` behaves more like active absence: cursor movement bends and darkens the field, drag erases a corridor of possible futures, and click opens a silent hard-veto void.
- Drag now reads closer to an eraser than a drawing tool: particles and grid lines disappear under the gesture, then possible sound slowly returns.
- The bottom score strip now records drag and click interdictions as F-lane notation, while exported scores include `visualDramaturgy.fieldScars`.
- The first 30 seconds use brief A/R/F labels and visual emphasis, then recede.

## How to Experience

Open the published version:

```text
https://m4n4c.github.io/Choir-of-Rejected-Futures/
```

Or open `index.html` in a modern desktop browser, or run a local static server:

```sh
python3 -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

Press **Start collapse**. Audio starts only after a browser user gesture.

## Controls

- Move the pointer to create a temporary forbidden zone.
- Drag to erase possible particles from a corridor of future sound.
- Click to hard-delete nearby futures and record what was lost. It does not play a note.
- **Observe silently** starts the visual collapse muted, so the score can be watched without speaker output.
- `Space` pauses or resumes collapse.
- `R` resets the field with a new seed.
- `S` exports the counterfactual score JSON.
- `H` shows or hides the theory overlay.
- `P` shows or hides the policy/settings panel.
- `F` enters or exits fullscreen when the browser allows it.
- `1`-`5` selects the collapse policy.

The small **Policy** button reopens the settings panel after it has been hidden.

## Collapse Policies

1. **Probable Collapse** selects candidates that are already likely.
2. **Rejected Gravity** selects a candidate surrounded by many strong rejected candidates.
3. **Improbable Continuity** favors unlikely sounds that still remember the recent field.
4. **Self-Censoring Field** avoids the frequencies and timbres recently made actual.
5. **Near-Silence Collapse** lets forbidden density push the piece toward active silence.

These policies do not switch between preset songs. They change the law by which one possible sound becomes actual and the other futures are rejected.

## Specification

- Runtime: static HTML, CSS, and JavaScript.
- Visual engine: Canvas 2D.
- Audio engine: Web Audio API.
- Inputs: pointer, keyboard, and UI controls.
- Outputs: generated audio, counterfactual score field, downloadable JSON score.
- External assets: none.
- External network/API calls: none.
- Server requirement: none, except optional local static serving.
- Microphone/camera access: none.

## Counterfactual Score Export

The **Export score** button downloads JSON containing metadata, seed, settings, event history, actual events, rejected summaries, forbidden zones, policy changes, and timestamps.

The JSON is not just a log. It is a score of collapse, rejection, and censorship. In v0.3 it also includes `visualDramaturgy.fieldScars`, a compact record of actual incisions, rejected ghost residues, and forbidden erasure marks.

## Notes for Viewers

This is not an audio visualizer. The visual field is not reacting to a finished track. It is the score itself: possible sounds, actual ruptures, rejected ghosts, forbidden voids, and the memory of choices that can no longer be made.

This version intentionally runs entirely inside the browser. No samples, microphones, MIDI input, AI API calls, or server-side generation are used.
