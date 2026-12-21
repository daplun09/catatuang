// CatatUang: login Supabase + penyimpanan data per pengguna
(()=>{
const SB_URL='https://clhpytezoelcqztyrnsc.supabase.co';
const SB_KEY='sb_publishable_q6e6GNBduNXE413oFdG8Pw_5kR2BeZJ';
const TABLE='catatuang_docs',LS='catatuang-v1',OWN='catatuang-owner';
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
 const t={masuk:['Masuk ke CatatUang','Catatan keuangan Anda tersimpan aman di akun Anda.','Masuk'],daftar:['Buat akun baru','Gratis. Data Anda hanya bisa dilihat oleh Anda.','Daftar'],lupa:['Lupa kata sandi','Kami kirim link untuk membuat kata sandi baru ke email Anda.','Kirim link'],baru:['Buat kata sandi baru','Masukkan kata sandi baru untuk akun Anda.','Simpan kata sandi']}[mode];
 gate.innerHTML=`<div class="min-h-full flex items-center justify-center p-4"><div class="w-full max-w-md flex flex-col gap-6">
 <div class="flex items-center gap-3"><div class="w-11 h-11 rounded-md bg-pri text-onpri flex items-center justify-center"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">account_balance_wallet</span></div><div><p class="font-headline text-headline-md leading-none">CatatUang</p><p class="text-body-md text-inkv mt-1">Ringkasan keuangan harian</p></div></div>
 <form id="g-form" class="bg-low border border-olv rounded-lg p-6 flex flex-col gap-4" novalidate>
  <div><h1 class="font-headline text-headline-md">${t[0]}</h1><p class="text-body-md text-inkv mt-1">${t[1]}</p></div>
  ${mode==='masuk'||mode==='daftar'?`<div class="grid grid-cols-2 gap-1 p-1 rounded-md bg-clow border border-olv" role="tablist"><button type="button" data-g="masuk" role="tab" aria-selected="${mode==='masuk'}" class="min-h-[40px] rounded-sm font-label text-label-md ${mode==='masuk'?'bg-pri text-onpri':'text-inkv'}">Masuk</button><button type="button" data-g="daftar" role="tab" aria-selected="${mode==='daftar'}" class="min-h-[40px] rounded-sm font-label text-label-md ${mode==='daftar'?'bg-pri text-onpri':'text-inkv'}">Daftar</button></div>`:''}
  ${mode!=='baru'?`<label class="flex flex-col gap-1.5"><span class="font-label text-label-md">Email</span><input id="g-email" type="email" autocomplete="email" required placeholder="nama@email.com" class="${inp}"></label>`:''}
  ${mode!=='lupa'?`<label class="flex flex-col gap-1.5"><span class="font-label text-label-md">${mode==='baru'?'Kata sandi baru':'Kata sandi'}</span><input id="g-pass" type="password" autocomplete="${mode==='masuk'?'current-password':'new-password'}" required minlength="6" placeholder="Minimal 6 karakter" class="${inp}"></label>`:''}
  <p id="g-msg" class="text-body-md" hidden></p>
  <button id="g-btn" class="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-md bg-pri text-onpri font-label text-label-lg hover:opacity-90">${t[2]}</button>
  ${mode==='masuk'?'<button type="button" data-g="lupa" class="text-pri font-label text-label-lg min-h-[36px]">Lupa kata sandi?</button>':mode==='lupa'?'<button type="button" data-g="masuk" class="text-pri font-label text-label-lg min-h-[36px]">Kembali ke halaman masuk</button>':''}
 </form></div></div>`;
 gate.querySelector('#g-email,#g-pass')?.focus();
}
function say(text,ok){const m=document.getElementById('g-msg');if(!m)return;m.textContent=text;m.className='text-body-md '+(ok?'text-ok':'text-err');m.hidden=false}

document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b&&gate&&gate.contains(b))showGate(b.dataset.g)});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='g-form')return;e.preventDefault();e.stopPropagation();
 const email=document.getElementById('g-email')?.value.trim(),pass=document.getElementById('g-pass')?.value,btn=document.getElementById('g-btn');
 if(mode!=='baru'&&!/^\S+@\S+\.\S+$/.test(email||''))return say('Masukkan email yang benar.');
 if(mode!=='lupa'&&(pass||'').length<6)return say('Kata sandi minimal 6 karakter.');
 btn.disabled=true;btn.style.opacity=.6;
 try{
  if(mode==='masuk'){const{error}=await sb.auth.signInWithPassword({email,password:pass});if(error)throw error}
  else if(mode==='daftar'){const{data,error}=await sb.auth.signUp({email,password:pass,options:{emailRedirectTo:location.origin}});if(error)throw error;if(!data.session)say('Akun dibuat. Cek email Anda dan klik link konfirmasi, lalu masuk.',true)}
  else if(mode==='lupa'){const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});if(error)throw error;say('Link sudah dikirim. Cek email Anda.',true)}
  else{const{error}=await sb.auth.updateUser({password:pass});if(error)throw error;say('Kata sandi diperbarui.',true);setTimeout(()=>enter(user),700)}
 }catch(err){say(msg(err))}
 btn.disabled=false;btn.style.opacity='';
},true);

function enter(u){
 if(entered)return;
 if(localStorage.getItem(OWN)!==u.id){try{localStorage.removeItem(LS);localStorage.setItem(OWN,u.id)}catch{}location.reload();return}
 if(gate){gate.remove();gate=null;document.documentElement.style.overflow=''}
 entered=true;resolveUser(u);addLogout(u);
}
function addLogout(u){
 if(document.getElementById('lo-box'))return;
 const box=document.createElement('div');box.id='lo-box';box.className='flex flex-col gap-1';
 box.innerHTML=`<p class="px-1 text-body-md text-inkv truncate" title="${esc(u.email)}">${esc(u.email)}</p><button type="button" data-lo class="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-md bg-errc text-onerrc font-label text-label-md"><span class="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>Keluar akun</button>`;
 document.getElementById('sync')?.parentElement?.appendChild(box);
 const mb=document.createElement('button');mb.type='button';mb.setAttribute('data-lo','');mb.setAttribute('aria-label','Keluar akun');
 mb.className='w-11 h-11 rounded-md bg-errc text-onerrc flex items-center justify-center shrink-0';mb.innerHTML='<span class="material-symbols-outlined" aria-hidden="true">logout</span>';
 document.getElementById('m-total')?.after(mb);
}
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
