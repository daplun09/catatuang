// CatatUang: login Supabase + penyimpanan data per pengguna
(()=>{
const SB_URL='https://clhpytezoelcqztyrnsc.supabase.co';
const SB_KEY='sb_publishable_q6e6GNBduNXE413oFdG8Pw_5kR2BeZJ';
const TABLE='catatuang_docs',PROF='catatuang_profiles',LS='catatuang-v1',OWN='catatuang-owner';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const isRec=/type=recovery/.test(location.hash);
let user=null,entered=false,resolveUser;const userP=new Promise(r=>resolveUser=r);

const db={
 collection(){return{async get(){
  const{data,error}=await sb.from(TABLE).select('k,data');
  if(error)throw error;
  return{docs:data.map(r=>({id:r.k,data:()=>r.data})),metadata:{fromCache:false}};
 }}},
 doc(path){const k=path.split('/').pop();return{async set(v){
  const u=await userP;
  const{error}=await sb.from(TABLE).upsert({user_id:u.id,k,data:v,updated_at:new Date().toISOString()});
  if(error)throw error;
 }}}
};
window.claude={use:async n=>{const u=await userP;return n==='db'?db:n==='user'?{id:async()=>u.id}:null}};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inp='w-full px-3.5 py-2.5 min-h-[44px] rounded-md bg-low border border-olv text-[16px] text-ink focus:border-pri focus:ring-1 focus:ring-pri';
const ERR={'Invalid login credentials':'Email atau kata sandi salah.','Email not confirmed':'Email belum dikonfirmasi. Buka link di email Anda dulu.','User already registered':'Email ini sudah terdaftar. Silakan masuk.'};
const msg=e=>ERR[e?.message]||(/rate limit/i.test(e?.message||'')?'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.':/at least/i.test(e?.message||'')?'Kata sandi minimal 6 karakter.':e?.message||'Terjadi kesalahan. Coba lagi.');

let mode='masuk',gate;
function showGate(m){
 mode=m||mode;
 if(!gate){gate=document.createElement('div');gate.id='gate';gate.className='fixed inset-0 z-[60] overflow-y-auto';gate.style.background='var(--surf)';document.body.appendChild(gate);document.documentElement.style.overflow='hidden'}
 const t={masuk:['Masuk ke CatatUang','Catatan keuangan Anda tersimpan aman di akun Anda.','Masuk'],daftar:['Buat akun baru','Gratis. Data Anda hanya bisa dilihat oleh Anda.','Daftar'],lupa:['Lupa kata sandi','Kami kirim link untuk membuat kata sandi baru ke email Anda.','Kirim link'],baru:['Buat kata sandi baru','Masukkan kata sandi baru untuk akun Anda.','Simpan kata sandi'],tunggu:['Menunggu persetujuan','Akun Anda sudah terdaftar. Admin perlu menyetujuinya dulu sebelum Anda bisa memakai CatatUang.',''],tolak:['Akses belum diberikan','Pendaftaran akun ini tidak disetujui admin. Hubungi admin jika menurut Anda ini keliru.','']}[mode];
 const wait=mode==='tunggu'||mode==='tolak';
 gate.innerHTML=`<div class="min-h-full flex items-center justify-center p-4"><div class="w-full max-w-md flex flex-col gap-6">
 <div class="flex items-center gap-3"><div class="w-11 h-11 rounded-md bg-pri text-onpri flex items-center justify-center"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">account_balance_wallet</span></div><div><p class="font-headline text-headline-md leading-none">CatatUang</p><p class="text-body-md text-inkv mt-1">Ringkasan keuangan harian</p></div></div>
 <form id="g-form" class="bg-low border border-olv rounded-lg p-6 flex flex-col gap-4" novalidate>
  <div><h1 class="font-headline text-headline-md">${t[0]}</h1><p class="text-body-md text-inkv mt-1">${t[1]}</p></div>
  ${mode==='masuk'||mode==='daftar'?`<div class="grid grid-cols-2 gap-1 p-1 rounded-md bg-clow border border-olv" role="tablist"><button type="button" data-g="masuk" role="tab" aria-selected="${mode==='masuk'}" class="min-h-[40px] rounded-sm font-label text-label-md ${mode==='masuk'?'bg-pri text-onpri':'text-inkv'}">Masuk</button><button type="button" data-g="daftar" role="tab" aria-selected="${mode==='daftar'}" class="min-h-[40px] rounded-sm font-label text-label-md ${mode==='daftar'?'bg-pri text-onpri':'text-inkv'}">Daftar</button></div>`:''}
  ${wait?`<p class="text-body-md">Masuk sebagai <b>${esc(user?.email)}</b></p><div class="flex flex-wrap gap-2">${mode==='tunggu'?'<button type="button" data-g-check class="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-md bg-pri text-onpri font-label text-label-lg">Periksa lagi</button>':''}<button type="button" data-lo class="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-md bg-errc text-onerrc font-label text-label-lg">Keluar</button></div>`:''}
  ${!wait&&mode!=='baru'?`<label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Email</span><input id="g-email" type="email" autocomplete="email" required placeholder="nama@email.com" class="${inp}"></label>`:''}
  ${!wait&&mode!=='lupa'?`<label class="flex flex-col gap-1.5"><span class="font-label text-label-md">${mode==='baru'?'Kata sandi baru':'Kata sandi'}</span><input id="g-pass" type="password" autocomplete="${mode==='masuk'?'current-password':'new-password'}" required minlength="6" placeholder="Minimal 6 karakter" class="${inp}"></label>`:''}
  <p id="g-msg" class="text-body-md" hidden></p>
  ${wait?'':`<button id="g-btn" class="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-md bg-pri text-onpri font-label text-label-lg hover:opacity-90">${t[2]}</button>`}
  ${mode==='masuk'?'<button type="button" data-g="lupa" class="text-pri font-label text-label-lg min-h-[36px]">Lupa kata sandi?</button>':mode==='lupa'?'<button type="button" data-g="masuk" class="text-pri font-label text-label-lg min-h-[36px]">Kembali ke halaman masuk</button>':''}
 </form></div></div>`;
 gate.querySelector('#g-email,#g-pass')?.focus();
}
function say(text,ok){const m=document.getElementById('g-msg');if(!m)return;m.textContent=text;m.className='text-body-md '+(ok?'text-ok':'text-err');m.hidden=false}

document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b&&gate&&gate.contains(b))showGate(b.dataset.g);if(e.target.closest('[data-g-check]')&&user){say('Memeriksa…',true);enter(user).then(()=>{if(!entered)say('Masih menunggu persetujuan admin.')})}});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='g-form')return;e.preventDefault();e.stopPropagation();
 const email=document.getElementById('g-email')?.value.trim(),pass=document.getElementById('g-pass')?.value,btn=document.getElementById('g-btn');
 if(mode!=='baru'&&!/^\S+@\S+\.\S+$/.test(email||''))return say('Masukkan email yang benar.');
 if(mode!=='lupa'&&(pass||'').length<6)return say('Kata sandi minimal 6 karakter.');
 btn.disabled=true;btn.style.opacity=.6;
 try{
  if(mode==='masuk'){const{error}=await sb.auth.signInWithPassword({email,password:pass});if(error)throw error}
  else if(mode==='daftar'){const{data,error}=await sb.auth.signUp({email,password:pass,options:{emailRedirectTo:location.origin}});if(error)throw error;if(!data.session)say(data.user&&!data.user.identities?.length?'Email ini sudah terdaftar. Silakan masuk.':'Akun dibuat. Silakan masuk.',true)}
  else if(mode==='lupa'){const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});if(error)throw error;say('Link sudah dikirim. Cek email Anda.',true)}
  else{const{error}=await sb.auth.updateUser({password:pass});if(error)throw error;say('Kata sandi diperbarui.',true);setTimeout(()=>enter(user),700)}
 }catch(err){say(msg(err))}
 btn.disabled=false;btn.style.opacity='';
},true);

