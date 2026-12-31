import {act,view,tick,fresh} from './game.mjs'
export class Room {
  constructor(game,connections,save){
    this.g=game||fresh();this.clients=connections;this.save=save
  }
  online=token=>this.clients().some(([,u])=>u?.token===token)
  send(ws,data){try{ws.send(JSON.stringify({...data,now:Date.now()}))}catch{}}
  broadcast(){
    for(const [ws,u] of this.clients())if(u)this.send(ws,view(this.g,u,this.online))
  }
  update(){
    this.save(this.g);this.broadcast()
  }
  advance(){
    if(tick(this.g,Date.now()))this.update()
  }
  message(ws,raw,user,login){
    this.advance()
    try{
      if(typeof raw!=='string'||raw.length>48000)throw Error('Message trop long')
      const m=JSON.parse(raw)
      if(m.type==='ping'&&user){this.send(ws,{pong:m.sent});return}
      if(!user&&m.type!=='hello')throw Error('Identifiez-vous')
      const u=user||{token:m.token,role:m.role}
      act(this.g,u,m,this.online)
      if(!user)login(u)
      this.update()
    }catch(error){this.send(ws,{error:error.message,fatal:!user});if(!user)ws.close(4003,'refus')}
  }
}
