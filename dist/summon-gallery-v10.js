(()=>{'use strict';
const btn=document.getElementById('summonBtn');if(!btn||!window.ELS10)return;
const esc=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const entries=Object.entries(ELS10.DEFS),core=window.ELE_CORE;
btn.onclick=()=>{const cards=entries.map(([id,d])=>{const unit=core.units.find(u=>u.id===id);return `<div class="summon-card"><div class="summon-illustration"><img src="${window.__assetMap?.[d.file]||'assets/'+d.file}" alt="${esc(d.name)}"></div><strong>${esc(d.name)}</strong><small>Chủ nhân: ${esc(unit?.name||id)}</small><p>${esc(d.description)}</p><span>0–4★: 1 con · 5★: 2 con</span></div>`}).join('');
 document.getElementById('modalContents').innerHTML=`<h2>✦ V10 · NGŨ LINH TRIỆU HỒI</h2><p>5 linh thú có máu, đòn đánh và AI riêng. Kích thước trong trận chỉ bằng 1/3 lính chính. Triệu hồi không chiếm 8 ô triển khai, không mang trang bị và không tự triệu hồi thêm.</p><div class="summon-gallery">${cards}</div><p><b>Tăng sức mạnh:</b> 0★ ×1, 1★ ×1,48, 2★ ×1,96, 3★ ×2,44, 4★ ×2,92; 5★ có 2 con, mỗi con ×4,38 (gấp 1,5 lần cấp 4). Khi chết linh thú không hồi sinh trong hiệp.</p>`;
 document.getElementById('modal').classList.remove('hidden')};
})();
