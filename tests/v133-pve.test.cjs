const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

function rules(){const window={};window.window=window;vm.runInNewContext(read('endless-v13.js'),window);vm.runInNewContext(read('pve-v133.js'),window);return {E:window.EL_ENDLESS,P:window.EL_PVE};}

test('V13.5: PvE gains exactly 20%, Endless exactly 25%, with no accidental compounding',()=>{
 const {E,P}=rules(),core={window:{}};vm.runInNewContext(read('core-v9.js'),core);
 const units=core.window.ELE_CORE.units.map(u=>u.id),items=core.window.ELE_CORE.items;
 for(const wave of [1,2,5,10,20,50,78,100,200]){
  const oldEndless=E.baseDifficulty(wave);
  const oldPve=oldEndless*(1.25+.015*(wave-1))*1.35;
  assert.ok(Math.abs(E.difficulty(wave)/oldEndless-1.25)<1e-10,'Endless +25% vs V13.4');
  assert.ok(Math.abs(P.difficulty(wave)/oldPve-1.20)<1e-10,'PvE +20% vs V13.4, not +50%');
 }
 assert.equal(P.developmentWave(1),1);
 assert.ok(P.developmentWave(20)>20);
 for(const wave of [1,3,6,10,16,20]){
  const a=P.wavePlan(wave,882211,units,items),b=P.wavePlan(wave,882211,units,items);
  assert.equal(JSON.stringify(a),JSON.stringify(b),'defeated PvE waves repeat the exact same army');
  assert.equal(a.wave,wave);
  assert.ok(a.enemies.length>=E.enemyCount(wave));
  assert.equal(a.multiplier,P.difficulty(wave));
 }
 assert.equal(P.wavePlan(1,1,units,items).enemies.length,2);
 assert.equal(P.wavePlan(16,1,units,items).enemies.length,6);
});

test('V13.4 PvE: fresh seeds generate different enemy lineups, but every retry is identical',()=>{
 const {E,P}=rules(),core={window:{}};vm.runInNewContext(read('core-v9.js'),core);
 const units=core.window.ELE_CORE.units.map(u=>u.id),items=core.window.ELE_CORE.items;
 const firstWave=new Set(),laterWave=new Set(),starPatterns=new Set();
 for(let seed=1;seed<=50;seed++){
  for(const wave of [1,5,12,16,20]){
   const plan=P.wavePlan(wave,seed,units,items);
   const base=E.wavePlan(P.developmentWave(wave),seed,units,items);
   assert.equal(plan.enemies.length,base.enemies.length);
   assert.equal(plan.enemies.reduce((sum,u)=>sum+u.stars,0),base.enemies.reduce((sum,u)=>sum+u.stars,0),'star budget unchanged');
   assert.ok(plan.enemies.every(u=>u.stars>=0&&u.stars<=5&&units.includes(u.type)));
   assert.equal(new Set(plan.enemies.map(u=>u.type)).size,plan.enemies.length,'each enemy has a distinct archetype');
   assert.equal(JSON.stringify(P.wavePlan(wave,seed,units,items)),JSON.stringify(plan));
   if(wave===1)firstWave.add(plan.enemies.map(u=>u.type).join(','));
   if(wave===20){laterWave.add(plan.enemies.map(u=>u.type).join(','));starPatterns.add(plan.enemies.map(u=>u.stars).join(','));}
  }
 }
 assert.ok(firstWave.size>=20,'new PvE journeys should not repeat the same two enemies');
 assert.ok(laterWave.size>=40,'late wave enemy rosters should vary across journeys');
 assert.ok(starPatterns.size>=12,'AI should create elite and mixed-star formations');
 assert.ok([...starPatterns].some(p=>p.split(',').some(s=>Number(s)>=4)),'some AI parties must have a dominant champion');
});

test('V13.4: random enemy archetypes are compensated within a bounded wave-strength budget',()=>{
 const w={};w.window=w;
 for(const file of ['core-v9.js','endless-v13.js','pve-v133.js'])vm.runInNewContext(read(file),w);
 const pool=w.ELE_CORE.units.map(u=>u.id),items=w.ELE_CORE.items;
 const modifiers=new Set();
 for(let seed=1;seed<=50;seed++){
  const plan=w.EL_PVE.wavePlan(1,seed,pool,items);
  const ratio=plan.multiplier/w.EL_PVE.difficulty(1);
  assert.ok(ratio>=.82-1e-10&&ratio<=1.22+1e-10,`wave modifier ${ratio} outside safe limits`);
  modifiers.add(ratio.toFixed(5));
 }
 assert.ok(modifiers.size>10,'varying champion strength must adjust the squad budget');
});

