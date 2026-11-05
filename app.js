(()=>{'use strict';
const A='assets/';const FULL=window.ELE_CORE||{units:[],items:[],unitRecipes:[],itemRecipes:[]};const COMBAT=window.EL_COMBAT;const STATS=window.EL_STATS;const MOTION=window.EL_MOTION;const VFX=window.EL_VFX;const VFX3D=window.EL_VFX3D;const STATUS=window.EL_STATUS;const LUCK=window.EL_LUCK;const ENDLESS=window.EL_ENDLESS;const PVE=window.EL_PVE;const BOSS=window.EL_BOSS;const UI=window.EL_UI_V137;const SHOP=window.EL_SHOP_PROGRESS;const assetURL=(name)=>window.__assetMap?.[name]||(A+name);
// V9 only: 30 canonical troops; 95 canonical items; 65 recipes. No hybrid forms.
const TYPES=[]; const ITEMS=[]; const CRAFTED=[]; const FORGE_RECIPES=[];
const APPROVED_ITEM_ART=window.EL_ART.items;
const imageOfItem=id=>assetURL(APPROVED_ITEM_ART[id]||'art_pending_item.svg');
const ALL_ITEMS=[];
// V9: use new reduced roster. Nonapproved art stays an explicit placeholder.
const artRole=u=>u.role==='tank'?'guardian':u.role==='healer'||u.role==='buffer'?'healer':u.role==='marksman'||u.role==='artillery'?'archer':u.attackType==='magic'||u.role==='mage'||u.role==='controller'?'mage':'swordsman';
const BATCH2_ABILITIES={
 pikeman:'Trường thương tầm 2 ô. Mũi đâm có thể choáng 1 giây kẻ địch đang lao tới (40%, hồi 5 giây). Hoạt ảnh đâm và mũi thương cyan riêng.',
 berserker:'Bổ rìu 1 ô. Cứ mỗi 20% máu mất tăng 8% tốc đánh, tối đa 32%. Ấn xanh ở chân hiện khi cuồng nộ.',
 'frost-weaver':'Phóng mũi băng pha lê tầm 5 ô. 30% làm chậm 2 giây; 20% đóng băng 2 giây, hồi kích hoạt 8 giây. Lớp băng bao quanh mục tiêu.',
 alchemist:'Ném bình thủy tinh độc cam tầm 5 ô; độc gây sát thương theo thời gian. Mỗi 8 giây ném bình xanh cho đồng minh ở tầm 4, tăng 20% hút máu trong 5 giây.',
 'grove-warden':'Phóng hạt gai tầm 5 ô. Mỗi 5 giây giơ trượng triệu lá bảo vệ đồng minh trong tầm 4, tạo khiên 85 điểm kéo dài 4 giây.'
};
const BATCH3_ABILITIES={
 'crossbow-sentinel':'Kéo dây nỏ cơ khí, bắn tên thép tầm 6 ô. Mỗi mũi trúng đích làm giảm 4 giáp trong 4 giây, cộng dồn tối đa 3 lần.',
 bombardier:'Vác pháo nòng lớn, lấy đà giật súng và bắn đạn pháo nổ tầm 6 ô. Ô chính chịu 100%, mục tiêu sát bên chịu 50% sát thương.',
 'storm-caller':'Giơ pháp trượng đánh tia sét xanh tầm 5 ô. Mỗi 7 giây, sét truyền qua tối đa 3 kẻ địch, mỗi lần nảy giảm 25% sát thương.',
 'chrono-sage':'Phóng mảnh đồng hồ tầm 5 ô. Mỗi 8 giây tạo ấn thời gian tăng 20% tốc đánh cho tối đa 2 đồng minh trong tầm 4, kéo dài 4 giây.',
 shadowblade:'Sát thủ song đao cận chiến 1 ô. Lướt xuyên bóng đến phía sau mục tiêu tuyến sau, hồi lướt 5 giây, ra đòn chém kép bằng hai đoản đao.'
};
const BATCH4_ABILITIES={
 'falcon-sniper':'Giương cung Thiên Ưng bắn tên tỉa tầm 7 ô. Mũi tên xé giáp gây thêm 45% sát thương lên mục tiêu còn dưới 35% HP.',
 'standard-bearer':'Kỳ ấn lơ lửng quanh cơ thể. Hào quang cờ hiệu tăng 12% tốc đánh cho đồng minh trong bán kính 3 ô; cận chiến tầm 1 ô.',
 'stone-golem':'Thạch tượng khổng lồ, máu và giáp cực cao, đánh cận chiến 1 ô chậm nhưng nặng. Không nhồi thêm buff không đúng vai trò.',
 'tide-sorceress':'Giơ san hô quyền trượng phóng sóng nước có khối 3D tầm 5 ô. Gây sát thương lan ô kề bên 50% và làm chậm 15% trong 1,5 giây.',
 'flame-templar':'Thánh Viêm giơ búa và khiên nặng. Mỗi đòn thứ 3 quét lửa sang một địch đứng cạnh với 50% sát thương, tự tạo khiên 10% HP (hồi 8 giây).'
};
const BATCH5_ABILITIES={
 pathfinder:'Du Hiệp kéo cung vàng, bắn mũi tên xanh tầm 6 ô. Mỗi 7 giây, mũi tên kích hoạt bẫy kim loại/gai 3D trói mục tiêu 1,2 giây.',
 bonecaller:'Tư Tế Huyết Ấn giơ pháp trượng và phóng phi tiêu hồng ngọc tầm 4 ô. Đòn đánh hút lại 12% sát thương gây ra; huyết phù hồi phục là hiệu ứng riêng.',
 'sun-lancer':'Kỵ Sĩ Lôi Đình lao áp sát và đâm lôi thương tầm 2 ô. Mỗi 6,5 giây đòn thương điện xuyên tiếp mục tiêu ở cùng đường với 50% sát thương.',
 'moon-duelist':'Ảnh Vũ Song Đao lướt nhanh, chém hai đoản đao tím cự ly 1 ô. Cứ 4 đòn tung thêm nhát chém thứ hai 55% sát thương và thêm cơ hội chí mạng.',
 'night-reaper':'Sa Mạc Song Đao xoay người cắt chéo bằng hai đoản đao đỏ-vàng tầm 1 ô. Mỗi 4 đòn có nhát thứ hai 60%; mạnh hơn khi kẻ địch dưới 50% máu.'
};
const BATCH6_ABILITIES={
 beastkeeper:'Thuần Thú cầm trường kích, ra hiệu cho Sói Trắng Non lao tới cắn mục tiêu. Linh thú chạy trên mặt đất; toàn bộ đòn và hoạt ảnh đều độc lập với chủ nhân.',
 'void-arcanist':'Pháp Sư Hư Không dùng song đoản đao dẫn năng lượng tím. Hư Linh Nhãn bay lơ lửng và phóng tia năng lượng từ con ngươi.',
 'swarm-binder':'Kết Giới Trùng giơ tay điều khiển luồng trùng xanh. Linh Trùng Chiến bò đến mục tiêu, mở càng cắn rồi ngã khi bị hạ.',
 'spirit-falconer':'Ưng Sư tung lông vũ màu lam. Ưng Linh vỗ cánh bay đến tuyến sau và phóng mũi lông vũ linh lực.',
 mechanist:'Kỹ Sư Cơ Giới dùng trượng bánh răng phát xạ viên đạn đồng. Drone Bánh Răng bay bằng cánh quạt, chiếu tia điện xanh từ mắt máy.'
};
for(const form of FULL.units){
 if(TYPES.some(x=>x.id===form.id))continue;
 const art=artRole(form),color=({guardian:'#84b5ff',healer:'#deb5fc',archer:'#a6ec9f',mage:'#f4a26e',swordsman:'#ef918d'})[art];
 const profile=COMBAT.byId[form.id];
 TYPES.push({id:form.id,name:form.name,label:form.name,role:form.group.toUpperCase()+' • '+form.role.toUpperCase(),price:form.buyPrice||0,hp:form.stats.hp,atk:form.stats.attack,def:form.stats.armor,range:profile.attackRange,supportRange:profile.supportRange,attackGap:profile.attackIntervalMs/1000,speed:profile.moveSpeed,critChance:form.stats.critChancePct,cdrPct:form.stats.cooldownReductionPct,targeting:profile.targeting,color,skill:profile.skill.name,desc:BATCH6_ABILITIES[form.id]||BATCH5_ABILITIES[form.id]||BATCH4_ABILITIES[form.id]||BATCH3_ABILITIES[form.id]||BATCH2_ABILITIES[form.id]||profile.skill.note||`Hồ sơ V11.4: tầm đánh ${profile.attackRange} ô${profile.supportRange?`, tầm hỗ trợ ${profile.supportRange} ô`:''}; kỹ năng sẽ được hoàn thiện ở M2.`,icon:'✧',skillIcons:['✧','✦','⚔','☀'],art,skillCode:form.ability.effect.code,formTier:form.formTier});
}
const statBonus=x=>STATS.formatBonus(x);
for(const it of FULL.items){
 if(ITEMS.some(x=>x.id===it.id)||CRAFTED.some(x=>x.id===it.id))continue;
 const item={id:it.id,name:it.name,slot:it.slot,label:it.slot==='weapon'?'Vũ khí':it.slot==='armor'?'Giáp':'Phụ kiện',price:it.buyPrice||(it.craftTier===2?28:0),tier:it.craftTier,bonus:statBonus(it.bonus),statBonuses:it.bonus,description:it.passive.effect.description,icon:'✦',skillCode:it.passive.effect.code};
 if(it.craftTier===1)ITEMS.push(item);else CRAFTED.push(item);
}
ALL_ITEMS.length=0;ALL_ITEMS.push(...ITEMS,...CRAFTED);
FORGE_RECIPES.length=0;
for(const r of FULL.itemRecipes)FORGE_RECIPES.push({a:r.inputs[0],b:r.inputs[1],out:r.outputId,cost:Math.max(1,Math.round(r.goldCost*.80))});
function artFor(id){return (TYPES.find(x=>x.id===id)?.art)||id;}
const canonicalUnitIds=new Set(FULL.units.map(u=>u.id));
// Shared V9.5 art map prevents the game and codex from silently displaying different figures.
function artURL(id){return summonURL(id)||assetURL(window.EL_ART.heroes[id]?.file||'art_pending_unit.svg')}
function artState(id){const e=window.EL_ART.heroes[id];return !e?'pending':e.status==='approved'?'approved':e.batch}
function artIsApproved(id){return artState(id)!=='pending'}
function combatRole(id){return SUMMON.BY_ID[id]?.role||artFor(id);}
const TYPE=Object.fromEntries(TYPES.map(t=>[t.id,t]));const ITEM=Object.fromEntries(ALL_ITEMS.map(t=>[t.id,t]));
const ITEM_MARKET_PRICE=SHOP.itemPriceMap(FULL.items,FULL.itemRecipes);
const SUMMON=window.ELS10;
for(const def of Object.values(SUMMON.BY_ID))TYPE[def.id]={id:def.id,name:def.name,role:'TRIỆU HỒI',skill:def.description,skillIcons:['✦','✧'],desc:def.description};
function summonURL(id){const d=SUMMON.BY_ID[id];return d?assetURL(d.file):null}

let uid=0;const makeUnit=(type,c=null,r=null,team='blue')=>({uid:++uid,type,stars:0,items:{weapon:null,armor:null,charm:null},c,r,team});
// V13.4: each new expedition draws a different, role-balanced starting duo.
// Retained rosters are never re-rolled when switching modes or loading saves.
function makeStarterUnits(previousTypes=[]){
 const front=TYPES.filter(t=>t.art==='guardian'||t.art==='swordsman');
 const rear=TYPES.filter(t=>t.art==='archer'||t.art==='mage');
 const pairs=front.flatMap(a=>rear.filter(b=>b.id!==a.id&&a.price+b.price>=14&&a.price+b.price<=20).map(b=>[a.id,b.id]));
 const alternatives=pairs.filter(pair=>pair[0]!==previousTypes[0]||pair[1]!==previousTypes[1]);
 const options=alternatives.length?alternatives:pairs;
 const selected=options[Math.floor(Math.random()*options.length)]||['beastkeeper','void-arcanist'];
 return [makeUnit(selected[0],3,5),makeUnit(selected[1],4,9)];
}
// PvP keeps the random-start spirit but gives BOTH sides the same opening pair
// for a room. The eight-character invite code is a shared deterministic seed.
function makePvpStarters(roomCode){
 const front=TYPES.filter(t=>t.art==='guardian'||t.art==='swordsman');
 const rear=TYPES.filter(t=>t.art==='archer'||t.art==='mage');
 const pairs=front.flatMap(a=>rear.filter(b=>b.id!==a.id&&a.price+b.price>=14&&a.price+b.price<=20).map(b=>[a.id,b.id]));
 let hash=2166136261;for(const c of String(roomCode||'PVP'))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const chosen=pairs[hash%pairs.length]||['shieldwarden','longbow-ranger'];
 return [makeUnit(chosen[0],3,5),makeUnit(chosen[1],4,9)];
}
// V12.1 FINAL REVIEW: five summon owners BLUE, previously approved V12.0 batch RED.
// Their five creatures materialize automatically in both the preparation and combat previews.
let game={mode:'endless',gold:100,round:1,overflow:{army:0,gear:0},endless:ENDLESS.createProgress(Math.floor(Math.random()*4294967296)),pve:PVE.createProgress(Math.floor(Math.random()*4294967296)),boss:BOSS.createProgress(Math.floor(Math.random()*4294967296)),bossCheckpoint:null,bossMedals:0,bossBest:0,modeRuns:{endless:null,pve:null,boss:null},pveMedals:0,selected:null,shopRerolls:0,shopLevel:1,goldSpent:0,deploySlots:2,phase:'prepare',units:makeStarterUnits(),bag:[],coinsEarned:0,speed:1};game.selected=game.units[0].uid;
let modePicker=null;
let pvpReturnMode=null,pvpReturnRun=null,pvpRoomState=null,pvpRemoteTeam=[];
let pvpReplayWinner=null,pvpAllowStart=false,pvpLastAwardedWave=1,pvpLastAwardedBonus=0,pvpBattleAccumulator=0,pvpBattleClockMs=null,pvpCatchupScheduled=false,pvpReturnSpeed=1;
// V12.4: local profile only. A central database will be necessary for global
// username uniqueness, leaderboards and cross-device recovery.
const PROFILE_KEY='eternal_legion_profile_v124';
let playerName='',battlePaused=false,profileDeleting=false;
function storageGet(){try{return JSON.parse(localStorage.getItem(PROFILE_KEY)||'null')}catch(_){return null}}
function saveProfile(){if(profileDeleting||!playerName||game.mode==='pvp')return;try{localStorage.setItem(PROFILE_KEY,JSON.stringify({version:13.8,name:playerName,game:{mode:game.mode,gold:game.gold,round:game.round,overflow:game.overflow,endless:game.endless,pve:game.pve,boss:game.boss,bossCheckpoint:game.bossCheckpoint,bossMedals:game.bossMedals,bossBest:game.bossBest,modeRuns:game.modeRuns,pveMedals:game.pveMedals,selected:game.selected,shopRerolls:game.shopRerolls,shopLevel:game.shopLevel,goldSpent:game.goldSpent,deploySlots:game.deploySlots,units:game.units,bag:game.bag,coinsEarned:game.coinsEarned}}))}catch(_){}}
function savePvpRun(){if(profileDeleting||game.mode!=='pvp'||!pvpRoomState?.id)return;try{sessionStorage.setItem('el_pvp_game_v138',JSON.stringify({roomId:pvpRoomState.id,userId:window.EL_PVP_ONLINE_V138?.getUserId?.(),run:captureModeRun(),awardedWave:pvpLastAwardedWave,awardedBonus:pvpLastAwardedBonus}))}catch(_){}}
function restoreProfile(){const saved=storageGet();if(!saved||typeof saved.name!=='string'||!saved.name.trim()||!saved.game)return;
 const s=saved.game;
 try{if(!Array.isArray(s.units)||!Array.isArray(s.bag))return;const units=s.units.filter(u=>u&&TYPE[u.type]&&!SUMMON.BY_ID[u.type]&&Number.isFinite(u.uid)).map(u=>({...u,team:'blue',c:Number.isInteger(u.c)&&u.c>=0&&u.c<16?u.c:null,r:Number.isInteger(u.r)&&u.r>=0&&u.r<16?u.r:null,items:Object.fromEntries(['weapon','armor','charm'].map(slot=>[slot,u.items?.[slot]&&ITEM[u.items[slot].id]?u.items[slot]:null]))}));
 // Selling every soldier is valid; only reject a save whose listed units
 // were all discarded because their records are invalid.
 if(!units.length&&s.units.length)return;const legacySlots=Math.max(2,units.filter(u=>u.c!==null&&u.r!==null).length);
 // Older V13 saves did not track spending. Reconstruct it from starting gold,
 // earned rewards and current balance; honor shop tiers already purchased.
 const spent=Number.isFinite(Number(s.goldSpent))&&s.goldSpent!==undefined
  ?Math.max(0,Math.floor(Number(s.goldSpent)))
  :Math.max(0,Math.round(120+(Number(s.coinsEarned)||0)-(Number(s.gold)||0)),SHOP.SPEND_THRESHOLDS[SHOP.shopLevel(s.shopLevel||1)-1]);
 game={...game,mode:['endless','pve','boss'].includes(s.mode)?s.mode:'endless',gold:Math.max(0,Number(s.gold)||0),round:Math.max(1,Math.floor(Number(s.round)||1)),overflow:{army:Math.max(0,s.overflow?.army||0),gear:Math.max(0,s.overflow?.gear||0)},endless:ENDLESS.restoreProgress(s.endless||{cleared:Math.max(0,Math.floor(Number(s.round)||1)-1),highestReached:Math.max(1,Math.floor(Number(s.round)||1))}),pve:PVE.restoreProgress(s.pve),boss:BOSS.restoreProgress(s.boss),bossCheckpoint:s.bossCheckpoint||null,bossMedals:Math.max(0,Math.floor(Number(s.bossMedals)||0)),bossBest:Math.max(0,Math.floor(Number(s.bossBest)||0)),modeRuns:{endless:s.modeRuns?.endless||null,pve:s.modeRuns?.pve||null,boss:s.modeRuns?.boss||null},pveMedals:Math.max(0,Math.floor(Number(s.pveMedals)||0)),selected:s.selected,shopRerolls:Math.max(0,s.shopRerolls||0),goldSpent:spent,shopLevel:SHOP.levelForSpent(spent),deploySlots:SHOP.deploySlots(s.deploySlots??legacySlots),units,bag:s.bag.filter(x=>x&&(ITEM[x.id]||LUCK.isOrb(x))),coinsEarned:Math.max(0,s.coinsEarned||0)};
 let placed=0;for(const unit of game.units){if(unit.c===null||unit.r===null)continue;placed++;if(placed>game.deploySlots){unit.c=null;unit.r=null;}}
 const progress=game.mode==='pve'?game.pve:game.mode==='boss'?game.boss:game.endless;
 if(progress.pendingNext>game.round&&!progress.ended){game.round=progress.pendingNext;game.shopRerolls=0;progress.pendingNext=0;}
 uid=Math.max(uid,...units.map(u=>u.uid));playerName=saved.name.trim().slice(0,20);if(!units.find(u=>u.uid===game.selected))game.selected=units[0]?.uid??null;}catch(_){}
}
restoreProfile();
// V7.5: kho hàng ngẫu nhiên có danh tính riêng; xem trước không tự mua.
let shopSerial=0;let shopOffer=[];let selectedOffer=null;
function newShopStock(){
 const poolU=FULL.units.map(u=>TYPE[u.id]),poolI=FULL.items.filter(i=>i.craftTier===1).map(i=>ITEM[i.id]),rarePool=FULL.items.filter(i=>i.craftTier===2).map(i=>ITEM[i.id]);
 shopOffer=[];
 for(let n=0;n<9;n++){
  const debut=['mechanist','swarm-binder','spirit-falconer','beastkeeper','void-arcanist','stone-golem','tide-sorceress','falcon-sniper','alchemist'];
  const rolled=game.shopLevel===1?{id:(game.round===1&&game.shopRerolls===0&&n<debut.length)?debut[n]:poolU[Math.floor(Math.random()*poolU.length)].id,stars:0}:SHOP.drawUnit(poolU,game.shopLevel);
  shopOffer.push({key:++shopSerial,kind:'unit',id:rolled.id,stars:rolled.stars,price:SHOP.unitPrice(TYPE[rolled.id].price,rolled.stars)});
 }
 for(let n=0;n<6;n++){
  const rolled=game.shopLevel===1?window.EL_SHOP_POLICY.drawItem(poolI,rarePool):SHOP.drawItem(FULL.items,game.shopLevel);
  shopOffer.push({key:++shopSerial,kind:'item',id:rolled.id,price:ITEM_MARKET_PRICE[rolled.id]});
 }
 if(game.shopRerolls>0){shopOffer.sort((a,b)=>((a.key*37+game.shopRerolls*13)%23)-((b.key*37+game.shopRerolls*13)%23))}
 selectedOffer=null;
}
// All real gold expenditures increase Shop experience. No extra fee is charged
// for Shop levels; crossing a threshold automatically refreshes its 15 offers.
function recordGoldSpending(amount,refreshOnLevelUp=true){
 const oldLevel=game.shopLevel;
 game.goldSpent=Math.max(0,Math.round((game.goldSpent||0)+Math.max(0,Number(amount)||0)));
 game.shopLevel=SHOP.levelForSpent(game.goldSpent);
 const leveled=game.shopLevel>oldLevel;
 if(leveled&&refreshOnLevelUp)newShopStock();
 return leveled;
}
// The two modes have independent gold, units, inventory, Shop progress and
// deployment slots. Existing V13.2 Endless saves are loaded without reset.
const MODE_RUN_FIELDS=['gold','round','overflow','endless','pve','boss','bossCheckpoint','selected','shopRerolls','shopLevel','goldSpent','deploySlots','units','bag','coinsEarned'];
function activeProgress(){return game.mode==='pvp'?{ended:pvpRoomState?.status==='finished',losses:0,cleared:Math.max(0,game.round-1)}:game.mode==='pve'?game.pve:game.mode==='boss'?game.boss:game.endless;}
function isRunEnded(){return activeProgress().ended;}
function captureModeRun(){return JSON.parse(JSON.stringify({...Object.fromEntries(MODE_RUN_FIELDS.map(key=>[key,game[key]])),shopOffers:shopOffer,shopSerial}));}
const BOSS_CHECKPOINT_FIELDS=['gold','round','overflow','selected','shopRerolls','shopLevel','goldSpent','deploySlots','units','bag','coinsEarned'];
function writeBossCheckpoint(){if(game.mode!=='boss'||BOSS.checkpointStart(game.round)!==game.round)return;
 game.bossCheckpoint=JSON.parse(JSON.stringify({...Object.fromEntries(BOSS_CHECKPOINT_FIELDS.map(key=>[key,game[key]])),shopOffers:shopOffer,shopSerial}));
 game.boss.checkpointWave=game.round;
}
function rewindBossCheckpoint(){const snapshot=game.bossCheckpoint;
 if(!snapshot||BOSS.checkpointStart(game.round)!==snapshot.round)return false;
 for(const key of BOSS_CHECKPOINT_FIELDS)game[key]=JSON.parse(JSON.stringify(snapshot[key]));
 shopOffer=JSON.parse(JSON.stringify(snapshot.shopOffers));shopSerial=Math.max(shopSerial,snapshot.shopSerial||0);selectedOffer=null;
 uid=Math.max(uid,...game.units.map(u=>u.uid));return true;
}
function freshModeRun(mode,previousTypes=[]){
 const units=makeStarterUnits(previousTypes);
 return {gold:100,round:1,overflow:{army:0,gear:0},endless:ENDLESS.createProgress(Math.floor(Math.random()*4294967296)),pve:PVE.createProgress(Math.floor(Math.random()*4294967296)),boss:BOSS.createProgress(Math.floor(Math.random()*4294967296)),bossCheckpoint:null,selected:units[0].uid,shopRerolls:0,shopLevel:1,goldSpent:0,deploySlots:2,units,bag:[],coinsEarned:0};
}
function switchMode(mode){
 if(game.mode==='pvp'){window.EL_PVP_ONLINE_V138.leave(()=>switchMode(mode));return false;}
 if(!['endless','pve','boss'].includes(mode)||mode===game.mode)return false;
 if(game.phase==='battle'){notice('Hãy hoàn thành trận đang đánh trước khi chuyển chế độ.');return false;}
 if(game.phase==='result'&&stageView.roundWinner==='blue'&&!isRunEnded()){
  game.round++;activeProgress().pendingNext=0;game.shopRerolls=0;
  newShopStock();writeBossCheckpoint();
 }
 game.modeRuns[game.mode]=captureModeRun();
 const target=game.modeRuns[mode]||freshModeRun(mode);
 Object.assign(game,JSON.parse(JSON.stringify(target)),{mode});
 game.modeRuns[mode]=null;
 game.endless=ENDLESS.restoreProgress(game.endless);
 game.pve=PVE.restoreProgress(game.pve);
 game.boss=BOSS.restoreProgress(game.boss);
 game.shopLevel=SHOP.levelForSpent(game.goldSpent);
 uid=Math.max(uid,...game.units.map(u=>u.uid));
 if(Array.isArray(target.shopOffers)){
  shopOffer=JSON.parse(JSON.stringify(target.shopOffers));
  shopSerial=Math.max(shopSerial,Number(target.shopSerial)||0,...shopOffer.map(o=>Number(o.key)||0));
  selectedOffer=null;
 }else newShopStock();
 if(mode==='boss'&&!game.bossCheckpoint)writeBossCheckpoint();
 refreshWaveFoes();resetScene();
 $('modeSel').value=mode;
 modePicker?.refresh();
 notice(mode==='pve'?'Đã vào PvE · thắng 20 trận lấy huy chương; thua 10 lần sẽ kết thúc.':mode==='boss'?'BOSS VÔ TẬN · mỗi 10 ải gặp trùm, thua lùi về đầu chặng.':'Đã quay lại Endless và khôi phục đội hình đã lưu.');
 return true;
}
newShopStock();if(game.mode==='boss'&&(!game.bossCheckpoint||game.bossCheckpoint.round!==BOSS.checkpointStart(game.round)))writeBossCheckpoint();
const $=id=>document.getElementById(id);const canvas=$('battleCanvas');let ctx=canvas.getContext('2d',{alpha:false});
const skyArt=new Image();skyArt.src=assetURL('arena_heavenly_backdrop.png');const guardianArt=new Image();guardianArt.src=assetURL('arena_guardian_statue.png');let arenaCache=null;skyArt.onload=()=>{arenaCache=null};guardianArt.onload=()=>{arenaCache=null};
// V12.8.2 premium 3D environmental sprites. The original landscape and statue stay unchanged.
const ancientStoneArt=new Image();ancientStoneArt.src=assetURL('arena_stone_surface_v1282.png');ancientStoneArt.onload=()=>{arenaCache=null};
// V12.8.4 weathered fractured slate scan. Only the stone material changes;
// the approved arena geometry, factions, flags, guardian and game stay locked.
const weatheredStoneArt=new Image();weatheredStoneArt.src=assetURL('arena_weathered_stone_v1284.png');weatheredStoneArt.onload=()=>{arenaCache=null};
const arenaProps={};for(const [key,file] of Object.entries({blue:'arena_banner_blue_v1282.png',red:'arena_banner_red_v1282.png',brazier:'arena_brazier_v1282.png',flame:'arena_flame_v1282.png'})){const img=new Image();img.src=assetURL(file);arenaProps[key]=img}
const sprites={};function getSprite(id){if(!sprites[id]){const img=new Image();img.decoding='async';img.src=artURL(id);sprites[id]=img}return sprites[id]}
const motionAtlases={};function getMotionAtlas(id){const spec=MOTION.HEROES[id];if(!spec)return null;if(!motionAtlases[id]){const im=new Image();im.decoding='async';im.src=assetURL(spec.atlas);motionAtlases[id]=im;}return motionAtlases[id]}
const minionAtlases={};function getMinionAtlas(id){const spec=MOTION.MINIONS[id];if(!spec)return null;if(!minionAtlases[id]){const im=new Image();im.decoding='async';im.src=assetURL(spec.atlas);minionAtlases[id]=im;}return minionAtlases[id]}
// Load both approved review batches. Idle portraits are always the approved original files.
Object.keys(MOTION.HEROES).forEach(getMotionAtlas);
Object.keys(MOTION.MINIONS).forEach(getMinionAtlas);
const paintedEffects={};function getPaintedEffect(key){const spec=VFX.ASSETS[key];if(!spec)return null;if(!paintedEffects[key]){const img=new Image();img.decoding='async';img.src=assetURL(spec.file);paintedEffects[key]=img;}return paintedEffects[key]}
Object.keys(VFX.ASSETS).forEach(getPaintedEffect);
const volumetricImages=VFX3D.createImages(assetURL);
function drawPaintedEffect(key,x,y,scale=1,angle=0,alpha=1){
 const spec=VFX.ASSETS[key],img=getPaintedEffect(key);if(!spec||!img?.complete||!img.naturalWidth)return false;
 const [sx,sy,sw,sh]=spec.source,w=spec.w*scale,h=spec.h*scale;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=Math.min(1,Math.max(0,alpha));
 ctx.drawImage(img,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();return true;
}
function motionFacing(u){return u.motionFacing||((u.team==='red')?-1:1)}
function motionFrameDraw(u,p,size,now){
 const atlas=getMotionAtlas(u.type);if(!atlas?.complete||!atlas.naturalWidth)return false;
 const frame=MOTION.frameFor(u,stageView.t);if(frame<0)return false;
 const dead=u.hp<=0,elapsed=dead?now-(u.deathVisualAt??now):0;
 const alpha=dead?MOTION.deathOpacity(elapsed):1;if(alpha<=0)return true;
 const cell=MOTION.CELL,row=Math.floor(frame/MOTION.COLS),col=frame%MOTION.COLS;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(p.x,p.y+5);
 ctx.scale(motionFacing(u),1);
 // Distinct full-body poses: footsteps, shield/sword/bow/staff articulation, falling body.
 ctx.drawImage(atlas,col*cell,row*cell,cell,cell,-size*.5,-size*.91,size,size);
 ctx.restore();return true;
}
const SOUND=window.EL_AUDIO;
function playSfx(kind){SOUND.play(kind)}
let previousAudioChannels=null;
function updateSoundButton(){const button=$('soundBtn'),state=SOUND.settings(),audible=(state.musicEnabled&&state.musicVolume>0)||(state.sfxEnabled&&state.sfxVolume>0);button.setAttribute('aria-pressed',String(audible));button.classList.toggle('sound-muted',!audible);button.title='Bật/tắt toàn bộ âm thanh. Chỉnh âm lượng riêng trong ⚙ Cài đặt';button.textContent=audible?'♫':'♫̸'}
let statusVfx={aoes:[],slashes:[],pulses:[]};let dragState=null;let focusItem=null;let hoveredUnit=null;let stageView={phase:'prepare',entities:[],particles:[],texts:[],impacts:[],projectiles:[],embeddedArrows:[],pendingMelee:[],t:0,last:0,roundWinner:null,flash:0};
const W=1280,H=720,COLS=16,ROWS=16,tw=60,th=26,cx=640,cy=353;
const pos=(c,r)=>({x:cx+(c-r)*tw/2,y:cy+(c+r-(COLS+ROWS-2)/2)*th/2});
const inBlueZone=(c,r)=>Number.isInteger(c)&&Number.isInteger(r)&&c>=0&&c<COLS/2&&r>=0&&r<ROWS;
const poly=(points,fill,stroke=null,lw=1)=>{ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
const polygonTile=(c,r)=>{const {x,y}=pos(c,r);return [[x,y-th/2],[x+tw/2,y],[x,y+th/2],[x-tw/2,y]]};
const sc=(a,b)=>Math.sin(a*12.9898+b*78.233)*43758.5453%1;
const mix=(a,b,t)=>a+(b-a)*t;
function cloud(x,y,s,alpha){ctx.save();ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,y,3,x,y,130*s);g.addColorStop(0,'#dbe9f5');g.addColorStop(1,'#bfc7ec00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,135*s,42*s,0,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawEnvironment(t){
 ctx.clearRect(0,0,W,H);
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#a9b5cb');sky.addColorStop(.62,'#2a5677');sky.addColorStop(1,'#0b233d');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // V12.8.2: terrain-only update; approved scenery and guardian remain untouched.
 if(skyArt.complete&&skyArt.naturalWidth){ctx.drawImage(skyArt,0,0,skyArt.width,skyArt.height,0,0,W,H)}
 const fade=ctx.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#0d193a12');fade.addColorStop(.45,'#192a451c');fade.addColorStop(1,'#071324b0');ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
 const edge=[pos(-.5,-.5),pos(15.5,-.5),pos(15.5,15.5),pos(-.5,15.5)];
 const floorOutline=edge.map(p=>[p.x,p.y]),stoneDepth=55;
 // One ancient stone monolith, roughly HALF the old depth, with only TWO carved
 // courses and mineral texture. No dangling support legs or stacked platforms.
 ctx.save();ctx.shadowColor='#060f1ac4';ctx.shadowBlur=32;ctx.shadowOffsetY=11;
 poly(edge.map(p=>[p.x,p.y+stoneDepth]),'#111d27');ctx.restore();
 function stoneWall(a,b,lit){
  const g=ctx.createLinearGradient(a.x,a.y+12,b.x,b.y+stoneDepth);
  if(lit){g.addColorStop(0,'#aaa69a');g.addColorStop(.35,'#66645e');g.addColorStop(1,'#313735')}
  else{g.addColorStop(0,'#888984');g.addColorStop(.45,'#565b58');g.addColorStop(1,'#292f31')}
  poly([[a.x,a.y],[b.x,b.y],[b.x,b.y+stoneDepth],[a.x,a.y+stoneDepth]],g,'#25313a',1.5);
  ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x,b.y+stoneDepth);ctx.lineTo(a.x,a.y+stoneDepth);ctx.clip();
  if(weatheredStoneArt.complete&&weatheredStoneArt.naturalWidth){
   // Strong real fissures/porosity on the exposed rock; previously this was
   // mostly a smooth gradient and the approved reference looked much stonier.
   const sx=Math.min(a.x,b.x),sy=Math.min(a.y,b.y),sw=Math.abs(b.x-a.x),sh=Math.abs(b.y-a.y)+stoneDepth;
   ctx.globalAlpha=.87;ctx.drawImage(weatheredStoneArt,0,290,1280,520,sx,sy,sw,sh);
   ctx.globalAlpha=1;ctx.fillStyle=lit?'#2c2c2938':'#17252c49';ctx.fillRect(sx,sy,sw,sh);
  }
  for(let n=0;n<170;n++){
   const f=(Math.sin(n*18.971+2.8)*11259.87%1+1)%1,d=(Math.sin(n*8.317+4.1)*3227.17%1+1)%1;
   const px=a.x+(b.x-a.x)*f,py=a.y+(b.y-a.y)*f+d*stoneDepth;
   ctx.fillStyle=n%3?'#d7d7c213':'#0f263622';ctx.fillRect(px,py,.8+n%3,1.15+n%2);
  }
  ctx.restore();
  // Only two giant sculpted courses; softened, broken mortar in aged rock.
  for(const d of [28,54]){
   ctx.strokeStyle=d===28?'#212b2b9c':'#172125ce';ctx.lineWidth=d===28?1.6:2.5;
   ctx.beginPath();ctx.moveTo(a.x,a.y+d);ctx.lineTo(b.x,b.y+d);ctx.stroke();
   if(d<50){ctx.strokeStyle='#c1c5ba42';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y+d+1.6);ctx.lineTo(b.x,b.y+d+1.6);ctx.stroke()}
  }
  for(let row=0;row<2;row++){
   const y0=row?28:0,y1=row?54:28;
   for(let k=1;k<4;k++){
    const f=(k+(row%2)*.45)/4.2,px=a.x+(b.x-a.x)*f,py=a.y+(b.y-a.y)*f;
    ctx.strokeStyle='#2431399c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px,py+y0+3);
    ctx.lineTo(px+(k%2?2:-1),py+(y0+y1)/2);ctx.lineTo(px,py+y1-2);ctx.stroke();
    ctx.strokeStyle='#bbc0b429';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(px+2,py+y0+5);ctx.lineTo(px+3,py+y1-5);ctx.stroke();
   }
  }
  // Uneven chisel nicks and branching hairline fractures on BOTH visible faces.
  for(let n=0;n<19;n++){
   const f=(n+.55)/19,px=a.x+(b.x-a.x)*f,py=a.y+(b.y-a.y)*f;
   const depth=12+(n*13)%28,zig=(n%2?1:-1);
   ctx.strokeStyle='#11191cc2';ctx.lineWidth=n%4===0?1.7:1.05;
   ctx.beginPath();ctx.moveTo(px,py+1.3);ctx.lineTo(px+zig*2.7,py+5);ctx.lineTo(px-zig*2.1,py+12);
   ctx.lineTo(px+zig*4,py+depth);ctx.stroke();
   ctx.strokeStyle='#e2ddd02e';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(px+2,py+3);ctx.lineTo(px+2+zig*2.2,py+8);ctx.lineTo(px-zig*1.6+2,py+13);ctx.stroke();
   if(n%2===0){poly([[px-5,py+.7],[px+4,py+1.5],[px+zig*2,py+6]],'#131d1f9c');poly([[px-4,py+0],[px+2,py+1],[px-1,py+3]],'#bbbdb14f')}
  }
 }
 stoneWall(edge[3],edge[2],false);stoneWall(edge[2],edge[1],true);
 // V12.8.4: ONE continuous fractured natural-rock slab, carved into 256 cells.
 // The approved reference uses two subtly different grey STONE tones rather
 // than V12.8.3's flat charcoal/brown plastic-looking checkerboard.
 poly(floorOutline,'#74756f');
 if(weatheredStoneArt.complete&&weatheredStoneArt.naturalWidth){
  ctx.save();ctx.beginPath();ctx.moveTo(floorOutline[0][0],floorOutline[0][1]);
  for(let k=1;k<floorOutline.length;k++)ctx.lineTo(floorOutline[k][0],floorOutline[k][1]);ctx.closePath();ctx.clip();
  ctx.globalAlpha=.95;ctx.drawImage(weatheredStoneArt,0,145,1280,558,edge[3].x,edge[0].y,edge[1].x-edge[3].x,edge[2].y-edge[0].y);
  ctx.globalAlpha=1;ctx.fillStyle='#8e949027';ctx.fillRect(edge[3].x,edge[0].y,edge[1].x-edge[3].x,edge[2].y-edge[0].y);
  ctx.restore();
 }
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
  const near=(c+r)%2===0,ally=inBlueZone(c,r),p=pos(c,r),tilePoints=polygonTile(c,r);
  // Very subtle light/shadow territories; the rock itself supplies the color.
  poly(tilePoints,ally?(near?'#1d25252d':'#20282a36'):(near?'#c2bfb025':'#adb3ae18'));
  poly(tilePoints,null,'#111b1daa',1.12);
  // Hand-carved bevel: short glints on upper edges, chipped at random corners.
  ctx.strokeStyle=near?'#d9d8c058':'#b4b8af45';ctx.lineWidth=.84;
  ctx.beginPath();ctx.moveTo(p.x-28.5,p.y-.2);ctx.lineTo(p.x,p.y-12.2);ctx.lineTo(p.x+28.5,p.y-.2);ctx.stroke();
  const seed=Math.abs(Math.sin(c*26.13+r*71.77)*42873.9)%1;
  if((c*17+r*11)%8===0){
   poly([[p.x-25,p.y-1],[p.x-21-seed*4,p.y-3],[p.x-19,p.y+.8]],'#1622238f');
   ctx.strokeStyle='#ecede343';ctx.lineWidth=.72;ctx.beginPath();ctx.moveTo(p.x-23,p.y-3);ctx.lineTo(p.x-19,p.y-1);ctx.stroke();
  }
 }
 // An etched team boundary replaces the drastic brown-versus-gray tint.
 const divideA=pos(7.5,-.5),divideB=pos(7.5,15.5);
 ctx.strokeStyle='#e2e5d348';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(divideA.x,divideA.y);ctx.lineTo(divideB.x,divideB.y);ctx.stroke();
 ctx.strokeStyle='#131e2096';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(divideA.x+1.4,divideA.y+1.5);ctx.lineTo(divideB.x+1.4,divideB.y+1.5);ctx.stroke();
 // Nicks and chipped rock along the slab rim, without changing the grid hitbox.
 poly(floorOutline,null,'#b3b5a7',1.8);
 for(let side=0;side<4;side++){
  const a=edge[side],b=edge[(side+1)%4];
  for(let k=1;k<=20;k++){
   const f=k/21,px=a.x+(b.x-a.x)*f,py=a.y+(b.y-a.y)*f;
   if((k+side*3)%4===0){
    ctx.strokeStyle='#192223bc';ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(px-4,py+.4);ctx.lineTo(px+.4,py+2.6);ctx.lineTo(px+4.5,py+.1);ctx.stroke();
    ctx.strokeStyle='#e5e2d25b';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(px-4,py-1);ctx.lineTo(px+1,py+1);ctx.stroke();
   }
  }
 }
 const s=pos(7.5,7.5);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,.44);ctx.strokeStyle='#b4aaa26a';ctx.lineWidth=2.3;for(const radius of [67,57]){ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()}ctx.rotate(Math.PI/4);ctx.strokeRect(-31,-31,62,62);ctx.restore();
 // Purely decorative statue over four central tiles. No collision, targeting or pathfinding changes.
 // Preserve the approved guardian exactly. Its footprint remains nonblocking.
 if(guardianArt.complete&&guardianArt.naturalWidth){ctx.save();ctx.shadowColor='#eacb8b66';ctx.shadowBlur=17;ctx.drawImage(guardianArt,s.x-69,s.y-124,138,147);ctx.restore()}
 // Animated flags and fire braziers are rendered above the cached terrain each frame.
}
function paintArenaStatic(){
 if(arenaCache)return;
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const old=ctx;ctx=c.getContext('2d',{alpha:false});drawEnvironment(0);ctx=old;arenaCache=c;
}
// Live environment pass: no cached flame or rigid vector banners. All props are
// image-painted 3D cutouts, red/blue crests are genuinely different, and flag
// cloth is gently deformed in horizontal sections while pole tips stay fixed.
function drawArenaProps(t){
 const ready=img=>img?.complete&&img.naturalWidth>0;
 function flagSprite(img,x,y,seed){
  if(!ready(img))return;
  const w=103,h=155,iw=img.naturalWidth,ih=img.naturalHeight;
  const top=Math.round(ih*.19),bottom=Math.round(ih*.78),sy=h/ih,left=x-w/2;
  ctx.save();ctx.shadowColor='#0b17294d';ctx.shadowBlur=5;
  ctx.drawImage(img,0,0,iw,top,left,y,w,top*sy);
  ctx.shadowBlur=0;
  const strip=(bottom-top)/8;
  for(let i=0;i<8;i++){
   const sourceY=top+i*strip,offset=Math.sin(t*1.38+seed+i*.66)*2.1+Math.sin(t*.64+seed*.8+i*.35)*.85;
   ctx.drawImage(img,0,sourceY,iw,strip+.35,left+offset,y+sourceY*sy,w,strip*sy+.85);
  }
  ctx.drawImage(img,0,bottom,iw,ih-bottom,left,y+bottom*sy,w,(ih-bottom)*sy);
  ctx.restore();
 }
 // Two bright BLUE falcon standards and two distinct RED lion standards.
 flagSprite(arenaProps.blue,218,122,.15);flagSprite(arenaProps.blue,286,130,1.8);
 flagSprite(arenaProps.red,996,125,.75);flagSprite(arenaProps.red,1068,131,2.3);
 function burningBrazier(x,y,scale,seed){
  if(!ready(arenaProps.brazier))return;
  // Stone base's footprint fits within ONE 60x26 isometric corner cell.
  // The vertical bowl and fire may rise above the cell, but never occupy a
  // neighboring cell's ground footprint or block troops (visual-only sprite).
  const w=48*scale,h=46*scale,bowlY=y-h*.78;
  ctx.save();ctx.fillStyle='#0b1112a2';ctx.beginPath();ctx.ellipse(x,y-4*scale,w*.45,9*scale,0,0,Math.PI*2);ctx.fill();
  ctx.shadowColor='#0818279c';ctx.shadowBlur=7;
  ctx.drawImage(arenaProps.brazier,x-w/2,y-h,w,h);ctx.restore();
  // Flame-only polish: a steady anchored fire, gentle light breathing and
  // independently rising embers. Real elapsed time keeps this stable at 2x.
  const breath=1+.023*Math.sin(t*2.2+seed)+.012*Math.sin(t*3.7+seed*1.6);
  const fw=28*scale,fh=52*scale*breath;
  const glow=ctx.createRadialGradient(x,bowlY-9*scale,0,x,bowlY-11*scale,42*scale);
  glow.addColorStop(0,'#ffbf5790');glow.addColorStop(.43,'#ed843e27');glow.addColorStop(1,'#e65d1800');
  ctx.save();ctx.globalAlpha=.85+.08*Math.sin(t*2.5+seed);
  ctx.fillStyle=glow;ctx.fillRect(x-45*scale,bowlY-58*scale,90*scale,70*scale);ctx.restore();
  if(ready(arenaProps.flame)){
   ctx.save();ctx.translate(x,bowlY);
   // Keep the image's base and width fixed; no rocking, rotation or jitter.
   ctx.globalAlpha=.91+.045*Math.sin(t*2.9+seed);
   ctx.drawImage(arenaProps.flame,-fw/2,-fh,fw,fh);
   const leftH=fh*(.61+.028*Math.sin(t*3.2+seed*1.4));
   const rightH=fh*(.57+.035*Math.sin(t*2.6+seed*2));
   ctx.globalAlpha=.29+.045*Math.sin(t*2.7+seed*1.7);
   ctx.drawImage(arenaProps.flame,-fw*.43,-leftH,fw*.57,leftH);
   ctx.globalAlpha=.32+.04*Math.sin(t*3.3+seed*.9);
   ctx.drawImage(arenaProps.flame,fw*.07,-rightH,fw*.49,rightH);
   ctx.globalAlpha=.22+.06*Math.sin(t*3.5+seed*1.3);
   ctx.drawImage(arenaProps.flame,-fw*.18,-fh*.67,fw*.36,fh*.66);
   ctx.restore();
  }
  // Small sparks quietly crackle off the bowl, drift upward and fade away.
  // Deterministic phase offsets avoid random per-frame teleporting/flicker.
  for(let i=0;i<9;i++){
   const cycle=((t*(.49+i*.045)+seed*.19+i*.193)%1+1)%1;
   const fade=Math.min(1,cycle*14)*Math.pow(1-cycle,1.6);
   const ex=x+((i%3)-1)*3.5*scale+Math.sin(cycle*5+i*1.8+seed)*3*scale;
   const ey=bowlY-(3+cycle*(33+(i%3)*8))*scale;
   ctx.save();ctx.globalAlpha=(.36+.09*(i%3))*fade;
   ctx.shadowColor='#ffab42';ctx.shadowBlur=3.5*scale;
   ctx.fillStyle=i%3===0?'#ffdf86':'#ffad51';
   ctx.beginPath();ctx.arc(ex,ey,(.65+(i%3)*.17)*scale,0,Math.PI*2);ctx.fill();ctx.restore();
  }
 }
 // The user's four marked corner TILES, not nearby scenery or edge midpoints.
 // Perspective: far tip smallest, side tips medium, near tip largest.
 // Decorative only: no collision, targeting, tile-blocking or pointer handlers.
 const fourCornerBraziers=[
  {c:0,r:0,scale:.53,seed:.4},
  {c:0,r:15,scale:.72,seed:1.3},
  {c:15,r:0,scale:.72,seed:2.1},
  {c:15,r:15,scale:.98,seed:2.9}
 ];
 for(const {c,r,scale,seed} of fourCornerBraziers){const p=pos(c,r);burningBrazier(p.x,p.y+7,scale,seed)}
}
function drawSummonSprite(u,now=performance.now()/1000){
 const p=pos(u.c,u.r),base=getSprite(u.type),atlas=getMinionAtlas(u.type),d=SUMMON.BY_ID[u.type],size=34; // ~1/3 of a 100px hero
 const isAir=!!d?.flying,phase=stageView.phase==='battle'?stageView.t:now;
 const bob=isAir?Math.sin(phase*4.8+u.uid)*4:0;
 const leap=!isAir&&(u.action&&phase-u.action.at<.37)?Math.sin(Math.PI*Math.max(0,phase-u.action.at)/.37)*3:0;
 const color=u.team==='red'?'#ff7b97':'#74d9ff',dead=u.hp<=0;
 const elapsed=dead?now-(u.deathVisualAt??now):0,alpha=dead?Math.max(0,1-elapsed/(MOTION.MINION_DEATH_MS/1000)):1;
 if(dead&&alpha<=0)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#071626a2';ctx.beginPath();ctx.ellipse(p.x,p.y+3,11.5,3.7,0,0,Math.PI*2);ctx.fill();
 if(isAir){ctx.strokeStyle=color+'73';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(p.x,p.y+1,11,4,0,0,Math.PI*2);ctx.stroke()}
 ctx.shadowColor=color;ctx.shadowBlur=u.hitFlash>0?9:1.8;
 if(u.hitFlash>0&&!dead)ctx.filter='brightness(1.6)';
 if(atlas?.complete&&atlas.naturalWidth){
  const frame=MOTION.minionFrameFor(u,phase),cellW=atlas.naturalWidth/2,cellH=atlas.naturalHeight/2;
  const col=Math.max(0,frame)%2,row=Math.floor(Math.max(0,frame)/2);
  ctx.translate(p.x,p.y+2-(isAir?7+bob:leap));ctx.scale(motionFacing(u),1);
  ctx.drawImage(atlas,col*cellW,row*cellH,cellW,cellH,-size*.53,-size,size*1.06,size);
 }else if(base.complete&&base.naturalWidth){const w=size*base.naturalWidth/base.naturalHeight;ctx.drawImage(base,p.x-w/2,p.y-size+4-bob-leap,w,size)}
 ctx.restore();
 if(dead)return; // no floating HP bar on fallen or dissolving creatures
 const hp=u.hp/Math.max(1,u.maxHp),by=p.y-size-(isAir?6:5);
 ctx.fillStyle='#16192a';ctx.fillRect(p.x-13,by,26,3.5);
 ctx.fillStyle=u.team==='red'?'#ed7891':'#70e1b8';ctx.fillRect(p.x-13,by,Math.max(0,26*hp),3.5);
}
// V11.7: floor seals remain on the tiles, whereas precise icons stay ABOVE the HP plate.
function drawStatusSeals(u,p){
 if(stageView.phase!=='battle'||!u.buffs)return;
 if(STATUS.active(u.buffs,'root'))VFX3D.drawRoot(ctx,volumetricImages,p.x,p.y,stageView.t);
 const marks=[['slow','#f76b85'],['attackSlow','#bb8aff'],['strength','#53dfff'],['haste','#7fe9bf'],['lifesteal','#f8a3c8']].filter(([key])=>STATUS.active(u.buffs,key));
 if(!marks.length)return;
 const t=stageView.t;
 ctx.save();ctx.translate(p.x,p.y+2);ctx.lineWidth=2;
 for(let i=0;i<Math.min(2,marks.length);i++){
  const [key,color]=marks[i],rx=24+i*6,ry=8+i*2.5;
  ctx.strokeStyle=color;ctx.globalAlpha=.65+.17*Math.sin(t*3+i);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke();
  for(let q=0;q<4;q++){const a=q*Math.PI/2+t*.16,xx=Math.cos(a)*rx,yy=Math.sin(a)*ry;ctx.beginPath();ctx.moveTo(xx-3,yy);ctx.lineTo(xx+3,yy);ctx.stroke()}
 }
 ctx.restore();
}
function drawIceShell(u,p,size){
 if(!STATUS.active(u.buffs,'freeze'))return;
 ctx.save();ctx.translate(p.x,p.y-size*.46);ctx.globalAlpha=.77;ctx.lineWidth=1.8;ctx.strokeStyle='#c5f8ff';
 ctx.fillStyle='#92e8ff22';ctx.beginPath();ctx.moveTo(-19,40);ctx.lineTo(-25,-2);ctx.lineTo(-10,-39);ctx.lineTo(12,-42);ctx.lineTo(27,-9);ctx.lineTo(18,40);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='#83c9ea';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.moveTo(-25,-2);ctx.lineTo(-8,1);ctx.lineTo(-2,34);ctx.moveTo(12,-42);ctx.lineTo(7,-7);ctx.lineTo(27,-9);ctx.moveTo(7,-7);ctx.lineTo(18,40);ctx.stroke();
 ctx.restore();
}
function drawShockSpark(u,p){
 if(!STATUS.active(u.buffs,'shock'))return;
 ctx.save();ctx.translate(p.x,p.y-53);ctx.strokeStyle='#b9e6ff';ctx.lineWidth=1.8;
 const a=Math.sin(stageView.t*17+u.uid)*3;
 for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(sign*13,-17);ctx.lineTo(sign*(20+a),-9);ctx.lineTo(sign*12,-4);ctx.lineTo(sign*(21-a),5);ctx.stroke()}
 ctx.restore();
}
function drawStatusIcon(key,x,y){
 const spec=STATUS.META[key];if(!spec)return;
 const color=spec.color;ctx.save();ctx.translate(x,y);ctx.fillStyle='#0e182cf0';ctx.strokeStyle=color;ctx.lineWidth=1.15;
 ctx.beginPath();ctx.arc(0,0,7.2,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.lineCap='round';ctx.lineJoin='round';
 if(key==='poison'){ctx.beginPath();ctx.moveTo(0,-4.8);ctx.bezierCurveTo(-2,-1.3,-4.4,.6,-3.1,3);ctx.bezierCurveTo(-1.8,5,1.8,5,3.1,3);ctx.bezierCurveTo(4.4,.6,2,-1.3,0,-4.8);ctx.fill()}
 else if(key==='burn'){ctx.beginPath();ctx.moveTo(0,-5);ctx.bezierCurveTo(3,-2,4.4,-.5,3.6,2.4);ctx.bezierCurveTo(1.8,5.4,-2.6,5,-3.8,2);ctx.bezierCurveTo(-4.6,-.4,-1.3,-1.8,-1.9,-3.5);ctx.lineTo(.4,-1.6);ctx.closePath();ctx.fill()}
 else if(key==='shock'){ctx.beginPath();ctx.moveTo(1,-5.4);ctx.lineTo(-3.3,0);ctx.lineTo(.1,.3);ctx.lineTo(-1,5.2);ctx.lineTo(4,-1.2);ctx.lineTo(.6,-1.1);ctx.closePath();ctx.fill()}
 else if(key==='armorBreak'){ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(4,-4);ctx.lineTo(3,2);ctx.lineTo(0,5);ctx.lineTo(-3,2);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-1,-4);ctx.lineTo(2,-1);ctx.lineTo(-1,1);ctx.lineTo(1,5);ctx.stroke()}
 else if(key==='freeze'){for(let i=0;i<3;i++){ctx.save();ctx.rotate(i*Math.PI/3);ctx.beginPath();ctx.moveTo(-4.7,0);ctx.lineTo(4.7,0);ctx.stroke();ctx.restore()}}
 else if(key==='haste'){ctx.beginPath();ctx.moveTo(-4,-2);ctx.lineTo(3,-2);ctx.moveTo(-2,1);ctx.lineTo(5,1);ctx.moveTo(-4,4);ctx.lineTo(1,4);ctx.stroke()}
 else if(key==='banner'){ctx.beginPath();ctx.moveTo(-3,5);ctx.lineTo(-3,-5);ctx.lineTo(4,-4);ctx.lineTo(1,-1);ctx.lineTo(4,1);ctx.lineTo(-3,0);ctx.stroke()}
 else if(key==='strength'){ctx.beginPath();ctx.moveTo(0,4.8);ctx.lineTo(0,-4.5);ctx.moveTo(-3,-2);ctx.lineTo(0,-5);ctx.lineTo(3,-2);ctx.moveTo(-3,2);ctx.lineTo(3,2);ctx.stroke()}
 else if(key==='lifesteal'||key==='regen'){ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(key==='regen'?'+':'♥',0,.5)}
 else if(key==='slow'||key==='attackSlow'){ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,4);ctx.moveTo(-3,1);ctx.lineTo(0,4);ctx.lineTo(3,1);ctx.stroke()}
 else if(key==='stun'){ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,1)}
 else if(key==='root'){ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(4,-4);ctx.lineTo(4,1);ctx.lineTo(0,4);ctx.lineTo(-4,1);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(4,0);ctx.stroke()}
 else{ctx.beginPath();ctx.moveTo(-4,-3);ctx.lineTo(3,3);ctx.moveTo(3,-3);ctx.lineTo(-4,3);ctx.stroke()}
 ctx.restore();
}
function drawBuffIcons(u,p,by){
 if(stageView.phase!=='battle'||!u.buffs)return;
 const keys=STATUS.visible(u.buffs,4);if(!keys.length)return;
 const gap=16,base=p.x-(keys.length-1)*gap/2;
 for(let i=0;i<keys.length;i++)drawStatusIcon(keys[i],base+i*gap,by-22);
}
function spriteDraw(u,now=performance.now()/1000){
 if(u.isSummon){drawSummonSprite(u,now);return}
 if(u.hp<=0&&(!MOTION.HEROES[u.type]||u.deathVisualAt===undefined||now-u.deathVisualAt>MOTION.DEATH_MS/1000))return;
 const p=pos(u.c,u.r),img=getSprite(u.type),stars=Math.max(0,Math.min(5,u.stars??0));
 const size=(combatRole(u.type)==='guardian'?107:combatRole(u.type)==='healer'?102:100)*(1+stars*.025)*(u.isBoss?3:1);
 const bounce=stageView.phase==='battle'?Math.sin(stageView.t*11+u.uid)*Math.min(2.4,Math.abs(u.step)*1.4):0;
 const ally=u.team==='blue',hp=Math.max(0,Math.min(1,u.hp/u.maxHp));
 drawStatusSeals(u,p);
 ctx.save();ctx.fillStyle=ally?'#5bdcff42':'#ff516c4a';ctx.beginPath();ctx.ellipse(p.x,p.y+2,27+stars*1.5,9+stars*.4,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#080d1cb9';ctx.beginPath();ctx.ellipse(p.x,p.y+3,u.isBoss?60:22,u.isBoss?19:7,0,0,Math.PI*2);ctx.fill();
 if(u.isBoss){ctx.save();ctx.strokeStyle='#ffb65c';ctx.shadowColor='#ff793e';ctx.shadowBlur=19;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y,63+4*Math.sin(stageView.t*2),20,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 if(stars>=2){const aura=ctx.createRadialGradient(p.x,p.y-37,7,p.x,p.y-37,48+stars*3);aura.addColorStop(0,stars>=4?'#ffd68d34':'#c7a7ff26');aura.addColorStop(1,'#efab7000');ctx.fillStyle=aura;ctx.fillRect(p.x-63,p.y-113,126,126)}
 if(img.complete&&img.naturalWidth){const w=size*img.naturalWidth/img.naturalHeight;if(u.team==='red'){ctx.shadowColor='#e75f70';ctx.shadowBlur=10}if(stars>=3){ctx.shadowColor=stars>=4?'#e9b55a':'#dca3ff';ctx.shadowBlur=9+(stars-2)*3}if(u.hitFlash>0)ctx.filter='brightness(1.8) saturate(.5)';if(!motionFrameDraw(u,p,size,now))ctx.drawImage(img,p.x-w/2,p.y-size+6-bounce,w,size)}else{ctx.fillStyle=ally?'#88aefc':'#eb818a';ctx.fillRect(p.x-12,p.y-52,24,48)}
 ctx.restore();drawIceShell(u,p,size);drawShockSpark(u,p);
 if(u.hp<=0)return; // fallen soldier remains for its 1.6-second fade, without an HP plate
 // Compact fantasy HP plate, thin shielding rim, embedded secondary highlight.
 const bw=u.isBoss?115:43,by=Math.max(15,p.y-size-7),bh=u.isBoss?10:6;ctx.save();ctx.shadowColor='#0b0e22';ctx.shadowBlur=5;
 ctx.fillStyle='#101421e8';ctx.beginPath();ctx.roundRect(p.x-bw/2-3,by-2,bw+6,bh+4,3);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle=ally?'#87a9bc':'#c18d9a';ctx.lineWidth=.9;ctx.stroke();ctx.fillStyle='#272c3c';ctx.fillRect(p.x-bw/2,by,bw,bh);
 const g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,ally?'#b6f4d0':'#ffc9ae');g.addColorStop(.48,ally?'#45ce9e':'#e66c88');g.addColorStop(1,ally?'#28876e':'#8f3858');ctx.fillStyle=g;
 ctx.beginPath();ctx.roundRect(p.x-bw/2,by,Math.max(0,bw*hp),bh,2);ctx.fill();
 if(u.ward>0){ctx.strokeStyle='#94eaf7';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(p.x-bw/2-3,by-2,bw+6,bh+4,3);ctx.stroke()}
 // Gold stars are not part of the portrait: they stay legible above every moving unit.
 const starY=by-7,spacing=10,offset=(stars-1)*spacing/2;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=stars>=4?'bold 12px Georgia':'bold 11px Georgia';
 for(let i=0;i<stars;i++){const xx=p.x+i*spacing-offset;const sparkle=stars>=2?.35+.65*Math.sin((stageView.t||performance.now()/1000)*3+i*2+u.uid):0;ctx.shadowColor='#ffcc65';ctx.shadowBlur=stars>=3?3+sparkle*6:0;ctx.lineWidth=1.4;ctx.strokeStyle='#372237';ctx.strokeText('★',xx,starY);ctx.fillStyle=stars>=4?'#fff0a9':'#f9cc69';ctx.fillText('★',xx,starY)}ctx.restore();
 if(u.isBoss){ctx.save();ctx.font='bold 17px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffd58e';ctx.shadowColor='#9c321b';ctx.shadowBlur=8;ctx.fillText('♛ BOSS '+(u.bossOrdinal||''),p.x,Math.max(8,by-17));ctx.restore();}
 drawBuffIcons(u,p,by);
 if(stageView.phase==='battle'&&u.ward>0){ctx.save();ctx.strokeStyle='#78e8ff';ctx.lineWidth=1.6;ctx.globalAlpha=.53;ctx.beginPath();ctx.ellipse(p.x,p.y-34,24,43,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.25;ctx.beginPath();ctx.ellipse(p.x,p.y-34,30,49,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 if(hoveredUnit&&hoveredUnit.uid===u.uid&&hoveredUnit.team===u.team){ctx.strokeStyle=ally?'#a9e8ff':'#ffb1b0';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(p.x,p.y+2,26,10,0,0,Math.PI*2);ctx.stroke()}
}
function drawAbilityAura(u,t){if(u.isSummon||stageView.phase!=='battle')return;
 if(u.type==='standard-bearer'){const p=pos(u.c,u.r);VFX3D.drawBanner(ctx,volumetricImages,p.x,p.y,stageView.t);return;}
 if(MOTION.HEROES[u.type])return;const p=pos(u.c,u.r);ctx.save();ctx.translate(p.x,p.y);const age=stageView.t;const pulse=.5+.5*Math.sin(age*4+(u.uid%4));ctx.globalCompositeOperation='screen';if(combatRole(u.type)==='healer'){
 ctx.strokeStyle='#b7ff9d';ctx.lineWidth=2;ctx.globalAlpha=.27+.42*pulse;ctx.beginPath();ctx.ellipse(0,0,33+pulse*8,12+pulse*4,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e1d0ff';for(let i=0;i<6;i++){const a=i*Math.PI/3+age*.25;const x=Math.cos(a)*28,y=Math.sin(a)*12;ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x+3,y);ctx.moveTo(x,y-3);ctx.lineTo(x,y+3);ctx.stroke()}}
else if(combatRole(u.type)==='mage'){ctx.strokeStyle='#ff9f43';ctx.globalAlpha=.17+.29*pulse;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,27+pulse*5,10+pulse*3,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(-32,4);ctx.quadraticCurveTo(0,-22-pulse*6,32,4);ctx.stroke()}
else if(combatRole(u.type)==='guardian'){ctx.strokeStyle='#ffe6a0';ctx.globalAlpha=.1+.22*pulse;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,2,26,9,0,0,Math.PI*2);ctx.stroke()}
ctx.restore()}
function addParticles(x,y,color,n=14,scale=1){n=Math.min(n,Math.max(0,260-stageView.particles.length));for(let j=0;j<n;j++){const angle=Math.random()*Math.PI*2;const speed=32+Math.random()*150;stageView.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-45,life:.38+Math.random()*.65,max:.9,color,r:1+Math.random()*3*scale})}}
function textBurst(x,y,val,kind='damage'){if(stageView.texts.length>=45)stageView.texts.shift();stageView.texts.push({x,y,txt:(kind==='heal'?'+':'−')+Math.round(val),life:.9,color:kind==='heal'?'#96ffad':'#fff3bb'})}
function spawnImpact(x,y,kind){const art=VFX.IMPACT[kind]||VFX.PROJECTILE[kind],life=kind==='sunrise-heal'?.76:art?Math.max(.32,(VFX.PAINT_MS[art]||400)/1000):kind==='mage'?.85:.56;stageView.impacts.push({x,y,kind,life,max:life});if(stageView.impacts.length>60)stageView.impacts.shift()}
function spawnProjectile(src,dst,kind){const color=kind==='mage'?'#ff9b43':kind==='archer'?'#a2ff8b':'#d8b4ff';stageView.projectiles.push({x:src.x,y:src.y-62,fromX:src.x,fromY:src.y-62,toX:dst.x,toY:dst.y-38,kind,color,age:0,duration:kind==='mage'?.32:.22})}
function drawV115Shot(shot,x,y,f){
 const angle=Math.atan2(shot.toY-shot.fromY,shot.toX-shot.fromX);
 if(VFX3D.SHOTS[shot.visual]&&VFX3D.drawShot(ctx,volumetricImages,shot,x,y,angle,f))return;
 if(['crossbow-sentinel','bombardier','storm-caller','chrono-sage','time-aura'].includes(shot.visual)){
  drawV118Shot(shot,x,y,angle,f);return;
 }
 if(['frost-weaver','alchemist','grove-warden','green-tonic','forest-shield'].includes(shot.visual)){
  drawV117Shot(shot,x,y,angle,f);return;
 }
 const painted=VFX.PROJECTILE[shot.visual];
 if(painted){
  // 16×16 tactical scale: readable painted silhouettes, no blur hiding the physical arrow.
  if(painted==='arrow'){
   ctx.save();ctx.globalAlpha=.34;ctx.strokeStyle='#e4f2d8';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(x-Math.cos(angle)*57,y-Math.sin(angle)*57);ctx.lineTo(x-Math.cos(angle)*36,y-Math.sin(angle)*36);ctx.stroke();ctx.restore();
  }
  if(drawPaintedEffect(painted,x,y,painted==='fireball'?.93:1,angle,painted==='heal'?.94:1))return;
 }
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 if(shot.visual==='longbow-ranger'){
  // Physical arrow: shaft, steel tip and white feather fletching. No neon orb.
  ctx.lineWidth=2.2;ctx.strokeStyle='#b9a77c';ctx.beginPath();ctx.moveTo(-19,0);ctx.lineTo(12,0);ctx.stroke();
  ctx.fillStyle='#e1eddf';ctx.beginPath();ctx.moveTo(21,0);ctx.lineTo(10,-3.4);ctx.lineTo(10,3.4);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ddf4d1';ctx.lineWidth=1.6;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-19,0);ctx.lineTo(-12,side*5);ctx.lineTo(-8,0);ctx.stroke()}
 }else if(shot.visual==='ember-adept'){
  const pulse=1+.1*Math.sin(f*30);ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='#c94d18a8';ctx.beginPath();ctx.moveTo(-18,0);ctx.quadraticCurveTo(-7,-11,5,-8);ctx.quadraticCurveTo(16,0,5,8);ctx.quadraticCurveTo(-8,9,-18,0);ctx.fill();
  const grad=ctx.createRadialGradient(2,0,1,2,0,10*pulse);grad.addColorStop(0,'#fffbd2');grad.addColorStop(.42,'#ffcd49');grad.addColorStop(.83,'#f66d22');grad.addColorStop(1,'#e4470700');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(2,0,10*pulse,0,7);ctx.fill();
  ctx.strokeStyle='#ffa344';ctx.lineWidth=2;for(let j=0;j<2;j++){ctx.beginPath();ctx.moveTo(-7-j*8,Math.sin(f*15+j)*3);ctx.lineTo(-14-j*7,Math.cos(f*12+j)*5);ctx.stroke()}
 }else if(shot.visual==='dawn-cleric'){
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#a4bfff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(-5,0);ctx.stroke();
  ctx.fillStyle='#f5eaff';ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(0,-6);ctx.lineTo(-10,0);ctx.lineTo(0,6);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b8a6f7';ctx.stroke();
 }else if(shot.visual==='sunrise-heal'){
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='#d6ffd9';ctx.beginPath();ctx.ellipse(0,0,7,5,0,0,7);ctx.fill();
  ctx.strokeStyle='#5bdfa8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-11,0);ctx.quadraticCurveTo(-15,-7,-20,-2);ctx.moveTo(-11,0);ctx.quadraticCurveTo(-15,7,-20,2);ctx.stroke();
  ctx.strokeStyle='#f8ebac';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(0,9);ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.stroke();
 }
 ctx.restore();
}
function drawV117Shot(shot,x,y,angle,f){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineJoin='round';
 const kind=shot.visual;
 if(kind==='frost-weaver'){
  // A FACETED icicle, not a blue ball: long crystal point, central ridge and frost wake.
  ctx.fillStyle='#56bafa88';ctx.beginPath();ctx.moveTo(-31,0);ctx.lineTo(-16,-9);ctx.lineTo(1,-8);ctx.lineTo(22,0);ctx.lineTo(1,8);ctx.lineTo(-16,9);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e7fbff';ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(22,0);ctx.lineTo(-12,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#aeeaff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(22,0);ctx.moveTo(-13,-7);ctx.lineTo(-13,7);ctx.stroke();
  ctx.strokeStyle='#97e2ff';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-23-i*6,i%2?5:-5);ctx.lineTo(-35-i*6,i%2?10:-10);ctx.stroke()}
 }else if(kind==='alchemist'||kind==='green-tonic'){
  const green=kind==='green-tonic',liq=green?'#72e79e':'#fd8538';
  // A real outlined glass medicine flask with cork, neck, swirling colored liquid.
  ctx.strokeStyle='#f3f1d4';ctx.fillStyle='#d7efff48';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(-6,-4);ctx.lineTo(-8,6);ctx.quadraticCurveTo(0,12,8,6);ctx.lineTo(6,-4);ctx.lineTo(8,-8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=liq;ctx.beginPath();ctx.moveTo(-7,1);ctx.quadraticCurveTo(0,-1,7,1);ctx.lineTo(8,6);ctx.quadraticCurveTo(0,11,-8,6);ctx.closePath();ctx.fill();
  ctx.fillStyle='#cfab78';ctx.fillRect(-4,-12,8,4);ctx.strokeStyle=green?'#a4ffd3':'#ffa462';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-12,2);ctx.quadraticCurveTo(-18,0,-22,-5);ctx.stroke();
  for(let i=0;i<3;i++){ctx.globalAlpha=.6-i*.13;ctx.beginPath();ctx.arc(-20-i*5,(i%2?5:-5),1.5,0,7);ctx.stroke()}
 }else if(kind==='grove-warden'||kind==='forest-shield'){
  const shield=kind==='forest-shield';ctx.fillStyle=shield?'#c0ffd0':'#7fd368';ctx.strokeStyle=shield?'#b1eeb4':'#4c9a57';ctx.lineWidth=1.5;
  // Seed-thorn projectile or leafy translucent shield-orb; never a round generic light ball.
  ctx.beginPath();ctx.moveTo(18,0);ctx.quadraticCurveTo(5,-12,-10,-5);ctx.quadraticCurveTo(-2,9,18,0);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(15,0);ctx.moveTo(-5,-2);ctx.lineTo(-13,-8);ctx.moveTo(0,1);ctx.lineTo(-8,9);ctx.stroke();
  for(let k=0;k<2;k++){ctx.beginPath();ctx.moveTo(-19-k*9,-3+k*5);ctx.lineTo(-27-k*9,-8+k*7);ctx.stroke()}
 }
 ctx.restore();
}
function drawV118Shot(shot,x,y,angle,f){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineJoin='round';ctx.lineCap='round';
 const kind=shot.visual;
 if(kind==='crossbow-sentinel'){
  // Heavy steel bolt: broad physical metal tip and thick shaft, twice regular arrow thickness.
  ctx.strokeStyle='#b8a986';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-25,0);ctx.lineTo(15,0);ctx.stroke();
  ctx.fillStyle='#e0e8e3';ctx.strokeStyle='#8197aa';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(29,0);ctx.lineTo(12,-6);ctx.lineTo(15,0);ctx.lineTo(12,6);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#e6d1a6';for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-18,side*5);ctx.lineTo(-11,0);ctx.stroke()}
 }else if(kind==='bombardier'){
  // Copper bomb shell with brass ribs, orange exhaust and metallic core.
  ctx.fillStyle='#ed893c';ctx.beginPath();ctx.moveTo(-31,0);ctx.lineTo(-12,-8);ctx.lineTo(-12,8);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6a4037';ctx.strokeStyle='#ebbd75';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(1,0,15,11,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#c6985c';ctx.fillRect(-1,-10,5,20);ctx.fillStyle='#ffd9a5';ctx.beginPath();ctx.arc(10,-3,3,0,7);ctx.fill();
  ctx.strokeStyle='#ffbc61';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,-9);ctx.lineTo(-23,-13);ctx.moveTo(-14,9);ctx.lineTo(-23,14);ctx.stroke();
 }else if(kind==='storm-caller'){
  // Angled lightning filament with forks, no generic light orb.
  ctx.strokeStyle='#527dff';ctx.lineWidth=9;ctx.globalAlpha=.3;ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-12,-9);ctx.lineTo(2,7);ctx.lineTo(17,-5);ctx.lineTo(34,0);ctx.stroke();
  ctx.globalAlpha=1;ctx.strokeStyle='#d5f7ff';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-12,-9);ctx.lineTo(2,7);ctx.lineTo(17,-5);ctx.lineTo(34,0);ctx.stroke();
  ctx.strokeStyle='#9fd5ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-9);ctx.lineTo(-8,-18);ctx.lineTo(-2,-21);ctx.moveTo(17,-5);ctx.lineTo(22,-13);ctx.stroke();
 }else if(kind==='chrono-sage'||kind==='time-aura'){
  const heal=kind==='time-aura';ctx.strokeStyle=heal?'#b1ffee':'#f7e3a2';ctx.lineWidth=2;
  ctx.save();ctx.rotate(f*4);ctx.beginPath();ctx.ellipse(0,0,14,10,0,0,7);ctx.stroke();ctx.restore();
  ctx.fillStyle=heal?'#b2fff1':'#ffe3a1';ctx.beginPath();ctx.moveTo(-8,-10);ctx.lineTo(8,-10);ctx.lineTo(0,0);ctx.lineTo(8,10);ctx.lineTo(-8,10);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle=heal?'#5dedcd':'#c9a65f';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-8,-10);ctx.lineTo(8,-10);ctx.moveTo(-8,10);ctx.lineTo(8,10);ctx.stroke();
  ctx.fillStyle='#fff9d6';ctx.beginPath();ctx.arc(0,0,2.2,0,7);ctx.fill();
 }
 ctx.restore();
}
function drawV115Impact(fx,f){
 const x=fx.x,y=fx.y-38,fade=1-f;
 if(VFX3D.IMPACTS[fx.kind]&&VFX3D.drawImpact(ctx,volumetricImages,fx,f))return;
 if(['crossbow-sentinel','bombardier','storm-caller','chrono-sage','shadowblade','time-aura','armor-break'].includes(fx.kind)){
  drawV118Impact(fx,f);return;
 }
 if(['pikeman','berserker','frost-weaver','alchemist','grove-warden','forest-shield','green-tonic'].includes(fx.kind)){
  drawV117Impact(fx,f);return;
 }
 const painted=VFX.IMPACT[fx.kind];
 if(painted){
  const pop=f<.16?f/.16:Math.max(0,(1-f)/.84),scale=.8+f*.36;
  if(drawPaintedEffect(painted,x,y,scale,painted==='sword'?-.15:0,.92*pop))return;
 }
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;ctx.lineCap='round';
 if(fx.kind==='shieldwarden'){
  // A short, dense shield contact wedge, readable without shockwave clutter.
  ctx.strokeStyle='#f5d894';ctx.lineWidth=3.5*fade+.5;ctx.beginPath();ctx.arc(-6,0,8+f*15,-.95,.95);ctx.stroke();
  ctx.fillStyle='#f3e9cf';ctx.fillRect(3+f*9,-2,5*fade+1,4);
 }else if(fx.kind==='swordsman'){
  ctx.rotate(-.72);ctx.strokeStyle='#fff1cc';ctx.lineWidth=3.5*fade+.6;ctx.beginPath();ctx.moveTo(-18-f*7,-18+f*4);ctx.quadraticCurveTo(0,-1,18+f*7,20-f*4);ctx.stroke();
  ctx.strokeStyle='#ef6e66';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-21,-12);ctx.lineTo(16,24);ctx.stroke();
 }else if(fx.kind==='longbow-ranger'){
  ctx.strokeStyle='#e0f6d4';ctx.lineWidth=2.5*fade+.5;ctx.beginPath();ctx.moveTo(-19-f*8,-1);ctx.lineTo(14+f*18,-1);ctx.stroke();
  ctx.strokeStyle='#85bba3';ctx.lineWidth=1;for(const h of [-1,1]){ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-1,h*(4+f*6));ctx.stroke()}
 }else if(fx.kind==='ember-adept'){
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ff9a35';ctx.lineWidth=4*fade+1;ctx.beginPath();ctx.arc(0,0,9+f*23,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#ffdb78';for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ctx.beginPath();ctx.arc(Math.cos(a)*(9+f*19),Math.sin(a)*(9+f*19),2.3*fade,0,7);ctx.fill()}
 }else if(fx.kind==='dawn-cleric'){
  ctx.strokeStyle='#e6d8ff';ctx.lineWidth=2.2*fade+.4;ctx.beginPath();ctx.moveTo(-10-f*5,0);ctx.lineTo(10+f*5,0);ctx.moveTo(0,-10-f*5);ctx.lineTo(0,10+f*5);ctx.stroke();
 }else if(fx.kind==='sunrise-heal'){
  // A small green halo ON THE FLOOR of the ally; separate from the flying healing orb.
  ctx.translate(0,37);ctx.strokeStyle='#6be9b2';ctx.lineWidth=3*fade+.3;ctx.beginPath();ctx.ellipse(0,0,14+f*18,5+f*7,0,0,7);ctx.stroke();
  ctx.strokeStyle='#e8ffc1';ctx.lineWidth=2.2*fade;ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,-15);ctx.moveTo(-7,-23);ctx.lineTo(7,-23);ctx.stroke();
 }
 ctx.restore();
}
function drawV117Impact(fx,f){
 const fade=1-f,x=fx.x,y=fx.y-38;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;ctx.lineCap='round';ctx.lineJoin='round';
 if(fx.kind==='pikeman'){
  ctx.strokeStyle='#9eefff';ctx.lineWidth=3*fade+1;ctx.beginPath();ctx.moveTo(-26-f*9,1);ctx.lineTo(22+f*12,1);ctx.stroke();
  ctx.fillStyle='#dfffff';ctx.beginPath();ctx.moveTo(27+f*9,1);ctx.lineTo(13,-5);ctx.lineTo(15,7);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b9d2fc';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-11,-10);ctx.lineTo(-4,-4);ctx.moveTo(-10,11);ctx.lineTo(-3,5);ctx.stroke();
 }else if(fx.kind==='berserker'){
  ctx.strokeStyle='#eec17a';ctx.lineWidth=6*fade+1;ctx.beginPath();ctx.arc(0,0,15+f*20,-2.45,.3);ctx.stroke();
  ctx.strokeStyle='#fff3cd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18+f*20,-2.35,.1);ctx.stroke();
  ctx.fillStyle='#c29a65';for(let i=0;i<3;i++){const a=(-2+i)*.75;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*(14+f*25),Math.sin(a)*(14+f*25));ctx.lineTo(Math.cos(a+.16)*(15+f*20),Math.sin(a+.16)*(15+f*20));ctx.fill()}
 }else if(fx.kind==='frost-weaver'){
  ctx.strokeStyle='#b2edff';ctx.lineWidth=2.5*fade+.5;
  for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*5,Math.sin(a)*5);ctx.lineTo(Math.cos(a)*(15+f*19),Math.sin(a)*(15+f*19));ctx.stroke()}
  ctx.fillStyle='#d2f8ff77';ctx.beginPath();ctx.moveTo(-8,2);ctx.lineTo(0,-12);ctx.lineTo(10,-4);ctx.lineTo(4,12);ctx.closePath();ctx.fill();
 }else if(fx.kind==='alchemist'){
  ctx.strokeStyle='#d3ff81';ctx.lineWidth=2.5*fade+1;ctx.beginPath();ctx.arc(0,0,10+f*17,-.1,Math.PI*1.45);ctx.stroke();
  ctx.fillStyle='#9bed65';for(let i=0;i<5;i++){const a=i*2.6;ctx.beginPath();ctx.arc(Math.cos(a)*(8+f*22),Math.sin(a)*(5+f*14),1.5+fade*1.4,0,7);ctx.fill()}
 }else if(fx.kind==='grove-warden'||fx.kind==='forest-shield'){
  ctx.translate(0,35);ctx.strokeStyle='#a4ef96';ctx.lineWidth=2.6*fade+1;ctx.beginPath();ctx.ellipse(0,0,13+f*25,5+f*12,0,0,7);ctx.stroke();
  for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(sign*9,-4);ctx.quadraticCurveTo(sign*(19+f*15),-26,sign*(7+f*13),-36);ctx.stroke()}
 }else if(fx.kind==='green-tonic'){
  ctx.translate(0,35);ctx.strokeStyle='#a2f6b9';ctx.lineWidth=2.7*fade+1;ctx.beginPath();ctx.ellipse(0,0,11+f*23,4+f*9,0,0,7);ctx.stroke();
  ctx.fillStyle='#a9f3b6';ctx.fillRect(-2,-27,4,15);ctx.fillRect(-8,-22,16,4);
 }
 ctx.restore();
}
function drawV118Impact(fx,f){
 const x=fx.x,y=fx.y-39,fade=1-f;ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;ctx.lineCap='round';ctx.lineJoin='round';
 if(fx.kind==='crossbow-sentinel'){
  ctx.strokeStyle='#d3edf9';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-25-f*4,0);ctx.lineTo(26+f*14,0);ctx.stroke();
  ctx.strokeStyle='#7792aa';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(9,-8);ctx.lineTo(18,0);ctx.lineTo(9,8);ctx.stroke();
 }else if(fx.kind==='bombardier'){
  // Angular burst and four fragments: a controlled splash explosion, not a bright screen-filling ring.
  const rad=13+f*29;ctx.fillStyle='#ffaf4f';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,rr=rad*(i%2?.52:1);if(i===0)ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff0c0';ctx.beginPath();ctx.arc(0,0,7+f*6,0,7);ctx.fill();
  ctx.fillStyle='#bc7851';for(let i=0;i<4;i++){const a=i*Math.PI/2+.25;ctx.fillRect(Math.cos(a)*(rad+5),Math.sin(a)*(rad+5),3,5)}
 }else if(fx.kind==='storm-caller'){
  ctx.strokeStyle='#bdeaff';ctx.lineWidth=3*fade+1;for(let i=0;i<3;i++){const a=i*Math.PI*2/3,xx=Math.cos(a)*(15+f*18),yy=Math.sin(a)*(15+f*18);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(xx*.42,yy*.15);ctx.lineTo(xx*.7,yy*.75);ctx.lineTo(xx,yy);ctx.stroke()}
 }else if(fx.kind==='chrono-sage'||fx.kind==='time-aura'){
  ctx.translate(0,31);ctx.strokeStyle=fx.kind==='time-aura'?'#84f2d5':'#f6d49a';ctx.lineWidth=2.3;
  ctx.beginPath();ctx.ellipse(0,0,11+f*21,5+f*11,0,0,7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-5,-36);ctx.lineTo(5,-36);ctx.lineTo(-3,-26);ctx.lineTo(5,-16);ctx.lineTo(-5,-16);ctx.stroke();
 }else if(fx.kind==='shadowblade'){
  ctx.strokeStyle='#ecb4dc';ctx.lineWidth=4*fade+.8;ctx.beginPath();ctx.moveTo(-16-f*7,-18);ctx.quadraticCurveTo(0,0,18+f*9,19);ctx.stroke();
  ctx.strokeStyle='#f75e91';ctx.beginPath();ctx.moveTo(17+f*8,-18);ctx.quadraticCurveTo(0,0,-16-f*7,19);ctx.stroke();
 }else if(fx.kind==='armor-break'){
  ctx.strokeStyle='#ffcd90';ctx.lineWidth=3*fade+.8;ctx.beginPath();ctx.moveTo(-11,-12);ctx.lineTo(0,-18);ctx.lineTo(13,-12);ctx.lineTo(10,8);ctx.lineTo(0,18);ctx.lineTo(-10,8);ctx.closePath();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-3,-13);ctx.lineTo(3,-3);ctx.lineTo(-4,3);ctx.lineTo(7,14);ctx.stroke();
 }
 ctx.restore();
}
function drawBattleFX(dt){
 for(const shot of stageView.projectiles){if(shot.age<0)continue;const f=Math.min(1,shot.age/shot.duration),x=mix(shot.fromX,shot.toX,f),y=mix(shot.fromY,shot.toY,f)-Math.sin(f*Math.PI)*(shot.visual==='longbow-ranger'?7:19);
  if(shot.visual){drawV115Shot(shot,x,y,f);continue;}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=shot.color;ctx.lineWidth=shot.kind==='mage'?9:4;ctx.shadowColor=shot.color;ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(x-(shot.toX-shot.fromX)*.045,y-(shot.toY-shot.fromY)*.045);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#fff8d6';ctx.beginPath();ctx.arc(x,y,shot.kind==='mage'?7:3,0,Math.PI*2);ctx.fill();ctx.restore()}
 // Arrows remain visibly lodged for a brief moment instead of vanishing on impact.
 for(const stuck of stageView.embeddedArrows){stuck.life-=dt;if(stuck.life<=0)continue;
  const fade=Math.min(1,stuck.life/.16);
  drawPaintedEffect('arrow',stuck.x,stuck.y,.44,stuck.angle,fade*.85);
 }
 stageView.embeddedArrows=stageView.embeddedArrows.filter(a=>a.life>0);
 // projectile lifecycle is handled by battleStepV73, not canvas render
 for(const fx of stageView.impacts){fx.life-=dt;const f=1-Math.max(0,fx.life)/fx.max,rad=fx.kind==='mage'?12+f*74:fx.kind==='heal'?9+f*65:5+f*33;
  if(VFX3D.IMPACTS[fx.kind]||MOTION.HEROES[fx.kind]||['sunrise-heal','green-tonic','forest-shield','time-aura','armor-break'].includes(fx.kind)){drawV115Impact(fx,f);continue;}
  const color=fx.kind==='mage'?'#ff843c':fx.kind==='heal'?'#87ffad':fx.kind==='archer'?'#c0ff8a':fx.kind==='guardian'?'#ffe4a0':'#ffe19a';
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-f);ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=22;ctx.lineWidth=fx.kind==='mage'?6:4;
  ctx.beginPath();ctx.ellipse(fx.x,fx.y-12,rad,rad*.36,0,0,Math.PI*2);ctx.stroke();
  if(fx.kind==='mage'||fx.kind==='guardian'){ctx.beginPath();ctx.arc(fx.x,fx.y-37,rad*.63,Math.PI*.18,Math.PI*1.8);ctx.stroke()}
  if(fx.kind==='heal'){ctx.font=`900 ${Math.round(20+f*22)}px Arial`;ctx.textAlign='center';ctx.fillStyle='#acffb6';ctx.fillText('✚',fx.x,fx.y-56-f*25)}
  ctx.restore()
 }
 stageView.impacts=stageView.impacts.filter(e=>e.life>0)
 for(const arc of (statusVfx.chains||[])){
  arc.life-=dt;if(VFX3D.drawChain(ctx,volumetricImages,arc))continue;
  const alpha=Math.max(0,arc.life/arc.max);ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#6cd6ff';ctx.shadowColor='#39b5ff';ctx.shadowBlur=11;ctx.lineWidth=4;ctx.beginPath();
  for(let i=0;i<=8;i++){const f=i/8,x=arc.fromX+(arc.toX-arc.fromX)*f,y=arc.fromY+(arc.toY-arc.fromY)*f+Math.sin(i*2.7+stageView.t*44)*(i===0||i===8?0:9);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();
  ctx.lineWidth=1.4;ctx.strokeStyle='#f7ffff';ctx.stroke();ctx.restore();
 }
 statusVfx.chains=(statusVfx.chains||[]).filter(e=>e.life>0);
 for(const blur of (statusVfx.blinks||[])){
  blur.life-=dt;if(VFX3D.drawBlink(ctx,volumetricImages,blur))continue;
  const f=1-Math.max(0,blur.life)/blur.max;ctx.save();ctx.globalAlpha=(1-f)*.7;ctx.strokeStyle='#ca8cef';ctx.lineWidth=7*(1-f)+1;ctx.setLineDash([10,8]);ctx.shadowColor='#7a35d1';ctx.shadowBlur=13;ctx.beginPath();ctx.moveTo(blur.x,blur.y-38);ctx.lineTo(blur.tx,blur.ty-38);ctx.stroke();ctx.restore();
 }
 statusVfx.blinks=(statusVfx.blinks||[]).filter(e=>e.life>0);
}
function drawParticles(dt){for(const p of stageView.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=85*dt;p.life-=dt;ctx.globalAlpha=Math.max(0,p.life/.8);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.1,p.r),0,7);ctx.fill()}ctx.globalAlpha=1;stageView.particles=stageView.particles.filter(p=>p.life>0);for(const d of stageView.texts){d.y-=32*dt;d.life-=dt;ctx.globalAlpha=Math.max(0,d.life);ctx.font='800 23px Inter,Arial';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#342036';ctx.strokeText(d.txt,d.x,d.y);ctx.fillStyle=d.color;ctx.fillText(d.txt,d.x,d.y)}ctx.globalAlpha=1;stageView.texts=stageView.texts.filter(d=>d.life>0)}
// Single authoritative stat rule for both battle and inspection; merging therefore visibly changes power.
function unitStats(u){const ownBoost=['endless','pve','boss'].includes(game.mode)&&u.team!=='red'?game.overflow:{};const result=STATS.calculate(u.type,Object.values(u.items||{}).filter(Boolean),u.stars||0,ownBoost);
 if(['endless','pve','boss'].includes(game.mode)&&u.team==='red'&&u.endlessMultiplier){const m=u.endlessMultiplier*(u.isBoss?u.bossPower||1:1);return {...result,hp:Math.max(1,Math.round(result.hp*m)),atk:Math.max(1,Math.round(result.atk*m)),attack:Math.max(1,Math.round(result.atk*m)),def:Math.round(result.def*m),armor:Math.round(result.def*m)};}
 return result;}
function makeEntity(o){const st=unitStats(o);return {...o,c:o.c,r:o.r,hp:st.hp,maxHp:st.hp,atk:st.atk,def:st.def,range:st.range,supportRange:st.supportRange,critChance:st.critChance,cdrPct:st.cdrPct,targeting:TYPE[o.type].targeting,gap:st.gap,step:st.speed,hitFlash:0,cool:Math.random()*.65,healCool:STATS.cooldownSeconds(st,1800),attackCount:0,buffs:{},tickClock:0,ward:0,moving:false,walkPhase:0}}
// A stable random stream per hero, independent of particle effects and browser FPS.
// Both sides use the same canonical owner/opponent keys, despite mirrored screens.
function pvpBattleRandom(u){if(game.mode!=='pvp'||!u?.pvpSeed)return Math.random();
 let s=u.pvpSeed>>>0;s^=s<<13;s^=s>>>17;s^=s<<5;u.pvpSeed=s>>>0;
 return (u.pvpSeed>>>0)/4294967296;
}
function preparePvpBattleOrder(units){if(game.mode!=='pvp'||!pvpRoomState?.id)return;
 const owner=window.EL_PVP_ONLINE_V138?.getUserId?.()===pvpRoomState.owner_id;
 const battleKey=pvpRoomState.id+':'+pvpRoomState.wave+':'+pvpRoomState.battle_started_at;
 for(const u of units){
  const ownTeam=u.team==='blue',onOwnerSide=ownTeam===owner;
  const canonicalCol=ownTeam?u.c:15-u.c;
  u.pvpKey=(onOwnerSide?'0':'1')+':'+u.type+':'+canonicalCol.toFixed(3)+':'+u.r.toFixed(3);
  let hash=2166136261;for(const ch of battleKey+':'+u.pvpKey){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)>>>0;}
  u.pvpSeed=hash||1;
  if(!u.isSummon)u.cool=pvpBattleRandom(u)*.65;
 }
 const sorted=[...units].sort((a,b)=>a.pvpKey.localeCompare(b.pvpKey));
 sorted.forEach((u,i)=>u.pvpOrder=i);
}
function endlessSummons(main){const base=Object.fromEntries(TYPES.map(t=>[t.id,{hp:t.hp,atk:t.atk,def:t.def}]));const spawned=SUMMON.spawn(main,base,0);
 for(const summon of spawned){const m=summon.team==='red'&&['endless','pve','boss'].includes(game.mode)?(game.mode==='pve'?PVE.difficulty(game.round):game.mode==='boss'?BOSS.difficulty(game.round):ENDLESS.difficulty(game.round)):summon.team==='blue'&&['endless','pve','boss'].includes(game.mode)?Math.pow(1.1,game.overflow.army):1;
  summon.maxHp=Math.max(1,Math.round(summon.maxHp*m));summon.hp=summon.maxHp;summon.atk=Math.max(1,Math.round(summon.atk*m));summon.def=Math.max(0,Math.round(summon.def*m));}
 return spawned;}
