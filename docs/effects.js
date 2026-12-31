const $=id=>document.getElementById(id)
const sky=$('sky'),pen=sky.getContext('2d'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let flakes=[],w,h,stars=[],lastFire=0,lastPaint=0
function size(){
  w=sky.width=innerWidth;h=sky.height=innerHeight
  stars=Array.from({length:Math.floor(w*h/6900)+40},()=>[Math.random()*w,Math.random()*h,Math.random()*2,Math.random()*6])
}
size();addEventListener('resize',size)
function burst(x,y,c,confetti=false){
  if(!motion)return
  const n=confetti?100:75
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,v=(.7+Math.random()*2.9)*Math.max(.7,w/1400)
    flakes.push({x,y,vx:confetti?(Math.random()-.5)*18:Math.cos(a)*v,vy:confetti?-Math.random()*11:Math.sin(a)*v,l:1,c:confetti?['#ffda78','#48e7ff','#fa5ac1','#b996ff'][i%4]:c,confetti})
  }
}
function celebrate(){burst(.22*w,.45*h,null,true);burst(.78*w,.45*h,null,true)}
function paint(t){
 if(motion)requestAnimationFrame(paint)
 if(t-lastPaint<30&&t)return
 lastPaint=t;pen.clearRect(0,0,w,h)
 pen.fillStyle='#ffdf90'
 for(const [x,y,r,p] of stars){
  pen.globalAlpha=.5+.4*Math.sin(t/990+p)
  pen.beginPath();pen.arc(x,y,r,0,7);pen.fill()
  if(r>1.82){pen.fillRect(x-5,y-.5,10,1);pen.fillRect(x-.5,y-5,1,10)}
 }
 if(t-lastFire>1750||!lastFire){
   const left=Math.random()<.5
   burst((left?.1:.9)*w,(.14+.24*Math.random())*h,['#ffc96b','#f865da','#64c6ff'][Math.floor(Math.random()*3)])
   lastFire=t||1
 }
 flakes=flakes.filter(p=>{
   pen.globalAlpha=Math.max(0,p.l);pen.fillStyle=pen.strokeStyle=p.c
   if(p.confetti){
     pen.save();pen.translate(p.x,p.y);pen.rotate(t/130+p.vx);pen.fillRect(-3,-6,6,12);pen.restore()
   }else{
     pen.beginPath();pen.moveTo(p.x,p.y);pen.lineTo(p.x-5*p.vx,p.y-5*p.vy);pen.stroke()
   }
   p.x+=p.vx;p.y+=p.vy;p.vy+=p.confetti?.31:.042;p.l-=p.confetti?.011:.014
   return p.l>0
 })
}
paint(0)
let ctx,master,playing,applause
const clips=new Map()
function unlock(){
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=$('vol').value/100;master.connect(ctx.destination)
   preloadVoices()
   fetch('bravos.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>applause=b).catch(()=>{})
  }
  ctx.resume().catch(()=>{})
  const z=ctx.createBufferSource();z.buffer=ctx.createBuffer(1,1,ctx.sampleRate);z.connect(master);z.start()
 }catch{}
}
function playBuffer(buffer,offset=0){
 if(ctx?.state!=='running'||!buffer||offset>=buffer.duration)return
 const p=ctx.createBufferSource();p.buffer=buffer;p.connect(master);p.start(0,offset);return p
}
function stopClip(){try{playing?.stop()}catch{}playing=null}
// Non-musical UI cues. Each envelope and pitch sweep is triggered by a game event.
function effect(type){
 if(!ctx||ctx.state!=='running')return
 function sweep(a,b,ms,delay=0,wave='sine',v=.23){
  const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay,d=ms/1000
  o.type=wave;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
  gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(v,t+.009);gain.gain.exponentialRampToValueAtTime(.001,t+d)
  o.connect(gain);gain.connect(master);o.start(t);o.stop(t+d)
 }
 switch(type){
  case 'tick':sweep(1150,600,92);break
  case 'join':sweep(390,1050,210);sweep(960,1150,180,.09);break
  case 'vote':sweep(700,300,120);break
  case 'next':sweep(120,670,320,0,'triangle');break
  case 'reveal':sweep(460,95,490,0,'triangle');sweep(1600,1300,360,.07);break
  case 'boing':sweep(149,490,165,0,'triangle',.24);sweep(490,78,470,.15,'triangle',.29);break
  case 'lose':sweep(395,185,230,0,'triangle');sweep(240,70,550,.17,'triangle',.38);break
  case 'podium':playBuffer(applause);sweep(90,185,760);break
  case 'win':for(let i=0;i<6;i++)sweep(900+i*192,1800+i*130,390,i*.057,'sine',.13);break
 }
}
$('vol').oninput=()=>{unlock();if(master)master.gain.value=$('vol').value/100}
$('test').onclick=()=>{unlock();setTimeout(()=>{effect('win');sayResult(true,0)},280)}
$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>'
$('sound').onclick=()=>{unlock();$('mixer').hidden=!$('mixer').hidden}
document.addEventListener('click',e=>{if(!e.target.closest('#mixer,#sound'))$('mixer').hidden=true})
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
if(!document.documentElement.requestFullscreen)$('full').hidden=true
