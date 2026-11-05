/* V13.7 UI-only module: native-looking browser dialogs are replaced with
 * diegetic game controls. No unit, combat, economy or storage rules here. */
((root)=>{'use strict';
 const $=id=>document.getElementById(id);
 const MODES=Object.freeze({
  endless:{name:'ENDLESS',subtitle:'Hành trình vô tận',tag:'VÔ TẬN',summary:'Đánh các ải không giới hạn. AI mạnh dần theo ải; thua 10 lần cộng dồn sẽ kết thúc. Thắng nhận vàng, có 10% cơ hội rơi quả cầu.',details:'Bắt đầu với 2 tướng và 2 ô ra sân. Mở tối đa 8 ô bằng vàng. Thua nhận vàng nhưng phải đánh lại chính ải đó với cùng đội AI. Từ ải 8 có thể cường hóa quân và trang bị; thành tích tốt nhất được lưu trong bảng xếp hạng Endless.'},
  pve:{name:'PVE',subtitle:'Thử thách 20 cúp',tag:'20 CHIẾN THẮNG',summary:'Mỗi trận thắng nhận 1 cúp. Đủ 20 cúp đổi 1 huy chương và kết thúc hành trình. Thua 10 trận trước khi đủ cúp thì kết thúc mà không nhận huy chương.',details:'Độ khó AI cao hơn Endless, đội hình kẻ địch thay đổi theo lượt chơi. Thua vẫn nhận vàng và lặp lại ải cũ. Tài nguyên, Shop, đội hình và bảng xếp hạng PvE độc lập với Endless và Boss.'},
  boss:{name:'BOSS',subtitle:'Trùm mỗi 10 ải',tag:'HẠ TRÙM',summary:'Hành trình vô tận, cứ 10 ải gặp 1 Boss khổng lồ với hiệu ứng đặc biệt. Sức mạnh AI mục tiêu cao hơn PvE khoảng 10%.',details:'30 tướng luân phiên làm Boss, phóng lớn 3 lần. Hạ Boss nhận 1 huy hiệu và mở checkpoint ở ải 11, 21, 31... Thua ải thường nhận 50% vàng và thử lại ngay ải đó. Nếu thua Boss hoặc thua quá 5 lần trong cùng chặng 10 ải, đội hình, vàng và trang bị quay về checkpoint đầu chặng. Kỷ lục và huy hiệu vẫn được giữ.'},
  pvp:{name:'PVP',subtitle:'Đối kháng trực tuyến',tag:'HAI NGƯỜI',summary:'Dùng tên đã lưu trên máy. Tạo phòng hoặc nhập mã mời; mỗi bên có 10 tim, thua một ải mất 1 tim.',details:'Hai bên bắt đầu với cùng 2 tướng và 100 vàng. Tự mua, rèn và triển khai đội hình tối đa 8 tướng. Thua liên tiếp 3 ải sẽ nhận thêm 15% vàng ở mỗi ải tiếp theo cho đến khi thắng. Chỉ kết thúc giao tranh khi một bên hết tướng. Rời phòng giữa trận bị xử thua; phòng đóng cho cả hai.'}
 });
 const modeInfo=id=>MODES[id]||MODES.endless;
 const modeInstructions=id=>{const m=modeInfo(id);return `<section class="v137-mode-help"><div class="v137-help-eyebrow">⚔ CHẾ ĐỘ ${m.name} · ${m.tag}</div><h3>${m.subtitle}</h3><p>${m.summary}</p><p>${m.details}</p></section>`;};
 function confirmation({title='XÁC NHẬN',message='',primaryLabel='XÁC NHẬN',danger=false,onConfirm}={}){
  const overlay=$('gameConfirmOverlay'),heading=$('gameConfirmTitle'),body=$('gameConfirmMessage'),yes=$('gameConfirmYes'),no=$('gameConfirmNo');
  if(!overlay||!heading||!body||!yes||!no)return false;
  const previouslyFocused=document.activeElement;
  heading.textContent=title;body.textContent=message;yes.textContent=primaryLabel;
  overlay.classList.toggle('is-danger',!!danger);overlay.classList.remove('hidden');
  const close=()=>{overlay.classList.add('hidden');yes.onclick=null;no.onclick=null;overlay.onclick=null;previouslyFocused?.focus?.();};
  no.onclick=close;
  yes.onclick=()=>{close();if(typeof onConfirm==='function')onConfirm();};
  overlay.onclick=ev=>{if(ev.target===overlay)close();};
  overlay._gameCancel=close;
  yes.focus?.();return true;
 }
 function initModePicker({getMode,selectMode}){
  const picker=$('modePickerBtn'),panel=$('modePickerPanel'),label=$('modePickerValue'),native=$('modeSel');
  if(!picker||!panel||!label)return {refresh(){},guideOnEntry(){},close(){}};
  let guided=false;
  const close=()=>{panel.classList.add('hidden');panel.classList.remove('attention');picker.setAttribute('aria-expanded','false');};
  const refresh=()=>{const id=getMode(),current=modeInfo(id);label.textContent=current.name+' · '+current.subtitle;
   if(native)native.value=id;
   panel.querySelectorAll('[data-mode]').forEach(button=>{const selected=button.dataset.mode===id;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
  };
  const open=(attention=false)=>{refresh();panel.classList.remove('hidden');panel.classList.toggle('attention',attention);picker.setAttribute('aria-expanded','true');};
  picker.onclick=()=>{if(panel.classList.contains('hidden'))open(false);else close();};
  panel.querySelectorAll('[data-mode]').forEach(button=>{button.onclick=()=>{
   const mode=button.dataset.mode;
   if(mode===getMode()||selectMode(mode)!==false){refresh();close();guided=true;}
  };});
  document.addEventListener('pointerdown',ev=>{if(!panel.classList.contains('hidden')&&!picker.contains?.(ev.target)&&!panel.contains?.(ev.target))close();});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){
   const confirmationLayer=$('gameConfirmOverlay');if(confirmationLayer&&!confirmationLayer.classList.contains('hidden')){confirmationLayer._gameCancel?.();ev.stopPropagation?.();return;}
   if(!panel.classList.contains('hidden')){close();picker.focus?.();ev.stopPropagation?.();}
  }});
  refresh();return {refresh,close,guideOnEntry(){if(!guided){open(true);guided=true;}}};
 }
 root.EL_UI_V137=Object.freeze({MODES,modeInstructions,confirmation,initModePicker});
 if(typeof module!=='undefined'&&module.exports)module.exports=root.EL_UI_V137;
})(typeof window!=='undefined'?window:globalThis);
