/* Eternal Legion V9 — pure rules, no graphics dependencies. */
(function(root){'use strict';
 const db=root.ELE_CORE;
 if(!db)throw Error('Load core-v9.js before v9-rules.js');
 const units=new Map(db.units.map(u=>[u.id,u]));
 const items=new Map(db.items.map(i=>[i.id,i]));
 const recipes=new Map(db.itemRecipes.map(r=>[r.outputId,r]));
 const key=(a,b)=>[a,b].sort().join('|');
 const recipeByInputs=new Map(db.itemRecipes.map(r=>[key(...r.inputs),r]));
 const fail=(reason)=>({ok:false,reason});
 function validStar(star){return Number.isInteger(star)&&star>=0&&star<=db.maxStar}
 function canMerge(a,b){if(!a||!b||a.instanceId===b.instanceId)return fail('Cần hai bản sao khác nhau');if(a.unitId!==b.unitId)return fail('Chỉ ghép lính cùng loại');if(!validStar(a.stars)||a.stars!==b.stars)return fail('Hai lính phải cùng số sao');if(a.stars>=5)return fail('Đã đạt 5 sao');if(!units.has(a.unitId))return fail('Lính không hợp lệ');return {ok:true,nextStar:a.stars+1}}
 function merge(roster,inventory,aId,bId){const a=roster.find(x=>x.instanceId===aId),b=roster.find(x=>x.instanceId===bId),v=canMerge(a,b);if(!v.ok)return v;
   for(const equipped of Object.values(b.equipment||{}))if(equipped)inventory.push(equipped);
   a.stars=v.nextStar;roster.splice(roster.indexOf(b),1);return {ok:true,unit:a,returnedEquipment:Object.values(b.equipment||{}).filter(Boolean).length}}
 function canCraft(a,b,gold=Infinity){if(!a||!b||a.instanceId===b.instanceId)return fail('Cần hai vật phẩm khác nhau');const ia=items.get(a.itemId),ib=items.get(b.itemId);if(!ia||!ib)return fail('Vật phẩm không hợp lệ');if(ia.slot!==ib.slot)return fail('Hai món phải cùng ô trang bị');if(ia.craftTier!==ib.craftTier)return fail('Hai món phải cùng cấp');const recipe=recipeByInputs.get(key(ia.id,ib.id));if(!recipe)return fail('Chưa có công thức');if(gold<recipe.goldCost)return fail('Không đủ vàng');return {ok:true,recipe}}
 function craft(inventory,game,aId,bId,makeId){const a=inventory.find(x=>x.instanceId===aId),b=inventory.find(x=>x.instanceId===bId),result=canCraft(a,b,game.gold);if(!result.ok)return result;game.gold-=result.recipe.goldCost;inventory.splice(inventory.indexOf(a),1);inventory.splice(inventory.indexOf(b),1);const product={instanceId:makeId,itemId:result.recipe.outputId};inventory.push(product);return {ok:true,product,cost:result.recipe.goldCost}}
 function starMultiplier(stars){if(!validStar(stars))throw Error('star out of range');return 1+.48*stars}
 function costAt(level){if(!Number.isInteger(level)||level<0)return Infinity;return Math.min(Number.MAX_SAFE_INTEGER,Math.ceil(db.overflow.startCost*Math.pow(db.overflow.costMultiplier,level)))}
 function overflowAvailable({mode,round,roster,itemsEquipped}){if(mode!=='endless')return false;if(round>=db.overflow.unlockRound)return true;return roster.filter(u=>u.deployed).length===8&&roster.filter(u=>u.deployed).every(u=>u.stars===5)&&itemsEquipped>=24}
 function buyOverflow(state,kind){if(!['army','gear'].includes(kind))return fail('Nhánh nâng không hợp lệ');if(!overflowAvailable(state))return fail('Chưa mở khóa cường hóa Endless');state.overflow??={army:0,gear:0};const lvl=state.overflow[kind]||0;const cost=costAt(lvl);if(!Number.isFinite(cost)||state.gold<cost)return fail('Không đủ vàng');state.gold-=cost;state.overflow[kind]=lvl+1;return {ok:true,level:lvl+1,cost,multiplier:Math.pow(1.1,lvl+1)}}
 function unitStats(unit,game){if(root.EL_STATS)return root.EL_STATS.calculate(unit.unitId,Object.values(unit.equipment||{}),unit.stars,game?.overflow||{});const base=units.get(unit.unitId);if(!base)throw Error('Unknown unit '+unit.unitId);const star=starMultiplier(unit.stars),army=Math.pow(1.1,game?.overflow?.army||0),gear=Math.pow(1.1,game?.overflow?.gear||0);
   const bonus={hp:0,attack:0,armor:0};for(const ref of Object.values(unit.equipment||{})){const it=items.get(ref?.itemId);if(it)for(const key of Object.keys(bonus))bonus[key]+=(it.bonus[key]||0)*gear}
   return {hp:Math.round((base.stats.hp+bonus.hp)*star*army),attack:Math.round((base.stats.attack+bonus.attack)*star*army),armor:Math.round((base.stats.armor+bonus.armor)*star*army),range:base.stats.range}}
 function validateDB(){const issues=[];const isSet=(xs)=>new Set(xs).size===xs.length;
   if(db.units.length!==30||!isSet(db.units.map(x=>x.id)))issues.push('unit count/IDs');
   if(db.items.length!==95||!isSet(db.items.map(x=>x.id)))issues.push('item count/IDs');
   const counts=[30,30,20,10,5];for(let tier=1;tier<=5;tier++)if(db.items.filter(x=>x.craftTier===tier).length!==counts[tier-1])issues.push('tier '+tier);
   if(db.itemRecipes.length!==65)issues.push('recipe count');let uniquePairs=new Set();
   for(const r of db.itemRecipes){const [a,b]=r.inputs.map(id=>items.get(id)),c=items.get(r.outputId);if(!a||!b||!c||a.id===b.id||a.slot!==b.slot||a.slot!==c.slot||a.craftTier!==b.craftTier||c.craftTier!==a.craftTier+1)issues.push('invalid '+r.id);const pair=key(...r.inputs);if(uniquePairs.has(pair))issues.push('ambiguous '+pair);uniquePairs.add(pair)}
   return issues}
 const api={db,units,items,recipes,canMerge,merge,canCraft,craft,unitStats,starMultiplier,overflowAvailable,buyOverflow,costAt,validateDB};root.ELV9=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
