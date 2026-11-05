const{test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{}});
for(const filename of ['core-v9.js','art-manifest-v97.js'])vm.runInContext(fs.readFileSync(path.join(root,filename),'utf8'),ctx);
const db=ctx.window.ELE_CORE,arts=ctx.window.EL_ART.heroes;
const locked=JSON.parse(fs.readFileSync(path.join(root,'tests/locked-25.json'),'utf8'));
const names={'mechanist':'Kỹ Sư Cơ Quan','stone-golem':'Thạch Tượng Vệ Thần','swarm-binder':'Chủ Bầy Linh Trùng','spirit-falconer':'Ưng Sư Linh Vũ','tide-sorceress':'Hải Triều Pháp Sư'};
const ids=Object.keys(names);
test('all 25 approved artwork files remain exactly byte-locked',()=>{
 assert.equal(Object.keys(locked).length,25);
 for(const[id,x]of Object.entries(locked)){
  assert.equal(arts[id].file,x.file);
  assert.equal(arts[id].status,'approved');
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',x.file))).digest('hex'),x.sha256,id);
 }
});
test('all five final heroes registered in core and art with transparent sprites',()=>{
 assert.equal(Object.keys(arts).length,30);assert.equal(db.units.length,30);
 for(const id of ids){const unit=db.units.find(x=>x.id===id),a=arts[id];assert.equal(unit.name,names[id]);assert.equal(a.status,'approved');assert.equal(a.batch,'v9.10');const b=fs.readFileSync(path.join(root,'assets',a.file));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),720);assert.equal(b.readUInt32BE(20),960);assert.equal(b[25],6);assert.ok(b.length>120000,id)}
});
test('all 30 mapped artworks bytewise distinct, and all gallery cards have artwork',()=>{
 const hashes=Object.values(arts).map(a=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',a.file))).digest('hex'));
 assert.equal(new Set(hashes).size,30);assert.equal(db.units.filter(u=>arts[u.id]).length,30);
});
test('final five appear in opening shop and all surfaces share one manifest',()=>{
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');const first=app.match(/const debut=\[([^\]]+)\]/)?.[1];assert.ok(first);
 for(const id of ids)assert.ok(first.includes("'"+id+"'"),id);
 for(const file of ['app.js','codex-v9.js','art-gallery-v97.js'])assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes('EL_ART'));
});
test('combat capacity, item count, fusion and no screen shake unchanged',()=>{
 assert.equal(db.units.length,30);assert.equal(db.items.length,95);assert.equal(db.itemRecipes.length,65);assert.equal(db.deployLimit,8);assert.equal(db.maxStar,5);assert.deepEqual([db.board.cols,db.board.rows],[16,16]);
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');assert.match(app,/inBlueZone/);assert.match(app,/isDoubleUnitTap/);assert.doesNotMatch(app,/screenShake|cameraShake|shakeCamera/i);
});
