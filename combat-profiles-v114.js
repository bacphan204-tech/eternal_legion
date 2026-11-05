/* Eternal Legion 11.4.0 / Milestone 1: combat identity and range AI.
 * Approved character/item artwork and crafting data are not modified here.
 * Skill declarations are design contracts: the ability executor arrives in M2.
 */
(function (root) {
  'use strict';
  const BOARD_SIZE = 16;
  const p = (id, range, interval, speed, targeting, attackFx, skill, supportRange = 0) => ({
    id, attackRange: range, attackIntervalMs: interval, moveSpeed: speed,
    targeting, attackFx, skill: Object.freeze(skill), supportRange
  });
  const profiles = [
    p('swordsman',1,1450,1.05,'nearest','steel-slash',
      {name:'Thế Kiếm Phản Công',kind:'riposte',trigger:'after_4_hits',damagePct:75,cooldownMs:0}),
    p('shieldwarden',1,1700,.77,'nearest','shield-bash',
      {name:'Bức Tường Khiên',kind:'none',trigger:'passive',note:'Lính cơ bản: chống chịu cao, không buff, không đánh lan.'}),
    p('pikeman',2,1780,.88,'nearest','long-spear-thrust',
      {name:'Chặn Xung Phong',kind:'stun',trigger:'on_hit_charging',chancePct:40,durationMs:1000,cooldownMs:5000}),
    p('berserker',1,1320,1.25,'lowest_hp','double-axe-frenzy',
      {name:'Cuồng Nộ Huyết Chiến',kind:'self_haste',trigger:'low_hp',perMissingHpPct:20,hastePct:8,maxHastePct:32}),
    p('longbow-ranger',7,1370,1.15,'nearest','longbow-draw-arrow',
      {name:'Tam Tiễn Sao Băng',kind:'pierce',trigger:'every_3_attacks',bonusDamagePct:60,secondaryDamagePct:35}),
    p('crossbow-sentinel',6,1900,.87,'highest_armor','heavy-bolt-armor-break',
      {name:'Nỏ Xuyên Thiết',kind:'armor_break',trigger:'on_hit',armorReduction:4,durationMs:4000,maxStacks:3}),
    p('falcon-sniper',7,2850,.9,'lowest_hp','sniper-aim-penetration',
      {name:'Phán Quyết Tầm Xa',kind:'execute',trigger:'on_hit',hpThresholdPct:35,bonusDamagePct:45}),
    p('bombardier',6,2450,.72,'cluster','cannon-shell-explosion',
      {name:'Đại Bác Phân Mảnh',kind:'splash',trigger:'on_hit',radiusTiles:1,adjacentDamagePct:50}),
    p('ember-adept',5,1760,.96,'cluster','ember-sigil-fireball',
      {name:'Hỏa Ấn Bùng Cháy',kind:'splash_burn',trigger:'on_hit',radiusTiles:1,adjacentDamagePct:50,burnHpPctPerSec:1.5,durationMs:3000}),
    p('frost-weaver',5,1950,.92,'nearest','icicle-blue-frost',
      {name:'Sương Khóa Chân',kind:'slow',trigger:'on_hit',chancePct:30,slowPct:30,durationMs:2000,freezeChancePct:20,freezeDurationMs:2000,freezeCooldownMs:8000}),
    p('storm-caller',5,2100,.84,'cluster','lightning-chain',
      {name:'Sét Xích Thiên Lôi',kind:'chain',trigger:'on_attack',cooldownMs:7000,maxTargets:3,bounceReductionPct:25}),
    p('void-arcanist',5,2550,.91,'lowest_hp','violet-void-orb',
      {name:'Hư Linh Nhãn',kind:'summon_only',trigger:'on_spawn',note:'Đã có Hư Linh Nhãn V10; không thêm debuff.'}),
    p('dawn-cleric',5,2000,.88,'nearest','golden-light-bolt',
      {name:'Ánh Sáng Hồi Phục',kind:'heal',trigger:'periodic',cooldownMs:4000,healFlat:75,priority:'lowest_hp_ratio'},4),
    p('standard-bearer',1,1800,.92,'nearest','banner-halberd',
      {name:'Hiệu Lệnh Tiến Quân',kind:'aura_haste',trigger:'aura',radiusTiles:3,attackSpeedPct:12},3),
    p('grove-warden',5,2050,.76,'nearest','root-spirit-seed',
      {name:'Rễ Cây Hộ Mệnh',kind:'ally_shield',trigger:'periodic',cooldownMs:5000,shieldFlat:85,durationMs:4000,priority:'frontline_lowest_shield'},4),
    p('chrono-sage',5,2300,.86,'nearest','time-sand-shard',
      {name:'Gia Tốc Thời Khắc',kind:'ally_haste',trigger:'periodic',cooldownMs:8000,durationMs:4000,attackSpeedPct:20,maxTargets:2},4),
    p('shadowblade',1,1200,1.65,'backline','shadow-needle-blink',
      {name:'Bước Qua Bóng',kind:'blink',trigger:'on_spawn',cooldownMs:5000,priority:'backline'}),
    p('pathfinder',6,1400,1.48,'nearest','ranger-trap-arrow',
      {name:'Bẫy Chân Thợ Săn',kind:'root',trigger:'on_hit',cooldownMs:7000,durationMs:1200}),
    p('alchemist',5,1850,.95,'nearest','dual-potion-orange-green',
      {name:'Độc Dược & Sinh Lực',kind:'poison_lifesteal_buff',trigger:'alternating',poisonHpPctPer2Sec:1,durationMs:4000,lifestealPct:20,buffDurationMs:5000,buffCooldownMs:8000},4),
    p('mechanist',5,2100,.75,'nearest','clockwork-bolt',
      {name:'Drone Bánh Răng',kind:'summon_only',trigger:'on_spawn',note:'Đã triệu hồi Drone V10; chỉ đánh thường.'}),
    p('bonecaller',4,2250,.83,'lowest_hp','blood-rune-dart',
      {name:'Huyết Ấn Hút Sinh Lực',kind:'lifesteal',trigger:'on_hit',lifestealPct:12,note:'Không phải một trong năm chủ thể triệu hồi V10.'}),
    p('beastkeeper',3,1500,1.02,'nearest','wolf-fang-whistle',
      {name:'Sói Trắng Non',kind:'summon_only',trigger:'on_spawn',note:'Đã có sói V10; không thêm hiệu ứng.'}),
    p('stone-golem',1,2350,.5,'nearest','heavy-stone-fist',
      {name:'Thạch Tượng Phòng Ngự',kind:'none',trigger:'passive',note:'Máu/giáp rất cao, công chậm và yếu, không buff.'}),
    p('swarm-binder',4,1800,1,'nearest','spectral-insect-launch',
      {name:'Linh Trùng Chiến',kind:'summon_only',trigger:'on_spawn',note:'Đã có Linh Trùng V10; đòn thường phóng trùng.'}),
    p('sun-lancer',2,1650,1.12,'nearest','electric-lance-thrust',
      {name:'Lôi Thương Xung Kích',kind:'line_pierce',trigger:'on_attack',cooldownMs:6500,secondaryDamagePct:50}),
    p('moon-duelist',1,1180,1.58,'lowest_hp','twin-blade-cross',
      {name:'Song Đao Ảnh Bộ',kind:'double_strike',trigger:'every_4_attacks',secondaryDamagePct:55,critBonusPct:12}),
    p('spirit-falconer',6,1640,1.13,'lowest_hp','falcon-feather-arrow',
      {name:'Ưng Linh',kind:'summon_only',trigger:'on_spawn',note:'Đã có Ưng Linh V10; không thêm mark.'}),
    p('tide-sorceress',5,1900,.86,'cluster','cresting-water-wave',
      {name:'Bích Triều Va Đập',kind:'splash',trigger:'on_hit',radiusTiles:1,adjacentDamagePct:50,slowPct:15,durationMs:1500}),
    p('flame-templar',1,1790,.8,'nearest','holy-hammer-flame-arc',
      {name:'Thánh Hỏa Quét Khiên',kind:'cleave_shield',trigger:'every_3_attacks',maxExtraTargets:1,adjacentDamagePct:50,selfShieldMaxHpPct:10,shieldCooldownMs:8000}),
    p('night-reaper',1,1290,1.57,'backline','sand-dual-dagger-dash',
      {name:'Lốc Cát Song Đao',kind:'double_strike',trigger:'every_4_attacks',secondaryDamagePct:60,bonusVsLowHpPct:30})
  ];
  const byId = Object.freeze(Object.fromEntries(profiles.map(v => [v.id, Object.freeze(v)])));
  const dist = (a,b) => Math.max(Math.abs(a.c-b.c),Math.abs(a.r-b.r));
  const euclid = (a,b) => Math.hypot(a.c-b.c,a.r-b.r);
  const alive = u => u && u.hp > 0 && Number.isFinite(u.c) && Number.isFinite(u.r);
  const sameId = a => Number.isFinite(a.uid) ? a.uid : 0;
  function selectTarget(actor, opponents, range = actor.range) {
    let candidates = opponents.filter(alive);
    if (!candidates.length) return null;
    const inRange = candidates.filter(v=>dist(actor,v) <= range + 0.05);
    if (inRange.length) candidates = inRange; // Fire first, never chase a preferred target past a hittable foe.
    const rule = actor.targeting || byId[actor.type]?.targeting || 'nearest';
    const cluster = v => opponents.filter(e=>alive(e)&&dist(e,v)<=1&&e.uid!==v.uid).length;
    const score = v => {
      const d=dist(actor,v), ratio=v.hp/Math.max(1,v.maxHp||v.hp), armor=v.def||0;
      if (rule==='lowest_hp') return ratio*9+d*.08;
      if (rule==='highest_armor') return -armor*.12+d*.5;
      if (rule==='cluster') return -cluster(v)*3+d*.33;
      if (rule==='backline') return ((v.range||1)>3?-10:0)+d*.32;
      return d;
    };
    return candidates.sort((a,b)=>score(a)-score(b)||euclid(actor,a)-euclid(actor,b)||sameId(a)-sameId(b))[0];
  }
  function selectSupportTarget(actor, allies, supportRange, kind='heal') {
    const candidates = allies.filter(v=>alive(v)&&dist(actor,v)<=supportRange+.05);
    if (!candidates.length) return null;
    if (kind==='heal') return candidates.filter(v=>v.hp<v.maxHp*.95)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||sameId(a)-sameId(b))[0]||null;
    if (kind==='shield') return candidates.sort((a,b)=>(a.ward||0)-(b.ward||0)||sameId(a)-sameId(b))[0];
    return candidates.sort((a,b)=>dist(actor,a)-dist(actor,b)||sameId(a)-sameId(b))[0];
  }
  function advance(actor,target,units,dt) {
    const current=dist(actor,target),range=actor.range||1;
    if (current<=range+.02 || !Number.isFinite(dt) || dt<=0 || !actor.step) return null;
    const velocity=Math.min((actor.step||0)*dt,Math.max(0,current-range+.06));
    if (velocity<.0001) return null;
    const heading=Math.atan2(target.r-actor.r,target.c-actor.c);
    const occupied=units.filter(v=>alive(v)&&v.uid!==actor.uid&&v.uid!==target.uid);
    let best=null;
    for (const offset of [0,-.35,.35,-.7,.7,-1.15,1.15,-1.57,1.57]) {
      const a=heading+offset,c=Math.max(0,Math.min(BOARD_SIZE-1,actor.c+Math.cos(a)*velocity));
      const r=Math.max(0,Math.min(BOARD_SIZE-1,actor.r+Math.sin(a)*velocity));
      const next={c,r},progress=current-dist(next,target);
      if (progress < .0001) continue;
      if (occupied.some(other=>euclid(next,other)<.42)) continue;
      let penalty=0;
      for (const other of occupied) {const separation=euclid(next,other);
        if (separation<.58) penalty+=(.58-separation)*10;
      }
      const targetGap=euclid(next,target);
      if (targetGap<.62) penalty+=(.62-targetGap)*12;
      const score=dist(next,target)+penalty+Math.abs(offset)*.025;
      if (!best||score<best.score) best={c,r,score};
    }
    return best?{c:best.c,r:best.r,moving:true,facing:heading}:null;
  }
  function validateRoster(roster) {
    const ids=roster.map(u=>u.id);
    const missing=ids.filter(id=>!byId[id]);
    const extras=Object.keys(byId).filter(id=>!ids.includes(id));
    return {ok:roster.length===30&&!missing.length&&!extras.length&&new Set(ids).size===30,
      missing,extras,count:profiles.length};
  }
  const api=Object.freeze({BOARD_SIZE,profiles:Object.freeze(profiles),byId,dist,selectTarget,selectSupportTarget,advance,validateRoster});
  root.EL_COMBAT=api;
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
