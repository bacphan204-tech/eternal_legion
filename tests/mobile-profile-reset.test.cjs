const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('mobile front page offers all four game modes before entering',()=>{
 const html=read('index.html'),app=read('app.js');
 assert.match(html,/class="intro-modes"/);
 for(const mode of ['endless','pve','boss','pvp'])assert.match(html,new RegExp(`data-intro-mode="${mode}"`));
 assert.match(app,/introSelectedMode=button\.dataset\.introMode/);
 assert.match(app,/switchMode\(introSelectedMode\)/);
 assert.match(app,/introSelectedMode==='pvp'\)\{void window\.EL_PVP_ONLINE_V138\.open\(\)/);
 assert.match(app,/game\.phase==='battle'&&introSelectedMode!==game\.mode/);
});

test('mobile home screen scrolls independently and support is above the intro on PC and mobile',()=>{
 const css=read('pvp-v138.css');
 assert.match(css,/\.app>\.modal\{position:fixed;z-index:140\}/);
 assert.match(css,/body:has\(\.app>\.intro:not\(\.hidden\)\)\{overflow:hidden\}/);
 assert.match(css,/\.app>\.intro\{\s*position:fixed;inset:0;/);
 assert.match(css,/height:100dvh/);
 assert.match(css,/overflow-y:auto/);
 assert.match(css,/\.app>\.intro \.leaderboard-card\{/);
 assert.match(css,/\.app>\.intro \.signature-card\{/);
});

test('both support menu entries expose a guarded destructive reset and reload as a fresh player',()=>{
 const app=read('app.js');
 assert.match(app,/supportProfile\.onclick=openProfileSupport/);
 assert.match(app,/id="pvpSettingsSupport"/);
 assert.match(app,/if\(action==='support'\)/);
 assert.match(app,/UI\.confirmation\(\{title:'XÓA VĨNH VIỄN HỒ SƠ\?'/);
 assert.match(app,/if\(window\.EL_PVP_ONLINE_V138\?\.getRoom\?\.\(\)\)/);
 assert.match(app,/await window\.EL_PVP_ONLINE_V138\.deleteProfile\(\)/);
 for(const key of ['PROFILE_KEY','ENDLESS_RANK_KEY','PVE_RANK_KEY','BOSS_RANK_KEY','eternal_legion_audio_v126','eternal_legion_pvp_auth_v138','el_pvp_device_identity_v1381'])assert.ok(app.includes(key),key);
 assert.match(app,/window\.location\.reload\(\)/);
});

test('authenticated reset can only remove its own database profile and ranking, and not an active room',async()=>{
 const sql=read('supabase/migrations/20261105_eternal_legion_pvp_profile_reset.sql');
 assert.match(sql,/v_id uuid := auth\.uid\(\)/);
 assert.match(sql,/owner_id = v_id or opponent_id = v_id/);
 assert.match(sql,/delete from public\.el_profiles where user_id = v_id/);
 assert.match(sql,/revoke execute on function public\.el_pvp_delete_profile\(\) from public, anon/);
 assert.match(sql,/grant execute on function public\.el_pvp_delete_profile\(\) to authenticated/);
 assert.match(read('supabase/migrations/20261104_eternal_legion_pvp.sql'),/references public\.el_profiles\(user_id\) on delete cascade/);
 const world={};world.window=world;
 vm.runInNewContext(read('pvp-net-v138.js'),world);
 const requests=[];
 const client=new world.EL_PVP_NET_V138.PvpNet({url:'https://example.supabase.co',publishableKey:'sb_publishable_test'},
  {storage:{getItem:()=>null,removeItem(){},setItem(){}},fetcher:async(url,options)=>{requests.push({url,options});return {ok:true,status:200,text:async()=>JSON.stringify(true)};}});
 client.saveSession({access_token:'token',user:{id:'self'},expires_in:3600});
 await client.deleteProfile();
 assert.match(requests[0].url,/\/rpc\/el_pvp_delete_profile$/);
 assert.equal(requests[0].options.headers.Authorization,'Bearer token');
});

test('confirmation cancels without data loss; completed reset clears game storage and reloads',async()=>{
 const app=read('app.js'),start=app.indexOf('function openProfileSupport(){'),end=app.indexOf('supportProfile.onclick=openProfileSupport;',start);
 assert.ok(start>0&&end>start);
 const elements=new Map(),saved=new Map([
  ['eternal_legion_profile_v124','saved game'],['eternal_legion_endless_local_v13','endless record'],
  ['eternal_legion_pve_local_v133','pve record'],['eternal_legion_boss_local_v136','boss record'],
  ['eternal_legion_audio_v126','volume'],['el_pvp_device_identity_v1381','device'],
  ['eternal_legion_pvp_auth_v138','auth token']]),sessions=new Map([['el_pvp_game_v138','run']]);
 const store=map=>({getItem:key=>map.get(key)||null,removeItem:key=>map.delete(key),setItem:(key,value)=>map.set(key,value)});
 let confirmation=null,room=null,remoteDeletes=0,reloads=0,dialog='',profileDeleting=false;
 const world={
  $:id=>{if(!elements.has(id))elements.set(id,{onclick:null,insertAdjacentHTML(){}});return elements.get(id);},
  UI:{confirmation:options=>{confirmation=options;}},
  localStorage:store(saved),sessionStorage:store(sessions),
  showModal:(title)=>{dialog=title;},safeText:String,saveProfile:()=>{},
  window:{EL_PVP_ONLINE_V138:{getRoom:()=>room,deleteProfile:async()=>{remoteDeletes++;}},location:{reload:()=>{reloads++;}}}
 };
 vm.createContext(world);
 vm.runInContext(`let profileDeleting=false;const PROFILE_KEY='eternal_legion_profile_v124',ENDLESS_RANK_KEY='eternal_legion_endless_local_v13',PVE_RANK_KEY='eternal_legion_pve_local_v133',BOSS_RANK_KEY='eternal_legion_boss_local_v136';\n${app.slice(start,end)}`,world);
 world.openProfileSupport();
 elements.get('profileDeleteBtn').onclick();
 assert.ok(confirmation?.danger);
 assert.equal(saved.size,7,'opening reset confirmation must not delete anything');
 room={id:'active-room'};
 await vm.runInContext('deleteAllProfile()',world);
 assert.equal(remoteDeletes,0,'cannot reset while a PvP room is active');
 assert.match(dialog,/CHƯA THỂ XÓA/);
 room=null;
 await vm.runInContext('deleteAllProfile()',world);
 assert.equal(remoteDeletes,1);
 assert.equal(saved.size,0);
 assert.equal(sessions.size,0);
 assert.equal(reloads,1);
});
