const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
test('12.5: no Chaos fifth mode in selector or profile restoration',()=>{
 const html=read('index.html');const app=read('app.js');
 assert.equal((html.match(/<option value="(?:endless|pve|boss|pvp)"/g)||[]).length,4);
 assert.doesNotMatch(html,/<option value="chaos"/);
 assert.doesNotMatch(app,/\['endless','pve','pvp','boss','chaos'\]/);
});
test('12.5: compact contact button captions and unchanged real dial/email target',()=>{
 const html=read('index.html');const css=read('style.css');
 assert.match(html,/>CALL<\/a>/);
 assert.match(html,/>EMAIL<\/a>/);
 assert.doesNotMatch(html,/>GỌI 0343049766<\/a>/);
 assert.match(html,/tel:0343049766/);
 assert.match(html,/mailto:bacphan204@gmail\.com/);
 assert.match(css,/\.intro-contact\{top:14px;left:16px;width:max-content;max-width:min\(273px/);
});
test('12.7: compact 5-second producer signature preserves actual cursive form',()=>{
 const html=read('index.html'),css=read('style.css');
 assert.match(html,/viewBox="27 31 181 115"/);
 assert.match(html,/class="signature-draw-ink"/);
 assert.match(html,/mask="url\(#signature-from-reference\)"/);
 assert.doesNotMatch(html,/class="signature-under"/);
 assert.match(css,/\.signature-card\{right:2%;bottom:2\.5%;width:148px;height:76px/);
 assert.match(css,/animation:hoang-handwriting-reveal 5s/);
});
