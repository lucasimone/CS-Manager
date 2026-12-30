import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(first,next){
 const a=html.indexOf(first),b=html.indexOf(next,a+1);
 assert.ok(a>=0&&b>a,first);
 return html.slice(a,b);
}
const app=new vm.Script([
 part('function calendarDate(','// Minimal XLSX reader:'),
 part('function readControlConfiguration(','function timesheetTaskColumn('),
 part('function archiveTimesheetChecks(','function renderControlHistory('),
 part('function savedDev(','function manualSuffix(')
].join('\n'));
const digest=value=>createHash('sha256').update(value).digest('hex');
const path='10/demo.xlsx',month='2026-10';
const attendance={ok:true,detail:'Totale mensile · attese 8.5 h, dichiarate 8.5 h'};

function setup(){
 let archive;
 const directory={name:'2026',async getFileHandle(name,{create=false}={}){
  assert.equal(name,'CS-Manager-controls.json');
  if(archive===undefined&&!create)throw Object.assign(Error('Missing'),{name:'NotFoundError'});
  return {name,getFile:()=>new Blob([archive||'']),createWritable(){
   let staged;
   return {write:value=>{staged=value},close:()=>{archive=staged}};
  }};
 }};
 const source={name:'demo.xlsx',content:'original',getFile(){return this.content}};
 const c=vm.createContext({Blob,dispText:it=>it,controlMasterHash:digest('master'),controlActivePaths:new Set([path]),$:()=>({value:'Test'})});
 app.runInContext(c);
 const store=c.controlStore=c.createTimesheetSidecarStore({digestText:digest,digestFile:digest});
 async function analyse(attendanceCheck){
  const facts={poValid:true,csValid:true,personMatchCount:1,hoursLayoutValid:true,
   days:[{date:'2026-10-01',os:8.5,ns:0}],missingTaskCells:[],reportedNS:0,reportedOS:8.5,reportedTotal:8.5,
   expectedMonth:month,actualMonth:month,formulaScanComplete:true,formulaErrors:[],hourIssues:[],attendanceCheck,
   calendar:{dates:Object.fromEntries(Array.from({length:31},(_,i)=>[month+'-'+String(i+1).padStart(2,'0'),i===0?8.5:0])),errors:[]}};
  const x={controlDirectory:directory,controlPath:path,sourceHandle:source,controlSourceHash:digest(source.content),
   expected:month,period:month,po:'101',reference:'CS1',status:'ok'};
  const batch=await store.beginBatch(directory);
  await c.prepareTimesheetControl(x,c.readControlConfiguration(),true,batch,{parsed:{facts}});
  await batch.commit();
  x.controlPendingCommit=false;x.controlPersisted=true;
  const records=await store.readPdfConfirmations(directory);
  return {x,disp:c.savedDev(records[path],x)};
 }
 function save(x,validated){
  return store.save({directory,path,sourceHandle:source,expectedSourceHash:x.controlSourceHash,
   expectedRevision:x.controlRevision,context:x.controlContext,checks:c.archiveTimesheetChecks(x.controlEvaluation.checks),
   author:'Test',validated});
 }
 async function validateAndLink(reorder=false,status='COMPLETED'){
  const {x}=await analyse();
  await save(x,true);
  if(reorder){
   // Simulate an existing archive with different property order *before* binding the receipt.
   const data=JSON.parse(archive),record=data.files[path];
   record.checks=record.checks.map(check=>Object.fromEntries(Object.entries(check).reverse()));
   archive=JSON.stringify(data);
  }
  const saved=await store.readControl(directory,path);
  assert.equal(saved.data.validation.validated,true);
  const validated={...x,controlRevision:saved.revision,controlValidated:true};
  await store.saveDevReceipt(validated,{id:digest(JSON.stringify(['DEV',path,x.controlSourceHash])),
   sourceHash:x.controlSourceHash,revision:saved.revision,status,environment:'DEV',dispId:1234});
  return validated;
 }
 return {c,source,analyse,validateAndLink,save,archive:()=>archive};
}

