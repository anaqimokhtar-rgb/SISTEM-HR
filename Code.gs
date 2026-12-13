/** Sistem Pengurusan Kakitangan dan Anugerah - backend. Skrip ini mesti dibuka dari Google Sheet (Extensions > Apps Script). */
const H={KAKITANGAN:['ID_KAKITANGAN','NAMA','NO_KP','JANTINA','TARIKH_LAHIR','TARIKH_LANTIKAN','BAHAGIAN','JAWATAN','GRED','EMEL','STATUS'],
ANUGERAH:['ID_ANUGERAH','ID_KAKITANGAN','KATEGORI','NAMA_ANUGERAH','TARIKH','TAHUN','PERINGKAT','PENGANJUR','NO_SIJIL','PAUTAN_SIJIL'],
BAHAGIAN:['NAMA'],JAWATAN_GRED:['GRED','JAWATAN'],KATEGORI_ANUGERAH:['NAMA'],PENGGUNA:['EMEL','NAMA','PERANAN','STATUS','HASH','SALT'],
SEJARAH_PERKHIDMATAN:['ID_SEJARAH','ID_KAKITANGAN','TARIKH_MULA','JAWATAN','GRED','BAHAGIAN','CATATAN'],
LOG_AKTIVITI:['MASA','EMEL','TINDAKAN','BUTIRAN'],TETAPAN:['KUNCI','NILAI']};
const KEY={KAKITANGAN:'ID_KAKITANGAN',ANUGERAH:'ID_ANUGERAH',BAHAGIAN:'NAMA',JAWATAN_GRED:'GRED',KATEGORI_ANUGERAH:'NAMA',PENGGUNA:'EMEL',TETAPAN:'KUNCI',SEJARAH_PERKHIDMATAN:'ID_SEJARAH'};
const REQ={KAKITANGAN:['ID_KAKITANGAN','NAMA','NO_KP','TARIKH_LAHIR','BAHAGIAN','STATUS'],ANUGERAH:['ID_KAKITANGAN','NAMA_ANUGERAH','TARIKH','KATEGORI'],PENGGUNA:['EMEL','NAMA','PERANAN'],SEJARAH_PERKHIDMATAN:['ID_KAKITANGAN','TARIKH_MULA','JAWATAN']};
const WRITE={KAKITANGAN:'Editor',ANUGERAH:'Editor',BAHAGIAN:'Admin',JAWATAN_GRED:'Admin',KATEGORI_ANUGERAH:'Admin',PENGGUNA:'Admin',TETAPAN:'Admin',SEJARAH_PERKHIDMATAN:'Editor'};
const RANK={Viewer:1,Editor:2,Admin:3},TTL=21600;

function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return out({ok:false,error:'Gunakan POST'})}
function doPost(e){try{const q=JSON.parse(e.postData.contents),d=q.data||{};
 if(q.action==='login')return out(login(d));
 const s=CacheService.getScriptCache().get('s_'+q.token);if(!s)return out({ok:false,code:401,error:'Sesi tamat, sila log masuk semula'});
 return out({ok:true,data:route(q.action,d,JSON.parse(s))})}catch(err){return out({ok:false,error:err.message})}}
function route(a,d,u){if(a==='list')return list(d,u);if(a==='save')return save(d,u);if(a==='delete')return del(d,u);throw new Error('Tindakan tidak sah')}
function need(r,u){if(RANK[u.role]<RANK[r])throw new Error('Akses ditolak')}
function sh(n){const s=SpreadsheetApp.getActive().getSheetByName(n);if(!s)throw new Error('Tab tiada: '+n);return s}
function rows(n){const v=sh(n).getDataRange().getValues(),h=v.shift();
 return v.map((r,i)=>{const o={_row:i+2};h.forEach((k,j)=>o[k]=r[j] instanceof Date?Utilities.formatDate(r[j],'UTC','yyyy-MM-dd'):String(r[j]));return o}).filter(o=>String(o[h[0]]).trim()!=='')}
function hash(salt,pw){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+pw).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('')}
function log(u,t,b){sh('LOG_AKTIVITI').appendRow([new Date().toISOString(),u.email||u.EMEL||'',t,b||''])}
function login(d){const e=String(d.email||'').toLowerCase().trim(),c=CacheService.getScriptCache(),fk='f_'+e,f=+c.get(fk)||0;
 if(f>=5)return{ok:false,code:429,error:'Terlalu banyak percubaan. Cuba lagi selepas 15 minit.'};
 const u=rows('PENGGUNA').find(x=>x.EMEL===e&&x.STATUS==='Aktif');
 if(!u||hash(u.SALT,String(d.password||''))!==u.HASH){c.put(fk,String(f+1),900);Utilities.sleep(500);return{ok:false,code:403,error:'Emel atau kata laluan salah'}}
 c.remove(fk);const t=Utilities.getUuid()+Utilities.getUuid(),s={email:u.EMEL,name:u.NAMA,role:u.PERANAN};
 c.put('s_'+t,JSON.stringify(s),TTL);log(s,'LOG MASUK','');return{ok:true,data:{token:t,role:s.role,name:s.name}}}
