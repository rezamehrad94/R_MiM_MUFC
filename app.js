const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cfg={url:MU.url||localStorage.muUrl,key:MU.key||localStorage.muKey};
const clean=v=>String(v||'').trim(),origin=v=>{try{return new URL(clean(v)).origin}catch{return ''}};
cfg.url=origin(cfg.url);cfg.key=clean(cfg.key);
let db,user,players=[],projects=[],q='',pos='';
const POS=['GK','RB','CB','LB','DM','CM','AM','RW','LW','ST'];
// [key,label,type,options]
const PF=[['name','نام بازیکن'],['number','شماره پیراهن','number'],['position','پست اصلی','select',POS],['secondary','پست‌های دیگر'],['nationality','ملیت'],['birth_date','تاریخ تولد','date'],['height','قد (سانتی‌متر)','number'],['foot','پای تخصصی','select',['','راست','چپ','هر دو']],['status','وضعیت','select',['آماده','مصدوم','محروم','قرضی']],['notes','یادداشت','area']];
const JF=[['name','نام پروژه'],['manager','سرمربی'],['formation','ترکیب مورد علاقه'],['philosophy','فلسفه بازی','area'],['budget','بودجه اولیه (€)','number']];

function form(title,fields,data,save){
 dlg.innerHTML=`<h3>${title}</h3><form>${fields.map(([k,l,t,o])=>`<label>${l}${t=='select'?`<select name="${k}">${o.map(x=>`<option ${data[k]==x?'selected':''}>${x}</option>`).join('')}</select>`:t=='area'?`<textarea name="${k}">${esc(data[k])}</textarea>`:`<input name="${k}" type="${t||'text'}" value="${esc(data[k])}" ${k=='name'?'required':''} ${t=='number'?'min="0"':''}>`}</label>`).join('')}<div class="row"><button>ذخیره</button><button type="button" class="g" id="x">انصراف</button></div></form>`;
 $('#x').onclick=()=>dlg.close();
 dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
  for(const[k,,t]of fields)if((t=='number'||t=='date')&&o[k]==='')o[k]=null;
  if(await save(o))dlg.close()};
 dlg.showModal();
}
function ok({error}){if(error)alert('خطا: '+error.message);return !error}
async function write(table,row,id){const t=db.from(table);if(!ok(await(id?t.update(row).eq('id',id):t.insert(row))))return false;await load();return true}
function remove(table,id){
 dlg.innerHTML='<h3>حذف شود؟</h3><p class="mu">این کار برگشت ندارد.</p><div class="row"><button id="y">حذف</button><button class="g" id="x">انصراف</button></div>';
 $('#x').onclick=()=>dlg.close();$('#y').onclick=async()=>{if(ok(await db.from(table).delete().eq('id',id))){dlg.close();await load()}};dlg.showModal();
}
async function load(){
 app.innerHTML='<p class="mu">در حال بارگذاری…</p>';
 const[a,b]=await Promise.all([db.from('players').select('*').order('number'),db.from('projects').select('*').order('created_at',{ascending:false})]);
 if(a.error||b.error){app.innerHTML=`<div class="cd"><h3>اتصال به دیتابیس ناموفق بود</h3><p class="mu">${esc((a.error||b.error).message)}</p><button onclick="load()">تلاش دوباره</button></div>`;return}
 players=a.data;projects=b.data;render();
}
const active=()=>projects.find(p=>p.id==localStorage.muActive)||projects[0];
const card=(h,b)=>`<div class="cd"><h3>${h}</h3>${b}</div>`;
const empty=t=>`<p class="mu">${t}</p>`;
const actions=(kind,id)=>`<button class="g" data-a="edit-${kind}" data-id="${id}">ویرایش</button><button class="g" data-a="del-${kind}" data-id="${id}">حذف</button>`;
function list(){
 const r=players.filter(p=>(!pos||p.position==pos)&&p.name.toLowerCase().includes(q.toLowerCase()));
 return r.map(p=>`<div class="cd"><div class="row"><span class="num">${esc(p.number??'–')}</span><div class="grow"><b>${esc(p.name)}</b><br><small>${esc([p.position,p.nationality,p.status].filter(Boolean).join(' | '))}</small></div></div><details><summary>پروفایل</summary>${PF.slice(3).filter(([k])=>p[k]).map(([k,l])=>`<div><small>${l}:</small> ${esc(p[k])}</div>`).join('')}</details><div class="row">${actions('player',p.id)}</div></div>`).join('')||empty('بازیکنی پیدا نشد. با دکمه «بازیکن جدید» اضافه کن.');
}
const projectList=()=>projects.map(p=>card(esc(p.name)+(p.id==active().id?' (فعال)':''),`<p class="mu">${esc(p.manager||'سرمربی ثبت نشده')} ${esc(p.formation||'')}</p><div class="row"><button data-a="use" data-id="${p.id}">انتخاب</button>${actions('project',p.id)}</div>`)).join('')||empty('هنوز پروژه‌ای نساخته‌ای.');
const soon=(t,d)=>`<h1>${t}</h1>${card('در فازهای بعدی',empty(d))}`;
const views={
 home(){const a=active(),out=players.filter(p=>p.status!='آماده').length;
  return `<header class="hero"><img src="icon-192.png" alt="لوگو"><div><h1>Manchester United</h1><small>اتاق مدیریت شخصی</small></div></header><div class="grid">
  ${card('پروژه فعال',a?`<b>${esc(a.name)}</b>`:empty('پروژه‌ای نداری.'))}
  ${card('سرمربی',a?.manager?`<b>${esc(a.manager)}</b><p class="mu">${esc(a.formation)}</p>`:empty('ثبت نشده'))}
  ${card('اسکواد',`<span class="num">${players.length}</span> بازیکن، ${out} خارج از دسترس`)}
  ${card('بودجه اولیه',a?.budget!=null?`<span class="num">€${Number(a.budget).toLocaleString('en')}</span>`:empty('ثبت نشده'))}
  ${card('پروژه‌های اخیر',projects.slice(0,3).map(p=>`<div>${esc(p.name)}</div>`).join('')||empty('خالی'))}
  ${card('دسترسی سریع','<div class="row"><button data-a="add-player">بازیکن جدید</button><button class="g" data-a="add-project">پروژه جدید</button></div>')}</div>`},
 squad:()=>`<div class="row"><h1 class="grow">اسکواد</h1><button data-a="add-player">بازیکن جدید</button></div><input id="q" placeholder="جستجوی نام" value="${esc(q)}"><select id="pos"><option value="">همه پست‌ها</option>${POS.map(x=>`<option ${x==pos?'selected':''}>${x}</option>`).join('')}</select><div class="grid" id="list">${list()}</div>`,
 tactics:()=>soon('آزمایشگاه تاکتیک','زمین تعاملی و سه فاز تاکتیکی در فاز ۰۳ ساخته می‌شود.'),
 transfers:()=>soon('اتاق نقل‌وانتقالات','مدیریت خرید و فروش در فاز ۰۵ ساخته می‌شود.'),
 scouting:()=>soon('استعدادیابی','گزارش‌های اسکاوت در فاز ۰۵ ساخته می‌شود.'),
 projects:()=>`<div class="row"><h1 class="grow">پروژه‌ها و سرمربی‌ها</h1><button data-a="add-project">پروژه جدید</button></div><div class="grid">${projectList()}</div>`,
 more:()=>`<h1>بیشتر</h1><div class="grid">${card('بخش‌ها','<div class="row"><button class="g" data-a="go-projects">پروژه‌ها و سرمربی</button><button class="g" data-a="go-scouting">استعدادیابی</button></div>')}${card('حساب',`<p class="mu">${esc(user.email)}</p><button data-a="out">خروج</button>`)}</div>`
};
function render(){
 if(!user)return;const r=views[location.hash.slice(1)]?location.hash.slice(1):'home';
 app.innerHTML=views[r]();
 $('#nav').innerHTML=Object.entries({home:'خانه',squad:'اسکواد',tactics:'تاکتیک',transfers:'انتقالات',more:'بیشتر'}).map(([k,v])=>`<a href="#${k}" class="${k==r?'on':''}">${v}</a>`).join('');
 if(r=='squad'){$('#q').oninput=e=>{q=e.target.value;$('#list').innerHTML=list()};$('#pos').onchange=e=>{pos=e.target.value;$('#list').innerHTML=list()}}
}
app.onclick=e=>{const{a,id}=e.target.dataset;if(!a)return;const[verb,kind]=a.split('-');
 if(a=='out')return db.auth.signOut();
 if(a=='use'){localStorage.muActive=id;return render()}
 if(verb=='go')return location.hash=kind;
 const table=kind+'s',fields=kind=='player'?PF:JF,title=kind=='player'?'بازیکن':'پروژه';
 if(verb=='del')return remove(table,id);
 const row=(kind=='player'?players:projects).find(x=>x.id==id);
 form(title,fields,row||{},o=>write(table,o,row?.id));
};
function setup(){app.innerHTML=`<div class="cd"><h1>اتصال Supabase</h1><input id="u" dir="ltr" placeholder="Project URL"><input id="k" dir="ltr" placeholder="anon key"><button id="s">ذخیره</button></div>`;
 $('#s').onclick=()=>{localStorage.muUrl=$('#u').value.trim();localStorage.muKey=$('#k').value.trim();location.reload()}}
