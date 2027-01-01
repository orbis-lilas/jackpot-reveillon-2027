const {chromium,webkit,devices}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const jsQR=require('jsqr'),{PNG}=require('pngjs')
const base=process.argv[2]||'http://localhost:2027/'
const out=process.env.QA_DIR||'/tmp/'
const logs=[]
;(async()=>{
 const chrome=await chromium.launch({channel:'chrome'})
 const safari=await webkit.launch()
 try{
 console.log('Chrome',chrome.version(),'WebKit',safari.version(),base)
 const pages=await Promise.all([
 chrome.newPage({viewport:{width:1920,height:1080}}),
 safari.newPage({...devices['iPhone 13']}),
 chrome.newPage({...devices['Pixel 7']}),
 safari.newPage({...devices['iPhone SE']})])
 const [tv,...phones]=pages
 for(const [i,p] of pages.entries()){
  p.setDefaultTimeout(15500)
  p.on('pageerror',e=>{logs.push(e.message);console.error(i,e.message)})
  p.on('console',m=>{if(m.type()==='error')console.log(i,m.text().slice(0,200))})
  await p.addInitScript(()=>{
   window.started=0
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer.duration>1)window.started++;return start.apply(this,args)}
  })
 }
 await tv.goto(base+'?tv')
 const data=await tv.locator('#qr').evaluate(c=>c.toDataURL())
 const png=PNG.sync.read(Buffer.from(data.split(',')[1],'base64'))
 const link=jsQR(new Uint8ClampedArray(png.data),png.width,png.height).data
 assert.equal(link,tv.url().replace('?tv&','?'))
 console.log('QR OK',link)
 await Promise.all(phones.map(p=>p.goto(link)))
 for(const [i,p] of phones.entries()){
  await p.fill('#name',['Les Étoiles','La Famille','Le Club'][i])
  await p.locator('#faces button').nth(i).click()
  await p.locator('#colors button').nth(i).click()
  await p.click('#join .gold');await p.waitForSelector('#edit')
 }
 await tv.waitForSelector('#launch:enabled')
 for(const width of [1920,2560]){
  await tv.setViewportSize({width,height:width*9/16})
  await tv.waitForTimeout(650)
  await tv.screenshot({path:out+width+'.png'})
  assert(await tv.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1))
 }
 console.log('3 équipes, TV OK')
 await tv.click('#options')
 await tv.fill('#seconds','20')
 await tv.fill('#count','2')
 await tv.uncheck('#mix')
 await tv.click('#closeDialog')
 await tv.click('#launch')
 await Promise.all(pages.map(p=>p.waitForSelector('.answer')))
 const timers=await Promise.all(pages.map(p=>p.evaluate(()=>game.end-time())))
 console.log('restant',timers);assert(Math.max(...timers)-Math.min(...timers)<900)
 await Promise.all(pages.map((p,i)=>p.screenshot({path:out+'q'+i+'.png'})))
 assert.equal(await phones[0].evaluate(()=>game.item.k),undefined)
 await phones[0].getByText('La Tamise',{exact:false}).first().click()
 await phones[0].waitForSelector('.picked')
 await phones[0].evaluate(()=>{send({type:'vote',rev:game.rev,pick:1});send({type:'reset'});socket.close()})
 await phones[0].waitForFunction(()=>offline)
 await phones[0].waitForFunction(()=>!offline&&game.pick!=null)
 console.log('reprise OK')
 await phones[1].getByText('Le Rhin',{exact:false}).first().click()
 await phones[2].getByText('La Tamise',{exact:false}).first().click()
 await tv.waitForSelector('.explain',{timeout:30000})
 assert.equal(await tv.evaluate(()=>game.end-game.start),10000)
 assert(await tv.locator('.cue #clock').isVisible())
 const response=await tv.evaluate(()=>({teams:game.teams,elapsed:game.start}))
 console.log('points',response.teams.map(t=>t.score))
 assert(response.teams[0].score>=500&&response.teams[1].score===0&&response.teams[2].score>=500)
 await tv.waitForTimeout(1400);await tv.screenshot({path:out+'reveal.png'})
 await tv.waitForFunction(()=>game.i===1&&game.phase==='play')
 await tv.waitForSelector('.explain',{timeout:30000})
 assert.deepEqual(await tv.evaluate(()=>game.teams.map(t=>t.delta)),[0,0,0])
 await tv.waitForSelector('#restart:visible')
 await tv.waitForTimeout(800)
 await tv.screenshot({path:out+'podium.png'})
 assert(await tv.evaluate(()=>started>0))
 console.log('podium et applaudissements OK',await Promise.all(pages.map(p=>p.evaluate(()=>ctx?.state))))
 await tv.click('#restart')
 await tv.waitForSelector('#launch:enabled')
 await tv.click('#options')
 await tv.fill('#count','1')
 for(let i=0;i<6;i++)await tv.locator('#order input:checked').first().click()
 await tv.locator('summary').first().click()
 await tv.locator('#files input').first().setInputFiles(__dirname+'/../docs/bravos.wav')
 await tv.waitForSelector('#files button:text("Retirer")')
 await tv.click('#closeDialog')
 const before=await tv.evaluate(()=>started)
 await tv.click('#launch')
 await tv.waitForSelector('.question')
 assert(await tv.evaluate(()=>game.item.audio&&started>0))
 assert(await tv.evaluate(()=>started)>before)
 await Promise.all(phones.map(p=>p.locator('.answer').first().click()))
 await tv.waitForSelector('.explain',{timeout:30000})
 console.log('audio importé OK',await tv.locator('.explain').textContent())
 await tv.waitForSelector('#restart:visible')
 await tv.click('#restart');await tv.waitForSelector('#launch:enabled')
 await tv.reload();await tv.waitForSelector('#launch:enabled');await tv.click('#launch');await tv.waitForSelector('.question')
 assert(await tv.evaluate(()=>!game.item.audio&&game.item.q.includes('Nuit de folie')))
 console.log('indice et relance OK');assert.deepEqual(logs,[])
 }finally{await Promise.all([chrome.close(),safari.close()])}
})().catch(err=>{console.error(err);process.exit(1)})
