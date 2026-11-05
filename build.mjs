import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
const dist='dist';
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
for(const file of ['index.html','style.css','ui-v137.css','pvp-v138.css','core-v9.js','combat-profiles-v114.js','stats-v122.js','motion-v115.js','vfx-v116.js','vfx3d-v119.js','status-v117.js','v9-rules.js','art-manifest-v97.js','shop-policy-v113.js','shop-progression-v131.js','lucky-orbs.js','endless-v13.js','pve-v133.js','boss-v136.js','ui-v137.js','supabase-config.js','pvp-net-v138.js','pvp-online-v138.js','audio-v126.js','app.js','codex-v9.js','art-gallery-v97.js','summon-engine-v10.js','summon-gallery-v10.js'])await copyFile(file,`${dist}/${file}`);
await cp('assets',`${dist}/assets`,{recursive:true});
await cp('audio-preview-v126',`${dist}/audio-preview-v126`,{recursive:true});
console.log('Eternal Legion: static web build ready in',dist);
