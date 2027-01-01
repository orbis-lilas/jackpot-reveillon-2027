import test from 'node:test'
import assert from 'node:assert/strict'
import {bank} from '../server/bank.mjs'
import {fresh,act,view,tick,points} from '../server/game.mjs'
const owner={token:'0'.repeat(32),role:'host'}
const users=[1,2,3,4].map(n=>({token:String(n).repeat(32),role:'team'}))
const all=()=>true
const s={seconds:20,order:[0,1,2,3,4,5,6],count:105,mix:true,extra:[]}
function create(){
 const g=fresh()
 act(g,owner,{type:'hello',create:true},all)
 users.slice(0,3).forEach((u,i)=>act(g,u,{type:'join',name:'Équipe '+i,color:i,avatar:i},all))
 return g
}
test('105 questions et 15 pistes distinctes',()=>{
 assert.equal(new Set(bank.map(q=>q.q)).size,105)
 for(const i of s.order)assert.equal(bank.filter(q=>q.cat===i).length,15)
 assert.equal(new Set(bank.filter(q=>q.cat===6).map(q=>q.song)).size,15)
 for(const q of bank){
  assert.equal(q.a.length,q.cat===4?2:4)
  assert.equal(new Set(q.a).size,q.a.length)
  assert(q.q&&q.a[q.k]&&q.e)
 }
})
test('salon privé, votes et scores',()=>{
 const g=create()
 assert.throws(()=>act(g,users[3],{type:'join',name:'4',color:4,avatar:3},all))
 assert.throws(()=>act(g,{...users[0],role:'host'},{type:'start',s},all))
 assert.throws(()=>act(g,owner,{type:'start',s},()=>false))
 act(g,owner,{type:'start',s},all,100)
 const v=view(g,users[0],all)
 assert(!('k' in v.item)&&!('e' in v.item));assert(!JSON.stringify(v).includes('token'))
 const answer={type:'vote',rev:g.rev,pick:g.deck[0].k,score:999999}
 act(g,users[0],answer,all,1100)
 assert.throws(()=>act(g,users[0],answer,all,1101))
 assert.throws(()=>act(g,users[1],answer,all,20100))
 assert.throws(()=>act(g,users[1],{type:'reset'},all))
 assert.equal(tick(g,20099),false);tick(g,20100)
 assert.deepEqual(g.teams.map(t=>t.score),[975,0,0])
 assert.equal(points(0,20000),1000);assert.equal(points(10000,20000),750);assert.equal(points(19999,20000),500)
 tick(g,g.end);assert.throws(()=>act(g,users[0],answer,all,g.start))
})
test('partie intégrale, fin anticipée, classement, replay',()=>{
 const g=create();act(g,owner,{type:'start',s},all,100)
 for(let i=0;i<105;i++){
  const q=g.deck[i]
  assert.equal(g.phase,'play');if(i)assert.notEqual(q.cat,g.deck[i-1].cat)
  const time=g.start
  for(let n=0;n<3;n++)act(g,users[n],{type:'vote',rev:g.rev,pick:n===2?(q.k+1)%q.a.length:q.k},all,time+1000*(n+1))
  assert.equal(g.phase,'reveal');assert.equal(g.start,time+3000)
  assert.equal(view(g,users[1],all).item.k,q.k)
  assert.equal(g.end-g.start,10000);assert.equal(tick(g,g.end-1),false)
  tick(g,g.end)
 }
 assert.equal(g.phase,'podium')
 assert.deepEqual(g.teams.map(t=>t.score),[102375,99750,0])
 act(g,owner,{type:'reset'},all);assert.equal(g.phase,'lobby')
 assert.deepEqual(g.teams.map(t=>t.score),[0,0,0])
 act(g,owner,{type:'start',s:{...s,order:[],count:1,extra:[{q:'Qui ?',a:['a','b','c','d'],k:2,e:'C'}]}},all)
 assert.equal(g.deck[0].a[g.deck[0].k],'c')
})
test('Édition 2 : titres, interprètes et extraits restent associés après mélange',()=>{
 for(const edition of [1,2]){
  const g=create()
  act(g,owner,{type:'start',s:{...s,edition,hits:true,audio:Array.from({length:15},(_,i)=>i)}},all,100)
  assert.equal(g.deck.length,105)
  for(const item of g.deck){
   const ref=bank.find(x=>x.q===item.q)
   assert.equal(item.a[item.k],ref.a[ref.k])
   assert.equal(item.audio,edition===2&&ref.cat===6)
   if(ref.cat===6){
    assert.equal(item.song,ref.song)
    assert.equal(item.e,item.a[item.k]+' — '+item.q.split('« ')[1].split(' »')[0])
   }
  }
 }
})
test('parties courtes, catégorie unique, mode ordonné et questions personnelles',()=>{
 for(const count of [2,6,7,17,50,104,105]){
  const g=create()
  act(g,owner,{type:'start',s:{...s,count}},all)
  assert.equal(g.deck.length,count)
  assert.equal(new Set(g.deck.map(x=>x.q)).size,count)
  assert(g.deck.slice(1).every((q,i)=>q.cat!==g.deck[i].cat))
 }
 for(const mix of [true,false]){
  const g=create()
  const extra=Array.from({length:5},(_,i)=>({q:'Test '+i,a:['A','B','C','D'],k:0,e:'A'}))
  act(g,owner,{type:'start',s:{...s,mix,order:[2],count:10,extra}},all)
  const cats=g.deck.map(x=>x.cat)
  if(mix)assert(cats.slice(1).every((v,i)=>v!==cats[i]))
  else assert.deepEqual(cats,[2,2,2,2,2,7,7,7,7,7])
 }
})
