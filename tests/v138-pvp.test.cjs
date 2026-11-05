const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('V13.8: intro always covers game topbar, fourth PvP selector and deployment files exist',()=>{
 const html=read('index.html'),css=read('pvp-v138.css'),build=read('build.mjs');
 assert.match(css,/\.app>\.intro\{z-index:110!important\}/);
 assert.match(css,/\.pvp-layer\{position:absolute;inset:0;z-index:120/);
 for(const id of ['pvpLayer','pvpRoomOpen','pvpIdentityPending','pvpPlayerName','pvpCreate','pvpJoin','pvpRankList','pvpLeave','pvpNext'])assert.ok(html.includes(`id="${id}"`),id);
 for(const id of ['pvpSignUp','pvpSignIn','pvpSignOut','pvpEmail','pvpPassword','pvpSaveName'])assert.ok(!html.includes(`id="${id}"`),id);
 assert.match(html,/<option value="pvp">PvP/);
 assert.doesNotMatch(html,/<option value="pvp" disabled>/);
 for(const file of ['pvp-v138.css','pvp-online-v138.js','pvp-net-v138.js','supabase-config.js']){
  assert.ok(html.includes(file),file);assert.ok(build.includes(file),file);
 }
 assert.equal(JSON.parse(read('package.json')).version,'13.8.0');
});

test('V13.8: Supabase migration owns hearts, two-player rounds, ranking, RLS and thirty hero IDs',()=>{
 const sql=read('supabase/migrations/20261104_eternal_legion_pvp.sql');
 for(const name of ['el_pvp_create','el_pvp_join','el_pvp_room_state','el_pvp_submit','el_pvp_next','el_pvp_leave','el_pvp_record_result','el_pvp_set_name'])assert.match(sql,new RegExp(`function public\\.${name}\\(`));
 assert.match(sql,/owner_hearts integer not null default 10/);
 assert.match(sql,/opponent_hearts integer not null default 10/);
 assert.match(sql,/for update/);
 assert.match(sql,/enable row level security/);
 assert.match(sql,/revoke all on table public\.el_pvp_rooms/);
 assert.match(sql,/v_cost > p_budget\+20 then/);
 assert.match(sql,/revoke execute on function public\.el_pvp_record_result\(uuid,uuid\) from authenticated/);
 const migration=read('supabase/migrations/20261105_eternal_legion_device_identity.sql');
 assert.match(migration,/drop index if exists public\.el_profiles_display_name_unique/);
 assert.match(migration,/on conflict \(user_id\) do nothing/);
 assert.match(migration,/Tên chiến binh đã khóa/);
 assert.match(migration,/grant select on table/);
 const world={};world.window=world;vm.runInNewContext(read('core-v9.js'),world);
 for(const hero of world.ELE_CORE.units)assert.ok(sql.includes(`'${hero.id}'`),hero.id);
});

test('V13.8.1: invisible anonymous device identity and PvP RPC use the publishable key',async()=>{
 const world={};world.window=world;vm.runInNewContext(read('pvp-net-v138.js'),world);
 const PvpNet=world.EL_PVP_NET_V138.PvpNet;
 const kv=new Map(),requests=[];
 const api=new PvpNet({url:'https://example.supabase.co',publishableKey:'sb_publishable_test'}, {
  storage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)},
  fetcher:async(url,opts)=>{requests.push({url,opts});return {ok:true,status:200,text:async()=>url.includes('/signup')?JSON.stringify({access_token:'valid-jwt',refresh_token:'valid-refresh',expires_in:3600,user:{id:'player-a',is_anonymous:true}}):JSON.stringify({id:'room-001',status:'playing'})}}
 });
 assert.equal(api.configured(),true);
 assert.equal(new PvpNet({url:'https://example.supabase.co',publishableKey:'sb_secret_bad'}).configured(),false);
 await api.signInAnonymously();
 assert.equal(api.userId,'player-a');
 assert.match(requests[0].url,/\/auth\/v1\/signup$/);
 assert.equal(Object.keys(JSON.parse(requests[0].opts.body)).join(','),'data');
 await api.submit('room-001',[{type:'swordsman',stars:0,c:3,r:5,items:{}}],10);
 assert.match(requests[1].url,/\/rpc\/el_pvp_submit$/);
 assert.equal(requests[1].opts.headers.Authorization,'Bearer valid-jwt');
 assert.equal(requests[1].opts.headers.apikey,'sb_publishable_test');
 assert.equal(JSON.parse(requests[1].opts.body).p_room,'room-001');
 await api.report('room-001',2,0);
 assert.match(requests[2].url,/\/rpc\/el_pvp_report$/);
 assert.equal(JSON.parse(requests[2].opts.body).p_self_alive,2);
 assert.equal(JSON.parse(requests[2].opts.body).p_enemy_alive,0);
});