for(const variant of ['master only','attendance now OK','reordered check properties','all changes']){
 test('reanalysis preserves validation, revision and DISP for '+variant,async()=>{
  const f=setup(),all=variant==='all changes';
  const original=await f.validateAndLink(all||variant==='reordered check properties');
  const before=f.archive();
  if(all||variant==='master only')f.c.controlMasterHash=digest('replacement master');
  const {x,disp}=await f.analyse(all||variant==='attendance now OK'?attendance:undefined);
  assert.equal(x.controlValidated,true);
  assert.equal(x.controlRevision,original.controlRevision);
  assert.equal(disp?.dispId,'1234');
  assert.equal(disp.status,'COMPLETED');
  assert.equal(f.archive(),before);
 });
}

test('explicit revocation blocks restoration even with a matching completed receipt',async()=>{
 const f=setup(),original=await f.validateAndLink();
 await f.save(original,false);
 const {x,disp}=await f.analyse(attendance);
 assert.equal(x.controlValidated,false);
 assert.equal(disp,null);
});
test('new attendance anomaly requires review even for a completed request',async()=>{
 const f=setup();
 await f.validateAndLink();
 const {x,disp}=await f.analyse({ok:false,detail:'Hours mismatch'});
 assert.equal(x.status,'review');
 assert.equal(x.controlValidated,false);
 assert.equal(disp,null);
});
test('different source bytes at the same path cannot inherit the prior validation',async()=>{
 const f=setup();
 await f.validateAndLink();
 f.source.content='modified';
 const {x,disp}=await f.analyse();
 assert.equal(x.controlValidated,false);
 assert.equal(disp,null);
});
test('a timesheet that only passed checks has no implicit validation',async()=>{
 const f=setup();
 await f.analyse();
 const {x,disp}=await f.analyse(attendance);
 assert.equal(x.status,'ok');
 assert.equal(x.controlValidated,false);
 assert.equal(disp,null);
});
test('a failed attendance read leaves the stored validation untouched',async()=>{
 const f=setup(),saved=await f.validateAndLink(),before=f.archive();
 await assert.rejects(f.analyse({unavailable:true,ok:false,detail:'Register unavailable'}),/Register unavailable/);
 assert.equal(f.archive(),before);
 assert.equal((await f.analyse()).x.controlRevision,saved.controlRevision);
});

async function legacyFolder(recorded='COMPLETED'){
 const f=setup(),x=await f.validateAndLink(false,recorded),root=x.controlDirectory;
 const c=f.c,id=digest(JSON.stringify(['DEV',path,x.controlSourceHash]));
 const revision=x.controlRevision;
 // Reproduce the 2.75.0 writer adding a successful check and clearing validation.
 const updated={id:'attendance',label:'Calendario presenze',automatic:'OK',detail:attendance.detail};
 const legacy={...x.controlContext,checks:[...x.controlContext.checks,{id:updated.id,automatic:updated.automatic,detail:updated.detail}]};
 await c.controlStore.save({directory:root,path,sourceHandle:x.sourceHandle,expectedRevision:revision,
   expectedSourceHash:x.controlSourceHash,context:legacy,author:'Test',
   checks:[...x.controlRecord.checks,{...updated,state:'OK',comment:''}]});
 assert.equal((await c.controlStore.readControl(root,path)).data.validation,null);
 const original='demo-VALIDATED.pdf',signed='demo-VALIDATED-signed.pdf';
 const base={environment:'DEV',id,revision,sourceHash:x.controlSourceHash,dispId:1234};
 const result={...base,source:path,filename:original,target:{month:'10',po:'101',cs:'CS1'},status:'SENT'};
 const status={...base,status:'COMPLETED',checkedAt:'2026-10-31T14:00:00Z',signed:{path:'10/Delivery/101/'+signed,hash:digest('signed pdf')}};
 const files={'/disp/dev/results':result,'/disp/dev/status':status,'/10/Delivery/101':'signed pdf'};
 const folder=p=>({getDirectoryHandle:async sub=>folder(p+'/'+sub),async *keys(){yield id+'.json'},
   async getFileHandle(name){
    if(!(p in files)||name!==(p==='/10/Delivery/101'?signed:id+'.json'))throw Error('Missing file');
    return {getFile:async()=>typeof files[p]==='string'?files[p]:new Blob([JSON.stringify(files[p])])};
   }});
 root.getDirectoryHandle=folder('').getDirectoryHandle;
 c.results=[];c.crypto=globalThis.crypto;c.TextEncoder=TextEncoder;c.dispText=it=>it;
 vm.runInContext([part('async function receiptJson(','function marId('),
   part('async function previousCompleted(','function dispIdFor('),part('async function devKey(','let devWatch'),
   part('function dispBridgeResult(','(()=>{')].join('\n'),c);
 return {f,x,c,root,result,status,files};
}

