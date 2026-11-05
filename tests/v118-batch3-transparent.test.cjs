const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
global.window=global;
require('../motion-v115.js');
require('../status-v117.js');
require('../combat-profiles-v114.js');
const m=global.EL_MOTION,c=global.EL_COMBAT,s=global.EL_STATUS;
const root=path.resolve(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const batch3=['crossbow-sentinel','bombardier','storm-caller','chrono-sage','shadowblade'];
const summoners=['void-arcanist','beastkeeper','mechanist','swarm-binder','spirit-falconer'];

// Decode alpha without an NPM dependency so this test also runs on a fresh VS Code checkout.
function alphaAt(png,points){
 const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
 assert.equal(png[24],8,'8-bit PNG');assert.equal(png[25],6,'RGBA PNG');
 const parts=[];let off=8;
 while(off<png.length){const len=png.readUInt32BE(off),name=png.toString('ascii',off+4,off+8);
  if(name==='IDAT')parts.push(png.subarray(off+8,off+8+len));off+=12+len;if(name==='IEND')break;}
 const unfiltered=zlib.inflateSync(Buffer.concat(parts)),stride=width*4;
 const desired=new Map(points.map(([x,y])=>[`${x}:${y}`,null]));
 let prev=Buffer.alloc(stride),cursor=0;
 for(let y=0;y<height;y++){
  const filter=unfiltered[cursor++],row=Buffer.from(unfiltered.subarray(cursor,cursor+stride));cursor+=stride;
  for(let x=0;x<stride;x++){
   const a=x>=4?row[x-4]:0,b=prev[x],cc=x>=4?prev[x-4]:0;
   if(filter===1)row[x]=(row[x]+a)&255;
   else if(filter===2)row[x]=(row[x]+b)&255;
   else if(filter===3)row[x]=(row[x]+Math.floor((a+b)/2))&255;
   else if(filter===4){const p=a+b-cc,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-cc);row[x]=(row[x]+(pa<=pb&&pa<=pc?a:pb<=pc?b:cc))&255;}
   else assert.equal(filter,0,'supported PNG filter');
  }
  for(const [x,py] of points)if(y===py)desired.set(`${x}:${py}`,row[x*4+3]);
  prev=row;
 }
 return Array.from(desired.values());
}

test('11.8: first 15 atlases retain genuine transparent cell backgrounds, no opaque rectangles',()=>{
 assert.ok(Object.keys(m.HEROES).length>=15);
 for(const [id,spec] of Object.entries(m.HEROES).slice(0,15)){
  const filename=path.join(root,'assets',spec.atlas),png=fs.readFileSync(filename);
  assert.ok(spec.atlas.startsWith('animations-v118/'),id+' uses corrected atlas');
  assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);
  const alpha=alphaAt(png,[[2,2],[514,2],[1026,2],[2,514],[514,514],[1026,514],[1533,1020]]);
  assert.ok(alpha.every(x=>x<=2),`${id}: opaque background spot ${alpha.join(',')}`);
 }
});

test('11.8: batch 3 preserved in atlases; summon owners featured in final V12.1 batch',()=>{
 assert.deepEqual(Object.keys(m.HEROES).slice(10,15),batch3);
 const def=app.match(/let game=\{mode:'endless'.*?bag:\[\]/)?.[0]||'';
 const foes=app.match(/function readyUnits\(\).*?enemyCells/)?.[0]||'';
 const preview=app.match(/const PREVIEW_FOES=\[.*?\]\.map/)?.[0]||'';
 for(const id of batch3){assert.ok(!def.includes(`makeUnit('${id}'`));assert.ok(!foes.includes(`'${id}'`));assert.ok(!preview.includes(`'${id}'`));}
 for(const id of summoners){assert.ok(!foes.includes(`'${id}'`));assert.ok(m.HEROES[id]);}
 assert.match(def,/units:makeStarterUnits\(\)/);
 assert.equal(c.byId['crossbow-sentinel'].skill.kind,'armor_break');
 assert.equal(c.byId.bombardier.skill.kind,'splash');
 assert.equal(c.byId['storm-caller'].skill.kind,'chain');
 assert.equal(c.byId['chrono-sage'].skill.kind,'ally_haste');
 assert.equal(c.byId.shadowblade.skill.kind,'blink');
 assert.ok(s.NEGATIVE.includes('armorBreak'));
});

test('11.8: concrete shot shapes and abilities hooked to live combat',()=>{
 for(const hook of ['drawV118Shot','drawV118Impact','armorBreakStacks','lastChainAt','lastBlinkAt',"fireSupportOrbV117(u,friend,'time-aura'",'statusVfx.chains','statusVfx.blinks'])assert.ok(app.includes(hook),hook);
 assert.ok(!app.includes('cameraShake'));
});
