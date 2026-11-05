const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function engine(){const sandbox={Math};vm.runInNewContext(read('endless-v13.js'),sandbox);return sandbox.EL_ENDLESS;}

test('V13.5 Endless: AI strength exactly 25% above V13.4 at early and late waves',()=>{
 const E=engine();
 for(const wave of [1,2,5,10,20,50,78,100,1000]){
  assert.ok(Math.abs(E.difficulty(wave)-E.baseDifficulty(wave)*1.25)<1e-10);
 }
});

test('V13 Endless: ải vô hạn về thiết kế, AI tăng đều, nhưng thua không sinh đội mới',()=>{
 const E=engine(),db={};db.window=db;vm.runInNewContext(read('core-v9.js'),db);const ids=db.ELE_CORE.units.map(u=>u.id),items=db.ELE_CORE.items;
 for(const n of [1,2,5,10,50,100,1000]){
  const a=E.wavePlan(n,438192,ids,items),b=E.wavePlan(n,438192,ids,items);
  assert.equal(JSON.stringify(a),JSON.stringify(b),`ải ${n} phải lặp lại cùng đối thủ`);
  assert.equal(a.wave,n);assert.ok(a.enemies.length>=2&&a.enemies.length<=8);
  assert.ok(a.enemies.every(e=>e.c>=8&&e.c<16&&e.r>=0&&e.r<16));
 }
 for(let n=2;n<=30;n++){assert.ok(E.difficulty(n)>E.difficulty(n-1));assert.ok(E.rewardGold(n,true)>E.rewardGold(n-1,true))}
 assert.ok(E.difficulty(1)<1,'ải đầu phải nhẹ hơn đội hình đồng cấp');
 assert.ok(E.enemyCount(10)>E.enemyCount(1));
 for(const [wave,count] of [[1,2],[3,2],[4,3],[8,4],[13,5],[21,6],[35,7],[55,8],[1000,8]])assert.equal(E.enemyCount(wave),count);
});

test('V13 Endless: thua nhận vàng, giữ đúng ải, đủ 10 trận thua thì khóa',()=>{
 const E=engine();let p=E.createProgress(123);
 const opened=E.resolveWave(p,1,true);p=opened.progress;assert.equal(opened.advanced,true);assert.equal(opened.nextWave,2);assert.equal(p.cleared,1);
 for(let i=1;i<=10;i++){
  const r=E.resolveWave(p,2,false);p=r.progress;
  assert.equal(r.advanced,false);assert.equal(r.nextWave,2);assert.equal(r.gold,E.rewardGold(2,false));
  assert.equal(p.losses,i);assert.equal(r.ended,i===10);
 }
 assert.equal(p.highestReached,2);assert.equal(p.cleared,1);
 const extra=E.resolveWave(p,2,true);assert.equal(extra.gold,0,'không nhận thêm thưởng khi đã kết thúc');
});

test('V13 Endless: 5–10 đợt tăng vàng, chỉ thắng rơi cầu, thưởng thua nhỏ hơn thắng',()=>{
 const E=engine(),luck={};vm.runInNewContext(read('lucky-orbs.js'),luck);let p=E.createProgress(456),gold=100;
 for(let wave=1;wave<=10;wave++){
  const win=E.resolveWave(p,wave,true);p=win.progress;gold+=win.gold;
  assert.ok(win.gold>E.rewardGold(wave,false));
  assert.equal(win.nextWave,wave+1);
 }
 assert.ok(gold>1000 && gold<1100,`sau 10 đợt có ${gold} vàng để mua lính/trang bị`);
 assert.equal(p.cleared,10);assert.equal(p.losses,0);
 const wonDrops=Array.from({length:10000},(_,i)=>luck.EL_LUCK.rollVictoryDrop(()=>((i*511+77)%10000)/10000)).filter(Boolean);
 assert.ok(wonDrops.length>0);
 // Loss rewards never call rollVictoryDrop; this module only returns a gold award.
 assert.ok(!Object.hasOwn(E.resolveWave(p,11,false),'loot'));
});

test('V13 Endless: cường hóa mở từ ải 8; giá tăng, hai nhánh độc lập',()=>{
 const E=engine();assert.equal(E.trainingAvailable(7),false);assert.equal(E.trainingAvailable(8),true);
 assert.ok(E.trainingCost(1)>E.trainingCost(0));
 assert.equal(E.buyTraining({wave:7,gold:9999,overflow:{army:0,gear:0}},'army').ok,false);
 const upgraded=E.buyTraining({wave:8,gold:300,overflow:{army:0,gear:0}},'army');
 assert.equal(upgraded.ok,true);assert.equal(upgraded.level,1);assert.equal(upgraded.gold,215);
});

