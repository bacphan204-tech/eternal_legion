/* Eternal Legion PvP: local identity and two-player combat synchronization. */
((root)=>{'use strict';
 const $=id=>document.getElementById(id);
 const text=(id,value)=>{const e=$(id);if(e)e.textContent=String(value??'');};
 const shown=(id,show)=>$(id)?.classList.toggle('hidden',!show);
 let bridge=null,net=null,room=null,ticker=null,busy=false,polling=false,beatBusy=false,lastBeatAt=0,seenResult='',seenBattle='',reportedWave='',activeRoomId=null,lastState=null;
 const DEVICE_ID_KEY='el_pvp_device_identity_v1381';
 function deviceIdentity(){try{return JSON.parse(root.localStorage?.getItem(DEVICE_ID_KEY)||'null');}catch(_){return null;}}
 function storeIdentity(name,id){root.localStorage?.setItem(DEVICE_ID_KEY,JSON.stringify({name,userId:id}));}
 const isOnline=()=>Boolean(room&&!['cancelled','closed'].includes(room.status));
 const isClosedError=e=>e?.code==='P0002'||/PVP_ROOM_CLOSED/.test(String(e?.message||''));
 const guard=async operation=>{if(busy)return;busy=true;try{await operation()}catch(e){message(e.message||'Không thể kết nối Supabase',true);}finally{busy=false;}};
 function message(s,isError=false){text('pvpStatus',s);$('pvpStatus')?.classList.toggle('error',isError);}
 function netClient(){if(!net)net=new root.EL_PVP_NET_V138.PvpNet(root.EL_SUPABASE_CONFIG);return net;}
 function showPanel(){shown('pvpLayer',true);refreshPanel();}
 function hidePanel(){shown('pvpLayer',false);}
 function refreshPanel(){const configured=netClient().configured(),bound=deviceIdentity(),signed=Boolean(netClient().userId&&bound?.userId===netClient().userId);
  shown('pvpSetup',!configured);shown('pvpIdentityPending',configured&&!signed);shown('pvpLobby',configured&&signed&&!isOnline());shown('pvpRoom',configured&&signed&&isOnline());
  if(!configured)message('Không kết nối được máy chủ PvP.');
  if(signed)text('pvpPlayerName',bound.name);
  if(room){text('pvpRoomCode',room.code);text('pvpRoomWave','ẢI '+room.wave);
   text('pvpRoomVersus',(room.owner_name||'Chủ phòng')+'  VS  '+(room.opponent_name||'Đang chờ người chơi'));
   text('pvpRoomHearts',`♥ ${room.owner_hearts}/10  —  ♥ ${room.opponent_hearts}/10`);
   const owner=room.owner_id===netClient().userId;
   const myNext=owner?room.owner_next:room.opponent_next;
   const otherNext=owner?room.opponent_next:room.owner_next;
   const myStreak=Number(owner?room.owner_loss_streak:room.opponent_loss_streak)||0;
   const status=room.status==='waiting'?'Đang chờ đối thủ vào phòng.':room.status==='playing'?'Chuẩn bị và khóa đội hình.':room.status==='battle'?'Đang giao chiến.':room.status==='conflict'?'Kết quả chưa khớp. Hai bên xác nhận đấu lại, không trừ tim.':room.status==='result'?myNext?(otherNext?'Đang sang ải mới...':'Đã sẵn sàng. Chờ đối thủ.'):otherNext?'Đối thủ đã sẵn sàng. Hãy sang ải tiếp.':'Cả hai cần xác nhận sang ải.':room.status==='finished'?'Trận đấu đã kết thúc.':'Phòng đã đóng.';
   text('pvpRoomStatus',status+(myStreak>=3?' · Đang nhận +15% vàng mỗi ải.':''));
   const nextBtn=$('pvpNext');if(nextBtn){shown('pvpNext',room.status==='result'||room.status==='conflict');nextBtn.disabled=Boolean(myNext);nextBtn.textContent=myNext?'✓ ĐÃ SẴN SÀNG · CHỜ ĐỐI THỦ':room.status==='conflict'?'↻ XÁC NHẬN ĐẤU LẠI ẢI NÀY':'↻ SẴN SÀNG SANG ẢI';}
  }else{shown('pvpNext',false);
  }
 }
 async function refreshRanking(){if(!netClient().userId)return;const list=await netClient().leaderboard();const target=$('pvpRankList');target.innerHTML='';
  if(!list?.length){const empty=document.createElement('p');empty.textContent='Chưa có thành tích PvP trực tuyến.';target.appendChild(empty);return;}
  list.forEach((entry,i)=>{const row=document.createElement('div');row.className='pvp-rank-row';
   const title=document.createElement('strong');title.textContent=(i+1)+'. '+(entry.el_profiles?.display_name||'Chiến binh');
   const points=document.createElement('span');points.textContent=entry.points+' điểm · '+entry.wins+' thắng / '+entry.losses+' thua';
   row.append(title,points);target.appendChild(row);});
 }
 async function ensureDeviceIdentity(){
  const client=netClient(),name=String(bridge?.playerName?.()||'').trim(),bound=deviceIdentity();
  if(name.length<2||name.length>20)throw new Error('Hãy trở về màn hình đầu và nhập tên chiến binh 2–20 ký tự trước khi chơi PvP.');
  if(bound?.name&&bound.name!==name)throw new Error('Tên đã khóa theo hồ sơ trên máy. Nếu mất hồ sơ, hãy liên hệ nhà sản xuất.');
  if(!client.session){
   if(bound?.userId)throw new Error('Mất phiên nhận diện PvP của thiết bị. Không thể lấy lại chỉ bằng tên; hãy liên hệ nhà sản xuất.');
   await client.signInAnonymously();
  }
  const user=await client.currentUser();
  if(!user?.id)throw new Error('Không thể xác minh danh tính PvP trên thiết bị.');
  if(bound?.userId&&bound.userId!==user.id)throw new Error('Mã nhận diện trên thiết bị không khớp. Hãy liên hệ nhà sản xuất.');
  let profile=await client.profile();
  if(!profile)profile=await client.setName(name);
  if(profile.display_name!==name)throw new Error('Tên đã khóa trên máy chủ và không khớp tên ở thiết bị. Hãy liên hệ nhà sản xuất.');
  if(!bound)storeIdentity(name,user.id);
  text('pvpPlayerName',name);return name;
 }
 async function open(){showPanel();if(!netClient().configured())return;
  await guard(async()=>{message('Đang kết nối hồ sơ chiến binh trên thiết bị...');await ensureDeviceIdentity();refreshPanel();await refreshRanking();message('Đã nhận diện '+deviceIdentity().name+'. Tên này được khóa và không có mật khẩu.');});
 }
 function close(){hidePanel();}
 function clearRoom(reason='',notify=false){
  if(ticker)clearInterval(ticker);ticker=null;room=null;activeRoomId=null;lastState=null;lastBeatAt=0;
  seenResult='';seenBattle='';reportedWave='';
  try{sessionStorage.removeItem('el_pvp_last_room_v138');}catch(_){}
  bridge?.exit?.();hidePanel();refreshPanel();
  if(notify&&reason)bridge?.notify?.(reason);
 }
 async function enterRoom(next){if(next?.status==='closed')throw new Error('Phòng đã đóng vì chủ phòng mất kết nối. Hãy tạo phòng khác.');
  room=next;activeRoomId=next.id;lastState=null;seenResult='';seenBattle='';reportedWave='';
  try{sessionStorage.setItem('el_pvp_last_room_v138',activeRoomId);}catch(_){ }
  showPanel();refreshPanel();await consume(next);if(next.status==='playing')hidePanel();schedule();}
 function schedule(){if(ticker)clearInterval(ticker);lastBeatAt=0;ticker=setInterval(()=>{
  if(!activeRoomId||busy)return;
  void poll();
  // Keep PvP connected during hidden-tab combat; inactivity means missed
  // heartbeats, not simply that another window is in the foreground.
  if(typeof netClient().heartbeat==='function'&&!beatBusy&&Date.now()-lastBeatAt>=5000){lastBeatAt=Date.now();void heartbeat();}
 },1250);}
 async function heartbeat(){if(beatBusy||!activeRoomId)return;beatBusy=true;const id=activeRoomId;
  try{const response=await netClient().heartbeat(id);if(id===activeRoomId&&response?.status==='closed')await consume(response);}
  catch(e){if(id===activeRoomId&&isClosedError(e))clearRoom('Phòng PvP đã đóng.',true);}
  finally{beatBusy=false;}
 }
 async function poll(){if(polling||!activeRoomId)return;polling=true;const id=activeRoomId;
  try{const next=await netClient().state(id);if(id===activeRoomId)await consume(next);}
  catch(e){if(id!==activeRoomId)return;if(isClosedError(e)){clearRoom('Phòng PvP đã đóng. Hãy xem bảng xếp hạng để biết kết quả.',true);void refreshRanking().catch(()=>{});}else message(e.message||'Tạm mất kết nối. Đang thử lại...',true);}
  finally{polling=false;}
 }
 async function consume(state){if(!state||state.id!==activeRoomId)return;
  if(state.status==='closed'){
   const won=state.winner_id&&state.winner_id===netClient().userId;
   const reason=state.close_reason==='timeout'?won?'Đối thủ mất kết nối quá lâu. Bạn thắng do bỏ trận.':'Mất kết nối quá lâu. Phòng đã đóng.': 'Phòng PvP đã đóng.';
   clearRoom(reason,true);void refreshRanking().catch(()=>{});return;
  }
  const previous=room;
  if(previous?.updated_at&&state.updated_at&&Date.parse(state.updated_at)<Date.parse(previous.updated_at))return;
  if(Number(state.wave)<Number(previous?.wave||1))return;
  room=state;refreshPanel();bridge?.syncRoomState?.(state);
  if(state.status==='cancelled'||state.status==='closed'){clearRoom('Phòng PvP đã đóng.',true);return;}
  if(state.status==='waiting'){showPanel();return;}
  if(!bridge?.active?.())bridge?.enter?.(state,netClient().userId);
  if(!bridge?.active?.())return;
  const mine=netClient().userId===state.owner_id?'owner':'opponent';
  const myReady=mine==='owner'?state.owner_ready:state.opponent_ready;
  if(state.status==='playing'){
   if(state.wave!==bridge?.round?.())bridge?.advance?.(state);
   else if(previous?.status==='conflict'){bridge?.retry?.(state);seenResult='';seenBattle='';reportedWave='';}
   bridge?.waitReady?.(myReady,state);
   if(state.wave!==previous?.wave)message('Bắt đầu chuẩn bị ải '+state.wave+'.');
   hidePanel();
  }
  if(state.status==='battle'){
   const key=state.id+':'+state.wave+':'+state.battle_started_at;
   if(seenBattle!==key){seenBattle=key;bridge?.startLiveBattle?.(state,netClient().userId);hidePanel();}
   if(mine==='owner'?state.owner_reported:state.opponent_reported)message('Đã ghi nhận trận đấu của bạn. Đang chờ kết quả từ đối thủ...');
  }
  if((state.status==='result'||state.status==='finished'||state.status==='conflict')&&state.last_result?.wave){
   const key=state.id+':'+state.last_result.wave;
   if(seenResult!==key){seenResult=key;bridge?.showServerResult?.(state.last_result,state,netClient().userId);hidePanel();}
   if(state.status==='finished'&&previous?.status!=='finished'){message('Trận PvP kết thúc. Đã cập nhật thành tích.');await refreshRanking();}
  }
  lastState=state;
 }
 async function ready(){if(!room||room.status!=='playing')return message('Hãy vào phòng đang ở giai đoạn chuẩn bị.',true);
  if(!bridge?.active?.())return;
  await guard(async()=>{const snapshot=bridge.snapshot();if(!snapshot.team.length)throw new Error('Triển khai ít nhất một tướng trước khi sẵn sàng.');
   const next=await netClient().submit(room.id,snapshot.team,snapshot.spent);bridge.waitReady(true,next);message('Đã khóa đội hình. Chờ đối thủ.');await consume(next);});
 }
 async function report(selfAlive,enemyAlive){if(!room||room.status!=='battle')return;
  const key=room.id+':'+room.wave+':'+room.battle_started_at;if(reportedWave===key)return;
  if(busy){setTimeout(()=>void report(selfAlive,enemyAlive),500);return;}
  if(!Number.isInteger(selfAlive)||!Number.isInteger(enemyAlive)||selfAlive>8||enemyAlive>8||selfAlive<0||enemyAlive<0||selfAlive&&enemyAlive){
   return message('Không thể báo kết quả khi cả hai bên vẫn còn tướng.',true);
  }
  reportedWave=key;
  await guard(async()=>{try{const state=await netClient().report(room.id,selfAlive,enemyAlive);
   await consume(state);
   if(state.status==='battle')message('Đã ghi nhận số tướng còn sống. Đang đợi đối thủ đánh xong.');
   else if(state.status==='conflict')message('Hai máy mô phỏng khác kết quả. Cả hai phải xác nhận đấu lại ải này.',true);
  }catch(e){reportedWave='';setTimeout(()=>{if(room?.status==='battle')void report(selfAlive,enemyAlive);},2000);throw e;}});
 }
 async function next(){if(!room||!['result','conflict'].includes(room.status))return message('Chưa thể sang ải tiếp theo.',true);
  const mine=netClient().userId===room.owner_id?'owner':'opponent';
  if((mine==='owner'?room.owner_next:room.opponent_next)){showPanel();return message('Bạn đã sẵn sàng. Đang đợi đối thủ bấm sang ải.');}
  await guard(async()=>{const state=await netClient().next(room.id);await consume(state);
   if(state.status==='result')message('Đã sẵn sàng sang ải tiếp theo. Đang đợi đối thủ...');
   else if(state.status==='playing')message('Cả hai đã sẵn sàng. Bắt đầu chuẩn bị ải '+state.wave+'.');
  });
 }
 function leave(onLeft){if(!room){clearRoom();if(typeof onLeft==='function')onLeft();return;}
  root.EL_UI_V137?.confirmation({title:'RỜI TRẬN PVP?',message:'Rời khi đang đấu sẽ bị xử thua. Phòng của cả hai sẽ đóng và bị xóa. Bạn chắc chắn chứ?',primaryLabel:'RỜI PHÒNG',danger:true,onConfirm:()=>void guard(async()=>{
   const id=room.id;
   try{await netClient().leave(id);}catch(e){if(!isClosedError(e))throw e;}
   clearRoom('Đã rời phòng PvP.',true);void refreshRanking().catch(()=>{});
   if(typeof onLeft==='function')onLeft();
  })});
 }
 async function deleteProfile(){
  if(room||activeRoomId)throw new Error('Hãy rời phòng PvP trước khi xóa hồ sơ. Rời trận đang đấu sẽ bị xử thua.');
  if(busy)throw new Error('Đang xử lý yêu cầu PvP. Vui lòng thử lại sau vài giây.');
  const client=netClient(),bound=deviceIdentity();
  if(bound?.userId&&!client.userId)throw new Error('Mất phiên xác minh PvP. Liên hệ hỗ trợ để xóa thành tích trên máy chủ.');
  if(client.userId){
   if(!client.configured())throw new Error('Không kết nối được máy chủ để xóa thành tích PvP.');
   await client.deleteProfile();
  }
  client.saveSession(null);net=null;
  try{root.localStorage?.removeItem(DEVICE_ID_KEY);}catch(_){}
  try{root.sessionStorage?.removeItem('el_pvp_last_room_v138');root.sessionStorage?.removeItem('el_pvp_game_v138');}catch(_){}
  return true;
 }
 function mount(adapter){bridge=adapter;const client=netClient();
  const attach=(id,action)=>{const button=$(id);if(button)button.onclick=action;};
  attach('pvpClose',close);attach('pvpRoomOpen',showPanel);
  attach('pvpCreate',()=>void guard(async()=>{await enterRoom(await client.create());message('Đã tạo phòng. Chia sẻ mã '+room.code+' cho người chơi thứ hai.');}));
  attach('pvpJoin',()=>void guard(async()=>{await enterRoom(await client.join($('pvpJoinCode').value));message('Đã vào phòng. Hai người có thể chuẩn bị đội hình.');}));
  attach('pvpCopy',()=>{if(!room)return;void navigator.clipboard?.writeText(room.code);message('Đã sao chép mã '+room.code);});
  attach('pvpLeave',leave);attach('pvpNext',()=>void next());attach('pvpLeaderboardRefresh',()=>void guard(refreshRanking));
  attach('pvpResume',()=>{if(room?.status==='waiting'){message('Đang chờ người vào phòng.');return;}hidePanel();});
  // Visibility can change without a page close; keep the lease and combat
  // simulation active, and refresh promptly when the player returns.
  root.addEventListener?.('focus',()=>{if(activeRoomId){void heartbeat();void poll();}});
  root.document?.addEventListener?.('visibilitychange',()=>{if(activeRoomId){void heartbeat();if(!root.document.hidden)void poll();}});
  // Never force a fresh page back into a prior PvP room. A disconnected
  // browser forfeits after the server's 30-second missed-heartbeat deadline.
  try{sessionStorage.removeItem('el_pvp_last_room_v138');sessionStorage.removeItem('el_pvp_game_v138');}catch(_){ }
  if(client.configured()&&client.session&&bridge?.playerName?.()){void guard(async()=>{await ensureDeviceIdentity();refreshPanel();});}
 }
 root.EL_PVP_ONLINE_V138=Object.freeze({mount,open,close,ready,report,next,leave,deleteProfile,getRoom:()=>room,getUserId:()=>netClient().userId,configured:()=>netClient().configured()});
})(typeof window!=='undefined'?window:globalThis);
