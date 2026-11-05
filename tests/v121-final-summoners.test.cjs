const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const zlib=require('node:zlib');

global.window=global;
require('../core-v9.js');
require('../motion-v115.js');
require('../vfx3d-v119.js');
require('../summon-engine-v10.js');
const root=path.resolve(__dirname,'..');
const motion=global.EL_MOTION,vfx=global.EL_VFX3D,summon=global.ELS10;
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const owners=['beastkeeper','void-arcanist','swarm-binder','spirit-falconer','mechanist'];
const pets=['summon-wolf','summon-void-eye','summon-beetle','summon-spirit-hawk','summon-gear-drone'];
const prior=['pathfinder','bonecaller','sun-lancer','moon-duelist','night-reaper'];

// Verify decoded 3x2 sheet backgrounds, not just opaque PNG header or file extension.
function alphaSamples(file,points,measureCoverage=false){
 const bytes=fs.readFileSync(file),w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20),stride=w*4;
 assert.equal(bytes[25],6,'true RGBA image required');
 const chunks=[];let at=8;
 while(at<bytes.length){const n=bytes.readUInt32BE(at),type=bytes.toString('ascii',at+4,at+8);
  if(type==='IDAT')chunks.push(bytes.subarray(at+8,at+8+n));at+=n+12;if(type==='IEND')break;}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),samples=[];let prev=Buffer.alloc(stride),off=0,visible=0;
 const rows=new Map();for(const point of points){assert.ok(point[0]<w&&point[1]<h);const a=rows.get(point[1])||[];a.push(point[0]);rows.set(point[1],a)}
 for(let y=0;y<h;y++){
  const filter=raw[off++],row=Buffer.from(raw.subarray(off,off+stride));off+=stride;
  for(let i=0;i<stride;i++){const a=i>=4?row[i-4]:0,b=prev[i],c=i>=4?prev[i-4]:0;
   if(filter===1)row[i]=(row[i]+a)&255;
   else if(filter===2)row[i]=(row[i]+b)&255;
   else if(filter===3)row[i]=(row[i]+Math.floor((a+b)/2))&255;
   else if(filter===4){const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);
    row[i]=(row[i]+(da<=db&&da<=dc?a:db<=dc?b:c))&255;}
  }
  for(const x of rows.get(y)||[])samples.push(row[x*4+3]);
  if(measureCoverage)for(let i=3;i<stride;i+=4)if(row[i]>12)visible++;
  prev=row;
 }
 return {w,h,samples,visibleFraction:measureCoverage?visible/(w*h):undefined};
}

test('12.1.1: Blood Seal Priestess has no translucent rectangular backdrop in any of six animation cells',()=>{
 const spec=motion.HEROES.bonecaller;
 assert.equal(spec.atlas,'animations-v120/bonecaller.png');
 const atlas=path.join(root,'assets',spec.atlas);
 const positions=[[2,2],[260,8],[502,8],[514,2],[770,8],[1014,8],[1026,2],[1280,8],[1534,8],
  [2,514],[260,520],[502,520],[514,514],[770,520],[1014,520],[1026,514],[1280,520],[1534,520],
  [16,496],[500,496],[528,496],[1016,496],[1040,496],[1520,496],[16,1007],[500,1007],[528,1007],[1016,1007],[1040,1007],[1520,1007]];
 const {w,h,samples,visibleFraction}=alphaSamples(atlas,positions,true);
 assert.equal(w,1536);assert.equal(h,1024);
 assert.ok(samples.every(alpha=>alpha<=12),`Faint white background detected: ${samples}`);
 assert.ok(visibleFraction<.4,`Translucent full-cell veil still present: ${(visibleFraction*100).toFixed(1)}% covered`);
 assert.ok(visibleFraction>.2,'Priestess poses must remain visible after removing backgrounds');
});

