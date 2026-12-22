// Procedural railway soundscape. All distances in metres, all times in seconds.
import {Atmosphere, warning, musicLevel} from './atmosphere.js?v=casuale';
import {songs, duration as songDuration, songAt, verseAt} from './rhythm.js?v=casuale';
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = (param, value, now, tau = .075) => param.setTargetAtTime(value, now, tau);

export class Sound {
  constructor() {
    this.enabled = this.paused = false;
    this.lastTime = this.lastLineTime = -Infinity;
    this.passing = this.distance = this.speed = 0;
    this.joint = 13;
    this.clips = new Map();
    this.busyUntil = this.captionUntil = 0;
    this.playhead = this.retryAt = 0;
  }

  enable(on) {
    if (on && !this.ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try {
        this.ctx = new Context({latencyHint: 'interactive'});
        this._build();
        globalThis.speechSynthesis?.getVoices();
      } catch {
        this.ctx?.close().catch(() => {});
        this.ctx = null;
        return;
      }
    }
    if (!on) this._stopSong();
    this.enabled = !!on;
    this._gate();
  }

  _gate() {
    const c = this.ctx;
    if (!c) return;
    clearTimeout(this.suspendTimer);
    this.lastTime = -Infinity;
    const t = c.currentTime;
    this.master.gain.cancelScheduledValues(t);
    if (this.enabled && !this.paused) {
      if (c.state !== 'running') c.resume().catch(() => {});
      smooth(this.master.gain, .8, t, .028);
      this._prepare();
    } else {
      this._cancelSpeech();
      // Detach scheduled door, horn and chime sounds so they cannot resume mid-cue.
      this.events.disconnect();
      this.events = this._gain(this.mix, 1);
      this.pa.disconnect();
      this.pa = this._gain(this.output, 1);
      smooth(this.master.gain, 0, t, .008);
      this.suspendTimer = setTimeout(() => c.suspend().catch(() => {}), 100);
    }
  }

  journey(concert, start = 0) {
    this._cancelSpeech();
    this._stopSong();
    this.playhead = concert ? start : 0;
    // Retry an unavailable recording on a later trip, never mid-performance.
    if (concert && this.program && this.program.length !== songs.length) {
      this.clips.delete('canto');
      this.program = null;
    }
    this.lastLineTime = -Infinity;
    this.atmosphere = new Atmosphere(concert, this.ctx?.currentTime || 0);
    this._prepare();
  }

  async _fetch(file) {
    const r = await fetch(new URL(file, import.meta.url), {signal: globalThis.AbortSignal?.timeout?.(30000)});
    if (!r.ok) throw Error(r.status);
    return r.arrayBuffer();
  }

  // One sample-accurate loop keeps the music, mouth and captions on the
  // same clock even if the browser throttles animation frames between stops.
  async _concert() {
    // Fetch compressed recordings together, then decode one at a time.
    // A mono 24 kHz concert uses half the memory of a 48 kHz buffer.
    const files = songs.map(song => this._fetch(song.file).catch(() => null));
    const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    let decoder = this.ctx;
    if (Offline && this.ctx.sampleRate > 24000) {
      try { decoder = new Offline(1, 1, 24000); } catch { /* use the playback rate */ }
    }
    const rate = decoder.sampleRate;
    let clip;
    let length = 0;
    const program = [];
    for (const [i, song] of songs.entries()) {
      const file = await files[i];
      if (!file) continue;
      const take = await decoder.decodeAudioData(file).catch(() => null);
      if (!take) continue;
      if (!clip) clip = this.ctx.createBuffer(1, songDuration * rate, rate);
      const samples = take.getChannelData(0);
      clip.getChannelData(0).set(samples.subarray(0, song.length * rate), length * rate);
      program.push({start: song.start, length: song.length, offset: length});
      length += song.length;
    }
    if (!clip) throw Error('Concert unavailable');
    this.program = program;
    this.loopLength = length;
    return clip;
  }

  _prepare() {
    if (!this.enabled || !this.atmosphere) return;
    for (const name of this.atmosphere.concert ? ['avviso', 'canto'] : ['avviso']) {
      if (this.clips.has(name)) continue;
      this.clips.set(name, null);
      if (name === 'canto') this.loading = true;
      const load = name === 'canto' ? this._concert() :
        this._fetch('avviso.mp3').then(bytes => this.ctx.decodeAudioData(bytes));
      load
        .then(buffer => this.clips.set(name, buffer))
        .catch(() => {
          this.clips.delete(name);
          if (name === 'canto') this.retryAt = this.ctx.currentTime + 10;
        })
        .finally(() => { if (name === 'canto') this.loading = false; });
    }
  }

