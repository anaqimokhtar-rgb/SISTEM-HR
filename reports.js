function csv(rows,cols,name){const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
const t='\ufeff'+[cols.map(c=>q(c.l)).join(','),...rows.map(r=>cols.map(c=>q(c.f?c.f(r):r[c.k])).join(','))].join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';a.click()}
V.reports=el=>{const K=S.d.KAKITANGAN,nm=id=>(K.find(x=>x.ID_KAKITANGAN===id)||{});
el.innerHTML=`<div class="row g-2 mb-3 no-print"><div class="col-md-3"><select id="rd" class="form-select"><option value="k">Senarai kakitangan</option><option value="a">Senarai anugerah</option><option value="r">Senarai persaraan</option></select></div>
<div class="col-md-3"><select id="rb" class="form-select"><option value="">Semua bahagian</option>${S.d.BAHAGIAN.map(x=>`<option>${esc(x.NAMA)}</option>`).join('')}</select></div>
<div class="col-md-2"><select id="rs" class="form-select"><option value="">Semua status</option><option>Aktif</option><option>Tidak Aktif</option><option>Bersara</option></select></div>
<div class="col-md-2"><input id="ry" class="form-control" placeholder="Tahun anugerah"></div>
<div class="col-md-2"><button id="rx" class="btn btn-gold">Excel (.xlsx)</button> <button id="rc" class="btn btn-outline-dark">CSV</button> <button class="btn btn-outline-dark" onclick="window.print()">PDF</button></div></div><div id="rg"></div>`;
const run=()=>{const d=$('#rd').value,b=$('#rb').value,s=$('#rs').value,y=$('#ry').value.trim();let rows,cols;
const kf=K.filter(x=>(!b||x.BAHAGIAN===b)&&(!s||x.STATUS===s));
if(d==='k'){rows=kf;cols=[{k:'ID_KAKITANGAN',l:'ID'},{k:'NAMA',l:'Nama'},{k:'BAHAGIAN',l:'Bahagian'},{k:'GRED',l:'Gred'},{k:'JANTINA',l:'Jantina'},{k:'TARIKH_LAHIR',l:'Tarikh lahir',f:x=>fmt(x.TARIKH_LAHIR)},{k:'STATUS',l:'Status'}]}
else if(d==='a'){rows=S.d.ANUGERAH.filter(a=>(!y||a.TAHUN===y)&&kf.some(x=>x.ID_KAKITANGAN===a.ID_KAKITANGAN)).map(a=>({...a,NAMA:nm(a.ID_KAKITANGAN).NAMA,BAHAGIAN:nm(a.ID_KAKITANGAN).BAHAGIAN}));
cols=[{k:'NAMA',l:'Penerima'},{k:'BAHAGIAN',l:'Bahagian'},{k:'NAMA_ANUGERAH',l:'Anugerah'},{k:'KATEGORI',l:'Kategori'},{k:'PERINGKAT',l:'Peringkat'},{k:'TARIKH',l:'Tarikh',f:x=>fmt(x.TARIKH)}]}
else{rows=kf.filter(x=>x.TARIKH_LAHIR).map(x=>({...x,BERSARA:retISO(x),BAKI:remain(retISO(x))})).sort((a,b)=>a.BERSARA.localeCompare(b.BERSARA));
cols=[{k:'NAMA',l:'Nama'},{k:'BAHAGIAN',l:'Bahagian'},{k:'BERSARA',l:'Tarikh bersara',f:x=>fmt(x.BERSARA)},{k:'BAKI',l:'Baki'}]}
grid($('#rg'),rows,cols);$('#rx').onclick=()=>{xlsx(rows,cols,'laporan-'+d);toast('Laporan dieksport')};$('#rc').onclick=()=>{csv(rows,cols,'laporan-'+d);toast('Laporan dieksport')}};
['rd','rb','rs','ry'].forEach(i=>$('#'+i).oninput=run);run()};

function xlsx(rows,cols,name){const ws=XLSX.utils.aoa_to_sheet([cols.map(c=>c.l),...rows.map(r=>cols.map(c=>String(c.f?c.f(r):r[c.k]??'')))]);
ws['!cols']=cols.map(c=>({wch:Math.max(14,c.l.length+4)}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Laporan');XLSX.writeFile(wb,name+'.xlsx')}
