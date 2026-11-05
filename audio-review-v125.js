(()=>{'use strict';
const groups=[
 {title:'SHOP · DOANH TRẠI · XƯỞNG RÈN',items:[
 ['BUY','Mua tướng / trang bị · tiếng vàng kim loại'],
 ['REROLL','Làm mới shop · thẻ bài lật'],
 ['EQUIP','Mặc đồ · cài giáp thép'],
 ['UNEQUIP','Tháo đồ · gỡ khóa giáp'],
 ['FORGE','Rèn đồ · búa đập, tia lửa'],
 ['MERGE','Hợp nhất · hai luồng năng lượng giao hòa'],
 ['DEPLOY','Tướng ra sân · thiết giáp chạm đất'],
 ['RECALL','Thu hồi tướng · lướt về doanh trại']]},
 {title:'TRẬN CHIẾN · THẮNG · THUA',items:[
 ['START','Bắt đầu trận · trống và kèn chiến'],
 ['VICTORY','Chiến thắng · đoạn khải hoàn'],
 ['DEFEAT','Thất bại · kèn trầm, trống lắng']]},
 {title:'KỸ NĂNG, VŨ KHÍ VÀ LINH THÚ',items:[
 ['SWORD','Kiếm chém · lưỡi thép lướt'],
 ['BOW','Cung bắn · bật dây và mũi tên'],
 ['ARROW_HIT','Tên trúng giáp / mục tiêu'],
 ['FIRE_CAST','Hỏa thuật · tụ lực rồi phóng'],
 ['FIRE_BOOM','Quả cầu lửa phát nổ'],
 ['ICE','Băng thuật · kết tinh và vỡ'],
 ['LIGHTNING','Lôi thuật · điện giật và sấm'],
 ['WATER','Thủy triều · sóng cuộn và va chạm'],
 ['SHADOW','Hư không · hút và xoáy bóng'],
 ['POISON','Độc thuật · khí phun và bình vỡ'],
 ['HEAL','Hồi máu · ánh sáng hồi phục'],
 ['SHIELD','Khiên bảo hộ · màn chắn kích hoạt'],
 ['TIME','Buff thời gian · cơ cấu đồng hồ'],
 ['CANNON','Pháo cơ giới · nổ và giật nòng'],
 ['LASER','Mắt cơ giới · tia quét'],
 ['WOLF_BITE','Sói tấn công · gầm và cắn'],
 ['WOLF_HOWL','Sói hú trong chiến trận'],
 ['WINGS','Ưng linh · cánh quạt gió'],
 ['SUMMON','Triệu hồi linh thú · mở pháp trận'],
 ['DEATH','Tướng gục · giáp và thân chạm đất'],
 ['PET_FADE','Linh thú tan biến'],
 ['HIT','Đòn đánh trúng · va chạm nặng']]},
 {title:'HAI BẢN NHẠC NỀN CÓ GIAI ĐIỆU (120 GIÂY)',items:[
 ['MUSIC-MENU','Nhạc chuẩn bị · dây, sáo, đàn gảy, trống trầm'],
 ['MUSIC-BATTLE','Nhạc chiến đấu · kèn, dây, nhịp trống chiến']]}
];
const $=id=>document.getElementById(id);
const APPROVED=['ARROW_HIT','BOW','BUY','CANNON','DEPLOY','EQUIP','FIRE_BOOM','FORGE','HIT','ICE','LASER','LIGHTNING','MUSIC-BATTLE','MUSIC-MENU','RECALL','REROLL','SUMMON','SWORD','UNEQUIP','WATER','WINGS'];
const previouslySaved=(()=>{try{return JSON.parse(localStorage.getItem('el_v126_picks')||'null')}catch(_){return null}})();
const selected=new Set(Array.isArray(previouslySaved)?previouslySaved:APPROVED);
let current=null,currentId='';
function stop(){if(current){current.pause();current.currentTime=0;current=null;currentId=''}document.querySelectorAll('.sound').forEach(el=>el.classList.remove('playing'));$('now').textContent=''}
function update(){document.querySelectorAll('.sound').forEach(row=>{const on=selected.has(row.dataset.id);row.classList.toggle('selected',on);row.querySelector('input').checked=on});$('selectedCount').textContent=selected.size+' / 35 ĐÃ DUYỆT';try{localStorage.setItem('el_v126_picks',JSON.stringify([...selected]))}catch(_){}}
function playSound(id,label,fromMiddle){stop();const player=new Audio('audio-preview-v126/'+id+'.ogg'),music=id.startsWith('MUSIC-');player.volume=Number($(music?'musicVolume':'sfxVolume').value)/100;player.loop=music;player.onended=()=>{if(!music)stop()};player.onerror=()=>{$('now').textContent='Không tải được '+id+'. Hãy chạy npm run dev trong đúng thư mục.'};current=player;currentId=id;document.querySelector(`[data-id="${id}"]`).classList.add('playing');$('now').textContent='ĐANG NGHE '+id+' — '+label;
if(fromMiddle){player.onloadedmetadata=()=>{player.currentTime=Math.min(30,Math.max(0,player.duration-3));player.play().catch(()=>{$('now').textContent='Không thể phát nhạc. Hãy bật loa hoặc kiểm tra trình duyệt.'})}}else player.play().catch(()=>{$('now').textContent='Không thể phát '+id+'. Hãy chạy npm run dev.'});}
const container=$('list');
for(const group of groups){const section=document.createElement('section');section.className='category';const h=document.createElement('h2');h.textContent=group.title;section.appendChild(h);const rows=document.createElement('div');rows.className='cards';
for(const [id,label] of group.items){const music=id.startsWith('MUSIC-'),approved=APPROVED.includes(id);const row=document.createElement('article');row.className='sound';row.dataset.id=id;row.innerHTML=`<div class="sound-text"><b class="id">${id}</b><span>${label}</span><small class="approval-state">${approved?'✓ MÃ ĐÃ DUYỆT · KHÔNG ĐỔI FILE':'✧ ĐÃ LÀM LẠI · CHỜ NGHE DUYỆT'}</small></div><div class="sound-controls"><button type="button" class="preview">▶ NGHE</button>${music?'<button type="button" class="mid">▶ 30s</button>':''}<label><input type="checkbox" aria-label="Duyệt ${id}">DUYỆT</label></div>`;
row.querySelector('.preview').onclick=()=>currentId===id?stop():playSound(id,label,false);row.querySelector('.mid')?.addEventListener('click',()=>playSound(id,label,true));row.querySelector('input').onchange=e=>{if(e.target.checked)selected.add(id);else selected.delete(id);update()};rows.appendChild(row)}section.appendChild(rows);container.appendChild(section)}
$('stop').onclick=stop;
$('copy').onclick=async()=>{const list=[...selected].sort().join(', ');if(!list){$('now').textContent='Chưa có âm thanh nào được duyệt.';return}try{await navigator.clipboard.writeText(list);$('now').textContent='ĐÃ SAO CHÉP: '+list}catch(_){prompt('Danh sách mã:',list)}};
$('clear').onclick=()=>{if(!confirm('Bỏ toàn bộ đánh dấu duyệt?'))return;selected.clear();update()};
for(const id of ['sfxVolume','musicVolume'])$(id).oninput=()=>{const isMusic=id==='musicVolume';$(isMusic?'musicNum':'sfxNum').textContent=$(id).value+'%';if(current&&(currentId.startsWith('MUSIC-')===isMusic))current.volume=Number($(id).value)/100};
update();
})();
