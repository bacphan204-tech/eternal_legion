const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const sandbox={};vm.runInNewContext(read('shop-progression-v131.js'),sandbox);
const SHOP=sandbox.EL_SHOP_PROGRESS;

test('V13.2: Shop automatically levels from lifetime spending, without any separate purchase',()=>{
 assert.deepEqual(Array.from(SHOP.SPEND_THRESHOLDS),[0,1000,10000,50000,100000]);
 assert.deepEqual([0,999,1000,9999,10000,49999,50000,99999,100000,250000].map(SHOP.levelForSpent),[1,1,2,2,3,3,4,4,5,5]);
 assert.deepEqual([0,999,1000,9999,10000,49999,50000,99999,100000].map(SHOP.nextSpendThreshold),[1000,1000,10000,10000,50000,50000,100000,100000,0]);
 assert.equal(SHOP.spendProgress(500).ratio,.5);
 assert.equal(SHOP.spendProgress(100000).ratio,1);
 assert.equal(SHOP.buyShopUpgrade,undefined,'no manual Shop level purchase is allowed');
});

test('V13.1: each shop level has 100% weighted rarity; level 3 mostly two stars/tier 2',()=>{
 for(let level=1;level<=5;level++){
  assert.equal(Array.from(SHOP.UNIT_WEIGHTS[level]).reduce((a,b)=>a+b,0),100);
  assert.equal(Array.from(SHOP.ITEM_WEIGHTS[level]).reduce((a,b)=>a+b,0),100);
 }
 assert.deepEqual(Array.from(SHOP.UNIT_WEIGHTS[3]),[5,10,70,15,0,0]);
 assert.deepEqual(Array.from(SHOP.ITEM_WEIGHTS[3]),[5,75,20,0,0]);
 assert.deepEqual(Array.from(SHOP.ITEM_WEIGHTS[5]),[0,0,55,30,15]);
 assert.deepEqual(Array.from(SHOP.UNIT_WEIGHTS[5]),[0,0,0,55,30,15]);
});

test('V13.1: deterministic draw selects star 3 at level 3 and star 5 at level 5',()=>{
 const types=[{id:'a'}],items=[1,2,3,4,5].map(craftTier=>({id:'gear-'+craftTier,craftTier}));
 const at3=SHOP.drawUnit(types,3,()=>.99),item3=SHOP.drawItem(items,3,()=>.99);
 assert.equal(at3.stars,3);assert.equal(item3.tier,3);
 const at5=SHOP.drawUnit(types,5,()=>.999),item5=SHOP.drawItem(items,5,()=>.999);
 assert.equal(at5.stars,5);assert.equal(item5.tier,5);
 assert.equal(SHOP.drawUnit(types,1,()=>.999).stars,0);
});

test('V13.1: seeded draws match 15–20% level 3 rare probability and level 5 pools',()=>{
 let seed=783199;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const types=[{id:'unit'}],items=[1,2,3,4,5].map(craftTier=>({id:'item-'+craftTier,craftTier}));
 const total=40000,stars=Array(6).fill(0),tiers=Array(6).fill(0);
 for(let i=0;i<total;i++){stars[SHOP.drawUnit(types,3,rng).stars]++;tiers[SHOP.drawItem(items,3,rng).tier]++;}
 assert.ok(stars[3]/total>.135&&stars[3]/total<.165);
 assert.ok(tiers[3]/total>.18&&tiers[3]/total<.22);
 assert.ok(stars[2]/total>.68&&stars[2]/total<.72);
 assert.ok(tiers[2]/total>.73&&tiers[2]/total<.77);
});

test('Economy V14.1: each star and equipment tier doubles its components plus 10%',()=>{
 const db={window:{}};vm.runInNewContext(read('core-v9.js'),db);const core=db.window.ELE_CORE;
 const price=SHOP.itemPriceMap(core.items,core.itemRecipes),byId=Object.fromEntries(core.items.map(it=>[it.id,it]));
 assert.equal(SHOP.unitPrice(9,0),9);
 assert.equal(SHOP.unitPrice(9,1),20);
 assert.equal(SHOP.unitPrice(9,2),44);
 assert.equal(SHOP.unitPrice(9,3),97);
 assert.equal(SHOP.unitPrice(9,5),469);
 for(const tier of [2,3,4,5]){
  const target=core.items.find(x=>x.craftTier===tier);
  const recipe=core.itemRecipes.find(x=>x.outputId===target.id);
  assert.ok(recipe,'high-tier item has recipe');
  assert.equal(price[target.id],Math.round((price[recipe.inputs[0]]+price[recipe.inputs[1]])*1.10));
  assert.ok(price[target.id]>0);
 }
 assert.equal(byId['bronze-sword'].craftTier,1);
});

test('V13.2: opening deployment slots 3–8 is affordable, with hard cap 8',()=>{
 assert.deepEqual([2,3,4,5,6,7,8].map(SHOP.nextSlotCost),[80,180,450,900,3000,5000,0]);
 assert.equal(SHOP.buySlot({slots:2,gold:79,phase:'prepare'}).ok,false);
 assert.deepEqual(Object.assign({},SHOP.buySlot({slots:2,gold:80,phase:'prepare'})),{ok:true,slots:3,gold:0,cost:80});
 assert.equal(SHOP.buySlot({slots:7,gold:5000,phase:'battle'}).ok,false);
 assert.equal(SHOP.buySlot({slots:8,gold:999999,phase:'prepare'}).ok,false);
 assert.equal(SHOP.deploySlots(20),8);
});

test('V13.2: automatic Shop progress and deployment modules shipped in web and build',()=>{
 assert.match(read('index.html'),/shop-progression-v131\.js/);
 assert.match(read('index.html'),/id="shopUpgradeProgress"/);
 assert.match(read('index.html'),/id="shopUpgradeFill"/);
 assert.doesNotMatch(read('index.html'),/id="shopUpgradeBtn"/);
 assert.match(read('index.html'),/id="slotUpgradeBtn"/);
 assert.match(read('build.mjs'),/shop-progression-v131\.js/);
 assert.match(read('app.js'),/recordGoldSpending/);
 assert.match(read('app.js'),/SHOP\.buySlot/);
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});
