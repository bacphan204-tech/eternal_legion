const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');const ctx=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root,'art-manifest-v97.js'),'utf8'),ctx);
const entries=ctx.window.EL_ART.heroes, ids=['crossbow-sentinel','frost-weaver','grove-warden','chrono-sage'];
test('four new distinct high-resolution cel-shaded assets replace the old vector sprites',()=>{
 const hashes=[];
 for(const id of ids){const entry=entries[id];assert.equal(entry.status,'approved');assert.equal(entry.source,'full-body-detailed-celshaded');
 const img=fs.readFileSync(path.join(root,'assets',entry.file));assert.equal(img.subarray(1,4).toString(),'PNG');assert.equal(img.readUInt32BE(16),720);assert.equal(img.readUInt32BE(20),960);assert.ok(img.length>300000);hashes.push(crypto.createHash('sha256').update(img).digest('hex'));}
 assert.equal(new Set(hashes).size,4);assert.equal(fs.existsSync(path.join(root,'art')),false);
});
test('16 approved assets cannot be changed by the V9.7 remaster',()=>{const locks=JSON.parse(fs.readFileSync(path.join(root,'tests','locked-16.json')));assert.equal(Object.keys(locks).length,16);for(const [id,entry] of Object.entries(locks)){assert.equal(entries[id].file,entry.file);assert.equal(entries[id].status,'approved');assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',entry.file))).digest('hex'),entry.sha256);}});
test('shop, codex, arena and gallery load art from one manifest',()=>{for(const f of ['app.js','codex-v9.js','art-gallery-v97.js'])assert.ok(fs.readFileSync(path.join(root,f),'utf8').includes('EL_ART'),f)});
