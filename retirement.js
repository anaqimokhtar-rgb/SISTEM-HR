const retISO=x=>{const a=+cfg('UMUR_BERSARA',60),[y,m,d]=x.TARIKH_LAHIR.split('-').map(Number);
const t=cfg('PERATURAN_BERSARA','HARI_LAHIR')==='AKHIR_BULAN'?new Date(Date.UTC(y+a,m,0)):new Date(Date.UTC(y+a,m-1,d));return t.toISOString().slice(0,10)};
const yearsLeft=x=>(new Date(retISO(x))-new Date())/(365.25*864e5);
function remain(iso){const t=new Date(),[y,m,d]=iso.split('-').map(Number);let Y=y-t.getFullYear(),M=m-1-t.getMonth(),D=d-t.getDate();
if(D<0){M--;D+=new Date(y,m-1,0).getDate()}if(M<0){Y--;M+=12}return Y<0?'Telah bersara':`${Y} thn ${M} bln ${D} hari`}
V.retire=el=>{const act=S.d.KAKITANGAN.filter(x=>x.STATUS==='Aktif'&&x.TARIKH_LAHIR);
el.innerHTML=`<p class="text-muted">Umur bersara: ${esc(cfg('UMUR_BERSARA',60))} tahun (boleh diubah di Tetapan).</p><div class="btn-group mb-3">${[1,3,5].map(y=>`<button class="btn btn-outline-primary" data-y="${y}">Dalam ${y} tahun</button>`).join('')}</div><div id="rg"></div><h5 class="mt-4">Hari lahir bulan ini</h5><div class="box" id="bd"></div>`;
const show=y=>grid($('#rg'),act.filter(x=>yearsLeft(x)<=y).map(x=>({...x,BERSARA:retISO(x),BAKI:remain(retISO(x))})).sort((a,b)=>a.BERSARA.localeCompare(b.BERSARA)),
[{k:'NAMA',l:'Nama'},{k:'BAHAGIAN',l:'Bahagian'},{k:'BERSARA',l:'Tarikh bersara',f:x=>fmt(x.BERSARA)},{k:'BAKI',l:'Baki perkhidmatan'}]);
el.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>show(+b.dataset.y));show(1);
const mo=new Date().getMonth()+1,bd=act.filter(x=>+x.TARIKH_LAHIR.split('-')[1]===mo).sort((a,b)=>a.TARIKH_LAHIR.slice(8)-b.TARIKH_LAHIR.slice(8));
$('#bd').innerHTML=bd.map(x=>`<div>${x.TARIKH_LAHIR.slice(8)}/${String(mo).padStart(2,'0')} &mdash; ${esc(x.NAMA)}</div>`).join('')||'Tiada hari lahir bulan ini.'};

V.calendar=el=>{let y=new Date().getFullYear(),m=new Date().getMonth();const act=S.d.KAKITANGAN.filter(x=>x.STATUS==='Aktif'&&x.TARIKH_LAHIR),MN=['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const draw=()=>{const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),ev={},add=(d,t)=>(ev[d]=ev[d]||[]).push(t);
act.forEach(x=>{const b=x.TARIKH_LAHIR.split('-').map(Number);if(b[1]-1===m)add(b[2],`<div class="small text-primary"><i class="bi bi-gift"></i> ${esc(x.NAMA)}</div>`);
const r=retISO(x).split('-').map(Number);if(r[0]===y&&r[1]-1===m)add(r[2],`<div class="small fw-semibold" style="color:#8a6d12"><i class="bi bi-flag"></i> Bersara: ${esc(x.NAMA)}</div>`)});
let c='';for(let i=0;i<first;i++)c+='<div></div>';for(let d=1;d<=days;d++)c+=`<div class="cal-d"><b>${d}</b>${(ev[d]||[]).join('')}</div>`;
el.innerHTML=`<div class="d-flex align-items-center gap-2 mb-3"><button class="btn btn-light" id="pm">&lsaquo;</button><h5 class="m-0">${MN[m]} ${y}</h5><button class="btn btn-light" id="nm">&rsaquo;</button><small class="ms-3 text-muted">Hari lahir (biru) dan tarikh bersara (emas)</small></div><div class="cal">${['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'].map(h=>`<div class="cal-h">${h}</div>`).join('')}${c}</div>`;
$('#pm').onclick=()=>{m--;if(m<0){m=11;y--}draw()};$('#nm').onclick=()=>{m++;if(m>11){m=0;y++}draw()}};draw()};
