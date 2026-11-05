/* Eternal Legion V13.5 — randomized finite PvE expedition; independently tuned.
 * 20 victories produce 20 trophies and one medal; 10 cumulative losses end
 * the expedition without a medal. The losing wave is retried unchanged.
 */
((root)=>{'use strict';
 const ENDLESS=root.EL_ENDLESS;
 if(!ENDLESS)throw new Error('PvE requires Endless base rules');
 const TARGET_WINS=20,MAX_LOSSES=10;
 const nonnegative=n=>Math.max(0,Math.floor(Number(n)||0));
 const waveNumber=n=>Math.max(1,Math.floor(Number(n)||1));
 function createProgress(seed){return {seed:(Number(seed)>>>0)||20261104,wins:0,trophies:0,losses:0,highestReached:1,pendingNext:0,ended:false,medal:false,testUsed:false,history:[]};}
 function restoreProgress(raw,seed){
  const p=createProgress(raw?.seed||seed);
  p.wins=Math.min(TARGET_WINS,nonnegative(raw?.wins));
  p.trophies=p.wins;
  p.losses=Math.min(MAX_LOSSES,nonnegative(raw?.losses));
  p.highestReached=waveNumber(raw?.highestReached||p.wins+1);
  p.pendingNext=nonnegative(raw?.pendingNext);
  p.medal=p.wins>=TARGET_WINS;
  p.ended=Boolean(raw?.ended)||p.medal||p.losses>=MAX_LOSSES;
  p.testUsed=Boolean(raw?.testUsed);
  p.history=Array.isArray(raw?.history)?raw.history.filter(h=>Number.isInteger(h.wave)&&h.wave>0).slice(-12):[];
  return p;
 }
 // Exactly +20% relative to V13.4 PvE. Do not multiply by the new Endless
 // +25% boost: both difficulty changes are independent of one another.
 function difficulty(wave){const n=waveNumber(wave);return ENDLESS.baseDifficulty(n)*(1.25+.015*(n-1))*1.35*1.20;}
 // Unlock enemy formation, stars and gear about 40% faster than Endless.
 function developmentWave(wave){return 1+Math.floor((waveNumber(wave)-1)*1.4);}
 // Rough threat valuation for the 30 approved archetypes. Support and summoned
 // units have utility that their raw attack statistic alone does not capture.
 const definitions=()=>new Map((root.ELE_CORE?.units||[]).map(u=>[u.id,u]));
 function threat(enemy,byId){
  const u=byId.get(enemy.type);
  if(!u)return 1;
  const base=u.stats.hp*.10+u.stats.attack*.92+u.stats.armor*1.6+(u.buyPrice||0)*1.5;
  const utility=u.role==='summoner'?25:u.role==='healer'||u.role==='buffer'?18:0;
  return (base+utility)*(1+.48*enemy.stars);
 }
 function wavePlan(wave,seed,unitIds,itemDefinitions){
  const n=waveNumber(wave),advanced=developmentWave(n);
  const base=ENDLESS.wavePlan(advanced,seed,unitIds,itemDefinitions);
  // New PvE runs have a different seed, so their opponents are genuinely new.
  // A loss keeps both the seed and current wave, reproducing this exact plan.
  const rng=ENDLESS.randomFor((Number(seed)>>>0)^0xa79bc64d,n);
  const pool=Array.from(new Set((unitIds||[]).filter(Boolean)));
  const available=[...pool];
  const enemies=base.enemies.map(enemy=>{
   if(!available.length)available.push(...pool);
   const index=Math.floor(rng()*available.length);
   return {...enemy,type:available.splice(index,1)[0]||enemy.type,stars:0,items:{...enemy.items}};
  });
  // Redistribute exactly the same total star levels, but allow elite squads:
  // a 3-star captain with 0/1-star troops instead of equal ranks each time.
  // The aggregate star-based combat multiplier remains equal to the base plan.
  let starBudget=base.enemies.reduce((sum,e)=>sum+e.stars,0);
  const elite=enemies.length?Math.floor(rng()*enemies.length):0;
  while(starBudget>0&&enemies.length){
   const candidates=enemies.map((e,i)=>e.stars<5?i:-1).filter(i=>i>=0);
   if(!candidates.length)break;
   const focusElite=rng()<.62&&enemies[elite].stars<5;
   const chosen=focusElite?elite:candidates[Math.floor(rng()*candidates.length)];
   enemies[chosen].stars++;starBudget--;
  }
  // Keep the overall wave threat close to its fixed difficulty budget even
  // when the draw contains rare heavy hitters or unusually light squads.
  const byId=definitions();
  const originalThreat=base.enemies.reduce((sum,e)=>sum+threat(e,byId),0);
  const drawnThreat=enemies.reduce((sum,e)=>sum+threat(e,byId),0);
  const correction=byId.size&&drawnThreat?Math.max(.82,Math.min(1.22,originalThreat/drawnThreat)):1;
  return {...base,enemies,wave:n,developmentWave:advanced,multiplier:difficulty(n)*correction,goldWin:ENDLESS.rewardGold(n,true),goldLoss:ENDLESS.rewardGold(n,false)};
 }
 function resolveWave(progress,wave,won){
  const p=restoreProgress(progress);
  if(p.ended)return {progress:p,gold:0,advanced:false,ended:true,medalAwarded:false};
  const n=waveNumber(wave),gold=ENDLESS.rewardGold(n,Boolean(won));
  p.highestReached=Math.max(p.highestReached,n);
  if(won){p.wins++;p.trophies=p.wins;p.pendingNext=n+1;}
  else{p.losses=Math.min(MAX_LOSSES,p.losses+1);p.pendingNext=0;}
  const medalAwarded=Boolean(won)&&p.wins===TARGET_WINS;
  p.medal=p.wins>=TARGET_WINS;p.ended=p.medal||p.losses>=MAX_LOSSES;
  p.history.push({wave:n,result:won?'win':'loss',gold});p.history=p.history.slice(-12);
  return {progress:p,gold,advanced:Boolean(won)&&!p.ended,ended:p.ended,medalAwarded,nextWave:won?n+1:n};
 }
 function score(progress){const p=restoreProgress(progress);return {wins:p.wins,trophies:p.trophies,losses:p.losses,highestReached:p.highestReached,medal:p.medal,testUsed:p.testUsed};}
 const api=Object.freeze({TARGET_WINS,MAX_LOSSES,createProgress,restoreProgress,difficulty,developmentWave,wavePlan,resolveWave,score});
 root.EL_PVE=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