  _clip(buffer, dest, delay = 0) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(dest);
    source.start(this.ctx.currentTime + delay);
    return source;
  }

  // Follow the audio clock across stops, camera changes and simulation speeds.
  // While muted, animate at normal speed and seek on join. With sound on,
  // wait for the first download so a slow connection never cuts off verse one.
  songTime(dt = 0) {
    if (this.loading && this.enabled) return -1;
    if (!this.paused) {
      if (this.song) {
        const time = (this.ctx.currentTime - this.songStart) % this.song.loopEnd;
        const part = this.program?.findLast(s => s.offset <= time);
        this.playhead = time + (part ? part.start - part.offset : 0);
      } else this.playhead = (this.playhead + dt) % songDuration;
    }
    return this.playhead;
  }

  _startSong(t) {
    const clip = this.clips.get('canto');
    if (!clip) {
      if (!this.clips.has('canto') && t >= this.retryAt) this._prepare();
      return;
    }
    // Keep the singer clear of the tunnel reflections sent from the train mix.
    this.musicGain = this._gain(this.master, 0);
    const song = this.ctx.createBufferSource();
    song.buffer = clip;
    song.loop = true;
    song.loopEnd = this.loopLength || clip.duration;
    song.connect(this.musicGain);
    // If a file failed to load, the remaining songs still play back to back.
    const part = this.program?.find(s => this.playhead < s.start + s.length);
    const offset = part ? part.offset + Math.max(0, this.playhead - part.start) : this.program ? 0 : this.playhead;
    song.start(t, offset);
    this.songStart = t - offset;
    this.song = song;
  }

  _stopSong() {
    if (!this.song) return;
    this.songTime();
    this.song.stop();
    this.song.disconnect();
    this.musicGain.disconnect();
    this.song = this.musicGain = null;
  }

  onboard(u, announcements) {
    if (!this.enabled || this.paused || this.ctx.state !== 'running') return '';
    const t = this.ctx.currentTime;
    if (this.atmosphere.concert && !this.song) this._startSong(t);
    // Leave space between announcements without interrupting the concert.
    const paFree = t >= this.busyUntil && (!this.utterance || t > this.lastLineTime + 12);
    const cue = this.atmosphere.next(u, t, announcements, paFree);
    if (cue === 'warning') {
      this.announce(warning);
      this.atmosphere.played(cue, t);
    }
    const caption = announcements && t < this.captionUntil ? warning : '';
    if (this.song) {
      const level = musicLevel(u);
      smooth(this.musicGain.gain, level, t, .14);
      if (!caption && level > .09) {
        const time = this.songTime();
        return '♫ ' + (level > .8 ? verseAt(time) : songAt(time).title);
      }
    }
    return caption;
  }

  _gain(dest, gain) {
    const g = this.ctx.createGain();
    g.gain.value = gain;
    g.connect(dest);
    return g;
  }

  _pan(dest, pan) {
    if (!this.ctx.createStereoPanner || !pan) return dest;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(dest);
    return p;
  }

  _filter(dest, type, hz, q) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(dest);
    return f;
  }

  _noise(dest, loop) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.buffer;
    n.loop = loop;
    n.connect(dest);
    return n;
  }

  _build() {
    const c = this.ctx;
    this.buffer = c.createBuffer(1, Math.ceil(c.sampleRate * 4.9), c.sampleRate);
    const data = this.buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // The PA bypasses the train compressor so speech and chimes cannot
    // pull down the music. Round off only peaks above 90% of full scale.
    const peaks = c.createWaveShaper();
    peaks.curve = Float32Array.from({length: 4097}, (_, i) => {
      const x = i / 1024 - 2;
      if (Math.abs(x) <= .9) return x;
      return Math.sign(x) * (.9 + .1 * Math.tanh((Math.abs(x) - .9) * 10));
    });
    peaks.connect(c.destination);
    // Fit the sum in the shaper's input range. Its linear section restores unity.
    this.output = this._gain(peaks, .5);
    this.pa = this._gain(this.output, 1);
    const compressor = c.createDynamicsCompressor();
    compressor.threshold.value = -13;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = .003;
    compressor.release.value = .16;
    compressor.connect(this.output);
    this.master = this._gain(compressor, 0);
    this.mix = this._filter(this.master, 'highpass', 28, -2);
    this.events = this._gain(this.mix, 1);
    this.moving = this._filter(this.mix, 'lowpass', 4200, -3);
    this.echo = this._gain(this.master, .1);
    for (const [seconds, pan] of [[.031, -.72], [.067, .72]]) {
      const d = c.createDelay(.15);
      d.delayTime.value = seconds;
      const wall = this._filter(this._pan(this.echo, pan), 'lowpass', 2100, -4);
      this.mix.connect(d);
      d.connect(wall);
      this._gain(wall, .24).connect(d);
    }

    // One independently filtered noise layer or harmonic per continuous source.
    const layer = (type, q, pan = 0, destination = this.moving) => {
      const g = this._gain(this._pan(destination, pan), 0);
      let voice;
      if (q != null) {
        voice = this._filter(g, type, 90, q);
        this._noise(voice, true).start(0, Math.random() * 4);
      } else {
        voice = c.createOscillator();
        voice.type = type;
        voice.connect(g);
        voice.start();
      }
      return (t, hz, gain, tau = .075) => {
        smooth(voice.frequency, hz, t, .052);
        smooth(g.gain, gain, t, tau);
      };
    };
    this.axle = layer('bandpass', 1.4, -.12);
    this.rail = layer('bandpass', 1.8, .26);
    this.air = layer('bandpass', 1.1, -.28);
    this.flange = layer('bandpass', 34, .18);
    this.motor = layer('triangle');
    this.gear = layer('sine', null, -.12);
    this.inverter = layer('sine', null, .13);
    this.hvac = layer('bandpass', 1.5, .08, this.mix);
    this.hum = layer('sine', null, -.3, this.mix);
    this.platform = layer('bandpass', 3, -.65, this.mix);
    this.passLow = layer('bandpass', 1.7, .78);
    this.passHigh = layer('bandpass', 1.15, .55);
    this.passWhine = layer('triangle', null, .67);
  }

  update({speed = 0, accel = 0, tunnel = 1, mode = 'cab', paused = false, passing = 0}) {
    if (this.paused !== !!paused) {
      this.paused = !!paused;
      this._gate();
    }
    if (!this.enabled || this.paused) return;
    const t = this.ctx.currentTime;
    if (t - this.lastTime < 1 / 32) return;
    const dt = t - this.lastTime < .24 ? t - this.lastTime : 0;
    this.lastTime = t;
    const v = Math.max(0, Math.min(36, Math.abs(speed)));
    const moving = clamp(v / 1.7), fast = clamp(v / 21);
    const braking = clamp(-accel), motor = clamp(Math.abs(accel));
    const inside = mode === 'car' || mode === 'cab';
    const platform = mode === 'platform';
    const tube = clamp(tunnel), pass = clamp(passing);
    const level = inside ? .74 : 1;
    const idle = (1 - clamp(v / 6)) * (platform ? 1 : .44);
    const rumble = (.32 * moving + .68 * Math.sqrt(fast)) * level;
    const load = (.16 + .84 * motor) * moving * level;

    smooth(this.echo.gain, .024 + tube * (inside ? .15 : .24), t, .23);
    smooth(this.moving.frequency, inside ? (mode === 'cab' ? 2150 : 2950) : 7900, t);
    this.hum(t, 100, .009 + .004 * idle);
    this.hvac(t, 154, inside ? .29 : .17);
    this.platform(t, 564 + 92 * Math.sin(t * .81), idle * (.2 + .043 * Math.sin(t * 2.8)));
    this.axle(t, 66 + 2.15 * v, rumble * 1.4);
    this.rail(t, 190 + 15.5 * v, rumble * (.41 + .04 * Math.sin(t * 19)));
    this.air(t, 790 + 38 * v, (.12 + .085 * tube) * fast * level);
    this.flange(t, 1380 + 29 * v + 18 * Math.sin(t * 16),
      braking * moving * (1 - clamp(v / 17)) * .92 * level);
    // Motor rotor, gear mesh and switched inverter harmonics under load.
    this.motor(t, 41 + 5.85 * v, load * .058);
    this.gear(t, 97 + v * 20.25, load * .022);
    this.inverter(t, 349 + v * (v < 6.4 ? 72 : v < 13 ? 42 : 29), load * .009);
    const approach = Math.sign(pass - this.passing);
    this.passLow(t, 126 + pass * 51, pass * level * 1.52);
    this.passHigh(t, 860 + 430 * pass, pass * level * .33);
    this.passWhine(t, 224 + approach * 19, pass * level * .037);
    this.passing = pass;

    // Successive wheelsets cross the same expansion joint.
    this.distance += dt * (v + this.speed) / 2;
    if (this.distance >= this.joint) {
      this.distance -= this.joint;
      this.joint = 17 + 10 * Math.random();
      const amp = .57 * rumble;
      this._burst(0, .13, 144, 1.5, amp, -.25);
      this._burst(Math.min(.39, 2.25 / Math.max(1, v)), .11, 177, 1.6, .84 * amp, .19);
    }
    if (this.speed > .06 && v <= .06 && dt) this._burst(0, .53, 1850, 1.3, .11);
    this.speed = v;
  }

  _envelope(dest, start, duration, level, pan, attack = .006) {
    const g = this._gain(this._pan(dest, pan), 0);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + attack);
    g.gain.exponentialRampToValueAtTime(.00001, start + duration);
    return g;
  }

  _burst(offset, duration, hz, q, level, pan = 0) {
    const t = this.ctx.currentTime + offset;
    const g = this._envelope(this.events, t, duration, level, pan, Math.min(.04, duration * .06));
    const n = this._noise(this._filter(g, 'bandpass', hz, q), false);
    n.start(t, Math.random() * 2);
    n.stop(t + duration);
  }

  _note(dest, offset, duration, hz, level, hold = 0, endHz = hz, pan = 0) {
    const t = this.ctx.currentTime + offset;
    const g = this._envelope(dest, t, duration, level, pan);
    if (hold) {
      g.gain.cancelScheduledValues(t + duration);
      g.gain.setValueAtTime(level, t + duration * hold);
      g.gain.exponentialRampToValueAtTime(.00001, t + duration);
    }
    const o = this.ctx.createOscillator();
    o.frequency.setValueAtTime(hz, t);
    o.frequency.linearRampToValueAtTime(endHz, t + duration);
    o.connect(g);
    o.start(t);
    o.stop(t + duration);
  }

  door(open, seconds = open ? 1.15 : 2) {
    if (!this.enabled || this.paused) return;
    const duration = Math.max(.45, Math.min(5, seconds));
    const delay = open ? 0 : Math.min(.96, duration * .49);
    if (!open) {
      for (let i = 0; i < 3; i++) {
        const offset = delay * i / 3;
        this._note(this.events, offset, delay / 4, 992, .052, .65);
        this._note(this.events, offset, delay / 4, 1984, .009, .65);
      }
    }
    this._burst(delay, .67, 1590, 1.1, .24);
    this._burst(delay, .18, 245, 1.4, .76);
    const slide = duration - delay;
    this._note(this.events, delay, slide, open ? 229 : 335, .019, .74, open ? 322 : 192);
    for (const side of [-.68, .68]) {
      this._burst(delay + slide * .24, slide * .86, 644, 1.5, .23, side);
      this._burst(duration + side * .04, .23, open ? 218 : 141, 1.3, .86, side);
    }
    this._burst(duration + .075, .14, 890, 2, .28);
  }

  horn() {
    if (!this.enabled || this.paused) return;
    if (this.ctx.currentTime < this.nextHorn) return;
    this.nextHorn = this.ctx.currentTime + .42;
    for (const hz of [368, 461]) {
      this._note(this.events, 0, .57, hz, .077, .68, hz - 4);
      this._note(this.events, .008, .48, 2 * hz, .029, .72, 2 * hz - 8);
      this._note(this.events, .009, .48, 3 * hz, .013, .72, 3 * hz - 11);
    }
    this._burst(0, .51, 1420, 1.1, .117);
  }

  _cancelSpeech() {
    clearTimeout(this.speechTimer);
    this.busyUntil = this.captionUntil = 0;
    if (this.recorded) {
      this.recorded.stop();
      this.recorded = null;
    }
    if (this.utterance) {
      globalThis.speechSynthesis?.cancel();
      this.utterance = null;
    }
  }

  announce(text) {
    if (!this.enabled || this.paused || !text) return;
    const t = this.ctx.currentTime;
    if (this.lastLine === text && t - this.lastLineTime < 6) return;
    this.lastLine = text;
    this.lastLineTime = t;
    this._cancelSpeech();
    this.busyUntil = t + (text === warning ? 3.2 : 4.5);
    for (const [offset, hz] of [[0, 659.25], [.195, 523.25]]) {
      this._note(this.pa, offset, 1.22, hz, .091);
      this._note(this.pa, offset, .83, 2.004 * hz, .022);
      this._note(this.pa, offset, .58, 2.987 * hz, .007);
    }
    if (text === warning) {
      this.captionUntil = t + 3.8;
      const clip = this.clips.get('avviso');
      if (clip) {
        this.recorded = this._clip(clip, this.pa, .575);
        return;
      }
    }
    const synth = globalThis.speechSynthesis;
    if (!synth || !globalThis.SpeechSynthesisUtterance) return;
    this.speechTimer = setTimeout(() => {
      if (!this.enabled || this.paused) return;
      const voices = synth.getVoices();
      const italian = voices.filter(v => /^it(?:$|[-_])/i.test(v.lang));
      if (voices.length && !italian.length) return;
      const line = new SpeechSynthesisUtterance(text);
      if (italian.length) line.voice = italian.find(v => v.localService) || italian[0];
      line.lang = 'it-IT';
      line.rate = .98;
      line.volume = 1;
      line.onend = line.onerror = () => {
        if (this.utterance === line) this.utterance = null;
      };
      this.utterance = line;
      synth.speak(line);
    }, 575);
  }
}