test('V13.8.1: only the intro name is used and no PvP email/password UI remains',()=>{
 const js=read('pvp-online-v138.js'),app=read('app.js'),html=read('index.html');
 assert.match(js,/bridge\?\.playerName\?\.\(\)/);
 assert.match(js,/DEVICE_ID_KEY/);
 assert.match(js,/client\.signInAnonymously\(\)/);
 assert.doesNotMatch(js,/client\.signIn\(|client\.signUp\(|pvpEmail|pvpPassword/);
 assert.match(app,/playerName:\(\)=>playerName/);
 assert.match(app,/HỖ TRỢ HỒ SƠ/);
 assert.doesNotMatch(app,/data-action="reset"|resetProgress\(\)/);
 assert.doesNotMatch(html,/<input id="pvpEmail"/);
});

function boot(){
 const elements=new Map(),storage=new Map(),session=new Map(),intervals=[];
 const canvasContext=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(){const e={style:{},dataset:{},width:1280,height:720,disabled:false,value:''};e.getContext=()=>canvasContext;e.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720,right:1280,bottom:720});e.classList={add(){},remove(){},contains(){return true},toggle(){}};e.setAttribute=()=>{};e.querySelectorAll=()=>[];e.addEventListener=()=>{};e.appendChild=()=>{};Object.defineProperty(e,'firstElementChild',{get:()=>element()});return e;}
 const document={hidden:false,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector:()=>element(),querySelectorAll:()=>[],createElement:element,addEventListener(){}};
 class ImageStub{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.width=1024;this.height=1024}set src(v){this._src=v;this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024;if(this.onload)this.onload()}get src(){return this._src}}
 const store=map=>({getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});
 const w={document,Image:ImageStub,Math,localStorage:store(storage),sessionStorage:store(session),performance:{now:()=>1000},requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval(fn,ms){intervals.push({fn,ms});return intervals.length;},clearInterval(){},console,Date,Array,Object,Set,Map,JSON,Number,String,Boolean,addEventListener(){}};
 w.window=w;w.globalThis=w;vm.createContext(w);
 const files=[...read('index.html').matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(x=>x[1]);
 for(const file of files){let code=read(file);if(file==='pvp-online-v138.js')continue;
  if(file==='app.js')code=code.replace(/\n\}\)\(\);\s*$/,`\nwindow.__v138={game:()=>game,stage:()=>stageView,finish,frame,startBattle,battleStepV114,advancePvpCombatClock,makeUnit,ITEM,saveProfile};\n})();`);
  vm.runInContext(code,w,{filename:file,timeout:5000});
 }
 return {w,storage,session,intervals};
}

test('V13.9: PvP fights live, only reports when main heroes die, and preserves Endless run',()=>{
 const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138;
 assert.ok(bridge);
 const first=w.__v138.game(),starterGold=first.gold,starterTypes=first.units.map(u=>u.type);
 const state={id:'room-123',status:'playing',wave:1,owner_id:'player-a',opponent_id:'player-b',owner_hearts:10,opponent_hearts:10};
 const reports=[];w.EL_PVP_ONLINE_V138={getUserId:()=> 'player-a',report:(a,b)=>reports.push([a,b])};
 bridge.enter(state,'player-a');
 assert.equal(w.__v138.game().mode,'pvp');assert.equal(w.__v138.game().gold,100);
 const my=bridge.snapshot();assert.equal(my.team.length,2);assert.equal(my.spent,0);
 bridge.waitReady(true,{...state,owner_ready:true});assert.equal(w.__v138.game().phase,'locked');
 const opponentTeam=[{type:'swordsman',stars:0,c:3,r:4,items:{}}];
 const battle={...state,status:'battle',battle_started_at:'2026-11-05T00:00:00Z',owner_team:my.team,opponent_team:opponentTeam};
 bridge.startLiveBattle(battle,'player-a');
 assert.equal(w.__v138.game().phase,'battle');
 w.__v138.finish('red');assert.equal(w.__v138.game().phase,'battle','both teams still alive');
 const enemies=w.__v138.stage().entities.filter(u=>u.team==='red'&&!u.isSummon);
 for(const enemy of enemies)enemy.hp=0;
 w.__v138.finish('blue');assert.equal(w.__v138.game().phase,'review');
 assert.deepEqual(reports,[[2,0]]);
 const result={wave:1,winner_id:'player-a',owner_report:{owner_alive:2,opponent_alive:0},opponent_report:{owner_alive:2,opponent_alive:0}};
 bridge.showServerResult(result,{...battle,status:'result',opponent_hearts:9,last_result:result},'player-a');
 assert.equal(w.__v138.game().phase,'result');assert.equal(w.__v138.game().gold,100);
 bridge.advance({...state,status:'playing',wave:2,opponent_hearts:9});
 assert.equal(w.__v138.game().round,2);assert.equal(w.__v138.game().gold,100+w.EL_ENDLESS.rewardGold(1,true));
 bridge.exit();assert.equal(w.__v138.game().mode,'endless');assert.equal(w.__v138.game().gold,starterGold);
 assert.deepEqual(Array.from(w.__v138.game().units,u=>u.type),Array.from(starterTypes));
});

