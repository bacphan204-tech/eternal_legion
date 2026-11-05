(()=>{'use strict';
const db=window.ELE_CORE;const manifest=window.EL_ART;const button=document.getElementById('galleryBtn');if(!button||!db)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const info=id=>manifest.heroes[id];
const delivered=db.units.filter(u=>info(u.id)).length, approved=db.units.filter(u=>info(u.id)?.status==='approved').length;
button.textContent=`ART ${delivered}/30`;button.title=`${approved} mẫu đã duyệt, ${delivered-approved} preview, ${30-delivered} chờ art riêng`;
button.onclick=()=>{
const modal=document.getElementById('modal'),content=document.getElementById('modalContents');
const cards=db.units.map((u,i)=>{const a=info(u.id);const fn=a?.file||'art_pending_unit.svg';const label=!a?'CHỜ ART RIÊNG':a.status==='approved'?'MẪU ĐÃ DUYỆT':a.batch.toUpperCase()+' · PREVIEW';const src=window.__assetMap?.[fn]||'assets/'+fn;return `<button class="v91-hero-card" data-gallery-id="${esc(u.id)}" title="${esc(a?.qaNote||u.spriteBrief)}"><div class="v91-hero-figure"><img src="${src}" alt="${esc(u.name)}" loading="lazy"></div><strong>${i+1}. ${esc(u.name)}</strong><small class="${a?.status==='preview'?'preview-label':''}">${label}</small></button>`}).join('');
content.innerHTML=`<h2>✦ V11.1 · 30 MẪU LÍNH ĐÃ KHÓA</h2><p><b>${approved}</b> mẫu gốc đã duyệt · <b>${delivered-approved}</b> sprite preview riêng · <b>${30-delivered}</b> chưa có art. Nhấp thẻ để xem hồ sơ và kỹ năng.</p><div class="v91-hero-grid">${cards}</div><p class="v91-gallery-foot">30 mẫu lính đã được duyệt và khóa nguyên ảnh. Chưa có rig 3D hoặc animation chuyên sâu, sẽ bổ sung ở giai đoạn sau.</p>`;
modal.classList.remove('hidden');content.querySelectorAll('[data-gallery-id]').forEach(b=>b.onclick=()=>{modal.classList.add('hidden');window.EternalLegionV9?.openCodex?.(b.dataset.galleryId)})};
})();
