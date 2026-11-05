/* Eternal Legion V12.1 M2: all thirty approved-reference heroes, including five final summoners.
 * Six full-body painted poses per hero, laid out in three columns x two rows.
 * Pure frame selection makes the visual timeline separately testable. */
((root)=>{'use strict';
 const HEROES=Object.freeze({
  // V11.8 alpha-extracted versions. Original V115/V117 approved source sheets remain intact.
  shieldwarden:{atlas:'animations-v118/shieldwarden.png',attack:'shield-bash',death:'fall'},
  swordsman:{atlas:'animations-v118/swordsman.png',attack:'sword-slash',death:'fall'},
  'longbow-ranger':{atlas:'animations-v118/longbow-ranger.png',attack:'arrow-pierce',death:'fall'},
  'ember-adept':{atlas:'animations-v118/ember-adept.png',attack:'flame-burst',death:'fall'},
  'dawn-cleric':{atlas:'animations-v118/dawn-cleric.png',attack:'dawn-bolt',heal:'sunrise-heal',death:'fall'},
  pikeman:{atlas:'animations-v118/pikeman.png',attack:'azure-spear-lunge',death:'fall'},
  berserker:{atlas:'animations-v118/berserker.png',attack:'great-axe-smash',death:'fall'},
  'frost-weaver':{atlas:'animations-v118/frost-weaver.png',attack:'crystal-ice-lance',death:'fall'},
  alchemist:{atlas:'animations-v118/alchemist.png',attack:'orange-flask',heal:'green-tonic',death:'fall'},
  'grove-warden':{atlas:'animations-v118/grove-warden.png',attack:'thorn-seed',heal:'forest-shield',death:'fall'},
  // V11.8 review batch 3: deliberately excludes all five summoner owners.
  'crossbow-sentinel':{atlas:'animations-v118/crossbow-sentinel.png',attack:'heavy-bolt',death:'fall'},
  bombardier:{atlas:'animations-v118/bombardier.png',attack:'cannon-shot',death:'fall'},
  'storm-caller':{atlas:'animations-v118/storm-caller.png',attack:'chain-lightning',death:'fall'},
  'chrono-sage':{atlas:'animations-v118/chrono-sage.png',attack:'time-shard',heal:'time-aura',death:'fall'},
  shadowblade:{atlas:'animations-v118/shadowblade.png',attack:'dual-dagger-dash',death:'fall'},
  // Batch 4: five ordinary soldiers; reserve the five summon owners until batch 6.
  'falcon-sniper':{atlas:'animations-v119/falcon-sniper.png',attack:'eagle-sniper-shot',death:'fall'},
  'standard-bearer':{atlas:'animations-v119/standard-bearer.png',attack:'five-card-command',death:'fall'},
  'stone-golem':{atlas:'animations-v119/stone-golem.png',attack:'stone-fist-slam',death:'fall'},
  'tide-sorceress':{atlas:'animations-v119/tide-sorceress.png',attack:'volumetric-wave',death:'fall'},
  'flame-templar':{atlas:'animations-v119/flame-templar.png',attack:'burning-hammer',death:'fall'},
  // Batch 5: all remaining ordinary soldiers; the five V10 summon owners are postponed.
  pathfinder:{atlas:'animations-v120/pathfinder.png',attack:'hunter-arrow-trap',death:'fall'},
  bonecaller:{atlas:'animations-v120/bonecaller.png',attack:'blood-ruby-spell',death:'fall'},
  'sun-lancer':{atlas:'animations-v120/sun-lancer.png',attack:'electrical-spear-thrust',death:'fall'},
  'moon-duelist':{atlas:'animations-v120/moon-duelist.png',attack:'violet-two-blades',death:'fall'},
  'night-reaper':{atlas:'animations-v120/night-reaper.png',attack:'desert-paired-daggers',death:'fall'},
  // Batch 6: the five canonical V10 summon owners. Preserve their approved idle portraits.
  beastkeeper:{atlas:'animations-v121/beastkeeper.png',attack:'wolf-fang-signal',death:'fall'},
  'void-arcanist':{atlas:'animations-v121/void-arcanist.png',attack:'abyssal-eye-shot',death:'fall'},
  'swarm-binder':{atlas:'animations-v121/swarm-binder.png',attack:'venom-wasp-dart',death:'fall'},
  'spirit-falconer':{atlas:'animations-v121/spirit-falconer.png',attack:'spirit-feather-lance',death:'fall'},
  mechanist:{atlas:'animations-v121/mechanist.png',attack:'clockwork-staff-bolt',death:'fall'}
 });
 const CELL=512,COLS=3,DEATH_MS=1600;
 // Minions use only four small poses: move1, move2, attack, fall/dissolve.
 // Generated 2x2 sheets are 1254x1254; cell dimensions derive from the bitmap.
 const MINIONS=Object.freeze({
  'summon-wolf':{atlas:'summon-motion-v121/summon-wolf.png',flying:false,attack:'fang-bite'},
  'summon-void-eye':{atlas:'summon-motion-v121/summon-void-eye.png',flying:true,attack:'iris-ray'},
  'summon-beetle':{atlas:'summon-motion-v121/summon-beetle.png',flying:false,attack:'mandible-bite'},
  'summon-spirit-hawk':{atlas:'summon-motion-v121/summon-spirit-hawk.png',flying:true,attack:'feather-shot'},
  'summon-gear-drone':{atlas:'summon-motion-v121/summon-gear-drone.png',flying:true,attack:'crystal-laser'}
 });
 const MINION_DEATH_MS=1050;
 function minionFrameFor(u,now){
  if(!MINIONS[u.type])return -1;
  if(u.hp<=0)return u.deathVisualAt===undefined?-1:3;
  if(u.action&&now-u.action.at>=0&&now-u.action.at<u.action.duration)return 2;
  if(u.hitFlash>0)return 1;
  return Math.floor((u.walkPhase||now*4)/2)%2;
 }
 const actionPose=(kind,elapsed,duration)=>{
  if(elapsed<0||elapsed>=duration)return -1;
  const fraction=elapsed/duration;
  if(kind==='heal')return fraction<.34?2:fraction<.66?4:3;
  return fraction<.32?2:fraction<.69?3:4;
 };
 function frameFor(u,now){
  if(!HEROES[u.type])return -1;
  if(u.hp<=0)return u.deathVisualAt===undefined?-1:5;
  if(u.action){const frame=actionPose(u.action.kind,now-u.action.at,u.action.duration);if(frame>=0)return frame;}
  if(u.hitFlash>0)return 4; // short painted recoil pose after a hit, if not already striking
  if(u.moving)return Math.floor((u.walkPhase||0)/2.4)%2;
  return -1; // keep the ORIGINAL approved art for idle
 }
 const deathOpacity=(elapsed)=>Math.max(0,Math.min(1,(DEATH_MS/1000-elapsed)/.92));
 root.EL_MOTION=Object.freeze({HEROES,MINIONS,CELL,COLS,DEATH_MS,MINION_DEATH_MS,actionPose,frameFor,minionFrameFor,deathOpacity});
})(typeof window!=='undefined'?window:globalThis);
