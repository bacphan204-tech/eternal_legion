const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({window:{}});
for(const file of ['core-v9.js','art-manifest-v97.js','shop-policy-v113.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const core=ctx.window.ELE_CORE,art=ctx.window.EL_ART,shop=ctx.window.EL_SHOP_POLICY;
const sha=(buf)=>crypto.createHash('sha256').update(buf).digest('hex');
const byId=new Map(core.items.map(x=>[x.id,x]));
const high=core.items.filter(x=>x.craftTier>=3);
const locked=JSON.parse(fs.readFileSync(path.join(root,'tests/v113-locked-previous-art.json'),'utf8'));

test('V11.3 preserves exactly 30 heroes, 5 summons, 95 items, and 65 recipes',()=>{
  assert.equal(core.units.length,30);
  assert.equal(Object.keys(art.heroes).length,30);
  assert.equal(core.items.length,95);
  assert.equal(core.itemRecipes.length,65);
  assert.equal(core.board.cols*core.board.rows,256);
  assert.equal(core.deployLimit,8);
});

test('all 95 canonical item IDs have valid distinct image files',()=>{
  assert.equal(Object.keys(art.items).length,95);
  const hashes=new Set();
  for(const item of core.items){
    const rel=art.items[item.id];
    assert.ok(rel,`Art missing for ${item.name}`);
    const file=path.join(root,'assets',rel);
    assert.ok(fs.existsSync(file),`Missing asset ${rel}`);
    const bytes=fs.readFileSync(file);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length>2200,`Suspiciously small icon ${rel}`);
    hashes.add(sha(bytes));
  }
  assert.equal(hashes.size,95, 'Duplicate asset bytes detected');
});

test('20 tier-3 + 10 tier-4 + 5 tier-5 items have their own new V11.3 icons',()=>{
  assert.equal(high.length,35);
  for(const [tier,count] of [[3,20],[4,10],[5,5]]){
    const subset=high.filter(i=>i.craftTier===tier);
    assert.equal(subset.length,count);
    for(const item of subset){
      assert.match(art.items[item.id],/^items-v113\/v113_[awc][345]-\d\d\.webp$/);
    }
  }
});

test('60 approved earlier item icons, 30 heroes and 5 summons are byte-for-byte locked',()=>{
  assert.equal(Object.keys(locked).length,95);
  for(const [rel,hash] of Object.entries(locked)){
    const file=path.join(root,'assets',rel);
    assert.equal(sha(fs.readFileSync(file)),hash,`V11.2 locked art altered: ${rel}`);
  }
});

test('65 item recipes remain coherent; crafting requires previous tier of same slot',()=>{
  const pairs=new Set();
  for(const recipe of core.itemRecipes){
    const out=byId.get(recipe.outputId),[a,b]=recipe.inputs.map(id=>byId.get(id));
    assert.ok(a&&b&&out);
    assert.equal(a.slot,b.slot);
    assert.equal(a.slot,out.slot);
    assert.equal(a.craftTier,b.craftTier);
    assert.equal(a.craftTier+1,out.craftTier);
    const key=`${recipe.inputs.slice().sort().join('+')}`;
    assert.ok(!pairs.has(key));pairs.add(key);
  }
  assert.equal(pairs.size,65);
});

test('item shop only sells tiers 1 or 2, with 10% tier-2 chance per offer',()=>{
  const base=core.items.filter(x=>x.craftTier===1);
  const rare=core.items.filter(x=>x.craftTier===2);
  assert.equal(shop.tier2Chance,.10);
  assert.deepEqual(Array.from(shop.shopTiers),[1,2]);
  assert.deepEqual(Array.from(shop.forgeOnlyTiers),[3,4,5]);
  assert.equal(shop.drawItem(base,rare,()=>0.09).craftTier,2);
  assert.equal(shop.drawItem(base,rare,()=>0.10).craftTier,1);
  // Explicit 0-1 interval checks avoid relying on time-dependent randomness.
  for(let j=0;j<20000;j++){
    let seed=(j+.5)/20000, call=0;
    const item=shop.drawItem(base,rare,()=>call++===0?seed:0.5);
    assert.ok(item.craftTier<=2);
  }
  let state=0x846c8ba4;
  const rng=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2**32};
  let count=0;const n=50000;
  for(let j=0;j<n;j++)if(shop.drawItem(base,rare,rng).craftTier===2)count++;
  assert.ok(Math.abs(count/n-.10)<.012,`Actual tier-2 rate ${count/n}`);
});

test('live item offer generation uses explicit shop policy, excludes all forge-only tiers',()=>{
  const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
  const ui=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const codex=fs.readFileSync(path.join(root,'codex-v9.js'),'utf8');
  assert.match(app,/EL_SHOP_POLICY\.drawItem\(poolI,rarePool\)/);
  assert.match(app,/i\.craftTier===1/);
  assert.match(app,/i\.craftTier===2/);
  assert.ok((app.match(/imageOfItem\(/g)||[]).length>6);
  assert.match(ui,/id="codexBtn"/);
  assert.match(codex,/ICON V11\.3\.2 · CẤP/);
  assert.match(app,/forge-material/);
});

test('all 95 Vietnamese item names remain unique, with exact five-tier counts',()=>{
  const names=new Set(core.items.map(x=>x.name));
  assert.equal(names.size,95);
  for(const [tier,count] of [[1,30],[2,30],[3,20],[4,10],[5,5]])
    assert.equal(core.items.filter(x=>x.craftTier===tier).length,count);
});

test('visual-audit manifest guards all 95 icon bytes and screens near duplicate shapes',()=>{
  const report=JSON.parse(fs.readFileSync(path.join(root,'tests/v113-visual-audit.json'),'utf8'));
  assert.equal(report.count,95);
  assert.equal(report.new,35);
  assert.ok(report.minimum_phash_distance_against_all>=6);
  assert.equal(Object.keys(report.sha256).length,95);
  for(const [rel,hash] of Object.entries(report.sha256))
    assert.equal(sha(fs.readFileSync(path.join(root,rel))),hash);
});
