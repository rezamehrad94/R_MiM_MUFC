window.MU=window.MU||{};let routeOv=null,skipGlide=false;
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#nav .ind{position:absolute;top:5px;bottom:5px;left:5px;width:calc((100% - 10px)/5);border-radius:15px;background:var(--acc);transition:transform .3s cubic-bezier(.25,.9,.3,1);pointer-events:none}
#nav a{position:relative;z-index:1;transition:color .2s}#nav a.on{background:none;color:var(--onacc,#fff)}
#nav{z-index:60}.nb{position:fixed;z-index:5;top:env(safe-area-inset-top,0px);left:0;right:0;height:calc(100% - env(safe-area-inset-top,0px));overflow:hidden;box-sizing:border-box;margin:0 auto;max-width:860px;padding:14px 12px 110px;pointer-events:none;contain:layout paint;backface-visibility:hidden}html.ws #app,.nb{will-change:transform}
html.sw,html.sw body{overflow-x:hidden}
.bench .gl{flex:0 0 22px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);font-size:11px;font-weight:700;letter-spacing:.5px;color:var(--mute)}`}));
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
let db,user,info,plans,cur,ph='xi',sel=null,flt='All';
let last,stamp=0,timer;const T=()=>plans[cur],save=()=>{if(act=='main')mainCur=cur;else if(teams[act])teams[act].cur=cur;const j=JSON.stringify(blob());if(j==last)return;last=j;stamp=Date.now();localStorage['mu3'+user.id]=JSON.stringify({...blob(),t:stamp});clearTimeout(timer);timer=setTimeout(push,800)};
let players=new Map(),mainP=new Map(),mainPlans,mainCur,teams={},act='main',rows=[],arrows=false;const squad=()=>all().filter(p=>!p.r).sort((a,b)=>(a.no||999)-(b.no||999)),P=n=>players.get(+n)||{n,name:'?',g:'MF'};
const INFO=Object.fromEntries(`1|Senne Lammens|2002-07-07|GK;12|Karl Darlow|1990-10-08|GK;22|Tom Heaton|1986-04-15|GK;45|Dermot Mee|2002-11-20|GK;2|Diogo Dalot|1999-03-18|RB, LB, RWB;3|Noussair Mazraoui|1997-11-14|RB, LB, CB;4|Matthijs de Ligt|1999-08-12|CB;5|Harry Maguire|1993-03-05|CB;6|Lisandro Martínez|1998-01-18|CB, LB, DM;15|Leny Yoro|2005-11-13|CB;23|Luke Shaw|1995-07-12|LB, CB;26|Ayden Heaven|2006-09-22|CB;7|Mason Mount|1999-01-10|AM, CM, LW;8|Bruno Fernandes|1994-09-08|AM, CM;17|Andrey Santos|2004-05-03|DM, CM;18|Youri Tielemans|1997-05-07|CM, DM;20|Carlos Baleba|2004-01-03|DM, CM;25|Manuel Ugarte|2001-04-11|DM, CM;37|Kobbie Mainoo|2005-04-19|CM, DM, AM;38|Jack Fletcher|2007-03-19|CM, AM;39|Tyler Fletcher|2007-03-19|CM, DM;41|Harry Amass|2007-03-16|LB, LWB;9|Marcus Rashford|1997-10-31|LW, ST, RW;10|Matheus Cunha|1999-05-27|ST, LW, AM;11|Joshua Zirkzee|2001-05-22|ST, AM;13|Patrick Dorgu|2004-10-26|LWB, LB, LW;16|Amad Diallo|2002-07-11|RW, AM, RWB;19|Bryan Mbeumo|1999-08-07|RW, ST;30|Benjamin Šeško|2003-05-31|ST;31|Shea Lacey|2007-04-14|RW, AM;101|Vangelis Pavlidis|1998-11-30|ST;102|Folarin Balogun|2001-07-03|ST;103|Roberto Fernández|2002-07-03|ST;104|Nathan Collins|2001-04-30|CB;105|Calvin Bassey|1999-12-31|CB, LB;106|Malo Gusto|2003-05-19|RB, RWB;107|Maxi Araújo|2000-04-25|LB, LWB, LW`.split(';').map(r=>{const[n,name,dob,pos]=r.split('|');return[n,{name,dob,pos}]}));
const RUM=[[101,'FW'],[102,'FW'],[103,'FW'],[104,'DF'],[105,'DF'],[106,'DF'],[107,'DF']];
const all=()=>[...players.values()],rum=()=>all().filter(p=>p.r),GROUPS={GK:'Goalkeepers',DF:'Defenders',MF:'Midfielders',FW:'Forwards'};
const UI={red:'#0d0b0c',navy:'#07122b',light:'#f4f1ee','nocturne-dark':'#0F0D14','nocturne-light':'#F3F0F8','terra-dark':'#1B1530','terra-light':'#F3EADB','velvet-dark':'#4A3F73','velvet-light':'#E8E1F6'};
// Classic is one theme with three looks; the others have light and dark
const MODES={classic:{red:'Red',navy:'Dark blue',light:'Light'},nocturne:{dark:'Dark',light:'Light'},terra:{light:'Light',dark:'Dark'},velvet:{dark:'Dark',light:'Light'}};
const uiTheme=()=>MODES[localStorage.muTheme]?localStorage.muTheme:'classic',uiMode=()=>{const m=MODES[uiTheme()],v=localStorage.muMode||localStorage.muUI;return v in m?v:Object.keys(m)[0]};
const pref=(k,d)=>localStorage[k]||d,route=()=>routeOv||(views[location.hash.slice(1)]?location.hash.slice(1):'home');
const horiz=()=>pref('muO'+route(),route()=='tactics'?'h':'v')=='h';
const disp=n=>{const w=String(n).split(' ').filter(Boolean);return w.length>1?w[0][0]+'. '+w.slice(1).join(' '):w[0]||''},age=d=>d?Math.floor((Date.now()-new Date(d))/31557600000):'–';
// kit packs live in kits/<id>/{home,away,third,gk}.png and are listed in kits/index.json
let PACKS=store('muPacks',[{id:'2026-27',name:'2026/27'}]);
const fileUrl=(id,f)=>`kits/${encodeURIComponent(id)}/${encodeURIComponent(PACKS.find(p=>p.id==id)?.files?.[f]||f+'.png')}`;
const holder=()=>act=='main'?info:teams[act],MODES3={home:'Home',away:'Away',third:'Third'};
const kit=()=>{const k=holder()?.kit||{};return{pack:PACKS.some(p=>p.id==k.pack)?k.pack:PACKS[0].id,mode:k.mode in MODES3?k.mode:'home'}};
const setKit=o=>{holder().kit={...kit(),...o};save()},kitUrl=f=>fileUrl(kit().pack,f),kitOf=p=>p.g=='GK'?'gk':kit().mode;
const IMGS={},kitImg=f=>IMGS[kitUrl(f)]??=Object.assign(new Image(),{src:kitUrl(f)});
const swapKits=()=>app.querySelectorAll('.kit img').forEach(i=>i.src=kitUrl(i.dataset.gk=='1'?'gk':kit().mode));
const packOpts=()=>PACKS.map(p=>`<option value="${esc(p.id)}" ${p.id==kit().pack?'selected':''}>${esc(p.name)}</option>`).join('');
const shirt=(p,c)=>`<span class="kit"><img src="${kitUrl(kitOf(p))}" data-gk="${p.g=='GK'?1:0}" alt=""><i>${p.no??''}</i>${c===true?'<b>(C)</b>':''}</span>`;
const at=(xy,h)=>h?[100-xy[1],xy[0]]:xy;
const opt=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
const chips=(attr,o,v)=>`<div class="tabs">${Object.entries(o).map(([k,l])=>`<button data-${attr}="${k}" class="${k==v?'on':''}">${l}</button>`).join('')}</div>`;
function pitch(){const t=T()[ph],h=horiz(),lines=h?'<rect x="2" y="2" width="88" height="64"/><path d="M46 2v64M2 15h14v38H2M90 15H76v38h14"/><circle cx="46" cy="34" r="9"/>':'<rect x="2" y="2" width="64" height="88"/><path d="M2 46h64M15 2v14h38V2M15 90V76h38v14"/><circle cx="34" cy="46" r="9"/>';
const ar=(t.ar||[]).map(a=>{const[x,y]=at(a,h),[u,v]=at(a.slice(2),h),W=h?.92:.68,H=h?.68:.92;return `<line class="run" x1="${x*W}" y1="${y*H}" x2="${u*W}" y2="${v*H}" marker-end="url(#tip)"/>`}).join('');
return `<div class="pitch ${pref('muPitch','grass')} ${h?'h':''}"><svg class="lines" viewBox="0 0 ${h?'92 68':'68 92'}" preserveAspectRatio="none"><defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fbe122" stroke="none"/></marker></defs>${lines}${ar}</svg>${t.xi.map((n,i)=>{const p=P(n),[x,y]=at(t.xy[i],h);return `<button class="tok ${sel===i?'sel':''} ${p.r?'rum':''}" data-i="${i}" data-n="${n}" style="left:${x}%;top:${y}%">${shirt(p,T().cap==n)}<span>${esc(disp(p.name))}</span></button>`}).join('')}</div>`}
const controls=()=>`${chips('ph',PH,ph)}${chips('kit',{home:'Home kit',away:'Away kit',third:'Third kit'},kit().mode)}<div class="bar"><select id="th" aria-label="Pitch theme">${opt(THEMES,pref('muPitch','grass'))}</select><select id="kp" aria-label="Kit pack">${packOpts()}</select></div><div class="bar"><button data-a="turn">${horiz()?'Vertical':'Horizontal'}</button><button data-a="play">▶ Play</button></div>`;
const groups=(list,card)=>Object.entries(GROUPS).map(([g,l])=>{const a=list.filter(p=>p.g==g);return a.length?`<h2>${l} <small>${a.length}</small></h2><div class="grid">${a.map(card).join('')}</div>`:''}).join('');
const card=p=>`<div class="card player">${shirt(p)}<div data-info="${p.n}"><b>${esc(p.name)}</b><small>${p.by&&!p.dob?'b. '+p.by:age(p.dob)+' yrs'}, ${esc(p.pos)}</small></div><button data-edit="${p.n}">Edit</button></div>`;
const views={
home:()=>`<section class="hero"><img src="icon-192.png" width="76" height="76" fetchpriority="high" alt="App logo"><div><h1>${esc(teamName())}</h1><p>${esc(coach())} <button class="mini" data-a="coach">Edit coach</button></p></div></section><div class="bar"><select id="tm" aria-label="Team">${teamOpts()}</select><button data-a="newteam">+ New team</button></div>${controls()}<h3 id="shape">${T()[ph].f}</h3>${pitch()}<p class="hint">Tap a player for details. Change the lineup in Tactics.</p><div class="card"><h3>Club</h3><p>Founded in 1878 as Newton Heath LYR</p><p>Stadium: Old Trafford, Manchester (home since 1910)</p><p>Nickname: The Red Devils</p><p>Colours: red, white and black</p></div>`,
tactics:()=>{const t=T()[ph],free=p=>!t.xi.includes(p.n),row=(h,l)=>`<h3>${h}</h3><div class="bench">${['GK','DF','MF','FW'].map(k=>{const a=l.filter(p=>p.g==k).sort((x,y)=>(x.no||999)-(y.no||999));return a.length?`<span class="gl">${k}</span>`+a.map(p=>`<button data-b="${p.n}" class="${p.r?'rum':''}">${shirt(p)}<span>${esc(disp(p.name))}</span></button>`).join(''):''}).join('')}</div>`;
return `${controls()}<div class="bar"><select id="f" aria-label="Formation">${opt(Object.keys(F),t.f)}</select></div>${pitch()}<p class="hint">${arrows?'Swipe on the pitch to draw a run.':'Drag to move. Tap two players to swap, or a player and then a substitute.'}</p>
<div class="bar"><button data-a="arrows" class="${arrows?'on':''}">Draw runs</button><button data-a="undo" ${hist.length?'':'disabled'}>Undo</button><button data-a="cap">Captain</button></div><div class="bar"><button data-a="pinfo">Player info</button><button data-a="png">Save image</button><button data-a="reset">Reset</button></div>${row('Substitutes',squad().filter(free))}${row('Rumoured',rum().filter(free))}<textarea id="note" placeholder="Match plan notes">${esc(T().note)}</textarea>`},
squad:()=>`<h1>Squad</h1><div class="bar"><button data-a="add">Add player</button>${act=='main'?'<button data-a="restore">Restore removed</button>':''}</div>${chips('g',{All:'All',GK:'GK',DF:'DF',MF:'MF',FW:'FW'},flt)}${groups(squad().filter(p=>flt=='All'||p.g==flt),card)}`,
scouting:()=>`<h1>Scouting</h1><div class="bar"><button data-a="addr">Add target</button></div>${groups(rum(),card)}`,
more:()=>`<h1>Plans</h1><div class="card">${Object.keys(plans).map(k=>`<div class="bar"><button data-plan="${esc(k)}" class="${k==cur?'on':''}">${esc(k)}</button>${k!=cur?`<button data-drop="${esc(k)}">Delete</button>`:''}</div>`).join('')}<button data-a="rename">Rename current plan</button><form id="np" class="bar"><input name="name" placeholder="New plan name" required><button>Create</button></form></div><div class="card"><h3>Kits</h3><p class="hint">Chosen separately for each team. Now editing: ${esc(teamName())}.</p><select id="kp2" aria-label="Kit pack">${packOpts()}</select><div class="bar"><button data-a="saveall">Save all kits on this device</button><button data-a="kitrefresh">Refresh saved kits</button></div><p class="hint" id="kstat"></p><div class="kitrow">${['home','away','third'].map(f=>`<button data-kit="${f}" class="kitpick ${kit().mode==f?'on':''}"><img src="${kitUrl(f)}" alt=""><span>${MODES3[f]}</span></button>`).join('')}<span class="kitpick"><img src="${kitUrl('gk')}" alt=""><span>GK</span></span></div></div><div class="card"><h3>Teams</h3><p class="hint">Each team is its own copy of Manchester United. Changing a team never changes the main team or other teams.</p><div class="bar"><button data-a="coach">Head coach</button>${act!='main'?'<button data-a="rename-team">Rename team</button>':''}</div><div class="bar"><button data-a="newteam">+ New team</button>${act!='main'?'<button data-a="delteam">Delete this team</button>':''}${act!='main'&&teams[act].kind=='legend'?`<button data-a="ext" class="${teams[act].ext?'on':''}">Current &amp; rumoured players: ${teams[act].ext?'ON':'OFF'}</button>`:''}</div></div><div class="card"><h3>App theme</h3>${chips('theme',{classic:'Classic',nocturne:'Nocturne',terra:'Terra',velvet:'Velvet'},uiTheme())}${chips('mode',MODES[uiTheme()],uiMode())}</div><div class="card"><p>${esc(user.email)}</p><button data-a="out">Sign out</button></div><p class="hint">Icon illustration: Art by Swra</p>`};
function skin(){const b=document.body;if(!b)return;const t=uiTheme(),m=uiMode(),k=t=='classic'?m:t+'-'+m;b.dataset.ui=k;document.querySelector('meta[name=theme-color]').content=UI[k]}
function render(){if(!user)return;const r=route(),old={};app.querySelectorAll('.tok').forEach(b=>old[b.dataset.n]=[b.style.left,b.style.top]);skin();app.innerHTML=views[r]();if(horiz()===lastH&&!skipGlide)glide(old);lastH=horiz();
if(trail[trail.length-1]!=r){if(trail[trail.length-2]==r)trail.pop();else{trail.push(r);if(trail.length>30)trail.shift()}}navSync(r);
if(r=='home')$('#tm').onchange=e=>{act=e.target.value;localStorage['muTeam'+user.id]=act;applyTeam();render()};
if(r=='home'||r=='tactics'){$('#kp').onchange=e=>{setKit({pack:e.target.value});swapKits()};$('#th').onchange=e=>{localStorage.muPitch=e.target.value;render()};drag(r=='tactics')}
if(r=='tactics'){$('#f').onchange=e=>{const t=T()[ph];snap();t.f=e.target.value;t.xy=spots(t.f);save();render()};$('#note').oninput=e=>{T().note=e.target.value;save()}}
if(r=='more')$('#kp2').onchange=e=>{setKit({pack:e.target.value});render()};
const np=$('#np');if(r=='more'&&np)np.onsubmit=e=>{e.preventDefault();const k=new FormData(np).get('name').trim();if(!k)return;plans[k]??=fresh();cur=k;save();render()}}
let hist=[],timers=[],lastH;
const snap=()=>{hist.push({k:cur,j:JSON.stringify(plans[cur])});if(hist.length>40)hist.shift()};
function undo(){const h=hist.pop();if(!h||!plans[h.k])return;cur=h.k;plans[cur]={...JSON.parse(h.j),note:plans[cur].note};sel=null}
const stop=()=>timers.forEach(clearTimeout);
function play(){stop();timers=['xi','att','def','xi'].map((k,i)=>setTimeout(()=>{ph=k;sel=null;phaseView()},i*1800))}
// players glide from where they were to their new spot
function glide(old){app.querySelectorAll('.tok').forEach(b=>{const o=old[b.dataset.n],x=b.style.left,y=b.style.top;if(o&&(o[0]!=x||o[1]!=y))b.animate?.([{left:o[0],top:o[1]},{left:x,top:y}],{duration:1000,easing:'cubic-bezier(.45,0,.25,1)'})})}
// only age is shown and entered; it is kept as an approximate birth date
const born=a=>{const d=new Date();d.setFullYear(d.getFullYear()-a);d.setMonth(d.getMonth()-6);return d.toISOString().slice(0,10)};
function phaseView(){const box=$('#app .pitch');if(route()!='home'||!box)return render();
const tmp=document.createElement('template');tmp.innerHTML=pitch();const next=tmp.content.firstElementChild,old={};
box.querySelector('.lines').replaceWith(next.querySelector('.lines'));box.querySelectorAll('.tok').forEach(b=>old[b.dataset.n]=b);
next.querySelectorAll('.tok').forEach(b=>{const o=old[b.dataset.n];if(!o)return box.appendChild(b);delete old[b.dataset.n];
const from={left:o.style.left,top:o.style.top},to={left:b.style.left,top:b.style.top};o.dataset.i=b.dataset.i;o.lastElementChild.innerHTML=b.lastElementChild.innerHTML;Object.assign(o.style,to);o.animate?.([from,to],{duration:1000,easing:'cubic-bezier(.45,0,.25,1)'})});
Object.values(old).forEach(o=>o.remove());app.querySelectorAll('[data-ph]').forEach(b=>b.classList.toggle('on',b.dataset.ph==ph));$('#shape').textContent=T()[ph].f;drag(false)}
function drag(edit){const box=$('#app .pitch');if(!box)return;
const point=m=>{const r=box.getBoundingClientRect(),c=v=>Math.max(4,Math.min(96,v)),x=c((m.clientX-r.left)/r.width*100),y=c((m.clientY-r.top)/r.height*100);return{x,y,v:horiz()?[y,100-x]:[x,y]}};
if(edit&&arrows){box.classList.add('drawing');box.onpointerdown=e=>{const a=point(e).v;box.setPointerCapture(e.pointerId);box.onpointerup=u=>{const b=point(u).v;if(Math.hypot(b[0]-a[0],b[1]-a[1])>4){snap();(T()[ph].ar??=[]).push([...a,...b]);save()}render()}};return}
box.querySelectorAll('.tok').forEach(b=>{const i=+b.dataset.i;if(!edit){b.onclick=()=>show(T()[ph].xi[i]);return}
b.onpointerdown=e=>{const x0=e.clientX,y0=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);
b.onpointermove=m=>{if(!moved&&Math.hypot(m.clientX-x0,m.clientY-y0)<6)return;if(!moved)snap();moved=true;const p=point(m);T()[ph].xy[i]=p.v;b.style.left=p.x+'%';b.style.top=p.y+'%'};
b.onpointerup=b.onpointercancel=u=>{b.onpointermove=b.onpointerup=b.onpointercancel=null;if(!moved&&u.type=='pointerup'){const a=T()[ph].xi;if(sel===null)sel=i;else{snap();[a[sel],a[i]]=[a[i],a[sel]];sel=null}}save();render()}}})}
const ALLPOS='GK RB RWB CB LB LWB DM CM AM RM LM RW LW CF ST'.split(' ');
const CN=Object.fromEntries('TRI:Trinidad and Tobago,ALB:Albania,ALG:Algeria,ANG:Angola,ARG:Argentina,ARM:Armenia,AUS:Australia,AUT:Austria,BEL:Belgium,BIH:Bosnia and Herzegovina,BRA:Brazil,BUL:Bulgaria,BFA:Burkina Faso,CMR:Cameroon,CAN:Canada,CPV:Cape Verde,CHI:Chile,CHN:China,COL:Colombia,CGO:Congo,CRC:Costa Rica,CIV:Côte d’Ivoire,CRO:Croatia,CZE:Czechia,DEN:Denmark,COD:DR Congo,ECU:Ecuador,EGY:Egypt,ENG:England,EST:Estonia,FIN:Finland,FRA:France,GAB:Gabon,GAM:Gambia,GEO:Georgia,GER:Germany,GHA:Ghana,GRE:Greece,GUI:Guinea,HON:Honduras,HUN:Hungary,ISL:Iceland,IRN:Iran,IRQ:Iraq,IRL:Ireland,ISR:Israel,ITA:Italy,JAM:Jamaica,JPN:Japan,JOR:Jordan,KEN:Kenya,KOS:Kosovo,MLI:Mali,MEX:Mexico,MNE:Montenegro,MAR:Morocco,NED:Netherlands,NZL:New Zealand,NGA:Nigeria,MKD:North Macedonia,NIR:Northern Ireland,NOR:Norway,PAN:Panama,PAR:Paraguay,PER:Peru,POL:Poland,POR:Portugal,QAT:Qatar,ROU:Romania,RUS:Russia,KSA:Saudi Arabia,SCO:Scotland,SEN:Senegal,SRB:Serbia,SVK:Slovakia,SVN:Slovenia,RSA:South Africa,KOR:South Korea,ESP:Spain,SWE:Sweden,SUI:Switzerland,TUN:Tunisia,TUR:Turkey,UKR:Ukraine,UAE:United Arab Emirates,USA:United States,URU:Uruguay,UZB:Uzbekistan,VEN:Venezuela,WAL:Wales,ZAM:Zambia,ZIM:Zimbabwe'.split(',').map(x=>x.split(':')));
function field([k,l,t],val){const v=val[k]??'';
if(t=='multi'){const on=String(v).split(/,\s*/).filter(Boolean);return `<fieldset><legend>${l}</legend><div class="picks">${[...new Set([...ALLPOS,...on])].map(x=>`<label><input type="checkbox" name="${k}" value="${esc(x)}" ${on.includes(x)?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`}
if(t=='country')return `<label>${l}<select name="${k}"><option value="">—</option>${Object.entries(v&&!CN[v]?{...CN,[v]:v}:CN).map(([c,n])=>`<option value="${esc(c)}" ${c==v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
return `<label>${l}${Array.isArray(t)?`<select name="${k}">${opt(t,v)}</select>`:`<input name="${k}" type="${t||'text'}" value="${esc(v)}">`}</label>`}
const read=(fields,data)=>{const o=Object.fromEntries(data);for(const[k,,t]of fields)if(t=='multi')o[k]=data.getAll(k).join(', ');return o};
function form(title,fields,val,done){const d=$('#dlg');d.innerHTML=`<h3>${esc(title)}</h3><form novalidate>${fields.map(f=>field(f,val)).join('')}<div class="bar"><button>Save</button><button type="button" id="x">Cancel</button></div></form>`;
$('#x').onclick=()=>d.close();d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await done(read(fields,new FormData(e.target)))!==false)d.close()};d.showModal()}
async function store_(p,status){if(act!='main'){const old=new Map(players);status=='removed'?players.delete(p.n):players.set(p.n,{by:p.by,cur:p.cur,n:p.n,name:String(p.name||'').trim()||'New player',no:Math.round(p.no)||null,g:p.g||'MF',pos:p.pos||p.g||'MF',c:p.c||'',dob:p.dob||'',role:p.role||'',r:status=='rumour'});teams[act].players=[...players.values()];heal(old);save();render();return}const row={name:String(p.name||'').trim()||'New player',number:Math.round(p.no)||null,position:p.g||'MF',secondary:p.pos,nationality:p.c,birth_date:p.dob||null,notes:p.role,status,player_key:String(p.n)},send=()=>{const q=db.from('players');return p.id?q.update(row).eq('id',p.id):q.insert(row)};let{error}=await send();if(error&&/player_key/.test(error.message)){row.foot=row.player_key;delete row.player_key;({error}=await send())}if(error){toast(error.message);return false}await load()}
function editPlayer(p){form(p.name||'New player',[['name','Full name'],['no','Shirt number','number'],['list','List',['Squad','Rumoured']],['g','Group',Object.keys(GROUPS)],['pos','Positions','multi'],['c','Country','country'],['age','Age','number'],['role','Role and instructions']],{...p,list:p.r?'Rumoured':'Squad',age:p.dob?age(p.dob):''},o=>store_({...p,...o,no:+o.no||null,dob:!+o.age?'':p.dob&&+o.age==age(p.dob)?p.dob:born(+o.age)},o.list=='Rumoured'?'rumour':'squad'))}
function show(n){const p=P(n),d=$('#dlg');d.innerHTML=`${shirt(p)}<h1>${esc(p.name)}</h1><p>${p.by&&!p.dob?'Born: '+p.by:'Age: '+age(p.dob)}<br>Positions: ${esc(p.pos)}<br>Country: ${esc(CN[p.c]||p.c)}${p.role?'<br>Role: '+esc(p.role):''}</p><div class="bar"><button id="ed">Edit</button><button id="rm">Remove</button><button id="x">Close</button></div>`;
$('#x').onclick=()=>d.close();$('#ed').onclick=()=>{d.close();editPlayer(p)};$('#rm').onclick=async()=>{d.close();if(await ask('Remove '+p.name+'?')&&await store_(p,'removed')!==false)d.close()};d.showModal()}
// Every team is a full copy of the main team: its own players, rumoured targets, tactics and coach
const blob=()=>({plans:mainPlans,cur:mainCur,info,teams}),clone=o=>JSON.parse(JSON.stringify(o));
const teamName=()=>act=='main'?'Manchester United':teams[act].name,coach=()=>act=='main'?info.coach:teams[act].coach;
const teamOpts=()=>`<option value="main" ${act=='main'?'selected':''}>Manchester United (main)</option>`+Object.entries(teams).map(([id,t])=>`<option value="${id}" ${id==act?'selected':''}>${esc(t.name)}</option>`).join('');
function applyTeam(){if(act!='main'&&!teams[act])act='main';const t=teams[act];if(t){players=new Map(t.players.map(p=>[p.n,p]));plans=t.plans;cur=t.plans[t.cur]?t.cur:Object.keys(t.plans)[0]}else{players=mainP;plans=mainPlans;cur=mainCur}hist=[];sel=null;heal()}
const NEW_COPY='Copy of the current team';
function makeTeam(name,boss,type){const id='t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),L=typeof LEGENDS!='undefined'&&LEGENDS.find(l=>l.name==type);
if(L){const ps=L.players.map((r,i)=>({n:10000+L.i*100+i,no:r[0],name:r[1],g:r[2],pos:r[3],c:r[4],by:r[5],dob:'',role:'',r:false})),mk=f=>({f,xi:L.xi.map(i=>ps[i].n),xy:spots(f)});
 teams[id]={name:String(name).trim()||L.name,coach:String(boss).trim()||L.coach,kind:'legend',ext:false,players:ps,cur:'Matchday plan',plans:{'Matchday plan':{cap:ps[L.cap].n,note:'',xi:mk(L.f),att:mk(L.f),def:mk(L.f)}},kit:{pack:(L.kit||[]).find(k=>PACKS.some(p=>p.id==k))||kit().pack,mode:'home'}}}
else teams[id]={name:String(name).trim()||'Manchester United '+(Object.keys(teams).length+2),coach:String(boss).trim()||info.coach,players:[...mainP.values()].map(({id:_,...p})=>clone(p)),plans:clone(mainPlans),cur:mainCur,kit:clone(info.kit||{})};
act=id;localStorage['muTeam'+user.id]=id;applyTeam();save();render()}
function heal(prev){for(const p of Object.values(plans))for(const k in PH){const a=p[k].xi;a.forEach((n,i)=>{if(!players.has(n)){const f=squad().filter(q=>!a.includes(q.n)),g=(prev?.get(n)||BASE.find(b=>b.n==n))?.g||(i?'MF':'GK');a[i]=(f.find(q=>q.g==g)||f.find(q=>q.g!='GK')||f[0])?.n??n}})}}
// a substitution applies to all three phases
function sub(old,nw){for(const k in PH){const a=T()[k].xi,i=a.indexOf(old),j=a.indexOf(nw);if(i<0)continue;if(j>=0)a[j]=old;a[i]=nw}if(T().cap==old)T().cap=nw}
async function png(){await Promise.all(['home','away','third','gk'].map(f=>kitImg(f).decode().catch(()=>{})));const t=T()[ph],h=horiz(),W=h?1200:800,H=h?860:1100,c=document.createElement('canvas'),g=c.getContext('2d');c.width=W;c.height=H;g.fillStyle='#14090a';g.fillRect(0,0,W,H);g.strokeStyle='#ffffff66';g.lineWidth=3;g.strokeRect(30,90,W-60,H-120);g.textAlign='center';g.fillStyle='#fff';g.font='bold 32px sans-serif';g.fillText(`${PH[ph]} · ${t.f}`,W/2,55);
t.xi.forEach((n,i)=>{const[a,b]=at(t.xy[i],h),x=30+a*(W-60)/100,y=90+b*(H-120)/100;const m=kitImg(kitOf(P(n)));g.drawImage(m,x-34,y-52,68,68*m.height/m.width);g.font='bold 22px sans-serif';const badge=(v,dx,col)=>{g.fillStyle='#000c';g.fillRect(x+dx-19,y+10,38,24);g.fillStyle=col;g.fillText(v,x+dx,y+30)};if(P(n).no)badge(P(n).no,28,'#fff');if(T().cap==n)badge('(C)',-28,'#fbe122');g.fillStyle=P(n).r?'#fbe122':'#fff';g.fillStyle='#fff';g.font='20px sans-serif';g.fillText(disp(P(n).name),x,y+62)});
c.toBlob(async b=>{const f=new File([b],'lineup.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click()})}
app.onclick=async e=>{const el=e.target.closest('button,[data-info]');if(!el)return;const d=el.dataset,t=T()[ph];
if(d.info)return show(+d.info);if(d.edit)return editPlayer(P(d.edit));
if(d.ph){stop();ph=d.ph;sel=null;if(route()=='home')return phaseView()}else if(d.kit){setKit({mode:d.kit});swapKits();app.querySelectorAll('[data-kit]').forEach(b=>b.classList.toggle('on',b.dataset.kit==d.kit));return}else if(d.theme){localStorage.muTheme=d.theme;delete localStorage.muMode}else if(d.mode)localStorage.muMode=d.mode;else if(d.g)flt=d.g;else if(d.plan)cur=d.plan;else if(d.drop){if(!await ask('Delete this plan?'))return;delete plans[d.drop]}
else if(d.b){if(sel===null)return show(+d.b);snap(),sub(t.xi[sel],+d.b);sel=null}
else if(d.a=='add'||d.a=='addr')return editPlayer({n:Date.now()%1e9,r:d.a=='addr',g:'FW',name:'',pos:'',c:'',dob:'',role:''});
else if(d.a=='restore'){for(const r of rows.filter(r=>r.status=='removed')){const q=db.from('players'),{error}=await(INFO[r.player_key||r.foot]?q.delete().eq('id',r.id):q.update({status:'squad'}).eq('id',r.id));if(error)return toast(error.message)}return load()}
else if(d.a=='ext'){const t=teams[act],old=new Map(players);if(!t.ext){for(const p of mainP.values()){if(t.players.some(q=>q.n==p.n))continue;const{id:_,...q}=clone(p);t.players.push({...q,cur:1})}t.ext=true}else{t.players=t.players.filter(p=>!p.cur);t.ext=false}players=new Map(t.players.map(p=>[p.n,p]));heal(old)}
else if(d.a=='saveall'||d.a=='kitrefresh'){const st=$('#kstat');if(d.a=='kitrefresh')await caches.delete('mu-kits');
  const ids=d.a=='kitrefresh'?usedPacks():PACKS.map(p=>p.id);st.textContent='Saving…';const n=await warm(ids,(a,b)=>st.textContent=`Saved ${a} of ${b}`);st.textContent=`Done: ${n} images are saved on this device.`;return}
else if(d.a=='newteam')return form('New team',[['name','Team name (optional)'],['coach','Head coach (optional)'],['type','Start from',[NEW_COPY,...(typeof LEGENDS!='undefined'?LEGENDS.map(l=>l.name):[])]]],{name:'',coach:'',type:NEW_COPY},o=>makeTeam(o.name,o.coach,o.type));
else if(d.a=='coach')return form('Head coach',[['coach','Head coach']],{coach:coach()},o=>{const v=o.coach.trim();if(!v)return false;act=='main'?info.coach=v:teams[act].coach=v;save();render()});
else if(d.a=='rename-team')return form('Rename team',[['name','Team name']],{name:teamName()},o=>{const v=o.name.trim();if(!v)return false;teams[act].name=v;save();render()});
else if(d.a=='delteam'){if(!await ask('Delete this team? The main team is not affected.'))return;delete teams[act];act='main';localStorage['muTeam'+user.id]=act;applyTeam()}
else if(d.a=='rename')return form('Rename plan',[['name','Plan name']],{name:cur},o=>{const k=o.name.trim();if(!k||plans[k])return false;plans[k]=plans[cur];delete plans[cur];cur=k;save();render()});
else if(d.a=='turn')localStorage['muO'+route()]=horiz()?'v':'h';else if(d.a=='arrows'){arrows=!arrows;sel=null}else if(d.a=='undo')undo();
else if(d.a=='cap'||d.a=='pinfo'){if(sel===null)return toast('Tap a player on the pitch first.');if(d.a=='pinfo')return show(t.xi[sel]);snap();T().cap=t.xi[sel];sel=null}
else if(d.a=='play')return play();else if(d.a=='reset'){snap();t.xy=spots(t.f);t.ar=[]}else if(d.a=='png')return png();else if(d.a=='out')return db.auth.signOut();else return;
save();render()};
function useLocal(){rows=store('muRows'+user.id,[]);mainP=new Map();
for(const b of BASE)mainP.set(b.n,{...b,no:b.n,...INFO[b.n],role:''});
for(const[n,g]of RUM)mainP.set(n,{n,g,r:true,c:'',no:null,...INFO[n],role:''});
for(const[n,c]of Object.entries({101:'GRE',102:'USA',103:'ESP',104:'IRL',105:'NGA',106:'FRA',107:'URU'}))mainP.get(+n).c=c;
for(const r of rows){const n=+(r.player_key||r.foot||r.number);if(r.status=='removed')mainP.delete(n);else mainP.set(n,{n,id:r.id,name:r.name,no:r.number,g:r.position,pos:r.secondary||r.position,c:r.nationality||'',dob:r.birth_date||'',role:r.notes||'',r:r.status=='rumour'})}
let s=store('mu3'+user.id);if(!s){s=store('mu2'+user.id);for(const p of Object.values(s?.plans||{}))for(const k in PH)p[k].xy=p[k].xy.map(([x,y])=>[100-x,y])}mainPlans=s?.plans||{'Matchday plan':fresh()};mainCur=s?.cur&&mainPlans[s.cur]?s.cur:Object.keys(mainPlans)[0];teams=s?.teams||{};act=localStorage['muTeam'+user.id]||'main';info={coach:'Mauricio Pochettino',...s?.info};
stamp=s?s.t||1:0;applyTeam();last=JSON.stringify(blob())}

async function push(){if(!db||!user||!stamp)return;const{error}=await db.from('plans').upsert({user_id:user.id,name:'all',data:{...blob(),t:stamp},updated_at:new Date(stamp).toISOString()},{onConflict:'user_id'});toast(error?'Saved on this device only':'Saved ✓')}
async function sync(){if(!db||!user)return;try{const{data:{session}}=await db.auth.getSession();if(!session)return;const[a,b]=await Promise.all([db.from('players').select('*'),db.from('plans').select('data').maybeSingle()]);if(!a.error)localStorage['muRows'+user.id]=JSON.stringify(a.data);const c=b.data?.data;if(c&&c.t>stamp)localStorage['mu3'+user.id]=JSON.stringify(c);else if(!b.error&&stamp&&(!c||stamp>c.t))push();else if(b.error)toast('Cloud sync failed: '+b.error.message);useLocal();render()}catch{}}
async function load(){useLocal();render();await sync()}
function toast(m){const t=$('#toast')||Object.assign(document.createElement('p'),{id:'toast'});t.setAttribute?.('role','status');($('#dlg').open?$('#dlg'):document.body)?.appendChild?.(t);t.textContent=m;t.className='show';setTimeout(()=>t.className='',4000)}
const ask=m=>new Promise(done=>{const d=$('#dlg');d.innerHTML=`<p>${esc(m)}</p><div class="bar"><button id="y">Yes</button><button id="n">Cancel</button></div>`;const end=v=>{d.close();done(v)};$('#y').onclick=()=>end(true);$('#n').onclick=()=>end(false);d.oncancel=()=>done(false);d.showModal()});
const clean=v=>String(v||'').trim();let url='';try{url=new URL(clean(MU.url||localStorage.muUrl)).origin}catch{}
const key=clean(MU.key||localStorage.muKey);
function setup(){app.innerHTML=`<div class="card auth"><h1>Connect Supabase</h1><input id="u" placeholder="Project URL"><input id="k" placeholder="anon key"><button id="s">Save</button></div>`;$('#s').onclick=()=>{localStorage.muUrl=$('#u').value;localStorage.muKey=$('#k').value;location.reload()}}
function login(){stop();hist=[];skin();$('#nav').innerHTML='';app.innerHTML=`<form class="card auth" id="l"><img src="icon-512.png" alt="App logo"><h1>MUFC HQ</h1><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password" minlength="6" required><button value="in">Sign in</button><button value="up" class="ghost">Create account</button><p id="msg" role="status"></p></form>`;
$('#l').onsubmit=async e=>{e.preventDefault();const c=Object.fromEntries(new FormData(e.target)),say=t=>$('#msg').textContent=t;say('Please wait…');try{const r=await(e.submitter?.value=='up'?db.auth.signUp(c):db.auth.signInWithPassword(c));say(r.error?r.error.message:r.data.session?'':'Check your email to confirm, then sign in.')}catch(x){say(x.message)}}}
onhashchange=()=>{if(silent&&route()==silent){silent=null;return}stop();sel=null;render()};
// ---- moving between pages: the page follows the finger and the next one slides in; the tab highlight moves with it
const TABS=[['home','Home'],['squad','Squad'],['tactics','Tactics'],['scouting','Scouting'],['more','Plans']],idxOf=r=>TABS.findIndex(t=>t[0]==r);
let trail=['home'],sw=null,busy=false,silent=null;
const setInd=p=>{const i=$('#nav .ind');if(i)i.style.transform=`translateX(${p*100}%)`};
function navSync(r){const n=$('#nav');
 if(!n.querySelector('.ind')){n.innerHTML='<span class="ind"></span>'+TABS.map(([k,v])=>`<a href="#${k}">${v}</a>`).join('');const i=n.querySelector('.ind');i.style.transition='none';setInd(idxOf(r));i.offsetWidth;i.style.transition=''}
 else setInd(idxOf(r));
 n.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('on',TABS[i][0]==r))}
function preview(target,dir,w){routeOv=target;let h='';try{h=views[target]()}finally{routeOv=null}
 const nb=document.createElement('div');nb.className='nb';nb.innerHTML=h;nb.style.transform=`translateX(${dir*w}px)`;document.body.appendChild(nb);document.documentElement.classList.add('sw');return nb}
function land(target,back){document.documentElement.classList.remove('ws');app.style.transition='none';app.style.transform='';sw?.nb?.remove();document.documentElement.classList.remove('sw');
 if(target){if(back)trail.pop();silent=target;location.hash=target;skipGlide=true;render();skipGlide=false;window.scrollTo(0,0);setTimeout(()=>silent=null,400)}busy=false;sw=null}
function finish(commit){busy=true;const nb=sw.nb,dir=sw.dir,w=sw.w,tr='transform .28s cubic-bezier(.22,.8,.3,1)',ind=$('#nav .ind');
 app.style.transition=tr;if(nb)nb.style.transition=tr;if(ind)ind.style.transition='';
 if(commit){app.style.transform=`translateX(${-dir*w}px)`;nb.style.transform='translateX(0)';setInd(idxOf(sw.target))}
 else{app.style.transform='';if(nb)nb.style.transform=`translateX(${dir*w}px)`;setInd(idxOf(route()))}
 const t=sw.target,back=sw.mode=='back';setTimeout(()=>land(commit?t:null,back),300)}
function slideTo(target){if(busy||!views[target]||target==route())return;const dir=idxOf(target)>idxOf(route())?1:-1;busy=true;const w=document.documentElement.clientWidth;sw={target,dir,w,nb:preview(target,dir,w),mode:'tap'};sw.nb.offsetWidth;finish(true)}
$('#nav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();slideTo(a.getAttribute('href').slice(1))});
const swTarget=dir=>sw.mode=='back'?trail[trail.length-2]:TABS[idxOf(route())+dir]?.[0];
document.addEventListener('touchstart',e=>{sw=null;if(!user||busy||e.touches.length!=1||$('#dlg').open)return;const t=e.touches[0],w=document.documentElement.clientWidth;
 document.documentElement.classList.add('ws');sw={w,x:t.clientX,y:t.clientY,lx:t.clientX,lt:Date.now(),v:0,edge:t.clientX<24||t.clientX>w-24,blocked:!!e.target.closest('.pitch,.bench,input,textarea,select'),mode:null,dir:0,nb:null,target:null}},{passive:true});
document.addEventListener('touchmove',e=>{if(!sw||busy)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y,w=sw.w;
 if(!sw.mode){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3){if(sw.edge&&(sw.x<24?dx>0:dx<0))sw.mode='back';else if(!sw.edge&&!sw.blocked)sw.mode='tab';else{sw=null;return}$('#nav .ind')&&($('#nav .ind').style.transition='none')}else{if(Math.abs(dy)>12)sw=null;return}}
 e.preventDefault();const now=Date.now();sw.v=.6*sw.v+.4*((t.clientX-sw.lx)/Math.max(1,now-sw.lt));sw.lx=t.clientX;sw.lt=now;
 const dir=dx<0?1:-1;if(dir!=sw.dir){sw.dir=dir;sw.nb?.remove();sw.nb=null;sw.target=swTarget(dir)||null;if(sw.target)sw.nb=preview(sw.target,dir,w)}
 const d=sw.target?dx:dx*.25;app.style.transition='none';app.style.transform=`translate3d(${d}px,0,0)`;if(sw.nb){sw.nb.style.transition='none';sw.nb.style.transform=`translate3d(${dir*w+d}px,0,0)`}
 if(sw.target){const p=Math.min(1,Math.abs(dx)/w),c=idxOf(route());setInd(c+(idxOf(sw.target)-c)*p)}},{passive:false});
const endSw=ok=>{if(!sw||!sw.mode||busy){if(!busy)sw=null;return}const dx=sw.lx-sw.x,w=sw.w;
 finish(ok&&!!sw.target&&(Math.abs(dx)>w*.3||(Math.abs(sw.v)>.5&&Math.abs(dx)>30))&&dx*sw.dir<0)};
const ws0=()=>{if(!sw||!sw.mode)document.documentElement.classList.remove('ws')};document.addEventListener('touchend',()=>{endSw(true);ws0()});document.addEventListener('touchcancel',()=>{endSw(false);ws0()});
const hasToken=()=>Object.keys(localStorage).some(k=>k.endsWith('-auth-token')),enter=u=>{if(u.id!=user?.id){user=u;load()}};
if(url&&key&&window.supabase)db=supabase.createClient(url,key);
const cached=hasToken()&&store('muUser',null);if(cached)enter(cached);
if(db)db.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{const u=s?.user;if(u){localStorage.muUser=JSON.stringify({id:u.id,email:u.email});enter(u)}else if(ev=='SIGNED_OUT'||!(hasToken()&&store('muUser',null))){delete localStorage.muUser;user=null;login()}}));
else if(!cached){if(!url||!key)setup();else app.innerHTML='<p class="card">Connect to the internet once to finish setting up.</p>'}
window.ononline=()=>sync();
// Kit packs: the list comes from kits/index.json, and on GitHub Pages the repo is also checked directly,
// so a new folder shows up without waiting for the Action, and names like Home.PNG still work.
const niceName=i=>/^\d{4}-\d{2}$/.test(i)?i.replace('-','/'):i.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
async function discover(){
  const h=location.hostname;if(!h.endsWith('.github.io'))return null;
  const repo=location.pathname.split('/')[1]||h,r=await fetch(`https://api.github.com/repos/${h.split('.')[0]}/${repo}/git/trees/HEAD?recursive=1`,{cache:'no-store'});
  if(!r.ok)return null;const j=await r.json();if(j.truncated)return null;const out={};
  for(const e of j.tree||[]){const m=/^kits\/([^/]+)\/([^/]+)\.(png|jpe?g|webp)$/i.exec(e.path);if(!m)continue;const st=m[2].toLowerCase();
    const sl=/home/.test(st)?'home':/away/.test(st)?'away':/third|3rd/.test(st)?'third':/gk|keeper|goal/.test(st)?'gk':null;if(sl&&!(out[m[1]]||{})[sl])(out[m[1]]??={})[sl]=m[2]+'.'+m[3]}
  return out}
const SLOT4=['home','away','third','gk'];
const usedPacks=()=>[...new Set([kit0(info),...Object.values(teams).map(kit0)])].filter(Boolean);
const kit0=o=>(o?.kit||{}).pack||PACKS[0]?.id;
async function warm(ids,prog){const jobs=ids.flatMap(id=>SLOT4.map(f=>fileUrl(id,f)));let n=0;
  const run=async()=>{while(jobs.length){const u=jobs.shift();try{await fetch(u)}catch{}n++;prog?.(n,n+jobs.length)}};
  const total=jobs.length;await Promise.all([run(),run(),run()]);return total}
async function loadPacks(){
  let idx=null,found=null;
  try{const r=await fetch('kits/index.json',{cache:'no-store'});if(r.ok)idx=(await r.json()).packs}catch{}
  try{found=await discover()}catch{}
  if(!idx?.length&&!found)return;
  const base=(idx?.length?idx:PACKS).map(p=>({id:p.id,name:p.name}));let list=base;
  if(found){list=base.filter(p=>found[p.id]?.home);for(const id of Object.keys(found))if(found[id].home&&!list.some(p=>p.id==id))list.push({id,name:niceName(id)});list.forEach(p=>p.files=found[p.id])}
  if(!list.length)return;PACKS=list;localStorage.muPacks=JSON.stringify(PACKS);
  warm(usedPacks());if(user)render()}
loadPacks();navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
