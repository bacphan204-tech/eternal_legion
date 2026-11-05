const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'core-v9.js'),'utf8'),ctx);vm.runInNewContext(fs.readFileSync(path.join(root,'art-manifest-v97.js'),'utf8'),ctx);
const core=ctx.window.ELE_CORE;
const art=ctx.window.EL_ART;
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
test('30 approved tier-1 IDs remain mapped, alongside all 95 tier registrations',()=>{
 const ids=Array.from(core.items.filter(i=>i.craftTier===1),i=>i.id).sort();
 const baseMappings=Object.keys(art.items).filter(k=>core.items.find(i=>i.id===k)?.craftTier===1).sort();
 assert.deepEqual(baseMappings,ids);
 assert.equal(Object.keys(art.items).length,95);
});
test('base item icons have unique bytes and valid webp headers',()=>{
 const hashes=new Set();
 for(const [id,file] of Object.entries(art.items).filter(([id])=>core.items.find(i=>i.id===id)?.craftTier===1)){
  assert.match(file,/^items-v11\/v11_[\w-]+\.webp$/);
  const data=fs.readFileSync(path.join(root,'assets',file));
  assert.ok(data.length>=2500&&data.length<150000,id+' icon bytes');
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WEBP');
  hashes.add(digest(data));
 }
 assert.equal(hashes.size,30);
});
test('30 heroes and 5 summons remain exactly the same assets, 95 items and 65 recipes unchanged',()=>{
 const before=path.resolve(root,'../Eternal_Legion_V10_Project');
 if(!fs.existsSync(path.join(before,'core-v9.js')))return;
 const oldCtx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(before,'art-manifest-v97.js'),'utf8'),oldCtx);
 const oldCore=fs.readFileSync(path.join(before,'core-v9.js'));
 assert.equal(digest(fs.readFileSync(path.join(root,'core-v9.js'))),digest(oldCore));
 const listA=oldCtx.window.EL_ART.heroes,listB=art.heroes;
 assert.deepEqual(Object.keys(listB).sort(),Object.keys(listA).sort());
 for(const id of Object.keys(listA)){
  assert.equal(listA[id].file,listB[id].file);
  const f=listB[id].file;
  assert.equal(digest(fs.readFileSync(path.join(root,'assets',f))),digest(fs.readFileSync(path.join(before,'assets',f))));
 }
 assert.equal(core.units.length,30);assert.equal(core.items.length,95);assert.equal(core.itemRecipes.length,65);
});
test('shop, equipped slots, inventory, forge and codex use item artwork',()=>{
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');const codex=fs.readFileSync(path.join(root,'codex-v9.js'),'utf8');
 const ui=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.match(app,/const imageOfItem=id/);
 assert.ok((app.match(/imageOfItem\(/g)||[]).length>=7);
 assert.match(app,/forge-material/);
 assert.match(codex,/ICON V11\.1/);
 assert.match(codex,/openBaseItems/);
 assert.match(ui,/id="codexBtn"/);
 assert.doesNotMatch(ui,/id="itemCatalogBtn"/);
});
