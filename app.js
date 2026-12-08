const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }
const toastEl = document.getElementById('toast');
let toastTimer;
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600);}
document.getElementById('filterBtn').addEventListener('click',()=>{const p=document.getElementById('filterPanel');p.hidden=!p.hidden;});
document.getElementById('applyFilter').addEventListener('click',()=>{
 const age=document.getElementById('ageFilter').value, city=document.getElementById('cityFilter').value;
 document.querySelectorAll('.profile-card').forEach(card=>{const a=Number(card.dataset.age);let ageOk=true;if(age!=='all'){const [lo,hi]=age.split('-').map(Number);ageOk=a>=lo&&a<=hi;}const cityOk=city==='all'||card.dataset.city===city;card.style.display=ageOk&&cityOk?'':'none';});
 document.getElementById('filterPanel').hidden=true;toast('Filtr qo‘llandi.');
});
document.querySelectorAll('.save-btn').forEach(btn=>btn.addEventListener('click',()=>{btn.classList.toggle('saved');btn.textContent=btn.classList.contains('saved')?'♥ Saqlandi':'♡ Saqlash';toast(btn.classList.contains('saved')?'Profil saqlandi':'Saqlanganlardan olib tashlandi');}));
document.querySelectorAll('.photo-btn').forEach(btn=>btn.addEventListener('click',()=>toast('Rasm so‘rovi yuborish uchun akkaunt va server ulanishi kerak. Demo rejimida so‘rov yuborilmadi.')));
document.querySelector('[data-plan="premium"]').addEventListener('click',()=>toast('Premium: 120 000 so‘m / 1 oy. To‘lov hali ulanmagan.'));
document.getElementById('messagesTab').addEventListener('click',()=>toast('Xabarlar bo‘limi keyingi bosqichda ulanadi.'));
document.getElementById('savedTab').addEventListener('click',()=>toast('Saqlangan profillar shu yerda ko‘rinadi.'));
document.getElementById('profileTab').addEventListener('click',()=>toast('Profil yaratish va tahrirlash keyingi bosqichda ulanadi.'));
document.getElementById('notifications').addEventListener('click',()=>toast('Hozircha yangi bildirishnomalar yo‘q.'));
