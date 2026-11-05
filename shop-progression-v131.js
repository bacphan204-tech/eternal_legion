/* V13.2: automatic Shop progress by TOTAL GOLD SPENT and cheaper deployment slots.
 * Keeps the original Level 1 shop, rarity tables and 65 forge recipes intact.
 * All rolls accept an injected RNG for reliable balance tests.
 */
((root)=>{'use strict';
 const MAX_SHOP_LEVEL=5,MAX_DEPLOY_SLOTS=8,START_DEPLOY_SLOTS=2;
 const SPEND_THRESHOLDS=Object.freeze([0,1000,10000,50000,100000]);
 const SLOT_COSTS=Object.freeze({2:80,3:180,4:450,5:900,6:3000,7:5000});
 const UNIT_WEIGHTS=Object.freeze({
  1:Object.freeze([100,0,0,0,0,0]),
  2:Object.freeze([20,55,25,0,0,0]),
  3:Object.freeze([5,10,70,15,0,0]),
  4:Object.freeze([0,0,10,70,20,0]),
  5:Object.freeze([0,0,0,55,30,15])
 });
 const ITEM_WEIGHTS=Object.freeze({
  1:Object.freeze([90,10,0,0,0]),
  2:Object.freeze([30,70,0,0,0]),
  3:Object.freeze([5,75,20,0,0]),
  4:Object.freeze([0,15,70,15,0]),
  5:Object.freeze([0,0,55,30,15])
 });
 const nonnegative=n=>Math.max(0,Math.floor(Number(n)||0));
 const shopLevel=n=>Math.min(MAX_SHOP_LEVEL,Math.max(1,Math.floor(Number(n)||1)));
 const deploySlots=n=>Math.min(MAX_DEPLOY_SLOTS,Math.max(START_DEPLOY_SLOTS,Math.floor(Number(n)||START_DEPLOY_SLOTS)));
 // Cumulative threshold: gold is charged only for actual purchases, never for leveling.
 function levelForSpent(spent){
  const total=nonnegative(spent);
  for(let level=MAX_SHOP_LEVEL;level>=2;level--)if(total>=SPEND_THRESHOLDS[level-1])return level;
  return 1;
 }
 function nextSpendThreshold(spent){const level=levelForSpent(spent);return level===MAX_SHOP_LEVEL?0:SPEND_THRESHOLDS[level];}
 function spendProgress(spent){const total=nonnegative(spent),level=levelForSpent(total),next=nextSpendThreshold(total);
  return {level,spent:total,next,ratio:next?Math.min(1,total/next):1};}
 const nextSlotCost=slots=>SLOT_COSTS[deploySlots(slots)]||0;
 function rollWeighted(weights,rng=Math.random){
  let draw=Math.max(0,Math.min(.999999999999,Number(rng())||0))*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<weights.length;i++){draw-=weights[i];if(draw<0)return i;}
  return weights.length-1;
 }
 function pick(array,rng=Math.random){
  if(!array.length)return null;
  return array[Math.min(array.length-1,Math.floor(Math.max(0,Math.min(.99999999999,Number(rng())||0))*array.length))];
 }
 function drawUnit(pool,level,rng=Math.random){
  const type=pick(pool,rng);if(!type)return null;
  return {id:type.id,stars:rollWeighted(UNIT_WEIGHTS[shopLevel(level)],rng)};
 }
 function drawItem(allItems,level,rng=Math.random){
  if(!allItems?.length)return null;
  const tier=rollWeighted(ITEM_WEIGHTS[shopLevel(level)],rng)+1;
  const options=allItems.filter(it=>it.craftTier===tier);
  const item=pick(options.length?options:allItems,rng);
  return item?{id:item.id,tier:item.craftTier}:null;
 }
 function unitPrice(base,stars){let value=Math.max(1,Math.round(Number(base)||1));for(let star=0;star<Math.min(5,nonnegative(stars));star++)value=Math.round(value*2.2);return value;}
 function itemPriceMap(items,recipes){
  const byId=new Map((items||[]).map(i=>[i.id,i])),byOutput=new Map((recipes||[]).map(r=>[r.outputId,r]));
  const cache=new Map();
  function price(id,seen=new Set()){
   if(cache.has(id))return cache.get(id);
   const it=byId.get(id);if(!it||seen.has(id))return 0;
   const tier=Math.min(5,Math.max(1,nonnegative(it.craftTier)));
   if(tier===1){const value=Math.max(1,Math.round(Number(it.buyPrice)||4));cache.set(id,value);return value;}
   const recipe=byOutput.get(id),next=new Set(seen);next.add(id);
   const parts=recipe?.inputs||[];
   // Crafted items: two same-tier ingredients + 10%, rounded at every tier.
   // The forging fee is separate from the market price.
   const value=parts.length===2?Math.round((price(parts[0],next)+price(parts[1],next))*1.10):Math.round(28*Math.pow(2.2,tier-2));
   cache.set(id,Math.round(Math.max(1,value)));return cache.get(id);
  }
  for(const item of items||[])price(item.id);
  return Object.fromEntries(cache);
 }
 function buySlot({slots,gold,phase}){
  const current=deploySlots(slots),cost=nextSlotCost(current);
  if(phase!=='prepare')return {ok:false,reason:'Chỉ mở ô khi đang chuẩn bị'};
  if(!cost)return {ok:false,reason:'Đã có đủ 8 ô ra trận'};
  if(gold<cost)return {ok:false,reason:'Chưa đủ vàng để mở ô ra trận'};
  return {ok:true,slots:current+1,gold:gold-cost,cost};
 }
 const api=Object.freeze({MAX_SHOP_LEVEL,MAX_DEPLOY_SLOTS,START_DEPLOY_SLOTS,SPEND_THRESHOLDS,SLOT_COSTS,UNIT_WEIGHTS,ITEM_WEIGHTS,shopLevel,deploySlots,levelForSpent,nextSpendThreshold,spendProgress,nextSlotCost,rollWeighted,drawUnit,drawItem,unitPrice,itemPriceMap,buySlot});
 root.EL_SHOP_PROGRESS=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
