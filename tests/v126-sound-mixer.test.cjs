const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

// All 21 user-approved assets are locked at their original V12.5 SHA-256.
const LOCKED={
 ARROW_HIT:'31f34e40ead76b3c2f07d701699410d1336807f126c8cea7b72178ff77e11ecc',
 BOW:'f810f397f721cad3231630bb8198969ddd819244335a23dc554758ab789d1e51',
 BUY:'313080473e603ba605a1b9674fcf67737f4eab951d6e608fd7ef0aa4acc81c69',
 CANNON:'651f51174a81f5588e197531eb31c38cfb0120161cfbb0ca7a2fc4b750f9ab9f',
 DEPLOY:'d9efb455c34be51c2a88a61dcf3d889acb78003e79f41aa35e7c4d3f1fc70781',
 EQUIP:'20195f9289dfc00a5b269a307b33575f501756774a120e278472846e5024b94e',
 FIRE_BOOM:'c9d10bb0b2069b791b98f7c6cd629bfe7803a9e7a7f1c066c1f2aea1eefeed2c',
 FORGE:'f81a6dbde73be5e8c3cfe42d61abd9bb6605abcdc3054e6f8e77ad5d6f83f656',
 HIT:'1c5cd1fd7937c3d971dcb5bd02213e94bdb527e69b936d9e1268cc7c4971cddc',
 ICE:'ed325b6b2f11b150da1e0df7b98e154b11fb6be63953c7e12f7d0a3127627de9',
 LASER:'c73b75594afe1081fd02745fa8d958c7069baeda7f8aaf425bc3023dd1d879e1',
 LIGHTNING:'53e1c51baffea824232f441918fc6d364d2d17a2cf34b2c6217558f44574d6ab',
 'MUSIC-BATTLE':'248909871aa914b14729868dabd8a0470507383f4d8f2739105780886b494ec1',
 'MUSIC-MENU':'f7a9e83dca179db11333894ae943e80199bca2b07a26fb6f2930a21277d74d51',
 RECALL:'deec18d845819edec3ab09ef65ebdff874cf8741eb63a181c3f8c93555338cf6',
 REROLL:'0f0d75a3fb87530f3703e1b52733a4651961b3509e66dac97117b2c767004e63',
 SUMMON:'b1ec00e19ef39d801be8a65bce639da27e25eceec4119168a6de7b22a0bbfca4',
 SWORD:'5e67fb2726770b25cc4d63575f8d211d59cadc1418acb0f307cff3e465f95e3e',
 UNEQUIP:'bc0974cd27c4499e47f554eb75d455dacf2afe5d4fb8a4ee375844ab9eee27a4',
 WATER:'d71c2450f3eaa2af9dae9ba7580168643adc27cfc2474de1ee699acb5fdd2a85',
 WINGS:'df4faf86bb2e4146daabe293af80645a376a42ddb7afa254478d19231c565dd9'
};
test('12.6: all 21 producer-approved sound files are identical, including both music pieces',()=>{
 assert.equal(Object.keys(LOCKED).length,21);
 for(const [code,hash] of Object.entries(LOCKED)){
  const file=path.join(root,'audio-preview-v126',code+'.ogg');
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,code);
 }
});
test('12.6: 14 specific sound effects were redesigned; all 35 local cues are available',()=>{
 const revised=['MERGE','START','VICTORY','DEFEAT','FIRE_CAST','SHADOW','POISON','HEAL','SHIELD','TIME','WOLF_BITE','WOLF_HOWL','DEATH','PET_FADE'];
 assert.equal(revised.length,14);
 for(const code of revised){const file=path.join(root,'audio-preview-v126',code+'.ogg');assert.ok(fs.statSync(file).size>1200,code)}
 const source=read('audio-v126.js');
 for(const code of revised)assert.ok(source.includes("'"+code+"'"),code);
 assert.match(source,/5 \* 60 \* 1000/);
 assert.match(source,/musicEnabled:true,sfxEnabled:true,musicVolume:22,sfxVolume:68/);
 assert.match(source,/localStorage/);
 assert.match(source,/setInterval\(/);
});
test('12.7: UI keeps two independent audio sliders and now uses the supplied handwritten signature',()=>{
 const app=read('app.js'),css=read('style.css'),html=read('index.html');
 for(const key of ['musicEnabled','sfxEnabled','musicVolume','sfxVolume'])assert.ok(app.includes(key),key);
 assert.match(app,/SOUND\.start\(\)/);
 assert.match(app,/SOUND\.configure/);
 assert.match(app,/playSfx\('recall'\)/);
 assert.match(html,/signature-from-reference/);
 assert.match(html,/signature-frame-ornament/);
 assert.match(css,/@keyframes hoang-handwriting-reveal/);
 assert.doesNotMatch(html,/class="signature-under"/);
});
