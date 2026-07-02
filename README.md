# Choir of Rejected Futures / 棄却された未来の合唱

**Counterfactual Music / 反実仮想音楽**

![A collapse in progress: pale actual incisions, faint rejected ghost threads, and a hard-veto void of forbidden futures](assets/collapse-loop.gif)

*Every dot is a sound that has not happened yet. A collapse makes one actual (the warm vertical incision), leaves the rest as rejected ghosts (the cool dashed threads), and the viewer's own drags and clicks forbid futures outright (the black voids where possibility is simply missing).*

## Caption

この作品では、音楽は「鳴った音」の連なりではなく、ひとつの音が現実化するたびに失われていく無数の可能性として現れる。画面に漂う粒は、まだ鳴っていない音の候補であり、システムはその中からただひとつを選び、残りを幽かなゴーストとして場に残す。鑑賞者は音を演奏するのではない。マウスの動きやクリックによって、これから鳴るはずだった未来を禁じ、消し、沈黙へ近づけていく。ここで聴こえるのは、音そのものだけではなく、選ばれなかった音、禁じられた音、そして二度と起こらないかもしれない未来たちの合唱である。

## Concept

`Choir of Rejected Futures` is a self-contained browser sound artwork based on a counterfactual music theory:

- `A(t)` is the one sound that becomes actual.
- `R(t)` is the cloud of sounds that almost happened and remain as ghosts.
- `F(t)` is the field of sounds that became forbidden and can no longer occur.

The user does not play notes. The user forbids futures.

## What You're Seeing

The field is quiet by design; it is a score, not a music video. These four moments from a single session show what the quiet is made of:

| Latent field | Actual + rejected | Forbidden erasure | Hard veto |
| --- | --- | --- | --- |
| ![Latent field: hundreds of possible sounds drifting before any collapse](assets/02-latent-field.png) | ![An actual collapse (pale vertical scar) with rejected ghosts left as dashed threads nearby](assets/03-actual-rejected.png) | ![A drag has erased a corridor of possible futures, leaving a dark scar in the field](assets/04-forbidden-erasure.png) | ![A click has hard-vetoed a local cluster, leaving a black void and sediment where futures used to drift](assets/hero-collapse.png) |
| Hundreds of candidate sounds drift; none have happened yet. | `A(t)`: one candidate becomes real and scars the score. Nearby `R(t)` ghosts remain as faint threads. | Dragging reads as an eraser: `F(t)` removes a corridor of possible futures rather than drawing on top of them. | Clicking hard-vetoes nearby futures: they fall past the horizon and only absence remains. The score strip keeps the record. |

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

## v0.4 Legibility and Gesture Grammar

This revision changes no sound and no structure. It gives each of the three roles one consistent, quiet color, and corrects the two gestures whose visual grammar contradicted the concept:

- `A(t)` **actual is warm**: the incision core, its residual wound, and the score-strip marks share the same amber. Silent collapses stay colorless, because refusal is not warmth.
- `R(t)` **rejected is cool**: ghost threads, afterimage residues, and the R-lane share a faint blue-grey. (Previously the amber accent was split inconsistently between A and R labels.)
- `F(t)` **forbidden stays achromatic**: active absence eats color, so it remains black sediment and voids.
- The latent field is slightly more present: the dimmest candidates now have a visibility floor, so the field reads as hundreds of waiting sounds instead of near-darkness on common laptop screens.
- The hard veto now absorbs instead of radiating: the click ring contracts past its own horizon and the lost futures visibly fall inward before settling as scar ticks. The most destructive gesture no longer borrows the visual grammar of a played note.
- Per-future loss rings are gone entirely. Circling each absent candidate made the censored more present than it had been alive; absence that is annotated becomes presence. A veto now leaves only the infall, black sediment, and the missing texture of possibility. Enumerating what was lost is the work of the score strip and the exported JSON, never the field.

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