let entering=false;
async function enter(u){
 if(entered||entering)return;
 if(localStorage.getItem(OWN)!==u.id){try{localStorage.removeItem(LS);localStorage.setItem(OWN,u.id)}catch{}location.reload();return}
 entering=true;
 let p=null;try{const r=await sb.from(PROF).select('status,is_admin').eq('user_id',u.id).maybeSingle();p=r.data}catch{}
 entering=false;
 if(!p||p.status!=='approved'){showGate(p?.status==='rejected'?'tolak':'tunggu');return}
 if(gate){gate.remove();gate=null;document.documentElement.style.overflow=''}
 entered=true;resolveUser(u);addLogout(u,p.is_admin);
}
function addLogout(u,admin){
 if(document.getElementById('lo-box'))return;
 const box=document.createElement('div');box.id='lo-box';box.className='flex flex-col gap-1';
 box.innerHTML=`${admin?'<button type="button" data-adm class="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-md bg-clow border border-olv font-label text-label-md"><span class="material-symbols-outlined text-title-md text-pri" aria-hidden="true">how_to_reg</span>Persetujuan pengguna<span id="adm-n" class="ml-1 px-2 rounded-full bg-warnc text-onwarnc font-mono text-mono-sm" hidden></span></button>':''}<p class="px-1 text-body-md text-inkv truncate" title="${esc(u.email)}">${esc(u.email)}</p><button type="button" data-lo class="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-md bg-errc text-onerrc font-label text-label-md"><span class="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>Keluar akun</button>`;
 document.getElementById('sync')?.parentElement?.appendChild(box);
 const mb=document.createElement('button');mb.type='button';mb.setAttribute('data-lo','');mb.setAttribute('aria-label','Keluar akun');
 mb.className='w-11 h-11 rounded-md bg-errc text-onerrc flex items-center justify-center shrink-0';mb.innerHTML='<span class="material-symbols-outlined" aria-hidden="true">logout</span>';
 document.getElementById('m-total')?.after(mb);
 if(admin){const ab=document.createElement('button');ab.type='button';ab.setAttribute('data-adm','');ab.setAttribute('aria-label','Persetujuan pengguna');ab.className='w-11 h-11 rounded-md bg-clow border border-olv text-pri flex items-center justify-center shrink-0';ab.innerHTML='<span class="material-symbols-outlined" aria-hidden="true">how_to_reg</span>';document.getElementById('m-total')?.after(ab);countPending()}
}
async function countPending(){const{count}=await sb.from(PROF).select('user_id',{count:'exact',head:true}).eq('status','pending');const n=document.getElementById('adm-n');if(n){n.textContent=count||'';n.hidden=!count}}
let adm,admF='pending',admRows=[],admQ='';
function admApply(){if(!adm)return;const R=[...adm.querySelectorAll('[data-adm-row]')];let n=0;R.forEach(r=>{r.hidden=!!admQ&&!r.dataset.e.includes(admQ);if(!r.hidden)n++});const x=adm.querySelector('[data-adm-none]');if(x)x.hidden=!(R.length&&!n)}
document.addEventListener('input',e=>{const i=e.target.closest?.('[data-adm-q]');if(!i)return;admQ=i.value.trim().toLowerCase();admApply()});
async function openAdmin(){
 if(!adm){adm=document.createElement('div');adm.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4';adm.style.background='rgb(0 0 0 / .45)';document.body.appendChild(adm);adm.addEventListener('click',e=>{if(e.target===adm)closeAdmin()})}
 adm.innerHTML='<div class="w-full max-w-2xl bg-low border border-olv rounded-lg p-6 text-body-md text-inkv">Memuat daftar pengguna…</div>';
 const{data,error}=await sb.from(PROF).select('user_id,email,status,is_admin,created_at').order('created_at',{ascending:false});
 if(error){adm.innerHTML=`<div class="w-full max-w-2xl bg-low border border-olv rounded-lg p-6"><p class="text-err">Gagal memuat: ${esc(error.message)}</p><button type="button" data-adm-x class="mt-3 px-4 min-h-[44px] rounded-md border border-olv">Tutup</button></div>`;return}
 admRows=data;drawAdmin();
}
function closeAdmin(){adm?.remove();adm=null;countPending()}
function drawAdmin(){
 const L={pending:'Menunggu',approved:'Disetujui',rejected:'Ditolak'},rows=admRows.filter(r=>r.status===admF);
 const cnt=k=>admRows.filter(r=>r.status===k).length;
 const act=(r,st,l,c)=>`<button type="button" data-adm-set="${st}" data-id="${esc(r.user_id)}" class="inline-flex items-center px-3 min-h-[40px] rounded-md font-label text-label-md ${c}">${l}</button>`;
 adm.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Persetujuan pengguna" class="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-low border border-olv rounded-lg p-5 md:p-6 flex flex-col gap-4">
 <div class="flex items-start justify-between gap-3"><div><h2 class="font-headline text-headline-md">Persetujuan pengguna</h2><p class="text-body-md text-inkv">Pendaftar baru hanya bisa memakai CatatUang setelah Anda setujui.</p></div><button type="button" data-adm-x aria-label="Tutup" class="w-11 h-11 shrink-0 rounded-md border border-olv flex items-center justify-center hover:bg-clow"><span class="material-symbols-outlined" aria-hidden="true">close</span></button></div>
 <div class="grid grid-cols-3 gap-1 p-1 rounded-md bg-clow border border-olv" role="tablist">${Object.keys(L).map(k=>`<button type="button" role="tab" aria-selected="${admF===k}" data-adm-f="${k}" class="min-h-[40px] rounded-sm font-label text-label-md ${admF===k?'bg-pri text-onpri':'text-inkv'}">${L[k]} (${cnt(k)})</button>`).join('')}</div>
 <label class="relative block"><span class="sr-only">Cari email</span><span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-inkv pointer-events-none" aria-hidden="true">search</span><input type="search" data-adm-q value="${esc(admQ)}" placeholder="Cari email pengguna…" autocomplete="off" class="w-full pl-10 pr-3 min-h-[44px] rounded-md bg-low border border-olv text-[16px] text-ink placeholder:text-inkv"></label>
 <div class="flex flex-col divide-y divide-[var(--olv)]">${rows.length?rows.map(r=>`<div data-adm-row data-e="${esc(String(r.email||'').toLowerCase())}" class="py-3 flex flex-wrap items-center justify-between gap-3"><div class="min-w-0"><p class="font-title text-title-md truncate">${esc(r.email)}${r.is_admin?' <span class="ml-1 px-2 py-0.5 rounded-full bg-chigh font-label text-label-md">Admin</span>':''}</p><p class="text-body-md text-inkv">Daftar ${esc(new Date(r.created_at).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))}</p></div>
 <div class="flex flex-wrap gap-2">${r.user_id===user.id?'<span class="text-body-md text-inkv">Akun Anda</span>':r.status==='pending'?act(r,'approved','Setujui','bg-pri text-onpri')+act(r,'rejected','Tolak','bg-errc text-onerrc'):r.status==='approved'?act(r,'rejected','Cabut akses','bg-errc text-onerrc'):act(r,'approved','Setujui','bg-pri text-onpri')}</div></div>`).join(''):`<p class="py-8 text-center text-body-md text-inkv">Tidak ada pengguna ${L[admF].toLowerCase()}.</p>`}</div><p data-adm-none class="py-6 text-center text-body-md text-inkv" hidden>Tidak ada email yang cocok.</p></div>`;
 admApply();
}
document.addEventListener('click',async e=>{
 if(e.target.closest('[data-adm]'))return openAdmin();
 if(e.target.closest('[data-adm-x]'))return closeAdmin();
 const f=e.target.closest('[data-adm-f]');if(f){admF=f.dataset.admF;return drawAdmin()}
 const b=e.target.closest('[data-adm-set]');if(!b)return;
 b.disabled=true;b.style.opacity=.6;
 const st=b.dataset.admSet,id=b.dataset.id;
 const{error}=await sb.from(PROF).update({status:st,decided_at:new Date().toISOString()}).eq('user_id',id);
 if(error){b.disabled=false;b.style.opacity='';b.textContent='Gagal, coba lagi';return}
 const r=admRows.find(x=>x.user_id===id);if(r)r.status=st;drawAdmin();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&adm)closeAdmin()});
document.addEventListener('click',async e=>{if(!e.target.closest('[data-lo]'))return;
 try{await sb.auth.signOut()}catch{}
 try{localStorage.removeItem(LS);localStorage.removeItem(OWN)}catch{}
 location.reload();
});

sb.auth.onAuthStateChange((ev,session)=>{
 if(ev==='PASSWORD_RECOVERY'){user=session?.user||user;showGate('baru');return}
 if(ev==='SIGNED_IN'&&session&&!user&&mode!=='baru'){user=session.user;setTimeout(()=>enter(user),0)}
});
const boot=async()=>{
 const{data}=await sb.auth.getSession();
 if(isRec)return;
 if(data.session&&mode!=='baru'){user=data.session.user;enter(user)}
 else if(!user)showGate('masuk');
};
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
