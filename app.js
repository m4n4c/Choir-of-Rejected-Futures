(() => {
  "use strict";

  function boot() {
  const TAU = Math.PI * 2;
  const MIN_FREQ = 35;
  const MAX_FREQ = 6000;
  const SCORE_WINDOW_SECONDS = 92;
  const DEFAULT_VOLUME = 0.72;
  const MAX_VOLUME = 1.05;
  const DEFAULT_GHOST_VOLUME = 0.68;

  const canvas = document.getElementById("scoreCanvas");
  if (!canvas) {
    console.error("Missing #scoreCanvas; the counterfactual score cannot start.");
    return;
  }
  const ctx = canvas.getContext("2d", { alpha: false });
  const overlay = document.getElementById("theoryOverlay");

  const els = {
    start: document.getElementById("startButton"),
    dismiss: document.getElementById("dismissButton"),
    controlPanel: document.getElementById("controlPanel"),
    panelToggle: document.getElementById("panelToggleButton"),
    panelClose: document.getElementById("panelCloseButton"),
    mute: document.getElementById("muteButton"),
    panelStart: document.getElementById("panelStartButton"),
    policy: document.getElementById("policySelect"),
    volume: document.getElementById("volumeControl"),
    ghosts: document.getElementById("ghostControl"),
    entropy: document.getElementById("entropyControl"),
    speed: document.getElementById("speedControl"),
    radius: document.getElementById("radiusControl"),
    censor: document.getElementById("censorControl"),
    candidates: document.getElementById("candidateControl"),
    reset: document.getElementById("resetButton"),
    export: document.getElementById("exportButton"),
    pause: document.getElementById("pauseButton"),
    theory: document.getElementById("theoryButton"),
    guidance: document.getElementById("guidanceText"),
    collapseReadout: document.getElementById("collapseReadout"),
    silenceReadout: document.getElementById("silenceReadout"),
    forbiddenReadout: document.getElementById("forbiddenReadout")
  };

  const policies = {
    probable: "Probable Collapse",
    gravity: "Rejected Gravity",
    improbable: "Improbable Continuity",
    self: "Self-Censoring Field",
    silence: "Near-Silence Collapse"
  };

  const state = {
    seed: Math.floor(Math.random() * 2147483647),
    rng: null,
    started: false,
    paused: false,
    muted: false,
    startTime: performance.now(),
    lastFrame: performance.now(),
    nextCollapseAt: performance.now() + 1200,
    width: 1,
    height: 1,
    dpr: 1,
    mainHeight: 1,
    scoreHeight: 1,
    candidates: [],
    actualTraces: [],
    rejectedAfterimages: [],
    forbiddenZones: [],
    erasureBursts: [],
    erasureTrails: [],
    interdictions: [],
    memoryScars: [],
    scoreEvents: [],
    policyChanges: [],
    actualHistory: [],
    collapseCount: 0,
    silentCollapseCount: 0,
    lastForbiddenDensity: 0,
    lastRejectedCount: 0,
    lastActual: null,
    lastSnapshotAt: 0,
    panelCollapsed: false,
    fps: 60,
    frameSamples: [],
    pointer: {
      active: false,
      dragging: false,
      x: 0,
      y: 0,
      lastMove: 0,
      lastScar: 0,
      pressStartX: 0,
      pressStartY: 0,
      pressStartTime: 0,
      hasDragged: false,
      activeTrail: null,
      suppressClickUntil: 0
    },
    recentInterdictionPressure: 0,
    guidance: {
      startedAt: 0,
      lastText: "",
      moveCount: 0,
      dragCount: 0,
      clickCount: 0,
      firstInteractionAt: 0
    },
    settings: readSettings()
  };

  state.rng = mulberry32(state.seed);

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.actualBus = null;
      this.ghostBus = null;
      this.lossBus = null;
      this.delaySend = null;
      this.delay = null;
      this.delayFeedback = null;
      this.delayWet = null;
      this.actualNotch = null;
      this.ghostNotch = null;
      this.lossFilter = null;
      this.compressor = null;
      this.limiter = null;
      this.noiseBuffer = null;
      this.started = false;
      this.selfTestStatus = "pending";
      this.selfTestPeak = 0;
    }

    async ensure() {
      if (!this.ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Context();
        this.buildGraph();
      }

      this.primeUnlock();
      this.started = true;
      this.setMaster(state.settings.volume, state.muted);
      this.setGhost(state.settings.ghostVolume);
      if (this.ctx.state !== "running") {
        await Promise.race([
          this.ctx.resume(),
          new Promise((resolve) => window.setTimeout(resolve, 220))
        ]);
      }
    }

    buildGraph() {
      const audioCtx = this.ctx;
      this.masterGain = audioCtx.createGain();
      this.masterGain.gain.value = DEFAULT_VOLUME;

      this.actualBus = audioCtx.createGain();
      this.actualBus.gain.value = 1;

      this.ghostBus = audioCtx.createGain();
      this.ghostBus.gain.value = DEFAULT_GHOST_VOLUME;

      this.lossBus = audioCtx.createGain();
      this.lossBus.gain.value = 0.78;

      this.delaySend = audioCtx.createGain();
      this.delaySend.gain.value = 0.18;

      this.delay = audioCtx.createDelay(2.4);
      this.delay.delayTime.value = 0.37;

      this.delayFeedback = audioCtx.createGain();
      this.delayFeedback.gain.value = 0.21;

      const smearFilter = audioCtx.createBiquadFilter();
      smearFilter.type = "lowpass";
      smearFilter.frequency.value = 2600;
      smearFilter.Q.value = 0.3;

      this.delayWet = audioCtx.createGain();
      this.delayWet.gain.value = 0.16;

      this.compressor = audioCtx.createDynamicsCompressor();
      this.compressor.threshold.value = -18;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 8;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.18;

      this.limiter = audioCtx.createGain();
      this.limiter.gain.value = 0.96;

      this.actualNotch = audioCtx.createBiquadFilter();
      this.actualNotch.type = "notch";
      this.actualNotch.frequency.value = 90;
      this.actualNotch.Q.value = 0.7;

      this.ghostNotch = audioCtx.createBiquadFilter();
      this.ghostNotch.type = "notch";
      this.ghostNotch.frequency.value = 120;
      this.ghostNotch.Q.value = 1.1;

      this.actualBus.connect(this.actualNotch);
      this.actualNotch.connect(this.masterGain);
      this.actualBus.connect(this.delaySend);
      this.delaySend.connect(this.delay);
      this.delay.connect(smearFilter);
      smearFilter.connect(this.delayWet);
      this.delayWet.connect(this.masterGain);
      this.delay.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delay);

      const ghostFilter = audioCtx.createBiquadFilter();
      ghostFilter.type = "highpass";
      ghostFilter.frequency.value = 120;
      ghostFilter.Q.value = 0.4;
      this.ghostBus.connect(ghostFilter);
      ghostFilter.connect(this.ghostNotch);
      this.ghostNotch.connect(this.masterGain);

      this.lossFilter = audioCtx.createBiquadFilter();
      this.lossFilter.type = "bandpass";
      this.lossFilter.frequency.value = 720;
      this.lossFilter.Q.value = 0.7;
      this.lossBus.connect(this.lossFilter);
      this.lossFilter.connect(this.masterGain);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.limiter);
      this.limiter.connect(audioCtx.destination);

      this.noiseBuffer = this.createNoiseBuffer(1.2);
    }

    primeUnlock() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.03);
      osc.frequency.value = 20;
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.035);
      window.setTimeout(() => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (_) {
          // Unlock nodes are intentionally disposable.
        }
      }, 120);
    }

    createNoiseBuffer(seconds) {
      const audioCtx = this.ctx;
      const buffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * seconds), audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    setMaster(value, muted) {
      if (!this.masterGain || !this.ctx) return;
      const target = muted ? 0 : clamp(value, 0, MAX_VOLUME);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.035);
    }

    setGhost(value) {
      if (!this.ghostBus || !this.ctx) return;
      this.ghostBus.gain.setTargetAtTime(clamp(value, 0, 1), this.ctx.currentTime, 0.04);
    }

    playCollapse(actual, rejected, collapseState) {
      if (!this.started || !this.ctx || !actual || collapseState.silent) return;

      const audioCtx = this.ctx;
      const now = audioCtx.currentTime + 0.018;
      const pressure = clamp(collapseState.forbiddenDensity, 0, 1);
      this.delaySend.gain.setTargetAtTime(0.22 * (1 - pressure * 0.72), now, 0.05);
      this.delayWet.gain.setTargetAtTime(0.18 * (1 - pressure * 0.58), now, 0.05);

      const family = actual.waveform || "sine";
      if (family === "dust") {
        this.playResonantDust(actual, now, pressure);
      } else if (family === "partial") {
        this.playSubmergedPartial(actual, now, pressure);
      } else if (family === "triangle") {
        this.playTriangleGlass(actual, now, pressure);
      } else {
        this.playFragileFm(actual, now, pressure);
      }

      const maxGhosts = Math.min(rejected.length, collapseState.policy === "gravity" ? 10 : 8);
      for (let i = 0; i < maxGhosts; i += 1) {
        this.playGhost(rejected[i], now + 0.01 + i * 0.006, pressure);
      }
    }

    playSilentCollapse(anchor, rejected, collapseState) {
      if (!this.started || !this.ctx) return;

      const audioCtx = this.ctx;
      const now = audioCtx.currentTime + 0.014;
      const pressure = clamp(collapseState.forbiddenDensity, 0, 1);
      const silencePolicy = collapseState.policy === "silence";
      this.duckBuses(silencePolicy ? 0.78 : 0.58, now, silencePolicy ? 0.34 : 0.2, silencePolicy ? 0.78 : 0.48);
      this.playLossGesture(anchor, now, pressure, silencePolicy ? "near-silence" : "silent-collapse");

      const maxGhosts = Math.min(rejected.length, silencePolicy ? 6 : 4);
      for (let i = 0; i < maxGhosts; i += 1) {
        this.playGhost(rejected[i], now + 0.026 + i * 0.018, Math.min(0.95, pressure + 0.22));
      }
    }

    playErasureGesture(x, y, radius, frozen) {
      if (!this.started || !this.ctx) return;
      const now = this.ctx.currentTime + 0.01;
      const pressure = clamp((frozen || 0) / Math.max(24, state.candidates.length * 0.18), 0.08, 1);
      this.duckBuses(0.44 + pressure * 0.24, now, 0.12 + pressure * 0.18, 0.44);
      const anchor = {
        frequency: normToFreq(clamp(x / Math.max(1, state.width), 0, 1)),
        roughness: pressure,
        timbre: clamp(y / Math.max(1, state.mainHeight), 0, 1),
        pan: clamp((x / Math.max(1, state.width)) * 2 - 1, -1, 1)
      };
      this.playLossGesture(anchor, now, pressure, radius > state.settings.forbiddenRadius * 1.3 ? "hard-veto" : "erasure");
    }

    playLossGesture(anchor, now, pressure, kind) {
      if (!this.ctx || !this.lossBus || !this.lossFilter || !this.noiseBuffer) return;
      const audioCtx = this.ctx;
      const src = audioCtx.createBufferSource();
      const amp = audioCtx.createGain();
      const panner = this.makePanner(anchor?.pan || 0);
      const base = anchor?.frequency ? clamp(anchor.frequency, 65, 4200) : lerp(180, 900, state.rng());
      const sweep = kind === "hard-veto" ? 0.32 : 0.62;

      src.buffer = this.noiseBuffer;
      src.playbackRate.value = kind === "near-silence" ? 0.42 : 0.72 + pressure * 0.46;
      this.lossFilter.frequency.cancelScheduledValues(now);
      this.lossFilter.frequency.setValueAtTime(clamp(base * (1.6 + pressure), 90, 5200), now);
      this.lossFilter.frequency.exponentialRampToValueAtTime(clamp(base * sweep, 55, 2600), now + 0.22 + pressure * 0.18);
      this.lossFilter.Q.setTargetAtTime(kind === "hard-veto" ? 3.2 : 1.4 + pressure * 1.8, now, 0.018);

      const peak = kind === "hard-veto" ? 0.062 + pressure * 0.07 : 0.036 + pressure * 0.052;
      const stop = this.envelope(amp.gain, now, 0.004, peak, 0.04 + pressure * 0.08, 0.08, kind === "near-silence" ? 0.72 : 0.34);
      src.connect(amp);
      amp.connect(panner);
      panner.connect(this.lossBus);
      src.start(now);
      src.stop(stop);
      this.disconnectLater([src, amp, panner], stop);
    }

    duckBuses(amount, now, hold, release) {
      if (!this.ctx || !this.actualBus || !this.ghostBus) return;
      const actualTarget = clamp(1 - amount, 0.05, 1);
      const ghostTarget = clamp(state.settings.ghostVolume * (1 - amount * 0.82), 0.015, 1);
      const delayTarget = clamp(0.18 * (1 - amount * 1.15), 0.004, 0.18);

      this.actualBus.gain.cancelScheduledValues(now);
      this.ghostBus.gain.cancelScheduledValues(now);
      this.delayWet?.gain.cancelScheduledValues(now);
      this.actualBus.gain.setTargetAtTime(actualTarget, now, 0.016);
      this.ghostBus.gain.setTargetAtTime(ghostTarget, now, 0.018);
      this.delayWet?.gain.setTargetAtTime(delayTarget, now, 0.018);
      this.actualBus.gain.setTargetAtTime(1, now + hold, release);
      this.ghostBus.gain.setTargetAtTime(state.settings.ghostVolume, now + hold, release);
      this.delayWet?.gain.setTargetAtTime(0.16, now + hold, release * 1.2);
    }

    applySelfCensorship(candidate, strength = 1) {
      if (!this.ctx || !candidate || !this.actualNotch || !this.ghostNotch) return;
      const now = this.ctx.currentTime;
      const frequency = clamp(candidate.frequency, 60, 6200);
      this.actualNotch.frequency.setTargetAtTime(frequency, now, 0.035);
      this.actualNotch.Q.setTargetAtTime(0.9 + strength * 2.1, now, 0.04);
      this.ghostNotch.frequency.setTargetAtTime(frequency, now, 0.03);
      this.ghostNotch.Q.setTargetAtTime(1.8 + strength * 5.2, now, 0.04);
      this.ghostBus.gain.setTargetAtTime(state.settings.ghostVolume * clamp(0.86 - strength * 0.18, 0.45, 1), now, 0.02);
      this.ghostBus.gain.setTargetAtTime(state.settings.ghostVolume, now + 0.32, 0.42);
    }

    makePanner(pan) {
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
        return panner;
      }
      return this.ctx.createGain();
    }

    envelope(param, now, attack, peak, decay, sustain, release) {
      const safePeak = Math.max(peak, 0.0002);
      param.cancelScheduledValues(now);
      param.setValueAtTime(0.0001, now);
      param.linearRampToValueAtTime(safePeak, now + attack);
      param.exponentialRampToValueAtTime(Math.max(safePeak * sustain, 0.0002), now + attack + decay);
      param.exponentialRampToValueAtTime(0.0001, now + attack + decay + release);
      return now + attack + decay + release + 0.08;
    }

    playFragileFm(c, now, pressure) {
      const audioCtx = this.ctx;
      const carrier = audioCtx.createOscillator();
      const mod = audioCtx.createOscillator();
      const modGain = audioCtx.createGain();
      const amp = audioCtx.createGain();
      const panner = this.makePanner(c.pan);

      carrier.type = "sine";
      carrier.frequency.setValueAtTime(c.frequency, now);
      carrier.detune.setValueAtTime((c.roughness - 0.5) * 28, now);
      carrier.detune.linearRampToValueAtTime((c.timbre - 0.5) * 62, now + c.duration * 0.54);

      mod.type = "sine";
      mod.frequency.value = 1.7 + c.roughness * 7.5;
      modGain.gain.value = 8 + c.timbre * 44;
      mod.connect(modGain);
      modGain.connect(carrier.detune);

      const peak = (0.073 + c.amplitude * 0.105) * (1 - pressure * 0.48);
      const stop = this.envelope(amp.gain, now, 0.018 + c.roughness * 0.05, peak, 0.16 + c.duration * 0.18, 0.24, 0.42 + c.duration * 0.42);

      carrier.connect(amp);
      amp.connect(panner);
      panner.connect(this.actualBus);

      carrier.start(now);
      mod.start(now);
      carrier.stop(stop);
      mod.stop(stop);
      this.disconnectLater([carrier, mod, modGain, amp, panner], stop);
    }

    playTriangleGlass(c, now, pressure) {
      const audioCtx = this.ctx;
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const amp = audioCtx.createGain();
      const panner = this.makePanner(c.pan * 0.72);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(c.frequency * (0.995 + c.timbre * 0.018), now);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(clamp(c.frequency * (1.2 + c.roughness * 0.75), 80, 7600), now);
      filter.Q.value = 2 + c.brightness * 8;

      const peak = (0.064 + c.amplitude * 0.092) * (1 - pressure * 0.42);
      const stop = this.envelope(amp.gain, now, 0.012, peak, 0.24 + c.duration * 0.22, 0.18, 0.55 + c.duration * 0.38);

      osc.connect(filter);
      filter.connect(amp);
      amp.connect(panner);
      panner.connect(this.actualBus);

      osc.start(now);
      osc.stop(stop);
      this.disconnectLater([osc, filter, amp, panner], stop);
    }

    playResonantDust(c, now, pressure) {
      const audioCtx = this.ctx;
      const src = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const amp = audioCtx.createGain();
      const panner = this.makePanner(c.pan);

      src.buffer = this.noiseBuffer;
      src.playbackRate.value = 0.8 + c.timbre * 1.8;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(clamp(c.frequency, 45, 6500), now);
      filter.Q.value = 3 + c.roughness * 14;

      const peak = (0.054 + c.amplitude * 0.105) * (1 - pressure * 0.5);
      const stop = this.envelope(amp.gain, now, 0.006 + c.roughness * 0.035, peak, 0.12 + c.duration * 0.12, 0.08, 0.3 + c.duration * 0.36);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(panner);
      panner.connect(this.actualBus);
      src.start(now);
      src.stop(stop);
      this.disconnectLater([src, filter, amp, panner], stop);
    }

    playSubmergedPartial(c, now, pressure) {
      const ratios = [1, 1.37 + c.timbre * 0.08, 2.11 - c.roughness * 0.11];
      const nodes = [];
      const audioCtx = this.ctx;
      const amp = audioCtx.createGain();
      const panner = this.makePanner(c.pan * 0.86);
      const filter = audioCtx.createBiquadFilter();

      filter.type = "lowpass";
      filter.frequency.value = clamp(c.frequency * (2.2 + c.brightness * 2.5), 220, 8200);
      filter.Q.value = 0.2 + c.roughness * 1.8;

      ratios.forEach((ratio, index) => {
        const osc = audioCtx.createOscillator();
        const localGain = audioCtx.createGain();
        osc.type = index === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(clamp(c.frequency * ratio, 25, 9200), now);
        localGain.gain.value = [0.75, 0.28, 0.18][index];
        osc.connect(localGain);
        localGain.connect(filter);
        osc.start(now + index * 0.012);
        nodes.push(osc, localGain);
      });

      const peak = (0.06 + c.amplitude * 0.095) * (1 - pressure * 0.5);
      const stop = this.envelope(amp.gain, now, 0.04, peak, 0.34 + c.duration * 0.22, 0.2, 0.72 + c.duration * 0.28);
      filter.connect(amp);
      amp.connect(panner);
      panner.connect(this.actualBus);

      nodes.forEach((node) => {
        if (node.stop) node.stop(stop);
      });
      this.disconnectLater([...nodes, filter, amp, panner], stop);
    }

    playGhost(ghost, now, pressure) {
      const audioCtx = this.ctx;
      const c = ghost.candidate;
      const amp = audioCtx.createGain();
      const panner = this.makePanner(clamp(c.pan * 1.35 + (ghost.side || 0), -1, 1));
      const filter = audioCtx.createBiquadFilter();
      const useNoise = c.waveform === "dust" || c.roughness > 0.76;
      const detune = Math.pow(2, ((ghost.detuneCents || 0) / 1200));
      const duration = 0.08 + ghost.weight * 0.48;
      const peak = (0.004 + ghost.weight * 0.014) * state.settings.ghostVolume * (1 - pressure * 0.55);

      filter.type = useNoise ? "bandpass" : "highpass";
      filter.frequency.value = useNoise ? clamp(c.frequency * detune, 70, 7000) : clamp(c.frequency * 0.34, 50, 1800);
      filter.Q.value = useNoise ? 2 + c.roughness * 8 : 0.35;

      const stop = this.envelope(amp.gain, now + ghost.delay, 0.006, peak, duration * 0.44, 0.18, duration * 0.78);

      if (useNoise) {
        const src = audioCtx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.playbackRate.value = 0.65 + c.timbre * 2.1;
        src.connect(filter);
        filter.connect(amp);
        amp.connect(panner);
        panner.connect(this.ghostBus);
        src.start(now + ghost.delay);
        src.stop(stop);
        this.disconnectLater([src, filter, amp, panner], stop);
        return;
      }

      const osc = audioCtx.createOscillator();
      osc.type = c.waveform === "triangle" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(clamp(c.frequency * detune, 28, 8200), now + ghost.delay);
      osc.detune.setValueAtTime((c.timbre - 0.5) * 38, now + ghost.delay);
      osc.connect(filter);
      filter.connect(amp);
      amp.connect(panner);
      panner.connect(this.ghostBus);
      osc.start(now + ghost.delay);
      osc.stop(stop);
      this.disconnectLater([osc, filter, amp, panner], stop);
    }

    disconnectLater(nodes, stopTime) {
      const delayMs = Math.max(0, (stopTime - this.ctx.currentTime + 0.08) * 1000);
      window.setTimeout(() => {
        nodes.forEach((node) => {
          try {
            node.disconnect();
          } catch (_) {
            // Nodes may already be disconnected by the browser.
          }
        });
      }, delayMs);
    }

    async runSelfTest() {
      const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OfflineContext) {
        this.selfTestStatus = "unavailable";
        return;
      }

      const sampleRate = 44100;
      const offline = new OfflineContext(1, Math.floor(sampleRate * 0.42), sampleRate);
      const osc = offline.createOscillator();
      const filter = offline.createBiquadFilter();
      const gain = offline.createGain();
      const compressor = offline.createDynamicsCompressor();
      const lossBuffer = offline.createBuffer(1, Math.floor(sampleRate * 0.18), sampleRate);
      const lossData = lossBuffer.getChannelData(0);
      for (let i = 0; i < lossData.length; i += 1) {
        lossData[i] = (Math.random() * 2 - 1) * (1 - i / lossData.length);
      }
      const lossSrc = offline.createBufferSource();
      const lossFilter = offline.createBiquadFilter();
      const lossGain = offline.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, 0);
      osc.frequency.exponentialRampToValueAtTime(330, 0.18);
      filter.type = "bandpass";
      filter.frequency.value = 620;
      filter.Q.value = 3.5;
      gain.gain.setValueAtTime(0.0001, 0);
      gain.gain.linearRampToValueAtTime(0.12, 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, 0.36);
      compressor.threshold.value = -18;
      compressor.ratio.value = 8;

      lossSrc.buffer = lossBuffer;
      lossFilter.type = "bandpass";
      lossFilter.frequency.setValueAtTime(1300, 0.14);
      lossFilter.frequency.exponentialRampToValueAtTime(220, 0.34);
      lossFilter.Q.value = 1.6;
      lossGain.gain.setValueAtTime(0.0001, 0.12);
      lossGain.gain.linearRampToValueAtTime(0.036, 0.15);
      lossGain.gain.exponentialRampToValueAtTime(0.0001, 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(compressor);
      lossSrc.connect(lossFilter);
      lossFilter.connect(lossGain);
      lossGain.connect(compressor);
      compressor.connect(offline.destination);
      osc.start(0);
      osc.stop(0.38);
      lossSrc.start(0.12);
      lossSrc.stop(0.39);

      try {
        const rendered = await offline.startRendering();
        const data = rendered.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < data.length; i += 1) {
          peak = Math.max(peak, Math.abs(data[i]));
        }
        this.selfTestPeak = peak;
        this.selfTestStatus = peak > 0.002 && peak < 0.35 ? "passed" : "failed";
      } catch (error) {
        this.selfTestStatus = "failed";
        console.error("Offline audio self-test failed", error);
      }
    }
  }

  const audio = new AudioEngine();

  function readSettings() {
    return {
      volume: Number(els.volume?.value || DEFAULT_VOLUME),
      ghostVolume: Number(els.ghosts?.value || DEFAULT_GHOST_VOLUME),
      entropy: Number(els.entropy?.value || 0.46),
      speed: Number(els.speed?.value || 1),
      forbiddenRadius: Number(els.radius?.value || 92),
      censorSeconds: Number(els.censor?.value || 18),
      candidateCount: Number(els.candidates?.value || 500),
      policy: els.policy?.value || "probable"
    };
  }

  function mulberry32(seed) {
    let t = seed >>> 0;
    return function next() {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, value) {
    const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy;
    if (lengthSq === 0) return distance(px, py, ax, ay);
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
    return distance(px, py, ax + dx * t, ay + dy * t);
  }

  function freqToNorm(freq) {
    return clamp(Math.log(freq / MIN_FREQ) / Math.log(MAX_FREQ / MIN_FREQ), 0, 1);
  }

  function normToFreq(norm) {
    return MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, clamp(norm, 0, 1));
  }

  function displayFieldNorm(norm) {
    return lerp(0.012, 0.988, clamp(norm, 0, 1));
  }

  function wrap01(value) {
    return ((value % 1) + 1) % 1;
  }

  function log2Ratio(a, b) {
    return Math.abs(Math.log2(clamp(a, 1, 20000) / clamp(b, 1, 20000)));
  }

  function nowSeconds() {
    return (performance.now() - state.startTime) / 1000;
  }

  function makeCandidate(id) {
    const r = state.rng;
    const spectralPosition = r();
    const timbre = r();
    const roughness = r();
    const waveformRoll = r();
    let waveform = "sine";
    if (waveformRoll > 0.78) waveform = "dust";
    else if (waveformRoll > 0.58) waveform = "partial";
    else if (waveformRoll > 0.33) waveform = "triangle";

    return {
      id,
      spectralPosition,
      frequency: normToFreq(spectralPosition),
      duration: lerp(0.25, 2.65, Math.pow(r(), 1.35)),
      amplitude: lerp(0.18, 0.86, r()),
      waveform,
      probability: lerp(0.05, 0.86, r()),
      baseProbability: lerp(0.09, 0.82, r()),
      brightness: r(),
      roughness,
      pan: lerp(-1, 1, r()),
      timbre,
      verticalPosition: r(),
      age: 0,
      memoryWeight: 0,
      forbiddenUntil: 0,
      phase: r() * TAU,
      phase2: r() * TAU,
      drift: lerp(-0.018, 0.018, r()),
      verticalDrift: lerp(-0.014, 0.014, r()),
      erasedUntil: 0,
      erasedBy: null
    };
  }

  function resetField(newSeed = Math.floor(Math.random() * 2147483647)) {
    state.seed = newSeed;
    state.rng = mulberry32(state.seed);
    state.candidates = [];
    for (let i = 0; i < state.settings.candidateCount; i += 1) {
      state.candidates.push(makeCandidate(i));
    }

    state.actualTraces = [];
    state.rejectedAfterimages = [];
    state.forbiddenZones = [];
    state.erasureBursts = [];
    state.erasureTrails = [];
    state.interdictions = [];
    state.memoryScars = [];
    state.scoreEvents = [];
    state.policyChanges = [];
    state.actualHistory = [];
    state.collapseCount = 0;
    state.silentCollapseCount = 0;
    state.lastActual = null;
    state.lastRejectedCount = 0;
    state.lastForbiddenDensity = 0;
    state.recentInterdictionPressure = 0;
    state.guidance = {
      startedAt: 0,
      lastText: "",
      moveCount: 0,
      dragCount: 0,
      clickCount: 0,
      firstInteractionAt: 0
    };
    state.startTime = performance.now();
    state.nextCollapseAt = performance.now() + 650;
    logPolicyChange(state.settings.policy, "initial law");
  }

  function reconcileCandidateCount() {
    const target = state.settings.candidateCount;
    while (state.candidates.length < target) {
      state.candidates.push(makeCandidate(state.candidates.length));
    }
    if (state.candidates.length > target) {
      state.candidates.length = target;
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    if (state.width === width && state.height === height && state.dpr === dpr) return;

    state.width = width;
    state.height = height;
    state.dpr = dpr;
    state.scoreHeight = clamp(height * 0.15, 92, 148);
    state.mainHeight = height - state.scoreHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#050606";
    ctx.fillRect(0, 0, width, height);
  }

  function candidatePosition(c, time = performance.now()) {
    const marginX = clamp(state.width * 0.02, 18, 38);
    const marginTop = clamp(state.height * 0.035, 22, 52);
    const marginBottom = clamp(state.height * 0.032, 20, 48);
    const spectral = displayFieldNorm(c.spectralPosition ?? freqToNorm(c.frequency));
    const traitY = clamp(
      0.08 +
      c.roughness * 0.42 +
      ((c.pan + 1) / 2) * 0.22 +
      (1 - c.probability) * 0.16 +
      c.timbre * 0.16,
      0,
      1
    );
    const fieldY = displayFieldNorm(c.verticalPosition ?? traitY);
    const hybrid = clamp(lerp(fieldY, traitY, 0.24), 0, 1);
    const entropy = state.settings.entropy;
    const x = lerp(marginX, state.width - marginX, spectral) +
      Math.sin(time * 0.00018 + c.phase2) * entropy * 6;
    const y = lerp(marginTop, state.mainHeight - marginBottom, hybrid) +
      Math.sin(time * 0.00027 + c.phase) * entropy * 10;
    return { x, y };
  }

  function updateCandidates(dt, time) {
    const seconds = time / 1000;
    const entropy = state.settings.entropy;
    for (const c of state.candidates) {
      c.age += dt;
      c.memoryWeight = Math.max(0, c.memoryWeight - dt * 0.18);

      let spectral = c.spectralPosition ?? freqToNorm(c.frequency);
      spectral = wrap01(
        spectral +
        c.drift * dt * 0.052 +
        Math.sin(seconds * 0.031 + c.phase) * 0.00018 * (0.35 + entropy) +
        Math.sin(seconds * 0.013 + c.phase2) * 0.00013 * entropy
      );
      c.spectralPosition = spectral;
      c.frequency = normToFreq(spectral);

      let vertical = c.verticalPosition ?? c.timbre;
      vertical = wrap01(
        vertical +
        c.verticalDrift * dt * 0.04 +
        Math.sin(seconds * 0.021 + c.phase2) * 0.00016 * (0.45 + entropy) +
        Math.sin(seconds * 0.009 + c.phase) * 0.00012 * entropy
      );
      c.verticalPosition = vertical;

      const pulse = Math.sin(seconds * (0.025 + c.timbre * 0.035) + c.phase) * 0.16;
      const slow = Math.sin(seconds * 0.007 + c.phase2) * 0.13 * entropy;
      const memoryPenalty = c.memoryWeight * 0.42;
      const temporaryBan = c.forbiddenUntil > time ? 0.58 : 0;
      c.probability = clamp(c.baseProbability + pulse + slow - memoryPenalty - temporaryBan, 0.015, 0.98);
    }
  }

  function cleanup(time) {
    state.forbiddenZones = state.forbiddenZones.filter((zone) => zone.expiresAt > time);
    state.rejectedAfterimages = state.rejectedAfterimages.filter((g) => g.expiresAt > time);
    state.actualTraces = state.actualTraces.filter((trace) => trace.expiresAt > time);
    state.erasureBursts = state.erasureBursts.filter((burst) => burst.expiresAt > time);
    state.erasureTrails = state.erasureTrails.filter((trail) => trail.expiresAt > time);
    state.memoryScars = state.memoryScars.filter((scar) => scar.expiresAt > time);
    state.recentInterdictionPressure = Math.max(0, state.recentInterdictionPressure - 0.004);
  }

  function pressureForCandidate(c, time) {
    const pos = candidatePosition(c, time);
    let pressure = c.forbiddenUntil > time ? 0.95 : 0;
    if (c.erasedUntil > time) pressure = Math.max(pressure, 0.98);

    if (state.pointer.active && time - state.pointer.lastMove < 2400) {
      const d = distance(pos.x, pos.y, state.pointer.x, state.pointer.y);
      const local = 1 - smoothstep(state.settings.forbiddenRadius * 0.26, state.settings.forbiddenRadius, d);
      pressure += local * 0.64;
    }

    for (const zone of state.forbiddenZones) {
      const life = clamp((zone.expiresAt - time) / zone.life, 0, 1);
      const decay = zone.kind === "self" ? Math.pow(life, 0.55) : Math.pow(life, 0.75);
      if (zone.kind === "self") {
        const freqPressure = 1 - smoothstep(zone.octaves * 0.45, zone.octaves, log2Ratio(c.frequency, zone.frequency));
        const timbrePressure = 1 - smoothstep(0.18, 0.72, Math.abs(c.timbre - zone.timbre));
        pressure += zone.strength * decay * freqPressure * (0.42 + timbrePressure * 0.58);
      } else {
        const d = distance(pos.x, pos.y, zone.x, zone.y);
        const local = 1 - smoothstep(zone.radius * 0.18, zone.radius, d);
        pressure += zone.strength * decay * local;
      }
    }

    for (const trail of state.erasureTrails) {
      if (!trail.points || trail.points.length < 2) continue;
      const life = clamp((trail.expiresAt - time) / trail.life, 0, 1);
      let nearest = Infinity;
      for (let i = 1; i < trail.points.length; i += 1) {
        const a = trail.points[i - 1];
        const b = trail.points[i];
        nearest = Math.min(nearest, distanceToSegment(pos.x, pos.y, a.x, a.y, b.x, b.y));
      }
      const local = 1 - smoothstep(trail.width * 0.22, trail.width, nearest);
      pressure += trail.strength * Math.pow(life, 0.72) * local;
    }

    return clamp(pressure, 0, 1);
  }

  function estimateForbiddenDensity(time) {
    if (!state.candidates.length) return 0;
    let total = 0;
    const step = Math.max(1, Math.floor(state.candidates.length / 180));
    let count = 0;
    for (let i = 0; i < state.candidates.length; i += step) {
      total += pressureForCandidate(state.candidates[i], time);
      count += 1;
    }
    const density = count ? total / count : 0;
    state.lastForbiddenDensity = density;
    return density;
  }

  function relationScore(a, b, time) {
    const af = a.frequency || MIN_FREQ;
    const bf = b.frequency || MIN_FREQ;
    const freq = Math.exp(-log2Ratio(af, bf) * 3.2);
    const timbre = Math.max(0, 1 - Math.abs((a.timbre || 0) - b.timbre) * 1.8);
    const posA = a.__pos || candidatePosition(a, time);
    const posB = b.__pos || candidatePosition(b, time);
    const spatial = Math.max(0, 1 - distance(posA.x, posA.y, posB.x, posB.y) / 260);
    return freq * 0.52 + timbre * 0.24 + spatial * 0.24;
  }

  function nearbyDensity(candidate, time) {
    let total = 0;
    const pos = candidatePosition(candidate, time);
    candidate.__pos = pos;
    for (let i = 0; i < state.candidates.length; i += 2) {
      const other = state.candidates[i];
      if (other === candidate) continue;
      const dFreq = log2Ratio(candidate.frequency, other.frequency);
      if (dFreq > 0.72) continue;
      const otherPos = candidatePosition(other, time);
      const spatial = Math.max(0, 1 - distance(pos.x, pos.y, otherPos.x, otherPos.y) / 230);
      total += other.probability * spatial * Math.max(0, 1 - dFreq / 0.72);
    }
    delete candidate.__pos;
    return total;
  }

  function chooseActualCandidate(time) {
    const choices = [];
    let total = 0;
    const policy = state.settings.policy;
    const last = state.actualHistory[state.actualHistory.length - 1];

    for (const c of state.candidates) {
      const pressure = pressureForCandidate(c, time);
      if (pressure > 0.92) continue;

      const eligibility = Math.pow(1 - pressure, 1.7);
      let weight = Math.max(0.0001, c.probability) * eligibility;
      if (policy === "gravity") {
        weight = (0.08 + nearbyDensity(c, time)) * eligibility * (0.35 + c.probability);
      } else if (policy === "improbable") {
        const relation = last ? Math.exp(-log2Ratio(c.frequency, last.frequency) * 1.65) : 0.52;
        weight = Math.pow(1 - c.probability, 1.35) * (0.18 + relation) * eligibility;
      } else if (policy === "self") {
        const recentSimilarity = recentActualSimilarity(c);
        weight = c.probability * eligibility * Math.pow(1 - recentSimilarity, 2.4);
      } else if (policy === "silence") {
        const edge = Math.abs(freqToNorm(c.frequency) - 0.5) * 2;
        weight = (0.2 + edge + (1 - c.probability) * 0.8) * eligibility;
      }

      weight = Math.max(0, weight);
      if (weight <= 0) continue;
      choices.push({ candidate: c, weight });
      total += weight;
    }

    if (!choices.length || total <= 0) return null;

    let pick = state.rng() * total;
    for (const choice of choices) {
      pick -= choice.weight;
      if (pick <= 0) return choice.candidate;
    }
    return choices[choices.length - 1].candidate;
  }

  function recentActualSimilarity(candidate) {
    let similarity = 0;
    const recent = state.actualHistory.slice(-12);
    for (let i = 0; i < recent.length; i += 1) {
      const actual = recent[i];
      const ageWeight = (i + 1) / recent.length;
      const freq = Math.exp(-log2Ratio(candidate.frequency, actual.frequency) * 2.2);
      const timbre = Math.max(0, 1 - Math.abs(candidate.timbre - actual.timbre) * 1.5);
      similarity = Math.max(similarity, (freq * 0.68 + timbre * 0.32) * ageWeight);
    }
    return clamp(similarity, 0, 1);
  }

  function chooseSilentAnchor(time) {
    let best = null;
    let bestPressure = -1;
    for (const c of state.candidates) {
      const pressure = pressureForCandidate(c, time);
      const score = pressure + c.probability * 0.25;
      if (score > bestPressure) {
        bestPressure = score;
        best = c;
      }
    }
    return best || state.candidates[Math.floor(state.rng() * state.candidates.length)];
  }

  function collectRejected(anchor, time, density) {
    if (!anchor) return [];
    anchor.__pos = candidatePosition(anchor, time);

    const scored = [];
    for (const c of state.candidates) {
      if (c === anchor) continue;
      const pressure = pressureForCandidate(c, time);
      if (pressure > 0.97) continue;
      const relation = relationScore(anchor, c, time);
      if (relation < 0.14) continue;
      const weight = relation * (0.25 + c.probability * 0.75) * (1 - pressure * 0.72);
      scored.push({
        candidate: c,
        weight,
        relation,
        pressure,
        delay: state.rng() * 0.22,
        side: lerp(-0.35, 0.35, state.rng()),
        detuneCents: ghostDetuneCents(relation)
      });
    }
    delete anchor.__pos;

    scored.sort((a, b) => b.weight - a.weight);
    const baseCount = Math.round(lerp(24, 9, density) + state.rng() * 6);
    const count = clamp(baseCount, 6, 30);
    return scored.slice(0, count).map((entry, index) => ({
      ...entry,
      weight: clamp(entry.weight * (1 - index / (count * 1.9)), 0.04, 1)
    }));
  }

  function ghostDetuneCents(relation) {
    const nearMisses = relation > 0.72
      ? [-26, -17, -9, 11, 19, 31]
      : [-94, 86, -43, 57, 486, -492, 694, -706];
    const base = nearMisses[Math.floor(state.rng() * nearMisses.length)];
    return base + lerp(-4, 4, state.rng());
  }

  function selfCensorshipPressure() {
    if (!state.actualHistory.length) return 0;
    const recent = state.actualHistory.slice(-10);
    return clamp(recent.reduce((sum, event, index) => sum + (index + 1) / recent.length, 0) / 10, 0, 1);
  }

  function performCollapse(time) {
    const density = estimateForbiddenDensity(time);
    const policy = state.settings.policy;
    const actualCandidate = chooseActualCandidate(time);
    const cadencePhase = state.collapseCount % 33;
    const cadenceLoss = cadencePhase >= 27 ? 0.16 + (cadencePhase - 27) * 0.045 : 0;
    const silenceBias = policy === "silence" ? 0.28 : 0;
    const silenceChance = clamp(
      density * 0.45 + selfCensorshipPressure() * 0.25 + state.recentInterdictionPressure * 0.18 + cadenceLoss + silenceBias + 0.035,
      0.035,
      0.78
    );
    const silent = !actualCandidate || state.rng() < silenceChance;
    const anchor = actualCandidate || chooseSilentAnchor(time);
    const rejected = collectRejected(anchor, time, silent ? clamp(density * 0.72, 0, 1) : density);
    const pos = anchor ? candidatePosition(anchor, time) : { x: state.width * 0.5, y: state.mainHeight * 0.5 };
    const elapsed = nowSeconds();

    state.collapseCount += 1;
    if (silent) state.silentCollapseCount += 1;
    state.lastRejectedCount = rejected.length;

    const actualSummary = anchor ? {
      silent,
      frequency: Number(anchor.frequency.toFixed(3)),
      duration: Number(anchor.duration.toFixed(3)),
      amplitude: Number(anchor.amplitude.toFixed(4)),
      waveform: anchor.waveform,
      probability: Number(anchor.probability.toFixed(4)),
      timbre: Number(anchor.timbre.toFixed(4)),
      roughness: Number(anchor.roughness.toFixed(4)),
      pan: Number(anchor.pan.toFixed(4))
    } : { silent: true };

    const event = {
      time: Number(elapsed.toFixed(3)),
      type: "collapse",
      policy: policies[policy],
      policyKey: policy,
      actual: actualSummary,
      rejected: summarizeRejected(rejected),
      forbiddenDensity: Number(density.toFixed(4)),
      selfCensorshipPressure: Number(selfCensorshipPressure().toFixed(4))
    };
    state.scoreEvents.push(event);

    const trace = {
      x: pos.x,
      y: pos.y,
      frequency: anchor ? anchor.frequency : null,
      timbre: anchor ? anchor.timbre : 0,
      policy,
      silent,
      createdAt: time,
      expiresAt: time + (silent ? 6200 : 5200),
      life: silent ? 6200 : 5200,
      rejectedCount: rejected.length,
      forbiddenDensity: density
    };
    state.actualTraces.push(trace);

    if (state.actualHistory.length) {
      const previous = state.actualHistory[state.actualHistory.length - 1];
      state.memoryScars.push({
        fromX: previous.x,
        fromY: previous.y,
        toX: pos.x,
        toY: pos.y,
        silent,
        createdAt: time,
        expiresAt: time + 27000,
        life: 27000
      });
    }

    for (const ghost of rejected) {
      const ghostPos = candidatePosition(ghost.candidate, time);
      state.rejectedAfterimages.push({
        x: ghostPos.x,
        y: ghostPos.y,
        radius: lerp(10, 42, ghost.weight),
        hue: hueForCandidate(ghost.candidate),
        weight: ghost.weight,
        createdAt: time + ghost.delay * 1000,
        expiresAt: time + 2300 + state.rng() * 2900,
        life: 2300 + state.rng() * 2900,
        silent,
        anchorX: pos.x,
        anchorY: pos.y,
        relation: ghost.relation
      });
    }

    if (!silent && anchor) {
      anchor.memoryWeight = 1;
      anchor.forbiddenUntil = time + state.settings.censorSeconds * 1000 * 0.8;
      addSelfCensorshipZone(anchor, pos, time);
      state.lastActual = actualSummary;
      state.actualHistory.push({
        frequency: anchor.frequency,
        timbre: anchor.timbre,
        x: pos.x,
        y: pos.y,
        time: elapsed
      });
      if (state.actualHistory.length > 64) state.actualHistory.shift();
      audio.applySelfCensorship(anchor, selfCensorshipPressure());
      audio.playCollapse(anchor, rejected, { silent, forbiddenDensity: density, policy });
    } else {
      addSilentVoid(pos, time, density);
      audio.playSilentCollapse(anchor, rejected, { silent, forbiddenDensity: density, policy });
    }

    if (state.scoreEvents.length > 1200) {
      state.scoreEvents.splice(0, state.scoreEvents.length - 1200);
    }
  }

  function summarizeRejected(rejected) {
    if (!rejected.length) {
      return {
        count: 0,
        frequencyRange: [0, 0],
        averageProbability: 0,
        averagePressure: 0
      };
    }

    let minFreq = Infinity;
    let maxFreq = 0;
    let prob = 0;
    let pressure = 0;
    for (const ghost of rejected) {
      minFreq = Math.min(minFreq, ghost.candidate.frequency);
      maxFreq = Math.max(maxFreq, ghost.candidate.frequency);
      prob += ghost.candidate.probability;
      pressure += ghost.pressure || 0;
    }

    return {
      count: rejected.length,
      frequencyRange: [Number(minFreq.toFixed(2)), Number(maxFreq.toFixed(2))],
      averageProbability: Number((prob / rejected.length).toFixed(4)),
      averagePressure: Number((pressure / rejected.length).toFixed(4))
    };
  }

  function addSelfCensorshipZone(candidate, pos, time) {
    const seconds = state.settings.censorSeconds;
    state.forbiddenZones.push({
      kind: "self",
      frequency: candidate.frequency,
      timbre: candidate.timbre,
      x: pos.x,
      y: pos.y,
      radius: lerp(54, 128, candidate.amplitude),
      octaves: lerp(0.18, 0.45, candidate.amplitude),
      strength: 0.72 + candidate.probability * 0.25,
      createdAt: time,
      expiresAt: time + seconds * 1000,
      life: seconds * 1000,
      source: "self-censorship"
    });
  }

  function addSilentVoid(pos, time, density) {
    const life = lerp(3600, 7600, density);
    state.forbiddenZones.push({
      kind: "screen",
      x: pos.x,
      y: pos.y,
      radius: lerp(80, 170, density),
      strength: 0.36 + density * 0.35,
      createdAt: time,
      expiresAt: time + life,
      life,
      source: "silent-collapse"
    });
  }

  function scheduleNextCollapse(time) {
    const speed = state.settings.speed;
    const min = 700 / speed;
    const max = 1600 / speed;
    const interval = lerp(min, max, state.rng());
    state.nextCollapseAt = time + interval;
  }

  function draw(time) {
    resizeCanvas();
    const dt = Math.min(0.1, (time - state.lastFrame) / 1000 || 0.016);
    state.lastFrame = time;
    updateFrameStats(dt);
    state.settings = readSettings();
    updateCandidates(dt, time);
    cleanup(time);
    estimateForbiddenDensity(time);

    if (state.started && !state.paused && time >= state.nextCollapseAt) {
      performCollapse(time);
      scheduleNextCollapse(time);
    }

    ctx.fillStyle = "rgba(5, 6, 6, 0.48)";
    ctx.fillRect(0, 0, state.width, state.height);
    drawScoreGrid(time);
    drawEntropyHaze(time);
    drawForbiddenVoids(time);
    drawErasureTrails(time);
    drawPossibilityField(time);
    drawErasureBursts(time);
    drawMemoryScars(time);
    drawRejectedAfterimages(time);
    drawActualTraces(time);
    drawGuidanceLayer(time);
    drawScoreStrip(time);
    updateGuidanceText(time);
    updateReadouts();

    requestAnimationFrame(draw);
  }

  function updateFrameStats(dt) {
    const fps = 1 / Math.max(dt, 0.0001);
    state.frameSamples.push(fps);
    if (state.frameSamples.length > 90) state.frameSamples.shift();
    state.fps = state.frameSamples.reduce((sum, sample) => sum + sample, 0) / state.frameSamples.length;
  }

  function drawScoreGrid(time) {
    const w = state.width;
    const h = state.mainHeight;
    ctx.save();
    ctx.strokeStyle = "rgba(240, 238, 228, 0.055)";
    ctx.lineWidth = 1;

    const referenceFreqs = [40, 55, 80, 110, 160, 220, 320, 440, 640, 880, 1280, 1760, 2560, 3520, 5120];
    for (const freq of referenceFreqs) {
      const x = lerp(34, w - 34, freqToNorm(freq));
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + Math.sin(time * 0.00015 + freq) * 5, h);
      ctx.stroke();
    }

    for (let i = 1; i < 8; i += 1) {
      const y = (h / 8) * i + Math.sin(time * 0.00023 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEntropyHaze(time) {
    const density = 42 + Math.floor(state.settings.entropy * 128 + state.lastForbiddenDensity * 72);
    ctx.save();
    ctx.globalAlpha = 0.14 + state.settings.entropy * 0.12;
    for (let i = 0; i < density; i += 1) {
      const x = Math.random() * state.width;
      const y = Math.random() * state.mainHeight;
      const len = 2 + Math.random() * 18 * state.settings.entropy;
      const hue = 38 + Math.random() * 128;
      ctx.strokeStyle = `hsla(${hue}, 28%, ${44 + Math.random() * 30}%, ${0.06 + Math.random() * 0.11})`;
      ctx.lineWidth = Math.random() * 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(time * 0.0001 + i) * len, y + Math.sin(time * 0.00012 + i) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawForbiddenVoids(time) {
    ctx.save();
    for (const zone of state.forbiddenZones) {
      const life = clamp((zone.expiresAt - time) / zone.life, 0, 1);
      if (zone.kind === "self") {
        const marginX = clamp(state.width * 0.02, 18, 38);
        const x = lerp(marginX, state.width - marginX, displayFieldNorm(freqToNorm(zone.frequency)));
        const band = clamp(zone.octaves * state.width * 0.18, 26, 120);
        const gradient = ctx.createLinearGradient(x - band, 0, x + band, 0);
        gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
        gradient.addColorStop(0.5, `rgba(0, 0, 0, ${0.25 + life * 0.46})`);
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(x - band, 0, band * 2, state.mainHeight);
        drawVoidCircle(zone.x, zone.y, zone.radius * (0.8 + life * 0.5), 0.18 + life * 0.34);
      } else {
        drawVoidCircle(zone.x, zone.y, zone.radius * (0.85 + (1 - life) * 0.25), zone.strength * (0.32 + life * 0.68));
      }
    }

    if (state.pointer.active && time - state.pointer.lastMove < 2400) {
      const life = clamp(1 - (time - state.pointer.lastMove) / 2400, 0, 1);
      drawVoidCircle(state.pointer.x, state.pointer.y, state.settings.forbiddenRadius, 0.32 + life * 0.36);
      ctx.strokeStyle = `rgba(240, 238, 228, ${0.12 * life})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(state.pointer.x, state.pointer.y, state.settings.forbiddenRadius, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawErasureTrails(time) {
    ctx.save();
    for (const trail of state.erasureTrails) {
      if (!trail.points || trail.points.length < 2) continue;
      const life = clamp((trail.expiresAt - time) / trail.life, 0, 1);
      const alpha = Math.pow(life, 0.72);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = `rgba(0, 0, 0, ${0.48 + alpha * 0.36})`;
      ctx.lineWidth = trail.width * (0.7 + (1 - life) * 0.18);
      ctx.beginPath();
      ctx.moveTo(trail.points[0].x, trail.points[0].y);
      for (let i = 1; i < trail.points.length; i += 1) {
        ctx.lineTo(trail.points[i].x, trail.points[i].y);
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(240, 238, 228, ${0.06 * alpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([1, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawVoidCircle(x, y, radius, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(0, 0, 0, ${clamp(alpha, 0, 0.86)})`);
    gradient.addColorStop(0.62, `rgba(0, 0, 0, ${clamp(alpha * 0.64, 0, 0.7)})`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  function drawPossibilityField(time) {
    ctx.save();
    for (const c of state.candidates) {
      const pos = candidatePosition(c, time);
      const pressure = pressureForCandidate(c, time);
      if (pressure > 0.86) {
        drawCandidateAbsence(pos.x, pos.y, pressure, c.erasedUntil > time);
        continue;
      }
      const readiness = c.probability * (1 - pressure);
      const radius = 0.85 + c.amplitude * 2.2 + readiness * 2.4;
      const hue = hueForCandidate(c);
      const light = 42 + readiness * 34;
      const alpha = clamp(0.08 + readiness * 0.58 - pressure * 0.25, 0.015, 0.86);

      if (readiness > 0.62) {
        ctx.shadowColor = `hsla(${hue}, 60%, 58%, ${0.28 * readiness})`;
        ctx.shadowBlur = 8 + readiness * 16;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = `hsla(${hue}, ${28 + c.timbre * 38}%, ${light}%, ${alpha})`;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, TAU);
      ctx.fill();

      if (pressure > 0.56) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.3 + pressure * 0.42})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + pressure * 5, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCandidateAbsence(x, y, pressure, erased) {
    const radius = erased ? 3.8 + pressure * 3.4 : 2.2 + pressure * 2.6;
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.34 + pressure * 0.46})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
    if (erased) {
      ctx.strokeStyle = `rgba(240, 238, 228, ${0.08 + pressure * 0.08})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius + 2.5, 0, TAU);
      ctx.stroke();
    }
  }

  function hueForCandidate(c) {
    if (c.waveform === "dust") return lerp(8, 34, c.roughness);
    if (c.waveform === "partial") return lerp(86, 142, c.timbre);
    if (c.waveform === "triangle") return lerp(176, 204, c.brightness);
    return lerp(38, 64, c.timbre);
  }

  function drawRejectedAfterimages(time) {
    ctx.save();
    for (const ghost of state.rejectedAfterimages) {
      const age = time - ghost.createdAt;
      if (age < 0) continue;
      const life = clamp(1 - age / ghost.life, 0, 1);
      const radius = ghost.radius * (1.1 + (1 - life) * 1.1);
      if (life > 0.72 && ghost.anchorX !== undefined) {
        ctx.strokeStyle = `hsla(${ghost.hue}, 32%, 74%, ${life * 0.11 * ghost.weight})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(ghost.anchorX, ghost.anchorY);
        const midX = (ghost.anchorX + ghost.x) / 2 + Math.sin(age * 0.006 + ghost.x) * 12;
        const midY = (ghost.anchorY + ghost.y) / 2 + Math.cos(age * 0.005 + ghost.y) * 12;
        ctx.quadraticCurveTo(midX, midY, ghost.x, ghost.y);
        ctx.stroke();
      }
      ctx.strokeStyle = `hsla(${ghost.hue}, 44%, ${ghost.silent ? 66 : 72}%, ${life * 0.22 * ghost.weight})`;
      ctx.fillStyle = `hsla(${ghost.hue}, 32%, 52%, ${life * 0.045 * ghost.weight})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y, radius, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (life > 0.35) {
        ctx.beginPath();
        ctx.arc(ghost.x, ghost.y, radius * 0.42, Math.PI * 0.16, Math.PI * 1.28);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawErasureBursts(time) {
    ctx.save();
    for (const burst of state.erasureBursts) {
      const age = time - burst.createdAt;
      const life = clamp(1 - age / burst.life, 0, 1);
      const radius = burst.radius * (0.72 + (1 - life) * 0.48);
      const alpha = Math.pow(life, 0.85);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.42 + alpha * 0.3})`;
      ctx.beginPath();
      ctx.arc(burst.x, burst.y, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(240, 238, 228, ${0.04 + alpha * 0.12})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 9]);
      ctx.beginPath();
      ctx.arc(burst.x, burst.y, radius + 7, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawActualTraces(time) {
    ctx.save();
    for (const trace of state.actualTraces) {
      const age = time - trace.createdAt;
      const life = clamp(1 - age / trace.life, 0, 1);
      const hue = trace.silent ? 0 : hueForPolicy(trace.policy);
      const alpha = Math.pow(life, 0.82);
      ctx.shadowBlur = trace.silent ? 0 : 22 * alpha;
      ctx.shadowColor = `hsla(${hue}, 68%, 72%, ${0.4 * alpha})`;

      ctx.strokeStyle = trace.silent
        ? `rgba(240, 238, 228, ${0.42 * alpha})`
        : `hsla(${hue}, 64%, 72%, ${0.72 * alpha})`;
      ctx.lineWidth = trace.silent ? 1.25 : 1.6;
      const ruptureSpan = clamp(130 + trace.rejectedCount * 5 + trace.forbiddenDensity * 230, 150, state.mainHeight * 0.62);
      const fromY = clamp(trace.y - ruptureSpan * 0.5, 0, state.mainHeight);
      const toY = clamp(trace.y + ruptureSpan * 0.5, 0, state.mainHeight);
      ctx.beginPath();
      ctx.moveTo(trace.x, fromY);
      ctx.lineTo(trace.x + Math.sin(age * 0.004) * 12, toY);
      ctx.stroke();

      ctx.shadowBlur = trace.silent ? 0 : 34 * alpha;
      ctx.beginPath();
      ctx.arc(trace.x, trace.y, trace.silent ? 14 + (1 - life) * 46 : 4 + (1 - life) * 54, 0, TAU);
      if (trace.silent) {
        ctx.strokeStyle = `rgba(240, 238, 228, ${0.46 * alpha})`;
        ctx.stroke();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * alpha})`;
        ctx.fill();
      } else {
        ctx.fillStyle = `hsla(${hue}, 70%, 72%, ${0.2 * alpha})`;
        ctx.fill();
      }

      if (!trace.silent && age < 520) {
        const pulse = 1 - age / 520;
        ctx.shadowBlur = 26 * pulse;
        ctx.shadowColor = `rgba(240, 238, 228, ${0.34 * pulse})`;
        ctx.fillStyle = `rgba(240, 238, 228, ${0.68 * pulse})`;
        ctx.beginPath();
        ctx.arc(trace.x, trace.y, 2.2 + pulse * 4.5, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawGuidanceLayer(time) {
    if (!state.started || !state.guidance.startedAt || nowSeconds() > 31) return;
    const elapsedMs = time - state.guidance.startedAt;
    ctx.save();
    if (elapsedMs < 1550 && state.candidates.length) {
      const candidates = state.candidates
        .map((c) => ({ c, readiness: c.probability * (1 - pressureForCandidate(c, time)) }))
        .sort((a, b) => b.readiness - a.readiness)
        .slice(0, 8);
      const breath = 0.5 + Math.sin(time * 0.006) * 0.5;
      for (const entry of candidates) {
        const pos = candidatePosition(entry.c, time);
        ctx.strokeStyle = `rgba(216, 184, 106, ${0.08 + breath * 0.12})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 9 + breath * 8 + entry.readiness * 11, 0, TAU);
        ctx.stroke();
      }
    }

    if (state.guidance.clickCount === 0 && elapsedMs > 5200 && elapsedMs < 14500) {
      const x = state.pointer.active ? state.pointer.x : state.width * 0.52;
      const y = state.pointer.active ? state.pointer.y : state.mainHeight * 0.52;
      const alpha = state.pointer.active ? 0.16 : 0.08 + Math.sin(time * 0.004) * 0.04;
      ctx.strokeStyle = `rgba(0, 0, 0, ${0.6})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(x, y, state.settings.forbiddenRadius, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = `rgba(240, 238, 228, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, state.settings.forbiddenRadius + 1, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function hueForPolicy(policy) {
    if (policy === "gravity") return 158;
    if (policy === "improbable") return 28;
    if (policy === "self") return 196;
    if (policy === "silence") return 12;
    return 48;
  }

  function drawMemoryScars(time) {
    ctx.save();
    for (const scar of state.memoryScars) {
      const life = clamp((scar.expiresAt - time) / scar.life, 0, 1);
      ctx.strokeStyle = scar.silent
        ? `rgba(0, 0, 0, ${0.32 * life})`
        : `rgba(240, 238, 228, ${0.12 * life})`;
      ctx.lineWidth = scar.silent ? 3 : 1;
      ctx.setLineDash(scar.silent ? [2, 11] : [8, 13]);
      ctx.beginPath();
      ctx.moveTo(scar.fromX, scar.fromY);
      const midX = (scar.fromX + scar.toX) / 2;
      const midY = (scar.fromY + scar.toY) / 2 + Math.sin(time * 0.0002 + scar.toX) * 28;
      ctx.quadraticCurveTo(midX, midY, scar.toX, scar.toY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawScoreStrip(time) {
    const top = state.mainHeight;
    const h = state.scoreHeight;
    const w = state.width;
    const elapsed = nowSeconds();

    ctx.save();
    ctx.fillStyle = "rgba(3, 4, 4, 0.9)";
    ctx.fillRect(0, top, w, h);
    ctx.strokeStyle = "rgba(240, 238, 228, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, top + 0.5);
    ctx.lineTo(w, top + 0.5);
    ctx.stroke();

    for (let i = 0; i < 4; i += 1) {
      const y = top + h * (0.22 + i * 0.18);
      ctx.strokeStyle = "rgba(240, 238, 228, 0.055)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (elapsed < 34) {
      ctx.fillStyle = "rgba(240, 238, 228, 0.36)";
      ctx.font = "700 10px Inter, ui-sans-serif, system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText("A actual", 12, top + h * 0.27);
      ctx.fillText("R rejected", 12, top + h * 0.5);
      ctx.fillText("F forbidden", 12, top + h * 0.74);
    }

    const events = state.scoreEvents.filter((event) => elapsed - event.time <= SCORE_WINDOW_SECONDS);
    for (const event of events) {
      const age = elapsed - event.time;
      const x = w - (age / SCORE_WINDOW_SECONDS) * w;
      if (event.type === "policy") {
        ctx.fillStyle = "rgba(216, 184, 106, 0.22)";
        ctx.fillRect(x - 1, top + 8, 2, h - 16);
        continue;
      }
      if (event.type === "interdiction") {
        ctx.strokeStyle = "rgba(0, 0, 0, 0.88)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - 6, top + h * 0.25);
        ctx.lineTo(x + 6, top + h * 0.75);
        ctx.moveTo(x + 6, top + h * 0.25);
        ctx.lineTo(x - 6, top + h * 0.75);
        ctx.stroke();
        continue;
      }

      const forbidden = event.forbiddenDensity || 0;
      const rejected = event.rejected?.count || 0;
      ctx.fillStyle = `rgba(0, 0, 0, ${0.28 + forbidden * 0.52})`;
      ctx.fillRect(x - 5, top + h * 0.6, 10, h * 0.28);

      ctx.fillStyle = `rgba(240, 238, 228, ${0.04 + Math.min(0.18, rejected * 0.007)})`;
      ctx.fillRect(x - Math.min(18, rejected * 0.75), top + h * 0.42, Math.min(36, rejected * 1.5), h * 0.18);

      if (event.actual?.silent) {
        ctx.strokeStyle = "rgba(240, 238, 228, 0.62)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, top + h * 0.25, 5.5, 0, TAU);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(216, 184, 106, 0.84)";
        ctx.fillRect(x - 1.3, top + h * 0.12, 2.6, h * 0.3);
      }
    }
    ctx.restore();
  }

  function updateGuidanceText(time) {
    if (!els.guidance) return;
    let text = "";
    if (state.started && state.guidance.startedAt && nowSeconds() < 34) {
      const elapsed = time - state.guidance.startedAt;
      if (state.guidance.clickCount > 0 || state.guidance.dragCount > 1) {
        const latest = state.interdictions[state.interdictions.length - 1];
        text = latest
          ? `${latest.lostCount} nearby futures forbidden. Forbidden sound is active absence.`
          : "Forbidden sound is active absence.";
      } else if (elapsed < 2100) {
        text = "Possible sounds drift before choosing.";
      } else if (state.collapseCount < 1) {
        text = "The field is waiting to collapse.";
      } else if (state.collapseCount < 2) {
        text = "One future becomes actual.";
      } else if (state.rejectedAfterimages.length > 0 && elapsed < 8200) {
        text = "The others remain as rejected ghosts.";
      } else if (elapsed < 17000) {
        text = "Erase a future. It will not play a note.";
      }
    }

    if (text !== state.guidance.lastText) {
      state.guidance.lastText = text;
      els.guidance.textContent = text;
      els.guidance.classList.toggle("is-visible", Boolean(text));
    }
  }

  function updateReadouts() {
    els.collapseReadout.textContent = `${state.collapseCount} collapses`;
    els.silenceReadout.textContent = `${state.silentCollapseCount} silent`;
    els.forbiddenReadout.textContent = `F(t) ${state.lastForbiddenDensity.toFixed(2)}`;
    if (els.pause) els.pause.textContent = state.paused ? "Resume" : "Pause";
    if (els.panelStart) {
      const audioRunning = audio.ctx?.state === "running";
      els.panelStart.textContent = audioRunning ? "Live" : (state.started ? "Sound" : "Start");
      els.panelStart.classList.toggle("is-live", audioRunning);
      els.panelStart.title = audioRunning ? "Collapse is running" : "Start or resume sound";
    }
    const time = performance.now();
    if (time - state.lastSnapshotAt > 1000) {
      state.lastSnapshotAt = time;
      syncScoreSnapshot(JSON.stringify(buildScore()));
    }
    updateDebugDataset();
  }

  function setOverlayVisible(visible) {
    overlay.classList.toggle("is-visible", visible);
    overlay.setAttribute("aria-hidden", String(!visible));
  }

  function setControlPanelVisible(visible) {
    state.panelCollapsed = !visible;
    document.body.classList.toggle("panel-collapsed", !visible);
    els.controlPanel?.setAttribute("aria-hidden", String(!visible));
    els.panelToggle?.setAttribute("aria-expanded", String(visible));
    if (els.panelToggle) {
      els.panelToggle.title = visible ? "Hide policy controls" : "Show policy controls";
    }
  }

  function requestAudioStart() {
    audio.ensure().then(updateDebugDataset).catch((error) => {
      console.error("Could not start audio context", error);
      updateDebugDataset();
    });
  }

  function retryAudioUnlock() {
    if (!state.started || !audio.ctx || audio.ctx.state === "running") return;
    audio.ensure().then(updateDebugDataset).catch(() => {
      updateDebugDataset();
    });
  }

  function startCollapse() {
    const firstStart = !state.started;
    requestAudioStart();
    state.started = true;
    state.paused = false;
    document.body.classList.add("has-started");
    if (firstStart || state.collapseCount === 0) {
      const time = performance.now();
      state.startTime = time;
      state.nextCollapseAt = time + 1350;
      state.scoreEvents = [];
      state.policyChanges = [];
      state.guidance.startedAt = time;
      logPolicyChange(state.settings.policy, "initial law");
    }
    setOverlayVisible(false);
    window.setTimeout(() => {
      if (state.started) setControlPanelVisible(false);
    }, 850);
    updateReadouts();
  }

  function logPolicyChange(policy, reason = "policy change") {
    const event = {
      time: Number(nowSeconds().toFixed(3)),
      type: "policy",
      policy: policies[policy],
      policyKey: policy,
      reason
    };
    state.policyChanges.push(event);
    state.scoreEvents.push(event);
  }

  function addScreenZone(kind, x, y, radius, strength, life, source) {
    const time = performance.now();
    state.forbiddenZones.push({
      kind,
      x,
      y,
      radius,
      strength,
      createdAt: time,
      expiresAt: time + life,
      life,
      source
    });
  }

  function createInterdictionId(source) {
    return `${source}-${Math.round(nowSeconds() * 1000)}-${state.interdictions.length + 1}`;
  }

  function markLostCandidates(predicate, time, interdictionId, durationMs) {
    const lost = [];
    for (const c of state.candidates) {
      const pos = candidatePosition(c, time);
      const loss = predicate(c, pos);
      if (!loss) continue;
      c.forbiddenUntil = Math.max(c.forbiddenUntil, time + durationMs);
      c.erasedUntil = Math.max(c.erasedUntil || 0, time + Math.min(durationMs, 9000));
      c.erasedBy = interdictionId;
      c.memoryWeight = Math.max(c.memoryWeight, 0.72);
      lost.push({
        id: c.id,
        frequency: Number(c.frequency.toFixed(3)),
        timbre: Number(c.timbre.toFixed(4)),
        probability: Number(c.probability.toFixed(4)),
        x: Number((pos.x / state.width).toFixed(4)),
        y: Number((pos.y / state.mainHeight).toFixed(4))
      });
    }
    return lost;
  }

  function summarizeLostCandidates(lost) {
    if (!lost.length) {
      return {
        lostCount: 0,
        lostFrequencyRange: [0, 0],
        highestLostProbability: 0
      };
    }
    let minFreq = Infinity;
    let maxFreq = 0;
    let highest = 0;
    for (const c of lost) {
      minFreq = Math.min(minFreq, c.frequency);
      maxFreq = Math.max(maxFreq, c.frequency);
      highest = Math.max(highest, c.probability);
    }
    return {
      lostCount: lost.length,
      lostFrequencyRange: [Number(minFreq.toFixed(2)), Number(maxFreq.toFixed(2))],
      highestLostProbability: Number(highest.toFixed(4))
    };
  }

  function recordInterdiction(source, detail, lost) {
    const summary = summarizeLostCandidates(lost);
    const event = {
      time: Number(nowSeconds().toFixed(3)),
      type: source === "drag-scar" ? "drag-interdiction" : "interdiction",
      source,
      policy: policies[state.settings.policy],
      policyKey: state.settings.policy,
      ...detail,
      ...summary,
      lostCandidates: lost.slice(0, 80),
      forbiddenDensity: Number(state.lastForbiddenDensity.toFixed(4))
    };
    state.interdictions.push(event);
    if (state.interdictions.length > 180) state.interdictions.shift();
    state.scoreEvents.push(event);
    state.recentInterdictionPressure = clamp(
      state.recentInterdictionPressure + 0.18 + summary.lostCount / Math.max(80, state.candidates.length * 0.45),
      0,
      1
    );
    return event;
  }

  function handlePointerMove(event) {
    retryAudioUnlock();
    const rect = canvas.getBoundingClientRect();
    state.pointer.active = true;
    state.pointer.x = event.clientX - rect.left;
    state.pointer.y = event.clientY - rect.top;
    state.pointer.lastMove = performance.now();
    state.guidance.moveCount += 1;
    if (!state.guidance.firstInteractionAt && state.started) {
      state.guidance.firstInteractionAt = performance.now();
    }

    if (state.pointer.dragging) {
      const time = performance.now();
      const dragDistance = distance(state.pointer.x, state.pointer.y, state.pointer.pressStartX, state.pointer.pressStartY);
      if (dragDistance > 7 && !state.pointer.hasDragged) {
        state.pointer.hasDragged = true;
        const trail = {
          id: createInterdictionId("drag-scar"),
          points: [{ x: state.pointer.pressStartX, y: state.pointer.pressStartY }],
          width: state.settings.forbiddenRadius * 0.62,
          strength: 0.72,
          createdAt: time,
          expiresAt: time + 14000,
          life: 14000,
          source: "drag-scar"
        };
        state.pointer.activeTrail = trail;
        state.erasureTrails.push(trail);
        addScreenZone("screen", state.pointer.pressStartX, state.pointer.pressStartY, state.settings.forbiddenRadius * 0.82, 0.54, 7600, "drag-begin");
      }
      if (time - state.pointer.lastScar > 42) {
        const radius = state.settings.forbiddenRadius * (1.05 + Math.min(0.8, Math.abs(event.movementX || 0) / 30 + Math.abs(event.movementY || 0) / 30));
        if (state.pointer.hasDragged) {
          addScreenZone("screen", state.pointer.x, state.pointer.y, radius, 0.64, 7800, "drag-scar");
          state.pointer.activeTrail?.points.push({ x: state.pointer.x, y: state.pointer.y });
          state.guidance.dragCount += 1;
        }
        state.pointer.lastScar = time;
      }
    } else if (performance.now() - state.pointer.lastScar > 120) {
      addScreenZone("screen", state.pointer.x, state.pointer.y, state.settings.forbiddenRadius * 0.66, 0.13, 1100, "cursor-wake");
      state.pointer.lastScar = performance.now();
    }
  }

  function handlePointerDown(event) {
    retryAudioUnlock();
    if (event.button !== 0) return;
    canvas.setPointerCapture?.(event.pointerId);
    handlePointerMove(event);
    state.pointer.dragging = true;
    state.pointer.hasDragged = false;
    state.pointer.pressStartX = state.pointer.x;
    state.pointer.pressStartY = state.pointer.y;
    state.pointer.pressStartTime = performance.now();
    state.pointer.activeTrail = null;
    state.pointer.lastScar = 0;
  }

  function handlePointerUp(event) {
    const time = performance.now();
    if (state.pointer.dragging && state.pointer.hasDragged && state.pointer.activeTrail) {
      finalizeDragInterdiction(state.pointer.activeTrail, time);
      state.pointer.suppressClickUntil = time + 360;
    }
    state.pointer.dragging = false;
    state.pointer.activeTrail = null;
    try {
      canvas.releasePointerCapture?.(event.pointerId);
    } catch (_) {
      // Pointer capture may not have been set.
    }
  }

  function finalizeDragInterdiction(trail, time) {
    if (!trail.points || trail.points.length < 2) return;
    const duration = Math.max(7600, state.settings.censorSeconds * 680);
    const lost = markLostCandidates((_, pos) => {
      let nearest = Infinity;
      for (let i = 1; i < trail.points.length; i += 1) {
        const a = trail.points[i - 1];
        const b = trail.points[i];
        nearest = Math.min(nearest, distanceToSegment(pos.x, pos.y, a.x, a.y, b.x, b.y));
      }
      return nearest <= trail.width * 0.86;
    }, time, trail.id, duration);
    const start = trail.points[0];
    const end = trail.points[trail.points.length - 1];
    const event = recordInterdiction("drag-scar", {
      id: trail.id,
      from: {
        x: Number((start.x / state.width).toFixed(4)),
        y: Number((start.y / state.mainHeight).toFixed(4))
      },
      to: {
        x: Number((end.x / state.width).toFixed(4)),
        y: Number((end.y / state.mainHeight).toFixed(4))
      },
      width: Number(trail.width.toFixed(2)),
      points: trail.points.length
    }, lost);
    trail.lostCount = event.lostCount;
    state.erasureBursts.push({
      x: end.x,
      y: end.y,
      radius: Math.max(trail.width, state.settings.forbiddenRadius * 0.9),
      createdAt: time,
      expiresAt: time + 3600,
      life: 3600,
      lostCount: event.lostCount,
      source: "drag-scar"
    });
    audio.playErasureGesture(end.x, end.y, trail.width, event.lostCount);
  }

  function handleClick(event) {
    retryAudioUnlock();
    if (overlay.classList.contains("is-visible")) return;
    const time = performance.now();
    if (time < state.pointer.suppressClickUntil) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const radius = state.settings.forbiddenRadius * 1.42;
    const id = createInterdictionId("hard-veto");
    addScreenZone("screen", x, y, radius, 1, Math.max(6500, state.settings.censorSeconds * 720), "hard-veto");
    state.erasureBursts.push({
      x,
      y,
      radius,
      createdAt: time,
      expiresAt: time + 4200,
      life: 4200,
      source: "hard-veto"
    });

    const lost = markLostCandidates((_, pos) => distance(pos.x, pos.y, x, y) <= radius, time, id, state.settings.censorSeconds * 820);
    const frozen = lost.length;
    state.guidance.clickCount += 1;

    state.actualTraces.push({
      x,
      y,
      frequency: null,
      timbre: 0,
      policy: "veto",
      silent: true,
      createdAt: time,
      expiresAt: time + 4800,
      life: 4800,
      rejectedCount: frozen,
      forbiddenDensity: state.lastForbiddenDensity
    });

    const eventRecord = recordInterdiction("hard-veto", {
      id,
      x: Number((x / state.width).toFixed(4)),
      y: Number((y / state.mainHeight).toFixed(4)),
      radius: Number(radius.toFixed(2)),
      frozenCandidates: frozen
    }, lost);
    audio.playErasureGesture(x, y, radius, eventRecord.lostCount);
  }

  function handleKeyboard(event) {
    retryAudioUnlock();
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (event.code === "Space") {
      event.preventDefault();
      state.paused = !state.paused;
      updateReadouts();
      return;
    }
    if (event.key === "h" || event.key === "H") {
      setOverlayVisible(!overlay.classList.contains("is-visible"));
      return;
    }
    if (event.key === "p" || event.key === "P") {
      setControlPanelVisible(state.panelCollapsed);
      return;
    }
    if (event.key === "r" || event.key === "R") {
      resetField();
      return;
    }
    if (event.key === "s" || event.key === "S") {
      exportScore();
      return;
    }
    if (event.key === "f" || event.key === "F") {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else {
        document.documentElement.requestFullscreen?.();
      }
      return;
    }
    if (/^[1-5]$/.test(event.key)) {
      const values = ["probable", "gravity", "improbable", "self", "silence"];
      const next = values[Number(event.key) - 1];
      els.policy.value = next;
      state.settings.policy = next;
      logPolicyChange(next, "keyboard law change");
    }
  }

  function buildScore() {
    return {
      title: "Choir of Rejected Futures / 棄却された未来の合唱",
      theory: "Counterfactual Music",
      seed: state.seed,
      exportedAt: new Date().toISOString(),
      runtimeSeconds: Number(nowSeconds().toFixed(3)),
      settings: { ...state.settings },
      candidateCount: state.candidates.length,
      summary: {
        collapseCount: state.collapseCount,
        silentCollapseCount: state.silentCollapseCount,
        currentForbiddenDensity: Number(state.lastForbiddenDensity.toFixed(4)),
        currentPolicy: policies[state.settings.policy]
      },
      events: state.scoreEvents,
      actualEvents: state.scoreEvents.filter((event) => event.type === "collapse").map((event) => event.actual),
      policyChanges: state.policyChanges,
      interdictions: state.interdictions,
      recentInterdictionPressure: Number(state.recentInterdictionPressure.toFixed(4)),
      forbiddenZones: state.forbiddenZones.map((zone) => ({
        kind: zone.kind,
        source: zone.source,
        createdAt: Number(((zone.createdAt - state.startTime) / 1000).toFixed(3)),
        expiresIn: Number(Math.max(0, (zone.expiresAt - performance.now()) / 1000).toFixed(3)),
        radius: zone.radius ? Number(zone.radius.toFixed(2)) : undefined,
        strength: Number(zone.strength.toFixed(4)),
        frequency: zone.frequency ? Number(zone.frequency.toFixed(3)) : undefined,
        timbre: zone.timbre ? Number(zone.timbre.toFixed(4)) : undefined
      }))
    };
  }

  function exportScore() {
    const score = buildScore();
    const json = JSON.stringify(score, null, 2);
    syncScoreSnapshot(json);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    a.href = url;
    a.download = `counterfactual-score-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return score;
  }

  function syncScoreSnapshot(json) {
    let node = document.getElementById("scoreSnapshot");
    if (!node) {
      node = document.createElement("script");
      node.type = "application/json";
      node.id = "scoreSnapshot";
      document.body.appendChild(node);
    }
    node.textContent = json;
    document.body.dataset.scoreSnapshotReady = "true";
    document.body.dataset.scoreSnapshotLength = String(json.length);
  }

  function attachEvents() {
    els.start.addEventListener("pointerdown", () => {
      requestAudioStart();
    });
    els.start.addEventListener("click", () => {
      startCollapse();
    });
    els.panelStart?.addEventListener("pointerdown", () => {
      if (state.started) retryAudioUnlock();
      else requestAudioStart();
    });
    els.panelStart?.addEventListener("click", () => {
      if (state.started) retryAudioUnlock();
      else startCollapse();
    });
    els.dismiss.addEventListener("click", () => setOverlayVisible(false));
    els.panelToggle?.addEventListener("click", () => setControlPanelVisible(true));
    els.panelClose?.addEventListener("click", () => setControlPanelVisible(false));
    els.mute.addEventListener("click", () => {
      state.muted = !state.muted;
      document.body.classList.toggle("is-muted", state.muted);
      els.mute.setAttribute("aria-pressed", String(state.muted));
      els.mute.textContent = state.muted ? "◌" : "◐";
      audio.setMaster(state.settings.volume, state.muted);
    });
    els.reset.addEventListener("click", () => resetField());
    els.export.addEventListener("click", exportScore);
    els.pause?.addEventListener("click", () => {
      state.paused = !state.paused;
      updateReadouts();
    });
    els.theory?.addEventListener("click", () => setOverlayVisible(true));
    els.policy.addEventListener("change", () => {
      state.settings.policy = els.policy.value;
      logPolicyChange(state.settings.policy, "control law change");
      updateReadouts();
    });

    for (const input of [els.volume, els.ghosts, els.entropy, els.speed, els.radius, els.censor, els.candidates]) {
      input.addEventListener("input", () => {
        state.settings = readSettings();
        audio.setMaster(state.settings.volume, state.muted);
        audio.setGhost(state.settings.ghostVolume);
        if (input === els.candidates) reconcileCandidateCount();
      });
    }

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("mouseleave", () => {
      state.pointer.active = false;
      state.pointer.dragging = false;
    });
    canvas.addEventListener("click", handleClick);
    window.addEventListener("keydown", handleKeyboard);
    window.addEventListener("pointerdown", retryAudioUnlock, { capture: true });
    window.addEventListener("resize", resizeCanvas);
    setControlPanelVisible(true);
  }

  function updateDebugDataset() {
    document.body.dataset.started = String(state.started);
    document.body.dataset.paused = String(state.paused);
    document.body.dataset.muted = String(state.muted);
    document.body.dataset.audioStarted = String(audio.started);
    document.body.dataset.audioState = audio.ctx ? audio.ctx.state : "uncreated";
    document.body.dataset.audioSelfTest = audio.selfTestStatus;
    document.body.dataset.audioSelfTestPeak = audio.selfTestPeak.toFixed(5);
    document.body.dataset.candidateCount = String(state.candidates.length);
    document.body.dataset.collapseCount = String(state.collapseCount);
    document.body.dataset.silentCollapseCount = String(state.silentCollapseCount);
    document.body.dataset.forbiddenZoneCount = String(state.forbiddenZones.length);
    document.body.dataset.rejectedAfterimageCount = String(state.rejectedAfterimages.length);
    document.body.dataset.actualTraceCount = String(state.actualTraces.length);
    document.body.dataset.erasureBurstCount = String(state.erasureBursts.length);
    document.body.dataset.erasureTrailCount = String(state.erasureTrails.length);
    document.body.dataset.interdictionCount = String(state.interdictions.length);
    document.body.dataset.interdictionPressure = state.recentInterdictionPressure.toFixed(4);
    const latestInterdiction = state.interdictions[state.interdictions.length - 1];
    document.body.dataset.lastInterdictionCount = latestInterdiction ? String(latestInterdiction.lostCount || 0) : "0";
    document.body.dataset.lastErasedFrequencyRange = latestInterdiction
      ? latestInterdiction.lostFrequencyRange.join("-")
      : "0-0";
    document.body.dataset.scoreEventCount = String(state.scoreEvents.length);
    document.body.dataset.forbiddenDensity = state.lastForbiddenDensity.toFixed(4);
    document.body.dataset.policy = state.settings.policy;
    document.body.dataset.fps = state.fps.toFixed(2);
  }

  function exposeDebug() {
    window.__unplayedDebug = {
      get audioStarted() {
        return audio.started;
      },
      get audioContextState() {
        return audio.ctx ? audio.ctx.state : "uncreated";
      },
      get candidateCount() {
        return state.candidates.length;
      },
      get fps() {
        return Number(state.fps.toFixed(2));
      },
      get averageFrameMs() {
        return Number((1000 / Math.max(state.fps, 1)).toFixed(2));
      },
      get collapseCount() {
        return state.collapseCount;
      },
      get silentCollapseCount() {
        return state.silentCollapseCount;
      },
      get forbiddenZoneCount() {
        return state.forbiddenZones.length;
      },
      get interdictionCount() {
        return state.interdictions.length;
      },
      get latestInterdiction() {
        return state.interdictions[state.interdictions.length - 1] || null;
      },
      get erasureTrailCount() {
        return state.erasureTrails.length;
      },
      get lastActual() {
        return state.lastActual;
      },
      get lastRejectedCount() {
        return state.lastRejectedCount;
      },
      get forbiddenDensity() {
        return Number(state.lastForbiddenDensity.toFixed(4));
      },
      get score() {
        return buildScore();
      },
      exportScore,
      forceCollapse() {
        performCollapse(performance.now());
        return buildScore();
      }
    };
  }

  attachEvents();
  resetField(state.seed);
  resizeCanvas();
  exposeDebug();
  audio.runSelfTest().then(updateDebugDataset);
  requestAnimationFrame(draw);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