function boot(existingStorage){
 const elements=new Map();const storage=existingStorage||new Map();
 const canvasContext=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(){const e={style:{},dataset:{},width:1280,height:720,disabled:false,selectedOptions:[{text:'Endless'}]};e.getContext=()=>canvasContext;e.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720,right:1280,bottom:720});e.classList={add(){},remove(){},contains(){return true},toggle(){}};e.setAttribute=()=>{};e.querySelectorAll=()=>[];e.addEventListener=()=>{};e.appendChild=()=>{};Object.defineProperty(e,'firstElementChild',{get:()=>element()});return e;}
 const document={hidden:false,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector:()=>element(),querySelectorAll:()=>[],createElement:element,addEventListener(){}};
 class ImageStub{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.width=1024;this.height=1024}set src(v){this._src=v;this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024;if(this.onload)this.onload()}get src(){return this._src}}
 const random=Object.create(Math);random.random=()=>.01;
 const sandbox={document,Image:ImageStub,Math:random,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},performance:{now:()=>1000},requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,Date,Array,Object,Set,Map,JSON,Number,String,Boolean,addEventListener(){}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;vm.createContext(sandbox);
 const scripts=[...read('index.html').matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(x=>x[1]);
 for(const file of scripts){let code=read(file);if(file==='app.js')code=code.replace(/\n\}\)\(\);\s*$/,String.raw`\nwindow.__v13test={game:()=>game,finish,startBattle,refreshWaveFoes,foes:()=>PREVIEW_FOES.map(u=>({type:u.type,c:u.c,r:u.r,stars:u.stars,hp:u.hp})),shopOffers:()=>shopOffer,buyOffer,placeUnit,saveProfile,setName:v=>playerName=v};\n})();`.replaceAll('\\n','\n'));vm.runInContext(code,sandbox,{filename:file,timeout:5000})}
 assert.ok(sandbox.__v13test);return {...sandbox.__v13test,elements,storage};
}

test('V13 tích hợp: thua ải 1 vẫn ải 1 và đội AI y nguyên; thắng mới sang ải 2',()=>{
 const api=boot(),g=api.game(),signature=JSON.stringify(api.foes());g.shopRerolls=4;const oldGold=g.gold;
 api.finish('red');assert.equal(g.round,1);assert.equal(g.endless.losses,1);assert.ok(g.gold>oldGold);assert.equal(g.bag.length,0);
 api.startBattle();assert.equal(g.round,1);assert.equal(g.shopRerolls,4);assert.equal(JSON.stringify(api.foes()),signature);
 api.finish('blue');assert.equal(g.bag.length,1,'RNG ép 0.01 nên nhận đúng một cầu');const winnings=g.gold;
 api.finish('blue');assert.equal(g.gold,winnings,'không cộng vàng lần hai');
 api.startBattle();assert.equal(g.round,2);assert.equal(g.shopRerolls,0);assert.notEqual(JSON.stringify(api.foes()),signature);
});

test('Endless progresses through natural results, with no debug buttons or test labels',()=>{
 const html=read('index.html');
 for(const id of ['nextWaveBtn','autoWinBtn','healDemoBtn'])assert.doesNotMatch(html,new RegExp('id="'+id+'"'));
 const api=boot(),g=api.game();api.finish('blue');api.startBattle();assert.equal(g.round,2);assert.ok(g.gold>30);
 api.finish('blue');assert.equal(g.phase,'result');assert.equal(g.endless.cleared,2);
 api.startBattle();assert.equal(g.round,3);
 for(let i=1;i<=10;i++){api.finish('red');if(i<10)api.startBattle();}
 assert.equal(g.phase,'ended');assert.equal(g.round,3);assert.equal(g.endless.losses,10);
 assert.equal(api.elements.get('battleBtn').disabled,true);
 const ranks=JSON.parse(api.storage.get('eternal_legion_endless_local_v13'));assert.equal(ranks[0].wave,3);assert.equal(ranks[0].testUsed,false);
});

test('V13 tích hợp: tải lại trang sau khi thắng không thể ăn lại vàng và cầu của ải cũ',()=>{
 const api=boot(),g=api.game();api.setName('Tester');api.finish('blue');
 const wallet=g.gold,orbs=g.bag.length;assert.equal(g.endless.pendingNext,2);
 const again=boot(api.storage),restored=again.game();assert.equal(restored.round,2);
 assert.equal(restored.gold,wallet);assert.equal(restored.bag.length,orbs);
 assert.equal(restored.endless.pendingNext,0);assert.equal(restored.endless.cleared,1);
});

