import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const s=fs.readFileSync('index.html','utf8')
for(const p of ['']){
 const html=fs.readFileSync(p+'index.html','utf8')
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1])
}
const sub=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
const ctx={dispText:(_,en)=>en,esc:String,console,Uint8Array,ArrayBuffer,TextDecoder,TextEncoder,setTimeout,clearTimeout}
vm.createContext(ctx)
vm.runInContext(sub('let dlUploadBusy','async function marAction'),ctx)
assert.equal(ctx.dlDropControl({pending:true},1,false),'')
assert.equal(ctx.dlDropControl({canImport:true},0,true),'')
assert.match(ctx.dlDropControl({canImport:true,canAdd:true},0,false),/data-upload="both"/)
assert.match(ctx.dlDropControl({source:{},pdf:{state:'missing'}},1,false),/data-upload="sheet"/)
const lib=[...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('PDFLib='))
vm.runInContext(lib[1],ctx)
let fn=sub('async function inspectPdfSignatures','\n}')
vm.runInContext(fn+'\n}',ctx)
;(async()=>{
 await assert.rejects(()=>ctx.dlRoute({name:'invalid.xlsx',size:10},'both'))
 if(process.argv.length>=4)for(const [path,route] of [[process.argv[2],'add'],[process.argv[3],'import']]){
  const file=new File([fs.readFileSync(path)],'report.pdf')
  assert.equal(await ctx.dlRoute(file,'both'),route)
 }
 console.log('Delivery OK')
})()
async function checkDrop(){
 const note={},row={querySelector:()=>button,classList:{add(){}}}
 const button={dataset:{upload:'both'},isConnected:true,closest:()=>({dataset:{poKey:'key'}}),parentElement:{querySelector:()=>note},classList:{add(){}},setAttribute(){},removeAttribute(){}}
 const files={cards:new Map([['key',{plan:{sent:false},g:{po:1,ref:'LAB'}}]]),querySelectorAll:()=>[]}
 const runtime={...ctx,deliveryKind:'TM',activeAppPage:'delivery',savedDirectoryHandle:{},pdfTrackingBusy:false,financialTrackingBusy:false,$:id=>id==='#poFiles'?files:{value:'2026-09'},marName:()=>'Monthly Activity Report - test.pdf',confirm:()=>true}
 vm.createContext(runtime)
 vm.runInContext(sub('let dlUploadBusy','async function marAction'),runtime)
 const evt={type:'dragover',target:{closest:()=>row},dataTransfer:{types:['Files'],files:[{},{}]},preventDefault(){this.prevented=true}}
 runtime.dlDrag(evt);assert.equal(evt.dataTransfer.dropEffect,'copy');assert.ok(evt.prevented)
 evt.type='drop';runtime.dlDrag(evt);assert.match(note.textContent,/one PDF/)
 runtime.checkReportPO=async()=>{};runtime.dlRoute=async()=> 'add'
 await runtime.dlUpload(button,[{name:'resource-01-VALIDATED-signed.pdf'}]);assert.match(note.textContent,/timesheet/)
 let received
 runtime.marAction=async(b,f,mode)=>{received=[f.name,mode]}
 evt.dataTransfer.files=[{name:'report.pdf'}];runtime.dlDrag(evt)
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(received,['report.pdf','add'])
 console.log('Drop OK')
}
checkDrop()
async function checkReceipt(){
 const db={}
 const runtime={dispText:(_,en)=>en,deliveryCode:String,monthlyReceipt:async()=>null,deliveryPdf:async()=>({state:'missing'}),deliveryCandidates:()=>[],marName:()=>'report.pdf',marProof:()=>false,marId:async()=>'abc',receiptJson:async(_,area,key)=>key.endsWith('-retry')?db[area+'-retry']:db[area],pendingMar:async()=>true,signedFilename:String,esc:String,dispContacts:()=>({hos:'demo'})}
 vm.createContext(runtime)
 vm.runInContext(sub('async function deliveryRows(g,ctx)',' const names=g.rows.map')+' return rows[0]}',runtime)
 vm.runInContext(sub('function observerGuide(r)','async function monthlyReceipt'),runtime)
 const read=()=>runtime.deliveryRows({po:'9900000001',ref:'LAB/CS001'},{dev:{},month:'2026-08',root:{name:'2026'}})
 assert.equal((await read()).marHoS,'demo')
 db['java-send']={payload:'demo'}
 const sent=await read()
 assert.equal(sent.submitted,true)
 assert.match(runtime.marControls(sent),/Waiting for the DISP ID/)
 db['java-errors']={id:'abc',message:'Test failed'}
 const failed=await read()
 assert.equal(failed.marHoS,'')
 assert.match(runtime.marControls(failed),/Test failed/)
 assert.doesNotMatch(runtime.marControls(failed),/data-mar="direct"|#report=/)
 db["java-errors"].message="Verifica il ruolo Observer nel profilo DEV"
 const blocked=await read()
 assert.equal(blocked.observerBlocked,true)
 assert.match(runtime.observerGuide({...blocked,jobId:"a".repeat(64)}),/Open report in DEV/)
 assert.equal(runtime.marControls(blocked),"")
 assert.match(runtime.observerGuide({...blocked,jobId:"a".repeat(64),recoveryHoS:"test"}),/data-mar="retry"/)
 db["java-send-retry"]={};assert.equal((await read()).submitted,true);delete db["java-send-retry"]
 db['report-claims']={}
 assert.match(runtime.marControls(await read()),/Creation started/)
 console.log('Report states OK')
}
checkReceipt()
ctx.deliveryCode=x=>x.replace('/','~2F')
const check=name=>ctx.checkReportName(name,'proposed.pdf','2026-08',{po:'9900000001',ref:'LAB/CS001'})
check('report.pdf')
check('Monthly Activity Report - 2026-08 - CS-LAB~2FCS001_PO-9900000001 (1).pdf')
assert.throws(()=>check('Monthly Activity Report - 2026-09.pdf'),/proposed.pdf/)
assert.throws(()=>check('Monthly Activity Report - 2026-08 - CS-LAB~2FCS001_PO-9900000002.pdf'),/proposed.pdf/)
if(process.argv.length===5)(async()=>{
 const file=p=>new File([fs.readFileSync(p)],'report.pdf')
 await ctx.checkReportPO(file(process.argv[2]),'9900000001')
 await assert.rejects(()=>ctx.checkReportPO(file(process.argv[4]),'9900000001'),/9900000003/)
 ctx.prompt=()=>null
 await assert.rejects(()=>ctx.checkReportPO(new File(['bad'],'test.pdf'),'1234'),/not confirmed/)
 console.log('Report PO OK')
})()
async function testMarButton(){
 const root={},calls=[],key=JSON.stringify(['9900000001','LAB/CS001'])
 const ui={value:'2026-08'}
 const error={id:'abc',at:'demo',message:'Verifica il ruolo Observer nel profilo DEV'}
 const env={savedDirectoryHandle:root,activeAppPage:'delivery',deliveryKind:'TM',dispText:(_,en)=>en,$:()=>ui,deliveryRead:async()=>({}),dispContacts:()=>({hos:'test',observer:'someone'}),marId:async()=>'abc',pendingMar:async()=>({file:{},request:{id:'abc'}}),receiptJson:async(_,area)=>area==='java-errors'?error:null,checkReportPO:async()=>{},confirm:()=>true,dispAuthorization:async()=>async(...args)=>calls.push(args),refreshPoDelivery:async()=>{}}
 vm.createContext(env)
 vm.runInContext(sub('async function marAction','function observerGuide'),env)
 const btn={dataset:{mar:'retry'},closest:()=>({dataset:{poKey:key},querySelector:()=>null})}
 await env.marAction(btn)
 assert.equal(calls.length,1);assert.equal(calls[0][2].observer,'');assert.equal(calls[0][3],'demo')
 error.message='Unknown';await env.marAction(btn);assert.equal(calls.length,1)
 console.log('Retry button OK')
}
testMarButton()
