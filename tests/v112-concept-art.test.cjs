const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({window:{}});
for(const file of ['core-v9.js','art-manifest-v97.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const core=ctx.window.ELE_CORE;
const art=ctx.window.EL_ART;
const specs=JSON.parse(fs.readFileSync(path.join(root,'tests/v112-source-lock.json'),'utf8'));
const approved=JSON.parse(fs.readFileSync(path.join(root,'tests/v112-approved-art-lock.json'),'utf8'));
const digest=(b)=>crypto.createHash('sha256').update(b).digest('hex');

test('exactly 30 tier-2 icons map correctly by canonical item ID and slot',()=>{
  const tier2=core.items.filter(x=>x.craftTier===2);
  assert.equal(tier2.length,30);
  assert.equal(art.version,'11.3.2-fantasy-art');
  assert.equal(Object.keys(art.items).length,95);
  assert.equal(specs.length,30);
  const byId=new Map(specs.map(x=>[x.id,x]));
  assert.equal(byId.size,30);
  for(const item of tier2){
    const mapped=art.items[item.id];
    const spec=byId.get(item.id);
    assert.ok(spec,'missing spec for '+item.id);
    assert.equal(mapped,spec.file);
    assert.equal(item.slot, item.id.startsWith('w2')?'weapon':item.id.startsWith('a2')?'armor':'charm');
  }
});

test('every tier-2 icon has locked nonduplicate artwork bytes (not a generic vector placeholder)',()=>{
  const all=new Set();
  for(const s of specs){
    const filepath=path.join(root,'assets',s.file);
    assert.ok(fs.existsSync(filepath),s.id);
    const bytes=fs.readFileSync(filepath);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length>10000 && bytes.length<150000,`${s.id} unexpectedly small/huge`);
    assert.equal(digest(bytes),s.sha256, `${s.id} changed after locking`);
    all.add(s.sha256);
  }
  assert.equal(all.size,30);
});

test('all original 30 base items, 30 approved heroes and 5 summons stay byte-for-byte unchanged',()=>{
  assert.equal(Object.keys(approved).length,65);
  for(const [f,h] of Object.entries(approved)){
    assert.equal(digest(fs.readFileSync(path.join(root,f))),h,`approved art changed: ${f}`);
  }
});

test('30 source panels are assigned in exact 10/10/10 concept-sheet order',()=>{
  for(const group of ['s1','s2','s3']) {
    const matches=specs.filter(x=>x.sheet===group);
    assert.equal(matches.length,10,group);
    assert.deepEqual(matches.map(x=>x.panel),[1,2,3,4,5,6,7,8,9,10]);
  }
});

test('no change to core item count, recipes, summoning engine, or renderer',()=>{
  assert.equal(core.units.length,30);
  assert.equal(core.items.length,95);
  assert.equal(core.itemRecipes.length,65);
  const original=path.resolve(root,'../Eternal_Legion_V11_1_Project');
  for(const name of ['core-v9.js','summon-engine-v10.js','summon-gallery-v10.js','v9-rules.js']){
    if(fs.existsSync(path.join(original,name)))assert.equal(digest(fs.readFileSync(path.join(root,name))),digest(fs.readFileSync(path.join(original,name))),name);
  }
});

test('95-item codex remains available; redundant shop quick link is removed',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const codex=fs.readFileSync(path.join(root,'codex-v9.js'),'utf8');
 assert.match(html,/id="codexBtn"/);
 assert.doesNotMatch(html,/id="itemCatalogBtn"/);
 assert.match(codex,/function openBaseItems\(\)\{opened=true;tab='items';tier='all'/);
 assert.match(codex,/ICON V11\.3\.2 · CẤP/);
 for(const it of core.items.filter(x=>x.craftTier>=3))assert.ok(art.items[it.id]);
});