test('PvP: two devices receive the same opening heroes, positions and 100 gold',()=>{
 const host=boot(),guest=boot();
 const state={id:'room-fair',code:'PVP4FAIR',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest'};
 host.w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner'};
 guest.w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest'};
 host.w.EL_PVP_BRIDGE_V138.enter(state,'owner');guest.w.EL_PVP_BRIDGE_V138.enter(state,'guest');
 const roster=source=>source.w.__v138.game().units.map(({type,stars,c,r})=>({type,stars,c,r}));
 assert.deepEqual(roster(host),roster(guest));
 assert.equal(host.w.__v138.game().gold,100);
 assert.equal(guest.w.__v138.game().gold,100);
});

test('PvP: only the losing-streak player receives the additional synchronized gold',()=>{
 const host=boot(),guest=boot(),state={id:'room-bonus',code:'BONUS555',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest'};
 host.w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner'};
 guest.w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest'};
 host.w.EL_PVP_BRIDGE_V138.enter(state,'owner');guest.w.EL_PVP_BRIDGE_V138.enter(state,'guest');
 const base=host.w.EL_ENDLESS.rewardGold(1,true),bonus=Math.round(base*.15);
 const next={...state,wave:2,owner_loss_streak:3,opponent_loss_streak:0,owner_bonus_gold:bonus,opponent_bonus_gold:0};
 host.w.EL_PVP_BRIDGE_V138.advance(next);guest.w.EL_PVP_BRIDGE_V138.advance(next);
 assert.equal(host.w.__v138.game().gold,100+base+bonus);
 assert.equal(guest.w.__v138.game().gold,100+base);
});

test('PvP final SQL grants 15% streak bonus after three losses and deletes forfeited rooms',()=>{
 const sql=read('supabase/migrations/20261105_eternal_legion_pvp_final.sql');
 assert.match(sql,/add column if not exists owner_loss_streak integer not null default 0/);
 assert.match(sql,/v_room\.owner_loss_streak\+1/);
 assert.match(sql,/when v_winner=v_room\.owner_id then 0/);
 assert.match(sql,/v_room\.owner_loss_streak>=3 then v_bonus/);
 assert.match(sql,/v_bonus:=round\(v_award\*\.15\)::integer/);
 assert.match(sql,/delete from public\.el_pvp_rooms where id=p_room/);
 assert.match(sql,/raise exception 'PVP_ROOM_CLOSED' using errcode='P0002'/);
 assert.match(sql,/perform public\.el_pvp_record_result\(v_winner,v_id\)/);
 assert.match(read('pvp-v138.css'),/\.pvp-layer \.hidden\{display:none!important\}/);
});

test('PvP presence migration checks identity, expires stale members and preserves ranked forfeits',()=>{
 const sql=read('supabase/migrations/20261105_eternal_legion_pvp_presence.sql');
 assert.match(sql,/owner_seen_at timestamptz not null default now\(\)/);
 assert.match(sql,/opponent_seen_at timestamptz not null default now\(\)/);
 assert.match(sql,/owner_seen_at<now\(\)-interval '30 seconds'/);
 assert.match(sql,/opponent_seen_at<now\(\)-interval '30 seconds'/);
 assert.match(sql,/if v_owner_offline<>v_opponent_offline then/);
 assert.match(sql,/perform public\.el_pvp_record_result\(v_winner,v_loser\)/);
 assert.match(sql,/delete from public\.el_pvp_rooms where id=p_room/);
 assert.match(sql,/create or replace function public\.el_pvp_join\(p_code text\)/);
 assert.match(sql,/if v_room\.owner_seen_at<now\(\)-interval '30 seconds' then/);
 assert.match(sql,/owner_seen_at=now\(\),opponent_seen_at=now\(\),updated_at=now\(\)/);
 assert.match(sql,/create or replace function public\.el_pvp_heartbeat\(p_room uuid\)/);
 assert.match(sql,/v_state:=public\.el_pvp_room_state\(p_room\)/);
 assert.match(sql,/revoke execute on function public\.el_pvp_heartbeat\(uuid\) from public,anon/);
 assert.match(read('pvp-net-v138.js'),/async heartbeat\(id\)/);
 const client=read('pvp-online-v138.js');
 assert.match(client,/Date\.now\(\)-lastBeatAt>=5000/);
 assert.doesNotMatch(client,/if\(!root\.document\?\.hidden&&typeof netClient\(\)\.heartbeat/);
});

test('PvP: forfeiting a room and opponent deletion both restore the normal game',async()=>{
 const elements=new Map(),local=new Map(),session=new Map(),intervals=[],left=[],notices=[];
 let exits=0,roomNumber=0,beats=0,timeoutSimulation=false;
 const room=()=>({id:'room-'+(++roomNumber),code:'ABCD1234',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest',owner_name:'Owner',opponent_name:'Guest'});
 let activeRoom;
 class FakeNet{
  constructor(){this.userId='owner';this.session=null;}
  configured(){return true;}
  async create(){activeRoom=room();return activeRoom;}
  async state(){if(timeoutSimulation)return activeRoom;const error=new Error('PVP_ROOM_CLOSED (404)');error.code='P0002';throw error;}
  async heartbeat(){beats++;return timeoutSimulation?{id:activeRoom.id,status:'closed',winner_id:'owner',close_reason:'timeout'}:{status:'ok'};}
  async leave(id){left.push(id);return {status:'closed'};}
  async leaderboard(){return [];}
 }
 const storage=m=>({getItem:key=>m.get(key)||null,setItem:(key,v)=>m.set(key,v),removeItem:key=>m.delete(key)});
 const el=()=>({textContent:'',innerHTML:'',value:'',disabled:false,appendChild(){},classList:{toggle(){},add(){},remove(){}}});
 const win={localStorage:storage(local),sessionStorage:storage(session),document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);},createElement:el},EL_SUPABASE_CONFIG:{},EL_PVP_NET_V138:{PvpNet:FakeNet},EL_UI_V137:{confirmation:({onConfirm})=>onConfirm()},setInterval(fn){intervals.push(fn);return intervals.length;},clearInterval(){},addEventListener(){},navigator:{clipboard:{writeText(){}}},console};
 win.window=win;vm.runInNewContext(read('pvp-online-v138.js'),win);
 win.EL_PVP_ONLINE_V138.mount({active:()=>true,playerName:()=> 'Owner',exit:()=>{exits++;},notify:s=>notices.push(s),waitReady(){},syncRoomState(){}});
 const tick=()=>new Promise(resolve=>setImmediate(resolve));
 elements.get('pvpCreate').onclick();await tick();await tick();
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom().id,'room-1');
 elements.get('pvpLeave').onclick();await tick();await tick();
 assert.deepEqual(left,['room-1']);assert.equal(exits,1);
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom(),null);
 assert.equal(session.has('el_pvp_last_room_v138'),false);
 elements.get('pvpCreate').onclick();await tick();await tick();
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom().id,'room-2');
 await intervals.at(-1)();await tick();await tick();
 assert.equal(exits,2);
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom(),null);
 assert.match(notices.at(-1),/Phòng PvP đã đóng/);
 elements.get('pvpCreate').onclick();await tick();await tick();
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom().id,'room-3');
 timeoutSimulation=true;
 win.document.hidden=true; // Background gameplay must still send live heartbeats.
 intervals.at(-1)();await tick();await tick();
 assert.ok(beats>=1);
 assert.equal(exits,3);
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom(),null);
 assert.match(notices.at(-1),/Bạn thắng do bỏ trận/);
});

