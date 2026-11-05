const test = require('node:test');
const assert = require('node:assert/strict');
global.window=global;
require('../core-v9.js');
require('../combat-profiles-v114.js');
const brain = global.EL_COMBAT;
const db = global.ELE_CORE;
const entity = (id,c,r,extra={}) => ({uid:id,c,r,range:1,step:1,hp:100,maxHp:100,def:0,...extra});

test('11.4 M1: all and only 30 canonical soldiers have combat identities',()=>{
 assert.equal(brain.validateRoster(db.units).ok,true);
 assert.equal(brain.profiles.length,30);
 assert.equal(new Set(brain.profiles.map(p=>p.attackFx)).size,30,'each attack has a distinct planned signature');
 for(const p of brain.profiles){
  assert.ok(p.attackRange>=1&&p.attackRange<=7,p.id);
  assert.ok(p.attackIntervalMs>=900&&p.attackIntervalMs<=3000,p.id);
  assert.ok(p.moveSpeed>0&&p.moveSpeed<=2,p.id);
  assert.ok(p.skill.name&&p.skill.kind&&p.targeting,p.id);
 }
});

test('11.4 M1: exactly the five existing V10 owners only summon',()=>{
 const owners=brain.profiles.filter(p=>p.skill.kind==='summon_only').map(p=>p.id).sort();
 assert.deepEqual(owners,['beastkeeper','mechanist','spirit-falconer','swarm-binder','void-arcanist'].sort());
 assert.equal(brain.byId['bonecaller'].skill.kind,'lifesteal');
});

test('11.4 M1: ranged ordering and independent support ranges',()=>{
 assert.equal(brain.byId.swordsman.attackRange,1);
 assert.equal(brain.byId.pikeman.attackRange,2);
 assert.equal(brain.byId['longbow-ranger'].attackRange,7);
 assert.equal(brain.byId['falcon-sniper'].attackRange,7);
 assert.equal(brain.byId['crossbow-sentinel'].attackRange,6);
 assert.equal(brain.byId['frost-weaver'].attackRange,5);
 assert.equal(brain.byId['dawn-cleric'].attackRange,5);
 assert.equal(brain.byId['dawn-cleric'].supportRange,4);
});

test('11.4 M1: distance follows 16x16 tile adjacency including diagonal',()=>{
 assert.equal(brain.dist(entity(1,4,4),entity(2,5,5)),1);
 assert.equal(brain.dist(entity(1,4,4),entity(2,11,4)),7);
});

test('11.4 M1: long-range units hold their ground once a target is in range',()=>{
 const sniper=entity(1,4,7,{type:'falcon-sniper',range:7,step:.9});
 const foe=entity(2,11,7,{team:'red'});
 assert.equal(brain.advance(sniper,foe,[sniper,foe],.1),null);
});

test('11.4 M1: melee soldiers move toward targets and never leave the grid',()=>{
 const melee=entity(1,1,7,{type:'swordsman',range:1,step:1.05});
 const foe=entity(2,12,7,{team:'red'});
 const next=brain.advance(melee,foe,[melee,foe],.2);
 assert.ok(next&&next.moving);
 assert.ok(brain.dist(next,foe)<brain.dist(melee,foe));
 assert.ok(next.c>=0&&next.c<=15&&next.r>=0&&next.r<=15);
});

test('11.4 M1: if a valid enemy is in range do not run after a weaker far enemy',()=>{
 const archer=entity(1,3,3,{type:'falcon-sniper',range:7,targeting:'lowest_hp'});
 const near=entity(2,8,3,{hp:100,maxHp:100});
 const far=entity(3,14,3,{hp:1,maxHp:100});
 assert.equal(brain.selectTarget(archer,[near,far]).uid,2);
});

test('11.4 M1: healer cannot heal beyond four cells and prioritizes low HP ratio',()=>{
 const healer=entity(1,1,1,{type:'dawn-cleric'});
 const nearby=entity(2,5,5,{hp:45,maxHp:100});
 const farther=entity(3,6,1,{hp:1,maxHp:100});
 assert.equal(brain.selectSupportTarget(healer,[nearby,farther],4,'heal').uid,2);
 assert.equal(brain.selectSupportTarget(healer,[farther],4,'heal'),null);
});

test('11.4 M1: no universal AoE on every mage or poison on every archer',()=>{
 assert.equal(brain.byId['frost-weaver'].skill.kind,'slow');
 assert.equal(brain.byId['ember-adept'].skill.kind,'splash_burn');
 assert.equal(brain.byId['tide-sorceress'].skill.kind,'splash');
 assert.equal(brain.byId['longbow-ranger'].skill.kind,'pierce');
});
