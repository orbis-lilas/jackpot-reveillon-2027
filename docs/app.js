'use strict'
const app=$('app'),logo=$('logo').innerHTML
const base=new URL('./',location.href).href,params=new URLSearchParams(location.search)
const isTV=params.has('tv'),ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const names=['Culture générale','Films et séries','Insolite et drôle','Rétrospective 2026','Vrai ou faux','Estimations chiffrées','Blind test musical','Vos questions']
const avatars=['🦊','🐼','🦁','🐸','🦄','🐙','🐯','🐨','🐵','🐲','🐧','👽']
const colors=['#57dcff','#ff78bd','#ac92ff','#60efbd','#ff966d','#ffdc70']
const labels=['Bleu','Rose','Violet','Menthe','Corail','Or']
const safe=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const num=n=>n.toLocaleString('fr-FR')
const rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)))
const token=()=>rand(16).map(x=>x.toString(16).padStart(2,'0')).join('')
const address=location.protocol==='http:'?'ws://'+location.host:'wss://jackpot-reveillon-2027.studio-72254d14.workers.dev'
let code=(params.get('salon')||'').toUpperCase(),create=false
if(isTV&&!code){create=true;code=rand(6).map(x=>ABC[x%ABC.length]).join('');history.replaceState(null,'','?tv&salon='+code)}
// A private host recovery link carries its credential only in the URL fragment.
const recovery=isTV&&code&&/^#reprise=[0-9a-f]{32}$/.test(location.hash)?location.hash.slice(9):''
if(recovery){history.replaceState(null,'',location.pathname+location.search);create=true}
const role=isTV?'host':'team',key='jackpot:'+role+':'+code
let secret,opts={seconds:20,count:105,order:[0,1,2,3,4,5,6],mix:true,extra:[]}
try{
 secret=recovery||localStorage.getItem(key)||token();localStorage.setItem(key,secret)
 if(isTV)opts=JSON.parse(localStorage.getItem('jackpot:options'))||opts
}catch{secret=secret||recovery||token()}
document.body.className=isTV?'tv':'phone'
let french=false,loading80=false
let socket,game,offline=true,stopped=false,delay=450,lastMessage,offset=0,rtt=Infinity,pending,lastTick,alarm,toastTimer,editing=false
const time=()=>Date.now()+offset
function toast(text){$('toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4300)}
function send(obj){if(socket?.readyState===1){socket.send(JSON.stringify(obj));return true}return false}
function alertNet(lost){
 offline=lost;document.body.classList.toggle('lost',lost)
 $('status').textContent=lost?'Reconnexion…':isTV?'En direct':code
 if($('launch'))$('launch').disabled=loading80||lost||game.teams.filter(x=>x.online).length!==3
}
function welcome(reason=''){
 app.innerHTML=logo+'<section class="panel home"><h2>Rejoindre une partie</h2><form id="enter"><label>Code du salon<input id="code" placeholder="ABC234" autocapitalize="characters" maxlength="6" required pattern="[a-zA-Z2-9]{6}" autocomplete="off"></label><button class="gold">Rejoindre →</button></form><p class="note">'+safe(reason)+'</p><a class="quiet" href="?tv">Créer un salon sur la TV ↗</a></section>'
 $('enter').onsubmit=e=>{e.preventDefault();location.href='?salon='+encodeURIComponent($('code').value.toUpperCase())}
}
function connect(){
 if(stopped)return
 const ws=socket=new WebSocket(address+'/'+code)
 lastMessage=Date.now();rtt=Infinity
 ws.onopen=()=>{if(ws!==socket)return;send({type:'hello',role,token:secret,create});ping()}
 ws.onmessage=e=>{
  if(ws!==socket)return
  const msg=JSON.parse(e.data);lastMessage=Date.now()
  if(msg.pong){const d=Date.now()-msg.pong;if(d<=rtt+10){offset=msg.now+d/2-Date.now();rtt=d}return}
  if(msg.error){
    if(msg.fatal){stopped=true;$('status').textContent='';welcome(isTV?'Ce salon appartient à un autre navigateur ou a expiré. Créez un nouveau salon.':msg.error)}
    else{toast(msg.error);pending=null;if(game?.phase==='play')render(game)}
    return
  }
  if(rtt===Infinity)offset=msg.now-Date.now()
  create=false;delay=450;alertNet(false)
  const old=game;game=msg
  if(game.pick!=null||game.rev!==pending?.rev)pending=null
  render(old)
  if(pending)send(pending)
 }
 ws.onclose=e=>{
  if(stopped||ws!==socket)return
  if(e.code===4001){stopped=true;welcome('Salon expiré.');return}
  alertNet(true);clearTimeout(alarm);alarm=setTimeout(connect,delay);delay=Math.min(4500,delay*1.6)
 }
}
function ping(){send({type:'ping',sent:Date.now()})}
function check(){
 if(!code||stopped)return
 if(Date.now()-lastMessage>12500){socket?.close();clearTimeout(alarm);connect()}
 else ping()
}
setInterval(check,4200)
addEventListener('online',()=>{lastMessage=0;check()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();if(ctx)unlock()}})
let wake
async function keepAwake(){try{wake=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&game)keepAwake()})
document.addEventListener('pointerdown',()=>{unlock();keepAwake()},{once:true})
function profile(t){
 return '<span class="avatar">'+avatars[t.avatar]+'</span><div class="identity"><b>'+safe(t.name)+'</b><small class="'+(t.online?'on':'')+'">'+(t.online?'Connectée':'Hors ligne')+'</small></div>'
}
function style(t){return ' style="--team:'+colors[t.color]+'"'}
function lobby(old){
 const teams=game.teams,ready=teams.filter(t=>t.online).length
 const link=base+'?salon='+code
 if(!$('lobby')){
 app.innerHTML=logo+'<div id="lobby"><section class="panel invite"><div class="qr"><canvas id="qr"></canvas></div><div><h2>Scannez pour jouer</h2><p>Un téléphone par équipe</p><div class="eyebrow">Code du salon</div><strong id="room">'+code+'</strong><button class="quiet" id="copy">Copier le lien ↗</button></div></section><section class="panel slots"><div class="row"><h2>Les équipes</h2><span class="badge" id="ready"></span></div><div id="teams"></div></section></div><div class="actions"><button id="options">⚙ &nbsp; Réglages</button><button class="gold" id="launch">Lancer &nbsp; ▶</button></div><p id="summary"></p>'
 QR.toCanvas($('qr'),link,{width:500,margin:3,errorCorrectionLevel:'M',color:{dark:'#100d20'}})
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(link);toast('Lien copié')}catch{prompt('Lien des équipes',link)}}
 $('options').onclick=setup
 $('launch').onclick=()=>{unlock();keepAwake();send({type:'start',s:{...opts,hits:french,audio:ctx&&master.gain.value>0?[...clips.keys()]:[]}})}
 $('summary').insertAdjacentHTML('afterend','<div id="hitsPanel"><label class="import80" for="hits">♫ Charger le MP3 Bleu blanc hits 80</label><input id="hits" type="file" accept=".mp3,audio/mpeg" hidden><button id="forget80" hidden>Revenir à la sélection initiale</button></div>')
 $('hits').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   unlock();e.target.value=''
   if(f.size!==7654340)return toast('Sélectionnez le MP3 Bleu blanc hits 80 de 5 min 19 s.')
   await loadHits(await f.arrayBuffer(),true)
 }
 $('forget80').onclick=async()=>{
   try{await localMix('delete')}catch{}
   french=false;clips.clear();summary();$('forget80').hidden=true
   document.querySelector('.import80').hidden=false
 }
 summary()
 if(french){$('forget80').hidden=false;document.querySelector('.import80').hidden=true}
 else localMix('get').then(data=>{if(data&&!french&&!loading80)loadHits(data,false)}).catch(()=>{})
 }
 $('ready').textContent=ready+' / 3'
 $('teams').innerHTML=Array.from({length:3},(_,i)=>{
 const t=teams[i]
 return t?'<div class="slot"'+style(t)+'>'+profile(t)+'<button class="remove" data-id="'+t.id+'" aria-label="Libérer la place">×</button></div>':'<div class="slot empty"><span class="avatar">'+(i+1)+'</span>En attente d’une équipe<span class="dots">•••</span></div>'
 }).join('')
 $('teams').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(confirm('Libérer la place de cette équipe ?'))send({type:'kick',id:b.dataset.id})})
 $('launch').disabled=loading80||offline||ready!==3
 if(old&&ready>old.teams.filter(t=>t.online).length)effect('join')
}
function summary(){if(!$('summary'))return;$('summary').textContent=(french?'Hits 80 · '+Math.min(opts.seconds,15)+' s · ':'')+opts.count+' question'+(opts.count>1?'s':'')+'   ·   '+opts.seconds+' s par question   ·   '+clips.size+'/15 extraits'}
let selectedColor=0,selectedFace=0
function join(me){
 if(me&&!editing){
   app.innerHTML=logo+'<section class="panel wait"'+style(me)+'><span class="avatar">'+avatars[me.avatar]+'</span><h2>'+safe(me.name)+'</h2><p class="on">Équipe connectée</p><p>'+game.teams.filter(t=>t.online).length+' / 3 équipes en ligne</p><p>Le présentateur va lancer la partie.</p><button id="edit">Modifier mon équipe</button></section>'
   $('edit').onclick=()=>{editing=true;join(me)};return
 }
 if(!me&&game.teams.length===3){app.innerHTML=logo+'<section class="panel"><h2>Salon complet</h2><p>Demandez au présentateur de libérer une place.</p><a href="./">Changer de salon</a></section>';return}
 const taken=game.teams.filter(t=>t!==me).map(t=>t.color)
 if(!$('join')){
   selectedFace=me?.avatar??game.teams.length;selectedColor=me?.color??0
   app.innerHTML='<section class="panel"><h2>Votre équipe</h2><form id="join"><label>Nom de l’équipe<input id="name" maxlength="20" required autocomplete="off" placeholder="Les étoiles" value="'+safe(me?.name||'')+'"></label><label>Avatar</label><div id="faces"></div><label>Couleur</label><div id="colors"></div><button class="gold">'+(me?'Enregistrer':'On est prêts !')+'</button></form><a class="quiet" href="./">Changer de salon</a></section>'
   $('join').onsubmit=e=>{e.preventDefault();unlock();editing=false;send({type:'join',name:$('name').value,avatar:selectedFace,color:selectedColor})}
 }
 if(taken.includes(selectedColor))selectedColor=colors.findIndex((_,i)=>!taken.includes(i))
 $('faces').innerHTML=avatars.map((f,i)=>'<button type="button" aria-pressed="'+(i===selectedFace)+'">'+f+'</button>').join('')
 $('colors').innerHTML=colors.map((c,i)=>'<button type="button" aria-label="'+labels[i]+'" style="background:'+c+'" aria-pressed="'+(selectedColor===i)+'" '+(taken.includes(i)?'disabled':'')+'></button>').join('')
 ;[...$('faces').children].forEach((b,i)=>b.onclick=()=>{selectedFace=i;join(me)})
 ;[...$('colors').children].forEach((b,i)=>b.onclick=()=>{selectedColor=i;join(me)})
}
function setup(){
 const d=$('settings')
 d.innerHTML='<div class="row"><h2>Réglages</h2><button id="closeDialog">Terminé ✓</button></div><div class="grid"><label>Durée en secondes<input id="seconds" type="number" min="5" max="60" value="'+opts.seconds+'"></label><label>Questions sur <span id="max"></span><input id="count" type="number" min="1" value="'+opts.count+'"></label></div><label class="check"><input type="checkbox" id="mix" '+(opts.mix?'checked':'')+'> Mélanger dans chaque catégorie</label><h3>Catégories et ordre de passage</h3><div id="order"></div><details><summary>Blind test · Importer des extraits</summary><p>' + (french?'Bleu blanc hits 80 · 15 extraits de 15 secondes conservés dans ce navigateur.':'Utilisez des extraits autorisés, idéalement de 20 s. Ils restent en mémoire sur cet appareil jusqu’au rechargement. Sans son, un indice prend le relais.') + '</p><div id="files"></div></details><details><summary>Questions personnalisées</summary><p>Les questions ajoutées sont prioritaires dans le décompte et passent en dernier.</p><div id="custom"></div><form id="extra"><input placeholder="Votre question" required maxlength="140">'+[0,1,2,3].map(i=>'<input placeholder="'+(i?'Proposition incorrecte '+i:'Bonne réponse')+'" maxlength="50" required>').join('')+'<input placeholder="Explication" required maxlength="165"><button>Ajouter</button></form></details>'
 function cap(full=false){
   const mx=opts.order.length*15+opts.extra.length
   $('max').textContent=mx;$('count').max=mx
   opts.count=$('count').value=full?mx:Math.min(mx,Math.max(1,Number($('count').value)||1))
   $('closeDialog').disabled=!mx
 }
 function list(){
   const all=[...opts.order,...names.slice(0,7).map((_,i)=>i).filter(i=>!opts.order.includes(i))]
   $('order').innerHTML=all.map((id,i)=>'<div class="row"><label class="check"><input type="checkbox" '+(opts.order.includes(id)?'checked':'')+'>'+names[id]+'</label><div><button '+(!i||!opts.order.includes(id)?'disabled':'')+'>↑</button><button '+(i>=opts.order.length-1?'disabled':'')+'>↓</button></div></div>').join('')
   ;[...$('order').children].forEach((row,i)=>{
     row.querySelector('input').onchange=e=>{
       const full=+$('count').value===+$('count').max
       if(e.target.checked)opts.order.push(all[i]);else opts.order.splice(i,1)
       list();cap(full)
     }
     row.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{const a=opts.order,k=i+(j?1:-1);[a[i],a[k]]=[a[k],a[i]];list()})
   })
   $('custom').innerHTML=opts.extra.map(x=>'<div class="row">'+safe(x.q)+'<button>×</button></div>').join('')
   $('custom').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{opts.extra.splice(i,1);list();cap()})
 }
 list();cap()
 $('extra').onsubmit=e=>{
   e.preventDefault();const [q,...rest]=[...$('extra').querySelectorAll('input')].map(x=>x.value.trim()),ex=rest.pop()
   if(!q||!ex||rest.includes('')||new Set(rest).size!==4||opts.extra.length>=30)return alert('Quatre réponses distinctes et tous les champs sont requis. Maximum 30 questions.')
   const full=+$('count').value===+$('count').max;opts.extra.push({q,a:rest,k:0,e:ex});$('extra').reset();list();cap(full)
 }
 $('files').innerHTML=(french?frenchHits:tracks).map((t,i)=>'<div><label>'+safe(t)+'<input type="file" accept="audio/*"></label><button>'+(clips.has(i)?'✓ Retirer':'Indice')+'</button></div>').join('')
 if(french){
   $('files').innerHTML=frenchHits.map((t,i)=>'<p>'+(i+1)+' · '+safe(t)+'</p>').join('')
 }else [...$('files').children].forEach((row,i)=>{
   const b=row.querySelector('button'),f=row.querySelector('input')
   b.onclick=()=>{clips.delete(i);f.value='';b.textContent='Indice'}
   f.onchange=async()=>{
     if(!f.files.length)return
     unlock();b.textContent='Décodage…'
     try{
       const file=f.files[0];if(file.size>30000000)throw Error()
       const buffer=await ctx.decodeAudioData(await file.arrayBuffer());if(!buffer.duration)throw Error()
       clips.set(i,buffer);b.textContent='✓ Retirer'
     }catch{clips.delete(i);b.textContent='Erreur · indice'}
     summary()
   }
 })
 d.oncancel=e=>{e.preventDefault();$('closeDialog').click()}
 $('closeDialog').onclick=()=>{
  cap();if(!opts.count)return
  opts.count=Math.floor(opts.count);opts.mix=$('mix').checked;opts.seconds=Math.min(60,Math.max(5,Math.round(+$('seconds').value||20)))
  try{localStorage.setItem('jackpot:options',JSON.stringify(opts))}catch{}
  d.close();summary()
 }
 d.showModal()
}
function scoreCards(reveal){
 return '<div class="scores">'+game.teams.map(t=>'<div class="score '+(reveal&&t.win?'won':'')+'"'+style(t)+'><div class="row"><span class="avatar">'+avatars[t.avatar]+'</span><div class="identity"><b>'+safe(t.name)+'</b><small>'+t.rank+(t.rank===1?'ᵉʳ':'ᵉ')+' · <span data-score="'+(t.score-(reveal?t.delta:0))+'" data-to="'+t.score+'">'+num(t.score)+'</span> pts</small></div></div><strong>'+(reveal?(t.win?'BRAVO ! +'+t.delta:'PERDU !'):t.answered?'✓ Réponse reçue':t.online?'Réfléchit…':'Hors ligne')+'</strong></div>').join('')+'</div>'
}
function animateScores(){
 const scores=document.querySelectorAll('[data-score]')
 function frame(){
  const p=Math.min(1,Math.max(0,(time()-game.start-250)/1250))
  scores.forEach(s=>s.textContent=num(Math.round(+s.dataset.score+(+s.dataset.to- +s.dataset.score)*p)))
  if(p<1&&game.phase==='reveal')requestAnimationFrame(frame)
 }
 frame()
}
function render(old){
 const g=game,t=g.teams.find(t=>t.id===g.me),changed=g.rev!==old?.rev
 if(g.phase==='lobby'){if(isTV)lobby(old);else join(t);return}
 editing=false
 if(!isTV&&!t){app.innerHTML=logo+'<section class="panel"><h2>Partie en cours</h2><p>Attendez la prochaine manche de jeu dans ce salon.</p><a href="./">Changer de salon</a></section>';return}
 if(!changed&&g.phase!=='play')return
 if(changed||!g.item?.audio)stopClip()
 if(g.phase==='podium'){podium();return}
 const q=g.item,reveal=g.phase==='reveal',mine=g.pick??pending?.pick
 const answers=q.a.map((x,i)=>'<button data-answer="'+i+'" class="answer a'+i+(mine===i?' picked':'')+(reveal?(i===q.k?' right':' dim'):'')+'" '+(isTV||reveal||mine!=null?'disabled':'')+'><span>'+('ABCD'[i])+'</span>'+safe(x)+(reveal&&i===q.k?' ✓':'')+'</button>').join('')
 const head='<div class="qhead"><span>'+names[q.cat]+'</span><span>'+(g.i+1)+' / '+g.total+'</span><strong id="clock"></strong></div><div class="rail"><div id="bar"></div></div>'
 const message=reveal&&!isTV?'<div class="result '+(t.win?'good':'oops')+'"><b>'+(t.win?'BRAVO !':'PERDU !')+'</b><p>'+safe(t.name)+' · '+(t.win?'+'+t.delta+' pts':'On continue !')+'</p></div>':''
 const body='<div class="question"><h2>'+safe(q.q)+'</h2></div><div class="answers">'+answers+'</div>'
 const explain=!reveal?'':'<div class="explain"><b>'+safe(q.a[q.k])+'</b> '+(q.cat===6?safe(q.e.slice(q.a[q.k]?.length)):safe(q.e))+'</div>'
 const bottom=isTV?scoreCards(reveal):'<div class="playerStatus"'+style(t)+'>'+avatars[t.avatar]+' '+safe(t.name)+' · <span data-score="'+(t.score-(reveal?t.delta:0))+'" data-to="'+t.score+'">'+num(t.score)+'</span> pts</div>'
 if(!changed&&$('scoresLive')&&isTV&&old.item?.audio===q.audio){$('scoresLive').innerHTML=bottom;return}
 app.innerHTML='<section class="round '+(changed?'enter':'')+'">'+head+message+(reveal&&!isTV?'':body)+(reveal?explain:isTV?'':'<p class="lock">'+(mine==null?'Touchez une réponse':g.pick!=null?'✓ Réponse verrouillée':'Envoi en cours…')+'</p>')+'<div id="scoresLive">'+bottom+'</div></section>'
 if(!isTV&&!reveal&&mine==null){
   document.querySelectorAll('.answer').forEach(b=>b.onclick=()=>{
    if(pending||game.pick!=null||time()>=g.end||offline)return
    pending={type:'vote',rev:g.rev,pick:+b.dataset.answer};send(pending);effect('vote')
    b.classList.add('picked');document.querySelectorAll('.answer').forEach(x=>x.disabled=true)
    document.querySelector('.lock').textContent='Envoi en cours…'
   })
 }
 if(changed){
  lastTick=null
  if(reveal){
    animateScores()
    if(isTV){effect('reveal');if(g.teams.some(x=>x.win)){celebrate();setTimeout(()=>effect('win'),450)}else setTimeout(()=>effect('lose'),300)}
    else if(t.win){effect('win');celebrate();navigator.vibrate?.(80)}else effect('lose')
  }else if(isTV&&q.audio){
    playing=playBuffer(clips.get(q.song),Math.max(0,(time()-g.start)/1000))
    if(!playing)send({type:'hint',rev:g.rev})
    else playing.onended=()=>{if(game.rev===g.rev&&time()<g.end-200)send({type:'hint',rev:g.rev})}
  }else if(isTV||!q.audio)effect('next')
 }
 clock()
}
function clock(){
 if(!$('clock')||!game)return
 const ms=Math.max(0,game.end-time()),sec=Math.ceil(ms/1000),live=game.phase==='play'
 $('clock').textContent=live?sec+' s':'✓'
 $('bar').style.transform='scaleX('+Math.min(1,ms/(live?game.duration:6500))+')'
 $('bar').classList.toggle('urgent',live&&sec<=5)
 if(live&&sec<=5&&sec>0&&sec!==lastTick){effect('tick');lastTick=sec}
 if(live&&!ms)document.querySelectorAll('.answer').forEach(x=>x.disabled=true)
}
setInterval(clock,80)
function podium(){
 const g=game
 const slots=[2,1,3].map(rank=>{
   const t=g.teams.find(x=>x.rank===rank)
   return '<div class="place p'+rank+'"'+style(t)+'><div class="cup">'+(rank===1?'🏆':rank===2?'🥈':'🥉')+'</div><span class="avatar">'+avatars[t.avatar]+'</span><h2>'+safe(t.name)+'</h2><b>'+num(t.score)+' pts</b><div class="step">'+rank+'</div></div>'
 })
 app.innerHTML='<section class="final"><div class="eyebrow">Le grand podium</div><h1 id="year">Qui décroche le jackpot ?</h1><div class="podium">'+slots.join('')+'</div>'+(isTV?'<button id="restart" class="gold" hidden>Rejouer dans ce salon ↻</button>':'<p>Merci d’avoir joué !</p>')+'</section>'
 if(isTV)$('restart').onclick=()=>send({type:'reset'})
 for(const rank of [3,2,1]){
  const at=(3-rank)*1800+350,ms=at-(time()-g.start)
  setTimeout(()=>{
   if(game.rev!==g.rev)return
   document.querySelector('.p'+rank).classList.add('show')
   if(ms>-1000)effect(rank===1?'podium':'join')
   if(rank===1){
    celebrate();$('year').textContent='BONNE ANNÉE 2027 !'
    if(isTV)$('restart').hidden=false
    setTimeout(()=>{if(game.rev===g.rev){celebrate();effect('win')}},950)
   }
  },Math.max(0,ms))
 }
}
if(!/^[A-Z2-9]{6}$/.test(code))welcome()
else{app.innerHTML=logo+'<p>Connexion au salon…</p>';connect()}

