import {readFile,writeFile,readdir} from 'node:fs/promises';
import {join,relative,extname} from 'node:path';
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif'};
async function walk(dir){let all=[];for(const entry of await readdir(dir,{withFileTypes:true})){
 const full=join(dir,entry.name);if(entry.isDirectory())all.push(...await walk(full));else all.push(full);
}return all;}
const assetMap={};for(const file of await walk('assets')){
 const rel=relative('assets',file).replaceAll('\\','/');const type=mime[extname(file).toLowerCase()];if(!type)continue;
 // Keep archival V11.5/V11.7 sheets in the ZIP, but do not embed their old opaque
 // backgrounds in a standalone HTML that only uses the corrected V11.8 atlases.
 if(rel.startsWith('animations-v115/')||rel.startsWith('animations-v117/'))continue;
 assetMap[rel]=`data:${type};base64,${(await readFile(file)).toString('base64')}`;
}
let css=(await readFile('style.css','utf8'))+'\n'+(await readFile('ui-v137.css','utf8'))+'\n'+(await readFile('pvp-v138.css','utf8'));
css=css.replace(/assets\/([\w./-]+\.(?:png|jpe?g|webp|svg|gif))/g,(match,name)=>assetMap[name]||match);
let html=await readFile('index.html','utf8');
html=html.replace('<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="ui-v137.css"><link rel="stylesheet" href="pvp-v138.css">',`<style>${css}</style>`);
html=html.replace('</head>',`<script>window.__assetMap=${JSON.stringify(assetMap)}</script></head>`);
const scripts=[...html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)];
for(const [tag,file] of scripts){const code=(await readFile(file,'utf8')).replace(/<\/script/gi,'<\\/script');
 html=html.replace(tag,`<script>${code}</script>`);
}
const output='../Eternal_Legion_V13_8_PvP_Supabase_Standalone.html';
await writeFile(output,html);
console.log(output,Buffer.byteLength(html),'bytes',scripts.length,'scripts',Object.keys(assetMap).length,'images');
// Lightweight self-contained visual inspection of the six approved-candidate VFX assets.
let review=await readFile('VFX_Review.html','utf8');
const reviewMap=Object.fromEntries(Object.entries(assetMap).filter(([name])=>name.startsWith('vfx-v116/')));
review=review.replace('</head>',`<script>window.__reviewAssets=${JSON.stringify(reviewMap)}</script></head>`);
const vfxScript=(await readFile('vfx-v116.js','utf8')).replace(/<\/script/gi,'<\\/script');
review=review.replace('<script src="vfx-v116.js"></script>',`<script>${vfxScript}</script>`);
review=review.replace("img.src='assets/'+catalog[key].file", "img.src=(window.__reviewAssets||{})[catalog[key].file]||'assets/'+catalog[key].file");
const reviewOut='../Eternal_Legion_V13_8_VFX_Review_Standalone.html';
await writeFile(reviewOut,review);
console.log(reviewOut,Buffer.byteLength(review),'bytes');
