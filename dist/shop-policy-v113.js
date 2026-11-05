/* Eternal Legion V11.3 shop rarity policy (portable, deterministic when RNG supplied).
 * Only tier 1 and tier 2 gear can appear in shops. Tier 3-5 are forge-exclusive.
 * For each equipment offer slot, choose Tier 2 with a 10% Bernoulli draw.
 */
window.EL_SHOP_POLICY=Object.freeze({
  tier2Chance:0.10,
  shopTiers:Object.freeze([1,2]),
  forgeOnlyTiers:Object.freeze([3,4,5]),
  drawItem:function(basePool,tier2Pool,rng=Math.random){
    if(!Array.isArray(basePool)||!basePool.length)throw new Error('Cửa hàng thiếu vật phẩm cấp 1');
    const p=Number(rng());
    const rare=Array.isArray(tier2Pool)&&tier2Pool.length>0&&p<0.10;
    const pool=rare?tier2Pool:basePool;
    return pool[Math.floor(Math.max(0,Math.min(0.999999999999,Number(rng())))*pool.length)];
  }
});