function list(d,u){const n=d.sheet;if(!H[n])throw new Error('Tab tidak sah');need(n==='PENGGUNA'||n==='LOG_AKTIVITI'?'Admin':'Viewer',u);
 let r=rows(n);if(n==='LOG_AKTIVITI')r=r.slice(-500).reverse();
 return r.map(o=>{delete o.HASH;delete o.SALT;delete o._row;return o})}
function save(d,u){const n=d.sheet;if(!WRITE[n])throw new Error('Tab tidak sah');need(WRITE[n],u);const r=d.rec||{},key=KEY[n];
 Object.keys(r).forEach(k=>{if(typeof r[k]!=='string')r[k]=String(r[k]??'');r[k]=r[k].trim().slice(0,500);
  if(/^TARIKH/.test(k)&&r[k]&&!/^\d{4}-\d{2}-\d{2}$/.test(r[k]))throw new Error('Format tarikh tidak sah: '+k)});
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{if(n==='KAKITANGAN'&&r.NO_KP!==undefined){r.TARIKH_LAHIR=icDate(r.NO_KP);r.JANTINA=(+r.NO_KP.slice(-1))%2?'Lelaki':'Perempuan';if(rows('KAKITANGAN').some(x=>x.NO_KP===r.NO_KP&&x.ID_KAKITANGAN!==r.ID_KAKITANGAN))throw new Error('No. KP telah wujud')}
  if(n==='SEJARAH_PERKHIDMATAN'){if(d.isNew)r.ID_SEJARAH='S'+Date.now();if(!rows('KAKITANGAN').some(x=>x.ID_KAKITANGAN===r.ID_KAKITANGAN))throw new Error('ID kakitangan tidak wujud')}
  if(n==='ANUGERAH'){if(d.isNew)r.ID_ANUGERAH='A'+Date.now();if(r.TARIKH)r.TAHUN=r.TARIKH.slice(0,4);
   if(!rows('KAKITANGAN').some(x=>x.ID_KAKITANGAN===r.ID_KAKITANGAN))throw new Error('ID kakitangan tidak wujud')}
  if(n==='PENGGUNA'){r.EMEL=(r.EMEL||'').toLowerCase();if(r.PERANAN&&!RANK[r.PERANAN])throw new Error('Peranan tidak sah')}
  const ex=rows(n).find(x=>x[key]===r[key]);
  const rec=Object.assign({},ex||{},r);(REQ[n]||[]).forEach(k=>{if(!String(rec[k]||'').trim())throw new Error('Medan wajib: '+k)});
  if(n==='PENGGUNA'){if(r.PASSWORD){if(r.PASSWORD.length<8)throw new Error('Kata laluan minimum 8 aksara');rec.SALT=Utilities.getUuid();rec.HASH=hash(rec.SALT,r.PASSWORD)}else if(d.isNew)throw new Error('Kata laluan wajib')}
  const line=H[n].map(k=>String(rec[k]===undefined?'':rec[k]));
  if(d.isNew){if(ex)throw new Error('Rekod pendua: '+r[key]);sh(n).appendRow(line)}
  else{if(!ex)throw new Error('Rekod tidak dijumpai');sh(n).getRange(ex._row,1,1,H[n].length).setValues([line])}
  log(u,d.isNew?'TAMBAH':'KEMAS KINI',n+':'+rec[key]);return{id:rec[key]}}finally{lock.releaseLock()}}
function del(d,u){const n=d.sheet;if(['SEJARAH_PERKHIDMATAN','ANUGERAH','BAHAGIAN','JAWATAN_GRED','KATEGORI_ANUGERAH','PENGGUNA','TETAPAN'].indexOf(n)<0)throw new Error('Tidak dibenarkan');
 need(n==='ANUGERAH'||n==='SEJARAH_PERKHIDMATAN'?'Editor':'Admin',u);if(n==='PENGGUNA'&&String(d.key).toLowerCase()===u.email)throw new Error('Tidak boleh padam akaun sendiri');
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{const ex=rows(n).find(x=>x[KEY[n]]===String(d.key));if(!ex)throw new Error('Rekod tidak dijumpai');sh(n).deleteRow(ex._row);log(u,'PADAM',n+':'+d.key);return true}finally{lock.releaseLock()}}

