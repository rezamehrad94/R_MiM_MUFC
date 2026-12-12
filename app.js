const $=s=>document.querySelector(s),app=$('#app'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Squad snapshot: 12 Dec 2026 (mylineups.app). number|name|group|country
const BASE='1 Lammens GK BEL,12 Darlow GK WAL,22 Heaton GK ENG,45 Mee GK NIR,2 Dalot DF POR,3 Mazraoui DF MAR,4 de_Ligt DF NED,5 Maguire DF ENG,6 Martínez DF ARG,15 Yoro DF FRA,23 Shaw DF ENG,26 Heaven DF ENG,7 Mount MF ENG,8 B._Fernandes MF POR,17 Santos MF BRA,18 Tielemans MF BEL,20 Baleba MF CMR,25 Ugarte MF URU,37 Mainoo MF ENG,38 J._Fletcher MF ENG,39 T._Fletcher MF SCO,41 Amass MF ENG,9 Rashford FW ENG,10 Cunha FW BRA,11 Zirkzee FW NED,13 Dorgu FW DEN,16 Amad FW CIV,19 Mbeumo FW CMR,30 Šeško FW SVN,31 Lacey FW ENG'.split(',').map(s=>{const[n,name,g,c]=s.split(' ');return{n:+n,name:name.replace('_',' '),g,c}});
const F={'4-2-3-1':[4,2,3,1],'3-4-2-1':[3,4,2,1],'4-4-2':[4,4,2],'4-3-3':[4,3,3],'3-2-4-1':[3,2,4,1],'2-3-4-1':[2,3,4,1],'4-5-1':[4,5,1],'4-1-4-1':[4,1,4,1],'4-4-1-1':[4,4,1,1],'4-3-2-1':[4,3,2,1],'4-1-2-1-2':[4,1,2,1,2],'4-2-2-2':[4,2,2,2],'3-5-2':[3,5,2],'3-4-3':[3,4,3],'3-4-1-2':[3,4,1,2],'3-1-4-2':[3,1,4,2],'5-3-2':[5,3,2],'5-4-1':[5,4,1],'5-2-3':[5,2,3],'4-6-0':[4,6]};
const THEMES=['grass','dark','night','neon','ice','retro','ucl'],PH={xi:'Starting XI',att:'In possession',def:'Out of possession'};
const XI=[1,2,15,5,23,18,17,19,8,7,10];
const spots=f=>{const r=F[f],a=[[50,91]];r.forEach((n,i)=>{for(let j=0;j<n;j++)a.push([n<4?(n-j)*100/(n+1):88-j*76/(n-1),74-i*60/(r.length-1)])});return a};
const phase=f=>({f,xi:[...XI],xy:spots(f)});
const fresh=()=>({cap:8,note:'',xi:phase('4-2-3-1'),att:phase('3-2-4-1'),def:phase('4-4-2')});
const store=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}};
let db,user,custom=[],plans,cur,ph='xi',sel=null,flt='All';
const T=()=>plans[cur],save=()=>localStorage['mu3'+user.id]=JSON.stringify({plans,cur});
const squad=()=>BASE.concat(custom),P=n=>all().find(p=>p.n==n)||{n,name:'?',g:''};
// Rumoured targets, not signed. premierleaguenewsnow.com, 11 Dec 2026
const RUM=[[101,'Vangelis Pavlidis','FW','GRE','Benfica',28,'Value €35m','Speculative'],[102,'Folarin Balogun','FW','USA','Monaco',25,'Value €50m, loan more likely','Strong'],[103,'Roberto Fernández','FW','ESP','Espanyol',24,'£29m release clause','Strong'],[104,'Nathan Collins','DF','IRL','Brentford',25,'Value €30m','Strong'],[105,'Calvin Bassey','DF','NGA','Fulham',26,'Fulham say not for sale','Speculative'],[106,'Malo Gusto','DF','FRA','Chelsea',23,'Value €35m','Speculative'],[107,'Maxi Araújo','DF','URU','Sporting',26,'€50-60m reported','Speculative']].map(([n,name,g,c,club,age,fee,label])=>({n,name,g,c,club,age,fee,label,r:1}));
const all=()=>squad().concat(RUM),GROUPS={GK:'Goalkeepers',DF:'Defenders',MF:'Midfielders',FW:'Forwards'};
const KITS={home:['#da291c','#fff','#fff'],away:['#1f4fc8','#e4322b','#fff'],third:['#f1ece0','#1f4a35','#6e1f2e']},UI={red:'#0d0b0c',navy:'#07122b',light:'#f4f1ee'};
const pref=(k,d)=>localStorage[k]||d,route=()=>views[location.hash.slice(1)]?location.hash.slice(1):'home';
const horiz=()=>pref('muO'+route(),route()=='tactics'?'h':'v')=='h';
const short=n=>n.replace(/^(\S+\.|Roberto|Folarin|Vangelis|Calvin|Nathan|Maxi|Malo) /,'');
const shirt=p=>`<svg viewBox="0 0 40 36" class="kit ${p.g=='GK'?'gk':''}"><path d="M12 2L2 8l4 9 5-2v19h18V15l5 2 4-9L28 2q-8 7-16 0z"/><text x="20" y="25">${p.r?'★':p.n}</text></svg>`;
const at=(xy,h)=>h?[100-xy[1],xy[0]]:xy;
const opt=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
const chips=(attr,o,v)=>`<div class="tabs">${Object.entries(o).map(([k,l])=>`<button data-${attr}="${k}" class="${k==v?'on':''}">${l}</button>`).join('')}</div>`;
function pitch(){const t=T()[ph],h=horiz(),lines=h?'<rect x="2" y="2" width="88" height="64"/><path d="M46 2v64M2 15h14v38H2M90 15H76v38h14"/><circle cx="46" cy="34" r="9"/>':'<rect x="2" y="2" width="64" height="88"/><path d="M2 46h64M15 2v14h38V2M15 90V76h38v14"/><circle cx="34" cy="46" r="9"/>';
return `<div class="pitch ${pref('muPitch','grass')} ${h?'h':''}"><svg class="lines" viewBox="0 0 ${h?'92 68':'68 92'}" preserveAspectRatio="none">${lines}</svg>${t.xi.map((n,i)=>{const p=P(n),[x,y]=at(t.xy[i],h);return `<button class="tok ${sel===i?'sel':''} ${p.r?'rum':''}" data-i="${i}" style="left:${x}%;top:${y}%">${shirt(p)}<span>${esc(short(p.name))}${T().cap==n?' <b>C</b>':''}</span></button>`}).join('')}</div>`}
const row=(title,list)=>`<h3>${title}</h3><div class="bench">${list.map(p=>`<button data-b="${p.n}" class="${p.r?'rum':''}">${shirt(p)}<span>${esc(short(p.name))}</span></button>`).join('')}</div>`;
function board(){const t=T()[ph],free=p=>!t.xi.includes(p.n);return `${chips('ph',PH,ph)}${chips('kit',{home:'Home kit',away:'Away kit',third:'Third kit'},pref('muKit','home'))}
<div class="bar"><select id="f" aria-label="Formation">${opt(Object.keys(F),t.f)}</select><select id="th" aria-label="Pitch theme">${opt(THEMES,pref('muPitch','grass'))}</select><button data-a="turn">${horiz()?'Vertical':'Horizontal'}</button></div>
${pitch()}<p class="hint">Drag to move. Tap two players to swap places, or tap one and then a substitute.</p>
<div class="bar"><button data-a="cap">Captain</button><button data-a="png">Save image</button><button data-a="reset">Reset shape</button></div>
${row('Substitutes',squad().filter(free))}${row('★ Rumoured targets',RUM.filter(free))}`}
const groups=(list,card)=>Object.entries(GROUPS).map(([g,l])=>{const a=list.filter(p=>p.g==g);return a.length?`<h2>${l} <small>${a.length}</small></h2><div class="grid">${a.map(card).join('')}</div>`:''}).join('');
const views={
home:()=>`<section class="hero"><img src="icon-512.png" alt="App logo"><div><h1>Manchester United</h1><p>Mauricio Pochettino</p></div></section>
<div class="stats"><div><b>${squad().length}</b>Players</div><div><b>${T()[ph].f}</b>Shape</div><div><b>19th</b>11 points</div></div>${board()}
<div class="card"><h3>13 December</h3><p>Crystal Palace away, Premier League</p><h3>5 December</h3><p>United 3–1 Coventry City</p></div>`,
tactics:()=>`${board()}<textarea id="note" placeholder="Match plan notes">${esc(T().note)}</textarea>`,
squad:()=>`<h1>Squad</h1>${chips('g',{All:'All',GK:'GK',DF:'DF',MF:'MF',FW:'FW'},flt)}${groups(squad().filter(p=>flt=='All'||p.g==flt),p=>`<div class="card player">${shirt(p)}<div><b>${esc(p.name)}</b><small>${esc(p.c)}</small></div>${p.id?`<button data-del="${p.id}">Remove</button>`:''}</div>`)}
<form class="card" id="add"><h3>Add a player</h3><input name="name" placeholder="Name" required><input name="number" type="number" min="1" max="99" placeholder="Shirt number" required><select name="position">${opt(Object.keys(GROUPS))}</select><button>Add player</button></form>`,
scouting:()=>`<h1>Scouting</h1><p class="hint">Reported links as of 11 December. Nobody has signed; the window opens 1 January 2027. Reported budget: under £50m.</p>${groups(RUM,p=>`<div class="card player">${shirt(p)}<div><b>${esc(p.name)}</b><small>${p.club}, ${p.age}, ${p.c}</small><small>${p.fee}</small><em class="${p.label}">${p.label}</em></div><button data-try="${p.n}">Try in XI</button></div>`)}`,
more:()=>`<h1>Plans</h1><div class="card">${Object.keys(plans).map(k=>`<div class="bar"><button data-plan="${esc(k)}" class="${k==cur?'on':''}">${esc(k)}</button>${k!=cur?`<button data-drop="${esc(k)}">Delete</button>`:''}</div>`).join('')}<form id="np" class="bar"><input name="name" placeholder="New plan name" required><button>Create</button></form></div><div class="card"><h3>App theme</h3>${chips('ui',{red:'Red',navy:'Dark blue',light:'Light'},pref('muUI','red'))}</div><div class="card"><p>${esc(user.email)}</p><button data-a="out">Sign out</button></div>`};
function skin(){const u=pref('muUI','red'),b=document.body;if(!b)return;b.dataset.ui=u;b.dataset.kit=pref('muKit','home');document.querySelector('meta[name=theme-color]').content=UI[u]}
function render(){if(!user)return;const r=route();skin();app.innerHTML=views[r]();
$('#nav').innerHTML=[['home','Home'],['squad','Squad'],['tactics','Tactics'],['scouting','Scouting'],['more','Plans']].map(([k,v])=>`<a href="#${k}" class="${k==r?'on':''}">${v}</a>`).join('');
if(r=='home'||r=='tactics'){$('#f').onchange=e=>{const t=T()[ph];t.f=e.target.value;t.xy=spots(t.f);save();render()};$('#th').onchange=e=>{localStorage.muPitch=e.target.value;render()};drag()}
if(r=='tactics')$('#note').oninput=e=>{T().note=e.target.value;save()};
const add=$('#add');if(r=='squad'&&add)add.onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(add));if(squad().some(p=>p.n==o.number))return alert('That shirt number is taken.');const{error}=await db.from('players').insert(o);error?alert(error.message):load()};
const np=$('#np');if(r=='more'&&np)np.onsubmit=e=>{e.preventDefault();const k=new FormData(np).get('name').trim();if(!k)return;plans[k]??=fresh();cur=k;save();render()}}
function drag(){const box=$('#app .pitch');if(!box)return;box.querySelectorAll('.tok').forEach(b=>b.onpointerdown=e=>{const i=+b.dataset.i,x0=e.clientX,y0=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);
b.onpointermove=m=>{if(!moved&&Math.hypot(m.clientX-x0,m.clientY-y0)<6)return;moved=true;const r=box.getBoundingClientRect(),c=v=>Math.max(6,Math.min(94,v)),x=c((m.clientX-r.left)/r.width*100),y=c((m.clientY-r.top)/r.height*100);T()[ph].xy[i]=horiz()?[y,100-x]:[x,y];b.style.left=x+'%';b.style.top=y+'%'};
b.onpointerup=b.onpointercancel=u=>{b.onpointermove=b.onpointerup=b.onpointercancel=null;if(!moved&&u.type=='pointerup'){const a=T()[ph].xi;if(sel===null)sel=i;else{[a[sel],a[i]]=[a[i],a[sel]];sel=null}}save();render()}})}
// a substitution applies to all three phases
function sub(old,nw){for(const k in PH){const a=T()[k].xi,i=a.indexOf(old),j=a.indexOf(nw);if(i<0)continue;if(j>=0)a[j]=old;a[i]=nw}if(T().cap==old)T().cap=nw}
function png(){const t=T()[ph],h=horiz(),[fill,trim,ink]=KITS[pref('muKit','home')],W=h?1200:800,H=h?860:1100,c=document.createElement('canvas'),g=c.getContext('2d');c.width=W;c.height=H;g.fillStyle='#14090a';g.fillRect(0,0,W,H);g.strokeStyle='#ffffff66';g.lineWidth=3;g.strokeRect(30,90,W-60,H-120);g.textAlign='center';g.fillStyle='#fff';g.font='bold 32px sans-serif';g.fillText(`${PH[ph]} · ${t.f}`,W/2,55);
t.xi.forEach((n,i)=>{const[a,b]=at(t.xy[i],h),x=30+a*(W-60)/100,y=90+b*(H-120)/100;g.fillStyle=fill;g.strokeStyle=trim;g.beginPath();g.arc(x,y,30,0,7);g.fill();g.stroke();g.fillStyle=ink;g.font='bold 24px sans-serif';g.fillText(P(n).r?'★':n,x,y+8);g.fillStyle='#fff';g.font='20px sans-serif';g.fillText(short(P(n).name)+(T().cap==n?' (C)':''),x,y+56)});
c.toBlob(async b=>{const f=new File([b],'lineup.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click()})}
app.onclick=async e=>{const el=e.target.closest('button');if(!el)return;const d=el.dataset;
if(d.ph){ph=d.ph;sel=null}else if(d.kit)localStorage.muKit=d.kit;else if(d.ui)localStorage.muUI=d.ui;else if(d.g)flt=d.g;else if(d.plan)cur=d.plan;else if(d.drop){if(!confirm('Delete this plan?'))return;delete plans[d.drop]}
else if(d.b){if(sel===null)return alert('Tap a player on the pitch first.');sub(T()[ph].xi[sel],+d.b);sel=null}
else if(d.try){const n=+d.try,x=T().xi.xi;if(!x.includes(n))sub(x.find(m=>P(m).g==P(n).g),n);save();ph='xi';location.hash='home';return}
else if(d.del){if(!confirm('Remove this player?'))return;const{error}=await db.from('players').delete().eq('id',d.del);return error?alert(error.message):load()}
else if(d.a=='turn')localStorage['muO'+route()]=horiz()?'v':'h';
else if(d.a=='cap'){if(sel===null)return alert('Tap a player first.');T().cap=T()[ph].xi[sel];sel=null}
else if(d.a=='reset'){const t=T()[ph];t.xy=spots(t.f)}else if(d.a=='png')return png();else if(d.a=='out')return db.auth.signOut();else return;
save();render()};
async function load(){const{data,error}=await db.from('players').select('*');if(error)alert(error.message);
custom=(data||[]).filter(r=>r.number&&!BASE.some(p=>p.n==r.number)).map(r=>({id:r.id,n:r.number,name:r.name,g:r.position,c:r.nationality||''}));
let s=store('mu3'+user.id);if(!s){s=store('mu2'+user.id);for(const p of Object.values(s?.plans||{}))for(const k in PH)p[k].xy=p[k].xy.map(([x,y])=>[100-x,y])}plans=s?.plans||{'Matchday plan':fresh()};cur=s?.cur&&plans[s.cur]?s.cur:Object.keys(plans)[0];
for(const p of Object.values(plans))for(const k in PH)p[k].xi=p[k].xi.map((n,i)=>all().some(q=>q.n==n)?n:XI[i]);render()}
const clean=v=>String(v||'').trim();let url='';try{url=new URL(clean(MU.url||localStorage.muUrl)).origin}catch{}
const key=clean(MU.key||localStorage.muKey);
function setup(){app.innerHTML=`<div class="card auth"><h1>Connect Supabase</h1><input id="u" placeholder="Project URL"><input id="k" placeholder="anon key"><button id="s">Save</button></div>`;$('#s').onclick=()=>{localStorage.muUrl=$('#u').value;localStorage.muKey=$('#k').value;location.reload()}}
function login(){skin();$('#nav').innerHTML='';app.innerHTML=`<form class="card auth" id="l"><img src="icon-512.png" alt="App logo"><h1>MUFC HQ</h1><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password" minlength="6" required><button value="in">Sign in</button><button value="up" class="ghost">Create account</button><p id="msg" role="status"></p></form>`;
$('#l').onsubmit=async e=>{e.preventDefault();const c=Object.fromEntries(new FormData(e.target)),say=t=>$('#msg').textContent=t;say('Please wait…');try{const r=await(e.submitter?.value=='up'?db.auth.signUp(c):db.auth.signInWithPassword(c));say(r.error?r.error.message:r.data.session?'':'Check your email to confirm, then sign in.')}catch(x){say(x.message)}}}
onhashchange=()=>{sel=null;render()};
if(!url||!key||!window.supabase)setup();else{db=supabase.createClient(url,key);db.auth.onAuthStateChange((_,s)=>setTimeout(()=>{const u=s?.user;if(!u){user=null;login()}else if(u.id!=user?.id){user=u;load()}}))}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
