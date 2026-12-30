(()=>{
/* ===== CHỈ CẦN SỬA 2 DÒNG NÀY ===== */
const CFG=Object.assign({
  url:'https://pairybjfenrfnyagrplx.supabase.co',        // dạng https://xxxx.supabase.co
  key:'sb_publishable_ZnsLf3nhUn09zknvqLVPhQ_MkEZ8lsl',    // dạng sb_publishable_... (KHÔNG dùng secret key)
  google:true, facebook:false
},window.CZ_CONFIG||{});
/* ================================= */
const SYNC=/^(cz26|cce|czViDictionary)/;
const LS=localStorage,set0=Storage.prototype.setItem,del0=Storage.prototype.removeItem;
const get=k=>{try{return LS.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{v==null?del0.call(LS,k):set0.call(LS,k,v)}catch(e){}};
const keys=()=>Object.keys(LS).filter(k=>SYNC.test(k));
const baseAll=()=>{try{return JSON.parse(get('czsync_base'))||{}}catch(e){return {}}};

/* ---- Gộp dữ liệu: base = lần đồng bộ trước, a = máy này, b = máy chủ ---- */
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const canon=x=>Array.isArray(x)?'['+x.map(canon)+']':isObj(x)?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k]))+'}':JSON.stringify(x);
const same=(x,y)=>canon(x)===canon(y);
const stamp=o=>o.updated||o.reviewed||o.last||0;
function merge(o,a,b){
  if(same(a,b))return a;
  if(o!==undefined&&same(a,o))return b;
  if(o!==undefined&&same(b,o))return a;
  if(a===undefined)return b;
  if(b===undefined)return a;
  if(isObj(a)&&isObj(b)){
    if(stamp(a)&&stamp(b)&&stamp(a)!==stamp(b))return stamp(a)>stamp(b)?a:b;
    const r={};
    for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const v=merge(isObj(o)?o[k]:undefined,a[k],b[k]);if(v!==undefined)r[k]=v}
    return r;
  }
  if(Array.isArray(a)&&Array.isArray(b)){
    const m=x=>new Map((Array.isArray(x)?x:[]).map(i=>[canon(i),i])),O=m(o),A=m(a),B=m(b),r=[];
    for(const [k,v] of new Map([...B,...A]))if(O.has(k)?A.has(k)&&B.has(k):true)r.push(v);
    return r;
  }
  if(o===undefined){
    if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
    if(typeof a==='boolean')return a||b;
    if(a===''||a===null)return b;
  }
  return a;
}
const dec=(k,s)=>{if(s==null)return undefined;if(k.startsWith('cz26w'))return s;try{return JSON.parse(s)}catch(e){return s}};
const enc=(k,v)=>v===undefined?null:(k.startsWith('cz26w')||typeof v==='string')?v:JSON.stringify(v);

/* ---- Đồng bộ ---- */
let sb=null,user=null,timer,chain=Promise.resolve(),mode='in';
async function doSync(apply){
  if(!user)return false;
  const uid=user.id;
  const {data,error}=await sb.from('user_data').select('key,value').eq('user_id',uid);
  if(error)throw error;
  if(!user||user.id!==uid)return false;
  const remote=Object.fromEntries(data.map(r=>[r.key,r.value])),base=baseAll(),rows=[];
  let changed=false;
  for(const k of new Set([...keys(),...Object.keys(remote),...Object.keys(base)].filter(k=>SYNC.test(k)))){
    const L=dec(k,get(k)),R=dec(k,remote[k]),m=merge(dec(k,base[k]),L,R),s=enc(k,m);
    if(!same(m,R))rows.push({user_id:uid,key:k,value:s,updated_at:new Date().toISOString()});
    if(same(m,L))base[k]=s;
    else{changed=true;if(apply){put(k,s);base[k]=s}}
  }
  if(rows.length){const r=await sb.from('user_data').upsert(rows,{onConflict:'user_id,key'});if(r.error)throw r.error}
  put('czsync_base',JSON.stringify(base));
  return changed;
}
function sync(apply){
  const p=chain.then(async()=>{
    status('Đang đồng bộ…');
    const changed=await doSync(apply);
    status('Đã đồng bộ');
    if(changed){if(apply)location.reload();else banner()}
    return true;
  }).catch(e=>{console.warn('sync',e);status('Chưa đồng bộ được. Dữ liệu vẫn lưu trên máy này.');return false});
  chain=p;return p;
}
const later=()=>{if(!user)return;clearTimeout(timer);timer=setTimeout(()=>sync(false),2500)};
Storage.prototype.setItem=function(k,v){set0.call(this,k,v);if(this===LS&&SYNC.test(k))later()};
Storage.prototype.removeItem=function(k){del0.call(this,k);if(this===LS&&SYNC.test(k))later()};
const wipe=()=>{keys().forEach(k=>put(k,null));put('czsync_base',null);put('czsync_owner',null)};

