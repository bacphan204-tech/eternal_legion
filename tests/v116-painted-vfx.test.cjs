const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
global.window=global;
require('../vfx-v116.js');
const fx=global.EL_VFX;
const base=path.resolve(__dirname,'..');

test('11.6 six original RGBA painted effects and correct source rectangles',()=>{
 const keys=['arrow','fireball','holy','heal','sword','shield'];
 assert.deepEqual(Object.keys(fx.ASSETS),keys);
 const hashes=new Set();
 for(const name of keys){const art=fx.ASSETS[name],file=path.join(base,'assets',art.file),bytes=fs.readFileSync(file);
  assert.equal(bytes.subarray(1,4).toString(),'PNG',name);
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20),[x,y,cw,ch]=art.source;
  assert.equal(bytes[25],6,`${name} RGBA`);
  assert.ok(x>=0&&y>=0&&cw>0&&ch>0&&x+cw<=w&&y+ch<=h,`${name} crop in bounds`);
  assert.ok(art.w>0&&art.h>0,`${name} visible scale`);
  hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
 }
 assert.equal(hashes.size,keys.length,'no duplicate effects');
});

test('11.6 readable five-unit VFX language: physical arrow and four distinct spells/impacts',()=>{
 assert.ok(fx.ASSETS.arrow.w>=90,'arrow 2x longer than old 40px canvas mark');
 assert.ok(fx.ASSETS.arrow.h>=20,'arrow has legible thickness and fletching');
 assert.ok(fx.ASSETS.fireball.h>=35);
 assert.equal(fx.PROJECTILE['longbow-ranger'],'arrow');
 assert.equal(fx.PROJECTILE['ember-adept'],'fireball');
 assert.equal(fx.PROJECTILE['dawn-cleric'],'holy');
 assert.equal(fx.PROJECTILE['sunrise-heal'],'heal');
 assert.equal(fx.IMPACT.swordsman,'sword');
 assert.equal(fx.IMPACT.shieldwarden,'shield');
 assert.equal(fx.scaledSize('arrow',.5).w,47);
});

test('11.6 renderer uses painted assets on hits, healing and real projectile arcs',()=>{
 const js=fs.readFileSync(path.join(base,'app.js'),'utf8');
 assert.match(js,/function drawPaintedEffect\(/);
 assert.match(js,/drawPaintedEffect\(painted,x,y/);
 assert.match(js,/stageView\.embeddedArrows\.push\(/);
 assert.match(js,/if\(shot\.visual==='sunrise-heal'\)/);
 assert.match(js,/getPaintedEffect\(key\)/);
 const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
 assert.match(html,/script src="vfx-v116\.js"/);
 assert.ok(html.indexOf('vfx-v116.js')<html.indexOf('src="app.js"'));
});