test('verified legacy regression restores the original approval and reconnects the completed receipt',async()=>{
 const {f,x,c,root}=await legacyFolder();
 const original=x.controlRevision;
 const row=(await f.analyse(attendance)).x;
 assert.equal(row.controlValidated,true);
 assert.equal(row.controlRecord.validation.author,'Test');
 assert.equal(row.controlRecord.history.at(-1).fromRevision,original);
 const receipts=await c.syncDevArchive(root,await c.controlStore.readPdfConfirmations(root),()=>true,[row]);
 assert.equal(receipts[path].dispDev.receiptRevision,original);
 assert.equal(c.savedDev(receipts[path],row).dispId,'1234');
 const archive=f.archive();
 const repeat=await f.analyse(attendance);
 assert.equal(repeat.x.controlValidated,true);
 assert.equal(repeat.disp.status,'COMPLETED');
 assert.equal(f.archive(),archive);
 await f.save(row,false);
 assert.equal((await f.analyse(attendance)).x.controlValidated,false);
});
test('legacy recovery rejects an unavailable or different PDF, PO, request, environment or status',async()=>{
 for(const change of [
  a=>delete a.files['/10/Delivery/101'],
  a=>a.files['/10/Delivery/101']='different',
  a=>a.result.target.po='999',
  a=>a.status.dispId=555,
  a=>a.status.environment='PROD',
  a=>a.status.status='CANCELLED'
 ]){
  const a=await legacyFolder();change(a);
  const before=a.f.archive();
  assert.equal((await a.f.analyse(attendance)).x.controlValidated,false);
  assert.equal(a.f.archive(),before);
 }
});

