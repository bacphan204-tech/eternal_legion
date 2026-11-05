const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');const ctx=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root,'art-manifest-v97.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(root,'core-v9.js'),'utf8'),ctx);
const heroes=ctx.window.EL_ART.heroes, roster=ctx.window.ELE_CORE.units;
test('four V9.6 heroes mapped to their own images and names',()=>{
 const names={'sun-lancer':'Kỵ Sĩ Lôi Đình','bombardier':'Pháo Thủ Cơ Giới','moon-duelist':'Ảnh Vũ Song Đao','bonecaller':'Tư Tế Huyết Ấn'};
 for(const [id,name] of Object.entries(names)) {assert.equal(roster.find(u=>u.id===id)?.name,name);assert.equal(heroes[id].status,'approved');assert.ok(fs.existsSync(path.join(root,'assets',heroes[id].file)));}
});
test('all thirty delivered hero assets use nonduplicate content hashes',()=>{const all=Object.values(heroes).map(a=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',a.file))).digest('hex'));assert.equal(all.length,30);assert.equal(new Set(all).size,30)});
test('all thirty slots now have character images',()=>{assert.equal(roster.length,30);assert.equal(roster.filter(u=>heroes[u.id]).length,30);assert.equal(roster.filter(u=>!heroes[u.id]).length,0)});
test('game shop and codex reference the shared manifest',()=>{for(const f of ['app.js','codex-v9.js','art-gallery-v97.js'])assert.match(fs.readFileSync(path.join(root,f),'utf8'),/EL_ART/)});
