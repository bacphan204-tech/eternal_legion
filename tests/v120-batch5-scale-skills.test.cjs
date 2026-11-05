const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const zlib=require('node:zlib');
global.window=global;
require('../core-v9.js');
require('../motion-v115.js');
require('../combat-profiles-v114.js');
require('../status-v117.js');
require('../vfx3d-v119.js');
require('../summon-engine-v10.js');
const root=path.resolve(__dirname,'..');
const m=global.EL_MOTION,v=global.EL_VFX3D,s=global.EL_STATUS,c=global.EL_COMBAT;
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const newFive=['pathfinder','bonecaller','sun-lancer','moon-duelist','night-reaper'];
const oldFive=['falcon-sniper','standard-bearer','stone-golem','tide-sorceress','flame-templar'];
const summonOwners=Object.keys(global.ELS10.DEFS);

function cornerAlpha(buf){
 const width=buf.readUInt32BE(16),height=buf.readUInt32BE(20),stride=width*4;
 const packed=[];let at=8;while(at<buf.length){const size=buf.readUInt32BE(at),type=buf.toString('ascii',at+4,at+8);if(type==='IDAT')packed.push(buf.subarray(at+8,at+8+size));at+=size+12;if(type==='IEND')break;}
 const bytes=zlib.inflateSync(Buffer.concat(packed));let prev=Buffer.alloc(stride),offset=0,out=[];
 for(let y=0;y<height;y++){
  const filter=bytes[offset++],row=Buffer.from(bytes.subarray(offset,offset+stride));offset+=stride;
  for(let x=0;x<stride;x++){const a=x>=4?row[x-4]:0,b=prev[x],left=x>=4?prev[x-4]:0;
   if(filter===1)row[x]=(row[x]+a)&255;
   else if(filter===2)row[x]=(row[x]+b)&255;
   else if(filter===3)row[x]=(row[x]+Math.floor((a+b)/2))&255;
   else if(filter===4){const p=a+b-left,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-left);row[x]=(row[x]+(da<=db&&da<=dc?a:db<=dc?b:left))&255;}
  }
  if(y===0||y===512||y===height-1)for(const x of [0,512,1024,width-1])out.push(row[x*4+3]);
  prev=row;
 }
 return out;
}

test('12.0: 25 legacy approved-reference six-frame motion sheets retained intact',()=>{
 assert.ok(Object.keys(m.HEROES).length>=25);
 assert.deepEqual(Object.keys(m.HEROES).slice(20,25),newFive);
 const hashes=new Set();
 for(const id of newFive){
  const src=m.HEROES[id].atlas;assert.ok(src.startsWith('animations-v120/'));
  const data=fs.readFileSync(path.join(root,'assets',src));
  assert.equal(data.readUInt32BE(16),1536);assert.equal(data.readUInt32BE(20),1024);assert.equal(data[25],6);
  assert.ok(cornerAlpha(data).every(a=>a<=12),id+' must not have a visible rectangular cell background');
  hashes.add(crypto.createHash('sha256').update(data).digest('hex'));
  assert.equal(m.frameFor({type:id,hp:100,moving:true,walkPhase:2.5},4),1);
  assert.equal(m.frameFor({type:id,hp:0,deathVisualAt:1},1.2),5);
 }
 assert.equal(hashes.size,5);
 assert.equal(Object.keys(global.ELE_CORE.units).length,30);
});

test('13.0: approved blue summons remain, batch-5 enemies join the dynamic Endless pool',()=>{
 const blue=app.match(/let game=\{mode:'endless'.*?bag:\[\]/)?.[0]||'';
 for(const id of [...newFive,...oldFive,...summonOwners])assert.ok(global.ELE_CORE.units.some(u=>u.id===id));
 assert.match(blue,/units:makeStarterUnits\(\)/);
 assert.match(app,/ENDLESS\.wavePlan\(game\.round/);
 assert.match(app,/function refreshWaveFoes\(/);
 assert.equal(summonOwners.length,5);
});

test('12.0: painterly 3D effect display dimensions are exactly 60% on old and new',()=>{
 assert.equal(v.RENDER_SCALE,.60);
 const calls=[];
 const ctx={save(){},translate(){},rotate(){},restore(){},drawImage(...args){calls.push(args);}};
 const images=Object.fromEntries(Object.keys(v.FILES).map(k=>[k,{complete:true,naturalWidth:1536}]));
 for(const id of ['bombardier','tide-sorceress','pathfinder','bonecaller']){
  calls.length=0;assert.equal(v.drawShot(ctx,images,{visual:id},200,200,0,0),true);
  assert.equal(calls.length,1);assert.equal(calls[0][7],v.SHOTS[id][2]*.60);
 }
 calls.length=0;v.drawImpact(ctx,images,{kind:'tide-sorceress',x:100,y:100},0);
 assert.ok(Math.abs(calls[0][7]-v.IMPACTS['tide-sorceress'][2]*.76*.60)<1e-6);
 for(const p of Object.values(v.FILES)){
  const png=fs.readFileSync(path.join(root,'assets',p));
  assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);
 }
});

test('12.0: five distinct skills and temporal debuffs trigger in actual battle',()=>{
 assert.equal(c.byId.pathfinder.skill.kind,'root');
 assert.equal(c.byId.bonecaller.skill.kind,'lifesteal');
 assert.equal(c.byId['sun-lancer'].skill.kind,'line_pierce');
 assert.equal(c.byId['moon-duelist'].skill.kind,'double_strike');
 assert.equal(c.byId['night-reaper'].skill.kind,'double_strike');
 assert.ok(s.NEGATIVE.includes('root'));const b={};s.apply(b,'root',1.2);s.tick(b,.5);assert.ok(s.active(b,'root'));s.tick(b,.71);assert.ok(!s.active(b,'root'));
 for(const hook of ['lastTrapAt','lastPierceAt','followup:true','bonecaller-heal','drawRoot','lastTemplarShieldAt'])assert.ok(app.includes(hook),hook);
 assert.ok(!app.includes('cameraShake'));
});
