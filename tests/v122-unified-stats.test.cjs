const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
global.window=global;
require('../core-v9.js');
require('../combat-profiles-v114.js');
require('../stats-v122.js');
require('../v9-rules.js');
const db=global.ELE_CORE,S=global.EL_STATS,combat=global.EL_COMBAT;
const root=path.resolve(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const valid=new Set(S.ITEM_KEYS);

test('12.2: exactly 30 heroes all expose 8 real, finite, synchronized stats',()=>{
 assert.equal(db.units.length,30);
 for(const u of db.units){
  const s=S.calculate(u.id);
  for(const k of ['hp','atk','def','range','speed','attackSpeed','critChance','cdrPct'])
   assert.ok(Number.isFinite(s[k]),`${u.id} missing ${k}`);
  assert.equal(u.stats.range,combat.byId[u.id].attackRange);
  assert.equal(u.stats.moveSpeed,combat.byId[u.id].moveSpeed);
  assert.equal(u.stats.attackIntervalMs,combat.byId[u.id].attackIntervalMs);
  assert.ok(s.critChance>0&&s.critChance<=75);
  assert.equal(s.cdrPct,0);
  assert.ok(s.attackSpeed>0&&s.speed>0);
 }
});

test('12.2: all 95 item bonuses use only canonical keys; no mana or useless zero lines',()=>{
 assert.equal(db.items.length,95);
 assert.deepEqual([1,2,3,4,5].map(t=>db.items.filter(i=>i.craftTier===t).length),[30,30,20,10,5]);
 for(const item of db.items){
  const keys=Object.keys(item.bonus);
  assert.ok(keys.length>0,item.id+' has no stat');
  assert.ok(keys.every(k=>valid.has(k)),item.id+' unknown stat');
  assert.ok(Object.values(item.bonus).every(v=>Number.isFinite(v)&&v!==0),item.id+' zero stat');
  assert.ok(!JSON.stringify(item.bonus).toLowerCase().includes('mana'));
  assert.ok(!S.formatBonus(item.bonus).includes('+-'),item.id+' invalid sign');
  assert.ok(!S.formatBonus(item.bonus).includes('NaN'),item.id+' invalid value');
  const one=S.calculate('longbow-ranger',[item]),empty=S.calculate('longbow-ranger');
  assert.ok(['hp','atk','def','range','speed','attackSpeed','critChance','cdrPct'].some(k=>one[k]!==empty[k]),item.id+' invisible bonus');
 }
 assert.equal(db.itemRecipes.length,65);
 assert.deepEqual(global.ELV9.validateDB(),[]);
});

test('12.2: signed negative AS/MS appears as clean minus, never plus-minus',()=>{
 const crossbow=db.items.find(x=>x.id==='piercing-crossbow');
 const plate=db.items.find(x=>x.id==='plate-armor');
 assert.match(S.formatBonus(crossbow.bonus),/−8% AS/);
 assert.match(S.formatBonus(plate.bonus),/−8% MS/);
 assert.equal(S.formatBonus({attackSpeedPct:0,moveSpeedPct:0}),'Không cộng chỉ số');
});

test('12.2: 3 equipped slots combine AS, MS, CR, HP, range and cooldown reliably',()=>{
 const base=S.calculate('longbow-ranger');
 const speed=S.calculate('longbow-ranger',[db.items.find(i=>i.id==='hunting-bow')]);
 assert.ok(speed.attackSpeed>base.attackSpeed);
 const move=S.calculate('longbow-ranger',[db.items.find(i=>i.id==='feather-charm')]);
 assert.ok(move.speed>base.speed);
 const crit=S.calculate('longbow-ranger',[db.items.find(i=>i.id==='ruby-ring')]);
 assert.equal(crit.critChance,base.critChance+6);
 const range=S.calculate('longbow-ranger',[db.items.find(i=>i.id==='raven-eye')]);
 assert.ok(range.range>base.range);
 const hp=S.calculate('longbow-ranger',[db.items.find(i=>i.id==='iron-mail')]);
 assert.ok(hp.hp>base.hp&&hp.def>base.def);
 const cdr=S.calculate('chrono-sage',['medic-cane','storm-mantle','sapphire-ring'].map(id=>db.items.find(i=>i.id===id)));
 assert.equal(cdr.cdrPct,39);
 assert.equal(S.cooldownSeconds(cdr,8000),4.88);
 assert.equal(S.cooldownSeconds(base,8000),8);
 assert.equal(S.cooldownSeconds(cdr,0),0);
 const maximum=S.calculate('chrono-sage',['c5-01','c4-01','c3-01'].map(id=>db.items.find(i=>i.id===id)));
 assert.equal(maximum.cdrPct,45);
});

test('12.2: battle, rules and visible HUD use the same calculation and CDR execution',()=>{
 const a=db.items.find(x=>x.id==='hunting-bow');
 const unit={unitId:'longbow-ranger',stars:2,equipment:{weapon:{itemId:a.id},armor:null,charm:null}};
 const core=global.ELV9.unitStats(unit,{overflow:{army:0,gear:0}});
 const direct=S.calculate(unit.unitId,[a],unit.stars);
 for(const key of ['hp','atk','def','range','gap','speed','attackSpeed','critChance','cdrPct'])assert.equal(core[key],direct[key]);
 assert.match(app,/function unitStats\(u\)\{const ownBoost/);
 assert.match(app,/STATS\.calculate\(u\.type/);
 assert.match(app,/cdrPct:st\.cdrPct/);
 assert.match(app,/STATS\.cooldownSeconds\(u,s\.cooldownMs\)/);
 assert.match(app,/STATS\.cooldownSeconds\(u,skill\.cooldownMs\|\|7000\)/);
 for(const id of ['statHp','statAtk','statDef','statRange','statMs','statAs','statCr','statCdr']){
  assert.ok(html.includes(`id="${id}"`),id);
  assert.ok(app.includes(`$('${id}')`),id+' not rendered');
 }
 assert.ok(html.indexOf('stats-v122.js')<html.indexOf('app.js'));
});

test('12.2: in-project audit lists all 30 heroes and 95 items without omissions',()=>{
 const report=fs.readFileSync(path.join(root,'BANG_CHI_SO_30_TUONG_95_TRANG_BI_V122.md'),'utf8');
 for(const u of db.units)assert.ok(report.includes('`'+u.id+'`'),u.id);
 for(const i of db.items)assert.ok(report.includes('`'+i.id+'`'),i.id);
 assert.match(report,/CDR/);
});
