const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

function uiHarness(){
 const elements=new Map(),listeners={};
 function element(id){
  const classes=new Set(['hidden']);
  const el={id,textContent:'',dataset:{},value:'',onclick:null,
   classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name),toggle(name,on){if(on===undefined)on=!classes.has(name);on?classes.add(name):classes.delete(name);return on;}},
   attributes:{},setAttribute(name,value){this.attributes[name]=value;},
   querySelectorAll(){return []},focus(){this.focused=true},contains(node){return this===node;}};
  elements.set(id,el);return el;
 }
 for(const id of ['gameConfirmOverlay','gameConfirmTitle','gameConfirmMessage','gameConfirmYes','gameConfirmNo','modePickerBtn','modePickerPanel','modePickerValue','modeSel'])element(id);
 const modeButtons=['endless','pve','boss','pvp'].map(mode=>{const b=element('mode-'+mode);b.dataset.mode=mode;return b;});
 elements.get('modePickerPanel').querySelectorAll=()=>modeButtons;
 const document={getElementById:id=>elements.get(id),addEventListener:(name,fn)=>listeners[name]=fn,activeElement:{focus(){}}};
 const world={document,console};world.window=world;
 vm.runInNewContext(read('ui-v137.js'),world,{filename:'ui-v137.js'});
 return {UI:world.EL_UI_V137,elements,buttons:modeButtons,listeners};
}

test('V13.7: custom confirmation stays inside game and runs destructive action only on positive confirmation',()=>{
 const {UI,elements:e}=uiHarness();let calls=0;
 UI.confirmation({title:'RESTART?',message:'Reset this run?',danger:true,primaryLabel:'RESTART',onConfirm:()=>calls++});
 assert.equal(e.get('gameConfirmOverlay').classList.contains('hidden'),false);
 assert.equal(e.get('gameConfirmOverlay').classList.contains('is-danger'),true);
 assert.equal(e.get('gameConfirmTitle').textContent,'RESTART?');
 e.get('gameConfirmNo').onclick();assert.equal(calls,0);
 assert.equal(e.get('gameConfirmOverlay').classList.contains('hidden'),true);
 UI.confirmation({onConfirm:()=>calls++});e.get('gameConfirmYes').onclick();assert.equal(calls,1);
 assert.equal(e.get('gameConfirmOverlay').classList.contains('hidden'),true);
});

test('V13.8: guided picker shows four explained modes and enables PvP selection',()=>{
 const {UI,elements:e,buttons}=uiHarness();let mode='endless';
 const picker=UI.initModePicker({getMode:()=>mode,selectMode:next=>{mode=next;return true;}});
 picker.guideOnEntry();assert.equal(e.get('modePickerPanel').classList.contains('hidden'),false);
 assert.equal(e.get('modePickerPanel').classList.contains('attention'),true);
 buttons.find(b=>b.dataset.mode==='pve').onclick();
 assert.equal(mode,'pve');assert.equal(e.get('modePickerValue').textContent,'PVE · Thử thách 20 cúp');
 assert.equal(e.get('modeSel').value,'pve');
 e.get('modePickerBtn').onclick();buttons.find(b=>b.dataset.mode==='pvp').onclick();assert.equal(mode,'pvp');
 assert.match(UI.modeInstructions('boss'),/10 ải/);
 assert.match(UI.modeInstructions('endless'),/10 lần/);
 assert.match(UI.modeInstructions('pve'),/20 cúp/);
 assert.match(UI.modeInstructions('pvp'),/15% vàng/);
});

test('Economy V14.1: new games and every mode retry start with 100 gold; difficulty settings are unchanged',()=>{
 const app=read('app.js'),endless=read('endless-v13.js'),pve=read('pve-v133.js'),boss=read('boss-v136.js');
 assert.match(app,/let game=\{mode:'endless',gold:100,round:1/);
 assert.match(app,/return \{gold:100,round:1/);
 assert.match(app,/Object\.assign\(game,freshModeRun\(game\.mode/);
 assert.doesNotMatch(app,/\bconfirm\s*\(/);
 assert.match(app,/UI\.confirmation\(/);
 assert.match(app,/UI\.modeInstructions\(game\.mode\)/);
 assert.match(endless,/function difficulty\(wave\)\{return baseDifficulty\(wave\)\*1\.25;\}/);
 assert.match(pve,/function difficulty\(wave\)/);
 assert.match(boss,/const difficulty=n=>PVE\.difficulty\(n\)\*1\.10/);
});

test('Economy V14.1: victory pays +25% in first 10 waves and +20% thereafter; defeat pays half',()=>{
 const w={};w.window=w;
 for(const file of ['core-v9.js','endless-v13.js','pve-v133.js','boss-v136.js'])vm.runInNewContext(read(file),w);
 for(const wave of [1,2,5,10,20,50,78,100,1000]){
  const win=Math.round(Math.round(w.EL_ENDLESS.victoryGold(wave)*.7)*(wave<=10?1.25:1.20));
  assert.equal(w.EL_ENDLESS.rewardGold(wave,true),win);
  assert.equal(w.EL_ENDLESS.rewardGold(wave,false),Math.max(1,Math.round(win*.50)));
  assert.equal(w.EL_PVE.wavePlan(wave,1,w.ELE_CORE.units.map(u=>u.id),w.ELE_CORE.items).goldWin,win);
  assert.equal(w.EL_BOSS.resolveWave(w.EL_BOSS.createProgress(19),wave,true).gold,win);
 }
});

test('release UI includes all modes and omits debug buttons',()=>{
 const html=read('index.html'),build=read('build.mjs'),standalone=read('build-standalone.mjs');
 for(const id of ['modePickerBtn','modePickerPanel','modeHelpBtn','gameConfirmOverlay','gameConfirmNo','gameConfirmYes'])assert.ok(html.includes(`id="${id}"`),id);
 for(const id of ['nextWaveBtn','autoWinBtn','healDemoBtn','itemCatalogBtn'])assert.ok(!html.includes(`id="${id}"`),id);
 for(const file of ['ui-v137.css','ui-v137.js']){assert.ok(html.includes(file),file);assert.ok(build.includes(file),file);assert.ok(standalone.includes(file)||file.endsWith('.js'),file);}
 assert.match(html,/data-mode="pvp" class="mode-picker-option"/);
 assert.doesNotMatch(html,/data-mode="pvp" class="mode-picker-option" disabled/);
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});
