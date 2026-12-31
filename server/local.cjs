const http=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {WebSocketServer}=require('ws')
const {Room}=require('./room.mjs')
const root=path.join(__dirname,'..','docs'),port=Number(process.env.PORT)||2027
const lan=Object.values(os.networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address
const origin='http://'+(lan||'localhost')+':'+port
const server=http.createServer((req,res)=>{
  let file=req.url.split('?')[0].slice(1)||'index.html'
  if(!/^[a-zA-Z0-9._-]+$/.test(file)||file.startsWith('.'))return res.writeHead(404).end()
  fs.readFile(path.join(root,file),(e,data)=>{
    if(e)return res.writeHead(404).end()
    res.setHeader('content-type',({html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',woff2:'font/woff2',wav:'audio/wav',svg:'image/svg+xml'})[file.split('.').pop()]||'text/plain')
    res.end(data)
  })
})
const rooms=new Map()
const sockets=new WebSocketServer({server,maxPayload:64000})
sockets.on('connection',(ws,req)=>{
  if(req.headers.origin!=='http://'+req.headers.host||!/^\/[A-Z2-9]{6}$/.test(req.url))return ws.close()
  const key=req.url
  if(!rooms.has(key)){
    const peers=new Map()
    let timer
    const room=new Room(null,()=>[...peers.entries()],g=>{
      clearTimeout(timer)
      timer=setTimeout(()=>{
        if(Date.now()>=g.expires){
          rooms.delete(key);for(const socket of peers.keys())socket.close(4001)
        }else room.advance()
      },Math.max(1,(g.end||g.expires)-Date.now()))
    })
    rooms.set(key,{room,peers})
  }
  const {room,peers}=rooms.get(key)
  peers.set(ws,null)
  ws.on('message',data=>room.message(ws,data.toString(),peers.get(ws),u=>peers.set(ws,u)))
  ws.on('close',()=>{peers.delete(ws);room.broadcast();if(!peers.size&&!room.g.owner)rooms.delete(key)})
  ws.on('error',()=>ws.terminate())
  ws.on('pong',()=>ws.alive=true)
})
setInterval(()=>{for(const ws of sockets.clients){if(ws.alive===false)ws.terminate();else{ws.alive=false;ws.ping()}}},12000).unref()
server.listen(port,'0.0.0.0',()=>{
  console.log('Présentateur  '+origin+'/?tv\nTéléphones    '+origin+'\nGardez cette fenêtre ouverte pendant la soirée.')
  if(process.argv.includes('--open'))require('child_process').execFile('open',[origin+'/?tv'])
})
