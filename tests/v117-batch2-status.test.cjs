const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
global.window=global;
require('../motion-v115.js');
require('../status-v117.js');
require('../combat-profiles-v114.js');
const m=global.EL_MOTION,s=global.EL_STATUS,c=global.EL_COMBAT;
const source=fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8');

test('11.7: five batch-2 atlases remain distinct, with the approved batch 1 retained',()=>{
 const newIds=['pikeman','berserker','frost-weaver','alchemist','grove-warden'];
 assert.deepEqual(Object.keys(m.HEROES).slice(5,10),newIds);
 const colors=new Set();
 for(const id of newIds){
  const img=fs.readFileSync(path.resolve(__dirname,'../assets',m.HEROES[id].atlas));
  assert.equal(img.subarray(1,4).toString(),'PNG');
  assert.equal(img.readUInt32BE(16),1536,`${id} 3*512 width`);
  assert.equal(img.readUInt32BE(20),1024,`${id} 2*512 height`);
  assert.equal(img[25],6,`${id} RGBA atlas`);
  colors.add(crypto.createHash('sha256').update(img).digest('hex'));
  assert.ok(source.includes(`'${id}'`),`roster retains ${id}`);
 }
 assert.equal(colors.size,5,'not one atlas cloned five times');
 assert.equal(m.frameFor({type:'alchemist',hp:80,moving:true,walkPhase:4},3),1);
 assert.equal(m.frameFor({type:'grove-warden',hp:0,deathVisualAt:3},3.2),5);
 assert.equal(m.frameFor({type:'void-arcanist',hp:80,moving:true,walkPhase:4},3),1);
});
test('11.7: earlier five remain registered despite V12.1 switching preview to final summoners',()=>{
 const defaultLine=source.match(/let game=\{mode:'endless'.*?bag:\[\]/)?.[0]||'';
 const rawLine=source.match(/function readyUnits\(\).*?enemyCells/)?.[0]||'';
 const previewLine=source.match(/const PREVIEW_FOES=\[.*?\]\.map/)?.[0]||'';
 const expected=['falcon-sniper','standard-bearer','stone-golem','tide-sorceress','flame-templar'];
 for(const id of expected){assert.ok(!defaultLine.includes(`makeUnit('${id}'`));assert.ok(!rawLine.includes(`'${id}'`));assert.ok(!previewLine.includes(`'${id}'`));assert.ok(m.HEROES[id]);}
 for(const old of ['pikeman','berserker','frost-weaver','alchemist','grove-warden'])assert.ok(!defaultLine.includes(`makeUnit('${old}'`));
});
test('11.7: all buffs and debuffs have precise, expiring overlays',()=>{
 const statuses=['poison','burn','freeze','slow','attackSlow','shock','haste','strength','lifesteal','regen'];
 const buffs={};for(const k of statuses)assert.ok(s.apply(buffs,k,2),k);
 assert.equal(s.visible(buffs).length,4,'no visual clutter: maximum four status icons');
 assert.ok(s.NEGATIVE.includes('freeze')&&s.NEGATIVE.includes('poison'));
 assert.ok(s.POSITIVE.includes('haste')&&s.POSITIVE.includes('strength'));
 s.tick(buffs,1.2);assert.ok(s.active(buffs,'poison'));
 s.tick(buffs,1.2);assert.ok(!s.active(buffs,'poison'));
 assert.ok(source.includes('drawIceShell('));assert.ok(source.includes('drawStatusSeals('));assert.ok(source.includes('drawBuffIcons('));
 assert.match(source,/if\(STATUS\.active\(u\.buffs,'freeze'\)\|\|STATUS\.active\(u\.buffs,'stun'\)\)/);
});
test('11.7: new skills match combat identity, with timed VFX',()=>{
 assert.equal(c.byId.pikeman.attackRange,2);
 assert.equal(c.byId.berserker.skill.kind,'self_haste');
 assert.equal(c.byId['frost-weaver'].skill.freezeDurationMs,2000);
 assert.equal(c.byId.alchemist.skill.lifestealPct,20);
 assert.equal(c.byId['grove-warden'].skill.shieldFlat,85);
 for(const fx of ['frost-weaver','alchemist','grove-warden','green-tonic','forest-shield'])assert.ok(source.includes(`'${fx}'`));
 assert.match(source,/fireSupportOrbV117/);
 assert.ok(!source.includes('cameraShake'));
});
