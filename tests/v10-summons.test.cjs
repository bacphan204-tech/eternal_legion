const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const summonVM=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(root,'summon-engine-v10.js'),'utf8'),summonVM);const rules=summonVM.ELS10;
const vmctx=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root,'core-v9.js'),'utf8'),vmctx);
vm.runInContext(fs.readFileSync(path.join(root,'art-manifest-v97.js'),'utf8'),vmctx);
const core=vmctx.window.ELE_CORE;
const art=vmctx.window.EL_ART.heroes;
const ids=['beastkeeper','void-arcanist','swarm-binder','spirit-falconer','mechanist'];
const lookup=Object.fromEntries(core.units.map(x=>[x.id,{hp:x.stats.hp,atk:x.stats.attack,def:x.stats.armor}]));
const owner=(type,stars,c,r,team='blue',uid=1)=>({uid,type,stars,c,r,team,hp:100,maxHp:100});
test('exact five unique summon designs map to five canonical owners',()=>{
 assert.equal(Object.keys(rules.DEFS).length,5);assert.deepEqual(Object.keys(rules.DEFS).sort(),[...ids].sort());
 assert.equal(new Set(Object.values(rules.DEFS).map(x=>x.id)).size,5);
 assert.equal(new Set(Object.values(rules.DEFS).map(x=>x.file)).size,5);
 assert.equal(rules.MODEL_SIZE_RATIO,1/3);
 for(const id of ids){assert.ok(core.units.some(u=>u.id===id));assert.equal(core.units.filter(u=>u.id===id).length,1)}
});
test('one summon at stars 0-4, exactly two at five stars',()=>{
 for(let stars=0;stars<=5;stars++){
  for(const type of ids){const u=owner(type,stars,3,4);const summons=rules.spawn([u],lookup);assert.equal(summons.length,stars===5?2:1,`${type} ${stars}`);assert.ok(summons.every(s=>s.isSummon&&s.ownerUid===u.uid&&s.stars===stars));}
 }
});
test('summon scaling mirrors merged hero star curve, with x1.5 at ★5 relative to ★4',()=>{
 for(let i=0;i<=4;i++)assert.equal(rules.starMultiplier(i),1+.48*i);
 assert.ok(Math.abs(rules.starMultiplier(5)/rules.starMultiplier(4)-1.5)<1e-10);
 for(const id of ids){const u=owner(id,0,2,3);const lv4=rules.stats({...u,stars:4},lookup[id]);const lv5=rules.stats({...u,stars:5},lookup[id]);
 for(const k of ['hp','atk'])assert.ok(Math.abs(lv5[k]/lv4[k]-1.5)<.07,`${id} ${k}`);
 assert.equal(rules.stats({...u,stars:0},lookup[id]).hp,Math.round(lookup[id].hp*rules.DEFS[id].hpRate));}
});
test('8 owners at ★5 spawn at most 16 real units on free allied tiles, not overlapping',()=>{
 const owners=Array.from({length:8},(_,i)=>owner(ids[i%5],5,4+(i%3),i*2,'blue',i+100));
 const summons=rules.spawn(owners,lookup);
 assert.equal(summons.length,16);
 const used=new Set(owners.map(x=>`${x.c},${x.r}`));const idsSeen=new Set();
 for(const s of summons){const xy=`${s.c},${s.r}`;assert.ok(!used.has(xy),xy);used.add(xy);assert.ok(s.c<8&&s.c>=0&&s.r>=0&&s.r<16);assert.ok(!idsSeen.has(s.uid));idsSeen.add(s.uid);assert.equal(s.items.weapon,null);assert.equal(s.items.armor,null);assert.equal(s.items.charm,null);assert.equal(s.hp,s.maxHp);assert.ok(s.atk>0&&s.gap>0);}
 assert.equal(summons.length+owners.length,24);
});
test('red summons spawn on red half, independent per owner and never summon in chains',()=>{
 const o=owner('void-arcanist',5,12,7,'red',552);const summons=rules.spawn([o],lookup);
 assert.equal(summons.length,2);assert.ok(summons.every(x=>x.team==='red'&&x.c>=8));
 assert.equal(rules.spawn(summons,lookup).length,0);
 assert.equal(rules.spawn([{...o,hp:0}],lookup).length,0);
});
test('five sprite textures exist, are distinct, RGBA, and light enough for web',()=>{
 const sums=[];
 for(const d of Object.values(rules.DEFS)){
  const p=path.join(root,'assets',d.file);const b=fs.readFileSync(p);
  assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b[25],6);assert.ok(b.length<200000,d.file);
  assert.ok(b.readUInt32BE(16)>=110 && b.readUInt32BE(16)<=320);
  assert.ok(b.readUInt32BE(20)>=120 && b.readUInt32BE(20)<=320);
  sums.push(crypto.createHash('sha256').update(b).digest('hex'));
 }
 assert.equal(new Set(sums).size,5);
});
test('exactly 30 canonical hero records and 95 items remain; all original hero art bytes unchanged',()=>{
 assert.equal(core.units.length,30);assert.equal(core.items.length,95);assert.equal(core.itemRecipes.length,65);assert.equal(Object.keys(art).length,30);
 const lock=JSON.parse(fs.readFileSync(path.join(root,'tests/v113-locked-previous-art.json'),'utf8'));
 for(const [id,d] of Object.entries(art)){
   const pathNew=path.join(root,'assets',d.file);
   const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
   assert.ok(lock[d.file],`Missing independently saved SHA-256 reference for hero ${id}`);
   assert.equal(sha(pathNew),lock[d.file],id);
 }
});
test('source actually inserts summons into live battle, has small visual renderer and no camera shake',()=>{
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const token of ['SUMMON.spawn(main','drawSummonSprite','if(u.isSummon)','summonURL','summonBtn','summon-engine-v10.js','summon-gallery-v10.js'])assert.ok((app+html).includes(token),token);
 assert.ok(app.includes('stageView.entities=readyUnits()'));assert.ok(app.includes('const size=34')||app.includes('size=34'));
 assert.doesNotMatch(app,/screenShake|cameraShake|shakeCamera/i);
});