function localMix(op,value){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open('jackpot-local-audio',1)
  db.onupgradeneeded=()=>db.result.createObjectStore('mix')
  db.onerror=()=>reject(db.error)
  db.onsuccess=()=>{
   const tx=db.result.transaction('mix',op==='get'?'readonly':'readwrite')
   const store=tx.objectStore('mix')
   const req=op==='put'?store.put(value,'hits80'):store[op]('hits80')
   tx.oncomplete=()=>{db.result.close();resolve(req.result)}
   tx.onabort=()=>{db.result.close();reject(tx.error)}
  }
 })
}
async function loadHits(bytes,save){
 if(loading80)return
 loading80=true;alertNet(offline)
 const label=document.querySelector('.import80')
 label.textContent='Découpage des 15 extraits…'
 try{
  const decoder=new OfflineAudioContext(2,1,44100)
  const mix=await decoder.decodeAudioData(bytes.slice(0))
  if(Math.abs(mix.duration-318.93)>.3)throw Error()
  const buffers=[]
  for(let i=0;i<15;i++){
   const start=Math.round((7.65+20.6*i)*mix.sampleRate)
   const part=decoder.createBuffer(mix.numberOfChannels,15*mix.sampleRate,mix.sampleRate)
   for(let c=0;c<mix.numberOfChannels;c++){
    const dest=part.getChannelData(c)
    dest.set(mix.getChannelData(c).subarray(start,start+dest.length))
    for(let n=0;n<4410;n++){dest[n]*=n/4410;dest[dest.length-1-n]*=n/4410}
   }
   buffers.push(part)
  }
  buffers.forEach((v,i)=>clips.set(i,v));french=true;label.hidden=true
  $('forget80').hidden=false;summary()
  if(save)try{await localMix('put',bytes)}catch{toast('Extraits prêts pour cet onglet seulement.')}
 }catch{toast('Décodage impossible. Vérifiez le fichier MP3.')}
 finally{loading80=false;alertNet(offline);label.textContent='♫ Charger le MP3 Bleu blanc hits 80'}
}
