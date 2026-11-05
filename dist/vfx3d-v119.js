/* Eternal Legion V12.1: painterly volumetric sprite VFX drawn as 3D-rendered
   billboards on the existing isometric canvas. Reuses engine coordinates and
   authoritative hit timings; no flat geometry-only spell placeholders.
   Visual size locked at 60% of V11.9 on both team rosters. */
((root)=>{'use strict';
 const CELL=512,RENDER_SCALE=.60;
 const FILES=Object.freeze({shot:'vfx3d-v119/projectiles.png',impact:'vfx3d-v119/impacts.png',new:'vfx3d-v119/batch4.png',shot5:'vfx3d-v120/shots.png',hit5:'vfx3d-v120/hits.png',owner6:'vfx3d-v121/owners.png',minion6:'vfx3d-v121/summons.png',hit6:'vfx3d-v121/impacts.png'});
 const SHOTS=Object.freeze({
  'crossbow-sentinel':['shot',0,78],bombardier:['shot',1,76],
  'storm-caller':['shot',2,100],'time-aura':['shot',3,53],
  'chrono-sage':['shot',4,70],
  'falcon-sniper':['new',0,88], 'tide-sorceress':['new',1,95],
  pathfinder:['shot5',0,88],bonecaller:['shot5',1,83],
  'sun-lancer':['shot5',2,85],'moon-duelist':['shot5',3,77],
  'night-reaper':['shot5',4,83],
  beastkeeper:['owner6',0,62],'void-arcanist':['owner6',1,76],
  'swarm-binder':['owner6',2,62],'spirit-falconer':['owner6',3,69],mechanist:['owner6',4,67],
  'summon-wolf':['minion6',0,42],'summon-void-eye':['minion6',1,52],
  'summon-beetle':['minion6',2,42],'summon-spirit-hawk':['minion6',3,46],
  'summon-gear-drone':['minion6',4,48]
 });
 const IMPACTS=Object.freeze({
  'crossbow-sentinel':['impact',0,93],bombardier:['impact',1,111],
  'storm-caller':['impact',2,107], 'chrono-sage':['impact',3,76],
  'time-aura':['impact',3,94],shadowblade:['impact',4,91],
  'armor-break':['impact',5,73],
  'falcon-sniper':['new',5,83], 'standard-bearer':['new',4,77],
  'stone-golem':['new',3,104], 'tide-sorceress':['new',1,100],
  'flame-templar':['new',2,106],
  pathfinder:['hit5',0,101],'pathfinder-trap':['hit5',0,103],
  bonecaller:['hit5',1,98],'bonecaller-heal':['hit5',5,82],
  'sun-lancer':['hit5',2,101],'moon-duelist':['hit5',3,96],
  'night-reaper':['hit5',4,98],
  beastkeeper:['hit6',0,77],'void-arcanist':['hit6',1,82],
  'swarm-binder':['hit6',2,74],'spirit-falconer':['hit6',3,76],mechanist:['hit6',4,81],
  'summon-wolf':['minion6',0,41],'summon-void-eye':['hit6',1,54],
  'summon-beetle':['minion6',2,39],'summon-spirit-hawk':['hit6',3,51],
  'summon-gear-drone':['hit6',4,53]
 });
 function createImages(resolve){return Object.fromEntries(Object.entries(FILES).map(([key,path])=>{
  const img=new Image();img.decoding='async';img.src=resolve(path);return [key,img];
 }));}
 function paint(ctx,images,spec,x,y,scale=1,angle=0,alpha=1){
  if(!spec)return false;
  const [kind,index,size]=spec,img=images?.[kind];if(!img?.complete||!img.naturalWidth)return false;
  const sx=(index%3)*CELL,sy=Math.floor(index/3)*CELL,w=size*scale*RENDER_SCALE;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
  ctx.shadowColor=kind==='impact'?'#7fa6e8':'#5e92b5';ctx.shadowBlur=3;
  ctx.drawImage(img,sx,sy,CELL,CELL,-w/2,-w/2,w,w);ctx.restore();return true;
 }
 function drawShot(ctx,images,shot,x,y,angle,f){
  const spec=SHOTS[shot.visual];if(!spec)return false;
  const standing=shot.visual==='time-aura';
  const turning=standing?Math.sin(f*Math.PI*2)*.15:0;
  const size=shot.visual==='bombardier'?1+.13*Math.sin(f*Math.PI):1;
  return paint(ctx,images,spec,x,y,size,standing?turning:angle,1);
 }
 function drawImpact(ctx,images,fx,f){
  const spec=IMPACTS[fx.kind];if(!spec)return false;
  const ground=fx.kind==='pathfinder-trap',y=fx.y-(ground?7:fx.kind==='time-aura'?46:fx.kind==='standard-bearer'?47:42);
  const scale=(.76+.49*f)*(fx.kind==='bombardier'?1.13:1);
  const alpha=Math.min(1,Math.max(0,(1-f)*1.35));
  return paint(ctx,images,spec,fx.x,y,scale,0,alpha);
 }
 // Volumetric moment of the banner aura: floor ellipse perspective + embossed
 // floating cards, subdued so neither team becomes a noisy particle cloud.
 function drawBanner(ctx,images,x,y,time){
  ctx.save();const pulse=.5+.5*Math.sin(time*3.2);ctx.globalAlpha=.18+.13*pulse;
  const grad=ctx.createRadialGradient(x,y+3,3,x,y+3,24);grad.addColorStop(0,'#fce1a88c');grad.addColorStop(1,'#fce1a800');
  ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(x,y+3,26,9,0,0,Math.PI*2);ctx.fill();ctx.restore();
  paint(ctx,images,['new',4,65],x,y-55,.85,Math.sin(time*.8)*.09,.25+.13*pulse);
 }
 function drawRoot(ctx,images,x,y,time){
  const wobble=.54+.06*Math.sin(time*6);
  return paint(ctx,images,['shot5',5,87],x,y+2,.73,0,wobble);
 }
 function drawChain(ctx,images,arc){
  const dx=arc.toX-arc.fromX,dy=arc.toY-arc.fromY,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
  ctx.save();ctx.translate((arc.fromX+arc.toX)/2,(arc.fromY+arc.toY)/2);ctx.rotate(angle);
  ctx.scale(Math.max(.65,dist/94),.75);const drawn=paint(ctx,images,['shot',2,115],0,0,1,0,Math.max(0,arc.life/arc.max));ctx.restore();return drawn;
 }
 function drawBlink(ctx,images,blur){
  const dx=blur.tx-blur.x,dy=blur.ty-blur.y,dist=Math.hypot(dx,dy),f=1-Math.max(0,blur.life/blur.max);
  ctx.save();ctx.translate((blur.x+blur.tx)/2,(blur.y+blur.ty)/2-36);ctx.rotate(Math.atan2(dy,dx));
  ctx.scale(Math.max(.65,dist/90),.65);
  const drawn=paint(ctx,images,['shot',5,112],0,0,1,0,(1-f)*.58);ctx.restore();return drawn;
 }
 root.EL_VFX3D=Object.freeze({FILES,SHOTS,IMPACTS,RENDER_SCALE,createImages,drawShot,drawImpact,drawBanner,drawChain,drawBlink,drawRoot});
})(typeof window!=='undefined'?window:globalThis);
