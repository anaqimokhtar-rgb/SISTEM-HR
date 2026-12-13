const $=s=>document.querySelector(s),V={},S={d:{},ch:[],token:sessionStorage.getItem('t'),role:sessionStorage.getItem('r'),name:sessionStorage.getItem('n'),cur:'dashboard'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>{if(!d)return'';const[y,m,x]=String(d).slice(0,10).split('-');return`${x}/${m}/${y}`};
const RK={Viewer:1,Editor:2,Admin:3},can=r=>(RK[S.role]||0)>=RK[r];
const cfg=(k,def)=>(S.d.TETAPAN.find(x=>x.KUNCI===k)||{}).NILAI||def;
function toast(m,c='success'){const e=document.createElement('div');e.className=`alert alert-${c} shadow`;e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),3500)}
const load=on=>$('#loading').classList.toggle('d-none',!on);
async function api(action,data={}){const u=localStorage.getItem('api');if(!u){toast('URL API belum ditetapkan','danger');throw new Error('no api')}
load(1);try{const r=await fetch(u,{method:'POST',body:JSON.stringify({action,token:S.token,data})});const j=await r.json();
if(!j.ok){if(j.code===401){sessionStorage.clear();location.reload()}throw new Error(j.error||'Ralat')}return j.data}
catch(e){toast(e.message,'danger');throw e}finally{load(0)}}
const logout=()=>{sessionStorage.clear();location.reload()};
async function reload(){const n=['KAKITANGAN','ANUGERAH','BAHAGIAN','JAWATAN_GRED','KATEGORI_ANUGERAH','TETAPAN','SEJARAH_PERKHIDMATAN'];
const r=await Promise.all(n.map(s=>api('list',{sheet:s})));n.forEach((s,i)=>S.d[s]=r[i])}
function go(v){S.cur=v;S.ch.forEach(c=>c.destroy());S.ch=[];document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('active',a.dataset.v===v));
$('#title').textContent=document.querySelector(`[data-v=${v}]`).textContent.trim();$('#main').innerHTML='';V[v]($('#main'))}
async function boot(){document.addEventListener('click',e=>{const a=e.target.closest('a[data-v]');if(a){e.preventDefault();go(a.dataset.v)}});
if(!S.token){$('#login').classList.remove('d-none');const u=localStorage.getItem('api');if(u)$('#url').value=u;
$('#lf').onsubmit=async e=>{e.preventDefault();if($('#url').value)localStorage.setItem('api',$('#url').value.trim());
try{const r=await api('login',{email:$('#em').value,password:$('#pw').value});sessionStorage.setItem('t',r.token);sessionStorage.setItem('r',r.role);sessionStorage.setItem('n',r.name);location.reload()}catch(_){}};return}
$('#app').classList.remove('d-none');$('#who').textContent=`${S.name} (${S.role})`;
document.querySelectorAll('[data-role]').forEach(a=>a.hidden=!can(a.dataset.role));
await reload();$('#org').textContent=cfg('ORGANISASI','Kakitangan & Anugerah');const lg=cfg('LOGO_URL','');
if(/^https:\/\//.test(lg)){$('#logo').src=lg;$('#logo').classList.remove('d-none')}go('dashboard')}
function grid(el,rows,cols,acts=[]){let q='',sk=null,asc=1,p=0;const n=10;
el.innerHTML='<input class="form-control mb-2 no-print" placeholder="Cari...">'+'<div class="table-responsive"></div><div class="d-flex justify-content-between align-items-center no-print"></div>';
const[inp,tb,ft]=el.children;
const draw=()=>{let r=rows.filter(x=>!q||Object.values(x).join(' ').toLowerCase().includes(q));
if(sk)r=[...r].sort((a,b)=>String(a[sk]).localeCompare(String(b[sk]))*asc);
const pg=Math.max(1,Math.ceil(r.length/n));p=Math.min(p,pg-1);const v=r.slice(p*n,p*n+n);tb._v=v;
tb.innerHTML=`<table class="table table-hover align-middle bg-white"><thead><tr>${cols.map(c=>`<th role="button" data-s="${c.k}">${c.l}</th>`).join('')}${acts.length?'<th></th>':''}</tr></thead><tbody>${v.map((x,i)=>`<tr>${cols.map(c=>`<td>${c.f?c.f(x):esc(x[c.k])}</td>`).join('')}${acts.length?`<td class="text-nowrap">${acts.map((a,j)=>`<button class="btn btn-sm btn-outline-${a.c||'primary'}" data-a="${j}" data-i="${i}">${a.l}</button>`).join(' ')}</td>`:''}</tr>`).join('')||'<tr><td colspan=99 class="text-center text-muted">Tiada rekod dijumpai</td></tr>'}</tbody></table>`;
ft.innerHTML=`<small>${r.length} rekod</small><div><button class="btn btn-sm btn-light" ${p?'':'disabled'} data-p="-1">&lsaquo;</button> ${p+1}/${pg} <button class="btn btn-sm btn-light" ${p<pg-1?'':'disabled'} data-p="1">&rsaquo;</button></div>`};
inp.oninput=()=>{q=inp.value.toLowerCase();p=0;draw()};
el.onclick=e=>{const b=e.target.closest('button,th');if(!b)return;
if(b.dataset.s){asc=sk===b.dataset.s?-asc:1;sk=b.dataset.s}else if(b.dataset.p)p+=+b.dataset.p;else if(b.dataset.a!=null)return acts[b.dataset.a].fn(tb._v[b.dataset.i]);draw()};draw()}
function modal(title,body,footer=''){const m=document.createElement('div');m.className='modal fade';
m.innerHTML=`<div class="modal-dialog modal-lg"><div class="modal-content"><div class="modal-header"><h5>${title}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div><div class="modal-body row g-3">${body}</div>${footer}</div></div>`;
document.body.append(m);const bm=new bootstrap.Modal(m);bm.show();m.addEventListener('hidden.bs.modal',()=>m.remove());return{m,bm}}
function form(title,fields,rec,save){const{m,bm}=modal(title,'');const f=document.createElement('form');
f.innerHTML=`<div class="modal-body row g-3">${fields.map(x=>`<div class="col-md-6"><label class="form-label">${x.l}${x.req?' *':''}</label>${x.o?`<select class="form-select" name="${x.k}" ${x.req?'required':''}><option value=""></option>${x.o.map(o=>`<option ${rec[x.k]===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input class="form-control" name="${x.k}" type="${x.t||'text'}" value="${esc(rec[x.k])}" ${x.req?'required':''} ${x.ro&&rec[x.k]?'readonly':''} ${x.p?`pattern="${x.p}" placeholder="${x.h||''}" title="${x.h||''}"`:''}>`}</div>`).join('')}</div><div class="modal-footer"><button class="btn btn-gold">Simpan</button></div>`;
const c=m.querySelector('.modal-content');c.querySelector('.modal-body').remove();c.append(f);
f.onsubmit=async e=>{e.preventDefault();try{await save(Object.fromEntries(new FormData(f)));bm.hide();toast('Berjaya disimpan');await reload();go(S.cur)}catch(_){}}}
const saveFn=(sheet,isNew)=>rec=>api('save',{sheet,isNew,rec});
async function remove(sheet,key){if(!confirm('Padam rekod ini? Tindakan ini tidak boleh dibatalkan.'))return;await api('delete',{sheet,key});toast('Rekod dipadam');await reload();go(S.cur)}
const AH={BAHAGIAN:['NAMA'],JAWATAN_GRED:['GRED','JAWATAN'],KATEGORI_ANUGERAH:['NAMA'],TETAPAN:['KUNCI','NILAI'],PENGGUNA:['EMEL','NAMA','PERANAN','STATUS'],LOG_AKTIVITI:['MASA','EMEL','TINDAKAN','BUTIRAN']};
V.admin=async el=>{el.innerHTML=`<select class="form-select w-auto mb-3" id="as">${Object.keys(AH).map(k=>`<option>${k}</option>`).join('')}</select><div id="ab"></div>`;
const draw=async()=>{const s=$('#as').value,rows=await api('list',{sheet:s}),ks=AH[s],ro=s==='LOG_AKTIVITI';
const fl=ks.map((k,i)=>({k,l:k,req:i<1||s==='PENGGUNA'&&k!=='STATUS',ro:i===0,o:k==='PERANAN'?['Admin','Editor','Viewer']:k==='STATUS'?['Aktif','Tidak Aktif']:null}));
if(s==='PENGGUNA')fl.push({k:'PASSWORD',l:'Kata laluan (min 8 aksara)',t:'password'});
$('#ab').innerHTML=(ro?'':'<button class="btn btn-gold mb-2" id="ad">+ Tambah</button>')+'<div id="ag"></div>';
if(!ro)$('#ad').onclick=()=>form('Tambah '+s,fl,{STATUS:'Aktif'},saveFn(s,true));
grid($('#ag'),s==='LOG_AKTIVITI'?rows:rows,ks.map(k=>({k,l:k})),ro?[]:[{l:'Kemas kini',fn:r=>form('Kemas kini',fl,r,saveFn(s,false))},{l:'Padam',c:'danger',fn:r=>remove(s,r[ks[0]])}])};
$('#as').onchange=draw;draw()};
