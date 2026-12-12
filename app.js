const $=s=>document.querySelector(s),app=$('#app'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Squad snapshot: 12 Dec 2026 (mylineups.app). number|name|group|country
const BASE='1 Lammens GK BEL,12 Darlow GK WAL,22 Heaton GK ENG,45 Mee GK NIR,2 Dalot DF POR,3 Mazraoui DF MAR,4 de_Ligt DF NED,5 Maguire DF ENG,6 Martínez DF ARG,15 Yoro DF FRA,23 Shaw DF ENG,26 Heaven DF ENG,7 Mount MF ENG,8 B._Fernandes MF POR,17 Santos MF BRA,18 Tielemans MF BEL,20 Baleba MF CMR,25 Ugarte MF URU,37 Mainoo MF ENG,38 J._Fletcher MF ENG,39 T._Fletcher MF SCO,41 Amass MF ENG,9 Rashford FW ENG,10 Cunha FW BRA,11 Zirkzee FW NED,13 Dorgu FW DEN,16 Amad FW CIV,19 Mbeumo FW CMR,30 Šeško FW SVN,31 Lacey FW ENG'.split(',').map(s=>{const[n,name,g,c]=s.split(' ');return{n:+n,name:name.replace('_',' '),g,c}});
const F={'4-2-3-1':[4,2,3,1],'3-4-2-1':[3,4,2,1],'4-4-2':[4,4,2],'4-3-3':[4,3,3],'3-2-4-1':[3,2,4,1],'2-3-4-1':[2,3,4,1],'4-5-1':[4,5,1],'4-1-4-1':[4,1,4,1],'4-4-1-1':[4,4,1,1],'4-3-2-1':[4,3,2,1],'4-1-2-1-2':[4,1,2,1,2],'4-2-2-2':[4,2,2,2],'3-5-2':[3,5,2],'3-4-3':[3,4,3],'3-4-1-2':[3,4,1,2],'3-1-4-2':[3,1,4,2],'5-3-2':[5,3,2],'5-4-1':[5,4,1],'5-2-3':[5,2,3],'4-6-0':[4,6]};
const THEMES=['grass','dark','night','neon','ice','retro','ucl'],PH={xi:'Starting XI',att:'In possession',def:'Out of possession'};
const XI=[1,2,15,5,23,18,17,19,8,7,10];
const spots=f=>{const r=F[f],a=[[50,91]];r.forEach((n,i)=>{for(let j=0;j<n;j++)a.push([n<4?(j+1)*100/(n+1):12+j*76/(n-1),74-i*60/(r.length-1)])});return a};
const phase=f=>({f,xi:[...XI],xy:spots(f)});
const fresh=()=>({cap:8,note:'',xi:phase('4-2-3-1'),att:phase('3-2-4-1'),def:phase('4-4-2')});
const store=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}};
let db,user,custom=[],plans,cur,ph='xi',sel=null,flt='All';
const T=()=>plans[cur],save=()=>localStorage['mu2'+user.id]=JSON.stringify({plans,cur});
const squad=()=>BASE.concat(custom),P=n=>squad().find(p=>p.n==n)||{n,name:'?',g:''};
const shirt=p=>`<svg viewBox="0 0 40 36" class="kit ${p.g=='GK'?'gk':''}"><path d="M12 2L2 8l4 9 5-2v19h18V15l5 2 4-9L28 2q-8 7-16 0z"/><text x="20" y="25">${p.n}</text></svg>`;
function pitch(){const t=T()[ph];return `<div class="pitch ${localStorage.muPitch||'grass'}"><i class="mid"></i><i class="circle"></i><i class="box top"></i><i class="box bot"></i>${t.xi.map((n,i)=>`<button class="tok ${sel===i?'sel':''}" data-i="${i}" style="left:${t.xy[i][0]}%;top:${t.xy[i][1]}%">${shirt(P(n))}<span>${esc(P(n).name)}${T().cap==n?' <b>C</b>':''}</span></button>`).join('')}</div>`}
const opt=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
const views={
home(){const x=T().xi;return `<section class="hero"><img src="icon-512.png" alt="App logo"><div><h1>Manchester United</h1><p>Head coach: Mauricio Pochettino</p></div></section>
<div class="stats"><div><b>${squad().length}</b>Players</div><div><b>${x.f}</b>Shape</div><div><b>18th</b>League, 11 pts</div></div>
<div class="card"><h3>Next on the fixture list</h3><p>Crystal Palace (away), Premier League, 13 December</p><h3>Latest result</h3><p>United 3–1 Coventry City, 5 December</p></div><h2>${esc(cur)}</h2>${pitch()}`},
tactics(){const t=T()[ph],bench=squad().filter(p=>!t.xi.includes(p.n));return `<div class="tabs">${Object.entries(PH).map(([k,v])=>`<button data-ph="${k}" class="${k==ph?'on':''}">${v}</button>`).join('')}</div>
<div class="bar"><select id="f" aria-label="Formation">${opt(Object.keys(F),t.f)}</select><select id="th" aria-label="Pitch theme">${opt(THEMES,localStorage.muPitch||'grass')}</select></div>
<div class="cols">${pitch()}<div><p class="hint">Drag to move. Tap two players to swap, or tap one then a substitute.</p><div class="bar"><button data-a="cap">Make captain</button><button data-a="png">Save image</button><button data-a="reset">Reset shape</button></div>
<div class="bench">${bench.map(p=>`<button data-b="${p.n}">${shirt(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>
<textarea id="note" placeholder="Match plan notes">${esc(T().note)}</textarea></div></div>`},
squad:()=>`<h1>Squad</h1><div class="tabs">${['All','GK','DF','MF','FW'].map(g=>`<button data-g="${g}" class="${g==flt?'on':''}">${g}</button>`).join('')}</div><div class="grid">${squad().filter(p=>flt=='All'||p.g==flt).map(p=>`<div class="card player">${shirt(p)}<div><b>${esc(p.name)}</b><small>${p.g} ${esc(p.c)}</small></div>${p.id?`<button data-del="${p.id}">Remove</button>`:''}</div>`).join('')}</div>
<form class="card" id="add"><h3>Add a player</h3><input name="name" placeholder="Name" required><input name="number" type="number" min="1" max="99" placeholder="Shirt number" required><select name="position">${opt(['GK','DF','MF','FW'])}</select><button>Add player</button></form>`,
more:()=>`<h1>Plans</h1><div class="card">${Object.keys(plans).map(k=>`<div class="bar"><button data-plan="${esc(k)}" class="${k==cur?'on':''}">${esc(k)}</button>${k!=cur?`<button data-drop="${esc(k)}">Delete</button>`:''}</div>`).join('')}<form id="np" class="bar"><input name="name" placeholder="New plan name" required><button>Create</button></form></div><div class="card"><p>${esc(user.email)}</p><button data-a="out">Sign out</button></div>`};
function render(){if(!user)return;const r=views[location.hash.slice(1)]?location.hash.slice(1):'home';app.innerHTML=views[r]();
$('#nav').innerHTML=[['home','Home'],['squad','Squad'],['tactics','Tactics'],['more','Plans']].map(([k,v])=>`<a href="#${k}" class="${k==r?'on':''}">${v}</a>`).join('');
if(r=='tactics'){$('#f').onchange=e=>{const t=T()[ph];t.f=e.target.value;t.xy=spots(t.f);save();render()};$('#th').onchange=e=>{localStorage.muPitch=e.target.value;render()};$('#note').oninput=e=>{T().note=e.target.value;save()};drag()}
const add=$('#add');if(add)add.onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(add));if(squad().some(p=>p.n==o.number))return alert('That shirt number is taken.');const{error}=await db.from('players').insert(o);error?alert(error.message):load()};
const np=$('#np');if(np)np.onsubmit=e=>{e.preventDefault();const k=new FormData(np).get('name').trim();if(!k)return;plans[k]??=fresh();cur=k;save();render()}}
function drag(){const box=$('.cols .pitch');box.querySelectorAll('.tok').forEach(b=>b.onpointerdown=e=>{const i=+b.dataset.i,x0=e.clientX,y0=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);
b.onpointermove=m=>{if(Math.hypot(m.clientX-x0,m.clientY-y0)<6&&!moved)return;moved=true;const r=box.getBoundingClientRect(),c=v=>Math.max(6,Math.min(94,v)),xy=[c((m.clientX-r.left)/r.width*100),c((m.clientY-r.top)/r.height*100)];T()[ph].xy[i]=xy;b.style.left=xy[0]+'%';b.style.top=xy[1]+'%'};
b.onpointerup=()=>{b.onpointermove=b.onpointerup=null;if(!moved){const a=T()[ph].xi;if(sel===null)sel=i;else{[a[sel],a[i]]=[a[i],a[sel]];sel=null}}save();render()}})}
function png(){const t=T()[ph],c=document.createElement('canvas'),g=c.getContext('2d');c.width=800;c.height=1100;g.fillStyle='#14090a';g.fillRect(0,0,800,1100);g.strokeStyle='#ffffff66';g.lineWidth=3;g.strokeRect(30,90,740,980);g.textAlign='center';g.fillStyle='#fff';g.font='bold 32px sans-serif';g.fillText(`${PH[ph]} · ${t.f}`,400,55);
t.xi.forEach((n,i)=>{const x=30+t.xy[i][0]*7.4,y=90+t.xy[i][1]*9.6;g.fillStyle='#da291c';g.beginPath();g.arc(x,y,30,0,7);g.fill();g.fillStyle='#fff';g.font='bold 24px sans-serif';g.fillText(n,x,y+8);g.font='20px sans-serif';g.fillText(P(n).name+(T().cap==n?' (C)':''),x,y+56)});
c.toBlob(async b=>{const f=new File([b],'lineup.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click()})}
app.onclick=async e=>{const el=e.target.closest('button');if(!el)return;const d=el.dataset;
if(d.ph){ph=d.ph;sel=null}else if(d.g)flt=d.g;else if(d.plan)cur=d.plan;else if(d.drop){if(!confirm('Delete this plan?'))return;delete plans[d.drop]}
else if(d.b){if(sel===null)return alert('Tap a player on the pitch first.');T()[ph].xi[sel]=+d.b;sel=null}
else if(d.del){if(!confirm('Remove this player?'))return;const{error}=await db.from('players').delete().eq('id',d.del);return error?alert(error.message):load()}
else if(d.a=='cap'){if(sel===null)return alert('Tap a player first.');T().cap=T()[ph].xi[sel];sel=null}
else if(d.a=='reset'){const t=T()[ph];t.xy=spots(t.f)}else if(d.a=='png')return png();else if(d.a=='out')return db.auth.signOut();else return;
save();render()};
async function load(){const{data,error}=await db.from('players').select('*');if(error)alert(error.message);
custom=(data||[]).filter(r=>r.number&&!BASE.some(p=>p.n==r.number)).map(r=>({id:r.id,n:r.number,name:r.name,g:r.position,c:r.nationality||''}));
const s=store('mu2'+user.id);plans=s?.plans||{'Matchday plan':fresh()};cur=s?.cur&&plans[s.cur]?s.cur:Object.keys(plans)[0];
for(const p of Object.values(plans))for(const k in PH)p[k].xi=p[k].xi.map((n,i)=>squad().some(q=>q.n==n)?n:XI[i]);render()}
const clean=v=>String(v||'').trim();let url='';try{url=new URL(clean(MU.url||localStorage.muUrl)).origin}catch{}
const key=clean(MU.key||localStorage.muKey);
function setup(){app.innerHTML=`<div class="card auth"><h1>Connect Supabase</h1><input id="u" placeholder="Project URL"><input id="k" placeholder="anon key"><button id="s">Save</button></div>`;$('#s').onclick=()=>{localStorage.muUrl=$('#u').value;localStorage.muKey=$('#k').value;location.reload()}}
function login(){$('#nav').innerHTML='';app.innerHTML=`<form class="card auth" id="l"><img src="icon-512.png" alt="App logo"><h1>MUFC HQ</h1><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password" minlength="6" required><button value="in">Sign in</button><button value="up" class="ghost">Create account</button><p id="msg" role="status"></p></form>`;
$('#l').onsubmit=async e=>{e.preventDefault();const c=Object.fromEntries(new FormData(e.target)),say=t=>$('#msg').textContent=t;say('Please wait…');try{const r=await(e.submitter?.value=='up'?db.auth.signUp(c):db.auth.signInWithPassword(c));say(r.error?r.error.message:r.data.session?'':'Check your email to confirm, then sign in.')}catch(x){say(x.message)}}}
onhashchange=()=>{sel=null;render()};
if(!url||!key||!window.supabase)setup();else{db=supabase.createClient(url,key);db.auth.onAuthStateChange((_,s)=>setTimeout(()=>{const u=s?.user;if(!u){user=null;login()}else if(u.id!=user?.id){user=u;load()}}))}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