test('PvP: reloading a previously used browser does not force the player into the old room',async()=>{
 const local=new Map(),session=new Map(),elements=new Map();let stateReads=0,enters=0;
 local.set('el_pvp_device_identity_v1381',JSON.stringify({name:'Alpha',userId:'owner'}));
 session.set('el_pvp_last_room_v138','previous-room');
 session.set('el_pvp_game_v138','old-game-save');
 const store=map=>({getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});
 const el=()=>({textContent:'',innerHTML:'',appendChild(){},classList:{toggle(){},add(){},remove(){}}});
 class FakeNet{
  constructor(){this.userId='owner';this.session={access_token:'old-session'};}
  configured(){return true;}
  async currentUser(){return {id:'owner'};}
  async profile(){return {display_name:'Alpha'};}
  async state(){stateReads++;return {id:'previous-room',status:'battle'};}
 }
 const win={localStorage:store(local),sessionStorage:store(session),document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);},createElement:el},EL_PVP_NET_V138:{PvpNet:FakeNet},EL_SUPABASE_CONFIG:{},setInterval:()=>1,clearInterval(){},addEventListener(){},console};
 win.window=win;vm.runInNewContext(read('pvp-online-v138.js'),win);
 win.EL_PVP_ONLINE_V138.mount({active:()=>false,playerName:()=> 'Alpha',enter(){enters++;}});
 await new Promise(setImmediate);
 assert.equal(stateReads,0);
 assert.equal(enters,0);
 assert.equal(win.EL_PVP_ONLINE_V138.getRoom(),null);
 assert.equal(session.has('el_pvp_last_room_v138'),false);
 assert.equal(session.has('el_pvp_game_v138'),false);
});

