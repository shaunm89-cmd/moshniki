const norm=x=>x.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const names=Object.entries(clubs).flatMap(([k,[name,col,other,players,s]])=>[name,...other].map(v=>[norm(v),{k,name,col,players,s}])).filter(([v])=>v.length>2).sort((a,b)=>b[0].length-a[0].length)
function matchup(e){
 if(e.pair)return e.pair
 const title=' '+norm(e.n)+' ',found=[]
 for(let [v,t] of names){
 if(e.s!==t.s&&e.s!==12||found.some(x=>x.k===t.k))continue
 let pos=title.indexOf(' '+v+' ')
 if(pos<0||found.some(x=>pos>=x.pos&&pos<x.pos+x.len))continue
 if(e.l==='NBA'&&!t.k.startsWith('nba_')||e.l==='NBL'&&!t.k.startsWith('nbl_'))continue
 const player=t.players[(Math.floor(e.t/86400000)+e.n.length)%t.players.length]
 found.push({...t,pos,len:v.length,player})
 if(found.length===2)break
 }
 return e.pair=found.sort((a,b)=>a.pos-b.pos)
}
function crest(t){return '<img class=crest alt="'+esc(t.name)+'" src="teams/'+t.k+(t.k.startsWith('bbl_')?'.svg':'.webp')+'">'}
function badges(e){return '<span class=badges>'+matchup(e).map(crest).join('')+'</span>'}
function heads(e,small=false){
 let a=matchup(e),people=a.filter(t=>t.player)
 if(!people.length)return ''
 return '<div class="portraits '+(small||people.length===1?'solo':'')+'" style="--team:#'+people[0].col+';--away:#'+(people[1]||people[0]).col+'">'+people.slice(0,small?1:2).map(t=>'<img alt="'+esc(t.player[1])+'" src="teams/'+t.player[0]+'.webp">').join('')+'</div>'
}
function profiles(e){
 let a=matchup(e)
 if(!a.length)return ''
 return '<div class=profiles>'+a.map(t=>'<div style="--team:#'+t.col+'">'+crest(t)+(t.player?'<img class=face src="teams/'+t.player[0]+'.webp" alt=""><b>'+esc(t.player[1])+'</b>':'')+'<small>'+esc(t.name)+'</small></div>').join('')+'</div>'+(a.some(t=>t.player)?'<small>Featured players are illustrative. Match line-ups may differ.</small>':'')
}
