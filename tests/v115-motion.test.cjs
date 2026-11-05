const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
global.window=global;
require('../motion-v115.js');
const m=global.EL_MOTION;
const root=path.resolve(__dirname,'..');

test('11.5 locked first five retain unique action atlases, alongside V11.7 batch two',()=>{
 const expected=['shieldwarden','swordsman','longbow-ranger','ember-adept','dawn-cleric'];
 assert.deepEqual(Object.keys(m.HEROES).slice(0,5),expected);
 for(const id of expected){
  const file=path.join(root,'assets',m.HEROES[id].atlas);
  const png=fs.readFileSync(file);
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),1536,`${id}: 3 columns * 512px`);
  assert.equal(png.readUInt32BE(20),1024,`${id}: 2 rows * 512px`);
  assert.equal(png[25],6,`${id}: transparent RGBA color type`);
 }
 assert.equal(new Set(expected.map(id=>fs.readFileSync(path.join(root,'assets',m.HEROES[id].atlas)).subarray(200,300).toString('hex'))).size,5);
});

test('11.5: action has physical windup / strike / follow-through with distinct full-body poses',()=>{
 const unit={type:'longbow-ranger',hp:100,moving:false,action:{kind:'attack',at:10,duration:.6}};
 assert.equal(m.frameFor(unit,10.05),2);
 assert.equal(m.frameFor(unit,10.27),3);
 assert.equal(m.frameFor(unit,10.50),4);
 assert.equal(m.frameFor(unit,10.8),-1);
 unit.action={kind:'heal',at:20,duration:.9};
 assert.equal(m.frameFor(unit,20.1),2);
 assert.equal(m.frameFor(unit,20.43),4);
 assert.equal(m.frameFor(unit,20.72),3);
 unit.action=null;unit.moving=true;unit.walkPhase=0;
 assert.equal(m.frameFor(unit,22),0);unit.walkPhase=2.5;
 assert.equal(m.frameFor(unit,22),1);
 unit.hitFlash=.12;
 assert.equal(m.frameFor(unit,22),4,'hit reaction interrupts walking');
});

test('11.5: death motion unchanged; all later troops now have their approved animation atlases',()=>{
 const u={type:'swordsman',hp:0,deathVisualAt:12};
 assert.equal(m.frameFor(u,12.2),5);
 assert.equal(m.deathOpacity(0),1);
 assert.ok(m.deathOpacity(1)<m.deathOpacity(.7));
 assert.equal(m.deathOpacity(1.6),0);
 assert.equal(m.frameFor({type:'void-arcanist',hp:100,moving:true,walkPhase:3},14),1);
});

test('11.5: distinct physical attacks, delayed projectile healing and dying visuals integrated',()=>{
 const src=fs.readFileSync(path.join(root,'app.js'),'utf8');
 assert.match(src,/drawV115Shot\(/);
 assert.match(src,/drawV115Impact\(/);
 assert.match(src,/fireHealOrbV115\(/);
 assert.match(src,/pendingMelee\.push\(/);
 assert.match(src,/stageView\.entities\.forEach\(markDeathV115\)/);
 assert.match(src,/u\.motionFacing=/);
 assert.ok(src.includes('if(shot.visual'), 'projectile paint routes to distinct weapon visuals');
});
