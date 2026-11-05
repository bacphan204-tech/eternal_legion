/** Eternal Legion V10: summon scaling, spawn placement, and catalog.
 * Summons are real combat entities, never shop purchases or extra deploy slots.
 */
(function(root){'use strict';
const DEFS=Object.freeze({
 'beastkeeper':{id:'summon-wolf',name:'Sói Trắng Non',file:'summon-wolf.png',role:'swordsman',attackType:'melee',hpRate:.31,atkRate:.37,defRate:.43,range:1,attackGap:1.38,speed:1.25,flying:false,description:'Cận chiến, săn mục tiêu gần nhất.'},
 'void-arcanist':{id:'summon-void-eye',name:'Hư Linh Nhãn',file:'summon-void-eye.png',role:'mage',attackType:'magic',hpRate:.24,atkRate:.32,defRate:.32,range:3.4,attackGap:1.9,speed:1.05,flying:true,description:'Tinh linh bay gây sát thương phép tầm xa.'},
 'swarm-binder':{id:'summon-beetle',name:'Linh Trùng Chiến',file:'summon-beetle.png',role:'swordsman',attackType:'melee',hpRate:.33,atkRate:.30,defRate:.58,range:1,attackGap:1.08,speed:1.42,flying:false,description:'Linh trùng áp sát và đánh nhanh.'},
 'spirit-falconer':{id:'summon-spirit-hawk',name:'Ưng Linh',file:'summon-spirit-hawk.png',role:'archer',attackType:'projectile',hpRate:.26,atkRate:.37,defRate:.30,range:2.8,attackGap:1.44,speed:1.55,flying:true,description:'Chim linh bay lượn, công kích tuyến sau.'},
 'mechanist':{id:'summon-gear-drone',name:'Drone Bánh Răng',file:'summon-gear-drone.png',role:'archer',attackType:'projectile',hpRate:.35,atkRate:.27,defRate:.60,range:3.5,attackGap:1.55,speed:.95,flying:true,description:'Drone bay tầm thấp, bắn đạn hỗ trợ.'}
});
const BY_ID=Object.freeze(Object.fromEntries(Object.entries(DEFS).map(([owner,d])=>[d.id,Object.freeze({...d,owner})])));
function quantity(stars){return Number(stars)>=5?2:1}
function starMultiplier(stars){const s=Math.max(0,Math.min(5,Math.floor(Number(stars)||0)));return s===5?(1+4*.48)*1.5:(1+s*.48)}
function stats(owner,ownerBase,armyLevel=0){const d=DEFS[owner.type];if(!d)return null;const stars=Math.max(0,Math.min(5,Math.floor(Number(owner.stars)||0)));const m=starMultiplier(stars)*Math.pow(1.1,Math.max(0,armyLevel));return {hp:Math.max(1,Math.round(ownerBase.hp*d.hpRate*m)),atk:Math.max(1,Math.round(ownerBase.atk*d.atkRate*m)),def:Math.max(0,Math.round(ownerBase.def*d.defRate*m)),range:d.range,gap:d.attackGap,step:d.speed,stars};}
// This finds a free tile in the owner's half; summoned creatures occupy a tile
// but not a deployment slot. Ties are deterministic; no new effects are spawned.
function findFreeTile(owner,occupied,cols=16,rows=16){const red=owner.team==='red',min=red?Math.floor(cols/2):0,max=red?cols-1:Math.floor(cols/2)-1;
 let cells=[];for(let c=min;c<=max;c++)for(let r=0;r<rows;r++){if(occupied.has(c+','+r))continue;const distance=Math.abs(c-owner.c)+Math.abs(r-owner.r),spread=Math.abs(c-owner.c)*1.25+Math.abs(r-owner.r);cells.push({c,r,distance,spread})}
 cells.sort((a,b)=>a.distance-b.distance||a.spread-b.spread||a.c-b.c||a.r-b.r);return cells.length?{c:cells[0].c,r:cells[0].r}:null;
}
function spawn(owners,lookup,armyLevel=0){const result=[],occupied=new Set(owners.filter(x=>x.c!=null&&x.r!=null).map(x=>Math.round(x.c)+','+Math.round(x.r)));
 for(const owner of owners){const d=DEFS[owner.type];if(!d||owner.hp<=0||owner.c==null||owner.r==null)continue;const base=lookup[owner.type];if(!base)continue;const st=stats(owner,base,armyLevel);
  for(let n=0;n<quantity(owner.stars);n++){const cell=findFreeTile(owner,occupied);if(!cell)break;occupied.add(cell.c+','+cell.r);
   const idx=result.length;result.push({uid:-(90000+idx),type:d.id,team:owner.team,ownerUid:owner.uid,isSummon:true,stars:owner.stars,c:cell.c,r:cell.r,items:{weapon:null,armor:null,charm:null},maxHp:st.hp,hp:st.hp,atk:st.atk,def:st.def,range:st.range,gap:st.gap,step:st.step,hitFlash:0,cool:.45+n*.14,healCool:9999,attackCount:0,buffs:{},tickClock:0,ward:0});}
 }
 return result;}
const api=Object.freeze({DEFS,BY_ID,quantity,starMultiplier,stats,spawn,findFreeTile,MAX_PER_OWNER:2,MODEL_SIZE_RATIO:1/3});root.ELS10=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