test('V13.3 PvE: exactly 20 wins grant one medal, 21st settlement cannot duplicate it',()=>{
 const {P,E}=rules();let p=P.createProgress(77);
 for(let wave=1;wave<=20;wave++){
  const outcome=P.resolveWave(p,wave,true);p=outcome.progress;
  assert.equal(outcome.gold,E.rewardGold(wave,true));
  assert.equal(p.trophies,wave);assert.equal(p.wins,wave);
  assert.equal(outcome.ended,wave===20);
  assert.equal(outcome.medalAwarded,wave===20);
  assert.equal(outcome.advanced,wave<20);
 }
 assert.equal(p.medal,true);assert.equal(p.losses,0);
 const duplicate=P.resolveWave(p,20,true);assert.equal(duplicate.gold,0);assert.equal(duplicate.medalAwarded,false);
});

test('V13.3 PvE: ten cumulative losses end run without medal; repeat same level, award gold not cups',()=>{
 const {P,E}=rules();let p=P.createProgress(42);
 for(let w=1;w<=9;w++)p=P.resolveWave(p,w,true).progress;
 assert.equal(p.trophies,9);
 for(let i=1;i<=10;i++){
  const r=P.resolveWave(p,10,false);p=r.progress;
  assert.equal(r.nextWave,10);assert.equal(r.gold,E.rewardGold(10,false));
  assert.equal(r.medalAwarded,false);assert.equal(p.trophies,9);assert.equal(p.losses,i);
  assert.equal(r.ended,i===10);
 }
 assert.equal(P.score(p).medal,false);assert.equal(p.highestReached,10);
});

 function boot(existingStorage,randomValue=.01){
 const elements=new Map(),storage=existingStorage||new Map();
 const canvasContext=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(){const e={style:{},dataset:{},width:1280,height:720,disabled:false,selectedOptions:[{text:'Endless'}]};e.getContext=()=>canvasContext;e.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720,right:1280,bottom:720});e.classList={add(){},remove(){},contains(){return true},toggle(){}};e.setAttribute=()=>{};e.querySelectorAll=()=>[];e.addEventListener=()=>{};e.appendChild=()=>{};Object.defineProperty(e,'firstElementChild',{get:()=>element()});return e;}
 const document={hidden:false,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector:()=>element(),querySelectorAll:()=>[],createElement:element,addEventListener(){}};
 class ImageStub{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.width=1024;this.height=1024}set src(v){this._src=v;this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024;if(this.onload)this.onload()}get src(){return this._src}}
 const random=Object.create(Math);random.random=()=>randomValue;
 const sandbox={document,Image:ImageStub,Math:random,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},performance:{now:()=>1000},requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,Date,Array,Object,Set,Map,JSON,Number,String,Boolean,addEventListener(){}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;vm.createContext(sandbox);
 const scripts=[...read('index.html').matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(x=>x[1]);
 for(const file of scripts){let code=read(file);if(file==='app.js')code=code.replace(/\n\}\)\(\);\s*$/,String.raw`\nwindow.__pveTest={game:()=>game,finish,startBattle,refreshWaveFoes,foes:()=>PREVIEW_FOES.map(u=>({type:u.type,c:u.c,r:u.r,stars:u.stars,hp:u.hp})),shopOffers:()=>shopOffer,buyOffer,saveProfile,freshModeRun,makeStarterUnits,setName:v=>playerName=v};\n})();`.replaceAll('\\n','\n'));vm.runInContext(code,sandbox,{filename:file,timeout:5000})}
 assert.ok(sandbox.__pveTest);return {...sandbox.__pveTest,elements,storage};
}
function setMode(api,mode){api.elements.get('modeSel').onchange({target:{value:mode}});}

test('V13.4 starters: two random role-balanced heroes; restart changes the pair; saved pairs persist',()=>{
 const first=boot(null,.01),second=boot(null,.91);
 const duo=api=>api.game().units.map(u=>u.type);
 assert.equal(first.game().units.length,2);assert.equal(second.game().units.length,2);
 assert.notEqual(duo(first).join(','),duo(second).join(','),'initial random rolls differ');
 const core={window:{}};vm.runInNewContext(read('core-v9.js'),core);
 const all=Object.fromEntries(core.window.ELE_CORE.units.map(u=>[u.id,u]));
 for(const api of [first,second]){
  const list=api.game().units;
  assert.equal(new Set(list.map(u=>u.type)).size,2);
  assert.ok(list.every(u=>all[u.type]&&u.stars===0));
  assert.equal(JSON.stringify(list.map(u=>[u.c,u.r])),JSON.stringify([[3,5],[4,9]]));
 }
 const before=duo(first),restart=first.freshModeRun('endless',before);
 assert.notEqual(restart.units.map(u=>u.type).join(','),before.join(','),'retry always changes the starting pair');
 assert.equal(restart.units.length,2);assert.equal(restart.deploySlots,2);
 first.setName('Hoang');first.saveProfile();
 const loaded=boot(first.storage,.8);
 assert.equal(duo(loaded).join(','),before.join(','),'loading a save must not re-roll the existing starting heroes');
 setMode(first,'pve');assert.equal(first.game().units.length,2);
});