function readyUnits(){const allies=game.units.filter(u=>u.c!==null&&u.r!==null).slice(0,8).map(makeEntity);
 const foes=PREVIEW_FOES.map(u=>({...u,items:{...u.items},hp:u.maxHp,buffs:{},cool:Math.random()*.65,hitFlash:0,tickClock:0,ward:0}));
 const main=[...allies,...foes];return [...main,...endlessSummons(main)];}
function previewSummons(){const deployed=game.units.filter(u=>u.c!==null&&u.r!==null).slice(0,8).map(makeEntity);
 return endlessSummons([...deployed,...PREVIEW_FOES]);
}
function resetScene(){battlePaused=false;$('battlePauseOverlay').classList.add('hidden');hoveredUnit=null;stageView.phase='prepare';stageView.entities=[];stageView.particles=[];stageView.texts=[];stageView.impacts=[];stageView.projectiles=[];stageView.embeddedArrows=[];stageView.pendingMelee=[];statusVfx={aoes:[],slashes:[],pulses:[]};stageView.t=0;stageView.last=0;stageView.roundWinner=null;const ended=isRunEnded(),label=game.mode==='pve'?'PVE':game.mode==='boss'?'BOSS':game.mode==='pvp'?'PVP':'ENDLESS';game.phase=ended?'ended':'prepare';$('phaseTag').textContent=ended?'KẾT THÚC '+label:'CHUẨN BỊ';$('battleBtn').textContent=game.mode==='pvp'?'⚔ KHÓA ĐỘI HÌNH / SẴN SÀNG':ended?'✕ HẾT LƯỢT '+label:'⚔ BẮT ĐẦU GIAO CHIẾN';$('battleBtn').disabled=ended;$('arenaMessage').classList.remove('show');SOUND.setScene('menu');syncUI()}
let PREVIEW_FOES=[];
function refreshWaveFoes(){if(game.mode==='pvp'){
 PREVIEW_FOES=pvpRemoteTeam.map((enemy,i)=>{const u=makeUnit(enemy.type,15-Number(enemy.c),Number(enemy.r),'red');u.uid=-i-1;u.stars=Number(enemy.stars)||0;u.items=Object.fromEntries(['weapon','armor','charm'].map(slot=>[slot,enemy.items?.[slot]?ITEM[enemy.items[slot]]:null]));return makeEntity(u)});
 return {wave:game.round,enemies:PREVIEW_FOES,multiplier:1};
 }
 const unitIds=FULL.units.map(x=>x.id),plan=game.mode==='pve'?PVE.wavePlan(game.round,game.pve.seed,unitIds,FULL.items):game.mode==='boss'?BOSS.wavePlan(game.round,game.boss.seed,unitIds,FULL.items):ENDLESS.wavePlan(game.round,game.endless.seed,unitIds,FULL.items);
 PREVIEW_FOES=plan.enemies.map((enemy,i)=>{const u=makeUnit(enemy.type,enemy.c,enemy.r,'red');u.uid=-i-1;u.stars=enemy.stars;u.items=Object.fromEntries(['weapon','armor','charm'].map(slot=>[slot,enemy.items[slot]?ITEM[enemy.items[slot]]:null]));u.endlessMultiplier=plan.multiplier;u.isBoss=Boolean(enemy.isBoss);u.bossPower=enemy.bossPower||1;u.bossSkill=enemy.bossSkill;u.bossOrdinal=enemy.bossOrdinal;return makeEntity(u)});
 return plan;}
