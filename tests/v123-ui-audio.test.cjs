const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const project = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(project, file), 'utf8');

test('12.3: no redundant command bar; fuse is part of barracks; forge stays in inventory', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<footer class="command-bar"/);
  assert.doesNotMatch(html, /id="forgeDockBtn"/);
  assert.equal((html.match(/id="fuseBtn"/g) || []).length, 1);
  assert.equal((html.match(/id="forgeBtn"/g) || []).length, 1);
  assert.ok(html.indexOf('id="fuseBtn"') > html.indexOf('class="panel barracks-panel"'));
  assert.ok(html.indexOf('id="fuseBtn"') < html.indexOf('id="barracksList"'));
  assert.match(html, /id="armyCount"[^>]*>SÂN 2\/2/);
  assert.match(html, /GHÉP 2 TƯỚNG CÙNG LOẠI, CÙNG SAO/);
  assert.match(html, /MUA ĐỒ TỪ SHOP/);
  assert.match(html, /CHỌN MÓN ĐỂ MUA/);
});

test('12.3: thumbnails are reduced without changing main columns or approved sprite files', () => {
  const css = read('style.css');
  const app = read('app.js');
  assert.match(css, /\.shop-list \.card-portrait img\{transform:scale\(\.77\)/);
  assert.match(css, /\.barracks-img img\{position:absolute;inset:10%/);
  assert.match(css, /\.item-tile img\{display:block;width:78%/);
  assert.match(css, /\.shop-item-expanded img\{width:34px;height:34px/);
  assert.match(app, /'SÂN '\+game\.units\.filter/);
  assert.doesNotMatch(app, /\$\('forgeDockBtn'\)/);
});

test('12.6: offline HTMLAudio is gesture-gated, saves independent volume and rotates at five minutes', () => {
  const created=[],played=[],timers=new Map();let sequence=0;
  class FakeAudio {
    constructor(src){this.src=src;this.paused=true;this.volume=1;this.currentTime=0;this.loop=false;created.push(src)}
    cloneNode(){return new FakeAudio(this.src)}
    play(){this.paused=false;played.push(this.src);return Promise.resolve()}
    pause(){this.paused=true}
  }
  const memory=new Map();
  const browser={Audio:FakeAudio,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};
  vm.runInNewContext(read('audio-v126.js'),{window:browser,setTimeout:(fn,ms)=>{timers.set(++sequence,{fn,ms});return sequence},clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>{timers.set(++sequence,{fn,ms});return sequence},clearInterval:id=>timers.delete(id)});
  const audio = browser.EL_AUDIO;
  assert.equal(created.length,0,'audio is not initialized on page load');
  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.start(),true);
  assert.equal(created.length,2,'two original looping background files');
  assert.ok(played.some(x=>x.endsWith('MUSIC-MENU.ogg')));
  assert.ok([...timers.values()].some(x=>x.ms>=299000&&x.ms<=300000));
  const rotate=[...timers.values()].find(x=>x.ms>=299000&&x.ms<=300000);rotate.fn();
  assert.ok(played.some(x=>x.endsWith('MUSIC-BATTLE.ogg')),'switches regardless of scene');
  const secondRotation=[...timers.values()].find(x=>x.ms===300000);
  secondRotation.fn();
  assert.ok(played.filter(x=>x.endsWith('MUSIC-MENU.ogg')).length>=2,'the cycle returns to menu music after ten minutes');
  audio.setScene('battle');
  assert.equal(audio.scene(), 'battle');
  for (const sound of ['buy','reroll','forge','merge','equip','victory','defeat','fire','water','machine','heal','summon','wolf']) audio.play(sound);
  audio.playSkill('tide-sorceress', 'attack');
  audio.playSkill('mechanist', 'attack');
  audio.playSkill('time-weaver', 'heal');
  audio.configure({musicEnabled:false,musicVolume:0,sfxEnabled:true,sfxVolume:33});
  assert.equal(audio.settings().musicVolume,0);
  assert.equal(audio.settings().sfxVolume,33);
  assert.equal(audio.settings().sfxEnabled,true);
  assert.equal(audio.play('START'),true,'SFX remains independently playable with music off');
  audio.configure({sfxEnabled:false});
  assert.equal(audio.isEnabled(),false);
  assert.equal(audio.play('BUY'),false,'SFX mute works independently');
  audio.configure({musicEnabled:true,musicVolume:22});
  assert.equal(audio.isEnabled(),true);
  assert.equal(JSON.parse(memory.get('eternal_legion_audio_v126')).musicVolume,22);
});

test('12.3: script order, build inputs and version metadata are aligned', () => {
  const html = read('index.html');
  const build = read('build.mjs');
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '13.8.0');
  assert.ok(html.indexOf('src="endless-v13.js"') < html.indexOf('src="app.js"'));
  assert.match(build, /'endless-v13\.js'/);
  assert.ok(html.indexOf('src="audio-v126.js"') < html.indexOf('src="app.js"'));
  assert.match(build, /'audio-v126\.js'/);
  assert.match(build, /'summon-gallery-v10\.js'/);
  assert.match(read('app.js'), /SOUND\.setScene\('battle'\)/);
  assert.match(read('app.js'), /playSfx\('forge'\)/);
  assert.match(read('app.js'), /playSfx\('merge'\)/);
});
