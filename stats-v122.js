/* Eternal Legion V12.2 — one stat contract for 30 troops, 95 items, combat and codex.
 * Mana does not exist in this cooldown-driven battle system. CDR replaces manaGainPct.
 */
(function(root){'use strict';
 const db=root.ELE_CORE,combat=root.EL_COMBAT;
 if(!db||!combat)throw Error('V12.2 stats require core-v9 and combat-profiles');
 const MAX=Object.freeze({range:8,crit:75,cdr:45,ms:2.8,as:2.7});
 const ABBR=Object.freeze({hp:'HP',attack:'ATK',armor:'ARMOR',rangePct:'RNG',attackSpeedPct:'AS',moveSpeedPct:'MS',critChancePct:'CR',cooldownReductionPct:'CDR'});
 const ITEM_KEYS=Object.freeze(Object.keys(ABBR));
 const PERCENT_KEYS=new Set(['rangePct','attackSpeedPct','moveSpeedPct','critChancePct','cooldownReductionPct']);
 const CRIT_ROLES=Object.freeze({fighter:6,tank:2,controller:3,marksman:8,artillery:4,mage:4,healer:2,buffer:2,assassin:12});
 const round=(v,n=2)=>Number(v.toFixed(n));
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 // One-time in-memory migration of legacy catalog data; original artwork, IDs and recipes stay intact.
 for(const unit of db.units){
  const p=combat.byId[unit.id];if(!p)throw Error('Missing battle profile: '+unit.id);
  unit.stats.range=p.attackRange;
  unit.stats.moveSpeed=p.moveSpeed;
  unit.stats.attackIntervalMs=p.attackIntervalMs;
  unit.stats.critChancePct=CRIT_ROLES[unit.role]??4;
  unit.stats.cooldownReductionPct=0;
 }
 for(const item of db.items){
  const b=item.bonus;
  if(Object.hasOwn(b,'manaGainPct')){
   b.cooldownReductionPct=b.manaGainPct;
   delete b.manaGainPct;
  }
  if(Object.hasOwn(b,'range')){
   b.rangePct=b.range;
   delete b.range;
  }
  for(const [key,value] of Object.entries(b)){
   if(!ITEM_KEYS.includes(key))throw Error('Unrecognized item stat '+key+' on '+item.id);
   if(!Number.isFinite(value))throw Error('Invalid item stat '+key+' on '+item.id);
   if(value===0)delete b[key];
  }
  if(item.id==='storm-mantle')item.passive.effect.description='Áo choàng dẫn năng lượng về kỹ năng. CDR được cộng trực tiếp vào thời gian hồi chiêu.';
  if(item.id==='sapphire-ring')item.passive.effect.description='Lam ngọc thúc đẩy chu kỳ phép. CDR rút ngắn thời gian chờ của kỹ năng có hồi chiêu.';
 }
 const itemsById=new Map(db.items.map(x=>[x.id,x]));
 const unitsById=new Map(db.units.map(x=>[x.id,x]));
 function bonusesFrom(equipment=[],gearMultiplier=1){
  const bonuses=Object.fromEntries(ITEM_KEYS.map(k=>[k,0]));
  for(const entry of equipment){
   if(!entry)continue;
   const item=itemsById.get(entry.itemId||entry.id)||entry;
   const bonus=item.statBonuses||item.bonus||{};
   for(const k of ITEM_KEYS)bonuses[k]+=(Number(bonus[k])||0)*gearMultiplier;
  }
  return bonuses;
 }
 function calculate(unitId,equipment=[],stars=0,overflow={}){
  const unit=unitsById.get(unitId);if(!unit)throw Error('Unknown unit: '+unitId);
  const base=unit.stats,bonus=bonusesFrom(equipment,Math.pow(1.1,overflow.gear||0));
  const star=clamp(stars,0,5),mult=(1+star*.48)*Math.pow(1.1,overflow.army||0);
  const hp=Math.round((base.hp+bonus.hp)*mult);
  const atk=Math.round((base.attack+bonus.attack)*mult);
  const def=Math.max(0,Math.round((base.armor+bonus.armor)*mult));
  const range=round(clamp(base.range*(1+bonus.rangePct/100),1,MAX.range),1);
  const gap=clamp(base.attackIntervalMs/1000*(1-star*.025)/(1+clamp(bonus.attackSpeedPct,-75,150)/100),1/MAX.as,20);
  const speed=round(clamp(base.moveSpeed*(1+bonus.moveSpeedPct/100),.2,MAX.ms));
  const critChance=round(clamp(base.critChancePct+bonus.critChancePct,0,MAX.crit));
  const cdrPct=round(clamp(base.cooldownReductionPct+bonus.cooldownReductionPct,0,MAX.cdr));
  return Object.freeze({hp,atk,attack:atk,def,armor:def,range,gap,speed,moveSpeed:speed,attackSpeed:round(1/gap),critChance,cdrPct,
   supportRange:combat.byId[unitId].supportRange||0,stars:star,bonus});
 }
 function formatBonus(bonus){
  const parts=[];
  for(const key of ITEM_KEYS){
   const value=Number(bonus?.[key]||0);if(!value)continue;
   const sign=value<0?'−':'+';
   parts.push(`${sign}${Math.abs(value)}${PERCENT_KEYS.has(key)?'%':''} ${ABBR[key]}`);
  }
  return parts.join(' · ')||'Không cộng chỉ số';
 }
 function formatValue(key,stats){
  if(key==='hp')return String(stats.hp);
  if(key==='attack')return String(stats.atk);
  if(key==='armor')return String(stats.def);
  if(key==='rangePct')return stats.range.toFixed(1)+' ô';
  if(key==='attackSpeedPct')return stats.attackSpeed.toFixed(2)+'/s';
  if(key==='moveSpeedPct')return stats.speed.toFixed(2)+' ô/s';
  if(key==='critChancePct')return stats.critChance+'%';
  if(key==='cooldownReductionPct')return stats.cdrPct+'%';
  return '—';
 }
 // CDR applies to active/periodic cooldowns only, not basic attack speed or spawn passives.
 function cooldownSeconds(actor,ms){return ms<=0?0:Math.max(.1,ms/1000*(1-clamp(actor?.cdrPct||0,0,MAX.cdr)/100));}
 const api=Object.freeze({ABBR,ITEM_KEYS,MAX,CRIT_ROLES,bonusesFrom,calculate,formatBonus,formatValue,cooldownSeconds});
 root.EL_STATS=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
