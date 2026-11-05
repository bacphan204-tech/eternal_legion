const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(m=>m[1]);

function boot(){
 const elements=new Map(),imageSources=[],drawSources=[];
 const ctxMethods={
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
  drawImage:source=>{if(source?.src)drawSources.push(source.src)}
 };
 const ctx=new Proxy(ctxMethods,{get:(o,k)=>k in o?o[k]:()=>{}});
 function node(){
  const value={style:{},dataset:{},scrollTop:0,width:1280,height:720,disabled:false,selectedOptions:[{text:'Endless'}]};
  value.classList={add(){},remove(){},contains(){return true},toggle(){}};
  value.getContext=()=>ctx;
  value.getBoundingClientRect=()=>({left:0,top:0,right:1280,bottom:720,width:1280,height:720});
  value.appendChild=()=>{};value.remove=()=>{};value.addEventListener=()=>{};
  value.setAttribute=()=>{};value.querySelectorAll=()=>[];
  Object.defineProperty(value,'firstElementChild',{get:()=>node()});
  return value;
 }
 const doc={hidden:false,createElement:()=>node(),getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);},querySelector:()=>node(),querySelectorAll:()=>[],addEventListener(){}};
 let callback=null;
 class Img{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.width=1536;this.height=1024;}
  set src(value){this._src=value;this.complete=true;this.naturalWidth=value.includes('summon-motion-v121')?1254:1536;this.naturalHeight=value.includes('summon-motion-v121')?1254:1024;imageSources.push(value);if(this.onload)this.onload();}
  get src(){return this._src;}
 }
 const sandbox={document:doc,Image:Img,performance:{now:()=>1000},requestAnimationFrame:fn=>{callback=fn},
  setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,
  addEventListener(){},Math,Date,Array,Object,Set,Map,JSON,Number,String,Boolean,parseFloat,parseInt};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;
 vm.createContext(sandbox);
 for(const file of scripts){let source=fs.readFileSync(path.join(root,file),'utf8');
  // This visual smoke test needs two summon owners on the field. The shipped
  // game keeps genuinely randomized starters; a separate test covers that.
  if(file==='app.js')source=source.replace('units:makeStarterUnits()',"units:[makeUnit('beastkeeper',3,5),makeUnit('void-arcanist',4,9)]");
  vm.runInContext(source,sandbox,{filename:file,timeout:3500});}
 return {elements,imageSources,drawSources,frame(ms){assert.equal(typeof callback,'function');callback(ms);},click(id){const button=elements.get(id);assert.equal(typeof button?.onclick,'function',id);button.onclick()}};
}

test('12.1: complete in-memory UI bootstrap, both teams render and first battle simulation stays error-free',()=>{
 const app=boot();
 assert.ok(app.imageSources.some(src=>src.includes('animations-v121/beastkeeper.png')));
 for(const creature of ['summon-wolf','summon-void-eye','summon-beetle','summon-spirit-hawk','summon-gear-drone']){
  assert.ok(app.imageSources.some(src=>src.includes(`summon-motion-v121/${creature}.png`)),creature+' image preloaded');
 }
 app.elements.get('playerNameInput').value='Tester';app.click('enterBtn');app.frame(1000);
 assert.ok(app.drawSources.some(src=>src.includes('summon-motion-v121')),'pets visible before battle');
 app.click('battleBtn');
 for(let step=0;step<450;step++)app.frame(1050+step*34);
 assert.ok(app.drawSources.some(src=>src.includes('animations-v121')),'final owner poses visible during battle');
 assert.ok(app.drawSources.some(src=>src.includes('vfx3d-v121')),'new summoner and pet VFX visible during battle');
 assert.ok(app.elements.get('blueScore').textContent!==undefined);
});
