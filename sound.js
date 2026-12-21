// Web Audio procedural sound effects (with maximum trolling audio)
(function (global) {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone({ freq = 440, endFreq = null, type = "sine", duration = 0.1, gain = 0.12, delay = 0 }) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const Sound = {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      tone({ freq: 520, endFreq: 260, type: "triangle", duration: 0.07, gain: 0.14 });
    },
    dodge() {
      tone({ freq: 340, endFreq: 880, type: "sine", duration: 0.08, gain: 0.12 });
    },
    taunt() {
      // Smug two-note "nyah-nyah"
      tone({ freq: 587.33, type: "triangle", duration: 0.09, gain: 0.12, delay: 0 });
      tone({ freq: 493.88, type: "triangle", duration: 0.12, gain: 0.12, delay: 0.09 });
      tone({ freq: 587.33, endFreq: 659.25, type: "triangle", duration: 0.14, gain: 0.12, delay: 0.2 });
    },
    sadTrombone() {
      // Wah-wah-wah-waaaah
      tone({ freq: 311.13, endFreq: 293.66, type: "sawtooth", duration: 0.18, gain: 0.09, delay: 0 });
      tone({ freq: 293.66, endFreq: 277.18, type: "sawtooth", duration: 0.18, gain: 0.09, delay: 0.19 });
      tone({ freq: 277.18, endFreq: 261.63, type: "sawtooth", duration: 0.18, gain: 0.09, delay: 0.38 });
      tone({ freq: 246.94, endFreq: 215, type: "sawtooth", duration: 0.42, gain: 0.1, delay: 0.57 });
    },
    buzz() {
      tone({ freq: 155, endFreq: 95, type: "sawtooth", duration: 0.16, gain: 0.1 });
    },
    snap() {
      // Key breaking sound
      tone({ freq: 900, endFreq: 180, type: "square", duration: 0.07, gain: 0.12, delay: 0 });
      tone({ freq: 420, endFreq: 90, type: "sawtooth", duration: 0.15, gain: 0.1, delay: 0.06 });
    },
    clank() {
      tone({ freq: 240, endFreq: 120, type: "square", duration: 0.09, gain: 0.08 });
      tone({ freq: 620, endFreq: 420, type: "triangle", duration: 0.06, gain: 0.06, delay: 0.02 });
    },
    unlock() {
      tone({ freq: 523.25, type: "triangle", duration: 0.1, gain: 0.12, delay: 0 });
      tone({ freq: 659.25, type: "triangle", duration: 0.1, gain: 0.12, delay: 0.07 });
      tone({ freq: 783.99, type: "triangle", duration: 0.16, gain: 0.14, delay: 0.14 });
    },
    boing() {
      tone({ freq: 180, endFreq: 540, type: "sine", duration: 0.15, gain: 0.13 });
    },
    switchOff() {
      tone({ freq: 180, endFreq: 80, type: "square", duration: 0.06, gain: 0.1 });
    },
    hit() {
      tone({ freq: 220, endFreq: 65, type: "sawtooth", duration: 0.15, gain: 0.15 });
    },
    horn() {
      tone({ freq: 370, type: "sawtooth", duration: 0.28, gain: 0.12, delay: 0 });
      tone({ freq: 466.16, type: "sawtooth", duration: 0.28, gain: 0.12, delay: 0 });
    },
    coin() {
      tone({ freq: 987.77, type: "triangle", duration: 0.07, gain: 0.11, delay: 0 });
      tone({ freq: 1318.51, type: "triangle", duration: 0.14, gain: 0.12, delay: 0.06 });
    },
    alarm() {
      tone({ freq: 640, endFreq: 320, type: "square", duration: 0.16, gain: 0.11, delay: 0 });
      tone({ freq: 640, endFreq: 320, type: "square", duration: 0.16, gain: 0.11, delay: 0.17 });
    },
    achievement() {
      tone({ freq: 587.33, type: "triangle", duration: 0.09, gain: 0.12, delay: 0 });
      tone({ freq: 783.99, type: "triangle", duration: 0.09, gain: 0.12, delay: 0.08 });
      tone({ freq: 1174.66, type: "triangle", duration: 0.24, gain: 0.14, delay: 0.16 });
    },
    ping(ratio = 0.5) {
      const f = 260 + Math.max(0, Math.min(1, ratio)) * 680;
      tone({ freq: f, endFreq: f * 1.15, type: "sine", duration: 0.12, gain: 0.12 });
    },
    stageClear() {
      tone({ freq: 523.25, type: "triangle", duration: 0.1, gain: 0.12, delay: 0 });
      tone({ freq: 659.25, type: "triangle", duration: 0.1, gain: 0.12, delay: 0.07 });
      tone({ freq: 1046.5, type: "triangle", duration: 0.2, gain: 0.14, delay: 0.14 });
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      notes.forEach((f, i) => {
        tone({ freq: f, type: "triangle", duration: i === notes.length - 1 ? 0.35 : 0.12, gain: 0.13, delay: i * 0.09 });
      });
    },
  };

  global.Sound = Sound;
})(window);