test('V13.8.2: host and guest can trigger the next-wave RPC from the arena after a server result',()=>{
 for(const userId of ['player-a','player-b']){
  const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138,calls=[];
  const state={id:'room-123',status:'playing',wave:3,owner_id:'player-a',opponent_id:'player-b',owner_hearts:8,opponent_hearts:9};
  const result={wave:3,winner_id:'player-a',owner_team:[{type:'swordsman',stars:0,c:2,r:4,items:{}}],opponent_team:[{type:'swordsman',stars:0,c:2,r:4,items:{}}]};
  const ended={...state,status:'result',last_result:result,owner_next:false,opponent_next:false};
  w.EL_PVP_ONLINE_V138={getUserId:()=>userId,getRoom:()=>ended,next:()=>calls.push('next'),ready:()=>calls.push('ready')};
  bridge.enter(state,userId);
  bridge.showServerResult(result,ended,userId);
  w.__v138.finish('blue');
  assert.equal(w.__v138.game().phase,'result',userId);
  w.__v138.startBattle();assert.deepEqual(calls,['next'],userId);
  const voted=userId==='player-a'?{...ended,owner_next:true}:{...ended,opponent_next:true};
  bridge.syncRoomState(voted);
  assert.equal(w.document.getElementById('battleBtn').disabled,true,userId);
  assert.match(w.document.getElementById('battleBtn').textContent,/CHỜ ĐỐI THỦ/,userId);
 }
});

test('V13.8.2: both PvP room roles have independent next buttons, waiting states and server calls',async()=>{
 for(const userId of ['player-a','player-b']){
  const elements=new Map(),kv=new Map(),calls=[];
  const name=userId==='player-a'?'Người chủ':'Người khách';
  kv.set('el_pvp_device_identity_v1381',JSON.stringify({userId,name}));
  const store={getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)};
  const state={id:'room-123',code:'ABCD1234',status:'result',wave:3,owner_id:'player-a',opponent_id:'player-b',owner_name:'Người chủ',opponent_name:'Người khách',owner_next:false,opponent_next:false,owner_hearts:9,opponent_hearts:8,last_result:{wave:3,winner_id:'player-a'}};
  class FakeNet{
   constructor(){this.userId=userId;this.session={access_token:'stub'};}
   configured(){return true;}
   async currentUser(){return {id:userId};}
   async profile(){return {user_id:userId,display_name:name};}
   async leaderboard(){return [];}
   async create(){return state;}
   async next(){calls.push(userId);return userId==='player-a'?{...state,owner_next:true}:{...state,opponent_next:true};}
  }
  function el(){return {textContent:'',disabled:false,innerHTML:'',value:'',appendChild(){},classList:{hidden:false,toggle(cls,off){if(cls==='hidden')this.hidden=off;},add(){},remove(){}}};}
  const root={localStorage:store,sessionStorage:store,document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);},createElement:el},EL_SUPABASE_CONFIG:{},EL_PVP_NET_V138:{PvpNet:FakeNet},setInterval:()=>1,clearInterval(){},navigator:{clipboard:{writeText(){}}},console};
  root.window=root;vm.runInNewContext(read('pvp-online-v138.js'),root);
  root.EL_PVP_ONLINE_V138.mount({active:()=>true,playerName:()=>name,showServerResult(){},syncRoomState(){}});
  await new Promise(setImmediate);
  elements.get('pvpCreate').onclick();await new Promise(setImmediate);
  const next=elements.get('pvpNext');
  assert.equal(next.classList.hidden,false,userId);
  assert.equal(next.disabled,false,userId);
  next.onclick();await new Promise(setImmediate);
  assert.deepEqual(calls,[userId]);
  assert.equal(next.disabled,true,userId);
  assert.match(next.textContent,/CHỜ ĐỐI THỦ/,userId);
 }
});

