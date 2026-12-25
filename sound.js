// Procedural railway soundscape. All distances in metres, all times in seconds.
import {Atmosphere, warning, musicLevel} from './atmosphere.js?v=pulizia';
import {songs, duration as songDuration, songAt, verseAt} from './rhythm.js?v=pulizia';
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

  // Prime the device directly from the gesture. A cancelled tap must never
  // make the train audible, so leave the mix gated until play() commits.
  prime() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    if (this.ctx?.state === 'closed') {
      this._stopSong();
      this.ctx = null;
      this.retryAt = 0;
    }
    if (!this.ctx) {
      try {
        const session = globalThis.navigator?.audioSession;
        if (session?.type === 'auto') session.type = 'playback';
      } catch { /* Optional on iOS, restricted in some embedded browsers. */ }
      try {
        this.ctx = new Context();
        this._resume();
        this._build();
      } catch (error) {
        this.ctx?.close().catch(() => {});
        this.ctx = null;
        this.enabled = false;
        console.warn('Could not initialise train audio', error);
        return;
      }
      const context = this.ctx;
      context.onstatechange = () => {
        if (context === this.ctx && context.state === 'suspended' && !globalThis.document?.hidden) this.recover();
      };
      try { globalThis.speechSynthesis?.getVoices(); } catch { /* optional */ }
    } else if (this.ctx.state !== 'running') this._resume();
    // A touch that does not result in a click should not keep the device awake.
    const c = this.ctx;
    clearTimeout(this.suspendTimer);
    this.suspendTimer = setTimeout(() => {
      if (!this.enabled || this.paused) c.suspend().catch(() => {});
    }, 1000);
  }

  _resume() {
    const c = this.ctx;
    try { c.resume().catch(() => {}); } catch { /* retry on the next gesture */ }
    // Older WebKit needs a source started synchronously inside the event.
    try {
      const silent = this._source(c.createBuffer(1, 1, c.sampleRate), c.destination);
      silent.onended = () => silent.disconnect();
      silent.start();
    } catch { /* resume() alone is sufficient on other engines */ }
  }

  recover() {
    if (!this.enabled || this.paused || !this.ctx) return;
    if (this.ctx.state === 'closed') this.enable(true);
    else if (this.ctx.state !== 'running') this._resume();
  }

  enable(on) {
    if (on && (!this.ctx || this.ctx.state === 'closed')) this.prime();
    if (!on) this._stopSong();
    this.enabled = !!on && !!this.ctx;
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
      this.recover();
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
    this.retryAt = 0;
    this.lastLineTime = -Infinity;
    this.atmosphere = new Atmosphere(concert, this.ctx?.currentTime || 0);
    this._prepare();
  }

  async _fetch(file, controller = new AbortController()) {
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const r = await fetch(new URL(file, import.meta.url), {signal: controller.signal});
      if (!r.ok) throw Error(r.status);
      return await r.arrayBuffer();
    } finally { clearTimeout(timer); }
  }

  // Decode with the actual playback context. The callback form also works
  // on WebKit versions where decodeAudioData does not return a promise.
  _decode(bytes) {
    return new Promise((resolve, reject) => {
      this.ctx.decodeAudioData(bytes, resolve, reject)?.then(resolve, reject);
    });
  }

  _prepare() {
    if (!this.enabled || !this.atmosphere) return;
    if (this.atmosphere.concert) this._prepareSong();
    if (this.clips.has('avviso')) return;
    this.clips.set('avviso', null);
    this._fetch('avviso.mp3').then(bytes => this._decode(bytes))
      .then(buffer => this.clips.set('avviso', buffer))
      .catch(() => this.clips.delete('avviso'));
  }

  // Load the opener first, then schedule just one track ahead on the audio
  // clock. A slow sixth download can no longer delay the first verse.
  async _prepareSong() {
    if (this.pending || this.nextSong || this.ctx.currentTime < this.retryAt) return;
    const job = this.pending = {};
    const position = this.song ? (this.song.track.start + this.song.track.length) % songDuration : this.playhead;
    const first = songs.indexOf(songAt(position));
    try {
      for (let i = 0; i < songs.length; i++) {
        const track = songs[(first + i) % songs.length];
        try {
          job.request = new AbortController();
          const bytes = await this._fetch(track.file, job.request);
          if (job !== this.pending) return;
          const clip = await this._decode(bytes);
          if (job !== this.pending) return;
          const offset = i === 0 ? position - track.start : 0;
          if (offset >= clip.duration) continue;
          const next = {clip, track, offset};
          // Wait for the first rendered frame before starting the opener.
          if (this.song) this._schedule(next, Math.max(this.ctx.currentTime, this.song.end));
          this.nextSong = next;
          return;
        } catch {
          if (job !== this.pending) return;
          // Skip missing or unreadable files, including request timeouts.
        }
      }
      this.retryAt = this.ctx.currentTime + 10;
    } finally {
      if (job === this.pending) this.pending = null;
    }
  }

  _schedule(entry, when) {
    const {clip, track, offset} = entry;
    this.musicGain ??= this._gain(this.master, 0);
    entry.source = this._source(clip, this.musicGain);
    entry.start = when - offset;
    entry.end = entry.start + Math.min(track.length, clip.duration);
    entry.source.start(when, offset);
    entry.source.stop(entry.end);
  }

  _source(buffer, dest, loop = false) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(dest);
    return source;
  }

  // Share the playback clock with the mouth, subtitles and achievements.
  songTime(dt = 0) {
    if (!this.paused) {
      if (this.song) {
        const {track, start, end} = this.song;
        this.playhead = (track.start + Math.max(0, Math.min(this.ctx.currentTime, end) - start)) % songDuration;
      } else if (this.enabled && (this.pending || this.nextSong)) return -1;
      else this.playhead = (this.playhead + dt) % songDuration;
    }
    return this.playhead;
  }

  _advanceSong(t) {
    if (this.song && t >= this.song.end) {
      this.playhead = (this.song.track.start + this.song.track.length) % songDuration;
      this.song.source.disconnect();
      this.song = null;
    }
    if (!this.song && this.nextSong) {
      if (!this.nextSong.source) this._schedule(this.nextSong, t);
      this.song = this.nextSong;
      this.nextSong = null;
    }
    if (!this.nextSong && !this.pending && t >= this.retryAt) this._prepareSong();
  }

  _stopSong() {
    this.songTime();
    this.pending?.request.abort();
    this.pending = null;
    for (const clip of [this.song, this.nextSong]) {
      if (!clip?.source) continue;
      clip.source.stop();
      clip.source.disconnect();
    }
    this.musicGain?.disconnect();
    this.song = this.nextSong = this.musicGain = null;
  }

  onboard(u, announcements) {
    if (!this.enabled || this.paused || this.ctx.state !== 'running') return '';
    const t = this.ctx.currentTime;
    if (this.atmosphere.concert) this._advanceSong(t);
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
        this._source(this.buffer, voice, true).start(0, Math.random() * 4);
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

  _envelope(dest, start, duration, level, attack, hold = 0) {
    const g = this._gain(dest, 0);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + attack);
    if (hold) g.gain.setValueAtTime(level, start + duration * hold);
    g.gain.exponentialRampToValueAtTime(.00001, start + duration);
    return g;
  }

  _burst(offset, duration, hz, q, level, pan = 0) {
    const t = this.ctx.currentTime + offset;
    const g = this._envelope(this._pan(this.events, pan), t, duration, level, Math.min(.04, duration * .06));
    const n = this._source(this.buffer, this._filter(g, 'bandpass', hz, q));
    n.start(t, Math.random() * 2);
    n.stop(t + duration);
  }

  _note(dest, offset, duration, hz, level, hold = 0, endHz = hz) {
    const t = this.ctx.currentTime + offset;
    const g = this._envelope(dest, t, duration, level, .006, hold);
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
      try { globalThis.speechSynthesis?.cancel(); } catch { /* voice service unavailable */ }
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
        this.recorded = this._source(clip, this.pa);
        this.recorded.start(this.ctx.currentTime + .575);
        return;
      }
    }
    let synth;
    try { synth = globalThis.speechSynthesis; } catch { return; }
    if (!synth || !globalThis.SpeechSynthesisUtterance) return;
    this.speechTimer = setTimeout(() => {
      if (!this.enabled || this.paused) return;
      let voices;
      try { voices = synth.getVoices(); } catch { return; }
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
      try { synth.speak(line); } catch { this.utterance = null; }
    }, 575);
  }
}
