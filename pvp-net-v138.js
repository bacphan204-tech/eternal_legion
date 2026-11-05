/* V13.8.1 Device identity: silent Supabase anonymous sign-in, no email/password UI.
 * All room writes are atomic authenticated RPCs, not directly editable tables. */
((root)=>{'use strict';
 class PvpNet{
  constructor(config=root.EL_SUPABASE_CONFIG||{},options={}){
   this.url=String(config.url||'').replace(/\/+$/,'');
   this.key=String(config.publishableKey||config.anonKey||'');
   this.storage=options.storage||root.localStorage;
   this.fetcher=options.fetcher||root.fetch?.bind(root);
   this.sessionKey='eternal_legion_pvp_auth_v138';
   this.session=null;
   try{this.session=JSON.parse(this.storage?.getItem(this.sessionKey)||'null')}catch(_){this.session=null}
  }
  configured(){return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(this.url)&&!!this.key&&!this.key.startsWith('sb_secret_')&&!this.key.includes('service_role')}
  get userId(){return this.session?.user?.id||null}
  saveSession(s){this.session=s&&s.access_token?{...s,expires_at:Math.floor(Date.now()/1000)+Number(s.expires_in||3600)}:null;
   try{if(this.session)this.storage?.setItem(this.sessionKey,JSON.stringify(this.session));else this.storage?.removeItem(this.sessionKey)}catch(_){}}
  async request(path,{method='GET',body=null,authenticated=true,retry=true}={}){
   if(!this.configured())throw new Error('Chưa cấu hình URL và publishable key của Supabase.');
   if(!this.fetcher)throw new Error('Trình duyệt không hỗ trợ kết nối mạng.');
   if(authenticated&&(!this.session?.access_token))throw new Error('Không tìm thấy hồ sơ PvP trên thiết bị.');
   if(authenticated&&retry&&this.session?.expires_at&&Date.now()/1000>this.session.expires_at-30)await this.refresh();
   const headers={'apikey':this.key,'Content-Type':'application/json'};
   if(authenticated)headers.Authorization='Bearer '+this.session.access_token;
   const response=await this.fetcher(this.url+path,{method,headers,body:body===null?undefined:JSON.stringify(body)});
   let data;const value=await response.text();try{data=value?JSON.parse(value):null}catch{data=value}
   if(response.status===401&&authenticated&&retry&&this.session?.refresh_token){await this.refresh();return this.request(path,{method,body,authenticated,retry:false});}
   if(!response.ok){let reason=data?.message||data?.msg||data?.error_description||data?.error||data?.hint||'Lỗi Supabase';const error=new Error(String(reason)+' ('+response.status+')');error.code=data?.code||'';error.httpStatus=response.status;throw error;}
   return data;
  }
  async signInAnonymously(){
   // Supabase Auth anonymous signup endpoint: the returned refresh token
   // stays in this browser and is never exposed as a user-facing credential.
   const session=await this.request('/auth/v1/signup',{method:'POST',body:{data:{}},authenticated:false});
   if(!session?.access_token||!session?.refresh_token||!session?.user?.id)throw new Error('Supabase chưa cho phép tài khoản ẩn danh. Hãy bật Anonymous Sign-Ins trong Authentication.');
   this.saveSession(session);return session;
  }
  async refresh(){const refreshToken=this.session?.refresh_token;if(!refreshToken)throw new Error('Phiên đăng nhập đã hết hạn.');
   try{const next=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refreshToken},authenticated:false,retry:false});this.saveSession(next);return next;}
   catch(e){this.saveSession(null);throw e;}}
  async currentUser(){if(!this.session)return null;try{const user=await this.request('/auth/v1/user');if(user?.id&&this.session)this.session.user=user;return user;}catch(e){if(/401/.test(e.message))this.saveSession(null);throw e;}}
  // Deliberately no sign-out method: a device-bound guest cannot sign back in
  // after deleting its only local refresh token.
  async setName(name){return this.rpc('el_pvp_set_name',{p_name:name});}
  async profile(){const uid=this.userId;if(!uid)return null;const list=await this.request('/rest/v1/el_profiles?select=display_name&user_id=eq.'+encodeURIComponent(uid)+'&limit=1');return list?.[0]||null;}
  async rpc(name,args={}){return this.request('/rest/v1/rpc/'+name,{method:'POST',body:args});}
  async create(){return this.rpc('el_pvp_create');}
  async join(code){return this.rpc('el_pvp_join',{p_code:String(code).trim().toUpperCase()});}
  async state(id){return this.rpc('el_pvp_room_state',{p_room:id});}
  async heartbeat(id){return this.rpc('el_pvp_heartbeat',{p_room:id});}
  async submit(id,team,spent){return this.rpc('el_pvp_submit',{p_room:id,p_team:team,p_spent:spent});}
  async report(id,selfAlive,enemyAlive){return this.rpc('el_pvp_report',{p_room:id,p_self_alive:selfAlive,p_enemy_alive:enemyAlive});}
  async next(id){return this.rpc('el_pvp_next',{p_room:id});}
  async leave(id){return this.rpc('el_pvp_leave',{p_room:id});}
  async deleteProfile(){return this.rpc('el_pvp_delete_profile');}
  async leaderboard(){return this.request('/rest/v1/el_pvp_rankings?select=user_id,wins,losses,points,el_profiles(display_name)&order=points.desc,wins.desc&limit=25');}
 }
 root.EL_PVP_NET_V138=Object.freeze({PvpNet});
 if(typeof module!=='undefined'&&module.exports)module.exports=root.EL_PVP_NET_V138;
})(typeof window!=='undefined'?window:globalThis);
