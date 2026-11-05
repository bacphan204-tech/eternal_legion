const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const directory=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(directory,'app.js'),'utf8');
const styles=fs.readFileSync(path.join(directory,'pvp-v138.css'),'utf8');
const shopWorld={};vm.createContext(shopWorld);vm.runInContext(fs.readFileSync(path.join(directory,'shop-progression-v131.js'),'utf8'),shopWorld);
const {unitPrice}=shopWorld.EL_SHOP_PROGRESS;
const trading=source.slice(source.indexOf('function resaleValue('),source.indexOf('function buyOffer('));
const formulas=source.slice(source.indexOf('function nextItemRecipes('),source.indexOf('function resaleValue('));

function world(){
 const notices=[],confirmations=[];
 const game={phase:'prepare',mode:'endless',gold:20,selected:1,units:[],bag:[]};
 const sandbox={game,TYPE:{knight:{name:'Kỵ Sĩ',price:9}},ITEM:{blade:{name:'Kiếm',price:5,tier:1},armor:{name:'Giáp',price:0,tier:4}},ITEM_MARKET_PRICE:{blade:5,armor:42},SHOP:{unitPrice},LUCK:{isOrb:x=>x?.kind==='orb'},UI:{confirmation:config=>confirmations.push(config)},syncUI:()=>{},playSfx:()=>{},notice:t=>notices.push(t),hoveredUnit:null};
 vm.createContext(sandbox);vm.runInContext(trading,sandbox);
 return {sandbox,game,notices,confirmations,call:(expression)=>vm.runInContext(expression,sandbox)};
}

test('resale is 75 percent of the original purchase price, rounded to an integer',()=>{
 const x=world();
 assert.equal(x.call('resaleValue(3)'),2);
 assert.equal(x.call('resaleValue(5)'),4);
 assert.equal(x.call('resaleValue(9)'),7);
 assert.equal(x.call('resaleValue(28)'),21);
 assert.equal(x.call('resaleValue(-3)'),0);
});

test('selling a starred soldier returns equipped items to storage and gold once',()=>{
 const x=world(),equipped={id:'blade',name:'Kiếm',price:5,serial:55};
 x.game.units=[{uid:1,type:'knight',team:'blue',stars:2,items:{weapon:equipped,armor:null,charm:null}}];
 x.call('sellUnit(1)');
 assert.equal(x.game.gold,53); // 9 → 20 → 44; 75% of 44 = 33
 assert.equal(x.game.units.length,0);
 assert.equal(x.game.bag[0],equipped);
 assert.equal(x.game.selected,null);
 x.call('sellUnit(1)');
 assert.equal(x.game.gold,53,'cannot sell the same soldier again');
});

test('drag-sold inventory and equipped items are removed from exactly one location',()=>{
 const x=world();
 const bought={id:'blade',name:'Kiếm',tier:1,price:5,serial:11};
 x.game.bag=[bought];x.call("sellItem(11,'bag')");
 assert.equal(x.game.gold,24);assert.equal(x.game.bag.length,0);
 x.call("sellItem(11,'bag')");assert.equal(x.game.gold,24);
 const equipped={id:'blade',name:'Kiếm',tier:1,price:5,serial:22};
 x.game.units=[{uid:1,type:'knight',team:'blue',stars:0,items:{weapon:equipped,armor:null,charm:null}}];
 x.call("sellItem(22,'equipped',1,'weapon')");
 assert.equal(x.game.gold,28);
 assert.equal(x.game.units[0].items.weapon,null);
 assert.equal(x.game.bag.length,0);
});

test('combat lock prevents selling; high tier sale requires user confirmation',()=>{
 const x=world();const rare={id:'armor',name:'Giáp',tier:4,price:0,serial:44};x.game.bag=[rare];
 x.game.phase='battle';x.call("sellItem(44,'bag')");assert.equal(x.game.gold,20);assert.equal(x.game.bag.length,1);
 x.game.phase='prepare';x.call("sellItem(44,'bag')");assert.equal(x.confirmations.length,1);assert.equal(x.game.gold,20);
 x.confirmations[0].onConfirm();assert.equal(x.game.gold,52);assert.equal(x.game.bag.length,0);
});

test('next-tier recipe preview uses actual recipes, with only valid next tiers',()=>{
 const context={ITEM:{a:{tier:1},b:{tier:1},c:{tier:2},d:{tier:3}},FORGE_RECIPES:[{a:'a',b:'b',out:'c',cost:2},{a:'a',b:'c',out:'d',cost:4}]};
 context.window={};context.$=()=>({});vm.createContext(context);vm.runInContext(formulas,context);
 assert.equal(vm.runInContext("nextItemRecipes('a').length",context),1);
 assert.equal(vm.runInContext("nextItemRecipes('b')[0].out",context),'c');
 assert.equal(vm.runInContext("nextItemRecipes('c').length",context),1);
});

test('drag-to-Shop, guided hover tips and PvP net-spending are wired without modifying battle',()=>{
 assert.match(source,/function shopDropAt\(/);
 assert.match(source,/shopDropAt\(ev\.clientX,ev\.clientY\).*sellUnit\(d\.uid\)/s);
 assert.match(source,/shopDropAt\(ev\.clientX,ev\.clientY\).*sellItem\(d\.serial/d);
 assert.match(source,/data-game-hint="Nhấp để chọn rồi nhấp đồ trong Kho/);
 assert.match(source,/spent:Math\.max\(0,Math\.round\(100\+game\.coinsEarned-game\.gold\)\)/);
 assert.match(styles,/\.shop-panel\.sell-target-hover/);
 assert.match(styles,/\.shop-recipe-preview/);
 assert.match(styles,/\.game-context-tip\.visible/);
});
