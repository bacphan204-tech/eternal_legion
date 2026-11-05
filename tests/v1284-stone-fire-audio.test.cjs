'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const js=fs.readFileSync(path.join(root,'app.js'),'utf8');

test('12.8.2: five original 3D environment sprites are bundled with proper alpha',()=>{
 const names=['arena_banner_blue_v1282.png','arena_banner_red_v1282.png','arena_brazier_v1282.png','arena_flame_v1282.png','arena_stone_surface_v1282.png'];
 for(const name of names){const bytes=fs.readFileSync(path.join(root,'assets',name));assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.ok(bytes.length>10000,name);assert.ok(js.includes(name),name)}
 for(const name of names.slice(0,4)){
  const bytes=fs.readFileSync(path.join(root,'assets',name));assert.equal(bytes[25],6,`${name} must have RGBA transparency`);
 }
 const digest=name=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',name))).digest('hex');
 assert.notEqual(digest(names[0]),digest(names[1]),'faction crests use different painted artworks');
});

test('12.8.2: old plastic props are removed and ancient stone body is thinner',()=>{
 assert.match(js,/stoneDepth=55/);
 assert.match(js,/for\(const d of \[28,54\]\)/);
 assert.doesNotMatch(js,/function buttress\(/);
 assert.match(js,/weatheredStoneArt\.complete/);
 assert.match(js,/Purely decorative statue over four central tiles/);
});

test('12.8.4: approved flags still move; the four flames stay in their marked corner cells',()=>{
 assert.match(js,/function drawArenaProps\(t\)/);
 assert.match(js,/ctx\.drawImage\(arenaCache,0,0\);drawArenaProps\(t\)/);
 assert.match(js,/flagSprite\(arenaProps\.blue,218,122/);
 assert.match(js,/flagSprite\(arenaProps\.red,996,125/);
 assert.match(js,/Math\.sin\(t\*1\.38\+seed\+i\*\.66\)/);
 assert.match(js,/const fourCornerBraziers=\[/);
 const cornerList=js.match(/const fourCornerBraziers=\[([\s\S]*?)\];/)?.[1];
 assert.ok(cornerList,'corner data must exist');
 const corners=[...cornerList.matchAll(/\{c:(\d+),r:(\d+),scale:([\d.]+),seed:([\d.]+)\}/g)]
  .map(match=>({c:+match[1],r:+match[2],scale:+match[3]}));
 assert.deepEqual(corners,[
  {c:0,r:0,scale:.53},{c:0,r:15,scale:.72},
  {c:15,r:0,scale:.72},{c:15,r:15,scale:.98}
 ]);
 assert.match(js,/burningBrazier\(p\.x,p\.y\+7,scale,seed\)/);
 assert.match(js,/ctx\.drawImage\(arenaProps\.flame/);
 assert.match(js,/const breath=1\+\.023\*Math\.sin\(t\*2\.2\+seed\)/);
 assert.match(js,/for\(let i=0;i<9;i\+\+\)/);
 assert.doesNotMatch(js,/Math\.sin\(t\*9\.7\+seed\)/);
 assert.doesNotMatch(js,/ctx\.translate\(x\+sway\*scale,bowlY\)/);
 assert.match(js,/const w=48\*scale,h=46\*scale/);
});

test('12.8.4: natural fractured-stone image covers whole diamond with a subtle two-tone team split',()=>{
 const stone=fs.readFileSync(path.join(root,'assets/arena_weathered_stone_v1284.png'));
 assert.ok(stone.length>300000,'stone relief scan must have actual detail');
 assert.equal(stone.subarray(1,4).toString(),'PNG');
 assert.match(js,/ctx\.drawImage\(weatheredStoneArt,0,145,1280,558/);
 assert.match(js,/tilePoints=polygonTile\(c,r\)/);
 assert.match(js,/ctx\.clip\(\)/);
 assert.match(js,/const divideA=pos\(7\.5,-\.5\),divideB=pos\(7\.5,15\.5\)/);
 assert.match(js,/for\(let n=0;n<19;n\+\+\)/);
});

test('12.8.4: all 35 local OGG sound files are bundled in source and match the real playback path',()=>{
 const audioDir=path.join(root,'audio-preview-v126');
 const oggs=fs.readdirSync(audioDir).filter(f=>f.endsWith('.ogg'));
 assert.equal(oggs.length,35,'the old release accidentally omitted the entire audio folder');
 for(const f of oggs){const b=fs.readFileSync(path.join(audioDir,f));assert.ok(b.length>400,f);assert.equal(b.subarray(0,4).toString(),'OggS',f)}
 for(const cue of ['MUSIC-MENU','MUSIC-BATTLE','BUY','HIT','VICTORY','DEFEAT'])assert.ok(oggs.includes(cue+'.ogg'),cue);
 const audio=fs.readFileSync(path.join(root,'audio-v126.js'),'utf8');
 const build=fs.readFileSync(path.join(root,'build.mjs'),'utf8');
 assert.match(audio,/const ASSET_ROOT = 'audio-preview-v126\/';/);
 assert.match(build,/await cp\('audio-preview-v126',`\$\{dist\}\/audio-preview-v126`,\{recursive:true\}\)/);
});
