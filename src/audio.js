(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KeyboardAudio = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function createAudioFeedback() {
    let ctx = null;
    let enabled = false;

    function ensureContext() {
      if (!ctx && typeof window !== 'undefined') {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          ctx = new AudioCtx();
        }
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        ensureContext();
      }
      return enabled;
    }

    function isEnabled() {
      return enabled;
    }

    function playTone(freq, durationSec, type, gainPeak) {
      if (!enabled) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.01);
    }

    function playClick() {
      playTone(540, 0.03, 'triangle', 0.06);
    }

    function playChatterAlert() {
      playTone(210, 0.11, 'sawtooth', 0.09);
    }

    return {
      setEnabled,
      isEnabled,
      playClick,
      playChatterAlert,
    };
  }

  return {
    createAudioFeedback,
  };
});