test('12.1: full 30 canonical heroes animated; final five preserve approved references',()=>{
 assert.equal(Object.keys(motion.HEROES).length,30);
 assert.deepEqual(Object.keys(motion.HEROES).slice(25),owners);
 const hashes=new Set();
 for(const id of owners){
  const spec=motion.HEROES[id];assert.equal(spec.atlas,`animations-v121/${id}.png`);
  const file=path.join(root,'assets',spec.atlas);const {w,h,samples}=alphaSamples(file,[[2,2],[514,2],[1026,2],[2,514],[514,514],[1026,514],[1533,1021]]);
  assert.equal(w,1536);assert.equal(h,1024);
  assert.ok(samples.every(a=>a<=12),`${id} must be truly transparent around all six cells: ${samples}`);
  hashes.add(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
  assert.equal(motion.frameFor({type:id,hp:80,moving:true,walkPhase:3,hitFlash:0},2),1);
  assert.equal(motion.frameFor({type:id,hp:80,action:{kind:'attack',at:1,duration:.66}},1.35),3);
  assert.equal(motion.frameFor({type:id,hp:0,deathVisualAt:2},2.2),5);
 }
 assert.equal(hashes.size,5);
});

test('12.1: five pet atlases have exactly four unique 2x2 poses and clean alpha',()=>{
 assert.deepEqual(Object.keys(motion.MINIONS),pets);
 const hashes=new Set();
 for(const id of pets){const spec=motion.MINIONS[id];assert.ok(spec.atlas.startsWith('summon-motion-v121/'));
  const file=path.join(root,'assets',spec.atlas),bytes=fs.readFileSync(file);
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
  assert.equal(w,h,'two-by-two square atlas');assert.equal(w%2,0);
  const {samples}=alphaSamples(file,[[2,2],[w/2+2,2],[2,h/2+2],[w/2+2,h/2+2],[w-2,h-2]]);
  assert.ok(samples.every(a=>a<=10),`${id} no rectangles: ${samples}`);
  hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
  assert.equal(motion.minionFrameFor({type:id,hp:30,walkPhase:0,hitFlash:0},2),0);
  assert.equal(motion.minionFrameFor({type:id,hp:30,action:{at:1,duration:.43},hitFlash:0},1.2),2);
  assert.equal(motion.minionFrameFor({type:id,hp:0,deathVisualAt:1},1.5),3);
 }
 assert.equal(hashes.size,5);assert.equal(motion.MINION_DEATH_MS,1050);
});

test('12.1: canonical one-for-one owner summons survive untouched and work on both sides',()=>{
 assert.deepEqual(Object.keys(summon.DEFS),owners);
 assert.deepEqual(owners.map(id=>summon.DEFS[id].id),pets);
 const lookup=Object.fromEntries(global.ELE_CORE.units.map(e=>[e.id,{hp:e.stats.hp,atk:e.stats.attack,def:e.stats.armor}]));
 const deployed=owners.map((type,i)=>({uid:i+1,type,stars:0,team:'blue',hp:100,c:3+i%2,r:2+i*2}));
 const created=summon.spawn(deployed,lookup,0);
 assert.equal(created.length,5);
 assert.deepEqual(created.map(u=>u.type),pets);
 assert.ok(created.every(u=>u.isSummon&&u.team==='blue'&&u.ownerUid>0));
 assert.equal(new Set(created.map(u=>`${u.c},${u.r}`)).size,5);
 assert.equal(summon.spawn(deployed.map(u=>({...u,stars:5})),lookup).length,10);
 const onRed=summon.spawn(deployed.map(u=>({...u,team:'red',c:12})),lookup);
 assert.ok(onRed.every(u=>u.team==='red'&&u.c>=8));
});

test('13.4: all five summoners remain available; the two blue starters are random',()=>{
 const blue=app.match(/let game=\{mode:'endless'.*?bag:\[\]/)?.[0]||'';
 for(const id of owners)assert.ok(global.ELE_CORE.units.some(u=>u.id===id));
 assert.match(blue,/units:makeStarterUnits\(\)/);
 assert.match(app,/function makeStarterUnits\(/);
 for(const id of prior)assert.ok(global.ELE_CORE.units.some(u=>u.id===id));
 assert.match(app,/ENDLESS\.wavePlan\(game\.round/);
 assert.match(app,/function previewSummons/);assert.match(app,/\.\.\.previewSummons\(\)/);
 assert.match(app,/SUMMON\.spawn\(main,base,0\)/);
 assert.match(html,/4 CHẾ ĐỘ · TÊN CỐ ĐỊNH/);
});

test('12.1: each owner and minion hit effect is a volumetric sprite at 60% scale',()=>{
 assert.equal(vfx.RENDER_SCALE,.60);
 for(const id of [...owners,...pets]){assert.ok(vfx.SHOTS[id],`${id} projectile`);assert.ok(vfx.IMPACTS[id],`${id} impact`);}
 const calls=[];const ctx={save(){},translate(){},rotate(){},restore(){},drawImage(...args){calls.push(args)}};
 const images=Object.fromEntries(Object.keys(vfx.FILES).map(id=>[id,{complete:true,naturalWidth:1536}]));
 for(const id of [...owners,...pets]){calls.length=0;assert.ok(vfx.drawShot(ctx,images,{visual:id},100,110,0,.5),id);
  assert.equal(calls[0][7],vfx.SHOTS[id][2]*.60);}
 for(const file of ['owners.png','summons.png','impacts.png']){
  const bytes=fs.readFileSync(path.join(root,'assets/vfx3d-v121',file));
  assert.equal(bytes.readUInt32BE(16),1536);assert.equal(bytes.readUInt32BE(20),1024);
  const {samples}=alphaSamples(path.join(root,'assets/vfx3d-v121',file),[[1,1],[513,1],[1025,1],[1,513],[513,513],[1025,513]]);
  assert.ok(samples.every(a=>a<=5),file);
 }
});

test('12.1: real movement/action/hit/death routing for both heroes and small pets',()=>{
 for(const text of ['function getMinionAtlas','function drawSummonSprite','MOTION.minionFrameFor','MOTION.MINIONS[u.type]',
  'MOTION.MINION_DEATH_MS','stageView.pendingMelee.push','startActionV115(u,\'attack\',target)',
  'updateProjectilesV114(dt)','VFX3D.IMPACTS[fx.kind]','if(dead)return;'])assert.ok(app.includes(text),text);
 assert.ok(app.includes('age:demo?(u.isSummon?-.15:-.21):0'));
 assert.ok(app.includes('delay:u.isSummon ? .14 : .23'));
 assert.ok(!app.includes('cameraShake'));
});