/* ---- Giao diện ---- */
document.body.insertAdjacentHTML('beforeend',`<style>
#acct{position:fixed;z-index:30;left:62px;top:calc(env(safe-area-inset-top,0px) + 14px);width:42px;height:42px;padding:0;border-radius:50%;border:2px solid var(--line);background:var(--card);font-size:1.1rem;cursor:pointer}
#acct.on{border-color:var(--c);background:var(--dot)}
#adlg{width:min(340px,92vw);box-sizing:border-box;border:2px solid var(--line);border-radius:24px;background:var(--card);color:var(--ink);padding:20px}
#adlg::backdrop{background:#0008}
#adlg.full{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0;padding:max(32px,env(safe-area-inset-top)) max(24px,calc((100vw - 360px)/2));background:var(--bg);text-align:center}
#adlg h2{margin:0 0 8px}
#adlg input,#adlg .b{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:12px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
#adlg .b{font-weight:800;cursor:pointer}
#adlg .p{background:var(--c);color:var(--bg);border-color:var(--c)}
#adlg [hidden]{display:none}
#amsg{min-height:1.2em;font-size:.9rem}
#aban{position:fixed;z-index:40;left:50%;transform:translateX(-50%);bottom:90px;padding:10px 18px;border-radius:99px;border:0;background:var(--c);color:var(--bg);font:inherit;cursor:pointer}
</style>
<button id="acct" type="button" aria-label="Tài khoản">👤</button>
<dialog id="adlg" aria-label="Tài khoản">
 <h2 id="at"></h2><p id="aw"></p>
 <div id="aout">
  <button class="b" type="button" id="ag">Tiếp tục với Google</button>
  <button class="b" type="button" id="af">Tiếp tục với Facebook</button>
  <input id="ae" type="email" placeholder="Email" autocomplete="email">
  <input id="ap" type="password" placeholder="Mật khẩu (ít nhất 8 ký tự)" autocomplete="current-password">
  <button class="b p" type="button" id="ago"></button>
  <button class="b" type="button" id="asw"></button>
 </div>
 <div id="ain">
  <button class="b p" type="button" id="asy">Đồng bộ ngay</button>
  <button class="b" type="button" id="abye">Đăng xuất</button>
 </div>
 <p id="amsg" role="status"></p>
 <button class="b" type="button" id="ax">Đóng</button>
</dialog>`);
const $=id=>document.getElementById(id),dlg=$('adlg');
const msg=t=>$('amsg').textContent=t,status=msg;
function paint(){
  $('at').textContent=user?'Tài khoản của bạn':mode==='in'?'Đăng nhập':'Đăng ký';
  $('aw').textContent=user?(user.email||''):'Lưu tiến trình và học tiếp trên máy khác.';
  $('aout').hidden=!!user;$('ain').hidden=!user;
  $('ag').hidden=!CFG.google;$('af').hidden=!CFG.facebook;
  $('ago').textContent=mode==='in'?'Đăng nhập':'Tạo tài khoản';
  $('asw').textContent=mode==='in'?'Chưa có tài khoản? Đăng ký':'Đã có tài khoản? Đăng nhập';
  $('acct').classList.toggle('on',!!user);
  $('ax').textContent=user?'Đóng':'Học thử, đăng nhập sau';
}
function gate(){
  let skip;try{skip=sessionStorage.getItem('czskip')}catch(e){}
  if(user||skip||dlg.open)return;
  dlg.classList.add('full');paint();dlg.showModal();
  document.documentElement.classList.remove('czgate');
}
function banner(){
  if($('aban'))return;
  const b=document.createElement('button');b.id='aban';b.type='button';b.textContent='Có tiến trình mới từ máy khác. Tải lại';
  b.onclick=async()=>{b.disabled=true;await sync(true);location.reload()};document.body.append(b);
}
$('acct').onclick=()=>{dlg.classList.remove('full');msg(sb?'':'Tính năng tài khoản chưa được bật.');paint();dlg.showModal()};
$('ax').onclick=()=>{if(!user)try{sessionStorage.setItem('czskip','1')}catch(e){}dlg.close()};
dlg.addEventListener('cancel',e=>{if(dlg.classList.contains('full'))e.preventDefault()});
$('asw').onclick=()=>{mode=mode==='in'?'up':'in';msg('');paint()};
$('ago').onclick=async()=>{
  if(!sb)return msg(CFG.url.startsWith('https://')?'Đang kết nối, thử lại sau vài giây.':'Tính năng tài khoản chưa được bật.');
  const email=$('ae').value.trim(),password=$('ap').value;
  if(!email||password.length<8)return msg('Nhập email và mật khẩu từ 8 ký tự.');
  msg('Đang xử lý…');
  const {data,error}=mode==='in'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password});
  if(error)return msg((mode==='in'?'Không đăng nhập được: ':'Không đăng ký được: ')+error.message);
  $('ap').value='';
  if(!data.session)msg('Hãy mở email để xác nhận rồi đăng nhập.');
};
const oauth=provider=>async()=>{if(!sb)return;const {error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+location.pathname}});if(error)msg(error.message)};
$('ag').onclick=oauth('google');$('af').onclick=oauth('facebook');
$('asy').onclick=()=>sync(false);
$('abye').onclick=async()=>{
  msg('Đang lưu trước khi đăng xuất…');
  if(!await sync(true))return msg('Chưa lưu được lên máy chủ nên chưa đăng xuất. Kiểm tra mạng rồi thử lại.');
  clearTimeout(timer);user=null;
  await sb.auth.signOut({scope:'local'});
  wipe();location.reload();
};

/* ---- Khởi động ---- */
function onUser(u){
  if(!u){user=null;paint();gate();return}
  if(user&&user.id===u.id)return;
  user=u;
  document.documentElement.classList.remove('czgate');
  if(dlg.classList.contains('full'))dlg.close();
  const owner=get('czsync_owner');
  if(!owner&&!get('czsync_backup'))put('czsync_backup',JSON.stringify(Object.fromEntries(keys().map(k=>[k,get(k)]))));
  const switched=owner&&owner!==u.id;
  if(switched)wipe();
  put('czsync_owner',u.id);paint();
  sync(true).then(()=>{if(switched)location.reload()});
}
function start(){
  sb=window.supabase.createClient(CFG.url,CFG.key);
  sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>onUser(s&&s.user),0));
  document.addEventListener('visibilitychange',()=>{if(user)sync(false)});
  addEventListener('online',()=>{if(user)sync(false)});
}
paint();
if(!get('czsync_owner'))gate();
if(!CFG.url.startsWith('https://')){gate();return}
if(window.supabase)return start();
const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';sc.onload=start;sc.onerror=gate;document.head.append(sc);
})();
