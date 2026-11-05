/* Eternal Legion V11.6 — painted combat effect contract.
 * Each image is a separate original transparent, hand-painted fantasy asset.
 * Source rectangles trim transparent padding during draw only; files remain intact.
 * On-screen widths/heights are deliberately legible at 1280x720, 16x16 tiles. */
((root)=>{'use strict';
 const ASSETS=Object.freeze({
  arrow:{file:'vfx-v116/arrow.png',source:[39,205,2105,293],w:94,h:21,kind:'projectile'},
  fireball:{file:'vfx-v116/fireball.png',source:[22,65,1720,755],w:55,h:36,kind:'projectile'},
  holy:{file:'vfx-v116/holy-bolt.png',source:[24,45,2110,635],w:56,h:24,kind:'projectile'},
  heal:{file:'vfx-v116/heal-seed.png',source:[83,116,1551,625],w:52,h:26,kind:'projectile'},
  sword:{file:'vfx-v116/sword-slash.png',source:[14,19,1267,1135],w:80,h:69,kind:'impact'},
  shield:{file:'vfx-v116/shield-bash.png',source:[66,30,1402,952],w:68,h:51,kind:'impact'}
 });
 const PROJECTILE=Object.freeze({'longbow-ranger':'arrow','ember-adept':'fireball','dawn-cleric':'holy','sunrise-heal':'heal'});
 const IMPACT=Object.freeze({'swordsman':'sword','shieldwarden':'shield'});
 const PAINT_MS=Object.freeze({arrow:300,fireball:480,holy:400,heal:450,sword:340,shield:320});
 function scaledSize(key,scale=1){const a=ASSETS[key];return a?{w:a.w*scale,h:a.h*scale}:null;}
 root.EL_VFX=Object.freeze({ASSETS,PROJECTILE,IMPACT,PAINT_MS,scaledSize});
})(typeof window!=='undefined'?window:globalThis);
