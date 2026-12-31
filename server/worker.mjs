import {DurableObject} from 'cloudflare:workers'
import {Room} from './room.mjs'
export default {
  fetch(req,env){
    const code=new URL(req.url).pathname.slice(1)
    if(!/^[A-Z2-9]{6}$/.test(code)||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')
      return new Response('Jackpot 2027 · Serveur de jeu')
    if(![new URL(req.url).origin,env.ORIGIN].includes(req.headers.get('Origin')))return new Response('Origine refusée',{status:403})
    return env.SALONS.get(env.SALONS.idFromName(code)).fetch(req)
  }
}
export class Salon extends DurableObject {
  constructor(ctx,env){
    super(ctx,env)
    ctx.blockConcurrencyWhile(async()=>{
      this.room=new Room(await ctx.storage.get('game'),
        ()=>ctx.getWebSockets().filter(s=>s.readyState===1).map(s=>[s,s.deserializeAttachment()]),
        g=>{ctx.storage.put('game',g);ctx.storage.setAlarm(g.end||g.expires)})
    })
  }
  fetch(){
    if(this.ctx.getWebSockets().length>=16)return new Response('Salon plein',{status:429})
    const [client,server]=new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    return new Response(null,{status:101,webSocket:client})
  }
  webSocketMessage(ws,data){this.room.message(ws,data,ws.deserializeAttachment(),u=>ws.serializeAttachment(u))}
  webSocketClose(ws){ws.close(1000,"Fermeture");this.room.broadcast()}
  webSocketError(){this.room.broadcast()}
  async alarm(){
    const g=this.room.g
    if(Date.now()>=g.expires){
      for(const s of this.ctx.getWebSockets())s.close(4001,'Salon expiré')
      await this.ctx.storage.deleteAll()
      this.ctx.abort()
    }else if(!g.end||Date.now()<g.end)await this.ctx.storage.setAlarm(g.end||g.expires)
    else this.room.advance()
  }
}