refreshWaveFoes();
function startBattle(){if(game.mode==='pvp'&&!pvpAllowStart){const online=window.EL_PVP_ONLINE_V138,serverState=online?.getRoom?.();if(['result','conflict'].includes(serverState?.status))void online.next();else if(serverState?.status==='playing'&&game.phase==='prepare')void online.ready();else notice('Đội hình đã khóa hoặc đang chiến đấu. Mở PHÒNG PVP để xem trạng thái.');return;}
 if(isRunEnded()&&!(game.mode==='pvp'&&pvpAllowStart))return notice((game.mode==='pve'?'PvE':game.mode==='boss'?'Boss':'Endless')+' đã kết thúc. Chọn CHƠI LẠI trong Cài đặt để mở hành trình mới.');if(game.phase==='battle')return;
 if(game.phase==='result'){if(stageView.roundWinner==='blue'){game.round++;activeProgress().pendingNext=0;game.shopRerolls=0;newShopStock();writeBossCheckpoint();refreshWaveFoes();resetScene();notice('Sang ải '+game.round+'! Giá làm mới Shop trở lại 2 vàng.');}
  else{resetScene();notice(game.mode==='boss'?'BOSS · chuẩn bị lại ải '+game.round+'.':'Thử lại ải '+game.round+' — quân AI và độ khó giữ nguyên; dùng vàng vừa nhận để mạnh hơn.');}return;}
 const players=game.units.filter(u=>u.c!==null&&u.r!==null);if(!players.length){notice('Phải triển khai ít nhất một lính!');return}
 stageView.entities=readyUnits();preparePvpBattleOrder(stageView.entities);pvpBattleAccumulator=0;pvpBattleClockMs=game.mode==='pvp'?performance.now():null;stageView.t=0;stageView.phase=game.phase='battle';stageView.particles=[];stageView.texts=[];stageView.impacts=[];stageView.projectiles=[];stageView.embeddedArrows=[];stageView.pendingMelee=[];statusVfx={aoes:[],slashes:[],pulses:[]};$('phaseTag').textContent='ĐANG GIAO TRANH';$('battleBtn').textContent='⚔ ĐANG CHIẾN ĐẤU';$('battleBtn').disabled=true;SOUND.setScene('battle');playSfx('battle-start');if(stageView.entities.some(u=>u.isSummon))playSfx('summon');notice('Đã vào giao tranh!');syncUI();}
