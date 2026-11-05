const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');

test('12.7: actual supplied Hoang signature is bundled, ink-masked and revealed for five seconds',()=>{
 const html=read('index.html'),css=read('style.css');
 const original=fs.readFileSync(path.join(root,'assets/hoang_signature_reference.png'));
 assert.ok(original.length>8000);
 assert.equal(original.subarray(1,4).toString(),'PNG');
 assert.match(html,/href="assets\/hoang_signature_reference\.png"/);
 assert.match(html,/id="signature-extract-ink"/);
 assert.match(html,/id="signature-from-reference"/);
 assert.match(html,/class="signature-draw-ink"/);
 assert.match(css,/animation:hoang-handwriting-reveal 5s/);
 assert.match(css,/@keyframes hoang-handwriting-reveal\{0%/);
 assert.match(css,/60%,99%\{clip-path:inset\(0 0 0 0\)\}/);
 assert.doesNotMatch(html,/class="signature-under"/);
});

test('12.7: actual contact details appear when focused or hovered',()=>{
 const html=read('index.html'),css=read('style.css');
 assert.match(html,/href="tel:0343049766"[^>]*data-contact-tip="Gọi: 0343049766"/);
 assert.match(html,/href="mailto:bacphan204@gmail\.com[^>]*data-contact-tip="bacphan204@gmail\.com"/);
 assert.match(html,/href="https:\/\/zalo\.me\/0343049766"/);
 assert.match(css,/\.contact-actions a\[data-contact-tip\]:hover::after/);
 assert.match(css,/\.contact-actions a\[data-contact-tip\]:focus-visible::after/);
});

test('12.8: HIGH 40, ULTRA 60, SUPER 100 FPS cycle with appropriate render scales',()=>{
 const js=read('app.js'),html=read('index.html');
 for(const label of ['HIGH 40','ULTRA 60','SUPER 100'])assert.ok(js.includes(label));
 for(const fps of ['fps:40','fps:60','fps:100'])assert.ok(js.includes(fps));
 assert.match(js,/performanceTier=\(performanceTier\+1\)%PERFORMANCE_MODES\.length/);
 assert.match(js,/canvas\.width=Math\.round\(W\*factor\)/);
 assert.match(html,/SUPER 100 FPS/);
});

test('12.7: outcome screens use Vietnamese-compatible font without stretched letter spacing',()=>{
 const css=read('style.css'),js=read('app.js');
 assert.match(css,/\.result-panel strong\{[^}]*font-family:system-ui,"Segoe UI",Arial,sans-serif;[^}]*letter-spacing:0/);
 assert.match(css,/\.result-panel\.defeat strong\{/);
 assert.ok(js.includes('CHIẾN THẮNG'));
 assert.ok(js.includes('THẤT BẠI'));
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});
