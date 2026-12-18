import {test} from 'node:test'
import assert from 'node:assert/strict'
import {app} from './server.mjs'
test('Создание, чтение, ничья, замена голоса и ошибки',async t=>{
 const server=app().listen(0)
 t.after(()=>server.close())
 async function call(method,path,input,status=200){
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/polls'+path,{method,body:JSON.stringify(input)})
  assert.equal(r.status,status)
  return r.json()
 }
 const slots=['2027-01-01T10:00','2027-01-01T11:00']
 const title='Кино'
 await call('POST','',{title,slots:slots.slice(1)},400)
 await call('POST','',{title,slots:[slots[0],slots[0]]},400)
 await call('GET','/missing',undefined,404)
 const p=await call('POST','',{title,slots},201)
 assert.deepEqual(p.best,[])
 const path='/'+p.id
 const vote=(name,choices,status)=>call('PUT',path+'/vote',{name,choices},status)
 await vote('Я',['bad'],400)
 assert.deepEqual((await vote('Аня',slots)).best,slots)
 await vote('Борис',[slots[0]])
 await vote('АНЯ',[])
 const r=await call('GET',path)
 assert.deepEqual(r.counts,[1,0])
 assert.deepEqual(r.best,[slots[0]])
 assert.equal(r.votes.length,2)
})