function login(){$('#nav').innerHTML='';dlg.close();
 app.innerHTML=`<div class="cd" style="max-width:400px;margin:6vh auto"><header class="hero"><img src="icon-192.png" alt="لوگو"><h1>MUFC HQ</h1></header><form id="f"><input name="email" type="email" placeholder="ایمیل" dir="ltr" required><input name="password" type="password" placeholder="رمز (حداقل ۶ نویسه)" dir="ltr" minlength="6" required><div class="row"><button value="in">ورود</button><button value="up" class="g">ثبت‌نام</button></div></form><p class="mu" id="msg" role="status"></p><small dir="ltr">${esc(cfg.url)}</small><br><button class="g" id="rs">تغییر اتصال</button></div>`;
 $('#rs').onclick=()=>{delete localStorage.muUrl;delete localStorage.muKey;setup()};
 $('#f').onsubmit=async e=>{e.preventDefault();const c=Object.fromEntries(new FormData(e.target));
  const up=e.submitter?.value=='up',say=t=>$('#msg').textContent=t;say('در حال ارسال…');
  try{const r=await(up?db.auth.signUp(c):db.auth.signInWithPassword(c));
   if(r.error)say('خطا: '+r.error.message);else say(r.data.session?'وارد شدی.':'اگر این ایمیل جدید است، لینک تأیید را باز کن و بعد وارد شو.')}
  catch(err){say('خطا: '+err.message)}}}
onhashchange=render;
if(!cfg.url||!cfg.key||!window.supabase)setup();
else{db=supabase.createClient(cfg.url,cfg.key);
 db.auth.onAuthStateChange((_,s)=>setTimeout(()=>{const u=s?.user;if(!u){user=null;players=[];projects=[];login()}else if(u.id!=user?.id){user=u;load()}}))}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