function battleStep(dt){stageView.t+=dt;let units=stageView.entities;for(const u of units){if(u.hp<=0)continue;u.hitFlash=Math.max(0,(u.hitFlash||0)-dt);u.cool-=dt;u.healCool-=dt;
const opposites=units.filter(e=>e.team!==u.team&&e.hp>0);if(!opposites.length)continue;
// support healer selects lowest HP ally, other units seek nearest living enemy
if(combatRole(u.type)==='healer'&&u.healCool<=0&&stageView.t<90){let friends=units.filter(e=>e.team===u.team&&e.hp>0&&e.hp<e.maxHp*.85).sort((a,b)=>(a.hp/a.maxHp)-(b.hp/b.maxHp));if(friends[0]){let f=friends[0];let heal=Math.min(f.maxHp-f.hp,68);f.hp+=heal;u.healCool=3.1;let p=pos(f.c,f.r);textBurst(p.x,p.y-75,heal,'heal');addParticles(p.x,p.y-35,'#a4ffad',22);spawnImpact(p.x,p.y,'heal');continue}}
let target=opposites.reduce((a,b)=>Math.hypot(a.c-u.c,a.r-u.r)<Math.hypot(b.c-u.c,b.r-u.r)?a:b);let d=Math.hypot(u.c-target.c,u.r-target.r);
if(d>u.range*.90){let speed=u.step*1.6*dt;u.c+=((target.c-u.c)/d)*speed;u.r+=((target.r-u.r)/d)*speed;u.c=Math.max(-.5,Math.min(15.5,u.c));u.r=Math.max(-.5,Math.min(15.5,u.r))}
else if(u.cool<=0){u.cool=u.gap;let dmg=Math.max(7,Math.round(u.atk*(.72+Math.random()*.32)-target.def*.36));target.hp=Math.max(0,target.hp-dmg);let p=pos(target.c,target.r),src=pos(u.c,u.r);let color=combatRole(u.type)==='mage'?'#ff902b':combatRole(u.type)==='archer'?'#88ff5e':combatRole(u.type)==='healer'?'#e6b0ff':'#ffd67c';addParticles(p.x,p.y-40,color,combatRole(u.type)==='mage'?20:10);textBurst(p.x,p.y-78,dmg);spawnImpact(p.x,p.y,u.type);if(u.range>2)spawnProjectile(src,p,u.type);target.hitFlash=.18;playSfx(combatRole(u.type));if(combatRole(u.type)==='mage'&&Math.random()<.38){for(const other of opposites.filter(e=>e!==target&&e.hp>0&&Math.hypot(e.c-target.c,e.r-target.r)<1.8)){other.hp=Math.max(0,other.hp-20);let op=pos(other.c,other.r);addParticles(op.x,op.y-35,'#fa7241',8)}}}}
// At 90s, forbid healing; from 91s apply 2% max HP per second, and deterministically break ties.
if(stageView.t>90){const before=[0,0];const active=units.filter(u=>u.hp>0);for(const u of active){before[u.team==='blue'?0:1]+=u.hp/u.maxHp;u.hp=Math.max(0,u.hp-u.maxHp*.02*dt)}const blue=units.filter(e=>e.team==='blue'&&e.hp>0);const red=units.filter(e=>e.team==='red'&&e.hp>0);if(!blue.length&&!red.length){finish(before[0]>=before[1]?'blue':'red');return}}
let blue=units.filter(e=>e.team==='blue'&&e.hp>0),red=units.filter(e=>e.team==='red'&&e.hp>0);if(!blue.length||!red.length){finish(blue.length?'blue':'red');return}if(stageView.t>150){let p=blue.reduce((s,u)=>s+u.hp/u.maxHp,0),q=red.reduce((s,u)=>s+u.hp/u.maxHp,0);finish(p>=q?'blue':'red')}
}
// V10 compact summon palettes; no screen shake or particle bursts beyond the shared pool.
const SUMMON_COLOR={'summon-wolf':'#d5e9ff','summon-void-eye':'#b982ff','summon-beetle':'#9be766','summon-spirit-hawk':'#a9e6ff','summon-gear-drone':'#f7cf75'};
// V7.3 concept combat renderer: projectiles resolve ON IMPACT, skills apply tile AoE and DOT.
function startActionV115(u,kind,target){if(!MOTION.HEROES[u.type]&&!MOTION.MINIONS[u.type])return;const a=pos(u.c,u.r),b=target?pos(target.c,target.r):a;u.motionFacing=b.x<a.x?-1:1;u.action={kind,at:stageView.t,duration:MOTION.MINIONS[u.type] ? .43 : kind==='heal'?.9:.66};SOUND.playSkill(u.type,kind);}
function markDeathV115(v){if(v.hp<=0&&(MOTION.HEROES[v.type]||MOTION.MINIONS[v.type])&&v.deathVisualAt===undefined){v.deathVisualAt=performance.now()/1000;v.moving=false;v.action=null;playSfx(v.isSummon?'PET_FADE':'DEATH')}}
function fxFlash(x,y,kind,power=1){
 if(VFX3D.IMPACTS[kind]||MOTION.HEROES[kind]){spawnImpact(x,y,kind);if(kind==='ember-adept')addParticles(x,y-39,'#ffac55',7,.55);return;}
 const c=SUMMON_COLOR[kind]|| (kind==='mage'?'#ff7d38':kind==='healer'?'#8fffc2':kind==='archer'?'#a7ff7e':kind==='poison'?'#8bec6a':'#ffd48b');addParticles(x,y-45,c,Math.round(SUMMON_COLOR[kind]?5:12+power*13),SUMMON_COLOR[kind]?.55:power);spawnImpact(x,y,kind==='poison'?'archer':kind);statusVfx.slashes.push({x,y,life:.38,max:.38,color:c,size:38+power*25,angle:Math.random()*6.28});if(statusVfx.slashes.length>45)statusVfx.slashes.shift()}
