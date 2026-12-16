const assert=require('node:assert/strict')
const {readFileSync}=require('fs')
const {JSDOM,VirtualConsole}=require('jsdom')
const fs=require('node:fs')
const html=readFileSync('docs/index.html','utf8')
const standalone=readFileSync('build/index.html','utf8')
assert.ok(!/chatgpt\.site|\/signin-with-chatgpt|\/api\/trips/.test(html))
assert.ok(!standalone.includes('rel="manifest"'))
for(const icon of JSON.parse(readFileSync('docs/manifest.webmanifest')).icons)assert.ok(fs.existsSync('docs/'+icon.src))
const tick=()=>new Promise(resolve=>setTimeout(resolve,10))
async function run(kind){
 let backup
 const errors=[]
 const virtualConsole=new VirtualConsole()
 virtualConsole.on('jsdomError',e=>errors.push(e))
 virtualConsole.on('error',e=>errors.push(e))
 const {window:w}=new JSDOM(kind==='web'?html:standalone,{
  url:'https://example.org/shanhe-travel/',runScripts:'dangerously',virtualConsole,
  beforeParse(w){
   w.matchMedia=()=>({matches:false})
   w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})
   Object.defineProperties(w.HTMLCanvasElement.prototype,{clientWidth:{get(){return 375}},clientHeight:{get(){return 404}}})
   if(kind==='android')w.TravelFiles={save:t=>backup=t}
  }
 })
 try{
 const node=s=>w.document.querySelector(s)
 const click=async s=>{node(s).click();await tick()}
 const fill=async(s,t)=>{node(s).value=t;node(s).dispatchEvent(new w.Event('input',{bubbles:true}));await tick()}
 await tick()
 assert.equal(node('.num').textContent,'0')
 if(kind==='web'){await click('.getApp');assert.ok(node('.how').textContent.includes('Safari'));await click('.close')}
 await fill('.search input','杭州');await click('.suggest .option')
 await fill('[data-field="place"]','西湖')
 await click('.actions .primary')
 assert.equal(node('.tripTitle').textContent,'西湖')
 assert.equal(JSON.parse(w.localStorage.getItem('shanhe.local.v1'))[0].p,'浙江')
 if(kind==='android'){
   await click('.manage');await click('.option')
   assert.equal(JSON.parse(backup).items[0].place,'西湖')
   assert.equal(w.travelBack(),true);await tick()
 }
 await click('.trip')
 await click('.delete');await click('.danger')
 assert.equal(node('.num').textContent,'0')
 assert.deepEqual(errors,[])
 console.log(kind+' passed')
 }finally{w.close()}
}
;(async()=>{for(const kind of ['web','android','desktop'])await run(kind)})().catch(e=>{console.error(e);process.exitCode=1})
