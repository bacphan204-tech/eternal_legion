const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function loadRules(){const w={};w.window=w;for(const file of ['core-v9.js','endless-v13.js','pve-v133.js','boss-v136.js'])vm.runInNewContext(read(file),w);return w;}

test('V13.6: Boss is infinite, grows 10% over current PvE, spawns a giant every 10th wave',()=>{
 const w=loadRules(),{EL_BOSS:B,EL_PVE:P,ELE_CORE:CORE}=w,types=CORE.units.map(u=>u.id);
 for(const wave of [1,2,9,10,11,19,20,29,30,99,100,200,300]){
  assert.ok(Math.abs(B.difficulty(wave)/P.difficulty(wave)-1.10)<1e-10);
  const plan=B.wavePlan(wave,4451,types,CORE.items),again=B.wavePlan(wave,4451,types,CORE.items);
  assert.equal(JSON.stringify(plan),JSON.stringify(again),'same seed and wave => same enemies');
  assert.equal(plan.enemies.filter(e=>e.isBoss).length,wave%10===0?1:0);
  assert.equal(plan.boss,wave%10===0);
  const pve=P.wavePlan(wave,4451,types,CORE.items);
  assert.ok(Math.abs(plan.multiplier/pve.multiplier-1.10)<1e-10);
  if(wave%10!==0){assert.equal(plan.enemies.length,pve.enemies.length);continue;}
  const giant=plan.enemies.find(e=>e.isBoss);
  assert.equal(giant.stars,0,'stats are boosted, no arbitrary stars');
  assert.ok(['stun','poison','burn','shockwave'].includes(giant.bossSkill));
  assert.ok(giant.bossPower>=1);
  const byId=new Map(CORE.units.map(u=>[u.id,u]));
  const pveBudget=pve.enemies.reduce((s,e)=>s+B.threat(e,byId),0);
  const actual=plan.enemies.reduce((s,e)=>s+B.threat(e,byId)*(e.bossPower||1),0);
  assert.ok(actual/pveBudget>=.94&&actual/pveBudget<=1.10,`wave ${wave}: weighted roster ratio ${actual/pveBudget}`);
 }
});

test('V13.6: the 30 approved heroes appear once each in a shuffled boss cycle',()=>{
 const w=loadRules(),{EL_BOSS:B,ELE_CORE:CORE}=w,ids=CORE.units.map(u=>u.id);
 assert.equal(ids.length,30);
 for(const seed of [1,2037,987654321]){
  const selected=Array.from({length:30},(_,i)=>B.bossType(i+1,seed,ids));
  assert.equal(new Set(selected).size,30);
  assert.equal(new Set(selected).size,ids.length);
  assert.notEqual(JSON.stringify(selected),JSON.stringify(ids),'order is shuffled');
  assert.ok(ids.includes(B.bossType(31,seed,ids)));
 }
});

test('V13.6: chapter checkpoint and permanent boss medal progression',()=>{
 const B=loadRules().EL_BOSS;
 assert.equal(B.checkpointStart(1),1);assert.equal(B.checkpointStart(10),1);
 assert.equal(B.checkpointStart(11),11);assert.equal(B.checkpointStart(28),21);assert.equal(B.checkpointStart(30),21);assert.equal(B.checkpointStart(31),31);
 let progress=B.createProgress(55);
 for(let wave=1;wave<=30;wave++){
  const outcome=B.resolveWave(progress,wave,true);progress=outcome.progress;
  assert.equal(outcome.bossDefeated,wave%10===0);
  assert.equal(outcome.ended,false);assert.equal(outcome.nextWave,wave+1);
  assert.equal(progress.bossesDefeated,Math.floor(wave/10));
  assert.equal(progress.checkpointWave,B.checkpointStart(wave+1));
 }
 const lost=B.resolveWave(progress,38,false);
 assert.equal(lost.nextWave,38);assert.equal(lost.gold,loadRules().EL_ENDLESS.rewardGold(38,false));
 assert.equal(lost.progress.bossesDefeated,3);assert.equal(lost.progress.losses,1);
 assert.equal(lost.progress.chapterLosses,1);assert.equal(lost.restarted,false);
 assert.equal(lost.progress.highestReached,38);
 assert.equal(B.restoreProgress(lost.progress).ended,false);
});

test('Economy V14.1: Boss chapters retry regular waves and reset on the sixth defeat or a boss loss',()=>{
 const w=loadRules(),B=w.EL_BOSS,E=w.EL_ENDLESS;let p=B.createProgress(81);
 for(let i=1;i<=5;i++){
  const loss=B.resolveWave(p,24,false);p=loss.progress;
  assert.equal(loss.nextWave,24);assert.equal(loss.restarted,false);
  assert.equal(loss.gold,E.rewardGold(24,false));assert.equal(p.chapterLosses,i);
 }
 const sixth=B.resolveWave(p,24,false);p=sixth.progress;
 assert.equal(sixth.nextWave,21);assert.equal(sixth.restarted,true);assert.equal(sixth.gold,0);assert.equal(p.chapterLosses,0);
 const bossLoss=B.resolveWave(p,30,false);
 assert.equal(bossLoss.nextWave,21);assert.equal(bossLoss.restarted,true);assert.equal(bossLoss.gold,0);
 const bossWin=B.resolveWave(p,30,true);
 assert.equal(bossWin.nextWave,31);assert.equal(bossWin.progress.chapterLosses,0);
});

