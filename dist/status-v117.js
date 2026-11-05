/* Eternal Legion 11.7 — small, readable status marks shared by all 30 units.
 * Effects have gameplay meaning; marks appear only while their timers are active.
 * The five locked V11.6 sprites, animations, and their spell drawings remain unchanged.
 */
((root)=>{'use strict';
 const NEGATIVE=Object.freeze(['poison','burn','bleed','shock','attackSlow','slow','freeze','stun','root','armorBreak']);
 const POSITIVE=Object.freeze(['strength','haste','lifesteal','regen','banner']);
 const TIMER_KEYS=Object.freeze([...NEGATIVE,...POSITIVE]);
 const ICON_PRIORITY=Object.freeze(['poison','burn','bleed','shock','armorBreak','root','attackSlow','freeze','stun','haste','banner','strength','lifesteal','regen','slow']);
 const META=Object.freeze({
  poison:{color:'#a5ec65',label:'Trúng độc',symbol:'drop'},
  burn:{color:'#ff9241',label:'Đốt cháy',symbol:'flame'},
  bleed:{color:'#ff7284',label:'Chảy máu',symbol:'scratch'},
  armorBreak:{color:'#efb070',label:'Phá giáp',symbol:'cracked-shield'},
  shock:{color:'#b4d4ff',label:'Điện giật',symbol:'bolt'},
  attackSlow:{color:'#a5b3dc',label:'Giảm tốc đánh',symbol:'clock'},
  slow:{color:'#ed6a87',label:'Làm chậm di chuyển',symbol:'down'},
  freeze:{color:'#b5edff',label:'Đóng băng',symbol:'snow'},
  stun:{color:'#ffd39b',label:'Choáng',symbol:'star'},
  root:{color:'#9edb84',label:'Bẫy trói chân',symbol:'trap'},
  strength:{color:'#76d7ff',label:'Tăng sát thương',symbol:'sword'},
  haste:{color:'#88edcf',label:'Tăng tốc đánh',symbol:'speed'},
  banner:{color:'#ffe49c',label:'Hiệu lệnh Kỳ Thủ +12% tốc đánh',symbol:'banner'},
  lifesteal:{color:'#f5a6c9',label:'Hút máu',symbol:'heart'},
  regen:{color:'#9becb3',label:'Hồi máu',symbol:'plus'}
 });
 function active(buffs,key){return Number(buffs?.[key]||0)>0;}
 function visible(buffs,max=4){return ICON_PRIORITY.filter(k=>active(buffs,k)).slice(0,max);}
 function tick(buffs,seconds){for(const key of TIMER_KEYS){if(active(buffs,key))buffs[key]=Math.max(0,buffs[key]-seconds);}return buffs;}
 function apply(buffs,key,seconds){if(!META[key])return false;buffs[key]=Math.max(Number(buffs[key]||0),seconds);return true;}
 root.EL_STATUS=Object.freeze({NEGATIVE,POSITIVE,TIMER_KEYS,ICON_PRIORITY,META,active,visible,tick,apply});
})(typeof window!=='undefined'?window:globalThis);
