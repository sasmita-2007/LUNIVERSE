/* ============================================================================
   LUNIVERSE — Ambient Space Sound Engine (Pure Web Audio API)
   Zero external MP3 dependencies · Always works instantaneously
   ============================================================================ */

(function () {
  const SoundEngine = {
    ctx: null,
    masterGain: null,
    isPlaying: false,
    chimeTimer: null,
    padNodes: [],
    filterNode: null,

    init() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
      return true;
    },

    buildAmbientPad() {
      if (!this.ctx || this.padNodes.length) return;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 1.2;
      filter.connect(this.masterGain);
      this.filterNode = filter;

      // Dreamy LFO gently breathing the filter cutoff
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.065;
      lfoGain.gain.value = 190;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.padNodes.push(lfo);

      // Soft ethereal Lydian chord pad (F2, C3, E3, G3, A3)
      const frequencies = [
        { f: 87.31, type: 'sine', vol: 0.16, detune: -3 },
        { f: 130.81, type: 'triangle', vol: 0.08, detune: 4 },
        { f: 164.81, type: 'sine', vol: 0.07, detune: -5 },
        { f: 196.00, type: 'sine', vol: 0.06, detune: 6 },
        { f: 220.00, type: 'triangle', vol: 0.04, detune: 2 }
      ];

      frequencies.forEach((item) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = item.type;
        osc.frequency.value = item.f;
        osc.detune.value = item.detune;
        gain.gain.value = item.vol;
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
        this.padNodes.push(osc);
      });
    },

    scheduleShimmerChime() {
      if (this.chimeTimer) clearTimeout(this.chimeTimer);
      if (!this.isPlaying) return;

      const delay = 2600 + Math.random() * 4400;
      this.chimeTimer = setTimeout(() => {
        if (this.isPlaying) {
          const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
          const note = notes[Math.floor(Math.random() * notes.length)];
          this.playTone(note, 0.032, 2.4, 'sine');
          this.scheduleShimmerChime();
        }
      }, delay);
    },

    playTone(freq, peakGain = 0.05, duration = 1.1, type = 'sine') {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.004, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    },

    playClickChime() {
      if (!this.isPlaying || !this.ctx) return;
      const chord = [659.25, 987.77];
      chord.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.04, 0.75, 'sine'), idx * 55);
      });
    },

    playPlanetOpen() {
      if (!this.isPlaying || !this.ctx) return;
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.038, 1.3, 'sine'), i * 65);
      });
    },

    playWarp() {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.75);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(900, now + 0.35);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.8);
    },

    async toggle() {
      if (!this.init()) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      if (!this.isPlaying) {
        this.buildAmbientPad();
        this.isPlaying = true;
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.28, now + 1.1);
        this.playTone(783.99, 0.045, 1.4, 'sine');
        this.scheduleShimmerChime();
      } else {
        this.isPlaying = false;
        if (this.chimeTimer) clearTimeout(this.chimeTimer);
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      }
      return this.isPlaying;
    }
  };

  window.LuniverseAudio = SoundEngine;
})();