test('a closed month keeps the directory association and reads its DISP without reopening Excel',async()=>{
 const f=setup(),x=await f.validateAndLink(),root=x.controlDirectory,c=f.c;
 c.dispText=it=>it;c.esc=s=>s;c.pdfConfirmationArchive={directory:root,records:await c.controlStore.readPdfConfirmations(root)};
 vm.runInContext([part('function restoreClosedRows(','async function openClosedMonthFile('),part('function dispIdFor(','function dispLink(')].join('\n'),c);
 const {controlDirectory,sourceHandle,...snapshot}=x;
 const [row]=c.restoreClosedRows({month,rows:[snapshot]},root);
 assert.equal(row.sourceHandle,undefined);
 assert.equal(Object.keys(row).includes('controlDirectory'),false);
 assert.match(c.reviewDispBadge(row),/DEV #1234 · COMPLETED/);
 vm.runInContext(part('function exclusionUnavailableReason(','function renderExclusion('),c);
 assert.match(c.exclusionUnavailableReason({...row,sourceHandle}),/Mese chiuso/);
 row.controlValidated=false;
 assert.match(c.reviewDispBadge(row),/DEV #1234 · Verifica convalida/);
 assert.equal(c.savedDev(c.pdfConfirmationArchive.records[path],row),null);
 c.pdfConfirmationArchive.directory={name:root.name};
 assert.equal(c.reviewDispBadge(row),'');
});

test('temporary annual archive failure is display-only, then retried without revalidation',async()=>{
 const f=setup(),x=await f.validateAndLink(),c=f.c,root=x.controlDirectory;
 const records=await c.controlStore.readPdfConfirmations(root);
 let tick,failed=true,reads=0;
 Object.assign(c,{savedDirectoryHandle:root,results:[x],activeAppPage:'timesheets',analysisRunning:false,
  pdfTrackingBusy:false,pdfTrackingSnapshot:null,document:{hidden:false},window:{},setInterval:fn=>{tick=fn},
  update:()=>{},esc:s=>s,dispText:it=>it,syncDevArchive:async(d,r)=>r});
 c.controlStore.readPdfConfirmations=async()=>{reads++;if(failed)throw Error('Network share unavailable');return records};
 vm.runInContext([part('var pdfConfirmationArchive=','// Read only the CMS signer identity.'),
  part('function dispIdFor(','function dispLink('),part('let checkingDisp=false','function chooseValidatedFlow(')].join('\n'),c);
 c.setPdfConfirmationArchive(root,records);
 await c.loadPdfConfirmationArchive();
 assert.equal(c.pdfConfirmationArchive.records,null);
 assert.match(c.reviewDispBadge(x),/DEV #1234 · COMPLETED · Ultima lettura/);
 failed=false;c.activeAppPage='timesheetDetail';await tick();assert.equal(reads,1);
 c.activeAppPage='timesheets';await tick();
 assert.equal(reads,2);assert.equal(c.pdfConfirmationArchive.records,records);
 assert.doesNotMatch(c.reviewDispBadge(x),/Ultima lettura/);
 assert.equal(x.controlValidated,true);
});

test('late archive reads do not replace newer receipts or cross environment changes',async()=>{
 const f=setup(),x=await f.validateAndLink(),c=f.c,root=x.controlDirectory;
 let complete;
 Object.assign(c,{savedDirectoryHandle:root,results:[x],activeAppPage:'timesheets',pdfTrackingSnapshot:null,
   update:()=>{},syncDevArchive:async(d,r)=>r});
 c.controlStore.readPdfConfirmations=()=>new Promise(resolve=>{complete=resolve});
 vm.runInContext(part('var pdfConfirmationArchive=','// Read only the CMS signer identity.'),c);
 let pending=c.loadPdfConfirmationArchive();
 c.setPdfConfirmationArchive(root,{newer:true});
 complete({obsolete:true});await pending;
 assert.equal(c.pdfConfirmationArchive.records.newer,true);
 pending=c.loadPdfConfirmationArchive();
 c.dispRuntime={env:'PROD',area:'prod',slot:'dispProd'};complete({obsolete:true});await pending;
 assert.equal(c.pdfConfirmationArchive.records.newer,true);
});

test('closed month receives a new status only after verifying the original file',async()=>{
 const {c,root,result,status}=await legacyFolder();
 // Use a clean, still valid archive and the same file folder layout.
 const good=setup(),row=await good.validateAndLink(),directory=row.controlDirectory;
 const d=await good.c.controlStore.readPdfConfirmations(directory);
 result.revision=status.revision=row.controlRevision;
 const previous=await good.c.controlStore.readControl(directory,path);
 assert.equal(previous.data.validation.validated,true);
 const initial={...d[path].dispDev,status:'SENT'};
 const raw=JSON.parse(good.archive());
 raw.imports.__cs_manager_pdf_confirmations_v1__[path].dispDev=initial;
 const writer=(await directory.getFileHandle('CS-Manager-controls.json')).createWritable();
 writer.write(JSON.stringify(raw));writer.close();
 const monthDir={getFileHandle:async name=>{assert.equal(name,'demo.xlsx');return row.sourceHandle}};
 directory.getDirectoryHandle=async key=>key==='10'?monthDir:root.getDirectoryHandle(key);
 const closed={...row,closedMonth:month,sourceHandle:null};
 c.controlStore=good.c.controlStore;
 async function sync(){
  const records=await c.controlStore.readPdfConfirmations(directory);
  return (await c.syncDevArchive(directory,records,()=>true,[closed]))[path].dispDev.status;
 }
 good.source.content='modified';assert.equal(await sync(),'SENT');
 good.source.content='original';assert.equal(await sync(),'COMPLETED');
 assert.equal(closed.sourceHandle,null);
});

test('losing and reconnecting a tracked register keeps the original approval on disk',async()=>{
 const f=setup(),{x}=await f.analyse(attendance);
 const saved=await f.save(x,true),before=f.archive();
 await assert.rejects(f.analyse(),/presenze mancante/);
 assert.equal(f.archive(),before);
 const restored=(await f.analyse(attendance)).x;
 assert.equal(restored.controlValidated,true);
 assert.equal(restored.controlRevision,saved.revision);
});

test('Bridge completion while the app was offline can recover pending but never rejected or cancelled requests',async()=>{
 for(const prior of ['SENT','ONGOING','REJECTED','CANCELLED']){
  const {f}=await legacyFolder(prior);
  assert.equal((await f.analyse(attendance)).x.controlValidated,['SENT','ONGOING'].includes(prior));
 }
});
