/* Eternal Legion V12.6 — two independent audio buses, approved cues, 5-minute BGM rotation.
 * Uses local OGG assets. No sound is started until the player enters or adjusts settings.
 */
((root) => {
  'use strict';
  const AudioClass = root.Audio;
  const STORAGE_KEY = 'eternal_legion_audio_v126';
  const ASSET_ROOT = 'audio-preview-v126/';
  const ROTATE_MS = 5 * 60 * 1000;
  const MUSIC = ['MUSIC-MENU', 'MUSIC-BATTLE'];
  const APPROVED = Object.freeze(['ARROW_HIT','BOW','BUY','CANNON','DEPLOY','EQUIP','FIRE_BOOM','FORGE','HIT','ICE','LASER','LIGHTNING','MUSIC-BATTLE','MUSIC-MENU','RECALL','REROLL','SUMMON','SWORD','UNEQUIP','WATER','WINGS']);
  const VALID = new Set([...APPROVED, 'MERGE','START','VICTORY','DEFEAT','FIRE_CAST','SHADOW','POISON','HEAL','SHIELD','TIME','WOLF_BITE','WOLF_HOWL','DEATH','PET_FADE']);
  const DEFAULT = Object.freeze({musicEnabled:true,sfxEnabled:true,musicVolume:22,sfxVolume:68});
  const stored = (() => {try{return JSON.parse(root.localStorage?.getItem(STORAGE_KEY) || 'null')}catch(_){return null}})();
  const state = {...DEFAULT};
  if (stored && typeof stored === 'object') {
    for (const key of ['musicEnabled','sfxEnabled']) if(typeof stored[key]==='boolean')state[key]=stored[key];
    for (const key of ['musicVolume','sfxVolume']) if(Number.isFinite(stored[key]))state[key]=Math.max(0,Math.min(100,Math.round(stored[key])));
  }
  let started=false,scene='menu',musicIndex=0,musicStartedAt=0,switchTimer=null,fadeTimer=null;
  const tracks=[null,null],recent=new Map(),active=new Set(),templates=new Map();
  function remember(){try{root.localStorage?.setItem(STORAGE_KEY,JSON.stringify(state))}catch(_){}}
  function musicGain(){return state.musicEnabled?state.musicVolume/100:0}
  function sfxGain(){return state.sfxEnabled?state.sfxVolume/100:0}
  function createTrack(index){
    if (!AudioClass)return null;
    const a=new AudioClass(ASSET_ROOT+MUSIC[index]+'.ogg');
    a.preload='auto';a.loop=true;a.volume=musicGain();return a;
  }
  function ensureTracks(){for(let i=0;i<2;i++)if(!tracks[i])tracks[i]=createTrack(i)}
  function attemptPlay(a){if(!a)return;try{const p=a.play();if(p&&typeof p.catch==='function')p.catch(()=>{});}catch(_){}}
  function clearTransitions(){if(switchTimer!==null)clearTimeout(switchTimer);switchTimer=null;if(fadeTimer!==null)clearInterval(fadeTimer);fadeTimer=null}
  function beginTrack(index,resetClock=true){
    if (!started||!state.musicEnabled||!AudioClass)return;
    ensureTracks();const t=tracks[index];if(!t)return;
    for(let i=0;i<2;i++){if(i!==index&&tracks[i]){tracks[i].pause();tracks[i].currentTime=0}}
    t.volume=musicGain();attemptPlay(t);
    musicIndex=index;
    if(resetClock)musicStartedAt=Date.now();
    clearTransitions();
    // 120s composition loops within each 300s slot; change songs at 5min, not each track end.
    switchTimer=setTimeout(rotate,Math.max(20,ROTATE_MS-(Date.now()-musicStartedAt)));
  }
  function rotate(){
    if(!started||!state.musicEnabled)return;
    ensureTracks();const previous=tracks[musicIndex],nextIndex=1-musicIndex,next=tracks[nextIndex];
    clearTransitions();if(!next)return;
    next.currentTime=0;next.volume=0;attemptPlay(next);
    musicIndex=nextIndex;musicStartedAt=Date.now();
    let tick=0;const steps=12;
    fadeTimer=setInterval(()=>{
      tick++;
      const x=Math.min(1,tick/steps),level=musicGain();
      if(previous)previous.volume=Math.max(0,Math.min(1,level*(1-x)));
      next.volume=Math.max(0,Math.min(1,level*x));
      if(tick>=steps){clearInterval(fadeTimer);fadeTimer=null;if(previous){previous.pause();previous.currentTime=0}}
    },100);
    switchTimer=setTimeout(rotate,ROTATE_MS);
  }
  function syncMusic(){
    if(!started)return;
    if(!state.musicEnabled){clearTransitions();tracks.forEach(t=>t?.pause());return}
    ensureTracks();
    const current=tracks[musicIndex];if(!current)return;
    if(current.paused){musicStartedAt=Date.now();beginTrack(musicIndex)}
    else {current.volume=musicGain();if(fadeTimer===null){clearTransitions();switchTimer=setTimeout(rotate,Math.max(20,ROTATE_MS-(Date.now()-musicStartedAt)))}}
  }
  function start(){if(!AudioClass)return false;started=true;syncMusic();return true}
  function configure(partial){
    if(!partial||typeof partial!=='object')return settings();
    for(const key of ['musicEnabled','sfxEnabled'])if(typeof partial[key]==='boolean')state[key]=partial[key];
    for(const key of ['musicVolume','sfxVolume'])if(Number.isFinite(Number(partial[key]))&&partial[key]!==undefined&&partial[key]!==null&&partial[key]!=='')state[key]=Math.max(0,Math.min(100,Math.round(Number(partial[key]))));
    remember();start();syncMusic();
    for(const a of active)a.volume=sfxGain();
    return settings();
  }
  function settings(){return {...state}}
  function enable(on){configure({musicEnabled:Boolean(on),sfxEnabled:Boolean(on)});return Boolean(on)}
  function setScene(next){scene=next==='battle'?'battle':'menu'}
  const KIND_TO_FILE={
    buy:'BUY',reroll:'REROLL',equip:'EQUIP',unequip:'UNEQUIP',deploy:'DEPLOY',recall:'RECALL',forge:'FORGE',merge:'MERGE',
    'battle-start':'START',victory:'VICTORY',defeat:'DEFEAT',swordsman:'SWORD',melee:'SWORD',guardian:'HIT',archer:'BOW',
    mage:'FIRE_CAST',healer:'HEAL',heal:'HEAL',shield:'SHIELD',water:'WATER',ice:'ICE',fire:'FIRE_CAST','fire-boom':'FIRE_BOOM',
    lightning:'LIGHTNING',machine:'CANNON',shadow:'SHADOW',poison:'POISON',time:'TIME',summon:'SUMMON',wolf:'WOLF_BITE',
    death:'DEATH',hit:'HIT',bow:'BOW',wings:'WINGS',laser:'LASER',arrow:'ARROW_HIT'
  };
  function play(kind){
    if(!started||!AudioClass||!sfxGain())return false;
    const code=VALID.has(kind)?kind:KIND_TO_FILE[kind];if(!code||!VALID.has(code))return false;
    const now=Date.now(),before=recent.get(code)||0;
    if(now-before<(code==='HIT'||code==='SWORD'?115:code==='BOW'?150:210))return false;
    recent.set(code,now);
    if(code==='VICTORY'||code==='DEFEAT'){
      // The result fanfare must not be buried by the final burst of weapon hits.
      for(const a of active){a.pause();try{a.currentTime=0}catch(_){};active.delete(a)}
    }
    if(active.size>=13)return false; // Avoid an unreadable wall of sound during combat.
    let prototype=templates.get(code);if(!prototype){prototype=new AudioClass(ASSET_ROOT+code+'.ogg');prototype.preload='auto';templates.set(code,prototype)}
    const a=typeof prototype.cloneNode==='function'?prototype.cloneNode(true):new AudioClass(ASSET_ROOT+code+'.ogg');
    a.volume=sfxGain();a.preload='auto';active.add(a);
    const cleanup=()=>{active.delete(a);a.onended=null;a.onerror=null};
    a.onended=cleanup;a.onerror=cleanup;
    try{const p=a.play();if(p&&typeof p.catch==='function')p.catch(cleanup)}catch(_){cleanup();return false}
    return true;
  }
  const SKILL_CODES={
    'tide-sorceress':'WATER','chrono-sage':'TIME','clockwork-sage':'TIME','time-weaver':'TIME',
    mechanist:'LASER',beastkeeper:'WOLF_BITE','swarm-binder':'POISON','spirit-falconer':'WINGS',
    'void-arcanist':'SHADOW','flame-artillerist':'FIRE_BOOM','storm-lancer':'LIGHTNING',
    'grove-warden':'SHIELD','sunrise-cleric':'HEAL','frost-weaver':'ICE',
    'crossbow-sentinel':'BOW',bombardier:'CANNON','storm-caller':'LIGHTNING',
    'sun-lancer':'LIGHTNING','falcon-sniper':'BOW','bonecaller':'SHADOW',alchemist:'POISON'
  };
  function playSkill(unitId,action){
    if(action==='heal')return play('HEAL');
    if(unitId.includes('wolf'))return play('WOLF_BITE');
    if(unitId.includes('drone')||unitId.includes('eye'))return play('LASER');
    if(unitId.includes('hawk')||unitId.includes('falcon'))return play('WINGS');
    if(unitId.includes('summon'))return play('SUMMON');
    if(SKILL_CODES[unitId])return play(SKILL_CODES[unitId]);
    if(unitId.includes('fire')||unitId.includes('flame'))return play('FIRE_BOOM');
    if(unitId.includes('frost')||unitId.includes('ice'))return play('ICE');
    if(unitId.includes('storm')||unitId.includes('thunder'))return play('LIGHTNING');
    if(unitId.includes('shadow')||unitId.includes('void'))return play('SHADOW');
    return play('SWORD');
  }
  root.EL_AUDIO=Object.freeze({start,configure,settings,enable,setScene,play,playSkill,
    isEnabled:()=>started&&(state.musicEnabled||state.sfxEnabled),scene:()=>scene,
    approved:APPROVED,rotationMs:ROTATE_MS});
})(typeof window!=='undefined'?window:globalThis);