test('V13.9: real HP consensus schema replaces power voting, validates both players and allows draws',()=>{
 const sql=read('supabase/migrations/20261105_eternal_legion_pvp_hp_consensus.sql');
 assert.match(sql,/create or replace function public\.el_pvp_report\(p_room uuid,p_self_alive integer,p_enemy_alive integer\)/);
 assert.match(sql,/status='battle',battle_started_at=now\(\)/);
 assert.match(sql,/p_self_alive>0 and p_enemy_alive>0 then raise exception/);
 assert.match(sql,/v_conflict:=v_owner_outcome<>v_opponent_outcome/);
 assert.match(sql,/v_draw:=not v_conflict and v_owner_outcome='draw'/);
 assert.match(sql,/when v_conflict then 'conflict'/);
 assert.match(sql,/when v_loser=v_room\.owner_id and v_room\.owner_hearts<=1 then 'finished'/);
 assert.match(sql,/status in \('playing','battle','result','conflict'\)/);
 assert.match(sql,/grant execute on function public\.el_pvp_report\(uuid,integer,integer\) to authenticated/);
 assert.doesNotMatch(read('app.js'),/stageView\.t>=12\)finish\(/);
 assert.match(read('app.js'),/const blueHeroes=blue\.filter\(x=>!x\.isSummon\)/);
});

test('V13.9: mirrored host/guest fights reach compatible living-hero results',()=>{
 const a=boot(),b=boot();const reportsA=[],reportsB=[];
 const state={id:'room-sync',code:'AAAABBBB',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest',owner_hearts:10,opponent_hearts:10};
 a.w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner',report:(self,enemy)=>reportsA.push([self,enemy])};
 b.w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest',report:(self,enemy)=>reportsB.push([self,enemy])};
 a.w.EL_PVP_BRIDGE_V138.enter(state,'owner');b.w.EL_PVP_BRIDGE_V138.enter(state,'guest');
 const battle={...state,status:'battle',battle_started_at:'2026-11-05T01:00:00Z',owner_team:a.w.EL_PVP_BRIDGE_V138.snapshot().team,opponent_team:b.w.EL_PVP_BRIDGE_V138.snapshot().team};
 a.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'owner');
 b.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'guest');
 for(let i=0;i<5500&&(a.w.__v138.game().phase==='battle'||b.w.__v138.game().phase==='battle');i++){
  if(a.w.__v138.game().phase==='battle')a.w.__v138.battleStepV114(.025);
  if(b.w.__v138.game().phase==='battle')b.w.__v138.battleStepV114(.025);
 }
 assert.equal(a.w.__v138.game().phase,'review');assert.equal(b.w.__v138.game().phase,'review');
 assert.equal(reportsA.length,1);assert.equal(reportsB.length,1);
 // Reports are from the local blue side, so the guest's orientation is inverted.
 assert.equal(reportsA[0][0]>0,reportsB[0][1]>0,'owner alive?');
 assert.equal(reportsA[0][1]>0,reportsB[0][0]>0,'guest alive?');
});

test('V13.9: mirrored outcomes agree for tanks, assassins, support, summoners and upgraded gear',()=>{
 const scenarios=[
  [['swordsman','shieldwarden'],['berserker','crossbow-sentinel']],
  [['dawn-cleric','standard-bearer','grove-warden','chrono-sage'],['shadowblade','pathfinder','alchemist','moon-duelist']],
  [['beastkeeper','bonecaller','mechanist','spirit-falconer'],['storm-caller','bombardier','flame-templar','tide-sorceress']],
  [['stone-golem','swarm-binder','sun-lancer','night-reaper'],['frost-weaver','ember-adept','void-arcanist','falcon-sniper']],
 ];
 for(const [scenarioIndex,[ownerTypes,guestTypes]] of scenarios.entries()){
  const a=boot(),b=boot(),ra=[],rb=[];
  const base={id:'mirror-'+scenarioIndex,code:'PVPTEST'+scenarioIndex,status:'playing',wave:2,owner_id:'owner',opponent_id:'guest',owner_hearts:10,opponent_hearts:10};
  a.w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner',report:(self,enemy)=>ra.push([self,enemy])};
  b.w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest',report:(self,enemy)=>rb.push([self,enemy])};
  a.w.EL_PVP_BRIDGE_V138.enter(base,'owner');b.w.EL_PVP_BRIDGE_V138.enter(base,'guest');
  for(const [w,types] of [[a.w,ownerTypes],[b.w,guestTypes]]){
   const units=types.map((type,i)=>{const u=w.__v138.makeUnit(type,1+i,2+i*3);
    u.stars=scenarioIndex===3?1:0;
    if(scenarioIndex===3)u.items.weapon=w.__v138.ITEM['bronze-sword'];
    return u;});
   w.__v138.game().units=units;w.__v138.game().selected=units[0].uid;
  }
  const battle={...base,status:'battle',battle_started_at:'2026-11-05T02:00:00Z',owner_team:a.w.EL_PVP_BRIDGE_V138.snapshot().team,opponent_team:b.w.EL_PVP_BRIDGE_V138.snapshot().team};
  a.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'owner');b.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'guest');
  for(let i=0;i<8000&&(a.w.__v138.game().phase==='battle'||b.w.__v138.game().phase==='battle');i++){
   if(a.w.__v138.game().phase==='battle')a.w.__v138.battleStepV114(.025);
   if(b.w.__v138.game().phase==='battle')b.w.__v138.battleStepV114(.025);
  }
  assert.equal(ra.length,1,`owner report in scenario ${scenarioIndex}`);
  assert.equal(rb.length,1,`guest report in scenario ${scenarioIndex}`);
  assert.equal(ra[0][0]>0,rb[0][1]>0,`owner survivor consensus ${scenarioIndex}: ${ra} vs ${rb}`);
  assert.equal(ra[0][1]>0,rb[0][0]>0,`guest survivor consensus ${scenarioIndex}: ${ra} vs ${rb}`);
 }
});

