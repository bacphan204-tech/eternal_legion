const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

function rules(){
 const world={};world.window=world;
 for(const file of ['core-v9.js','shop-progression-v131.js','endless-v13.js','pve-v133.js','boss-v136.js'])vm.runInNewContext(read(file),world);
 return world;
}

test('V14.1: 100 starting gold and exact rounded payouts for every solo mode',()=>{
 const w=rules();const {EL_ENDLESS:E,EL_PVE:P,EL_BOSS:B,ELE_CORE:db}=w;
 for(const wave of [1,2,10,11,20,100]){
  const original=Math.round(E.victoryGold(wave)*.70);
  const win=Math.round(original*(wave<=10?1.25:1.20));
  assert.equal(E.rewardGold(wave,true),win);
  assert.equal(E.rewardGold(wave,false),Math.round(win*.5));
  assert.equal(P.resolveWave(P.createProgress(7),wave,true).gold,win);
  assert.equal(B.resolveWave(B.createProgress(7),wave,true).gold,win);
 }
 const app=read('app.js');
 assert.match(app,/let game=\{mode:'endless',gold:100,round:1/);
 assert.match(app,/return \{gold:100,round:1/);
 assert.match(read('index.html'),/KHỞI ĐẦU 100 VÀNG/);
 assert.equal(db.units.length,30);assert.equal(db.items.length,95);assert.equal(db.itemRecipes.length,65);
});

test('V14.1: five losses earn half gold; sixth or Boss loss restores ten-wave checkpoint',()=>{
 const w=rules(),B=w.EL_BOSS,E=w.EL_ENDLESS;
 for(const start of [1,11,21,101]){
  let state=B.createProgress(12);
  for(let i=1;i<=5;i++){
   const loss=B.resolveWave(state,start+3,false);state=loss.progress;
   assert.equal(loss.nextWave,start+3);assert.equal(loss.restarted,false);
   assert.equal(loss.gold,E.rewardGold(start+3,false));
  }
  const sixth=B.resolveWave(state,start+3,false);
  assert.equal(sixth.restarted,true);assert.equal(sixth.nextWave,start);
  assert.equal(sixth.gold,0);assert.equal(sixth.progress.chapterLosses,0);
  const bossWave=start+9,bossLoss=B.resolveWave(sixth.progress,bossWave,false);
  assert.equal(bossLoss.restarted,true);assert.equal(bossLoss.nextWave,start);
 }
});

test('V14.1: pricing follows the exact previous-star/recipe formula; forging is 20% cheaper',()=>{
 const w=rules(),db=w.ELE_CORE,shop=w.EL_SHOP_PROGRESS;
 const prices=shop.itemPriceMap(db.items,db.itemRecipes);
 for(const hero of db.units){
  let expected=hero.buyPrice;
  for(let stars=0;stars<=5;stars++){
   assert.equal(shop.unitPrice(hero.buyPrice,stars),expected);
   expected=Math.round(expected*2.2);
  }
 }
 for(const rec of db.itemRecipes){
  assert.equal(prices[rec.outputId],Math.round((prices[rec.inputs[0]]+prices[rec.inputs[1]])*1.10));
 }
 const app=read('app.js');
 assert.match(app,/cost:Math\.max\(1,Math\.round\(r\.goldCost\*\.80\)\)/);
 assert.match(app,/if\(game\.gold<rec\.cost\)return notice\('Không đủ vàng để rèn'\)/);
 assert.match(app,/price:ITEM_MARKET_PRICE\[out\]/);
 assert.match(app,/price:ITEM_MARKET_PRICE\[rolled\.id\]/);
});

test('V14.1: equipment hover shows the actual recipes in inventory and equipped slots',()=>{
 const app=read('app.js'),css=read('pvp-v138.css');
 assert.match(app,/data-game-recipe="\$\{it\.id\}"/);
 assert.match(app,/data-game-recipe="\$\{it&&!enemy\?it\.id:''\}"/);
 assert.match(app,/const itemId=el\.dataset\.gameRecipe,item=ITEM\[itemId\]/);
 assert.match(app,/const partner=rec\.a===itemId\?rec\.b:rec\.a/);
 assert.match(css,/\.game-recipe-popup-row img/);
});

test('V14.1: PvP budget migration matches new starting gold and wave reward rule',()=>{
 const sql=read('supabase/migrations/20261105_eternal_legion_economy_v141.sql');
 assert.match(sql,/create or replace function public\.el_pvp_budget\(p_wave integer\)/);
 assert.match(sql,/v_gold integer := 100/);
 assert.match(sql,/when n <= 10 then 1\.25 else 1\.20/);
 assert.match(read('app.js'),/spent:Math\.max\(0,Math\.round\(100\+game\.coinsEarned-game\.gold\)\)/);
});
