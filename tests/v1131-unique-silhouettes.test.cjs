const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'core-v9.js'),'utf8'),ctx);
const core=ctx.window.ELE_CORE;
const catalog=JSON.parse(fs.readFileSync(path.join(root,'assets/items-v113/v113-catalog.json'),'utf8'));
const audit=JSON.parse(fs.readFileSync(path.join(root,'tests/v113-visual-audit.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const high=core.items.filter(x=>x.craftTier>=3);

test('V11.3.2: 35 high-tier icons use detailed fantasy painted art, not the old vector generator',()=>{
  assert.equal(high.length,35);
  const keys=new Set();
  for(const item of high){
    const x=catalog[item.id];
    assert.ok(x,`Missing designed icon for ${item.name}`);
    assert.equal(x.id,item.id);
    assert.equal(x.name,item.name);
    assert.ok(['painted-atlas-v11.3.2','painted-original-composite-v11.3.2'].includes(x.art_source));
    assert.equal(x.approved_status,'awaiting-art-approval');
    assert.equal(x.sha256,sha(fs.readFileSync(path.join(root,'assets',x.file))));
    keys.add(x.sha256);
  }
  assert.equal(keys.size,35);
});

test('V11.3.2: high-tier icons are not perceptually identical to their lower tier counterparts',()=>{
  const ids={};for(const f of Object.keys(audit.phash))ids[path.basename(f)]=audit.phash[f];
  const pairs=[
    ['v113_w3-03.webp','v112_w2-06.webp'],
    ['v113_w3-08.webp','v112_w2-12.webp'],
    ['v113_a3-01.webp','v112_a2-01.webp'],
    ['v113_w5-01.webp','v113_w3-01.webp'],
    ['v113_w5-02.webp','v112_w2-11.webp'],
  ];
  for(const [a,b] of pairs){
    assert.ok(ids[a]&&ids[b],`Missing image comparison ${a}/${b}`);
    const dist=[...ids[a]].filter((x,i)=>x!==ids[b][i]).length;
    assert.ok(dist>=10,`Near-duplicate silhouettes ${a}/${b}: pHash distance=${dist}`);
  }
  assert.ok(audit.minimum_phash_distance_against_all>=10);
});

test('V11.3.2: generation code is reproducible and avoids locked Tier 1/2 artwork',()=>{
  const gen=fs.readFileSync(path.join(root,'tools/build_v1132_icons.py'),'utf8');
  assert.match(gen,/ASSIGN/);
  assert.match(gen,/art-source\/v1132_fantasy_atlas.png/);
  assert.doesNotMatch(gen,/items-v11\/v11_|items-v112\/v112_/);
  assert.equal(core.items.length,95);
  assert.equal(core.itemRecipes.length,65);
});