test('V13.9: server fight starts before any winner, and two-sided survivor reports reveal verdict',async()=>{
 for(const userId of ['owner','guest']){
  const elements=new Map(),kv=new Map(),calls=[],name=userId==='owner'?'Chủ':'Khách';
  kv.set('el_pvp_device_identity_v1381',JSON.stringify({userId,name}));
  const storage={getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)};
  const battle={id:'r1',code:'ROOM5678',status:'battle',wave:2,battle_started_at:'2026-11-05T03:00:00Z',owner_id:'owner',opponent_id:'guest',owner_ready:true,opponent_ready:true,owner_reported:false,opponent_reported:false,owner_team:[{type:'swordsman',stars:0,c:3,r:4,items:{}}],opponent_team:[{type:'shieldwarden',stars:0,c:4,r:5,items:{}}],owner_hearts:10,opponent_hearts:10};
  class FakeNet{
   constructor(){this.userId=userId;this.session={access_token:'stub'};}
   configured(){return true;}
   async currentUser(){return {id:userId};}
   async profile(){return {display_name:name};}
   async leaderboard(){return [];}
   async create(){return battle;}
   async report(id,self,enemy){calls.push([id,self,enemy]);return {...battle,status:'result',last_result:{wave:2,winner_id:self?'owner':'guest'}};}
  }
  const element=()=>({textContent:'',disabled:false,innerHTML:'',value:'',appendChild(){},classList:{toggle(){},add(){},remove(){}}});
  const root={localStorage:storage,sessionStorage:storage,document:{getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},createElement:element},EL_SUPABASE_CONFIG:{},EL_PVP_NET_V138:{PvpNet:FakeNet},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,console};root.window=root;
  vm.runInNewContext(read('pvp-online-v138.js'),root);
  const started=[],verified=[];
  root.EL_PVP_ONLINE_V138.mount({active:()=>true,playerName:()=>name,startLiveBattle:s=>started.push(s.status),showServerResult:r=>verified.push(r.winner_id),syncRoomState(){}});
  await new Promise(setImmediate);elements.get('pvpCreate').onclick();await new Promise(setImmediate);
  assert.deepEqual(started,['battle'],userId);assert.deepEqual(verified,[],userId);
  await root.EL_PVP_ONLINE_V138.report(2,0);await new Promise(setImmediate);
  assert.deepEqual(calls,[['r1',2,0]]);assert.equal(verified.length,1,userId);
 }
});

test('V13.9: only main heroes count; a live summon cannot prevent elimination',()=>{
 const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138,reports=[];
 w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner',report:(self,enemy)=>reports.push([self,enemy])};
 const state={id:'summon-rule',code:'SUMMON01',wave:1,status:'playing',owner_id:'owner',opponent_id:'guest',owner_hearts:10,opponent_hearts:10};
 bridge.enter(state,'owner');
 const battle={...state,status:'battle',battle_started_at:'2026-11-05T04:00:00Z',owner_team:bridge.snapshot().team,opponent_team:[{type:'beastkeeper',stars:0,c:5,r:8,items:{}}]};
 bridge.startLiveBattle(battle,'owner');
 const summoned=w.__v138.stage().entities.find(u=>u.team==='red'&&u.isSummon);
 assert.ok(summoned&&summoned.hp>0,'summoned wolf is initially alive');
 for(const hero of w.__v138.stage().entities.filter(u=>u.team==='red'&&!u.isSummon))hero.hp=0;
 w.__v138.finish('blue');
 assert.equal(w.__v138.game().phase,'review');
 assert.equal(summoned.hp,0,'living summon despawns with its last main hero');
 assert.equal(reports.length,1);assert.equal(reports[0][1],0);
});

