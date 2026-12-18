import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'

export function app(file=':memory:'){
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS polls(id TEXT PRIMARY KEY, data TEXT)')
 const save=db.prepare('INSERT OR REPLACE INTO polls VALUES (?,?)')
 const get=db.prepare('SELECT data FROM polls WHERE id=?')
 return createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*')
  res.setHeader('Access-Control-Allow-Headers','Content-Type')
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS')
  res.setHeader('Access-Control-Allow-Private-Network','true')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  function send(status,data){
   res.writeHead(status)
   res.end(JSON.stringify(data))
  }
  if(req.method==='OPTIONS')return send(204)
  const [,path,id,action,extra]=req.url.split('/')
  if(path!=='polls'||extra!==undefined)return send(404,{error:'Нет такого адреса'})
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){
   body+=part
   if(body.length>16000)return send(413,{error:'Слишком большой запрос'})
  }
  let input
  try{input=JSON.parse(body||'{}')}catch{}
  const bad=()=>send(400,{error:'Проверьте поля и варианты времени'})
  if(!input||typeof input!=='object')return bad()
  let poll
  if(!id&&req.method==='POST'&&!action){
   const {title,slots}=input
   if(typeof title!=='string'||!title.trim()||title.length>100||
    !Array.isArray(slots)||slots.length<2||slots.length>20||
    new Set(slots).size!==slots.length||slots.some(s=>typeof s!=='string'||
    !/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(s)||!Number.isFinite(Date.parse(s+'Z'))||
    new Date(s+'Z').toISOString().slice(0,16)!==s))return bad()
   poll={id:randomUUID(),title:title.trim(),slots:slots.sort(),votes:[]}
  }else{
   const row=id&&get.get(id)
   if(!row)return send(404,{error:'Встреча не найдена'})
   poll=JSON.parse(row.data)
   if(req.method==='PUT'&&action==='vote'){
    const {name,choices}=input
    if(typeof name!=='string'||!name.trim()||name.length>50||
     !Array.isArray(choices)||new Set(choices).size!==choices.length||
     choices.some(s=>!poll.slots.includes(s)))return bad()
    poll.votes=poll.votes.filter(v=>v.name.toLowerCase()!==name.trim().toLowerCase())
    poll.votes.push({name:name.trim(),choices})
   }else if(req.method!=='GET'||action)return send(405,{error:'Недоступная операция'})
  }
  if(req.method!=='GET')save.run(poll.id,JSON.stringify(poll))
  const counts=poll.slots.map(s=>poll.votes.filter(v=>v.choices.includes(s)).length)
  const max=Math.max(...counts)
  send(id?200:201,{...poll,counts,best:poll.slots.filter((s,i)=>max>0&&counts[i]===max)})
 }).on('close',()=>db.close())
}
if(import.meta.main)app(process.env.DB||'meet.db').listen(8080,'0.0.0.0')
