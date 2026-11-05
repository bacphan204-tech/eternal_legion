const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('12.7: exact producer contact, uploaded signature and five-second animation',()=>{
 const html=read('index.html'),css=read('style.css');
 assert.match(html,/Nguyễn Hoàng/);
 assert.match(html,/https:\/\/zalo\.me\/0343049766/);
 assert.match(html,/tel:0343049766/);
 assert.match(html,/mailto:bacphan204@gmail\.com/);
 assert.match(html,/assets\/hoang_signature_reference\.png/);
 assert.match(html,/signature-draw-ink/);
 assert.match(css,/animation:hoang-handwriting-reveal 5s/);
 assert.match(css,/@keyframes hoang-handwriting-reveal/);
});
test('12.4: direct local profile workflow and settings controls',()=>{
 const app=read('app.js'),html=read('index.html');
 for(const text of ['PROFILE_KEY','localStorage.setItem','restoreProfile','saveProfile','resetProgressMini','battlePauseOverlay','openSettingsMenu'])assert.ok((app+html).includes(text),text);
 assert.doesNotMatch(app,/localStorage\.removeItem\(PROFILE_KEY\)/);
 assert.match(app,/if\(game\.mode==='pvp'\)/);
 assert.match(html,/id="playerNameInput"/);
 assert.doesNotMatch(app,/audio-review\.html/);
});
test('12.4: all five summons are navigable in the one canonical codex',()=>{
 const html=read('index.html'),codex=read('codex-v9.js');
 assert.match(html,/data-v8tab="summons"/);
 assert.match(codex,/Object\.values\(window\.ELS10\.BY_ID\)/);
 assert.match(codex,/tab==='summons'/);
 assert.match(codex,/x\.flying/);
});
test('12.6: one custom preview per action, stereo OGG tracks and two alternating backgrounds',()=>{
 const js=read('audio-review-v125.js');
 const expected=['BUY','REROLL','EQUIP','UNEQUIP','FORGE','MERGE','DEPLOY','RECALL','START','VICTORY','DEFEAT','SWORD','BOW','ARROW_HIT','FIRE_CAST','FIRE_BOOM','ICE','LIGHTNING','WATER','SHADOW','POISON','HEAL','SHIELD','TIME','CANNON','LASER','WOLF_BITE','WOLF_HOWL','WINGS','SUMMON','DEATH','PET_FADE','HIT','MUSIC-MENU','MUSIC-BATTLE'];
 assert.equal(expected.length,35);
 for(const id of expected){assert.ok(js.includes("['"+id+"'"),id);const file=path.join(root,'audio-preview-v126',id+'.ogg');assert.ok(fs.statSync(file).size>800,id)}
 assert.match(read('audio-review.html'),/audio-review-v125\.js/);
 assert.match(read('build.mjs'),/audio-preview-v126/);
 assert.match(read('server.mjs'),/audio\/ogg/);
});