function boot(store=new Map()){
 const nodes=new Map(),ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function el(){const e={style:{},dataset:{},width:1280,height:720,disabled:false,selectedOptions:[{text:'Endless'}]};e.getContext=()=>ctx;e.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720,right:1280,bottom:720});e.classList={add(){},remove(){},contains(){return true},toggle(){}};e.setAttribute=()=>{};e.querySelectorAll=()=>[];e.addEventListener=()=>{};e.appendChild=()=>{};Object.defineProperty(e,'firstElementChild',{get:()=>el()});return e;}
 const document={hidden:false,getElementById(id){if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},querySelector:()=>el(),querySelectorAll:()=>[],createElement:el,addEventListener(){}};
 class ImageStub{constructor(){this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024;this.width=1024;this.height=1024}set src(v){this._src=v;if(this.onload)this.onload()}get src(){return this._src}}
 const sandbox={document,Image:ImageStub,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},performance:{now:()=>1000},requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,Date,Array,Object,Set,Map,JSON,Number,String,Boolean,addEventListener(){}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;vm.createContext(sandbox);
 const scripts=[...read('index.html').matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(x=>x[1]);
 for(const file of scripts){let code=read(file);if(file==='app.js')code=code.replace(/\n\}\)\(\);\s*$/,String.raw`\nwindow.__bossTest={game:()=>game,finish,startBattle,refreshWaveFoes,foes:()=>PREVIEW_FOES.map(u=>({type:u.type,isBoss:u.isBoss,atk:u.atk,hp:u.hp})),shopOffers:()=>shopOffer,saveProfile,writeBossCheckpoint,rank:readBossRanks,setName:v=>playerName=v};\n})();`.replaceAll('\\n','\n'));vm.runInContext(code,sandbox,{filename:file,timeout:5000})}
 assert.ok(sandbox.__bossTest);return {...sandbox.__bossTest,nodes,store,changeMode:mode=>nodes.get('modeSel').onchange({target:{value:mode}})};
}

test('V13.6: Boss run has its own economy; medals and teams survive switching to PvE/Endless',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');g.gold=444;g.round=5;
 api.changeMode('boss');assert.equal(g.mode,'boss');assert.equal(g.gold,100);assert.equal(g.round,1);
 assert.equal(g.units.length,2);assert.equal(g.deploySlots,2);
 assert.equal(g.bossCheckpoint.round,1);
 for(let i=1;i<=10;i++){api.finish('blue');if(i<10)api.startBattle();}
 assert.equal(g.boss.bossesDefeated,1);assert.equal(g.bossMedals,1);
 assert.equal(api.rank()[0].medals,1);
 api.startBattle();assert.equal(g.round,11);assert.equal(g.bossCheckpoint.round,11);
 const bossGold=g.gold;
 api.changeMode('pve');assert.equal(g.mode,'pve');assert.equal(g.round,1);
 api.changeMode('endless');assert.equal(g.gold,444);assert.equal(g.round,5);
 api.changeMode('boss');assert.equal(g.round,11);assert.equal(g.gold,bossGold);
});

test('V14.1: ordinary Boss loss keeps wave 28; boss loss at 30 restores checkpoint 21',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');api.changeMode('boss');
 for(let wave=1;wave<=27;wave++){
  api.finish('blue');api.startBattle();
  if(g.round===21){g.gold=2711;g.goldSpent=1300;g.shopLevel=2;g.units[0].stars=3;g.bag.push({id:'bronze-sword'});api.writeBossCheckpoint();}
 }
 assert.equal(g.round,28);
 const checkpoint=JSON.parse(JSON.stringify(g.bossCheckpoint));
 g.gold=90001;g.goldSpent=50000;g.units[0].stars=5;g.bag=[];
 api.finish('red');
 assert.equal(g.round,28);assert.ok(g.gold>90001);assert.equal(g.units[0].stars,5);
 assert.equal(g.bag.length,0);assert.equal(g.boss.chapterLosses,1);
 api.startBattle();g.round=30;api.finish('red');
 assert.equal(g.round,21);assert.equal(g.gold,2711);assert.equal(g.goldSpent,1300);
 assert.equal(g.units[0].stars,3);assert.equal(JSON.stringify(g.bag),JSON.stringify(checkpoint.bag));
 assert.equal(JSON.stringify(api.shopOffers()),JSON.stringify(checkpoint.shopOffers));
 assert.equal(g.boss.bossesDefeated,2);assert.equal(g.bossMedals,2);
 api.startBattle();assert.equal(g.phase,'prepare');assert.equal(g.round,21);
 assert.equal(api.foes().some(u=>u.isBoss),false);
});

test('V13.6: Boss checkpoints, medals, and history persist on reload',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');api.changeMode('boss');
 for(let wave=1;wave<=10;wave++){api.finish('blue');if(wave<10)api.startBattle();}
 api.startBattle();api.saveProfile();
 const reloaded=boot(api.store),h=reloaded.game();assert.equal(h.mode,'boss');
 assert.equal(h.round,11);assert.equal(h.bossCheckpoint.round,11);
 assert.equal(h.bossMedals,1);assert.equal(h.boss.bossesDefeated,1);
 assert.equal(reloaded.rank()[0].medals,1);
});

test('V13.6: Boss source, selectable mode, assets and deployment manifest are installed',()=>{
 assert.match(read('index.html'),/<option value="boss">/);
 assert.match(read('index.html'),/src="boss-v136\.js"/);
 assert.match(read('build.mjs'),/'boss-v136\.js'/);
 assert.match(read('app.js'),/u\.isBoss\?3:1/);
 assert.match(read('app.js'),/function pulseBossAbilities\(/);
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});
