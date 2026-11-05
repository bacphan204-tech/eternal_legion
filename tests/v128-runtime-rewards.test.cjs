const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(x=>x[1]);

function boot(){
 const elements=new Map();
 const context=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(){const e={style:{},dataset:{},scrollTop:0,width:1280,height:720,disabled:false,selectedOptions:[{text:'Endless'}]};e.getContext=()=>context;e.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720,right:1280,bottom:720});e.classList={add(){},remove(){},contains(){return true},toggle(){}};e.setAttribute=()=>{};e.querySelectorAll=()=>[];e.addEventListener=()=>{};e.appendChild=()=>{};Object.defineProperty(e,'firstElementChild',{get:()=>element()});return e;}
 const doc={hidden:false,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector:element,querySelectorAll:()=>[],createElement:element,addEventListener(){}};
 const random=Object.create(Math);random.random=()=>.01;
 const storage=new Map();const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 class ImageStub{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.width=1024;this.height=1024}set src(v){this._src=v;this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024;if(this.onload)this.onload()}get src(){return this._src}}
 const sandbox={document:doc,Image:ImageStub,Math:random,localStorage,performance:{now:()=>1000},requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,addEventListener(){},Date,Array,Object,Set,Map,JSON,Number,String,Boolean};sandbox.window=sandbox;sandbox.globalThis=sandbox;
 vm.createContext(sandbox);
 for(const file of scripts){let code=fs.readFileSync(path.join(root,file),'utf8');if(file==='app.js')code=code.replace(/\n\}\)\(\);\s*$/,String.raw`\nwindow.__v128test={game:()=>game,finish,startBattle,activateOrb,sound:()=>SOUND.settings()};\n})();`.replaceAll('\\n','\n'));
  vm.runInContext(code,sandbox,{filename:file,timeout:5000})}
 assert.ok(sandbox.__v128test,'game diagnostic test hooks loaded');return {...sandbox.__v128test,elements};
}

test('12.8 runtime: invalid star orb does not disappear; correct stage troop consumes it',()=>{
 const api=boot(),g=api.game(),hero=g.units[0];
 const orb={kind:'orb',orbType:'ascension',tier:2,serial:901};g.bag.push(orb);
 api.activateOrb(901,hero);
 assert.equal(g.bag.some(x=>x.serial===901),true,'invalid 0-star target keeps the orb');assert.equal(hero.stars,0);
 hero.stars=1;api.activateOrb(901,hero);
 assert.equal(hero.stars,2);assert.equal(g.bag.some(x=>x.serial===901),false);
});

test('12.8 runtime: opening hero and equipment orbs produces actual canonical rewards',()=>{
 const api=boot(),g=api.game(),count=g.units.length;
 g.bag.push({kind:'orb',orbType:'hero',tier:2,serial:902});api.activateOrb(902);
 assert.equal(g.units.length,count+1);assert.equal(g.units.at(-1).stars,1);assert.equal(g.bag.some(x=>x.serial===902),false);
 g.bag.push({kind:'orb',orbType:'equipment',tier:2,serial:903});api.activateOrb(903);
 assert.ok(g.bag.some(x=>x.id&&x.tier===2));assert.equal(g.bag.some(x=>x.serial===903),false);
});

test('12.8 runtime: win grants at most one orb, next round resets reroll counter',()=>{
 const api=boot(),g=api.game();g.shopRerolls=7;
 api.finish('blue');assert.equal(g.phase,'result');assert.equal(g.bag.length,1,'forced RNG 0.01 triggers the 10% reward');
 api.finish('blue');assert.equal(g.bag.length,1,'finish cannot grant twice');
 api.startBattle();assert.equal(g.round,2);assert.equal(g.shopRerolls,0);assert.equal(g.bag.length,1,'unopened orb survives the next round');
});

test('12.8 runtime: sound button toggles both buses and preserves volume levels',()=>{
 const api=boot(),button=api.elements.get('soundBtn'),before=api.sound();
 button.onclick();const muted=api.sound();assert.equal(muted.musicEnabled,false);assert.equal(muted.sfxEnabled,false);
 button.onclick();const restored=api.sound();assert.equal(restored.musicEnabled,true);assert.equal(restored.sfxEnabled,true);
 assert.equal(restored.musicVolume,before.musicVolume);assert.equal(restored.sfxVolume,before.sfxVolume);
});

test('12.8 runtime: performance button cycles High → Ultra → Super → High',()=>{
 const api=boot(),button=api.elements.get('perfBtn');
 button.onclick();assert.equal(button.textContent,'ULTRA 60');
 button.onclick();assert.equal(button.textContent,'SUPER 100');
 button.onclick();assert.equal(button.textContent,'HIGH 40');
});
