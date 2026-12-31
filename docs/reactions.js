// The TV speaks for the room. Individual mobile cues stay short to avoid a chorus.
const voiceBank=[]
function preloadVoices(){
 if(!isTV&&!$('voice').checked)return
 for(let i=0;i<8;i++){
   fetch('voix-'+i+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>voiceBank[i]=b).catch(()=>{})
 }
}
function sayResult(win,index){
 if(!$('voice').checked)return
 const b=voiceBank[(win?0:4)+index%4]
 if(b)playBuffer(b)
}
function resultScene(g,me){
 const group=isTV?g.teams:[me],wins=group.filter(t=>t.win),ok=!!wins.length,q=g.item
 const headline=ok?'BRAVO !':'PERDU !'
 const tiles=group.map((t,i)=>{
  const k=t.win
  return '<article class="award '+(k?'hit':'miss')+'" style="--i:'+i+';--accent:'+colors[t.color]+'">'+
   '<div class="medal"><span>'+avatars[t.avatar]+'</span><i>'+(k?'✓':'×')+'</i></div>'+
   '<h3>'+safe(t.name)+'</h3><div class="verdict">'+(k?'<em>BRAVO !</em> +'+t.delta+' pts':'<em>PERDU !</em> <small>'+(t.answered?'On se rattrape !':'Temps écoulé')+'</small>')+'</div>'+
   '<footer>'+t.rank+(t.rank===1?'ᵉʳ':'ᵉ')+' <span>·</span> <b data-score="'+(t.score-t.delta)+'" data-to="'+t.score+'">'+num(t.score)+'</b> pts</footer></article>'
 }).join('')
 const sub=isTV?(ok?(wins.length===3?'Carton plein !':wins.length===2?'Deux équipes ont trouvé !':'Une seule équipe a trouvé !'):'Tout le monde est tombé dans le piège !'):(ok?'Bien joué !':'La prochaine est pour vous !')
 return '<section class="reaction '+(ok?'victory':'defeat')+'"><div class="rays"></div><div class="shock"></div><canvas class="rain"></canvas>'+
 '<div class="cue"><span>'+names[q.cat]+'</span><span>'+(g.i+1)+' / '+g.total+'</span></div><div class="rail"><div id="bar"></div></div><span id="clock" hidden></span>'+
 '<div class="shout"><span class="orn">'+(ok?'✦':'✕')+'</span><h1 aria-label="'+headline+'">'+[...headline].map((c,i)=>'<i style="--n:'+i+'">'+(c===' '?'&thinsp;':c)+'</i>').join('')+'</h1><span class="orn">'+(ok?'✦':'✕')+'</span></div>'+
 '<div class="subline">'+sub+'</div><div class="awards">'+tiles+'</div>'+
 '<div class="explain"><div>Bonne réponse</div><b>'+safe(q.a[q.k])+'</b><p>'+safe(q.cat===6?q.e.slice(q.a[q.k].length+3):q.e)+'</p></div></section>'
}
function react(g,me){
 const success=isTV?g.teams.some(t=>t.win):me.win
 animateScores()
 if(motion)partyRain(success)
 if(time()-g.start>1200)return
 function after(ms,fn){setTimeout(()=>{if(game.rev===g.rev)fn()},ms)}
 effect(success?'win':'lose')
 after(240,()=>sayResult(success,(g.i+g.round-1+(success?1:0))%4))
 if(!isTV){navigator.vibrate?.(success?[60,55,90]:45);return}
 if(success){
  celebrate()
  after(980,celebrate)
  after(1550,()=>{
   if(!applause||!ctx)return
   const cheering=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime
   cheering.buffer=applause
   gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.26,t+.65)
   gain.gain.linearRampToValueAtTime(0,t+2.55)
   cheering.connect(gain);gain.connect(master);cheering.start();cheering.stop(t+2.6)
  })
 }else after(2150,()=>effect('boing'))
 if(success&&g.teams.some(t=>!t.win))after(2640,()=>effect('boing'))
}
function partyRain(win){
 const canvas=document.querySelector('.rain'),p=canvas.getContext('2d')
 const W=canvas.width=innerWidth,H=canvas.height=innerHeight,origin=performance.now()
 const palette=win?['#ffde57','#fdf7d4','#ff64bb','#61ebff','#74ffbf','#ba8fff']:['#ffa270','#ff609c','#efa5ff','#ff475d']
 const bits=Array.from({length:isTV?185:76},(_,i)=>{
  const sign=i%2?1:-1,r=Math.random
  return {x:sign===1?0:W,y:H*(.5+r()*.45),vx:sign*W*(.08+r()*.33),vy:-H*(.4+r()*.95),s:(isTV?W/155:7)*(.45+r()),t:i%3===0?1.12+r()*.45:r()*.32,c:palette[i%palette.length],spin:(r()-.5)*16}
 })
 function frame(now){
  if(!canvas.isConnected)return
  const sec=(now-origin)/1000;p.clearRect(0,0,W,H)
  if(sec>5)return
  for(const b of bits){
   const t=sec-b.t
   if(t<0)continue
   const y=b.y+t*(b.vy+H*.47*t)
   if(y>H||y<0)continue
   const x=b.x+b.vx*t+Math.sin(t*7+b.vy)*9
   p.save();p.translate(x,y);p.rotate(t*b.spin);p.fillStyle=b.c
   p.globalAlpha=(x>W*.16&&x<W*.84?.46:.95)*Math.max(0,1-t*.27)
   const z=b.s
   if(win){p.scale(Math.cos(t*10),1);p.fillRect(-z*.5,-z,z,z*2)}
   else {p.fillRect(-z,-z*.24,z*2,z*.48);p.fillRect(-z*.24,-z,z*.48,z*2)}
   p.restore()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