/** Jalankan SEKALI. Tetapkan ADMIN_EMAIL dan ADMIN_PASSWORD dalam Project Settings > Script Properties dahulu. Amaran: semua tab akan dikosongkan. */
function setup(){const P=PropertiesService.getScriptProperties(),em=P.getProperty('ADMIN_EMAIL'),pw=P.getProperty('ADMIN_PASSWORD');
 if(!em||!pw||pw.length<8)throw new Error('Tetapkan ADMIN_EMAIL dan ADMIN_PASSWORD (min 8 aksara) dalam Script Properties');
 const ss=SpreadsheetApp.getActive();
 Object.keys(H).forEach(n=>{const s=ss.getSheetByName(n)||ss.insertSheet(n);s.clear();s.getRange(1,1,1000,H[n].length).setNumberFormat('@');
  s.getRange(1,1,1,H[n].length).setValues([H[n]]).setFontWeight('bold').setBackground('#0b1f4b').setFontColor('#ffffff');s.setFrozenRows(1)});
 const add=(n,a)=>sh(n).getRange(2,1,a.length,H[n].length).setValues(a);
 add('BAHAGIAN',[['Pentadbiran'],['Kewangan'],['Teknologi Maklumat'],['Sumber Manusia']]);
 add('JAWATAN_GRED',[['N19','Pembantu Tadbir'],['N29','Penolong Pegawai Tadbir'],['N41','Pegawai Tadbir'],['F41','Pegawai Teknologi Maklumat'],['W44','Pegawai Kewangan']]);
 add('KATEGORI_ANUGERAH',[['Perkhidmatan Cemerlang'],['Inovasi'],['Bintang Kerja'],['Pingat Kebesaran']]);
 add('TETAPAN',[['ORGANISASI','Organisasi Contoh'],['LOGO_URL',''],['UMUR_BERSARA','60'],['PERATURAN_BERSARA','HARI_LAHIR']]);
 add('KAKITANGAN',[['K001','Ahmad Bin Ali (DUMMY)','661231-10-5001','Lelaki','1966-12-31','1990-03-01','Pentadbiran','Pegawai Tadbir','N41','','Aktif'],
 ['K002','Siti Binti Hassan (DUMMY)','670610-14-5002','Perempuan','1967-06-10','1992-07-15','Kewangan','Pegawai Kewangan','W44','','Aktif'],
 ['K003','Lim Wei (DUMMY)','690220-08-5003','Lelaki','1969-02-20','1995-01-02','Teknologi Maklumat','Pegawai IT','F41','','Aktif'],
 ['K004','Nur Aisyah (DUMMY)','850722-01-5004','Perempuan','1985-07-22','2010-05-03','Sumber Manusia','Penolong Pegawai Tadbir','N29','','Aktif'],
 ['K005','Ravi Kumar (DUMMY)','900130-12-5005','Lelaki','1990-01-30','2015-09-01','Pentadbiran','Pembantu Tadbir','N19','','Tidak Aktif']]);
 add('ANUGERAH',[['A1','K001','Perkhidmatan Cemerlang','Anugerah Perkhidmatan Cemerlang','2019-08-31','2019','Jabatan','Jabatan','SJ-001',''],
 ['A2','K002','Inovasi','Anugerah Inovasi Kebangsaan','2021-10-12','2021','Kebangsaan','Kementerian','SJ-002',''],
 ['A3','K003','Bintang Kerja','Bintang Kerja','2022-03-05','2022','Negeri','Negeri','SJ-003',''],
 ['A4','K004','Perkhidmatan Cemerlang','Anugerah Perkhidmatan Cemerlang','2023-08-31','2023','Jabatan','Jabatan','SJ-004','']]);
 add('SEJARAH_PERKHIDMATAN',[['S1','K001','1990-03-01','Pembantu Tadbir','N19','Pentadbiran',''],['S2','K001','2005-06-01','Pegawai Tadbir','N41','Pentadbiran','Kenaikan pangkat'],['S3','K002','1992-07-15','Pegawai Kewangan','W44','Kewangan','']]);
 const salt=Utilities.getUuid();add('PENGGUNA',[[em.toLowerCase(),'Pentadbir','Admin','Aktif',hash(salt,pw),salt]]);
 P.deleteProperty('ADMIN_PASSWORD');log({email:'sistem'},'SETUP','Pangkalan data dimulakan')}

/** Tarikh lahir daripada No. KP (YYMMDD-PB-####). Tahun 2 digit: umur minimum 16 tahun, selebihnya abad 1900-an. */
function icDate(ic){const m=/^(\d{2})(\d{2})(\d{2})-\d{2}-\d{4}$/.exec(ic);if(!m)throw new Error('Format No. KP mesti seperti 871201-03-5289');
 let y=2000+ +m[1];if(y>new Date().getFullYear()-16)y-=100;const d=new Date(Date.UTC(y,+m[2]-1,+m[3]));
 if(d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])throw new Error('Tarikh dalam No. KP tidak sah');return Utilities.formatDate(d,'UTC','yyyy-MM-dd')}

/** Untuk pemasangan lama: mencipta tab yang belum ada (cth. SEJARAH_PERKHIDMATAN) tanpa mengosongkan data sedia ada. */
function migrate(){const ss=SpreadsheetApp.getActive();Object.keys(H).forEach(n=>{if(ss.getSheetByName(n))return;const s=ss.insertSheet(n);
 s.getRange(1,1,1000,H[n].length).setNumberFormat('@');s.getRange(1,1,1,H[n].length).setValues([H[n]]).setFontWeight('bold').setBackground('#0b1f4b').setFontColor('#ffffff');s.setFrozenRows(1)})}