test('V13.9: a draw is displayed without falsely naming a winner',()=>{
 const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138;
 w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner'};
 const state={id:'draw-1',code:'DRAW0001',wave:2,status:'result',owner_id:'owner',opponent_id:'guest',owner_hearts:7,opponent_hearts:8};
 bridge.enter(state,'owner');
 bridge.showServerResult({wave:2,winner_id:null,draw:true,conflict:false},state,'owner');
 assert.equal(w.__v138.game().phase,'result');
 assert.match(w.document.getElementById('arenaMessage').innerHTML,/HÒA/);
 assert.match(w.document.getElementById('arenaMessage').innerHTML,/Bạn 7 \/ 10/);
 assert.equal(w.__v138.stage().roundWinner,null);
});

test('V13.9: a refreshed guest reconstructs the exact Supabase-locked squad',()=>{
 const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138;
 w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest'};
 const state={id:'resume-1',code:'RESUME01',wave:3,status:'playing',owner_id:'owner',opponent_id:'guest',owner_hearts:6,opponent_hearts:9};
 bridge.enter(state,'guest');
 const locked=[{type:'frost-weaver',stars:1,c:1,r:8,items:{weapon:'bronze-sword',armor:null,charm:null}}];
 const battle={...state,status:'battle',battle_started_at:'2026-11-05T05:00:00Z',owner_team:[{type:'swordsman',stars:0,c:3,r:3,items:{}}],opponent_team:locked};
 bridge.startLiveBattle(battle,'guest');
 const rebuilt=bridge.snapshot().team;
 assert.equal(rebuilt.length,1);assert.equal(rebuilt[0].type,'frost-weaver');
 assert.equal(rebuilt[0].stars,1);assert.equal(rebuilt[0].items.weapon,'bronze-sword');
});

test('V13.8.4: PvP combat advances in an occluded Chrome tab without animation frames',()=>{
 const a=boot(),b=boot(),reportsA=[],reportsB=[];
 const state={id:'hidden-tab-room',code:'BGTEST01',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest',owner_hearts:10,opponent_hearts:10};
 a.w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner',report:(own,enemy)=>reportsA.push([own,enemy])};
 b.w.EL_PVP_ONLINE_V138={getUserId:()=> 'guest',report:(own,enemy)=>reportsB.push([own,enemy])};
 a.w.EL_PVP_BRIDGE_V138.enter(state,'owner');b.w.EL_PVP_BRIDGE_V138.enter(state,'guest');
 const battle={...state,status:'battle',battle_started_at:'2026-11-05T06:00:00Z',owner_team:a.w.EL_PVP_BRIDGE_V138.snapshot().team,opponent_team:b.w.EL_PVP_BRIDGE_V138.snapshot().team};
 a.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'owner');b.w.EL_PVP_BRIDGE_V138.startLiveBattle(battle,'guest');
 const backgroundInterval=a.intervals.find(timer=>timer.ms===250);
 assert.ok(backgroundInterval,'backup PvP simulation timer is installed');
 a.w.document.hidden=true;
 for(const t of [31000,61000,91000,121000,151000]){
  if(a.w.__v138.game().phase==='battle'){a.w.performance.now=()=>t;backgroundInterval.fn();}
  if(b.w.__v138.game().phase==='battle')b.w.__v138.advancePvpCombatClock(t);
 }
 assert.equal(a.w.__v138.game().phase,'review','hidden player must finish combat');
 assert.equal(b.w.__v138.game().phase,'review','foreground player must finish combat');
 assert.equal(reportsA.length,1,'hidden player reports actual survivors');
 assert.equal(reportsB.length,1,'foreground player reports actual survivors');
 assert.equal(reportsA[0][0]>0,reportsB[0][1]>0,'owner survival agrees');
 assert.equal(reportsA[0][1]>0,reportsB[0][0]>0,'guest survival agrees');
});

test('V13.8.4: 2× speed is impossible in PvP and preserved for solo mode',()=>{
 const {w}=boot(),bridge=w.EL_PVP_BRIDGE_V138;
 w.__v138.game().speed=2;
 const state={id:'speed-lock',code:'SPEED001',status:'playing',wave:1,owner_id:'owner',opponent_id:'guest',owner_hearts:10,opponent_hearts:10};
 w.EL_PVP_ONLINE_V138={getUserId:()=> 'owner'};
 bridge.enter(state,'owner');
 const button=w.document.getElementById('speedBtn');
 assert.equal(w.__v138.game().speed,1);
 assert.equal(button.disabled,true);
 assert.equal(button.textContent,'1×');
 button.onclick();assert.equal(w.__v138.game().speed,1,'click cannot enable 2×');
 bridge.exit();
 assert.equal(w.__v138.game().speed,2,'original solo setting is restored');
 assert.equal(button.disabled,false);
 button.onclick();assert.equal(w.__v138.game().speed,1,'solo can still switch speed');
 assert.match(read('pvp-v138.css'),/#speedBtn\.pvp-locked\{display:none!important\}/);
});
