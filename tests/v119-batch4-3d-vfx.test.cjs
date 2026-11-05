const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
global.window=global;
require('../motion-v115.js');
require('../combat-profiles-v114.js');
require('../vfx3d-v119.js');
const m=global.EL_MOTION,c=global.EL_COMBAT,vfx=global.EL_VFX3D;
const root=path.resolve(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const batch4=['falcon-sniper','standard-bearer','stone-golem','tide-sorceress','flame-templar'];
const prior=['crossbow-sentinel','bombardier','storm-caller','chrono-sage','shadowblade'];
const summonOwners=['void-arcanist','beastkeeper','mechanist','swarm-binder','spirit-falconer'];

test('11.9: first twenty unique six-pose atlases retained, including detailed batch-4 heroes',()=>{
 assert.ok(Object.keys(m.HEROES).length>=20);
 assert.deepEqual(Object.keys(m.HEROES).slice(15,20),batch4);
 const bytes=new Set();
 for(const id of batch4){const spec=m.HEROES[id];assert.ok(spec.atlas.startsWith('animations-v119/'));
  const file=fs.readFileSync(path.join(root,'assets',spec.atlas));
  assert.equal(file.subarray(1,4).toString(),'PNG');assert.equal(file.readUInt32BE(16),1536);
  assert.equal(file.readUInt32BE(20),1024);assert.equal(file[25],6);
  bytes.add(crypto.createHash('sha256').update(file).digest('hex'));
  assert.equal(m.frameFor({type:id,hp:100,moving:true,walkPhase:2.5},2),1);
  assert.equal(m.frameFor({type:id,hp:0,deathVisualAt:5},5.5),5);
 }
 assert.equal(bytes.size,5,'five distinct painted character sheets');
});

test('11.9: batch-4 heroes are preserved even as final V12.1 review swaps teams',()=>{
 const def=app.match(/let game=\{mode:'endless'.*?bag:\[\]/)?.[0]||'';
 const red=app.match(/function readyUnits\(\).*?enemyCells/)?.[0]||'';
 const preview=app.match(/const PREVIEW_FOES=\[.*?\]\.map/)?.[0]||'';
 for(const id of batch4){assert.ok(!def.includes(`makeUnit('${id}'`),id+' not on blue');assert.ok(!red.includes(`'${id}'`),id+' not on red');assert.ok(!preview.includes(`'${id}'`));assert.ok(m.HEROES[id]);}
 for(const id of prior){assert.ok(!def.includes(`makeUnit('${id}'`),id+' not on blue');assert.ok(!red.includes(`'${id}'`),id+' not on red');}
 for(const id of summonOwners){assert.ok(m.HEROES[id]);assert.ok(!red.includes(`'${id}'`));}
 assert.match(def,/units:makeStarterUnits\(\)/);
});

test('11.9: textured high-depth 3D-like VFX atlases replace flat V11.8 shots & impacts',()=>{
 for(const file of Object.values(vfx.FILES)){const raw=fs.readFileSync(path.join(root,'assets',file));
  assert.equal(raw.subarray(1,4).toString(),'PNG');assert.equal(raw.readUInt32BE(16),1536);
  assert.equal(raw.readUInt32BE(20),1024);assert.equal(raw[25],6);
 }
 for(const id of [...prior.filter(x=>x!=='shadowblade'),'time-aura'])assert.ok(vfx.SHOTS[id],id+' textured projectile');
 for(const id of [...prior,...batch4,'time-aura','armor-break'])assert.ok(vfx.IMPACTS[id],id+' dimensional collision');
 assert.ok(vfx.SHOTS.bombardier[2]>=70,'cannon shell readable');
 assert.ok(vfx.SHOTS['time-aura'][2]>=50,'hourglass visible');
 assert.match(html,/vfx3d-v119\.js/);
 assert.match(app,/VFX3D\.drawShot/);assert.match(app,/VFX3D\.drawImpact/);
 assert.match(app,/VFX3D\.drawChain/);assert.match(app,/VFX3D\.drawBlink/);
});

test('11.9: all five new skills, including tide slow and flame cleave, have live hooks',()=>{
 assert.equal(c.byId['falcon-sniper'].skill.kind,'execute');
 assert.equal(c.byId['standard-bearer'].skill.attackSpeedPct,12);
 assert.equal(c.byId['stone-golem'].skill.kind,'none');
 assert.equal(c.byId['tide-sorceress'].skill.slowPct,15);
 assert.equal(c.byId['flame-templar'].skill.kind,'cleave_shield');
 assert.ok(app.includes("skill.kind==='splash'&&skill.slowPct"));
 assert.ok(app.includes("skill.kind==='cleave_shield'"));
 assert.ok(app.includes('lastTemplarShieldAt'));
 assert.ok(!app.includes('cameraShake'));
});
