const $=x=>document.querySelector(x),box=$('dialog'),panel=$('section'),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
star:'M12 2 15 9 22 9.5 16.7 14.5 18 22 12 18 6 22 7.3 14.5 2 9.5 9 9Z',
bell:'M4 17Q6 14 6 10Q6 4 12 4Q18 4 18 10Q18 14 20 17ZM10 20Q12 23 14 20M12 2V4',
search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
tv:'M2 5H22V18H2ZM8 21H16',time:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
prev:'M15 5 8 12 15 19',next:'M9 5 16 12 9 19',
0:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
1:'M12 7 17 11 15 16H9L7 11ZM12 7V3M17 11L21 9M15 16L18 20M9 16L6 20M7 11L3 9',
2:'M5 5Q13 11 19 19M9 3Q14 10 21 15M3 9Q10 14 15 21',
3:'M5 5L19 19M5 19L19 5M12 2Q12 12 22 12M2 12Q12 12 12 22',
4:'M3 21Q0 1 21 3Q24 23 3 21ZM8 16L16 8M9 13L11 15M12 10L14 12',
5:'M8 17L4 12Q2 7 7 7L9 10V5Q9 2 13 2H17Q22 2 21 9L19 17ZM8 17V22H19V17',
6:'M3 8 8 3H16L21 8V16L16 21H8L3 16ZM8 12H16M12 8V16',
7:'M3 21Q0 1 21 3Q24 23 3 21ZM4 14L10 20M14 4L20 10',
8:'M3 21Q0 1 21 3Q24 23 3 21ZM8 16L16 8',9:'M3 3L11 20H20V16H10',10:'M5 5Q16 12 5 19M19 5Q8 12 19 19',11:'M5 22V3H21L18 8L21 13H5',12:'M7 12H8M12 12H13M17 12H18'}
function i(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+([1,2,3,10,12].includes(k)?'<circle cx="12" cy="12" r="10"/>':'')+'<path d="'+paths[k]+'"/></svg>'}
let page=0,sport=0,day=-1,slide=0,all=[],hero=[],updated=0,working=true,query='',mode='',cache={},saved=JSON.parse(localStorage.reylo||'{"sports":[],"events":[],"alerts":false,"sent":[]}'),extra=JSON.parse(localStorage.epg||'[]')
const save=()=>localStorage.reylo=JSON.stringify(saved),now=()=>Date.now(),live=e=>e.state==='in'||(!e.state&&e.t<=now()&&e.end>now()),fav=e=>saved.events.includes(e.id)||saved.sports.includes(e.s),fight=e=>[5,6].includes(e.s)||/ppv|pay.per.view/i.test(e.l+e.n),fmt=(t,o)=>new Date(t).toLocaleString('en-AU',o),time=t=>fmt(t,{hour:'numeric',minute:'2-digit'}).toUpperCase(),date=t=>fmt(t,{weekday:'short',day:'numeric',month:'short'}),start=d=>new Date().setHours(0,0,0,0)+d*864e5,when=t=>(t>=start(0)&&t<start(1)?'Today':t>=start(1)&&t<start(2)?'Tomorrow':date(t))+' · '+time(t)
const tabs=['Home','Live now','Schedule','Fight nights','Favourites'],pic=e=>[5,6].includes(e.s)?'banner1':e.s===2?'banner0':'p'+({1:2,3:0,4:3,7:3,8:3}[e.s]??2)
function go(p){page=p;sport=0;day=-1;slide=0;box.close();render();scrollTo(0,0)}
function btn(k,a,label,on=false){return '<button class="round '+(on?'on':'')+'" aria-label="'+label+'" title="'+label+'" onclick="'+a+'">'+i(k)+'</button>'}
function star(e){return btn('star',"toggle('events','"+e.id+"')",saved.events.includes(e.id)?'Remove favourite':'Favourite event',saved.events.includes(e.id))}
function toggle(type,id){let a=saved[type],has=a.includes(id);if(has)a.splice(a.indexOf(id),1);else a.push(id);save();render();if(box.open)modal();toast(has?'Removed from favourites':'Added to favourites')}
function badge(e){return live(e)?'<b class=live>● '+(e.state?'LIVE':'ON NOW')+'</b>':'<b class=later>'+when(e.t)+'</b>'}
function showHero(){
let e=hero[slide];if(!e){$('#top').innerHTML='';return}
let [a,b]=e.n.split(' vs '),art=pic(e)
$('#top').innerHTML=`<article class="hero ${heads(e)?"custom":""} ${art.startsWith('p')?'portrait':''}" style="--art:url(${art}.webp)">${heads(e)}<div class=meta>${badge(e)} ${i(e.s)} ${esc(e.l)} ${badges(e)}</div><h1>${esc(a)}${b?'<br><em>vs</em> '+esc(b):''}</h1><div class=meta>${i('tv')} ${esc(e.c||'Channel TBC')} <span>•</span> ${esc(e.score||time(e.t))}</div><div class=ctas><button class=primary onclick="openPanel('event','${e.id}')">Event details</button>${star(e)}</div>${hero.length>1?'<div class=dots>'+hero.map((_,j)=>'<button aria-label="Feature '+(j+1)+'" class="'+(j===slide?'sel':'')+'" onclick="slide='+j+';showHero()"></button>').join('')+'</div><div class=controls>'+btn('prev','cycle(-1)','Previous event')+btn('next','cycle(1)','Next event')+'</div>':''}</article>`
}
function cycle(d){slide=(slide+d+hero.length)%hero.length;showHero()}
function card(e){return `<article class="card ${heads(e,true)?"custom":""}" style="--art:url(${e.s===2?'p1':pic(e)}.webp)">${heads(e,true)}<button class=hit onclick="openPanel('event','${e.id}')"><div class=meta>${i(e.s)} ${esc(e.l)} ${badges(e)}</div><h3>${esc(e.n).replace(' vs ','<br><em>vs</em> ')}</h3>${badge(e)}<div class=meta>${i('tv')} ${esc(e.c||'Channel TBC')}</div></button>${star(e)}</article>`}
function row(e){return `<article class=row><button onclick="openPanel('event','${e.id}')"><div>${badge(e)}</div>${matchup(e).length?badges(e):i(e.s)}<div><small>${esc(e.l)}</small><strong>${esc(e.n)}</strong></div><b>${esc(e.score||'')}</b><span>${i('tv')}${esc(e.c||'Channel TBC')}</span></button>${star(e)}</article>`}
const rows=a=>a.map(row).join('')||'<p class=empty>No matching events in the current listings.</p>'
function render(){
let offsets=Array.from(document.querySelectorAll(".strip"),n=>n.scrollLeft);let base=fixed.map(e=>({...e})).concat(extra),remote=Object.values(cache).flat()
for(let e of remote){
let f=base.find(x=>x.s===e.s&&Math.abs(x.t-e.t)<36e5&&x.n.toLowerCase().split(' vs ').some(n=>n.split(' ').some(k=>k.length>3&&e.n.toLowerCase().includes(k))))
if(f)Object.assign(f,{score:e.score,state:e.state,c:f.c||e.c});else base.push(e)}
all=base.filter(e=>e.state!=='post'&&(live(e)||e.t>now())).sort((a,b)=>a.t-b.t)
let a=all.filter(e=>!sport||sport===e.s),on=a.filter(live),next=a.filter(e=>!live(e)&&e.t<start(7)),fights=a.filter(fight)
$('nav').innerHTML=tabs.map((t,j)=>`<button class="${page===j?'active':''}" onclick="go(${j})">${j===1?'<u></u>':''}${t}</button>`).join('')
$('#actions').innerHTML=btn('search',"openPanel('search')","Search events")+btn('bell',"openPanel('alerts')","Notifications",saved.alerts)
$('#top').innerHTML=''
let html='',head=(h,p,label)=>'<div class=head><h2>'+h+'</h2>'+(label?'<button onclick="go('+p+')">'+label+' '+i('next')+'</button>':'')+'</div>'
if(!page){
hero=[...new Set([on[0]||next.find(e=>e.s===2)||next[0],fights[0],next[0],next.find(e=>e.s===4)].filter(Boolean))]
if(slide>=hero.length)slide=0;showHero()
if(on.length>1||on.some(e=>e.score))html+=head('Live now',1,'View all')+rows(on.slice(0,4))
html+=head('Up next',2,'Full schedule')+(next.length?'<div class=cards>'+[...new Set([...next.filter((e,j)=>next.findIndex(x=>x.s===e.s)===j),...next])].slice(0,3).map(card).join('')+'</div>':rows([]))
if(fights.length)html+=head('Fight nights & PPV',3,'View all')+rows(fights.slice(0,3))
}else{
$('#top').innerHTML=head(page===3?'Fight nights & PPV':tabs[page])
if(page===1)html=rows(on)+(on.length?'':head('Up next')+rows(next.slice(0,5)))
if(page===2)html='<div class=strip>'+Array.from({length:8},(_,j)=>'<button class="'+(day===j-1?'sel':'')+'" onclick="day='+(j-1)+';render()">'+(!j?'All 7 days':j===1?'Today':date(start(j-1)))+'</button>').join('')+'</div>'+rows(a.filter(e=>day<0?e.t<start(7):e.t>=start(day)&&e.t<start(day+1)))
if(page===3)html=rows(fights)
if(page===4)html='<p>Follow a sport or star individual events. Your picks are saved on this device.</p><div class=strip>'+sports.slice(1).map((s,j)=>`<button class="${saved.sports.includes(j+1)?'sel':''}" onclick="toggle('sports',${j+1})">${i('star')}${s}</button>`).join('')+'</div>'+head('Your events')+rows(all.filter(fav))
}
$('#filters').innerHTML=page===4?'':'<div class=strip>'+sports.map((s,j)=>page===3&&![0,5,6].includes(j)?'':`<button class="${sport===j?'sel':''}" onclick="sport=${j};slide=0;render()">${i(j)}${s}</button>`).join('')+'</div>'
$('#body').innerHTML=html;document.querySelectorAll('.strip').forEach((n,j)=>n.scrollLeft=offsets[j]||0)
$('footer').innerHTML='<span>'+Intl.DateTimeFormat().resolvedOptions().timeZone.replace('_',' ')+' · '+(working?'Checking scores…':updated?'ESPN feed checked '+time(updated):'Live scores unavailable')+' · On now uses scheduled times</span><button onclick="openPanel(\'feeds\')">Guide sources & TV import</button>'
}
let selected,timer
function toast(t){(box.open?box:document.body).append($('#toast'));$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)}
box.onclose=()=>document.body.append($('#toast'));function openPanel(m,id){mode=m;selected=all.find(e=>e.id===id);if(m==='search')query='';modal();box.showModal();if(m==='search')$('#q').focus()}
function search(){let a=all.filter(e=>[e.n,e.l,e.c,sports[e.s]].join(' ').toLowerCase().includes(query.toLowerCase()));$('#results').innerHTML=rows(a)}
function modal(){
let e=selected
if(mode==='event'){
panel.innerHTML=`<div class=meta>${i(e.s)} ${esc(e.l)}</div><h2>${esc(e.n)}</h2>${profiles(e)}<p>${date(e.t)} · ${time(e.t)} · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p><h3>${esc(e.score||'')}</h3><p>${esc(e.c||'Channel to be confirmed')}</p>${!e.score&&live(e)?'<p>Scheduled to be on now. No live score available.</p>':''}<div class=strip>${star(e)}<button onclick="toggle('sports',${e.s})">${saved.sports.includes(e.s)?'Unfollow':'Follow'} ${sports[e.s]}</button>${live(e)?'':'<button onclick="calendar()">Add to calendar</button>'}<button onclick="openPanel('alerts')">Manage alerts</button></div>`
}
if(mode==='search'){panel.innerHTML='<h2>Search the guide</h2><input id=q placeholder="Team, channel or sport" value="'+esc(query)+'" oninput="query=this.value;search()"><div id=results></div>';search()}
if(mode==='alerts')panel.innerHTML=`<h2>Notifications</h2><p>Get an alert 15 minutes before your favourites start and when they go live. Keep this guide open for alerts. Background tabs may delay them.</p><div class=strip><button class=sel onclick="alerts()">${saved.alerts?'Turn alerts off':'Enable alerts'}</button><button onclick="go(4)">Edit favourites</button></div><p>${saved.alerts?('Notification' in window&&Notification.permission==='granted'?'Browser and in-page alerts enabled.':'In-page alerts enabled. Add events to your calendar for reminders outside the guide.') :''}</p><h3>Next favourites</h3>${rows(all.filter(fav).slice(0,6))}`
if(mode==='feeds')panel.innerHTML=`<h2>Guide sources</h2><p>Team marks and portraits from ESPN, NBL and Big Bash clubs. Featured players do not indicate confirmed line-ups.</p><p>Selected fixtures from Cricket Australia, NBL, A-Leagues, Premier League, NFL, UFC and Fox Sports. ESPN scoreboards refresh every minute where available. Coverage is partial. On now indicates an estimated broadcast window. Live indicates a feed update.</p><p>Check <a href="https://www.foxsports.com.au/main-event" target="_blank">Main Event</a>, <a href="https://www.dazn.com/" target="_blank">DAZN</a>, <a href="https://www.skysportnow.co.nz/" target="_blank">Sky Sport NZ</a> or <a href="https://www.ufc.com/events" target="_blank">UFC</a> for additional listings.</p><h3>Import TV listings</h3><p>Choose an uncompressed XMLTV file with channel names and start and stop times. This replaces imported listings on this device only. Import again to refresh.</p><input type=file accept=".xml,.xmltv" onchange="importTV(this.files[0])"><p>${extra.length} imported programmes</p>${extra.length?'<button class=primary onclick="extra=[];localStorage.removeItem(\'epg\');render();modal()">Clear import</button>':''}`
}
function calendar(){
let e=selected,stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',safe=s=>s.replace(/[\r\n]/g,' ').replace(/[,;]/g,x=>'\\'+x)
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Reylo//Sports Guide//EN','BEGIN:VEVENT','UID:'+e.id+'@reylo','DTSTAMP:'+stamp(now()),'DTSTART:'+stamp(e.t),'DTEND:'+stamp(e.end),'SUMMARY:'+safe(e.n),'DESCRIPTION:'+safe(e.c||e.l),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Starting soon','TRIGGER:-PT15M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}));a.download='Reylo.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function alerts(){saved.alerts=!saved.alerts;save();if(saved.alerts&&'Notification'in window&&Notification.permission==='default')try{await Notification.requestPermission()}catch{}modal();check()}
function check(){if(!saved.alerts)return;for(let e of all.filter(fav)){if(!live(e)&&e.t-now()>9e5)continue;let id=e.id+live(e);if(saved.sent.includes(id))continue;saved.sent.push(id);save();let t=e.n+(live(e)?' · On now':' · '+time(e.t));toast(t);try{new Notification(t,{body:e.c||e.l})}catch{}}}
async function importTV(file){
if(!file)return
try{
let doc=new DOMParser().parseFromString(await file.text(),'application/xml'),channels=new Map([...doc.querySelectorAll('channel')].map(ch=>[ch.id,ch.querySelector('display-name')?.textContent||ch.id])),events=[]
function parse(s){let m=s?.match(/^(....)(..)(..)(..)(..)(..)\s*([+-]\d{4})?/);return m?Date.parse(m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':'+m[6]+(m[7]||'Z')):NaN}
for(let p of doc.querySelectorAll('programme')){
let t=parse(p.getAttribute('start')),end=parse(p.getAttribute('stop')),c=channels.get(p.getAttribute('channel')),n=p.querySelector('title')?.textContent
if(!c||!n||!(end>now()&&t<start(7)&&end>t))continue
let v=n+' '+(p.querySelector('category')?.textContent||'')+' '+c
if(!/sport|boxing|ufc|main ?event|espn|dazn|nfl|cricket|football|basketball|rugby|afl|nrl|ppv|soccer|nba|stan sport|paramount/i.test(v))continue
let s=[/nfl|american football/,/ufc|mma/,/boxing/,/basketball|nba|nbl/,/cricket|big bash|bbl/,/rugby|nrl/,/afl/,/soccer|football|premier league/,/nhl|hockey/,/mlb|baseball/,/formula|racing|motorsport/].findIndex(r=>r.test(v.toLowerCase()))
events.push({t,end,c,n,l:'TV guide',s:[4,6,5,3,2,7,8,1,9,10,11][s]||12,id:'tv'+t+'_'+channels.size+'_'+[...channels.keys()].indexOf(p.getAttribute('channel')),imported:true})
}
if(!events.length)return toast('No current sports listings found. Check your XMLTV file.')
localStorage.epg=JSON.stringify(events);extra=events;render();modal()
}catch{toast('Could not load this file. Try a smaller XMLTV export.')}}
const key=t=>new Date(t).toISOString().slice(0,10).replaceAll('-','')
async function refresh(full){
let success=0,valid=new Set()
await Promise.allSettled(feeds.map(async ([s,path,l,c])=>{
let url='https://site.api.espn.com/apis/site/v2/sports/'+path+'/scoreboard?limit=200&dates='+key(start(-1))+'-'+key(start(full?(s===6?50:7):2))
async function loadScore(u){
try{let r=await fetch(u,{signal:AbortSignal.timeout(6500)});if(r.ok)return await r.json()}catch{}
return {}
}
let data=await loadScore(url)
if(!data.events?.length)data=await loadScore(url.split('?')[0])
if(!Array.isArray(data.events)||!data.events.length)return
let events=[]
for(let x of data.events){
let g=x.competitions?.[0],t=Date.parse(x.date),state=x.status?.type?.state||g?.status?.type?.state
if(!g||!t||t<now()-864e5||t>start(s===6?51:7)||!state||/cancel|postpone/i.test(x.status?.type?.name))continue
let teams=g.competitors||[],tv=(g.broadcasts||[]).flatMap(b=>b.names||[]).join(', '),score=state==='in'?teams.map(k=>[k.team?.abbreviation,k.score?.displayValue??k.score].join(' ')).join(' – ')+' '+(x.status?.type?.shortDetail||''):''
events.push({t,end:t+([4,2,6].includes(s)?3:2)*36e5,s,l,n:x.name.replace(/ at | @ | vs\. /,' vs '),id:'e'+Number(x.id),c:[c,tv&&tv+' · ESPN listing'].filter(Boolean).join(' / '),score,state})
}
valid.add(path);cache[path]=events.concat((cache[path]||[]).filter(e=>!full&&e.t>=start(2)&&!events.some(x=>x.id===e.id)));success++
}))
working=false;updated=success?now():0
for(let k in cache)if(!valid.has(k))cache[k]=cache[k].filter(e=>e.t>now()&&e.state==='pre')
render();check()
if(box.open&&mode==='event'&&all.find(e=>e.id===selected.id)){selected=all.find(e=>e.id===selected.id);modal()}
}
render();refresh(true);let count=0;setInterval(()=>refresh(++count%15===0),60000);setInterval(check,15000)
