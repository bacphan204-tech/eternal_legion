/* Eternal Legion 12.3 — original, procedural WebAudio soundtrack and game feedback.
 * No remote audio, no autoplay, no AudioContext work until a player's click.
 */
(function (root) {
  'use strict';
  const Context = root.AudioContext || root.webkitAudioContext;
  const lastPlayed = new Map();
  let context = null;
  let master = null;
  let effectBus = null;
  let menuBus = null;
  let battleBus = null;
  let enabled = false;
  let scene = 'menu';

  function ramp(param, value, when, time = 0.16) {
    param.cancelScheduledValues(when);
    param.setValueAtTime(Math.max(0.0001, param.value || 0.0001), when);
    param.linearRampToValueAtTime(Math.max(0.0001, value), when + time);
  }

  function pad(frequency, wave, volume, destination, drift) {
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    amp.gain.value = volume;
    oscillator.connect(filter);
    filter.connect(amp);
    amp.connect(destination);
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = drift;
    lfoGain.gain.value = frequency * 0.008;
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    oscillator.start();
    lfo.start();
  }

  function initialize() {
    if (context || !Context) return Boolean(context);
    try {
      context = new Context();
      master = context.createGain();
      effectBus = context.createGain();
      menuBus = context.createGain();
      battleBus = context.createGain();
      master.gain.value = 0.0001;
      effectBus.gain.value = 0.78;
      menuBus.gain.value = 0.0001;
      battleBus.gain.value = 0.0001;
      effectBus.connect(master);
      menuBus.connect(master);
      battleBus.connect(master);
      master.connect(context.destination);
      // Quiet, original ambient beds; no looping MP3 or external download.
      pad(110, 'sine', 0.040, menuBus, 0.11);
      pad(164.81, 'triangle', 0.014, menuBus, 0.16);
      pad(220, 'sine', 0.008, menuBus, 0.09);
      pad(82.41, 'triangle', 0.035, battleBus, 0.31);
      pad(123.47, 'sine', 0.022, battleBus, 0.19);
      pad(164.81, 'triangle', 0.009, battleBus, 0.27);
      return true;
    } catch (_) {
      context = null;
      return false;
    }
  }

  function setScene(next) {
    scene = next === 'battle' ? 'battle' : 'menu';
    if (!context) return;
    const now = context.currentTime;
    ramp(menuBus.gain, enabled && scene === 'menu' ? 0.72 : 0.0001, now, 0.65);
    ramp(battleBus.gain, enabled && scene === 'battle' ? 0.93 : 0.0001, now, 0.65);
  }

  function enable(on) {
    enabled = Boolean(on);
    if (!enabled) {
      if (context) ramp(master.gain, 0.0001, context.currentTime, 0.18);
      return false;
    }
    if (!initialize()) { enabled = false; return false; }
    // Browser rules allow this to resume only from an actual user interaction.
    if (context.state === 'suspended' && typeof context.resume === 'function') {
      const promise = context.resume();
      if (promise && typeof promise.catch === 'function') promise.catch(() => {});
    }
    ramp(master.gain, 0.8, context.currentTime, 0.28);
    setScene(scene);
    return true;
  }

  function tone(freq, duration, options = {}) {
    if (!enabled || !context || !effectBus) return;
    const start = context.currentTime + (options.delay || 0);
    const oscillator = context.createOscillator();
    const amp = context.createGain();
    const filter = context.createBiquadFilter();
    oscillator.type = options.wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(25, freq), start);
    if (options.end) oscillator.frequency.exponentialRampToValueAtTime(Math.max(25, options.end), start + duration);
    filter.type = 'lowpass';
    filter.frequency.value = options.cutoff || 3200;
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, options.volume || 0.035), start + Math.min(duration * 0.17, 0.025));
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(filter);
    filter.connect(amp);
    amp.connect(effectBus);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
    oscillator.onended = () => {
      oscillator.disconnect();
      filter.disconnect();
      amp.disconnect();
    };
  }

  function texture(duration, volume = 0.025, cutoff = 1400, delay = 0) {
    if (!enabled || !context || !effectBus) return;
    // Short procedural filtered noise; deliberately small buffers per effect.
    const samples = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, samples, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const amp = context.createGain();
    const start = context.currentTime + delay;
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(volume, start + Math.min(0.015, duration / 5));
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(amp);
    amp.connect(effectBus);
    source.start(start);
    source.stop(start + duration);
    source.onended = () => { source.disconnect(); filter.disconnect(); amp.disconnect(); };
  }

  const COOLDOWN = Object.freeze({
    melee: 80, swordsman: 80, guardian: 100, archer: 105, mage: 130,
    healer: 180, heal: 180, shield: 160, summon: 320, wolf: 120,
    water: 170, fire: 165, lightning: 175, poison: 175, time: 250,
    machine: 150, shadow: 175, hit: 80, buy: 90, equip: 90,
    unequip: 90, deploy: 80, reroll: 100, forge: 150, merge: 150
  });

  function play(kind) {
    if (!enabled || !context) return;
    const now = context.currentTime * 1000;
    if (now - (lastPlayed.get(kind) || -9999) < (COOLDOWN[kind] || 80)) return;
    lastPlayed.set(kind, now);
    switch (kind) {
      case 'buy':
        tone(660, 0.13, {end: 850, wave: 'triangle', volume: 0.042});
        tone(990, 0.19, {delay: 0.085, wave: 'sine', volume: 0.034}); break;
      case 'reroll':
        tone(280, 0.14, {end: 710, wave: 'triangle', volume: 0.026});
        tone(460, 0.13, {end: 920, delay: 0.08, wave: 'triangle', volume: 0.024}); break;
      case 'equip': case 'unequip': case 'deploy':
        tone(kind === 'equip' ? 560 : 390, 0.13, {end: 735, wave: 'triangle', volume: 0.032}); break;
      case 'merge':
        tone(235, 0.43, {end: 470, wave: 'sawtooth', volume: 0.025, cutoff: 900});
        [523, 659, 784].forEach((n, i) => tone(n, 0.33, {delay: i * 0.115, volume: 0.041})); break;
      case 'forge':
        texture(0.18, 0.047, 1100);
        tone(175, 0.34, {end: 100, wave: 'square', volume: 0.028, cutoff: 760});
        tone(988, 0.31, {delay: 0.18, end: 680, wave: 'triangle', volume: 0.037}); break;
      case 'battle-start':
        [110, 165, 220].forEach((n, i) => tone(n, 0.55, {delay: i * 0.09, end: n * 1.18, wave: 'triangle', volume: 0.035})); break;
      case 'victory':
        [523, 659, 784, 1047].forEach((n, i) => tone(n, 0.42, {delay: i * 0.14, wave: 'sine', volume: 0.04})); break;
      case 'defeat':
        [330, 262, 196].forEach((n, i) => tone(n, 0.42, {delay: i * 0.17, end: n * 0.82, wave: 'triangle', volume: 0.04})); break;
      case 'healer': case 'heal': case 'time':
        tone(kind === 'time' ? 490 : 610, 0.42, {end: kind === 'time' ? 730 : 950, wave: 'sine', volume: 0.035});
        tone(880, 0.27, {delay: 0.10, wave: 'triangle', volume: 0.018}); break;
      case 'shield':
        tone(285, 0.35, {end: 410, wave: 'triangle', volume: 0.033});
        tone(490, 0.28, {end: 560, volume: 0.022}); break;
      case 'archer':
        texture(0.070, 0.024, 2450);
        tone(680, 0.14, {end: 210, wave: 'triangle', volume: 0.026}); break;
      case 'mage': case 'fire':
        texture(0.25, 0.028, 950);
        tone(195, 0.29, {end: 575, wave: 'sawtooth', volume: 0.028, cutoff: 1600}); break;
      case 'water':
        tone(460, 0.32, {end: 190, wave: 'sine', volume: 0.034});
        texture(0.22, 0.025, 850); break;
      case 'lightning':
        texture(0.16, 0.040, 3250);
        tone(880, 0.11, {end: 180, wave: 'sawtooth', volume: 0.034}); break;
      case 'machine':
        tone(160, 0.13, {end: 90, wave: 'square', volume: 0.039, cutoff: 1300});
        tone(340, 0.14, {delay: 0.055, end: 180, wave: 'triangle', volume: 0.022}); break;
      case 'poison': case 'shadow':
        tone(320, 0.33, {end: 100, wave: 'sine', volume: 0.030});
        texture(0.24, 0.013, 590); break;
      case 'summon':
        tone(205, 0.42, {end: 620, wave: 'triangle', volume: 0.037});
        tone(780, 0.29, {delay: 0.18, end: 950, volume: 0.028}); break;
      case 'wolf':
        tone(235, 0.20, {end: 95, wave: 'sawtooth', volume: 0.030, cutoff: 850}); break;
      case 'guardian':
        tone(132, 0.19, {end: 75, wave: 'triangle', volume: 0.039});
        texture(0.11, 0.023, 750); break;
      default:
        tone(190, 0.12, {end: 95, wave: 'triangle', volume: 0.031});
        texture(0.06, 0.014, 1250);
    }
  }

  const SKILLS = Object.freeze({
    'tide-sorceress': 'water', 'chrono-sage': 'time', 'time-weaver': 'time', 'clockwork-sage': 'time',
    'mechanist': 'machine', 'beastkeeper': 'wolf', 'swarm-binder': 'poison',
    'spirit-falconer': 'archer', 'void-arcanist': 'shadow',
    'flame-artillerist': 'fire', 'storm-lancer': 'lightning',
    'grove-warden': 'shield', 'sunrise-cleric': 'heal'
  });
  function playSkill(unitId, action) {
    if (action === 'heal') return play(SKILLS[unitId] === 'time' ? 'time' : SKILLS[unitId] === 'shield' ? 'shield' : 'heal');
    if (unitId.includes('wolf')) return play('wolf');
    if (unitId.includes('drone')) return play('machine');
    if (unitId.includes('eye')) return play('shadow');
    if (unitId.includes('hawk')) return play('archer');
    if (unitId.includes('summon')) return play('summon');
    if (SKILLS[unitId]) return play(SKILLS[unitId]);
    if (unitId.includes('fire') || unitId.includes('flame')) return play('fire');
    if (unitId.includes('frost') || unitId.includes('ice')) return play('water');
    if (unitId.includes('storm') || unitId.includes('thunder')) return play('lightning');
    if (unitId.includes('shadow') || unitId.includes('void')) return play('shadow');
    return play('melee');
  }

  root.EL_AUDIO = Object.freeze({ enable, setScene, play, playSkill, isEnabled: () => enabled, scene: () => scene });
})(typeof window !== 'undefined' ? window : globalThis);