test('V13.3 PvE integration: mode switch keeps Endless economy, lineup and wave unchanged',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');
 g.gold=12345;g.round=7;g.goldSpent=3000;g.shopLevel=2;
 const endlessUnits=g.units.map(u=>u.uid);
 const endlessShop=JSON.stringify(api.shopOffers());
 setMode(api,'pve');
 assert.equal(g.mode,'pve');assert.equal(g.round,1);assert.equal(g.gold,100);
 assert.equal(g.units.length,2);assert.equal(g.deploySlots,2);assert.equal(g.shopLevel,1);
 assert.equal(api.foes().length,2);
 assert.match(api.elements.get('endlessHud').textContent,/CÚP 0\/20/);
 g.gold=444;api.finish('blue');assert.equal(g.pve.trophies,1);
 setMode(api,'endless');
 assert.equal(g.round,7);assert.equal(g.gold,12345);assert.equal(g.goldSpent,3000);
 assert.equal(JSON.stringify(g.units.map(u=>u.uid)),JSON.stringify(endlessUnits));
 assert.equal(JSON.stringify(api.shopOffers()),endlessShop,'switching mode must not grant free Shop rerolls');
 setMode(api,'pve');assert.equal(g.pve.trophies,1);assert.ok(g.gold>444);
});

test('V13.3 PvE integration: losing gets gold and repeats same AI; winning adds a cup',()=>{
 const api=boot(),g=api.game();setMode(api,'pve');
 const initial=JSON.stringify(api.foes()),gold=g.gold;
 api.finish('red');assert.equal(g.pve.losses,1);assert.equal(g.pve.trophies,0);assert.ok(g.gold>gold);
 assert.equal(g.round,1);assert.equal(g.bag.length,0);
 api.startBattle();assert.equal(g.round,1);assert.equal(JSON.stringify(api.foes()),initial);
 api.finish('blue');assert.equal(g.pve.trophies,1);assert.equal(g.pve.losses,1);
 api.startBattle();assert.equal(g.round,2);
});

test('V13.3 PvE integration: 20 trophies convert into one medal, rank saved, no double reward',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');setMode(api,'pve');
 for(let win=1;win<=20;win++){
  api.finish('blue');assert.equal(g.pve.trophies,win);
  if(win<20)api.startBattle();
 }
 assert.equal(g.pve.ended,true);assert.equal(g.phase,'ended');
 assert.equal(g.pve.medal,true);assert.equal(g.pveMedals,1);
 assert.equal(api.elements.get('battleBtn').disabled,true);
 const wallet=g.gold;api.finish('blue');assert.equal(g.pveMedals,1);assert.equal(g.gold,wallet);
 const ranks=JSON.parse(api.storage.get('eternal_legion_pve_local_v133'));
 assert.equal(ranks[0].name,'Hoang');assert.equal(ranks[0].medals,1);assert.equal(ranks[0].bestTrophies,20);
 setMode(api,'endless');assert.equal(g.mode,'endless');assert.equal(g.pveMedals,1);
 const resumed=boot(api.storage);assert.equal(resumed.game().pveMedals,1);
 setMode(resumed,'pve');assert.equal(resumed.game().pve.ended,true);
});

test('V13.3 PvE integration: ten losses terminate without medal, even after some wins',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');setMode(api,'pve');
 for(let win=0;win<3;win++){api.finish('blue');api.startBattle();}
 for(let i=1;i<=10;i++){api.finish('red');if(i<10)api.startBattle();}
 assert.equal(g.pve.ended,true);assert.equal(g.pve.losses,10);assert.equal(g.pve.trophies,3);
 assert.equal(g.pveMedals,0);assert.equal(g.phase,'ended');
 const ranks=JSON.parse(api.storage.get('eternal_legion_pve_local_v133'));
 assert.equal(ranks[0].medals,0);assert.equal(ranks[0].bestTrophies,3);
});

test('V13.3 PvE integration: reload saves PvE run, trophies and independent Endless data',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');g.gold=312;g.deploySlots=3;
 setMode(api,'pve');api.finish('blue');
 const savedGold=g.gold;api.saveProfile();
 const restored=boot(api.storage),loaded=restored.game();
 assert.equal(loaded.mode,'pve');assert.equal(loaded.pve.trophies,1);
 assert.equal(loaded.round,2);assert.equal(loaded.gold,savedGold);
 setMode(restored,'endless');assert.equal(loaded.gold,312);assert.equal(loaded.deploySlots,3);
});

test('V13.3 PvE: web script and deploy build include its rule engine',()=>{
 assert.match(read('index.html'),/<option value="pve">/);
 assert.match(read('index.html'),/src="pve-v133\.js"/);
 assert.match(read('build.mjs'),/'pve-v133\.js'/);
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});
