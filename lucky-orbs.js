/* Eternal Legion V12.8: luck drops and per-round reroll economy.
 * Functions accept injected random sources so their odds can be tested exactly.
 */
((root)=>{
 'use strict';
 const KINDS=['hero','equipment','ascension'];
 const REROLL_STEPS=Object.freeze([2,3,4,5,7,9,12,16,21,28,37,49,65,86]);
 const NAMES={hero:'Cầu Tướng',equipment:'Cầu Trang Bị',ascension:'Cầu Thăng Sao'};
 function rerollCost(count){const n=Math.max(0,Math.floor(Number(count)||0));return n<REROLL_STEPS.length?REROLL_STEPS[n]:Math.min(9999,Math.ceil(REROLL_STEPS.at(-1)*Math.pow(1.35,n-REROLL_STEPS.length+1)))}
 function choose(array,rng=Math.random){if(!Array.isArray(array)||!array.length)return null;return array[Math.min(array.length-1,Math.floor(Math.max(0,Math.min(.999999999,rng()))*array.length))]}
 function rollVictoryDrop(rng=Math.random){if(rng()>=.10)return null;return {kind:'orb',orbType:choose(KINDS,rng),tier:rng()<.80?1:2};}
 function isOrb(x){return !!x&&x.kind==='orb'&&KINDS.includes(x.orbType)&&(x.tier===1||x.tier===2)&&Number.isFinite(x.serial)}
 function orbLabel(x){const rarity=x.tier===1?'I':'II';return (NAMES[x.orbType]||'Cầu Bí Ẩn')+' · Bậc '+rarity;}
 function orbDescription(x){if(x.orbType==='hero')return `Mở nhận ngẫu nhiên 1 trong 30 tướng, ${x.tier===2?'★1':'0 sao'}.`;
  if(x.orbType==='equipment')return `Mở nhận ngẫu nhiên một trang bị cấp ${x.tier}.`;
  return x.tier===1?'Kéo lên lính 0 sao đang trên sân để nâng lên 1 sao.':'Kéo lên lính 1 sao đang trên sân để nâng lên 2 sao.';
 }
 function canAscend(orb,unit){return isOrb(orb)&&orb.orbType==='ascension'&&unit&&unit.team==='blue'&&Number.isFinite(unit.c)&&Number.isFinite(unit.r)&&unit.stars===orb.tier-1&&unit.stars<5;}
 const api=Object.freeze({KINDS,rerollCost,choose,rollVictoryDrop,isOrb,orbLabel,orbDescription,canAscend});
 root.EL_LUCK=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