function hitEntity(v,dmg,attacker=null,kind='swordsman',applyStatus=null){if(!v||v.hp<=0)return;const old=v.hp;let take=Math.max(1,Math.round(dmg));if(v.ward>0){const blocked=Math.min(v.ward,take);v.ward-=blocked;take-=blocked;if(blocked){const p=pos(v.c,v.r);statusVfx.pulses.push({x:p.x,y:p.y,life:.42,max:.42,color:'#69e7ff',size:42})}}v.hp=Math.max(0,v.hp-take);v.hitFlash=.24;const p=pos(v.c,v.r);if(take)textBurst(p.x+(Math.random()-.5)*20,p.y-75,take);fxFlash(p.x,p.y,attacker&&(MOTION.HEROES[attacker.type]||MOTION.MINIONS[attacker.type])?attacker.type:kind,kind==='mage'?1.8:1.05);if(applyStatus&&v.hp>0)v.buffs[applyStatus]=Math.max(v.buffs[applyStatus]||0,4);if(old>0&&v.hp<=0){markDeathV115(v);if(!MOTION.HEROES[v.type]&&!MOTION.MINIONS[v.type]){addParticles(p.x,p.y-55,kind==='mage'?'#ffb06e':'#ffd9a6',30,1.6);statusVfx.pulses.push({x:p.x,y:p.y,life:.65,max:.65,color:'#f9be83',size:73})}}playSfx(kind)}
function fireProjectile(u,v,dmg,kind,effect=null){const src=pos(u.c,u.r),dst=pos(v.c,v.r),duration=kind==='mage'?.48:.3;const demo=!!(MOTION.HEROES[u.type]||MOTION.MINIONS[u.type]);stageView.projectiles.push({fromX:src.x,fromY:src.y-(u.isSummon?27:58),toX:dst.x,toY:dst.y-45,kind,visual:demo?u.type:null,color:SUMMON_COLOR[u.type]||(kind==='mage'?'#ff9f42':kind==='archer'?'#9df389':'#ecc7ff'),age:demo?(u.isSummon?-.15:-.21):0,duration,damage:dmg,targetUid:v.uid,attackerUid:u.uid,team:u.team,effect});if(stageView.projectiles.length>50)stageView.projectiles.shift()}
function fireHealOrbV115(u,friend,heal){const src=pos(u.c,u.r),dst=pos(friend.c,friend.r);stageView.projectiles.push({fromX:src.x,fromY:src.y-58,toX:dst.x,toY:dst.y-43,kind:'heal',visual:'sunrise-heal',age:-.32,duration:.44,healAmount:heal,targetUid:friend.uid,attackerUid:u.uid,team:u.team,color:'#a2ffc6'});}
function fireSupportOrbV117(u,friend,visual,amount){
 const src=pos(u.c,u.r),dst=pos(friend.c,friend.r);
 stageView.projectiles.push({fromX:src.x,fromY:src.y-57,toX:dst.x,toY:dst.y-43,kind:'support',visual,age:-.24,duration:.43,supportAmount:amount,targetUid:friend.uid,attackerUid:u.uid,team:u.team,color:'#a2ffc6'});
}
function finishShot(shot){const u=stageView.entities.find(e=>e.uid===shot.attackerUid),v=stageView.entities.find(e=>e.uid===shot.targetUid);if(!v||v.hp<=0)return;hitEntity(v,shot.damage,u,u?.isSummon?u.type:shot.kind,shot.effect);if(u?.isSummon)return;const p=pos(v.c,v.r);if(shot.kind==='mage'){statusVfx.aoes.push({c:v.c,r:v.r,life:1,max:1,team:shot.team});for(const other of stageView.entities){if(other.uid!==v.uid&&other.team!==shot.team&&other.hp>0&&Math.max(Math.abs(other.c-v.c),Math.abs(other.r-v.r))<=1.5)hitEntity(other,Math.round(shot.damage*.44),u,'mage','burn')}v.buffs.burn=5;addParticles(p.x,p.y-45,'#ffad47',36,2)}if(shot.kind==='archer'&&u?.attackCount%3===0)v.buffs.poison=4}
function updateProjectiles(dt){for(const shot of stageView.projectiles){if(shot.age>=shot.duration)continue;shot.age+=dt;if(shot.age>=shot.duration)finishShot(shot)}stageView.projectiles=stageView.projectiles.filter(x=>x.age<x.duration)}
// V9 combat demo uses group-level VFX; individual skills will be implemented in a later production pass.
// This is NOT a full implementation of all trigger/timing conditions.
function skillSignature(u,target){
 if(u.isSummon)return;const t=TYPE[u.type];if(!t?.skillCode)return;
 const id=u.type;let hash=2166136261;for(let i=0;i<id.length;i++)hash=Math.imul(hash^id.charCodeAt(i),16777619)>>>0;
 const effects={burn:'#ff8b42',poison:'#a0ed64',heal:'#88ffbb',shield:'#8fd9ff',stun:'#ffe3a7',damage:'#ffbe84',critical:'#ff6e81',splash:'#ff9c46',chain:'#9daaff',summon:'#d5b0ff',slow:'#8aefff',aura:'#f2c9ff',haste:'#fada82',lifesteal:'#d876a5'};
 const code=t.skillCode,color=effects[code]||['#faac70','#8ad3ff','#c6ff9d','#ddbbfa'][hash%4],v=target||u;
 if(code==='heal'&&stageView.t<90){u.hp=Math.min(u.maxHp,u.hp+Math.round(u.maxHp*.055));textBurst(pos(u.c,u.r).x,pos(u.c,u.r).y-70,Math.round(u.maxHp*.055),'heal')}
 if(code==='shield')u.ward=Math.min(u.maxHp*.25,u.ward+Math.round(u.maxHp*.10));
 if(code==='burn'&&v.hp>0)v.buffs.burn=Math.max(v.buffs.burn||0,3);
 if(code==='poison'&&v.hp>0)v.buffs.poison=Math.max(v.buffs.poison||0,3);
 if(code==='lifesteal'&&stageView.t<90)u.hp=Math.min(u.maxHp,u.hp+Math.round(u.atk*.12));
 const p=pos(v.c,v.r);(statusVfx.runes||=[]).push({x:p.x,y:p.y-33,color,hash,life:.73,max:.73});
 if(statusVfx.runes.length>18)statusVfx.runes.shift();
}
function drawSkillSignatures(dt){for(const rune of (statusVfx.runes||[])){
 rune.life-=dt;const f=1-Math.max(0,rune.life)/rune.max;const spikes=5+rune.hash%7;
 ctx.save();ctx.globalAlpha=(1-f)*.85;ctx.translate(rune.x,rune.y);ctx.rotate((rune.hash%7)*.13+f*.65);ctx.strokeStyle=rune.color;ctx.lineWidth=2.5;
 for(let i=0;i<spikes;i++){const angle=i*Math.PI*2/spikes,inner=12+f*16,outer=27+f*34;
 ctx.beginPath();ctx.moveTo(Math.cos(angle)*inner,Math.sin(angle)*inner*.55);ctx.lineTo(Math.cos(angle)*outer,Math.sin(angle)*outer*.55);ctx.stroke()}
 ctx.beginPath();ctx.ellipse(0,0,22+f*25,11+f*12,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 }statusVfx.runes=(statusVfx.runes||[]).filter(x=>x.life>0)}
function battleStepV73(dt){stageView.t+=dt;const units=stageView.entities;updateProjectiles(dt);
for(const u of units){if(u.hp<=0)continue;u.hitFlash=Math.max(0,(u.hitFlash||0)-dt);u.attackPulse=Math.max(0,(u.attackPulse||0)-dt);u.cool-=dt;u.healCool-=dt;u.tickClock+=dt;for(const kind of ['burn','poison','bleed'])if(u.buffs[kind])u.buffs[kind]=Math.max(0,u.buffs[kind]-dt);if(u.tickClock>=1){u.tickClock-=1;for(const [kind,power] of [['burn',.024],['poison',.018],['bleed',.027]])if(u.buffs[kind]>0){const dot=Math.max(3,Math.round(u.maxHp*power));u.hp=Math.max(0,u.hp-dot);const p=pos(u.c,u.r);textBurst(p.x+(Math.random()-.5)*20,p.y-65,dot);addParticles(p.x,p.y-40,kind==='poison'?'#9beb76':kind==='burn'?'#ff813b':'#f66f77',7)}}if(u.hp<=0)continue;
const foes=units.filter(v=>v.team!==u.team&&v.hp>0);if(!foes.length)continue;
if(combatRole(u.type)==='healer'&&stageView.t<90&&u.healCool<=0){const allies=units.filter(e=>e.team===u.team&&e.hp>0&&e.hp/e.maxHp<.88).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);if(allies.length){const f=allies[0],healing=Math.min(f.maxHp-f.hp,Math.round(74*(1+u.stars*.28)));f.hp+=healing;const p=pos(f.c,f.r);textBurst(p.x,p.y-85,healing,'heal');addParticles(p.x,p.y-35,'#b2ffb8',33,1.4);spawnImpact(p.x,p.y,'heal');statusVfx.pulses.push({x:p.x,y:p.y,life:.92,max:.92,color:'#80ffb1',size:75});u.healCool=3.3;playSfx('healer');continue}}
const target=foes.reduce((a,b)=>Math.hypot(a.c-u.c,a.r-u.r)<Math.hypot(b.c-u.c,b.r-u.r)?a:b),distance=Math.hypot(u.c-target.c,u.r-target.r);
if(distance>u.range*.9){const speed=u.step*1.6*dt;u.c+=((target.c-u.c)/distance)*speed;u.r+=((target.r-u.r)/distance)*speed;u.c=Math.max(-.5,Math.min(15.5,u.c));u.r=Math.max(-.5,Math.min(15.5,u.r))}
else if(u.cool<=0){u.cool=u.gap;u.attackPulse=.2;u.attackCount++;if(u.attackCount%3===0)skillSignature(u,target);const dmg=Math.max(7,Math.round(u.atk*(.78+Math.random()*.24)-target.def*.38));if(u.range>2){fireProjectile(u,target,dmg,combatRole(u.type),u.items?.weapon?.id==='flamebow'?'burn':null)}else{hitEntity(target,dmg,u,u.isSummon?u.type:combatRole(u.type),!u.isSummon&&combatRole(u.type)==='swordsman'&&u.attackCount%3===0?'bleed':null);if(combatRole(u.type)==='guardian'||false){if(u.attackCount%3===0){u.ward=Math.max(u.ward,Math.round(u.maxHp*.13));const p=pos(u.c,u.r);statusVfx.pulses.push({x:p.x,y:p.y,life:.7,max:.7,color:'#82d8ff',size:60})}}if(combatRole(u.type)==='swordsman'){const p=pos(target.c,target.r);statusVfx.slashes.push({x:p.x,y:p.y-20,life:.45,max:.45,color:'#ffb94e',size:u.isSummon?22:76,angle:u.attackCount%2?-.3:1.9})}}}}
if(stageView.t>90){const before=[0,0];for(const u of units.filter(u=>u.hp>0)){before[u.team==='blue'?0:1]+=u.hp/u.maxHp;u.hp=Math.max(0,u.hp-u.maxHp*.02*dt)}const a=units.filter(u=>u.team==='blue'&&u.hp>0),b=units.filter(u=>u.team==='red'&&u.hp>0);if(!a.length&&!b.length){finish(before[0]>=before[1]?'blue':'red');return}}
const a=units.filter(u=>u.team==='blue'&&u.hp>0),b=units.filter(u=>u.team==='red'&&u.hp>0);if(!a.length||!b.length){finish(a.length?'blue':'red');return}if(stageView.t>150){const av=a.reduce((s,u)=>s+u.hp/u.maxHp,0),bv=b.reduce((s,u)=>s+u.hp/u.maxHp,0);finish(av>=bv?'blue':'red')}}
// Milestone 1: actual attack ranges, dedicated role-based targeting and bounded movement.
// Some ability effects are intentionally postponed until the M2 executor; the old V73
// group-wide mage AoE / archer poison rules must never run in V11.4.
function resolveHitV114(u,v,damage,kind){
 if(!v||v.hp<=0)return;
 const skill=COMBAT.byId[u.type]?.skill||{};
 let dmg=damage;
 if(skill.kind==='execute'&&v.hp/v.maxHp<skill.hpThresholdPct/100)dmg=Math.round(dmg*(1+skill.bonusDamagePct/100));
 if(skill.kind==='pierce'&&u.attackCount%3===0)dmg=Math.round(dmg*(1+skill.bonusDamagePct/100));
 hitEntity(v,dmg,u,u.isSummon?u.type:kind);
 if(u.isSummon)return;
 if(skill.kind==='armor_break'&&v.hp>0){
  v.armorBreakStacks=Math.min(3,(v.armorBreakStacks||0)+1);
  v.armorBreakEndsAt=stageView.t+(skill.durationMs||4000)/1000;
  STATUS.apply(v.buffs,'armorBreak',(skill.durationMs||4000)/1000);
  const at=pos(v.c,v.r);spawnImpact(at.x,at.y,'armor-break');
 }
 // Batch 5 hunter snare: a visible metal trap, not a generic green slow ring.
 if(skill.kind==='root'&&v.hp>0&&stageView.t-(u.lastTrapAt??-100)>=STATS.cooldownSeconds(u,skill.cooldownMs||7000)){
  u.lastTrapAt=stageView.t;STATUS.apply(v.buffs,'root',(skill.durationMs||1200)/1000);
  const at=pos(v.c,v.r);spawnImpact(at.x,at.y,'pathfinder-trap');
 }
 // A spear tip can pierce one defender lined up directly behind its first victim.
 if(skill.kind==='line_pierce'&&stageView.t-(u.lastPierceAt??-100)>=STATS.cooldownSeconds(u,skill.cooldownMs||6500)){
  u.lastPierceAt=stageView.t;
  const dx=v.c-u.c,dy=v.r-u.r,len=Math.hypot(dx,dy)||1;
  const other=stageView.entities.filter(q=>q.uid!==v.uid&&q.team!==u.team&&q.hp>0&&COMBAT.dist(q,v)<=2)
   .map(q=>({q,forward:(q.c-v.c)*dx/len+(q.r-v.r)*dy/len,
     side:Math.abs((q.c-u.c)*dy-(q.r-u.r)*dx)/len}))
   .filter(a=>a.forward>.25&&a.side<.85).sort((a,b)=>a.forward-b.forward)[0]?.q;
  if(other){hitEntity(other,Math.max(1,Math.round(dmg*(skill.secondaryDamagePct||50)/100)),u,kind);const at=pos(other.c,other.r);spawnImpact(at.x,at.y,'sun-lancer');}
 }
 // Dual-blade fighters deliver a delayed second actual hit every fourth attack.
 if(skill.kind==='double_strike'&&v.hp>0&&u.attackCount%4===0){
  const extraCrit=skill.critBonusPct&&pvpBattleRandom(u)*100<skill.critBonusPct?1.5:1;
  const lowHpBonus=skill.bonusVsLowHpPct&&v.hp/v.maxHp<.5?1+skill.bonusVsLowHpPct/100:1;
  const followDamage=Math.round(dmg*(skill.secondaryDamagePct||55)/100*extraCrit*lowHpBonus);
  stageView.pendingMelee.push({attackerUid:u.uid,targetUid:v.uid,damage:followDamage,kind,delay:.18,followup:true});
 }
 if(skill.kind==='chain'&&stageView.t-(u.lastChainAt??-100)>=STATS.cooldownSeconds(u,skill.cooldownMs||7000)){
  u.lastChainAt=stageView.t;
  let previous=v,chainDamage=dmg;
  const hit=new Set([v.uid]);
  for(let i=1;i<(skill.maxTargets||3);i++){
   const next=stageView.entities.filter(x=>x.team!==u.team&&x.hp>0&&!hit.has(x.uid)&&COMBAT.dist(previous,x)<=3)
    .sort((a,b)=>COMBAT.dist(a,previous)-COMBAT.dist(b,previous))[0];
   if(!next)break;
   const from=pos(previous.c,previous.r),to=pos(next.c,next.r);
   (statusVfx.chains||=[]).push({fromX:from.x,fromY:from.y-42,toX:to.x,toY:to.y-42,life:.43,max:.43});
   chainDamage=Math.max(1,Math.round(chainDamage*(1-(skill.bounceReductionPct||25)/100)));
   hitEntity(next,chainDamage,u,kind);hit.add(next.uid);previous=next;
  }
 }
 if(skill.kind==='slow'&&pvpBattleRandom(u)*100<(skill.chancePct||0))v.buffs.slow=Math.max(v.buffs.slow||0,skill.durationMs/1000);
 if(skill.kind==='splash'&&skill.slowPct){STATUS.apply(v.buffs,'slow',skill.durationMs/1000);v.slowPct=skill.slowPct;}
 if(skill.kind==='slow'&&skill.freezeChancePct&&stageView.t-(u.lastFreezeAt??-100)>STATS.cooldownSeconds(u,skill.freezeCooldownMs)&&pvpBattleRandom(u)*100<skill.freezeChancePct){
  STATUS.apply(v.buffs,'freeze',skill.freezeDurationMs/1000);u.lastFreezeAt=stageView.t;
 }
 if(skill.kind==='stun'&&v.moving&&stageView.t-(u.lastStunAt??-100)>STATS.cooldownSeconds(u,skill.cooldownMs||0)&&pvpBattleRandom(u)*100<(skill.chancePct||0)){
  STATUS.apply(v.buffs,'stun',skill.durationMs/1000);u.lastStunAt=stageView.t;
 }
 if(skill.kind==='poison_lifesteal_buff')STATUS.apply(v.buffs,'poison',skill.durationMs/1000);
 if(skill.kind==='splash'||skill.kind==='splash_burn'){
  const p=pos(v.c,v.r);if(!MOTION.HEROES[u.type])statusVfx.aoes.push({c:v.c,r:v.r,life:.7,max:.7,team:u.team});
  for(const other of stageView.entities){if(other.uid===v.uid||other.team===u.team||other.hp<=0||COMBAT.dist(other,v)>1)continue;
   hitEntity(other,Math.max(1,Math.round(dmg*(skill.adjacentDamagePct||50)/100)),u,kind);
   if(skill.slowPct){STATUS.apply(other.buffs,'slow',skill.durationMs/1000);other.slowPct=skill.slowPct;}
   if(skill.kind==='splash_burn')other.buffs.burn=Math.max(other.buffs.burn||0,skill.durationMs/1000);
  }
  if(skill.kind==='splash_burn')v.buffs.burn=Math.max(v.buffs.burn||0,skill.durationMs/1000);
  if(!MOTION.HEROES[u.type])addParticles(p.x,p.y-40,skill.kind==='splash_burn'?'#ff944a':'#77d5ff',12,.7);
 }
 if(skill.kind==='cleave_shield'&&u.attackCount%3===0){
  const other=stageView.entities.filter(x=>x.team!==u.team&&x.uid!==v.uid&&x.hp>0&&COMBAT.dist(x,v)<=1)
   .sort((a,b)=>COMBAT.dist(a,v)-COMBAT.dist(b,v))[0];
  if(other){hitEntity(other,Math.max(1,Math.round(dmg*(skill.adjacentDamagePct||50)/100)),u,kind);}
  if(stageView.t-(u.lastTemplarShieldAt??-100)>=STATS.cooldownSeconds(u,skill.shieldCooldownMs||8000)){
   u.lastTemplarShieldAt=stageView.t;u.ward=Math.min(u.maxHp*.35,u.ward+Math.round(u.maxHp*(skill.selfShieldMaxHpPct||10)/100));u.wardExpireAt=stageView.t+4;
   const at=pos(u.c,u.r);statusVfx.pulses.push({x:at.x,y:at.y,life:.75,max:.75,color:'#ffe09a',size:56});
  }
 }
 if(skill.kind==='lifesteal'&&stageView.t<90){const heal=Math.min(u.maxHp-u.hp,Math.round(dmg*skill.lifestealPct/100));if(heal>0){u.hp+=heal;const p=pos(u.c,u.r);textBurst(p.x,p.y-67,heal,'heal');spawnImpact(p.x,p.y,'bonecaller-heal')}}
 if(STATUS.active(u.buffs,'lifesteal')&&stageView.t<90){const gain=Math.min(u.maxHp-u.hp,Math.round(dmg*(u.lifestealPct||20)/100));if(gain>0){u.hp+=gain;const at=pos(u.c,u.r);textBurst(at.x,at.y-65,gain,'heal');spawnImpact(at.x,at.y,'green-tonic')}}
}
function updateProjectilesV114(dt){
 for(const shot of stageView.projectiles){if(shot.age>=shot.duration)continue;
  if(shot.visual==='sunrise-heal'||shot.kind==='support'){
   const ally=stageView.entities.find(x=>x.uid===shot.targetUid);
   if(ally&&ally.hp>0){const p=pos(ally.c,ally.r);shot.toX=p.x;shot.toY=p.y-43;}
  }
  shot.age+=dt;
  if(shot.age>=shot.duration){const u=stageView.entities.find(x=>x.uid===shot.attackerUid),v=stageView.entities.find(x=>x.uid===shot.targetUid);
   if(shot.kind==='support'){
    if(v&&v.hp>0){if(shot.visual==='forest-shield'){v.ward=Math.min(v.maxHp*.4,v.ward+shot.supportAmount);v.wardExpireAt=stageView.t+4;}
     else if(shot.visual==='green-tonic'){STATUS.apply(v.buffs,'lifesteal',shot.supportAmount);v.lifestealPct=20;}
     else if(shot.visual==='time-aura'){STATUS.apply(v.buffs,'haste',4);v.hastePct=shot.supportAmount;}
     const at=pos(v.c,v.r);spawnImpact(at.x,at.y,shot.visual);playSfx('healer');
    }
   }else if(shot.visual==='sunrise-heal'){
    if(v&&v.hp>0&&stageView.t<90){const amount=Math.min(v.maxHp-v.hp,shot.healAmount);if(amount>0){v.hp+=amount;const at=pos(v.c,v.r);textBurst(at.x,at.y-78,amount,'heal');spawnImpact(at.x,at.y,'sunrise-heal');playSfx('healer');}}
   }else if(u&&v&&v.hp>0){resolveHitV114(u,v,shot.damage,shot.kind);
    if(shot.visual==='longbow-ranger'){
     const at=pos(v.c,v.r),angle=Math.atan2(shot.toY-shot.fromY,shot.toX-shot.fromX);
     stageView.embeddedArrows.push({x:at.x,y:at.y-39,angle,life:.36});
     if(stageView.embeddedArrows.length>14)stageView.embeddedArrows.shift();
    }
   }
  }
 }
 stageView.projectiles=stageView.projectiles.filter(x=>x.age<x.duration);
}
function updatePendingMeleeV115(dt){
 for(const hit of stageView.pendingMelee){hit.delay-=dt;if(hit.delay>0)continue;
  const u=stageView.entities.find(x=>x.uid===hit.attackerUid),v=stageView.entities.find(x=>x.uid===hit.targetUid);
  if(u&&v&&v.hp>0){if(hit.followup)hitEntity(v,hit.damage,u,hit.kind);else resolveHitV114(u,v,hit.damage,hit.kind);}
 }
 stageView.pendingMelee=stageView.pendingMelee.filter(hit=>hit.delay>0);
}
function updateStatusV114(u,dt){
 u.hitFlash=Math.max(0,(u.hitFlash||0)-dt);u.attackPulse=Math.max(0,(u.attackPulse||0)-dt);
 u.cool-=dt;u.healCool-=dt;u.tickClock+=dt;
 STATUS.tick(u.buffs,dt);
 if(stageView.entities.some(v=>v.team===u.team&&v.hp>0&&v.type==='standard-bearer'&&COMBAT.dist(u,v)<=3))STATUS.apply(u.buffs,'banner',.22);
 if(u.armorBreakStacks&&stageView.t>=(u.armorBreakEndsAt||0)){u.armorBreakStacks=0;u.armorBreakEndsAt=0;u.buffs.armorBreak=0;}
 if(u.ward>0&&u.wardExpireAt&&stageView.t>=u.wardExpireAt){u.ward=0;u.wardExpireAt=0;}
 // The berserker passively gains 8% attack speed per 20% missing HP, maximum 32%.
 if(u.type==='berserker'){u.hastePct=Math.min(32,Math.floor((1-u.hp/u.maxHp)*5+1e-7)*8);if(u.hastePct>0)STATUS.apply(u.buffs,'haste',.19);}
 while(u.tickClock>=1){u.tickClock-=1;
  for(const [kind,pct] of [['burn',.015],['poison',.005],['bleed',.013]])if(u.buffs[kind]>0){
   const dmg=Math.max(1,Math.round(u.maxHp*pct));u.hp=Math.max(0,u.hp-dmg);
   const at=pos(u.c,u.r);textBurst(at.x,at.y-68,dmg);addParticles(at.x,at.y-40,kind==='poison'?'#9de67b':kind==='burn'?'#ff994d':'#ff7891',4,.6);
  }
  if(STATUS.active(u.buffs,'regen')&&stageView.t<90){const gained=Math.min(u.maxHp-u.hp,Math.max(2,Math.round(u.maxHp*.02)));if(gained>0){u.hp+=gained;const at=pos(u.c,u.r);textBurst(at.x,at.y-74,gained,'heal')}}
 }
 if(u.hp<=0)markDeathV115(u);
}
// Boss-only timed signature: a readable pulse with moderate crowd control.
// The regular attacks and stat budget remain the main source of difficulty.
function pulseBossAbilities(){if(game.mode!=='boss')return;
 for(const boss of stageView.entities.filter(u=>u.isBoss&&u.hp>0)){
  if(stageView.t<(boss.nextBossPulse??5))continue;
  boss.nextBossPulse=stageView.t+9;
  const targets=stageView.entities.filter(u=>u.team==='blue'&&u.hp>0&&!u.isSummon).sort((a,b)=>COMBAT.dist(a,boss)-COMBAT.dist(b,boss)).slice(0,3);
  if(!targets.length)continue;
  const origin=pos(boss.c,boss.r),kind=boss.bossSkill||'shockwave';
  const color={stun:'#bba5ff',poison:'#95f27c',burn:'#ff9d45',shockwave:'#ffcc80'}[kind]||'#ffbe78';
  statusVfx.pulses.push({x:origin.x,y:origin.y,size:150,life:.8,max:.8,color});
  addParticles(origin.x,origin.y-80,color,25,1.2);
  for(const unit of targets){
   if(kind==='stun')STATUS.apply(unit.buffs,'stun',.85);
   else if(kind==='poison')STATUS.apply(unit.buffs,'poison',4);
   else if(kind==='burn')STATUS.apply(unit.buffs,'burn',4);
   else{const damage=Math.max(1,Math.round(unit.maxHp*.045));unit.hp=Math.max(0,unit.hp-damage);const p=pos(unit.c,unit.r);textBurst(p.x,p.y-72,damage);}
   const p=pos(unit.c,unit.r);spawnImpact(p.x,p.y,kind==='burn'?'mage':kind==='poison'?'alchemist':'storm-caller');
  }
  playSfx(kind==='stun'?'time':kind==='poison'?'poison':'mage');
 }
}
function updateSupportV114(u,units){
 if(u.isSummon||stageView.t>=90||u.healCool>0)return false;
 const s=COMBAT.byId[u.type]?.skill;if(!s)return false;
 const allies=units.filter(x=>x.team===u.team&&x.hp>0);
 if(s.kind==='heal'){
  const friend=COMBAT.selectSupportTarget(u,allies,u.supportRange,'heal');if(!friend)return false;
  const heal=Math.min(friend.maxHp-friend.hp,Math.round(s.healFlat*(1+u.stars*.28)));u.healCool=STATS.cooldownSeconds(u,s.cooldownMs);
  if(MOTION.HEROES[u.type]){startActionV115(u,'heal',friend);fireHealOrbV115(u,friend,heal);return true;}
  friend.hp+=heal;const at=pos(friend.c,friend.r);textBurst(at.x,at.y-85,heal,'heal');addParticles(at.x,at.y-30,'#a1ffbb',12,.9);spawnImpact(at.x,at.y,'heal');playSfx('healer');return true;
 }
 if(s.kind==='ally_shield'){
  const friend=COMBAT.selectSupportTarget(u,allies,u.supportRange,'shield');if(!friend)return false;
  const amount=s.shieldFlat*(1+u.stars*.2);u.healCool=STATS.cooldownSeconds(u,s.cooldownMs);
  if(u.type==='grove-warden'){startActionV115(u,'heal',friend);fireSupportOrbV117(u,friend,'forest-shield',amount);return true;}
  friend.ward=Math.min(friend.maxHp*.4,friend.ward+amount);const at=pos(friend.c,friend.r);statusVfx.pulses.push({x:at.x,y:at.y,life:.7,max:.7,color:'#86ddad',size:60});playSfx('shield');return true;
 }
 if(s.kind==='poison_lifesteal_buff'){
  const candidates=allies.filter(v=>v.uid!==u.uid&&COMBAT.dist(u,v)<=u.supportRange+.05);
  const friend=candidates.sort((a,b)=>b.atk-a.atk||a.uid-b.uid)[0]||u;
  u.healCool=STATS.cooldownSeconds(u,s.buffCooldownMs);startActionV115(u,'heal',friend);
  fireSupportOrbV117(u,friend,'green-tonic',s.buffDurationMs/1000);return true;
 }
 if(s.kind==='ally_haste'){
  const friends=allies.filter(v=>COMBAT.dist(u,v)<=u.supportRange+.05).sort((a,b)=>b.atk-a.atk||a.uid-b.uid).slice(0,s.maxTargets);
  if(!friends.length)return false;
  if(u.type==='chrono-sage'){
   startActionV115(u,'heal',friends[0]);for(const friend of friends)fireSupportOrbV117(u,friend,'time-aura',s.attackSpeedPct);
   u.healCool=STATS.cooldownSeconds(u,s.cooldownMs);return true;
  }
  for(const friend of friends){friend.buffs.haste=Math.max(friend.buffs.haste||0,s.durationMs/1000);friend.hastePct=s.attackSpeedPct;
   const at=pos(friend.c,friend.r);statusVfx.pulses.push({x:at.x,y:at.y,life:.65,max:.65,color:'#f4d58d',size:50});}
  u.healCool=STATS.cooldownSeconds(u,s.cooldownMs);playSfx('time');return true;
 }
 return false;
}
function battleStepV114(dt){
 stageView.t+=dt;const units=game.mode==='pvp'?[...stageView.entities].sort((a,b)=>(a.pvpOrder??0)-(b.pvpOrder??0)):stageView.entities;updateProjectilesV114(dt);updatePendingMeleeV115(dt);
 pulseBossAbilities();
 for(const u of units){if(u.hp<=0)continue;updateStatusV114(u,dt);if(u.hp<=0)continue;
  if(STATUS.active(u.buffs,'freeze')||STATUS.active(u.buffs,'stun')){u.moving=false;continue;}
  const enemies=units.filter(v=>v.team!==u.team&&v.hp>0);if(!enemies.length)continue;
  if(u.type==='shadowblade'&&stageView.t>.8&&stageView.t-(u.lastBlinkAt??-100)>=STATS.cooldownSeconds(u,5000)){
   const backline=enemies.filter(v=>v.range>=4).sort((a,b)=>b.range-a.range||COMBAT.dist(u,a)-COMBAT.dist(u,b))[0];
   if(backline&&COMBAT.dist(u,backline)>1.5){
    const occupied=(c,r)=>units.some(v=>v!==u&&v.hp>0&&Math.hypot(v.c-c,v.r-r)<.67);
    const spaces=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]];
    const cell=spaces.map(([dc,dr])=>({c:backline.c+dc,r:backline.r+dr})).find(q=>q.c>=0&&q.c<16&&q.r>=0&&q.r<16&&!occupied(q.c,q.r));
    if(cell){const old=pos(u.c,u.r);u.c=cell.c;u.r=cell.r;u.lastBlinkAt=stageView.t;u.moving=false;u.cool=Math.min(u.cool,.18);
     const dest=pos(u.c,u.r);(statusVfx.blinks||=[]).push({x:old.x,y:old.y,tx:dest.x,ty:dest.y,life:.46,max:.46});
    }
   }
  }
  if(updateSupportV114(u,units)){u.moving=false;continue;}
  const target=COMBAT.selectTarget(u,enemies,u.range);if(!target)continue;
  if(COMBAT.dist(u,target)>u.range+.02){
   if(STATUS.active(u.buffs,'root')){u.moving=false;continue;}
   const movement=COMBAT.advance({...u,step:u.step*(STATUS.active(u.buffs,'slow')?1-(u.slowPct||30)/100:1)*(STATUS.active(u.buffs,'shock')?.8:1)},target,units,dt);
   if(movement){const prior=pos(u.c,u.r);u.c=movement.c;u.r=movement.r;u.walkPhase=(u.walkPhase||0)+dt*u.step*9;u.facing=movement.facing;u.moving=true;const next=pos(u.c,u.r);u.motionFacing=next.x<prior.x?-1:1;}
   else u.moving=false;
   continue;
  }
  u.moving=false;if(u.cool>0)continue;
  const aura=units.some(v=>v.team===u.team&&v.hp>0&&v.type==='standard-bearer'&&COMBAT.dist(u,v)<=3);
  const haste=(u.buffs.haste>0?(u.hastePct||20):0)+(aura?12:0);
  const slowAttack=(STATUS.active(u.buffs,'attackSlow')?25:0)+(STATUS.active(u.buffs,'shock')?15:0);
  u.cool=u.gap/(1+(haste-slowAttack)/100);u.attackPulse=.2;u.attackCount++;
  startActionV115(u,'attack',target);
  let dmg=Math.max(7,Math.round(u.atk*(.78+pvpBattleRandom(u)*.24)*(STATUS.active(u.buffs,'strength')?1.2:1)-Math.max(0,target.def-(target.armorBreakStacks||0)*4)*.38));
  if(u.critChance&&pvpBattleRandom(u)*100<u.critChance)dmg=Math.round(dmg*1.5);
  const kind=combatRole(u.type);
  if(u.range>2||u.isSummon&&u.range>2){fireProjectile(u,target,dmg,kind);}
  else {if(MOTION.HEROES[u.type]||MOTION.MINIONS[u.type])stageView.pendingMelee.push({attackerUid:u.uid,targetUid:target.uid,damage:dmg,kind,delay:u.isSummon ? .14 : .23});else resolveHitV114(u,target,dmg,kind);if(kind==='swordsman'&&!MOTION.HEROES[u.type]&&!MOTION.MINIONS[u.type]){
   const at=pos(target.c,target.r);statusVfx.slashes.push({x:at.x,y:at.y-20,life:.4,max:.4,color:'#ffc77d',size:u.isSummon?22:63,angle:u.attackCount%2?-.3:1.8});
  }}
 }
 if(stageView.t>90){const before=[0,0];for(const u of units.filter(x=>x.hp>0)){
  before[u.team==='blue'?0:1]+=u.hp/u.maxHp;u.hp=Math.max(0,u.hp-u.maxHp*.02*dt);
 }const a=units.filter(x=>x.team==='blue'&&x.hp>0),b=units.filter(x=>x.team==='red'&&x.hp>0);
  if(!a.length&&!b.length){finish(before[0]>=before[1]?'blue':'red');return;}
 }
 const blue=units.filter(x=>x.team==='blue'&&x.hp>0),red=units.filter(x=>x.team==='red'&&x.hp>0);
 if(game.mode==='pvp'){
  // PvP counts MAIN HEROES only; summoned beasts cannot keep their owner in the match.
  // There is no timeout decision while both teams still have living heroes.
  const blueHeroes=blue.filter(x=>!x.isSummon),redHeroes=red.filter(x=>!x.isSummon);
  if(!blueHeroes.length||!redHeroes.length){finish(!blueHeroes.length&&!redHeroes.length?null:blueHeroes.length?'blue':'red');return;}
 }else{
  if(!blue.length||!red.length){finish(blue.length?'blue':'red');return;}
  if(stageView.t>150){const b=blue.reduce((s,u)=>s+u.hp/u.maxHp,0),r=red.reduce((s,u)=>s+u.hp/u.maxHp,0);finish(b>=r?'blue':'red');}
 }
}
function drawV73Effects(dt){drawSkillSignatures(dt);for(const e of statusVfx.aoes){e.life-=dt;const f=1-Math.max(0,e.life)/e.max;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const c=Math.round(e.c+dc),r=Math.round(e.r+dr);if(c<0||c>=16||r<0||r>=16)continue;ctx.save();ctx.globalAlpha=(1-f)*(.27+.08*(1+dc+dr));poly(polygonTile(c,r),'#ff803e','#ffd281',2);ctx.restore()}const p=pos(e.c,e.r);ctx.save();ctx.globalAlpha=.6*(1-f);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ffb76c';ctx.lineWidth=6;ctx.shadowColor='#ff6d16';ctx.lineWidth=6;ctx.shadowBlur=35;ctx.beginPath();ctx.ellipse(p.x,p.y,30+f*80,14+f*42,0,0,6.29);ctx.stroke();ctx.restore()}statusVfx.aoes=statusVfx.aoes.filter(e=>e.life>0);
for(const s of statusVfx.slashes){s.life-=dt;const f=1-Math.max(0,s.life)/s.max;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-f);ctx.translate(s.x,s.y-40);ctx.rotate(s.angle);ctx.strokeStyle=s.color;ctx.shadowColor=s.color;ctx.shadowBlur=23;ctx.lineWidth=12*(1-f)+1;ctx.beginPath();ctx.arc(0,0,s.size*(.65+.3*f),-.7,.55);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#fff3dc';ctx.beginPath();ctx.arc(0,0,s.size*(.68+.3*f),-.65,.48);ctx.stroke();ctx.restore()}statusVfx.slashes=statusVfx.slashes.filter(s=>s.life>0);
for(const s of statusVfx.pulses){s.life-=dt;const f=1-Math.max(0,s.life)/s.max;ctx.save();ctx.globalAlpha=(1-f)*.8;ctx.globalCompositeOperation='screen';ctx.shadowColor=s.color;ctx.shadowBlur=22;ctx.strokeStyle=s.color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(s.x,s.y-6,s.size*(.4+f),s.size*(.2+f*.5),0,0,6.28);ctx.stroke();ctx.restore()}statusVfx.pulses=statusVfx.pulses.filter(s=>s.life>0)}
function finishPve(winner){
 if(game.phase==='result'||game.phase==='ended')return;
 battlePaused=false;$('battlePauseOverlay').classList.add('hidden');stageView.phase='result';stageView.roundWinner=winner;
 const won=winner==='blue',settled=PVE.resolveWave(game.pve,game.round,won);
 game.pve=settled.progress;game.gold+=settled.gold;game.coinsEarned+=settled.gold;
 if(settled.medalAwarded)game.pveMedals++;
 game.phase=settled.ended?'ended':'result';$('battleBtn').disabled=settled.ended;
 $('battleBtn').textContent=settled.ended?'✕ KẾT THÚC PVE':won?'↻ CHUẨN BỊ ẢI TIẾP':'↻ THỬ LẠI ẢI NÀY';
 $('phaseTag').textContent=settled.ended?(settled.medalAwarded?'NHẬN HUY CHƯƠNG':'HẾT 10 LƯỢT THUA'):won?'CHIẾN THẮNG':'THẤT BẠI';
 const loot=won?LUCK.rollVictoryDrop():null;if(loot){loot.serial=Date.now()+Math.random();game.bag.push(loot)}
 const lootInfo=loot?`<div class="result-orb"><img src="${orbImageOf(loot)}" alt=""><span>QUÀ MAY MẮN · ${LUCK.orbLabel(loot)}<small>Đã chuyển vào kho trang bị</small></span></div>`:'';
 const rewardInfo=`<span>+${settled.gold.toLocaleString('vi-VN')} vàng · Cúp ${game.pve.trophies}/${PVE.TARGET_WINS} · Thua ${game.pve.losses}/${PVE.MAX_LOSSES}</span>`;
 if(settled.ended){
  recordPveRun();
  if(settled.medalAwarded)$('arenaMessage').innerHTML=`<div class="result-panel victory"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · PVE · 20 CHIẾN THẮNG</div><strong>NHẬN 1 HUY CHƯƠNG</strong><span>Đã đủ 20 cúp · Tổng huy chương PvE: ${game.pveMedals}</span>${rewardInfo}${lootInfo}<i>Hành trình PvE đã hoàn thành. Vào Cài đặt để chơi lượt PvE mới.</i></div>`;
  else $('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">⚔</div><div class="result-eyebrow">ETERNAL LEGION · PVE · HẾT 10 LẦN THUA</div><strong>HÀNH TRÌNH KẾT THÚC</strong><span>Nhận ${game.pve.trophies}/20 cúp, chưa đủ để đổi huy chương</span>${rewardInfo}<i>Không nhận huy chương. Vào Cài đặt để thử lại một lượt PvE mới.</i></div>`;
 }else if(won)$('arenaMessage').innerHTML=`<div class="result-panel victory"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · PVE · ẢI ${game.round}</div><strong>+1 CÚP · ${game.pve.trophies}/20</strong>${rewardInfo}${lootInfo}<i>Đủ 20 cúp sẽ được 1 huy chương.</i></div>`;
 else $('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">⚔</div><div class="result-eyebrow">ETERNAL LEGION · PVE · ẢI ${game.round}</div><strong>THẤT BẠI</strong>${rewardInfo}<span>Đánh lại chính ải này với đội AI giống hệt; thua không có cúp hoặc quả cầu.</span><i>Đã nhận vàng để mua tướng và tăng sức mạnh.</i></div>`;
 $('arenaMessage').classList.add('show');playSfx(won?'victory':'defeat');SOUND.setScene('menu');
 notice((settled.medalAwarded?'PvE đã đủ 20 cúp · nhận 1 huy chương!':`${won?'Thắng':'Thua'} PvE ải ${game.round}: +${settled.gold} vàng${won?', +1 cúp':''}.`));syncUI();
}
function finishBoss(winner){
 if(game.phase==='result'||game.phase==='ended')return;
 battlePaused=false;$('battlePauseOverlay').classList.add('hidden');stageView.phase='result';stageView.roundWinner=winner;
 const wave=game.round,won=winner==='blue',settled=BOSS.resolveWave(game.boss,wave,won);
 game.boss=settled.progress;
 if(settled.gold>0){game.gold+=settled.gold;game.coinsEarned+=settled.gold;}
 if(settled.bossDefeated){game.bossMedals++;game.bossBest=Math.max(game.bossBest,game.boss.bossesDefeated);recordBossRun();}
 if(!won&&settled.restarted){
  if(!rewindBossCheckpoint()){
   // Older saves without a checkpoint start safely from a new chapter 1.
   const previousTypes=game.units.slice(0,2).map(u=>u.type),fresh=freshModeRun('boss',previousTypes);
   for(const field of BOSS_CHECKPOINT_FIELDS)game[field]=fresh[field];
   newShopStock();writeBossCheckpoint();
  }
  game.round=settled.nextWave;
  if(!game.bossCheckpoint||game.bossCheckpoint.round!==game.round)writeBossCheckpoint();
  refreshWaveFoes();
 }
 game.phase='result';$('battleBtn').disabled=false;
 $('battleBtn').textContent=won?'↻ CHUẨN BỊ ẢI TIẾP':settled.restarted?'↻ VỀ ĐẦU CHẶNG':'↻ THỬ LẠI ẢI NÀY';
 $('phaseTag').textContent=won?(settled.bossDefeated?'ĐÃ HẠ TRÙM':'CHIẾN THẮNG'):settled.restarted?'THẤT BẠI · VỀ CHECKPOINT':'THẤT BẠI · THỬ LẠI';
 const loot=won?LUCK.rollVictoryDrop():null;if(loot){loot.serial=Date.now()+Math.random();game.bag.push(loot);}
 const lootInfo=loot?`<div class="result-orb"><img src="${orbImageOf(loot)}" alt=""><span>QUÀ MAY MẮN · ${LUCK.orbLabel(loot)}<small>Đã chuyển vào kho trang bị</small></span></div>`:'';
 const rewardInfo=`<span>+${settled.gold.toLocaleString('vi-VN')} vàng · Đã hạ ${game.boss.bossesDefeated} Boss lượt này · Tổng huy hiệu ${game.bossMedals}</span>`;
 if(settled.bossDefeated)$('arenaMessage').innerHTML=`<div class="result-panel victory"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · BOSS #${BOSS.bossNumber(wave)} · ẢI ${wave}</div><strong>+1 HUY HIỆU HẠ TRÙM</strong>${rewardInfo}${lootInfo}<i>Đội hình, vàng và trang bị được giữ nguyên. Ải ${wave+1} sẽ lưu checkpoint mới.</i></div>`;
 else if(won)$('arenaMessage').innerHTML=`<div class="result-panel victory"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · BOSS · ẢI ${wave}</div><strong>CHIẾN THẮNG</strong>${rewardInfo}${lootInfo}<i>Đến ải ${BOSS.bossNumber(wave)*10} sẽ gặp trùm tiếp theo.</i></div>`;
 else if(settled.restarted)$('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">⚔</div><div class="result-eyebrow">ETERNAL LEGION · BOSS · THUA ẢI ${wave}</div><strong>QUAY VỀ CHECKPOINT ${settled.nextWave}</strong><span>${BOSS.bossWave(wave)?'Thua Boss':'Thua lần thứ 6 trong chặng'} · khôi phục đội hình, vàng, trang bị và Shop về đầu chặng ${settled.nextWave}–${settled.nextWave+9}.</span><span>Không nhận vàng khi phải về checkpoint. Huy hiệu và kỷ lục Boss vẫn giữ.</span></div>`;
 else $('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">⚔</div><div class="result-eyebrow">ETERNAL LEGION · BOSS · THUA ẢI ${wave}</div><strong>THỬ LẠI ẢI ${wave}</strong>${rewardInfo}<span>Nhận 50% vàng thưởng · giữ nguyên đội hình và thử lại ải này.</span><span>Đã thua ${settled.lossesInChapter}/5 lần trong chặng; lần thứ 6 sẽ quay về checkpoint.</span></div>`;
 $('arenaMessage').classList.add('show');playSfx(won?'victory':'defeat');SOUND.setScene('menu');
 notice(won?(settled.bossDefeated?`Đã hạ Boss #${BOSS.bossNumber(wave)}! +1 huy hiệu.`:`Thắng Boss ải ${wave}: +${settled.gold} vàng.`):settled.restarted?`Thua ải ${wave}. Quay về checkpoint ${settled.nextWave}.`:`Thua ải ${wave}: +${settled.gold} vàng. Đã thua ${settled.lossesInChapter}/5 lần trong chặng.`);syncUI();
}
function finishPvp(){if(game.phase!=='battle')return;
 const living=team=>stageView.entities.filter(u=>u.team===team&&u.hp>0&&!u.isSummon).length;
 const blueAlive=living('blue'),redAlive=living('red');
 if(blueAlive&&redAlive)return; // Never announce any result with two surviving hero teams.
 // A summoned beast disappears as soon as all main heroes on its team are gone.
 for(const team of ['blue','red'])if(!living(team))for(const u of stageView.entities){if(u.team===team&&u.isSummon&&u.hp>0){u.hp=0;markDeathV115(u);}}
 battlePaused=false;$('battlePauseOverlay').classList.add('hidden');stageView.phase='review';game.phase='review';
 $('phaseTag').textContent='ĐANG ĐỐI CHIẾU KẾT QUẢ';$('battleBtn').textContent='⌛ CHỜ ĐỐI THỦ';$('battleBtn').disabled=true;
 notice('Một bên đã hết tướng. Đang xác nhận kết quả...');syncUI();
 void window.EL_PVP_ONLINE_V138?.report?.(blueAlive,redAlive);
}
function finishPvpVerified(result,state,userId){
 const draw=Boolean(result.draw),conflict=Boolean(result.conflict),finished=state.status==='finished';
 const won=!draw&&!conflict&&result.winner_id===userId;
 pvpRoomState=state;stageView.phase='result';stageView.roundWinner=draw||conflict?null:won?'blue':'red';game.phase=finished?'ended':'result';
 $('phaseTag').textContent=conflict?'KẾT QUẢ LỆCH · ĐẤU LẠI':draw?'HÒA PVP':finished?(won?'CHIẾN THẮNG PVP':'THẤT BẠI PVP'):won?'THẮNG ẢI PVP':'THUA ẢI PVP';
 $('battleBtn').textContent=finished?'✕ KẾT THÚC PVP':conflict?'↻ ĐẤU LẠI ẢI NÀY':'↻ SẴN SÀNG SANG ẢI';
 $('battleBtn').disabled=finished;
 const owner=state.owner_id===userId,selfHearts=owner?state.owner_hearts:state.opponent_hearts;
 const rivalHearts=owner?state.opponent_hearts:state.owner_hearts;
 const headline=conflict?'HAI MÁY BÁO KẾT QUẢ KHÁC NHAU':draw?'HAI ĐỘI ĐỀU HẾT TƯỚNG · HÒA':finished?(won?'THẮNG TRẬN PVP':'THUA TRẬN PVP'):(won?'THẮNG ẢI':'THUA ẢI');
 const info=conflict?'Kết quả không khớp, không trừ tim. Hai bên đấu lại ải này.':finished?'Trận đã kết thúc. Mở PHÒNG PVP để xem kết quả.':'Cả hai bấm SẴN SÀNG SANG ẢI để tiếp tục.';
 $('arenaMessage').innerHTML=`<div class="result-panel ${conflict||draw?'':won?'victory':'defeat'}"><div class="result-crown">${draw?'⚖':won?'♛':'⚔'}</div><div class="result-eyebrow">ETERNAL LEGION · PVP ONLINE · ẢI ${game.round}</div><strong>${headline}</strong><span>♥ Bạn ${selfHearts??'?'} / 10 · Đối thủ ${rivalHearts??'?'} / 10</span><i>${info}</i></div>`;
 $('arenaMessage').classList.add('show');if(!conflict)playSfx(draw?'battle-end':won?'victory':'defeat');SOUND.setScene('menu');syncUI();
}
function finish(winner){if(game.mode==='pvp'){finishPvp();return;}if(game.mode==='pve'){finishPve(winner);return;}if(game.mode==='boss'){finishBoss(winner);return;}if(game.phase==='result'||game.phase==='ended')return;
 battlePaused=false;$('battlePauseOverlay').classList.add('hidden');stageView.phase='result';stageView.roundWinner=winner;
 const won=winner==='blue',settled=ENDLESS.resolveWave(game.endless,game.round,won);
 game.endless=settled.progress;game.gold+=settled.gold;game.coinsEarned+=settled.gold;
 game.phase=settled.ended?'ended':'result';$('battleBtn').disabled=settled.ended;
 $('battleBtn').textContent=settled.ended?'✕ KẾT THÚC ENDLESS':won?'↻ CHUẨN BỊ ẢI TIẾP':'↻ THỬ LẠI ẢI NÀY';
 $('phaseTag').textContent=settled.ended?'HẾT 10 LƯỢT THUA':won?'CHIẾN THẮNG':'THẤT BẠI';
 const loot=won?LUCK.rollVictoryDrop():null;if(loot){loot.serial=Date.now()+Math.random();game.bag.push(loot)}
 const lootInfo=loot?`<div class="result-orb"><img src="${orbImageOf(loot)}" alt=""><span>QUÀ MAY MẮN · ${LUCK.orbLabel(loot)}<small>Đã chuyển vào kho trang bị</small></span></div>`:'';
 const rewardInfo=`<span>+${settled.gold.toLocaleString('vi-VN')} vàng · Đã thua ${game.endless.losses}/${ENDLESS.MAX_LOSSES} lần</span>`;
 if(settled.ended){recordEndlessRun();$('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · KỶ LỤC ENDLESS</div><strong>HÀNH TRÌNH KẾT THÚC</strong><span>Đã tới ải ${game.round} · thắng ${game.endless.cleared} ải · thua 10 lần</span>${rewardInfo}<i>Kỷ lục đã được lưu trên thiết bị này. Bắt đầu lượt chơi mới tại Cài đặt.</i></div>`;}
 else if(won){$('arenaMessage').innerHTML=`<div class="result-panel victory"><div class="result-crown">♛</div><div class="result-eyebrow">ETERNAL LEGION · ENDLESS · ẢI ${game.round}</div><strong>CHIẾN THẮNG</strong>${rewardInfo}${lootInfo}<i>Bấm CHUẨN BỊ ẢI TIẾP để tiếp tục.</i></div>`;}
 else{$('arenaMessage').innerHTML=`<div class="result-panel defeat"><div class="result-crown">⚔</div><div class="result-eyebrow">ETERNAL LEGION · ENDLESS · ẢI ${game.round}</div><strong>THẤT BẠI</strong>${rewardInfo}<span>Ải ${game.round} sẽ lặp lại y nguyên. Không rơi cầu khi thua.</span><i>Dùng vàng mới nhận để mua lính và trang bị, rồi thử lại.</i></div>`;}
 $('arenaMessage').classList.add('show');playSfx(won?'victory':'defeat');SOUND.setScene('menu');notice(`${won?'Thắng':'Thua'} ải ${game.round}: +${settled.gold} vàng${loot?', rơi '+LUCK.orbLabel(loot):''}.`);syncUI();}
function draw(t,dt){ctx.save();paintArenaStatic();ctx.drawImage(arenaCache,0,0);drawArenaProps(t);if(dragState?.moved&&dragState.hover){const h=dragState.hover;ctx.save();ctx.globalAlpha=.56;poly(polygonTile(Math.max(0,Math.min(15,h.c)),Math.max(0,Math.min(15,h.r))),inBlueZone(h.c,h.r)?'#5de3a3':'#fa5b7a','#fff0b6',3);ctx.restore()}drawV73Effects(dt);const entries=stageView.phase==='prepare'?[...game.units.filter(u=>u.c!==null&&u.r!==null).map(u=>({...makeEntity(u)})),...PREVIEW_FOES,...previewSummons()]:stageView.entities;entries.sort((a,b)=>pos(a.c,a.r).y-pos(b.c,b.r).y);for(const u of entries){if(u.hp>0){drawAbilityAura(u,t);spriteDraw(u,t)}else if((MOTION.HEROES[u.type]||MOTION.MINIONS[u.type])&&u.deathVisualAt!==undefined&&t-u.deathVisualAt<(u.isSummon?MOTION.MINION_DEATH_MS:MOTION.DEATH_MS)/1000)spriteDraw(u,t)}drawBattleFX(dt);drawParticles(dt);if(stageView.phase==='battle'){ctx.fillStyle='#f8e1b2';ctx.font='800 14px Cinzel,serif';ctx.textAlign='center';ctx.fillText('COMBAT '+Math.floor(stageView.t)+'s',640,30);if(stageView.t>=90){ctx.font='bold 22px Cinzel';ctx.fillStyle='#ff7373';ctx.fillText('SUDDEN DEATH  −2% HP / giây',640,58)} }ctx.restore()}
let lastScore='';let performanceTier=0;let fpsFrames=0,fpsStart=0,nextFrameDue=0;
// PvP uses real elapsed time, not requestAnimationFrame: Chrome suspends the
// drawing loop for background/occluded tabs and otherwise stalls one fighter.
function advancePvpCombatClock(nowMs){
 if(game.mode!=='pvp'||stageView.phase!=='battle'||!Number.isFinite(nowMs))return;
 if(pvpBattleClockMs===null){pvpBattleClockMs=nowMs;return;}
 const elapsed=Math.max(0,nowMs-pvpBattleClockMs);pvpBattleClockMs=nowMs;
 pvpBattleAccumulator+=Math.min(elapsed,600000)/1000;
 let ticks=0;
 while(pvpBattleAccumulator>=.025&&ticks<4000&&stageView.phase==='battle'){
  pvpBattleAccumulator-=.025;battleStepV114(.025);ticks++;
 }
 // Catch up after a minimized/suspended tab without blocking for too long.
 if(pvpBattleAccumulator>=.025&&stageView.phase==='battle'&&!pvpCatchupScheduled){
  pvpCatchupScheduled=true;setTimeout(()=>{pvpCatchupScheduled=false;advancePvpCombatClock(performance.now());},0);
 }
}
setInterval(()=>{if(game.mode==='pvp'&&stageView.phase==='battle')advancePvpCombatClock(performance.now());},250);
const PERFORMANCE_MODES=Object.freeze([
 {label:'HIGH 40',fps:40,scale:1,description:'HIGH: 1280×720, mục tiêu 40 FPS'},
 {label:'ULTRA 60',fps:60,scale:1.125,description:'ULTRA: 1440×810, mục tiêu 60 FPS'},
 {label:'SUPER 100',fps:100,scale:1.18,description:'SUPER: 1510×850, mục tiêu 100 FPS (cần màn hình ≥100 Hz và máy đủ mạnh)'}
]);
function updateRenderScale(){const factor=PERFORMANCE_MODES[performanceTier].scale;canvas.width=Math.round(W*factor);canvas.height=Math.round(H*factor);ctx=canvas.getContext('2d',{alpha:false});ctx.setTransform(factor,0,0,factor,0,0);stageView.last=0;nextFrameDue=0;fpsFrames=0;fpsStart=0}
function frame(tms){requestAnimationFrame(frame);if(document.hidden)return;
 if(!$('intro').classList.contains('hidden')&&game.phase==='prepare')return;
 if(nextFrameDue&&tms+0.8<nextFrameDue)return;if(!nextFrameDue||tms-nextFrameDue>150)nextFrameDue=tms;nextFrameDue+=1000/PERFORMANCE_MODES[performanceTier].fps;let t=tms/1000,dt=Math.min(.065,Math.max(.001,t-(stageView.last||t-.033)));stageView.last=t;if(battlePaused)return; if(stageView.phase==='battle'){
  if(game.mode==='pvp')advancePvpCombatClock(performance.now());
  else battleStepV114(dt*game.speed);
  const scores=stageView.entities.filter(u=>u.team==='blue'&&u.hp>0&&!u.isSummon).length+':'+stageView.entities.filter(u=>u.team==='red'&&u.hp>0&&!u.isSummon).length;if(scores!==lastScore){const v=scores.split(':');$('blueScore').textContent=v[0];$('redScore').textContent=v[1];lastScore=scores}
 }if(stageView.phase!=='prepare')stageView.entities.forEach(markDeathV115);draw(t,dt);fpsFrames++;if(tms-fpsStart>1400){$('fpsLabel').textContent=Math.round(fpsFrames*1000/Math.max(1,tms-fpsStart))+' FPS';fpsStart=tms;fpsFrames=0}if(hoveredUnit&&game.phase==='battle'&&Math.floor(stageView.t*4)!==Math.floor((stageView.t-dt)*4))renderSelected()}
function element(html){let div=document.createElement('div');div.innerHTML=html;return div.firstElementChild}
function selectedUnit(){return game.units.find(u=>u.uid===game.selected)||null}
function inspectedUnit(){if(hoveredUnit){const list=game.phase==='prepare'?[...game.units,...PREVIEW_FOES]:stageView.entities;const match=list.find(u=>u.uid===hoveredUnit.uid&&u.team===hoveredUnit.team);if(match)return match}return selectedUnit()}
function showHover(u){const old=hoveredUnit;const next=u?{uid:u.uid,team:u.team}:null;if(old?.uid===next?.uid&&old?.team===next?.team)return;hoveredUnit=next;renderSelected()}

function notice(s){const o=$('toast');o.textContent=s;o.classList.add('show');clearTimeout(notice.timer);notice.timer=setTimeout(()=>o.classList.remove('show'),1900)}
function syncUI(){
 const isPve=game.mode==='pve',isBoss=game.mode==='boss',isPvp=game.mode==='pvp',progress=activeProgress();
 const speedButton=$('speedBtn');if(isPvp)game.speed=1;
 speedButton.disabled=isPvp;speedButton.classList.toggle('pvp-locked',isPvp);
 speedButton.textContent=(isPvp?1:game.speed)+'×';speedButton.title=isPvp?'PvP cố định 1× để hai máy đồng bộ':'Tăng tốc giao tranh 1× / 2×';
 $('goldTop').textContent=game.gold.toLocaleString('vi-VN');$('roundValue').textContent='ẢI '+game.round;$('roundLabel').textContent=isPvp?'PVP':isPve?'PVE':isBoss?'BOSS':'ENDLESS';
 $('modeDesc').textContent=isPvp?(game.phase==='prepare'?'PVP · HAI NGƯỜI · KHÓA ĐỘI HÌNH KHI SẴN SÀNG':game.phase==='locked'?'PVP · ĐÃ KHÓA ĐỘI HÌNH · CHỜ ĐỐI THỦ':game.phase==='battle'?'PVP · CHIẾN ĐẤU ĐẾN KHI HẾT TƯỚNG CHÍNH':game.phase==='review'?'PVP · ĐANG CHỜ MÁY CHỦ ĐỐI CHIẾU':'PVP · KẾT QUẢ TRÊN SUPABASE'):game.phase==='prepare'?(isPve?'PVE · THẮNG 20 NHẬN HUY CHƯƠNG':isBoss?`BOSS · CHẶNG ${BOSS.bossNumber(game.round)} · ${BOSS.bossWave(game.round)?'ẢI TRÙM':'CHUẨN BỊ TIẾN ĐẾN TRÙM'}`:'ĐẶT TƯỚNG VÀO SÂN XANH · TỐI ĐA 8'):game.phase==='battle'?'ĐANG GIAO TRANH · ĐỘ KHÓ TĂNG DẦN':game.phase==='ended'?'HÀNH TRÌNH ĐÃ KẾT THÚC':'Đã kết thúc lượt';
 const myId=isPvp?window.EL_PVP_ONLINE_V138?.getUserId?.():null,myHost=isPvp&&pvpRoomState?.owner_id===myId,myHearts=myHost?pvpRoomState?.owner_hearts:pvpRoomState?.opponent_hearts,rivalHearts=myHost?pvpRoomState?.opponent_hearts:pvpRoomState?.owner_hearts;
 $('endlessHud').textContent=isPvp?`PVP · TIM ${myHearts??10}/10 · ĐỐI THỦ ${rivalHearts??10}/10 · ẢI ${game.round}`:isPve?`PVE · CÚP ${progress.trophies}/20 · THUA ${progress.losses}/10 · HC ${game.pveMedals}`:isBoss?`BOSS · HẠ ${progress.bossesDefeated} · HUY HIỆU ${game.bossMedals} · MỐC ${progress.checkpointWave} · KỶ LỤC ${game.bossBest}`:`ẢI ${game.round} · THUA ${progress.losses}/${ENDLESS.MAX_LOSSES} · ĐÃ QUA ${progress.cleared}`;
 if(isPvp){const streak=Number(myHost?pvpRoomState?.owner_loss_streak:pvpRoomState?.opponent_loss_streak)||0;
  if(streak>=3)$('endlessHud').textContent+=' · THƯỞNG +15% VÀNG';}
 $('endlessHud').classList.toggle('is-critical',isPvp?myHearts<=3:!isBoss&&progress.losses>=7);
 $('endlessHud').classList.toggle('is-pve',isPve);
 $('armyCount').textContent='SÂN '+game.units.filter(u=>u.c!==null).length+'/'+game.deploySlots;
 $('blueScore').textContent=game.phase==='prepare'?game.units.filter(u=>u.c!==null).length:stageView.entities.filter(u=>u.team==='blue'&&u.hp>0&&!u.isSummon).length;
 $('redScore').textContent=game.phase==='prepare'?PREVIEW_FOES.length:stageView.entities.filter(u=>u.team==='red'&&u.hp>0&&!u.isSummon).length;
 $('itemCount').textContent=game.bag.length;
 const reroll=$('rerollBtn'),nextCost=LUCK.rerollCost(game.shopRerolls);$('rerollCost').textContent=nextCost;
 reroll.title=`Làm mới Shop lần ${game.shopRerolls+1} trong ải ${game.round}: ${nextCost} vàng`;
 reroll.disabled=game.gold<nextCost||game.phase!=='prepare';
 const shopProgress=SHOP.spendProgress(game.goldSpent);
 $('shopLevelLabel').textContent='LV '+game.shopLevel+'/5';
 $('shopUpgradeHint').textContent=game.shopLevel===5?'SHOP ĐẠT MAX':'TỰ NÂNG THEO VÀNG ĐÃ TIÊU';
 $('shopUpgradeProgress').textContent=shopProgress.next
  ?game.goldSpent.toLocaleString('vi-VN')+' / '+shopProgress.next.toLocaleString('vi-VN')+' ✦'
  :game.goldSpent.toLocaleString('vi-VN')+' ✦ · ĐẠT MAX';
 $('shopUpgradeFill').style.width=Math.round(shopProgress.ratio*100)+'%';
 $('shopUpgradeProgress').title='Tổng vàng đã tiêu tích lũy. Mua, làm mới, rèn đồ, cường hóa và mở ô đều được tính; Shop tự nâng cấp và không trừ thêm vàng.';
 const slotCost=SHOP.nextSlotCost(game.deploySlots),slotBtn=$('slotUpgradeBtn');
 $('slotUpgradeHint').textContent='ĐÃ MỞ '+game.deploySlots+'/8 Ô';
 slotBtn.textContent=slotCost?'+ Ô THỨ '+(game.deploySlots+1)+' · '+slotCost.toLocaleString('vi-VN')+' ✦':'ĐỦ 8 Ô';
 slotBtn.disabled=!slotCost||game.phase!=='prepare'||game.gold<slotCost;
 slotBtn.title=slotCost?'Mở ô ra sân thứ '+(game.deploySlots+1)+' với '+slotCost.toLocaleString('vi-VN')+' vàng':'Đã mở đủ 8 ô ra trận';
 const pvpNextConfirmed=isPvp&&['result','conflict'].includes(pvpRoomState?.status)&&Boolean(myHost?pvpRoomState?.owner_next:pvpRoomState?.opponent_next);
 $('battleBtn').disabled=progress.ended||game.phase==='battle'||game.phase==='locked'||game.phase==='review'||pvpNextConfirmed;
 if(isPvp&&game.phase==='result'&&['result','conflict'].includes(pvpRoomState?.status))$('battleBtn').textContent=pvpNextConfirmed?'✓ ĐÃ SẴN SÀNG · CHỜ ĐỐI THỦ':pvpRoomState.status==='conflict'?'↻ XÁC NHẬN ĐẤU LẠI':'↻ SẴN SÀNG SANG ẢI';
 $('pvpRoomOpen')?.classList.toggle('hidden',!isPvp);
 $('overflowBtn').disabled=isPvp;
 renderShop();renderBarracks();renderItems();renderSelected();renderDock();saveProfile();savePvpRun();
}
function renderShop(){
 const wrap=$('shopList'),wi=$('shopItems');const lastUnitScroll=wrap.scrollTop,lastItemScroll=wi.scrollTop;wrap.innerHTML='';wi.innerHTML='';
 for(const o of shopOffer){if(o.kind==='unit'){
  const t=TYPE[o.id],stars=o.stars||0,price=o.price??t.price;const card=element(`<button class="shop-card shop-choice ${selectedOffer===o.key?'selected':''}" data-offer="${o.key}" aria-label="Xem ${t.name} ${stars} sao" data-game-hint="Chọn để xem chỉ số và giá; bấm MUA ở khung dưới."><span class="card-portrait"><img src="${artURL(t.id)}" alt=""></span><span class="card-details"><span class="card-name">${t.label}</span><span class="card-meta">${stars?'<b class="shop-stars">'+('★'.repeat(stars))+'</b>':'☆ 0 sao'} · ${t.role}</span></span><span class="card-cost">✦ ${price.toLocaleString('vi-VN')}</span></button>`);
  card.onclick=()=>{selectedOffer=o.key;renderShop();};wrap.appendChild(card);
 }else{const it=ITEM[o.id],price=o.price??it.price;const card=element(`<button class="shop-item shop-item-expanded ${selectedOffer===o.key?'selected':''}" data-offer="${o.key}" aria-label="Xem ${it.name} cấp ${it.tier}" data-game-hint="Chọn món để xem công thức nâng cấp, chỉ số và giá mua."><img src="${imageOfItem(it.id)}"><span><b>${it.name}</b><small>${it.label} · Cấp ${it.tier}</small></span><strong>✦${price.toLocaleString('vi-VN')}</strong></button>`);card.onclick=()=>{selectedOffer=o.key;renderShop()};wi.appendChild(card)}}
 wrap.scrollTop=lastUnitScroll;wi.scrollTop=lastItemScroll;const inspector=$('shopInspector');const offer=shopOffer.find(x=>x.key===selectedOffer);
 if(!offer){inspector.innerHTML='<div class="shop-inspector-empty">Chọn món để xem và mua. Kéo tướng hoặc đồ từ kho vào <b>SHOP</b> để bán lấy 75% giá.</div>';return}
 const isUnit=offer.kind==='unit',t=isUnit?TYPE[offer.id]:ITEM[offer.id],price=offer.price??t.price;const title=t.name;const st=isUnit?STATS.calculate(t.id,[],offer.stars||0):null;const detail=isUnit?`${t.role} · ${offer.stars||0} sao · ${t.desc}<br><em>HP ${st.hp} · ATK ${st.atk} · ARMOR ${st.def} · RNG ${st.range} · MS ${st.speed.toFixed(2)} · AS ${st.attackSpeed.toFixed(2)}/s · CR ${st.critChance}% · CDR ${st.cdrPct}% · Kỹ năng: ${t.skill}</em>`:`${t.label} · Cấp ${t.tier}<br>${t.description}<br><em>${t.bonus}</em>`;
 const upgrades=isUnit?[]:nextItemRecipes(t.id);const first=upgrades[0];const other=first?(first.a===t.id?first.b:first.a):null;
 const recipeStrip=!isUnit&&upgrades.length?`<div class="shop-recipe-preview"><span>GHÉP CẤP ${t.tier+1}</span><button id="inspectRecipesBtn" type="button" data-game-hint="Bấm để xem các món kết hợp với trang bị này và sản phẩm nhận được."><img src="${imageOfItem(t.id)}" alt="${t.name}"><b>+</b><img src="${imageOfItem(other)}" alt="${ITEM[other].name}"><b>→</b><img src="${imageOfItem(first.out)}" alt="${ITEM[first.out].name}"><small>${upgrades.length>1?'Xem '+upgrades.length+' công thức':'Xem công thức'}</small></button></div>`:'';
 inspector.innerHTML=`<div class="inspector-head"><span>${isUnit?'THÔNG TIN CHIẾN BINH':'THÔNG TIN TRANG BỊ'}</span><b>✦ ${price.toLocaleString('vi-VN')}</b></div><div class="inspector-body"><div class="inspector-image"><img src="${isUnit?artURL(t.id):imageOfItem(t.id)}"></div><div class="inspector-text"><b>${title}</b><p>${detail}</p></div></div>${recipeStrip}<button id="confirmBuy" class="confirm-buy" ${game.gold<price||game.phase!=='prepare'?'disabled':''}>✦ MUA ${isUnit?'LÍNH':'TRANG BỊ'} · ${price.toLocaleString('vi-VN')} VÀNG</button>`;
 if(!isUnit&&upgrades.length)$('inspectRecipesBtn').onclick=()=>showItemRecipes(t.id);
 $('confirmBuy').onclick=()=>buyOffer(offer.key);
}
function nextItemRecipes(itemId){const current=ITEM[itemId];return current?FORGE_RECIPES.filter(rec=>(rec.a===itemId||rec.b===itemId)&&ITEM[rec.out]?.tier===current.tier+1):[];}
function showItemRecipes(itemId){const item=ITEM[itemId],recipes=nextItemRecipes(itemId);if(!item)return;
 const rows=recipes.map(rec=>{const partner=rec.a===itemId?rec.b:rec.a;return `<div class="item-recipe-row"><img src="${imageOfItem(itemId)}" alt=""><span>+</span><img src="${imageOfItem(partner)}" alt=""><span>→</span><img src="${imageOfItem(rec.out)}" alt=""><div><b>${ITEM[partner].name}</b><small>Ra ${ITEM[rec.out].name} · Cấp ${ITEM[rec.out].tier} · Phí ${rec.cost} vàng</small></div></div>`;}).join('');
 $('modalContents').innerHTML=`<h2>⚒ CÔNG THỨC · ${item.name}</h2><p>${recipes.length?'Kết hợp với những món dưới đây để nâng cấp.':'Chưa có công thức nâng cấp tiếp cho trang bị này.'}</p><div class="item-recipe-list">${rows}</div>`;$('modal').classList.remove('hidden');
}
function resaleValue(price){return Math.max(0,Math.round(Math.max(0,Number(price)||0)*.75));}
function unitResaleGold(unit){return resaleValue(SHOP.unitPrice(TYPE[unit.type].price,unit.stars||0));}
function itemResaleGold(item){const purchased=Number(item.price);const market=ITEM_MARKET_PRICE[item.id]||ITEM[item.id]?.price||0;return resaleValue(purchased>0?purchased:market);}
function sellUnit(uidToSell){if(game.phase!=='prepare')return notice('Chỉ bán tướng khi đang chuẩn bị.');const unit=game.units.find(u=>u.uid===uidToSell&&u.team==='blue');if(!unit)return;
 const refund=unitResaleGold(unit);const commit=()=>{if(game.phase!=='prepare'||!game.units.some(u=>u.uid===uidToSell))return;for(const slot of ['weapon','armor','charm'])if(unit.items?.[slot])game.bag.push(unit.items[slot]);game.units=game.units.filter(u=>u.uid!==uidToSell);game.gold+=refund;if(game.selected===uidToSell)game.selected=game.units[0]?.uid??null;hoveredUnit=null;syncUI();playSfx('buy');notice('Đã bán '+TYPE[unit.type].name+' +'+refund+' vàng (75%). Trang bị đã về kho.');};
 if(unit.stars>=4)UI.confirmation({title:'BÁN TƯỚNG '+unit.stars+' SAO?',message:'Bán '+TYPE[unit.type].name+' để nhận '+refund+' vàng. Tướng sẽ mất vĩnh viễn, đồ đang mặc được trả về kho.',primaryLabel:'BÁN '+refund+' VÀNG',danger:true,onConfirm:commit});else commit();
}
function sellItem(serial,source='bag',ownerUid=null,slot=null){if(game.phase!=='prepare')return notice('Chỉ bán trang bị khi đang chuẩn bị.');let item,owner;
 if(source==='equipped'){owner=game.units.find(u=>u.uid===ownerUid);item=owner?.items?.[slot];if(!item||item.serial!==serial)return;}else{item=game.bag.find(it=>it.serial===serial&&!LUCK.isOrb(it));if(!item)return;}
 const refund=itemResaleGold(item);const commit=()=>{if(game.phase!=='prepare')return;if(source==='equipped'){if(owner.items[slot]!==item)return;owner.items[slot]=null;}else{if(!game.bag.includes(item))return;game.bag=game.bag.filter(it=>it!==item);}game.gold+=refund;syncUI();playSfx('buy');notice('Đã bán '+item.name+' +'+refund+' vàng (75%).');};
 if(item.tier>=4)UI.confirmation({title:'BÁN TRANG BỊ CẤP '+item.tier+'?',message:'Bán '+item.name+' để nhận '+refund+' vàng. Không thể hoàn tác.',primaryLabel:'BÁN '+refund+' VÀNG',danger:true,onConfirm:commit});else commit();
}
function buyOffer(key){
 if(game.phase!=='prepare')return notice('Không thể mua trong lúc chiến đấu');
 const o=shopOffer.find(x=>x.key===key);if(!o)return notice('Ô hàng này đã bán hết');
 const t=o.kind==='unit'?TYPE[o.id]:ITEM[o.id],price=o.price??t.price;if(game.gold<price)return notice('Không đủ vàng');
 game.gold-=price;
 if(o.kind==='unit'){const u=makeUnit(t.id);u.stars=Math.max(0,Math.min(5,o.stars||0));game.units.push(u);game.selected=u.uid}else game.bag.push({...t,price,serial:Date.now()+Math.random()});
 shopOffer=shopOffer.filter(x=>x.key!==key);const levelUp=recordGoldSpending(price);selectedOffer=null;syncUI();playSfx('buy');notice(levelUp?'Đã mua '+t.name+' · SHOP TỰ LÊN CẤP '+game.shopLevel+'!':'Đã mua '+t.name+' • Ô hàng đã hết');
}
function renderBarracks(){const wrap=$('barracksList');wrap.innerHTML='';for(const u of game.units){const t=TYPE[u.type],card=element(`<button class="barracks-card ${u.uid===game.selected?'is-selected':''}" data-uid="${u.uid}" title="${t.name} · ${'★'.repeat(u.stars)} · ${u.c===null?'Trong kho':'Đã ra sân'}" data-game-hint="Nhấp để chọn rồi nhấp đồ trong Kho để mặc. Kéo tướng vào Shop để bán 75%. Nhấp đúp tướng trên sân để thu hồi."><div class="barracks-img"><img draggable="false" src="${artURL(u.type)}"></div><span class="barracks-status">${u.c===null?'KHO':'SÂN'}</span></button>`);card.addEventListener('pointerdown',ev=>startUnitDrag(ev,u.uid,'dock'));card.addEventListener('pointerenter',()=>{if(!dragState)showHover(u)});card.addEventListener('pointerleave',()=>{if(!dragState)showHover(null)});card.onclick=()=>{if(pointerWasDragged)return;game.selected=u.uid;syncUI()};wrap.appendChild(card)}}
const orbImageOf=orb=>assetURL('orb_'+orb.orbType+'.svg');
let selectedAscensionOrb=null,orbDragState=null;
function renderItems(){const wrap=$('inventoryGrid');wrap.innerHTML='';for(const it of game.bag){if(LUCK.isOrb(it)){
  const active=selectedAscensionOrb===it.serial,el=element(`<button class="item-tile orb-tile orb-${it.orbType} ${active?'orb-selected':''}" data-orb-serial="${it.serial}" title="${LUCK.orbLabel(it)} · ${LUCK.orbDescription(it)}"><img draggable="false" src="${orbImageOf(it)}"><b class="orb-level">${it.tier===2?'II':'I'}</b></button>`);
  if(it.orbType==='ascension')el.addEventListener('pointerdown',e=>startOrbDrag(e,it.serial));
  el.onclick=()=>{if(orbDragState)return;activateOrb(it.serial)};wrap.appendChild(el);continue}
  const el=element(`<button class="item-tile sell-draggable" title="${it.name}: ${it.bonus}" data-game-recipe="${it.id}" data-game-hint="Nhấp để mặc cho tướng đang chọn. Kéo món đồ này vào Shop để bán lấy 75% giá mua."><img draggable="false" src="${imageOfItem(it.id)}"></button>`);el.addEventListener('pointerdown',ev=>startItemDrag(ev,it.serial,'bag'));el.onclick=()=>{if(performance.now()<itemClickSuppressedUntil)return;equip(it)};wrap.appendChild(el)}for(let i=game.bag.length;i<10;i++)wrap.appendChild(element(`<div class="item-empty"></div>`));$('equipInstruction').textContent=selectedAscensionOrb!==null?'Chọn lính đúng sao trên sân để dùng cầu':game.bag.some(LUCK.isOrb)?'Chạm để mở cầu · kéo cầu sao lên lính':game.bag.length?'Chọn tướng rồi nhấp đồ để mặc · kéo vào Shop để bán':'Mua đồ ở SHOP'}
function activateOrb(serial,target=null){if(game.phase!=='prepare')return notice('Chỉ dùng cầu trong giai đoạn chuẩn bị');const orb=game.bag.find(x=>x.serial===serial&&LUCK.isOrb(x));if(!orb)return;
 if(orb.orbType==='ascension'){
  if(!target){selectedAscensionOrb=serial;renderItems();notice(LUCK.orbDescription(orb));return}
  const hero=game.units.find(x=>x.uid===target.uid&&x.team==='blue'&&x.c!==null&&x.r!==null);
  if(!LUCK.canAscend(orb,hero)){notice('Cầu '+orb.tier+' sao chỉ dùng cho lính '+(orb.tier-1)+' sao đang trên sân');return}
  hero.stars=orb.tier;game.selected=hero.uid;playSfx('merge');notice(TYPE[hero.type].name+' đã lên '+hero.stars+' sao bằng cầu may mắn!');
 }else if(orb.orbType==='hero'){
  const type=LUCK.choose(FULL.units);if(!type)return;
  const hero=makeUnit(type.id);hero.stars=orb.tier===2?1:0;game.units.push(hero);game.selected=hero.uid;playSfx('summon');notice('Cầu Tướng: nhận '+TYPE[hero.type].name+' '+(hero.stars?'★1':'0 sao'));
 }else{
  const pool=FULL.items.filter(x=>x.craftTier===orb.tier),chosen=LUCK.choose(pool);if(!chosen)return;
  game.bag.push({...ITEM[chosen.id],price:ITEM_MARKET_PRICE[chosen.id],serial:Date.now()+Math.random()});playSfx('forge');notice('Cầu Trang Bị: nhận '+ITEM[chosen.id].name+' · Cấp '+orb.tier);
 }
 game.bag=game.bag.filter(x=>x.serial!==serial);selectedAscensionOrb=null;syncUI();
}
function equip(it){if(game.phase==='battle'||game.mode==='pvp'&&game.phase!=='prepare'){notice('Không được đổi đồ sau khi khóa đội hình PvP!');return}const u=selectedUnit();if(!u)return;const old=u.items[it.slot];if(old){game.bag.push(old)}u.items[it.slot]=it;game.bag=game.bag.filter(x=>x.serial!==it.serial);syncUI();playSfx('equip');notice(TYPE[u.type].label+' đã mặc '+it.name)}
function renderSelected(){
 const u=inspectedUnit(),portrait=$('heroPortrait'),heroName=$('heroName');
 const recallBtn=$('benchBtn');if(recallBtn){recallBtn.hidden=true;recallBtn.disabled=true}if(!u){portrait.innerHTML='<div class="focus-empty-mark">✧</div>';$('heroClass').textContent='CHƯA CHỌN CHIẾN BINH';heroName.textContent='Rê chuột lên một lính để xem';$('heroStars').textContent='';$('hpText').textContent='';for(const k of ['statAtk','statDef','statHp','statRange','statMs','statAs','statCr','statCdr'])$(k).textContent='—';$('skillDesc').textContent='Nhấp lính trong doanh trại để mặc đồ';$('skillRow').innerHTML='';$('heroEquipSlots').innerHTML='';return}
 if(u.isSummon){const d=SUMMON.BY_ID[u.type];portrait.innerHTML=`<img src="${artURL(u.type)}" alt="${d.name}">`;
  $('heroClass').textContent='LINH THÚ TRIỆU HỒI · '+(u.team==='red'?'ĐỐI THỦ':'ĐỒNG MINH');heroName.textContent=d.name;
  $('heroStars').textContent='★'.repeat(u.stars);$('hpText').textContent=`${Math.round(u.hp)} / ${u.maxHp}`;
  $('selectedHp').style.width=(100*u.hp/Math.max(1,u.maxHp))+'%';$('statAtk').textContent=u.atk;$('statDef').textContent=u.def;$('statHp').textContent=u.maxHp;$('statRange').textContent=u.range;$('statMs').textContent=(u.step||0).toFixed(2);$('statAs').textContent=(u.gap?1/u.gap:0).toFixed(2)+'/s';$('statCr').textContent=(u.critChance||0)+'%';$('statCdr').textContent=(u.cdrPct||0)+'%';
  $('skillDesc').textContent=d.description+' · Không đeo trang bị, không hợp nhất';$('skillRow').innerHTML='';$('heroEquipSlots').innerHTML='';return}
 const t=TYPE[u.type],enemy=u.team==='red',pvpMask=enemy&&game.mode==='pvp',st=unitStats(u),hp=Number.isFinite(u.hp)?Math.round(u.hp):st.hp;if(recallBtn){const canRecall=!enemy&&game.phase==='prepare'&&u.c!==null&&u.r!==null;recallBtn.hidden=!canRecall;recallBtn.disabled=!canRecall;recallBtn.title=canRecall?'Trả lính về doanh trại (hoặc nhấp đúp vào lính)':'Lính chưa ra sân hoặc đang chiến đấu'}
 portrait.innerHTML=pvpMask?'<div class="focus-empty-mark">✧</div>':`<img src="${artURL(t.id)}" alt="${t.name}">`;
 $('heroClass').textContent=pvpMask?'ĐỐI THỦ • THÔNG TIN GIỚI HẠN':(enemy?'ĐỐI THỦ • ':'ĐỒNG MINH • ')+t.role;
 heroName.textContent=pvpMask?'CHỈ HIỂN THỊ SAO':t.name;$('heroStars').textContent='★'.repeat(st.stars);
 $('heroStars').setAttribute('aria-label',st.stars+' sao');
 const percent=Math.max(0,Math.min(100,hp/st.hp*100));$('selectedHp').style.width=(pvpMask?100:percent)+'%';$('hpText').textContent=pvpMask?'CHỈ HIỆN SAO':`${hp.toLocaleString('vi-VN')} / ${st.hp.toLocaleString('vi-VN')}`;
 $('statAtk').textContent=pvpMask?'•••':st.atk;$('statDef').textContent=pvpMask?'•••':st.def;$('statHp').textContent=pvpMask?'•••':st.hp;$('statRange').textContent=pvpMask?'•••':st.range;
 $('statMs').textContent=pvpMask?'•••':st.speed.toFixed(2);$('statAs').textContent=pvpMask?'•••':st.attackSpeed.toFixed(2)+'/s';$('statCr').textContent=pvpMask?'•••':st.critChance+'%';$('statCdr').textContent=pvpMask?'•••':st.cdrPct+'%';
 $('skillDesc').textContent=pvpMask?'PvP: chỉ hiển thị cấp sao đối thủ':t.skill;
 $('skillRow').innerHTML=pvpMask?'':t.skillIcons.slice(0,2).map((ic,i)=>`<span class="skill-icon" title="${i===0?t.skill:t.desc}">${ic}</span>`).join('');
 const slots=$('heroEquipSlots');slots.innerHTML='';if(pvpMask){slots.innerHTML='<span class="equip-private">ẨN TRANG BỊ PvP</span>';return}
 for(const slot of ['weapon','armor','charm']){const it=u.items?.[slot];const help=it&&!enemy?'Nhấp để tháo về Kho; kéo đồ đang mặc vào Shop để bán 75%.':'Chọn tướng rồi nhấp trang bị cùng ô trong Kho để mặc.';let el=element(`<div class="hero-equip-slot ${it&&!enemy?'sell-draggable':''}" title="${it?it.name:slot}" data-game-recipe="${it&&!enemy?it.id:''}" data-game-hint="${help}" tabindex="0">${it?`<img draggable="false" src="${imageOfItem(it.id)}">`:({weapon:'⚔',armor:'⛨',charm:'✥'}[slot])}</div>`);if(it&&!enemy){el.style.cursor='pointer';el.addEventListener('pointerdown',ev=>startItemDrag(ev,it.serial,'equipped',u.uid,slot));el.onclick=()=>{if(performance.now()<itemClickSuppressedUntil||game.phase!=='prepare')return;game.bag.push(it);u.items[slot]=null;syncUI();playSfx('unequip');notice('Đã tháo '+it.name)}}slots.appendChild(el)}
}
let pointerWasDragged=false,itemClickSuppressedUntil=0,shopClickSuppressedUntil=0;let lastUnitTap={uid:null,t:0,x:0,y:0},suppressCanvasClickUntil=0;
function isDoubleUnitTap(uid,ev){const t=performance.now();const twice=lastUnitTap.uid===uid&&t-lastUnitTap.t<390&&Math.hypot(ev.clientX-lastUnitTap.x,ev.clientY-lastUnitTap.y)<24;lastUnitTap={uid,t,x:ev.clientX,y:ev.clientY};return twice;}
function renderDock(){const count=$('fuseCount');if(count)count.textContent=getFusablePairs().length}
function getFusablePairs(){const pairs=[];
 for(let i=0;i<game.units.length;i++)for(let j=i+1;j<game.units.length;j++){
 const a=game.units[i],b=game.units[j];
 if(a.type===b.type&&a.stars===b.stars&&a.stars<5){pairs.push({a,b,kind:'star',cost:0,title:TYPE[a.type].name+' '+('★'.repeat(a.stars+1))})}
 }return pairs}

function fusePair(aid,bid){
 if(game.phase!=='prepare')return notice('Chỉ hợp nhất khi chuẩn bị');
 const a=game.units.find(x=>x.uid===aid),b=game.units.find(x=>x.uid===bid);
 if(!a||!b||a.uid===b.uid)return;
 const rule=ELV9.canMerge({instanceId:a.uid,unitId:a.type,stars:a.stars},{instanceId:b.uid,unitId:b.type,stars:b.stars});
 if(!rule.ok)return notice(rule.reason);
 const keeper=a;keeper.stars++;
 for(const slot of ['weapon','armor','charm']){if(b.items[slot])game.bag.push(b.items[slot])}
 if(keeper.c===null&&b.c!==null){keeper.c=b.c;keeper.r=b.r}
 game.units=game.units.filter(x=>x.uid!==b.uid);game.selected=keeper.uid;syncUI();playSfx('merge');
 notice('Nâng cấp '+keeper.stars+' sao thành công — chỉ số đã tăng!');
 $('modal').classList.add('hidden');
}
function showFuseModal(){const pairs=getFusablePairs();const rows=pairs.length?pairs.map(p=>`<div class="recipe-card"><div><b>${p.title}</b><small>${TYPE[p.a.type].label} ${'★'.repeat(p.a.stars)} + ${TYPE[p.b.type].label} ${'★'.repeat(p.b.stars)} · miễn phí</small></div><button data-fuse="${p.a.uid},${p.b.uid}">HỢP NHẤT</button></div>`).join(''):'<p>Chưa có cặp đủ điều kiện. Mua thêm cùng loại, cùng số sao (0–4) để nâng cấp.</p>';$('modalContents').innerHTML=`<h2>✦ NÂNG SAO V9</h2><p>Hai lính cùng loại, cùng sao → tăng 1 sao. Bắt đầu 0 sao, tối đa 5 sao. Không còn hợp nhất chéo hoặc giới hạn số lính 5 sao.</p><div class="fusion-list">${rows}</div>`;$('modal').classList.remove('hidden');$('modalContents').querySelectorAll('[data-fuse]').forEach(b=>b.onclick=()=>{const [a,z]=b.dataset.fuse.split(',').map(Number);fusePair(a,z)})}
function findRecipeMaterials(rec){const first=game.bag.find(x=>x.id===rec.a),last=game.bag.find(x=>x.id===rec.b&&x.serial!==first?.serial);return [first,last]}
function forgeRecipe(out){if(game.phase!=='prepare')return notice('Chỉ rèn khi đang chuẩn bị');const rec=FORGE_RECIPES.find(x=>x.out===out),[a,b]=findRecipeMaterials(rec);if(!a||!b){notice('Thiếu nguyên liệu, mua thêm tại Shop');return}const rule=ELV9.canCraft({instanceId:a.serial,itemId:a.id},{instanceId:b.serial,itemId:b.id},Infinity);if(!rule.ok){notice(rule.reason);return}if(game.gold<rec.cost)return notice('Không đủ vàng để rèn');game.gold-=rec.cost;game.bag=game.bag.filter(x=>x.serial!==a.serial&&x.serial!==b.serial);game.bag.push({...ITEM[out],price:ITEM_MARKET_PRICE[out],serial:Date.now()+Math.random()});recordGoldSpending(rec.cost);syncUI();playSfx('forge');notice('Rèn thành công '+ITEM[out].name);showForgeModal()}
let showAllForge=false;function showForgeModal(){const visible=showAllForge?FORGE_RECIPES:FORGE_RECIPES.filter(rec=>{const [a,b]=findRecipeMaterials(rec);return Boolean(a&&b)});const rows=visible.map(rec=>{const [a,b]=findRecipeMaterials(rec);let enough=Boolean(a&&b&&game.gold>=rec.cost);return `<div class="recipe-card"><div><b><span class="forge-preview-icon"><img src="${imageOfItem(rec.out)}"></span>${ITEM[rec.out].name} · Cấp ${ITEM[rec.out].tier||2}</b><small><span class="forge-material"><img src="${imageOfItem(rec.a)}" alt="">${ITEM[rec.a].name}</span> + <span class="forge-material"><img src="${imageOfItem(rec.b)}" alt="">${ITEM[rec.b].name}</span> → ${ITEM[rec.out].bonus} · Phí ${rec.cost} vàng</small><small>${a&&b?'✓ Đủ nguyên liệu':'○ Chưa đủ nguyên liệu'}</small></div><button data-forge="${rec.out}" ${enough?'':'disabled'}>RÈN</button></div>`}).join('');$('modalContents').innerHTML=`<h2>⚒ XƯỞNG RÈN · 65 CÔNG THỨC</h2><p>Luật chính thức: chỉ ghép hai trang bị cùng ô, cùng cấp và có công thức. Khác nguyên tố được phép. Đã kết nối cây 65 công thức, nhưng vật phẩm chỉ rèn khi có đủ nguyên liệu.</p><button id="toggleForgeAll" class="confirm-buy">${showAllForge?'CHỈ XEM CÔNG THỨC ĐỦ NGUYÊN LIỆU':'XEM TOÀN BỘ 65 CÔNG THỨC'}</button><div class="fusion-list">${rows||'<p>Chưa có cặp nguyên liệu sẵn sàng. Bấm xem toàn bộ để tra cứu.</p>'}</div>`;$('modal').classList.remove('hidden');$('toggleForgeAll').onclick=()=>{showAllForge=!showAllForge;showForgeModal()};$('modalContents').querySelectorAll('[data-forge]').forEach(b=>b.onclick=()=>forgeRecipe(b.dataset.forge))}
function returnToBench(uid){if(game.phase!=='prepare')return;const u=game.units.find(x=>x.uid===uid);if(!u)return;u.c=null;u.r=null;game.selected=null;syncUI();playSfx('recall');notice(TYPE[u.type].label+' đã về doanh trại')}
function placeUnit(uid,c,r){if(game.phase!=='prepare')return false;const u=game.units.find(x=>x.uid===uid);if(!u)return false;if(!inBlueZone(c,r)){notice('Chỉ được đặt lính trong nửa sân màu xanh (8×16)');return false}const other=game.units.find(x=>x.uid!==uid&&x.c===c&&x.r===r);if(other){if(other.type===u.type&&other.stars===u.stars&&u.stars<5){fusePair(other.uid,u.uid);return true}const oldC=u.c,oldR=u.r;if(oldC===null){other.c=null;other.r=null}else{other.c=oldC;other.r=oldR}u.c=c;u.r=r;game.selected=uid;syncUI();playSfx('deploy');notice('Đã hoán đổi vị trí');return true}if(u.c===null&&game.units.filter(x=>x.c!==null).length>=game.deploySlots){notice('Mới mở '+game.deploySlots+'/8 ô ra trận. Bấm + Ô ở Doanh trại để mở thêm.');return false}u.c=c;u.r=r;game.selected=uid;syncUI();playSfx('deploy');notice('Đã đặt '+TYPE[u.type].label);return true}
function eventToTile(ev){const rect=canvas.getBoundingClientRect(),x=(ev.clientX-rect.left)/rect.width*W,y=(ev.clientY-rect.top)/rect.height*H;const ax=(x-cx)/(tw/2),ay=(y-cy)/(th/2)+(COLS+ROWS-2)/2;const c=Math.round((ax+ay)/2),r=Math.round((ay-ax)/2);if(c<0||c>=COLS||r<0||r>=ROWS)return null;const p=pos(c,r);return Math.abs(x-p.x)/(tw/2)+Math.abs(y-p.y)/(th/2)<=1.06?{c,r}:null}
function unitAtPointer(ev){const rect=canvas.getBoundingClientRect(),x=(ev.clientX-rect.left)/rect.width*W,y=(ev.clientY-rect.top)/rect.height*H;
 const units=game.phase==='prepare'?[...game.units.filter(u=>u.c!==null),...PREVIEW_FOES]:stageView.entities.filter(u=>u.hp>0);
 return units.map(u=>({u,p:pos(u.c,u.r),height:u.isSummon?34:(combatRole(u.type)==='guardian'?107:combatRole(u.type)==='healer'?102:100)*(1+u.stars*.025)}))
 .filter(({p,height})=>Math.abs(p.x-x)<32&&y>=p.y-height+1&&y<=p.y+16)
 .sort((a,b)=>Math.abs((a.p.y-a.height*.52)-y)-Math.abs((b.p.y-b.height*.52)-y))[0]?.u||null}
function shopDropAt(x,y){const shop=document.querySelector('.shop-panel');if(!shop)return false;const r=shop.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
function updateShopSellTarget(active,x=0,y=0){const shop=document.querySelector('.shop-panel');if(!shop)return;shop.classList.toggle('sell-target-active',Boolean(active));shop.classList.toggle('sell-target-hover',Boolean(active&&shopDropAt(x,y)));}
function startUnitDrag(ev,uid,origin){if(game.phase!=='prepare'||ev.button!==0||itemDragState||orbDragState)return;const u=game.units.find(x=>x.uid===uid);if(!u)return;pointerWasDragged=false;dragState={uid,origin,x:ev.clientX,y:ev.clientY,moved:false,hover:null};$('dragGhost').innerHTML=`<img src="${artURL(u.type)}"><span class="drag-sale-price">BÁN +${unitResaleGold(u)} ✦</span>`;ev.preventDefault()}
let itemDragState=null;
function startItemDrag(ev,serial,source='bag',ownerUid=null,slot=null){if(game.phase!=='prepare'||ev.button!==0||itemDragState||dragState||orbDragState)return;const item=source==='equipped'?game.units.find(u=>u.uid===ownerUid)?.items?.[slot]:game.bag.find(it=>it.serial===serial&&!LUCK.isOrb(it));if(!item||item.serial!==serial)return;
 itemDragState={serial,source,ownerUid,slot,pointerId:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false};$('dragGhost').innerHTML=`<img src="${imageOfItem(item.id)}"><span class="drag-sale-price">BÁN +${itemResaleGold(item)} ✦</span>`;
}
function startOrbDrag(ev,serial){if(game.phase!=='prepare'||ev.button!==0)return;const orb=game.bag.find(x=>x.serial===serial&&LUCK.isOrb(x));if(!orb)return;pointerWasDragged=false;orbDragState={serial,x:ev.clientX,y:ev.clientY,moved:false};$('dragGhost').innerHTML=`<img src="${orbImageOf(orb)}" alt="">`;ev.preventDefault()}
// V7.5: hover means inspect, pointerdown+movement means drag. No sticky board selection.
window.addEventListener('pointermove',ev=>{if(!dragState)return;const d=dragState;
 if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>7){d.moved=true;pointerWasDragged=true;$('dragGhost').classList.remove('hidden');$('dragGhost').style.left=ev.clientX+'px';$('dragGhost').style.top=ev.clientY+'px';const rect=canvas.getBoundingClientRect();d.hover=(ev.clientX>=rect.left&&ev.clientX<=rect.right&&ev.clientY>=rect.top&&ev.clientY<=rect.bottom)?eventToTile(ev):null;updateShopSellTarget(true,ev.clientX,ev.clientY);}
});
window.addEventListener('pointerup',ev=>{if(!dragState)return;const d=dragState;dragState=null;$('dragGhost').classList.add('hidden');
 if(!d.moved){if(isDoubleUnitTap(d.uid,ev)){const unit=game.units.find(u=>u.uid===d.uid);if(unit&&unit.c!==null&&game.phase==='prepare'){suppressCanvasClickUntil=performance.now()+350;returnToBench(d.uid);return}}if(d.origin==='dock'){game.selected=d.uid;syncUI()}return}
 updateShopSellTarget(false);
 if(shopDropAt(ev.clientX,ev.clientY)){shopClickSuppressedUntil=performance.now()+350;sellUnit(d.uid);setTimeout(()=>pointerWasDragged=false,0);return;}
 const card=ev.target.closest?.('.barracks-card');if(card&&Number(card.dataset.uid)!==d.uid){fusePair(d.uid,Number(card.dataset.uid));}
 else{const rect=canvas.getBoundingClientRect();if(ev.clientX>=rect.left&&ev.clientX<=rect.right&&ev.clientY>=rect.top&&ev.clientY<=rect.bottom){const tile=eventToTile(ev);if(tile)placeUnit(d.uid,tile.c,tile.r)}else if(ev.target.closest?.('.barracks-panel'))returnToBench(d.uid)}
 game.selected=null;showHover(null);renderSelected();renderBarracks();
});
window.addEventListener('pointermove',ev=>{const d=itemDragState;if(!d||ev.pointerId!==d.pointerId)return;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>7){d.moved=true;$('dragGhost').classList.remove('hidden');$('dragGhost').style.left=ev.clientX+'px';$('dragGhost').style.top=ev.clientY+'px';updateShopSellTarget(true,ev.clientX,ev.clientY);}});
window.addEventListener('pointerup',ev=>{const d=itemDragState;if(!d||ev.pointerId!==d.pointerId)return;itemDragState=null;$('dragGhost').classList.add('hidden');updateShopSellTarget(false);if(!d.moved)return;itemClickSuppressedUntil=performance.now()+350;if(shopDropAt(ev.clientX,ev.clientY)){shopClickSuppressedUntil=performance.now()+350;sellItem(d.serial,d.source,d.ownerUid,d.slot);}});
document.addEventListener('click',ev=>{if(performance.now()<shopClickSuppressedUntil&&ev.target.closest?.('.shop-panel')){ev.preventDefault();ev.stopImmediatePropagation();}},true);
window.addEventListener('pointercancel',()=>{dragState=null;itemDragState=null;orbDragState=null;updateShopSellTarget(false);$('dragGhost').classList.add('hidden');});
window.addEventListener('pointermove',ev=>{if(!orbDragState)return;const d=orbDragState;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>7){d.moved=true;$('dragGhost').classList.remove('hidden');$('dragGhost').style.left=ev.clientX+'px';$('dragGhost').style.top=ev.clientY+'px'}});
window.addEventListener('pointerup',ev=>{if(!orbDragState)return;const d=orbDragState;orbDragState=null;$('dragGhost').classList.add('hidden');if(!d.moved){activateOrb(d.serial);return}pointerWasDragged=true;const box=canvas.getBoundingClientRect();const over=ev.clientX>=box.left&&ev.clientX<=box.right&&ev.clientY>=box.top&&ev.clientY<=box.bottom;const target=over?unitAtPointer(ev):null;if(!target){notice('Kéo cầu thăng sao lên một tướng đang trên sân');setTimeout(()=>pointerWasDragged=false,0);return}activateOrb(d.serial,target);setTimeout(()=>pointerWasDragged=false,0)});
canvas.addEventListener('pointermove',ev=>{if(dragState)return;const u=unitAtPointer(ev);showHover(u||null);canvas.style.cursor=u?(u.team==='blue'&&game.phase==='prepare'?'grab':'help'):'default'});
canvas.addEventListener('pointerleave',()=>{if(!dragState)showHover(null)});
canvas.addEventListener('pointerdown',ev=>{if(game.phase!=='prepare'||selectedAscensionOrb!==null)return;const u=unitAtPointer(ev);if(u&&u.team==='blue')startUnitDrag(ev,u.uid,'board')});
canvas.addEventListener('dblclick',ev=>{if(game.phase!=='prepare')return;const u=unitAtPointer(ev);if(u&&u.team==='blue'&&game.units.some(x=>x.uid===u.uid&&x.c!==null)){suppressCanvasClickUntil=performance.now()+400;returnToBench(u.uid)}});
canvas.addEventListener('click',ev=>{if(pointerWasDragged){pointerWasDragged=false;return}if(performance.now()<suppressCanvasClickUntil)return;if(selectedAscensionOrb!==null&&game.phase==='prepare'){const target=unitAtPointer(ev);if(target)activateOrb(selectedAscensionOrb,target);else notice('Hãy chọn đúng tướng đang đứng trên sân');return}const tile=eventToTile(ev);if(game.phase==='prepare'&&game.selected!==null&&tile&&inBlueZone(tile.c,tile.r)){if(placeUnit(game.selected,tile.c,tile.r)){game.selected=null;renderSelected();renderBarracks()}return}const u=unitAtPointer(ev);if(u)showHover(u)});
$('fuseBtn').onclick=showFuseModal;$('forgeBtn').onclick=showForgeModal;$('benchBtn').onclick=()=>{const u=inspectedUnit();if(!u||u.team!=='blue'||u.c===null)return notice('Chọn lính đang ở trên sân để thu hồi');returnToBench(u.uid)};
const ENDLESS_RANK_KEY='eternal_legion_endless_local_v13';
const PVE_RANK_KEY='eternal_legion_pve_local_v133';
const BOSS_RANK_KEY='eternal_legion_boss_local_v136';
const safeText=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function readEndlessRanks(){try{const rows=JSON.parse(localStorage.getItem(ENDLESS_RANK_KEY)||'[]');return Array.isArray(rows)?rows.filter(x=>x&&Number.isFinite(x.wave)).slice(0,20):[]}catch(_){return []}}
function recordEndlessRun(){const s=ENDLESS.score(game.endless),rank={name:(playerName||'Người chơi').slice(0,20),wave:s.wave,cleared:s.cleared,losses:s.losses,testUsed:s.testUsed,at:new Date().toISOString()};
 const rows=[...readEndlessRanks(),rank].sort((a,b)=>b.wave-a.wave||b.cleared-a.cleared||a.losses-b.losses).slice(0,20);
 try{localStorage.setItem(ENDLESS_RANK_KEY,JSON.stringify(rows))}catch(_){}renderRankings('endless');}
function readPveRanks(){try{const rows=JSON.parse(localStorage.getItem(PVE_RANK_KEY)||'[]');return Array.isArray(rows)?rows.filter(r=>r&&Number.isFinite(r.medals)).slice(0,20):[]}catch(_){return []}}
function recordPveRun(){const score=PVE.score(game.pve),name=(playerName||'Người chơi').slice(0,20),rows=readPveRanks();
 const previous=rows.find(r=>r.name===name),rest=rows.filter(r=>r.name!==name);
 const next={name,medals:(previous?.medals||0)+(score.medal?1:0),bestTrophies:Math.max(previous?.bestTrophies||0,score.trophies),totalWins:(previous?.totalWins||0)+score.wins,attempts:(previous?.attempts||0)+1,losses:(previous?.losses||0)+score.losses,testUsed:Boolean(previous?.testUsed||score.testUsed),at:new Date().toISOString()};
 const ranked=[...rest,next].sort((a,b)=>b.medals-a.medals||b.bestTrophies-a.bestTrophies||b.totalWins-a.totalWins||a.losses-b.losses).slice(0,20);
 try{localStorage.setItem(PVE_RANK_KEY,JSON.stringify(ranked))}catch(_){}renderRankings('pve');}
function readBossRanks(){try{const rows=JSON.parse(localStorage.getItem(BOSS_RANK_KEY)||'[]');return Array.isArray(rows)?rows.filter(x=>x&&Number.isFinite(x.medals)).slice(0,20):[]}catch(_){return []}}
function recordBossRun(){const s=BOSS.score(game.boss),name=(playerName||'Người chơi').slice(0,20),rows=readBossRanks(),previous=rows.find(r=>r.name===name);
 const row={name,medals:Math.max(game.bossMedals,previous?.medals||0),bestBosses:Math.max(s.bosses,previous?.bestBosses||0),bestWave:Math.max(s.highestReached,previous?.bestWave||0),testUsed:Boolean(s.testUsed||previous?.testUsed),at:new Date().toISOString()};
 const ranked=[...rows.filter(r=>r.name!==name),row].sort((a,b)=>b.medals-a.medals||b.bestBosses-a.bestBosses||b.bestWave-a.bestWave).slice(0,20);
 try{localStorage.setItem(BOSS_RANK_KEY,JSON.stringify(ranked))}catch(_){}renderRankings('boss');}
function renderRankings(mode='endless'){
 if(mode==='endless'){
  const ranks=readEndlessRanks();$('rankingRows').innerHTML=ranks.length?ranks.map((r,i)=>`<div class="ranking-entry"><span class="ranking-position">${i===0?'♛':'#'+(i+1)}</span><span class="ranking-player">${safeText(r.name)}</span><strong>Ải ${r.wave} · qua ${r.cleared}</strong></div>`).join(''):'<div class="ranking-entry">Chưa có kỷ lục. Hoàn thành một hành trình Endless để ghi điểm.</div>';
  document.querySelector('.ranking-disclaimer').textContent='XẾP HẠNG LƯU TRÊN THIẾT BỊ NÀY';
 }else if(mode==='pve'){
  const ranks=readPveRanks();$('rankingRows').innerHTML=ranks.length?ranks.map((r,i)=>`<div class="ranking-entry"><span class="ranking-position">${i===0?'♛':'#'+(i+1)}</span><span class="ranking-player">${safeText(r.name)}</span><strong>${r.medals} huy chương · ${r.bestTrophies}/20 cúp</strong></div>`).join(''):'<div class="ranking-entry">Chưa có lượt PvE kết thúc. Đủ 20 cúp để nhận một huy chương.</div>';
  document.querySelector('.ranking-disclaimer').textContent='XẾP HẠNG PVE TRÊN THIẾT BỊ';
 }else if(mode==='boss'){
  const ranks=readBossRanks();$('rankingRows').innerHTML=ranks.length?ranks.map((r,i)=>`<div class="ranking-entry"><span class="ranking-position">${i===0?'♛':'#'+(i+1)}</span><span class="ranking-player">${safeText(r.name)}</span><strong>${r.medals} huy hiệu · ${r.bestBosses} Boss · ải ${r.bestWave}</strong></div>`).join(''):'<div class="ranking-entry">Chưa hạ Boss nào. Vượt ải 10 để ghi huy hiệu đầu tiên.</div>';
  document.querySelector('.ranking-disclaimer').textContent='XẾP HẠNG BOSS TRÊN THIẾT BỊ';
 }
 document.querySelectorAll('[data-rank]').forEach(b=>{b.classList.toggle('active',b.dataset.rank===mode);b.setAttribute('aria-selected',String(b.dataset.rank===mode))});
}
document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>renderRankings(b.dataset.rank));renderRankings();
function showOverflow(){if(game.mode==='pvp')return notice('Cường hóa vàng chỉ dùng trong Endless, PvE và Boss.');const unlocked=ENDLESS.trainingAvailable(game.round),editable=game.phase==='prepare'&&!isRunEnded();
 const armyCost=ENDLESS.trainingCost(game.overflow.army),gearCost=ENDLESS.trainingCost(game.overflow.gear);
 $('modalContents').innerHTML=`<h2>✦ ${game.mode==='pve'?'PVE':game.mode==='boss'?'BOSS':'ENDLESS'} · CƯỜNG HÓA VÀNG</h2><p>Mở từ ải 8 để sức mạnh người chơi tăng được sau khi đạt trần lính và trang bị. Mỗi lần nâng một nhánh tăng 10% chỉ số nhánh đó, giá tăng 22%. Chỉ mua trong lúc chuẩn bị.</p><div class="fusion-list"><div class="recipe-card"><div><b>CƯỜNG HÓA QUÂN · LV ${game.overflow.army}</b><small>+${Math.round((Math.pow(1.1,game.overflow.army)-1)*100)}% chỉ số quân · giá tiếp ${armyCost.toLocaleString('vi-VN')} vàng</small></div><button data-overflow="army" ${unlocked&&editable&&game.gold>=armyCost?'':'disabled'}>NÂNG</button></div><div class="recipe-card"><div><b>CƯỜNG HÓA TRANG BỊ · LV ${game.overflow.gear}</b><small>+${Math.round((Math.pow(1.1,game.overflow.gear)-1)*100)}% chỉ số đồ · giá tiếp ${gearCost.toLocaleString('vi-VN')} vàng</small></div><button data-overflow="gear" ${unlocked&&editable&&game.gold>=gearCost?'':'disabled'}>NÂNG</button></div></div><p>${!unlocked?'Chưa mở khóa: đến ải 8.':!editable?'Chỉ nâng khi đang chuẩn bị và hành trình chưa kết thúc.':'Đã mở khóa; vàng thắng/thua đều có thể dùng cường hóa.'}</p>`;
 $('modal').classList.remove('hidden');$('modalContents').querySelectorAll('[data-overflow]').forEach(btn=>btn.onclick=()=>{
  if(game.phase!=='prepare'||isRunEnded())return notice('Chỉ cường hóa trong lúc chuẩn bị');
  const branch=btn.dataset.overflow,r=ENDLESS.buyTraining({wave:game.round,gold:game.gold,overflow:game.overflow},branch);
  if(!r.ok)return notice(r.reason);game.gold=r.gold;game.overflow[branch]=r.level;recordGoldSpending(r.cost);syncUI();showOverflow();notice(`Đã cường hóa ${branch==='army'?'quân':'trang bị'} lên cấp ${r.level}`);
 });}
$('overflowBtn').onclick=showOverflow;
const nameInput=$('playerNameInput');
const introVersion=document.querySelector('.intro-note');if(introVersion)introVersion.textContent='4 CHẾ ĐỘ · TÊN CỐ ĐỊNH · KHỞI ĐẦU 30 VÀNG';
const introRankNote=document.querySelector('.ranking-disclaimer');if(introRankNote)introRankNote.textContent='ENDLESS / PVE / BOSS LƯU CỤC BỘ · XẾP HẠNG PVP Ở SẢNH ONLINE';
if(playerName){nameInput.value=playerName;nameInput.readOnly=true;$('enterBtn').textContent='⚔ TIẾP TỤC VỚI '+playerName.toUpperCase();}
let introSelectedMode=game.mode;
function renderIntroModes(){document.querySelectorAll('[data-intro-mode]').forEach(button=>{const active=button.dataset.introMode===introSelectedMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});}
document.querySelectorAll('[data-intro-mode]').forEach(button=>{button.onclick=()=>{introSelectedMode=button.dataset.introMode;renderIntroModes();};});
renderIntroModes();
function openIntro(){if(game.mode==='pvp'){window.EL_PVP_ONLINE_V138.leave(openIntro);return;}if(game.phase==='battle')setPause(true);introSelectedMode=game.mode;renderIntroModes();$('intro').classList.remove('hidden');SOUND.setScene('menu')}
function setPause(value){if(game.mode==='pvp'){notice('PvP không thể tạm dừng trận đấu.');return}if(game.phase!=='battle'){notice('Chỉ có thể tạm dừng khi đang giao tranh.');return}battlePaused=!!value;$('battlePauseOverlay').classList.toggle('hidden',!battlePaused);SOUND.setScene(battlePaused?'menu':'battle');stageView.last=0}
const supportProfile=$('resetProgressMini');supportProfile.textContent='? HỖ TRỢ HỒ SƠ';supportProfile.title='Liên hệ hỗ trợ hoặc xóa hồ sơ để chơi lại từ đầu';
function openProfileSupport(){
 showModal('HỖ TRỢ HỒ SƠ','Tên chiến binh được khóa theo hồ sơ trên thiết bị. Cần hỗ trợ, liên hệ Nguyễn Hoàng qua Zalo 0343049766 hoặc bacphan204@gmail.com. Bạn cũng có thể xóa toàn bộ hồ sơ và bắt đầu lại với tên mới.');
 $('modalContents').insertAdjacentHTML('beforeend','<div class="profile-reset-actions"><p>Xóa hồ sơ sẽ mất quân, đồ, vàng, kỷ lục và thành tích PvP cũ. Không thể hoàn tác.</p><button type="button" id="profileDeleteBtn" class="profile-delete-btn">✕ XÓA HỒ SƠ & CHƠI LẠI TỪ ĐẦU</button></div>');
 $('profileDeleteBtn').onclick=()=>{
  if(profileDeleting)return;
  UI.confirmation({title:'XÓA VĨNH VIỄN HỒ SƠ?',message:'Toàn bộ tên, vàng, tướng, đồ, tiến trình, kỷ lục và thành tích PvP của hồ sơ này sẽ bị xóa. Bạn sẽ phải đặt tên mới. KHÔNG THỂ KHÔI PHỤC.',primaryLabel:'XÓA VĨNH VIỄN',danger:true,onConfirm:()=>void deleteAllProfile()});
 };
}
async function deleteAllProfile(){
 if(profileDeleting)return;
 if(window.EL_PVP_ONLINE_V138?.getRoom?.()){
  showModal('CHƯA THỂ XÓA','Bạn đang ở trong phòng PvP. Hãy rời phòng trước khi xóa hồ sơ; rời giữa trận sẽ bị xử thua và phòng đóng cho cả hai bên.');return;
 }
 profileDeleting=true;
 showModal('ĐANG XÓA HỒ SƠ','Đang xóa thành tích PvP trên máy chủ và tiến trình trên thiết bị. Vui lòng chờ.');
 try{
  if(typeof window.EL_PVP_ONLINE_V138?.deleteProfile!=='function')throw new Error('Chưa tải được chức năng xóa PvP. Hãy tải lại trang và thử lại.');
  await window.EL_PVP_ONLINE_V138.deleteProfile();
  const localKeys=[PROFILE_KEY,ENDLESS_RANK_KEY,PVE_RANK_KEY,BOSS_RANK_KEY,'eternal_legion_audio_v126','eternal_legion_pvp_auth_v138','el_pvp_device_identity_v1381','el_v126_picks'];
  for(const key of localKeys)localStorage.removeItem(key);
  for(const key of ['el_pvp_game_v138','el_pvp_last_room_v138'])sessionStorage.removeItem(key);
  window.location.reload();
 }catch(e){
  profileDeleting=false;saveProfile();
  showModal('CHƯA XÓA ĐƯỢC HỒ SƠ','Dữ liệu cũ vẫn được giữ nguyên. '+safeText(e.message||'Máy chủ không phản hồi. Hãy thử lại sau.'));
 }
}
supportProfile.onclick=openProfileSupport;
$('playerNameHelp').onclick=()=>showModal('TÊN CHIẾN BINH CỐ ĐỊNH','Tên nhập một lần được khóa theo hồ sơ, dùng cho cả bốn chế độ. Nếu muốn đặt tên mới, mở Hỗ trợ hồ sơ và chọn xóa hồ sơ; toàn bộ tiến trình và kỷ lục cũ sẽ mất. PvP không yêu cầu tài khoản, email hay mật khẩu.');
$('enterBtn').onclick=()=>{
 if(!playerName){const requested=nameInput.value.trim().replace(/\s+/g,' ');if(requested.length<2||requested.length>20){notice('Tên cần từ 2 đến 20 ký tự.');nameInput.focus();return}playerName=requested;nameInput.value=requested;nameInput.readOnly=true;$('enterBtn').textContent='⚔ TIẾP TỤC VỚI '+requested.toUpperCase();saveProfile();}
 if(game.phase==='battle'&&introSelectedMode!==game.mode){notice('Hãy kết thúc trận đang đánh trước khi chuyển chế độ.');return;}
 if(introSelectedMode!=='pvp'&&introSelectedMode!==game.mode&&!switchMode(introSelectedMode))return;
 $('intro').classList.add('hidden');
 if(battlePaused&&game.mode!=='pvp'){battlePaused=false;$('battlePauseOverlay').classList.add('hidden')}
 // The entry click unlocks playback under modern browser autoplay restrictions.
 SOUND.start();SOUND.setScene(game.phase==='battle'?'battle':'menu');updateSoundButton();
 if(introSelectedMode==='pvp'){void window.EL_PVP_ONLINE_V138.open();return;}
 if(!window.matchMedia?.('(max-width:760px)')?.matches)modePicker?.guideOnEntry();
 notice('Đã vào '+(game.mode==='endless'?'Endless':game.mode==='boss'?'Boss':'PvE')+' · Triển khai đội hình để bắt đầu.');
};
$('homeBtn').onclick=openIntro;
$('rerollBtn').onclick=()=>{if(game.phase!=='prepare')return notice('Chỉ làm mới Shop ở giai đoạn chuẩn bị');const cost=LUCK.rerollCost(game.shopRerolls);if(game.gold<cost){notice('Không đủ '+cost+' vàng để làm mới Shop');return}game.gold-=cost;game.shopRerolls++;const levelUp=recordGoldSpending(cost,false);newShopStock();syncUI();playSfx('reroll');notice(levelUp?'SHOP TỰ LÊN CẤP '+game.shopLevel+' NHỜ VÀNG ĐÃ TIÊU!':'Đã nhập 15 món hàng mới (-'+cost+' vàng)')};
$('slotUpgradeBtn').onclick=()=>{const result=SHOP.buySlot({slots:game.deploySlots,gold:game.gold,phase:game.phase});if(!result.ok)return notice(result.reason);game.deploySlots=result.slots;game.gold=result.gold;const levelUp=recordGoldSpending(result.cost);syncUI();playSfx('buy');notice('Đã mở ô thứ '+game.deploySlots+'/8.'+(levelUp?' Shop tự lên cấp '+game.shopLevel+'!':' Kéo tướng ra sân.'));};
$('battleBtn').onclick=startBattle;
$('speedBtn').onclick=()=>{if(game.mode==='pvp')return notice('PvP khóa tốc độ 1× để đồng bộ hai máy.');game.speed=game.speed===1?2:1;$('speedBtn').textContent=game.speed+'×';notice('Tốc độ trận: '+game.speed+'×')};
$('modeSel').value=game.mode;
$('modeSel').onchange=ev=>{const mode=ev.target.value;if(mode==='pvp')void window.EL_PVP_ONLINE_V138.open();else if(!switchMode(mode))ev.target.value=game.mode;if(mode==='pvp')ev.target.value=game.mode;};
modePicker=UI.initModePicker({getMode:()=>game.mode,selectMode:mode=>mode==='pvp'?(void window.EL_PVP_ONLINE_V138.open(),true):switchMode(mode)});
$('resetBtn').onclick=()=>{if(game.mode==='pvp')return notice('PvP không hỗ trợ reset ải. Sẵn sàng hoặc mở PHÒNG PVP.');if(game.phase==='battle'){notice('Chờ trận kết thúc');return}if(isRunEnded()){notice((game.mode==='pve'?'PvE':game.mode==='boss'?'Boss':'Endless')+' đã kết thúc; muốn chơi lại hãy vào Cài đặt.');return}if(game.phase==='result'){startBattle();return}resetScene();notice('Đã về màn chuẩn bị')};
$('zoomBtn').onclick=()=>notice('Góc isometric 16 × 16 cố định');
$('perfBtn').onclick=()=>{performanceTier=(performanceTier+1)%PERFORMANCE_MODES.length;updateRenderScale();const chosen=PERFORMANCE_MODES[performanceTier];$('perfBtn').textContent=chosen.label;notice(chosen.description)};
$('soundBtn').onclick=()=>{const s=SOUND.settings(),enabled=(s.musicEnabled&&s.musicVolume>0)||(s.sfxEnabled&&s.sfxVolume>0);if(enabled){previousAudioChannels={musicEnabled:s.musicEnabled,sfxEnabled:s.sfxEnabled};SOUND.configure({musicEnabled:false,sfxEnabled:false});notice('Đã tắt toàn bộ âm thanh')}else{const channels=previousAudioChannels&&Object.values(previousAudioChannels).some(Boolean)?previousAudioChannels:{musicEnabled:true,sfxEnabled:true};SOUND.configure(channels);notice('Đã bật âm thanh — giữ nguyên mức âm lượng')}updateSoundButton()};
function audioMixerMarkup(){const s=SOUND.settings();return `<section class="audio-mixer" aria-label="Hai kênh âm thanh độc lập"><h3>♫ TRỘN ÂM THANH</h3><div class="audio-channel"><div><label for="music-volume-control">NHẠC NỀN</label><small>Hai bản nhạc thay nhau mỗi 5 phút • luôn phát nếu bật</small></div><label class="audio-switch"><input type="checkbox" data-audio-toggle="musicEnabled" ${s.musicEnabled?'checked':''}> BẬT</label><input id="music-volume-control" type="range" min="0" max="100" value="${s.musicVolume}" data-audio-volume="musicVolume"><output data-volume-label="musicVolume">${s.musicVolume}%</output></div><div class="audio-channel"><div><label for="sfx-volume-control">HIỆU ỨNG</label><small>Mua đồ, hợp nhất, chiến đấu và kỹ năng</small></div><label class="audio-switch"><input type="checkbox" data-audio-toggle="sfxEnabled" ${s.sfxEnabled?'checked':''}> BẬT</label><input id="sfx-volume-control" type="range" min="0" max="100" value="${s.sfxVolume}" data-audio-volume="sfxVolume"><output data-volume-label="sfxVolume">${s.sfxVolume}%</output></div><small class="audio-help">Có thể tắt từng kênh hoặc cả hai. Âm lượng được lưu trên thiết bị này.</small></section>`}
function bindAudioMixer(){const container=$('modalContents');container.querySelectorAll('[data-audio-toggle]').forEach(input=>input.onchange=()=>{SOUND.configure({[input.dataset.audioToggle]:input.checked});updateSoundButton()});container.querySelectorAll('[data-audio-volume]').forEach(input=>input.oninput=()=>{const key=input.dataset.audioVolume;SOUND.configure({[key]:Number(input.value)});container.querySelector(`[data-volume-label="${key}"]`).textContent=input.value+'%';updateSoundButton()})}
function openSettingsMenu(){if(game.mode==='pvp'){
 $('modalContents').innerHTML=`<h2>⚙ CÀI ĐẶT · PVP ONLINE</h2><p>PvP cố định tốc độ 1×, không thể tạm dừng. Rời trận sẽ bị xử thua và đóng phòng cả hai bên.</p>${audioMixerMarkup()}<div class="settings-actions"><button id="pvpSettingsRoom">♜ MỞ PHÒNG PVP</button><button id="pvpSettingsSupport">? HỖ TRỢ HỒ SƠ</button><button id="pvpSettingsLeave" class="danger">✕ RỜI PHÒNG (XỬ THUA)</button></div>`;
 $('modal').classList.remove('hidden');bindAudioMixer();$('pvpSettingsRoom').onclick=()=>{$('modal').classList.add('hidden');void window.EL_PVP_ONLINE_V138.open()};$('pvpSettingsSupport').onclick=openProfileSupport;$('pvpSettingsLeave').onclick=()=>{$('modal').classList.add('hidden');window.EL_PVP_ONLINE_V138.leave()};return;
 }
 const pauseLabel=battlePaused?'▶ TIẾP TỤC TRẬN':'Ⅱ TẠM DỪNG TRẬN',safeName=safeText(playerName||'Chưa đặt tên'),pveMode=game.mode==='pve',bossMode=game.mode==='boss',label=pveMode?'PVE':bossMode?'BOSS':'ENDLESS',progress=activeProgress();
 $('modalContents').innerHTML=`<h2>⚙ CÀI ĐẶT</h2><p class="settings-context">Hồ sơ: <b>${safeName}</b> · ${label} · Ải ${game.round} · ${bossMode?'Đã hạ '+progress.bossesDefeated+' Boss, tổng '+game.bossMedals+' huy hiệu':'Thua '+progress.losses+'/10'}${pveMode?' · '+progress.trophies+'/20 cúp':''}</p>${audioMixerMarkup()}<div class="settings-actions"><button data-action="home">⌂ VỀ MÀN HÌNH CHÍNH</button><button data-action="pause" ${game.phase!=='battle'?'disabled':''}>${pauseLabel}</button><button data-action="retry" ${game.phase==='battle'?'disabled':''}>↻ CHƠI LẠI ${label} TỪ ẢI 1</button><button data-action="support">? HỖ TRỢ HỒ SƠ</button></div><p class="settings-note">${bossMode?'Boss vô tận: cứ 10 ải có 1 trùm. Thua quay về đầu chặng 10 ải và mất phần tiến triển trong chặng; thắng trùm nhận 1 huy hiệu. Chơi lại từ đầu vẫn giữ kỷ lục và huy hiệu.':pveMode?'PvE nhận 1 cúp mỗi trận thắng; đủ 20 cúp được 1 huy chương và kết thúc, hoặc hết 10 lần thua sẽ kết thúc mà không có huy chương.':'Endless kết thúc khi thua tổng cộng 10 lần.'} Bảng xếp hạng chỉ lưu trên thiết bị này.</p>`;
 $('modal').classList.remove('hidden');bindAudioMixer();$('modalContents').querySelectorAll('[data-action]').forEach(btn=>btn.onclick=()=>{const action=btn.dataset.action;
  if(action==='support'){$('modal').classList.add('hidden');supportProfile.click();return}
  if(action==='home'){$('modal').classList.add('hidden');openIntro();return}
  if(action==='pause'){setPause(!battlePaused);openSettingsMenu();return}
  if(action==='retry')UI.confirmation({title:'CHƠI LẠI '+label+'?',message:'Bắt đầu lại từ ải 1 với 100 vàng, 2 tướng ngẫu nhiên và 2 ô ra sân. Quân, đồ, vàng và số lần thua của chế độ này trở lại mặc định. Huy chương và kỷ lục cũ vẫn được giữ.',primaryLabel:'CHƠI LẠI',onConfirm:()=>{
   Object.assign(game,freshModeRun(game.mode,game.units.slice(0,2).map(u=>u.type)));game.modeRuns[game.mode]=null;
   newShopStock();writeBossCheckpoint();refreshWaveFoes();resetScene();$('modal').classList.add('hidden');notice('Đã bắt đầu hành trình '+label+' mới từ ải 1.');
  }});
 });}
$('settingBtn').onclick=openSettingsMenu;
function installGameHints(){const tip=document.createElement('div');tip.className='game-context-tip';tip.setAttribute('role','tooltip');document.body?.appendChild?.(tip);let active=null;
 function hide(){active=null;tip.classList.remove('visible');}
 function show(target){
  if(dragState||itemDragState||orbDragState)return;
  const el=target?.closest?.('[data-game-hint]');if(!el||!el.dataset.gameHint){hide();return;}
  if(el===active)return;active=el;tip.textContent=el.dataset.gameHint;
  const itemId=el.dataset.gameRecipe,item=ITEM[itemId],recipes=item?nextItemRecipes(itemId):[];
  if(item){
   const panel=document.createElement('div');panel.className='game-recipe-popup';
   const heading=document.createElement('strong');heading.textContent=item.name+' · Cấp '+item.tier;panel.appendChild(heading);
   if(!recipes.length){const end=document.createElement('small');end.textContent='Đã tối đa cấp · không có công thức ghép tiếp';panel.appendChild(end);}
   for(const rec of recipes){
    const partner=rec.a===itemId?rec.b:rec.a,row=document.createElement('div');row.className='game-recipe-popup-row';
    for(const [index,id] of [itemId,partner,rec.out].entries()){
     if(index){const sign=document.createElement('b');sign.textContent=index===1?'+':'→';row.appendChild(sign);}
     const icon=document.createElement('img');icon.src=imageOfItem(id);icon.alt=ITEM[id].name;icon.title=ITEM[id].name;row.appendChild(icon);
    }
    const name=document.createElement('span');name.textContent=ITEM[partner].name+' → '+ITEM[rec.out].name+' · Rèn '+rec.cost+' vàng';row.appendChild(name);panel.appendChild(row);
   }
   tip.appendChild(panel);
  }
  tip.classList.add('visible');const rect=el.getBoundingClientRect(),width=Math.min(350,Math.max(150,Number(window.innerWidth)||1280)-16);tip.style.maxWidth=width+'px';const box=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min((Number(window.innerWidth)||1280)-box.width-8,rect.left+rect.width/2-box.width/2))+'px';tip.style.top=(rect.top>box.height+12?rect.top-box.height-8:rect.bottom+8)+'px';
 }
 document.addEventListener('pointerover',ev=>{if(ev.pointerType!=='touch')show(ev.target)});document.addEventListener('pointerout',ev=>{if(active&&!active.contains?.(ev.relatedTarget))hide()});document.addEventListener('focusin',ev=>show(ev.target));document.addEventListener('focusout',hide);window.addEventListener('scroll',hide,true);window.addEventListener('blur',hide);
 for(const [selector,help] of [['.shop-panel .panel-head','Kéo tướng từ Doanh trại hoặc trang bị từ Kho trở lại Shop để bán lấy 75% giá mua.'],['.barracks-panel .panel-head','Nhấp tướng để chọn, kéo lên sân để triển khai, kéo vào Shop để bán.'],['.equipment-panel .panel-head','Chọn tướng trước, rồi nhấp món đồ trong Kho để mặc; kéo đồ vào Shop để bán.'],['#forgeBtn','Ghép hai trang bị cùng ô, cùng cấp theo công thức để nâng cấp.'],['#fuseBtn','Ghép hai tướng cùng loại và cùng sao; tối đa 5 sao.'],['#benchBtn','Thu hồi tướng về Doanh trại. Có thể nhấp đúp trực tiếp lên tướng trên sân.'],['#rerollBtn','Đổi 15 món trong Shop và trừ vàng theo số lần làm mới.'],['#slotUpgradeBtn','Mua thêm ô để triển khai nhiều tướng trên sân hơn.']]){document.querySelector(selector)?.setAttribute?.('data-game-hint',help);}
}
installGameHints();
$('modalClose').onclick=()=>{$('modal').classList.add('hidden')};
function showModal(title,body){$('modalContents').innerHTML=`<h2>${title}</h2><p>${body}</p>`;$('modal').classList.remove('hidden')}
$('modeHelpBtn').onclick=()=>{modePicker?.close();$('modalContents').innerHTML='<h2>✦ LUẬT CHƠI</h2>'+UI.modeInstructions(game.mode);$('modal').classList.remove('hidden');};
$('helpBtn').onclick=()=>{
 const tips='<h2>✦ HƯỚNG DẪN</h2><p><b>CHUẨN BỊ:</b> Chọn tướng, kéo ra sân và bấm BẮT ĐẦU hoặc SẴN SÀNG trong PvP.</p><p><b>SHOP:</b> Chọn tướng hoặc đồ, bấm MUA. Dùng vàng để mở thêm vị trí và làm mới Shop.</p><p><b>NÂNG CẤP:</b> Ghép hai tướng cùng loại, cùng sao. Mỗi tướng mang tối đa ba món đồ.</p><p><b>CHẾ ĐỘ:</b> PvP cần cả hai sẵn sàng, không tạm dừng; rời trận bị xử thua.</p>';
 $('modalContents').innerHTML=tips+UI.modeInstructions(game.mode);
 $('modal').classList.remove('hidden');
};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){$('modal').classList.add('hidden')}});
// V13.8 online PvP adapter. Every competitive decision is settled by a
// member-checked, transactional Supabase RPC; this renderer only replays it.
const PVP_RUN_KEY='el_pvp_game_v138';
const pvpBridge={
 active:()=>game.mode==='pvp',
 notify:notice,
 playerName:()=>playerName,
 round:()=>game.round,
 syncRoomState(state){if(game.mode!=='pvp')return;
  const previous=pvpRoomState,myId=window.EL_PVP_ONLINE_V138?.getUserId?.();
  const wasNext=previous?.owner_id===myId?previous?.owner_next:previous?.opponent_next;
  const isNext=state.owner_id===myId?state.owner_next:state.opponent_next;
  pvpRoomState=state;
  if(game.phase==='result'&&(wasNext!==isNext||previous?.status!==state.status))syncUI();
 },
 enter(state,userId){
  if(game.mode==='pvp')return;
  if(game.phase==='result'&&stageView.roundWinner==='blue'&&!isRunEnded()){
   game.round++;activeProgress().pendingNext=0;game.shopRerolls=0;newShopStock();writeBossCheckpoint();
  }
  saveProfile();pvpReturnMode=game.mode;pvpReturnRun=captureModeRun();pvpReturnSpeed=game.speed;
  let restored=null;try{restored=JSON.parse(sessionStorage.getItem(PVP_RUN_KEY)||'null')}catch(_){}
  const compatible=restored?.roomId===state.id&&restored?.userId===userId&&restored?.run?.units?.length;
  const target=compatible?restored.run:freshModeRun('pvp');
  if(!compatible){target.units=makePvpStarters(state.code);target.selected=target.units[0].uid;}
  Object.assign(game,JSON.parse(JSON.stringify(target)),{mode:'pvp',speed:1});
  game.shopLevel=SHOP.levelForSpent(game.goldSpent);
  uid=Math.max(uid,...game.units.map(u=>u.uid));
  pvpLastAwardedWave=compatible?Number(restored.awardedWave)||1:1;
  pvpLastAwardedBonus=compatible?Math.max(0,Number(restored.awardedBonus)||0):0;
  pvpRoomState=state;pvpRemoteTeam=[];pvpReplayWinner=null;
  if(compatible&&Array.isArray(target.shopOffers)){
   shopOffer=JSON.parse(JSON.stringify(target.shopOffers));shopSerial=Math.max(shopSerial,target.shopSerial||0,...shopOffer.map(o=>o.key||0));selectedOffer=null;
  }else newShopStock();
  $('intro').classList.add('hidden');$('modeSel').value='pvp';
  refreshWaveFoes();resetScene();modePicker?.refresh();
  notice('Đã vào phòng PvP · Hai bên bắt đầu với 30 vàng và 10 tim.');
 },
 advance(state){if(game.mode!=='pvp')return;
  pvpRoomState=state;
  const nextWave=Math.max(1,Number(state.wave)||1);
  if(nextWave>game.round){
   const ownId=window.EL_PVP_ONLINE_V138?.getUserId?.();
   const totalBonus=Math.max(0,Number(state.owner_id===ownId?state.owner_bonus_gold:state.opponent_bonus_gold)||0);
   const newBonus=Math.max(0,totalBonus-pvpLastAwardedBonus);
   for(let n=Math.max(1,pvpLastAwardedWave);n<nextWave;n++){
    const award=ENDLESS.rewardGold(n,true);game.gold+=award;game.coinsEarned+=award;
   }
   game.gold+=newBonus;game.coinsEarned+=newBonus;
   pvpLastAwardedBonus=totalBonus;pvpLastAwardedWave=nextWave;
   game.round=nextWave;game.shopRerolls=0;newShopStock();
   pvpReplayWinner=null;pvpRemoteTeam=[];refreshWaveFoes();resetScene();
   notice('Ải '+nextWave+' · thưởng vàng'+(newBonus?' · cộng thêm '+newBonus+' vàng bù thua':'')+'.');
  }
 },
 retry(state){if(game.mode!=='pvp')return;
  pvpRoomState=state;pvpRemoteTeam=[];pvpReplayWinner=null;
  refreshWaveFoes();resetScene();notice('Hai máy báo kết quả khác nhau: đấu lại ải '+game.round+' · không trừ tim, không thưởng vàng.');
 },
 waitReady(myReady,state){if(game.mode!=='pvp')return;
  pvpRoomState=state;
  if(state.status==='playing'&&myReady&&game.phase==='prepare'){
   game.phase='locked';$('phaseTag').textContent='ĐÃ KHÓA ĐỘI HÌNH';$('battleBtn').textContent='⌛ CHỜ ĐỐI THỦ';syncUI();
  }else if(state.status==='playing'&&!myReady&&game.phase==='locked'){
   game.phase='prepare';$('phaseTag').textContent='CHUẨN BỊ';$('battleBtn').textContent='⚔ KHÓA ĐỘI HÌNH / SẴN SÀNG';syncUI();
  }
 },
 snapshot(){const team=game.units.filter(u=>Number.isInteger(u.c)&&Number.isInteger(u.r)&&u.c>=0&&u.c<=7&&u.r>=0&&u.r<=15).slice(0,8).map(u=>({type:u.type,stars:Math.max(0,Math.min(5,u.stars||0)),c:u.c,r:u.r,items:Object.fromEntries(['weapon','armor','charm'].map(slot=>[slot,u.items?.[slot]?.id||null]))}));
  // The server validates net spending against the wave budget. Reselling
  // returns gold, whereas gross spending still drives Shop-level XP.
  return {team,spent:Math.max(0,Math.round(100+game.coinsEarned-game.gold))};
 },
 startLiveBattle(state,userId){if(game.mode!=='pvp')this.enter(state,userId);
  if(game.mode!=='pvp')return;
  const isOwner=state.owner_id===userId;
  const ownSnapshot=isOwner?state.owner_team:state.opponent_team;
  const enemies=isOwner?state.opponent_team:state.owner_team;
  if(!Array.isArray(enemies)||!enemies.length||!Array.isArray(ownSnapshot)||!ownSnapshot.length)return notice('Chưa nhận đủ đội hình hai bên từ Supabase.');
  // A page refresh may discard the local session's bench. Restore the exact
  // already-locked on-field squad from member-checked Supabase snapshots.
  const canonical=squad=>squad.map(u=>({type:u.type,stars:Number(u.stars)||0,c:Number(u.c),r:Number(u.r),items:Object.fromEntries(['weapon','armor','charm'].map(k=>[k,u.items?.[k]||null]))}));
  if(JSON.stringify(canonical(this.snapshot().team))!==JSON.stringify(canonical(ownSnapshot))){
   game.units=ownSnapshot.map(s=>{const u=makeUnit(s.type,Number(s.c),Number(s.r));u.stars=Number(s.stars)||0;
    u.items=Object.fromEntries(['weapon','armor','charm'].map(k=>[k,s.items?.[k]?ITEM[s.items[k]]:null]));return u;});
   game.selected=game.units[0].uid;
  }
  pvpRoomState=state;pvpRemoteTeam=enemies;pvpReplayWinner=null;
  refreshWaveFoes();resetScene();pvpAllowStart=true;
  try{startBattle();}finally{pvpAllowStart=false;}
 },
 showServerResult(result,state,userId){if(game.mode!=='pvp')this.enter(state,userId);
  if(game.mode!=='pvp')return;
  finishPvpVerified(result,state,userId);
 },
 exit(){if(game.mode!=='pvp')return;
  const target=pvpReturnRun,mode=pvpReturnMode||'endless';
  pvpRoomState=null;pvpRemoteTeam=[];pvpReplayWinner=null;pvpAllowStart=false;pvpLastAwardedWave=1;pvpLastAwardedBonus=0;
  pvpReturnMode=null;pvpReturnRun=null;
  try{sessionStorage.removeItem(PVP_RUN_KEY)}catch(_){}
  Object.assign(game,JSON.parse(JSON.stringify(target||freshModeRun(mode))),{mode,speed:pvpReturnSpeed});pvpReturnSpeed=1;
  game.shopLevel=SHOP.levelForSpent(game.goldSpent);
  uid=Math.max(uid,...game.units.map(u=>u.uid));
  if(target?.shopOffers){shopOffer=JSON.parse(JSON.stringify(target.shopOffers));shopSerial=Math.max(shopSerial,target.shopSerial||0,...shopOffer.map(o=>o.key||0));selectedOffer=null;}else newShopStock();
  $('modeSel').value=mode;refreshWaveFoes();resetScene();modePicker?.refresh();saveProfile();
 }
};
window.EL_PVP_BRIDGE_V138=pvpBridge;
window.EL_PVP_ONLINE_V138?.mount?.(pvpBridge);
updateRenderScale();if(isRunEnded())resetScene();else syncUI();updateSoundButton();requestAnimationFrame(frame);
})();
