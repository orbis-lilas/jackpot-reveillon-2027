import {bank} from './bank.mjs';
export const fresh = () => ({phase:'lobby',teams:[],rev:0,round:0,expires:Date.now()+86400000});
function check(v,msg='Commande invalide'){if(!v) throw Error(msg)}
function clean(v,max){
  check(typeof v==='string' && v.trim() && v.length<=max,'Texte manquant ou trop long');
  return v.trim().replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function interleave(groups){
  const out=[]
  let left=groups.reduce((sum,g)=>sum+g.length,0),last
  while(left){
    const active=groups.filter(g=>g.length)
    const choices=active.filter(g=>g!==last)
    // An absolute majority must play next to keep its remaining questions apart.
    const next=choices.find(g=>g.length*2>left) || choices[Math.floor(Math.random()*choices.length)] || last
    out.push(next.pop());last=next;left--
  }
  return out
}
function prepare(s){
  check(s && Array.isArray(s.order)&&new Set(s.order).size===s.order.length);
  check(Array.isArray(s.extra)&&s.extra.length<=30);
  const extra=s.extra.map(v=>{
    check(Array.isArray(v.a)&&v.a.length===4&&Number.isInteger(v.k)&&v.k>=0&&v.k<4)
    const a=v.a.map(x=>clean(x,50));check(new Set(a).size===4,'Réponses identiques')
    return {q:clean(v.q,140),a,k:v.k,e:clean(v.e,165),cat:7}
  })
  const pools=s.order.map(i=>{
    check(Number.isInteger(i)&&i>=0&&i<7)
    const items=bank.filter(x=>x.cat===i)
    return s.mix?shuffle(items):items
  })
  let count=s.count
  check(Number.isInteger(count)&&count>=1&&count<=15*pools.length+extra.length,'Nombre de questions invalide')
  // Include custom questions first in the selection, distribute remaining slots evenly.
  const selected=extra.slice(0,count);count-=selected.length
  const groups=pools.map((p,i)=>p.slice(0,Math.floor(count/pools.length)+(i<count%pools.length?1:0)))
  const out=s.mix?interleave([...groups,shuffle(selected)]):groups.flat().concat(selected)
  return out.map(item=>{
    const ids=item.a.map((_,i)=>i)
    if(ids.length===4)shuffle(ids)
    return {...item,a:ids.map(i=>item.a[i]),k:ids.indexOf(item.k),audio:s.edition===2 && item.song!==undefined && s.audio?.includes(item.song)}
  })
}
export function points(ms,limit){return Math.max(500,Math.min(1000,1000-Math.round(500*ms/limit)))}
function open(g,now){
  g.i++;g.answers={};g.rev++
  if(g.i===g.deck.length){g.phase='podium';g.start=now;g.end=0;return}
  g.duration=g.hits&&g.deck[g.i].cat===6?Math.min(15000,g.normal):g.normal||g.duration
  g.phase='play';g.start=now;g.end=now+g.duration
}
function reveal(g,now){
  const q=g.deck[g.i]
  for(const t of g.teams){
    const ans=g.answers[t.id]
    t.win=ans?.pick===q.k;t.delta=t.win?points(ans.ms,g.duration):0;t.score+=t.delta
    if(t.win){t.hits++;t.ms+=ans.ms}
  }
  g.phase='reveal';g.start=now;g.end=now+10000;g.rev++
}
export function tick(g,now){
  if(g.end && now>=g.end){
    if(g.phase==='play')reveal(g,now)
    else open(g,now)
    return true
  }
  return false
}
export function act(g,user,m,online,now=Date.now()){
  const {token,role}=user
  check(typeof token==='string'&&/^[a-f0-9]{32}$/.test(token),'Session invalide')
  const host=role==='host'
  if(host && !g.owner && m.type==='hello'&&m.create)g.owner=token
  check(g.owner,'Salon introuvable. Vérifiez le code.')
  check(host?g.owner===token:role==='team'&&token!==g.owner,'Accès refusé')
  const t=g.teams.find(x=>x.token===token)
  if(m.type==='hello')return
  if(host){
    if(m.type==='start' && g.phase==='lobby'){
      check(g.teams.length===3&&g.teams.every(t=>online(t.token)),'Il faut trois équipes connectées.')
      check(Number.isInteger(m.s.seconds)&&m.s.seconds>=5&&m.s.seconds<=60)
      g.deck=prepare(m.s);g.hits=!!m.s.hits;g.normal=m.s.seconds*1000;g.round++;g.i=-1
      open(g,now);return
    }
    if(m.type==='reset'&&g.phase==='podium'){
      const teams=g.teams.map(({id,name,color,avatar,token})=>({id,name,color,avatar,token,score:0,hits:0,ms:0}))
      Object.assign(g,{phase:'lobby',teams,deck:[],answers:{},rev:g.rev+1,i:-1});return
    }
    if(m.type==='kick'&&g.phase==='lobby'){
      g.teams=g.teams.filter(x=>x.id!==m.id);return
    }
    if(m.type==='hint'&&g.phase==='play'&&m.rev===g.rev){g.deck[g.i].audio=false;return}
  }else{
    if(m.type==='join'&&g.phase==='lobby'){
      check(t||g.teams.length<3,'Le salon est complet.')
      const name=clean(m.name,20)
      check(name&&!g.teams.some(x=>x!==t&&x.name.toLowerCase()===name.toLowerCase()),'Choisissez un autre nom.')
      check(Number.isInteger(m.color)&&m.color>=0&&m.color<6&&Number.isInteger(m.avatar)&&m.avatar>=0&&m.avatar<12)
      check(!g.teams.some(x=>x!==t&&x.color===m.color),'Couleur déjà choisie.')
      const profile={name,color:m.color,avatar:m.avatar}
      if(t)Object.assign(t,profile)
      else g.teams.push({...profile,id:crypto.randomUUID(),token,score:0,hits:0,ms:0})
      return
    }
    if(m.type==='vote'&&t){
      check(g.phase==='play'&&m.rev===g.rev&&now<g.end&&now>=g.start,'Temps écoulé')
      check(!g.answers[t.id],'Réponse déjà enregistrée')
      check(Number.isInteger(m.pick)&&m.pick>=0&&m.pick<g.deck[g.i].a.length)
      g.answers[t.id]={pick:m.pick,ms:now-g.start}
      if(Object.keys(g.answers).length===3)reveal(g,now)
      return
    }
  }
  throw Error('Action indisponible')
}
export function view(g,u,online){
  const {phase,rev,start,end,duration,round,i}=g
  const t=g.teams.find(x=>x.token===u.token)
  const ranks=[...g.teams].sort((a,b)=>b.score-a.score||b.hits-a.hits||a.ms-b.ms)
  const teams=g.teams.map(({id,name,avatar,color,score,win,delta,token})=>({
    id,name,avatar,color,score,win,delta,online:online(token),answered:!!g.answers?.[id],rank:ranks.findIndex(t=>t.id===id)+1
  }))
  const state={phase,rev,start,end,duration,round,i,total:g.deck?.length,teams,me:t?.id,pick:g.answers?.[t?.id]?.pick}
  if(phase==='play'||phase==='reveal'){
    const {q,a,k,e,cat,audio,song}=g.deck[i]
    state.item={cat,q:audio&&phase==='play'?'Qui interprète cet extrait ?':q,a,audio}
    if(u.role==='host')state.item.song=song
    if(phase==='reveal')Object.assign(state.item,{k,e})
  }
  return state
}
