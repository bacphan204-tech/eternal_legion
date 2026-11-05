/* Eternal Legion V13.6 — independent, infinite Boss expedition.
 * Ten-wave chapters; the last encounter of each chapter contains one giant
 * canonical hero. Roster, enemy budget and checkpoints are deterministic.
 */
((root)=>{'use strict';
 const ENDLESS=root.EL_ENDLESS,PVE=root.EL_PVE;
 if(!ENDLESS||!PVE)throw new Error('Boss mode requires Endless and PvE rules');
 const nWave=n=>Math.max(1,Math.floor(Number(n)||1));
 const nZero=n=>Math.max(0,Math.floor(Number(n)||0));
 const bossWave=n=>nWave(n)%10===0;
 const bossNumber=n=>Math.ceil(nWave(n)/10);
 const checkpointStart=n=>Math.floor((nWave(n)-1)/10)*10+1;
 const difficulty=n=>PVE.difficulty(n)*1.10;
 function createProgress(seed){return {seed:(Number(seed)>>>0)||20261104,wins:0,losses:0,chapterLosses:0,bossesDefeated:0,highestReached:1,checkpointWave:1,pendingNext:0,ended:false,testUsed:false,history:[]};}
 function restoreProgress(raw){const p=createProgress(raw?.seed);p.wins=nZero(raw?.wins);p.losses=nZero(raw?.losses);p.chapterLosses=nZero(raw?.chapterLosses);p.bossesDefeated=nZero(raw?.bossesDefeated);p.highestReached=nWave(raw?.highestReached);p.checkpointWave=checkpointStart(raw?.checkpointWave);p.pendingNext=nZero(raw?.pendingNext);p.testUsed=Boolean(raw?.testUsed);p.history=Array.isArray(raw?.history)?raw.history.filter(x=>Number.isInteger(x.wave)&&x.wave>0).slice(-20):[];return p;}
 function bossType(number,seed,unitIds){
  const pool=[...new Set((unitIds||[]).filter(Boolean))];if(!pool.length)return null;
  const waveIndex=nWave(number)-1,cycle=Math.floor(waveIndex/pool.length),index=waveIndex%pool.length;
  const rng=ENDLESS.randomFor((Number(seed)>>>0)^0xb055c0de,cycle+1);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool[index];
 }
 function threat(enemy,byId){const u=byId.get(enemy.type);if(!u)return 1;
  const stars=nZero(enemy.stars),base=u.stats.hp*.10+u.stats.attack*.92+u.stats.armor*1.6+(u.buyPrice||0)*1.5;
  const utility=u.role==='summoner'?25:u.role==='healer'||u.role==='buffer'?18:0;
  return (base+utility)*(1+.48*stars);
 }
 function wavePlan(wave,seed,unitIds,itemDefinitions){
  const n=nWave(wave),base=PVE.wavePlan(n,seed,unitIds,itemDefinitions);
  if(!bossWave(n))return {...base,mode:'boss',wave:n,multiplier:base.multiplier*1.10,boss:false};
  const type=bossType(bossNumber(n),seed,unitIds),rng=ENDLESS.randomFor((Number(seed)>>>0)^0xb055a11,n);
  const byId=new Map((root.ELE_CORE?.units||[]).map(u=>[u.id,u]));
  const budget=base.enemies.reduce((s,e)=>s+threat(e,byId),0);
  // A large boss replaces most enemies. One or two escorts keep the threat
  // varied while staying inside the same aggregate PvE-derived power budget.
  const escorts=base.enemies.filter(e=>e.type!==type).slice(0,base.enemies.length>=6?2:1).map((e,i)=>({...e,c:11+i*3,r:3+i*9}));
  const escortThreat=escorts.reduce((s,e)=>s+threat(e,byId),0);
  const bossBase={type:type||base.enemies[0]?.type,c:13,r:8,stars:0,items:{weapon:null,armor:null,charm:null}};
  const variation=.955+rng()*.09; // hero lottery: close to the 10%-harder target
  // Do not impose a low multiplier cap: late 100+ waves would otherwise
  // produce bosses far weaker than the same-wave PvE team.
  const bossPower=Math.max(1,Math.min(100000,((budget-escortThreat)*variation)/Math.max(1,threat(bossBase,byId))));
  const skills=['stun','poison','burn','shockwave'];
  const skill=skills[Math.floor(rng()*skills.length)];
  return {...base,mode:'boss',boss:true,wave:n,multiplier:base.multiplier*1.10,
   enemies:[...escorts,{...bossBase,isBoss:true,bossPower,bossSkill:skill,bossOrdinal:bossNumber(n)}],
   nominalThreat:budget,nominalBossPower:bossPower,bossType:bossBase.type};
 }
 function resolveWave(progress,wave,won){const p=restoreProgress(progress),n=nWave(wave),boss=bossWave(n);
  p.highestReached=Math.max(p.highestReached,n);
  if(won){p.wins++;if(boss){p.bossesDefeated++;p.checkpointWave=n+1;p.chapterLosses=0;}p.pendingNext=n+1;}
  else{p.losses++;p.chapterLosses++;p.pendingNext=0;}
  // Normal rounds are retried in place with 50% reward. The boss battle
  // or a sixth defeat in one ten-wave chapter restores the saved checkpoint.
  const restarted=!won&&(boss||p.chapterLosses>5);
  const lossesInChapter=p.chapterLosses;
  if(restarted){p.checkpointWave=checkpointStart(n);p.chapterLosses=0;}
  p.history.push({wave:n,result:won?'win':'loss',boss:boss&&Boolean(won)});p.history=p.history.slice(-20);
  return {progress:p,advanced:Boolean(won),bossDefeated:boss&&Boolean(won),restarted,lossesInChapter,nextWave:won?n+1:restarted?checkpointStart(n):n,gold:won?ENDLESS.rewardGold(n,true):restarted?0:ENDLESS.rewardGold(n,false),ended:false};
 }
 function score(progress){const p=restoreProgress(progress);return {bosses:p.bossesDefeated,highestReached:p.highestReached,wins:p.wins,losses:p.losses,testUsed:p.testUsed};}
 const api=Object.freeze({createProgress,restoreProgress,bossWave,bossNumber,checkpointStart,bossType,difficulty,wavePlan,resolveWave,score,threat});
 root.EL_BOSS=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
