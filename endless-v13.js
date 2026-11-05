/* Eternal Legion V13.0 — independent, deterministic Endless mode rules.
 * No arena, hero art, audio, inventory, or battle-effect code lives here.
 */
((root)=>{'use strict';
 const MAX_LOSSES=10;
 const STARTER_FOES=['pikeman','pathfinder','alchemist','shieldwarden','frost-weaver','grove-warden','swordsman','crossbow-sentinel'];
 const CELLS=[[12,3],[13,7],[14,12],[10,10],[15,4],[11,13],[13,1],[15,15]];
 const slots=['weapon','armor','charm'];
 const roundNumber=n=>Number.isFinite(Number(n))?Math.max(1,Math.floor(Number(n)||1)):1;
 const nonnegative=n=>Math.max(0,Math.floor(Number(n)||0));
 function createProgress(seed){return {seed:(Number(seed)>>>0)||20261104,losses:0,cleared:0,highestReached:1,pendingNext:0,ended:false,testUsed:false,wins:0,history:[]};}
 function restoreProgress(raw,seed){const p=createProgress(raw?.seed||seed);p.losses=Math.min(MAX_LOSSES,nonnegative(raw?.losses));p.cleared=nonnegative(raw?.cleared);p.highestReached=roundNumber(raw?.highestReached||p.cleared+1);p.pendingNext=nonnegative(raw?.pendingNext);p.ended=Boolean(raw?.ended)||p.losses>=MAX_LOSSES;p.testUsed=Boolean(raw?.testUsed);p.wins=nonnegative(raw?.wins);p.history=Array.isArray(raw?.history)?raw.history.filter(h=>Number.isInteger(h.wave)&&h.wave>0).slice(-12):[];return p;}
 // Integer PRNG: same wave and same saved seed always yield the same opposing army.
 function randomFor(seed,wave){let x=((Number(seed)>>>0)^(Math.imul(roundNumber(wave),0x9e3779b1)))>>>0;return ()=>{x+=0x6d2b79f5;let z=x;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296;};}
 // Keep the approved V13.4 curve accessible to PvE. V13.5 strengthens only
 // Endless by 25%, rather than indirectly raising both game modes.
 function baseDifficulty(wave){const n=roundNumber(wave)-1;return .69+.027*n+.00039*n*n;}
 function difficulty(wave){return baseDifficulty(wave)*1.25;}
 function victoryGold(wave){const n=roundNumber(wave);return Math.round(40+8*n+3*Math.pow(n,1.17));}
 // Economy update: +25% for waves 1–10, +20% from wave 11 onward.
 // Defeat pays half the current wave's victory reward; combat is unchanged.
 function rewardGold(wave,won){const n=roundNumber(wave),previous=Math.max(1,Math.round(victoryGold(n)*.70));const award=Math.max(1,Math.round(previous*(n<=10?1.25:1.20)));return won?award:Math.max(1,Math.round(award*.50));}
 // Two enemies at the beginning, new enemy slots gradually appear up to eight.
 // Slots are an AI wave-progression rule, not a gold purchase for the AI.
 function enemyCount(wave){const n=roundNumber(wave);return n>=55?8:n>=35?7:n>=21?6:n>=13?5:n>=8?4:n>=4?3:2;}
 function gearCount(wave){return Math.min(3,Math.max(0,Math.floor((roundNumber(wave)-1)/4)));}
 function gearTier(wave){return Math.min(5,1+Math.floor((roundNumber(wave)-1)/14));}
 function enemyStars(wave,index){return Math.max(0,Math.min(5,Math.floor((roundNumber(wave)-1-index%3)/12)));}
 function wavePlan(wave,seed,unitIds,itemDefinitions){
  const n=roundNumber(wave),rng=randomFor(seed,n);
  const pool=Array.from(new Set((unitIds||[]).filter(Boolean)));
  const candidates=STARTER_FOES.filter(id=>pool.includes(id));
  const bySlot=Object.fromEntries(slots.map(slot=>[slot,(itemDefinitions||[]).filter(it=>it.slot===slot&&it.craftTier===gearTier(n))]));
  const enemies=[];
  for(let i=0;i<enemyCount(n);i++){
   // Early levels introduce recognizable enemies; later levels use the full roster.
   const chosen=n<=3&&candidates.length?candidates[(n+i-1)%candidates.length]:pool[Math.floor(rng()*pool.length)];
   if(!chosen)continue;
   const items={weapon:null,armor:null,charm:null};
   for(let s=0;s<gearCount(n);s++){const slot=slots[(i+s)%3],options=bySlot[slot];if(options.length)items[slot]=options[Math.floor(rng()*options.length)].id;}
   enemies.push({type:chosen,c:CELLS[i][0],r:CELLS[i][1],stars:enemyStars(n,i),items});
  }
  return {wave:n,enemies,multiplier:difficulty(n),goldWin:rewardGold(n,true),goldLoss:rewardGold(n,false)};
 }
 function resolveWave(progress,wave,won){
  const p=restoreProgress(progress);if(p.ended)return {progress:p,gold:0,advanced:false,ended:true};
  const n=roundNumber(wave),gold=rewardGold(n,won);
  p.highestReached=Math.max(p.highestReached,n);
  if(won){p.cleared=Math.max(p.cleared,n);p.wins++;p.pendingNext=n+1;}
  else{p.losses=Math.min(MAX_LOSSES,p.losses+1);p.pendingNext=0;}
  p.ended=p.losses>=MAX_LOSSES;
  p.history.push({wave:n,result:won?'win':'loss',gold});p.history=p.history.slice(-12);
  return {progress:p,gold,advanced:won&&!p.ended,ended:p.ended,nextWave:won?n+1:n};
 }
 // Available from wave 8, ensuring permanent gold-based growth well before
 // the original (wave 1000 / max-roster) overflow wall. Endless only.
 function trainingAvailable(wave){return roundNumber(wave)>=8;}
 function trainingCost(level){return Math.min(Number.MAX_SAFE_INTEGER,Math.round(85*Math.pow(1.22,nonnegative(level))));}
 function buyTraining(state,branch){if(!['army','gear'].includes(branch))return {ok:false,reason:'Nhánh cường hóa không hợp lệ'};
  if(!trainingAvailable(state.wave))return {ok:false,reason:'Mở cường hóa Endless từ ải 8'};
  const level=nonnegative(state.overflow?.[branch]),cost=trainingCost(level);
  if(!Number.isFinite(cost)||state.gold<cost)return {ok:false,reason:'Không đủ vàng'};
  return {ok:true,cost,level:level+1,gold:state.gold-cost};
 }
 function score(progress){const p=restoreProgress(progress);return {wave:p.highestReached,cleared:p.cleared,wins:p.wins,losses:p.losses,testUsed:p.testUsed};}
 const api=Object.freeze({MAX_LOSSES,createProgress,restoreProgress,randomFor,baseDifficulty,difficulty,victoryGold,rewardGold,enemyCount,gearCount,gearTier,enemyStars,wavePlan,resolveWave,trainingAvailable,trainingCost,buyTraining,score});
 root.EL_ENDLESS=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