test('V13.2 tích hợp: chỉ khởi đầu hai tướng, ô thứ ba mua 80 vàng rồi mới ra sân được',()=>{
 const api=boot(),g=api.game();
 assert.equal(g.units.length,2);
 assert.equal(g.units.filter(u=>u.c!==null).length,2);
 assert.equal(g.deploySlots,2);
 assert.equal(api.foes().length,2);
 const extra=api.shopOffers().find(x=>x.kind==='unit');api.buyOffer(extra.key);
 const bench=g.units.at(-1);assert.equal(bench.c,null);
 assert.equal(api.placeUnit(bench.uid,2,2),false);
 assert.equal(bench.c,null);
 g.gold=80;const spentBefore=g.goldSpent;api.elements.get('slotUpgradeBtn').onclick();
 assert.equal(g.deploySlots,3);assert.equal(g.gold,0);
 assert.equal(g.goldSpent,spentBefore+80);
 assert.equal(api.placeUnit(bench.uid,2,2),true);
 assert.equal(g.units.filter(u=>u.c!==null).length,3);
});

test('V13.2 tích hợp: tiêu vàng tự lên Shop 1–5, không tốn phí nâng, tự làm mới 15 món',()=>{
 const api=boot(),g=api.game();g.gold=300000;
 for(const [level,spentBefore] of [[2,999],[3,9999],[4,49999],[5,99999]]){
  g.goldSpent=spentBefore;g.shopLevel=level-1;
  const before=g.gold;const hero=api.shopOffers().find(x=>x.kind==='unit');
  api.buyOffer(hero.key);
  assert.equal(g.shopLevel,level);
  assert.equal(g.goldSpent,spentBefore+hero.price);
  assert.equal(g.gold,before-hero.price,'chỉ trừ tiền mua, không trừ thêm tiền nâng Shop');
  assert.equal(api.shopOffers().length,15);
 }
 const hero=api.shopOffers().find(x=>x.kind==='unit');
 assert.ok(hero.stars>=3);
 const before=g.gold;api.buyOffer(hero.key);
 assert.equal(g.units.at(-1).stars,hero.stars);
 assert.equal(g.gold,before-hero.price);
 assert.equal(g.shopLevel,5);
});

test('V13.2 tích hợp: tổng vàng đã tiêu, cấp Shop và ô mở vẫn giữ khi tải lại',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');g.gold=20000;g.goldSpent=999;
 const hero=api.shopOffers().find(x=>x.kind==='unit');api.buyOffer(hero.key);
 api.elements.get('slotUpgradeBtn').onclick();
 assert.equal(g.shopLevel,2);assert.equal(g.deploySlots,3);
 const spent=g.goldSpent;
 api.saveProfile();
 const reload=boot(api.storage);assert.equal(reload.game().shopLevel,2);
 assert.equal(reload.game().deploySlots,3);
 assert.equal(reload.game().goldSpent,spent);
 g.phase='battle';const gold=g.gold;api.elements.get('slotUpgradeBtn').onclick();
 assert.equal(g.gold,gold);assert.equal(g.shopLevel,2);assert.equal(g.deploySlots,3);
 assert.equal(g.goldSpent,spent);
});

test('V13.2 tích hợp: reroll cũng được cộng vàng tiêu, Shop tự lên ngay khi chạm mốc',()=>{
 const api=boot(),g=api.game();g.gold=100;g.goldSpent=9999;g.shopLevel=2;
 const before=g.gold;
 api.elements.get('rerollBtn').onclick();
 assert.equal(g.gold,before-2);assert.equal(g.goldSpent,10001);assert.equal(g.shopLevel,3);
 assert.equal(api.shopOffers().length,15);
 assert.equal(api.elements.get('shopUpgradeProgress').textContent,'10.001 / 50.000 ✦');
});

test('V13.1 tích hợp: tiếp nhận V13 cũ đã có 5 lính trên sân mà không thu hồi hay xóa tướng',()=>{
 const api=boot(),g=api.game();api.setName('Hoang');
 for(let i=0;i<3;i++)g.units.push({...g.units[0],uid:100+i,c:1+i,r:1+i,items:{weapon:null,armor:null,charm:null}});
 api.saveProfile();
 const save=JSON.parse(api.storage.get('eternal_legion_profile_v124'));
 delete save.game.shopLevel;delete save.game.deploySlots;delete save.game.goldSpent;save.version=13;
 api.storage.set('eternal_legion_profile_v124',JSON.stringify(save));
 const again=boot(api.storage),old=again.game();
 assert.equal(old.deploySlots,5);assert.equal(old.shopLevel,1);
 assert.equal(old.units.length,5);assert.equal(old.units.filter(u=>u.c!==null).length,5);
});
