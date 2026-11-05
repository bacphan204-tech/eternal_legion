const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sandbox={};vm.runInNewContext(read('lucky-orbs.js'),sandbox);const LUCK=sandbox.EL_LUCK;

test('12.8: reroll escalates only inside each round: 2,3,4,5,7,...',()=>{
 assert.deepEqual(Array.from({length:10},(_,i)=>LUCK.rerollCost(i)),[2,3,4,5,7,9,12,16,21,28]);
 assert.ok(LUCK.rerollCost(100)<10000);
 const game=read('app.js');
 assert.match(game,/const cost=LUCK\.rerollCost\(game\.shopRerolls\)/);
 assert.match(game,/game\.gold-=cost;game\.shopRerolls\+\+/);
 assert.match(game,/game\.shopRerolls=0;newShopStock\(\);writeBossCheckpoint\(\);refreshWaveFoes\(\);resetScene\(\)/);
 assert.match(read('index.html'),/id="rerollCost"/);
});

test('12.8: victory orb drop is 10%; equal 3 types; 80\/20 rarity, deterministic seeded simulation',()=>{
 let state=987654321;const rng=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/0x100000000};
 const total=100000,counts={hero:0,equipment:0,ascension:0},tiers={1:0,2:0};let hit=0;
 for(let i=0;i<total;i++){const drop=LUCK.rollVictoryDrop(rng);if(!drop)continue;hit++;counts[drop.orbType]++;tiers[drop.tier]++}
 assert.ok(hit>9500&&hit<10500,'10% chance each won round');
 for(const amount of Object.values(counts))assert.ok(amount>2900&&amount<3800,'three kinds close to 1/3');
 assert.ok(tiers[1]/hit>.77&&tiers[1]/hit<.83,'tier I close to 80%');
 assert.ok(tiers[2]/hit>.17&&tiers[2]/hit<.23,'tier II close to 20%');
 const game=read('app.js');assert.match(game,/won\?LUCK\.rollVictoryDrop\(\):null/);
});

test('12.8: ascension orbs consume on valid 0→1 or 1→2 board units only',()=>{
 const orb=tier=>({kind:'orb',orbType:'ascension',tier,serial:321});
 const hero=stars=>({uid:1,team:'blue',stars,c:3,r:7});
 assert.equal(LUCK.canAscend(orb(1),hero(0)),true);
 assert.equal(LUCK.canAscend(orb(1),hero(1)),false);
 assert.equal(LUCK.canAscend(orb(2),hero(1)),true);
 assert.equal(LUCK.canAscend(orb(2),hero(0)),false);
 assert.equal(LUCK.canAscend(orb(2),{...hero(1),c:null}),false);
 assert.equal(LUCK.canAscend(orb(2),{...hero(1),team:'red'}),false);
 const game=read('app.js');
 assert.match(game,/hero\.stars=orb\.tier/);
 assert.match(game,/game\.bag=game\.bag\.filter\(x=>x\.serial!==serial\)/);
 assert.match(game,/startOrbDrag\(e,it\.serial\)/);
 assert.match(game,/activateOrb\(d\.serial,target\)/);
 assert.match(game,/LUCK\.isOrb\(x\)/);
});

test('12.8: three custom orb icons, 3D decorative statue and painterly sky are bundled',()=>{
 const html=read('index.html'),game=read('app.js'),css=read('style.css');
 for(const kind of LUCK.KINDS){assert.ok(fs.statSync(path.join(root,'assets','orb_'+kind+'.svg')).size>200);}
 for(const file of ['arena_guardian_statue.png','arena_heavenly_backdrop.png']){const bytes=fs.readFileSync(path.join(root,'assets',file));assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.ok(bytes.length>100000);assert.ok(game.includes(file))}
 assert.match(game,/Purely decorative statue over four central tiles/);
 assert.match(css,/\.orb-tile\.orb-ascension/);
 assert.match(html,/lucky-orbs\.js/);
 assert.match(read('build.mjs'),/lucky-orbs\.js/);
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});

test('12.8: music icon toggles both channels, details live in Settings, Super targets 100 FPS',()=>{
 const game=read('app.js'),html=read('index.html');
 assert.match(game,/\$\('soundBtn'\)\.onclick=\(\)=>/);
 assert.match(game,/SOUND\.configure\(\{musicEnabled:false,sfxEnabled:false\}\)/);
 assert.match(game,/SOUND\.configure\(channels\)/);
 assert.match(game,/function openSettingsMenu\(\)/);
 assert.match(game,/fps:100/);
 assert.match(game,/nextFrameDue\+=1000\/PERFORMANCE_MODES\[performanceTier\]\.fps/);
 assert.match(html,/SUPER 100/);
 assert.doesNotMatch(html,/ECO 30/);
});
