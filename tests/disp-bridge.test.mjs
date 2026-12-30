import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const src=html.slice(html.indexOf('function dispBridgeJob('),html.indexOf('(()=>{',html.indexOf('function dispBridgeResult(')));
const [job,receipt]=new Function(src+';return [dispBridgeJob,dispBridgeResult]')();
const row={controlValidated:true,controlPath:'12/demo.xlsx',controlRevision:'v1',controlSourceHash:'hash'};
const cfg={signers:['User','PM','HoS'].map(role=>({role,login:role,include:role!=='PM'})),observer:''};
test('DEV queue requires validation and one or more distinct signers',()=>{
 for(const r of [{...row,controlValidated:false},{...row,manualExclusion:{active:true}}])assert.throws(()=>job(r,cfg,new Date()));
 for(const opt of [{...cfg,observer:'user'},{...cfg,signers:[]}])assert.throws(()=>job(row,opt,new Date()));
});
test('DEV draft skips absent PM, renumbers, binds result to revision and environment',()=>{
 const x=job(row,cfg,new Date(2026,11,17));x.id='key';
 assert.deepEqual(x.assignments.map(a=>[a.role,a.order]),[['User',1],['HoS',2]]);
 assert.equal(new Date(x.deadline).getDate(),24);
 const result={id:x.id,environment:'DEV',sourceHash:'hash',revision:'v1',status:'DRAFT',dispId:123};
 assert.equal(receipt(x,result),'DRAFT · DISP #123');
 for(const change of [{environment:'PROD'},{sourceHash:'other'},{id:'other'},{revision:'v2'},{dispId:'invalid'}])assert.throws(()=>receipt(x,{...result,...change}));
});
test('Review switches between Validate and saved badge, locking PDF and DISP on revoke or edits',()=>{
 const actions=html.slice(html.indexOf('function pdfAllowed('),html.indexOf("let timesheetStep='review'"));
 const run=new Function('previewCurrent','pdfDirty','unresolved',`
 const els={}, $=id=>els[id]??={};
 const steps=['review','pdf','disp'].map(timesheetStep=>({dataset:{timesheetStep},setAttribute(){},removeAttribute(){}}));
 const document={querySelectorAll:()=>steps},reviewSaving=false,printPreparing=false,dispSaving=false,dispExpected=null,devSaved=null,timesheetStep='review';
 const controlRows=()=>[{querySelector:()=>({value:unresolved?'Anomalo':'OK'}),classList:{toggle(){}},dataset:{}}],controlStateKey=()=>'',needsControlReview=()=>unresolved,canSaveTimesheet=()=>true,updateDispActions=()=>{};
 ${actions}
 updatePdfAction();
 return [$('#validateTimesheet').hidden,$('#validateTimesheet').disabled,$('#validatedBadge').hidden,$('#bridgeOpen').hidden,$('#bridgeOpen').disabled,$('#browserPdf').disabled,steps[2].disabled];`);
 const saved={...row,controlDirectory:{},sourceHandle:{},controlSignature:'sig',sheet:'TS'};
 assert.deepEqual(run(saved,false,false),[true,true,false,false,false,false,false]);
 for(const [r,dirty] of [[{...saved,controlValidated:false},false],[saved,true]]){
   assert.deepEqual(run(r,dirty,false),[false,false,true,true,true,true,true]);
   assert.deepEqual(run(r,dirty,true),[false,true,true,true,true,true,true]);
 }
});

test('v2 job contains only the chosen sheet and month calendar, without tokens',()=>{
 const x=job({...row,sheet:'TM',period:'2026-11',token:'fake'},cfg,new Date(),{'2026-11-02':0,'2026-10-15':8.5});
 assert.equal(x.version,2);assert.equal(x.sheet,'TM');assert.equal(x.environment,'DEV');
 assert.deepEqual(x.calendar.dates,{'2026-11-02':0});assert.ok(!('token' in x));
});
test('Unconfirmed status retains created ID without claiming a draft',()=>{
 const key={id:'a',sourceHash:'b',revision:'c'};
 assert.equal(receipt(key,{...key,status:'CREATED',environment:'DEV',dispId:123}),'CREATED · DISP #123');
});
test('Validation offers both routes and defers the action until selection',()=>{
 const elements={},$=k=>elements[k]??={click(){this.clicked=true},showModal(){this.open=true},close(){this.open=false}};
 const actions=[];
 const flow=new Function('$','document','previewCurrent','pdfAllowed','showTimesheetStep','displayPeriod',html.slice(html.indexOf('function chooseValidatedFlow('),html.indexOf('function dispBridgeJob('))+';return chooseValidatedFlow')($,{documentElement:{lang:'it'}},row,()=>true,k=>actions.push(k),()=> '');
 flow(row);assert.deepEqual(actions,[]);$('#choiceAuto').onclick();assert($('#bridgeOpen').clicked);
 flow(row);$('#choiceManual').onclick();assert.deepEqual(actions,['pdf']);
 assert(html.includes("if(intent==='validate'&&r===previewCurrent&&pdfAllowed(r))chooseValidatedFlow(r)"));
});
test('DEV number survives reopening and only matches the validated source revision',async()=>{
 const el={},$=k=>el[k]??={value:'',addEventListener(){}};
 const files={};const dir={async getDirectoryHandle(k){return {...dir,k}},async getFileHandle(){const data=files[this.k];if(!data)throw new DOMException('missing','NotFoundError');return {getFile:async()=>({size:100,text:async()=>JSON.stringify(data)})}}};
 const current={...row,controlDirectory:dir};
 const [watch,key]=new Function('$','previewCurrent','pdfAllowed','activeAppPage','const devSaved=null,registerDev=async()=>{};'+html.slice(html.indexOf('function displayDev('),html.indexOf('(()=>{',html.indexOf('function dispBridgeResult(')))+';return [watchDev,devKey]')($,current,()=>true,'overview');
 files.results={id:await key(current),sourceHash:'hash',environment:'DEV',revision:'v1',status:'DRAFT',dispId:'727'};
 await watch(current);assert.equal($('#devNumber').value,'727');assert.equal($('#devState').textContent,'DRAFT');
 files.sent={...files.results,status:'SENT'};await watch(current);assert.equal($('#devState').textContent,'SENT');
 current.controlRevision='v2';await watch(current);assert.equal($('#devNumber').value,'');assert(!el['#dispId']);
});
test('Review opens the original result from a compact person and file button',()=>{
 const header=html.split('<tbody id="rows">')[0].split('<thead><tr>').at(-1);
 assert.equal(header.match(/<th>/g).length,8);
 const tpl=html.split("$('#rows').innerHTML=visible.map(x=>")[1].split(").join('')")[0];
 const render=new Function('x','results','esc','timesheetPm','displayPeriod','fmt','timesheetOperationalState','reviewDispBadge','return '+tpl);
 const r={person:'Demo User',file:'demo.xlsx'},id=x=>x;
 const line=render(r,[{},r],id,()=> 'Test PM',id,id,()=> 'validated',()=> '');
 assert.equal(line.match(/<td[ >]/g).length,8);
 assert.match(line.split('</td>')[0],/<button type="button"[^>]+data-i="1"[^>]*>.*Demo User.*demo.xlsx.*<\/button>.*Test PM/);
 assert.equal(line.match(/data-i=/g).length,1);
});
const storeFactory=new Function(html.slice(html.indexOf('function createTimesheetSidecarStore('),html.indexOf('// Minimal XLSX reader'))+';return createTimesheetSidecarStore')();
const sha=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
async function fixture(noProd=false){
 const path='08/resource-01-02.xlsx',key='__cs_manager_pdf_confirmations_v1__',file='excel',hash=await sha(file);
 const validation={source:{sha256:hash},validation:{validated:true}};
 let text=JSON.stringify({schema:'cs-manager-year-control/v1',files:{[path]:validation},imports:{[key]:{[path]:noProd?{}:{dispId:'888',dispSourceHash:hash,signed:false}},unrelated:42}}),writes=0;
 const handle={getFile:async()=>({text:async()=>text,size:text.length}),createWritable:async()=>({write:async data=>{text=data;writes++},close:async()=>{}})};
 const directory={name:'2026',getFileHandle:async()=>handle};
 const x={controlDirectory:directory,controlValidated:true,controlSourceHash:hash,controlRevision:await sha(JSON.stringify(validation)),controlPath:path,sourceHandle:{getFile:async()=>file}};
 const r={environment:'DEV',id:await sha(JSON.stringify(['DEV',path,hash])),dispId:104176,status:'SENT',sourceHash:hash,revision:x.controlRevision};
 const store=storeFactory({digestText:sha,digestFile:sha});
 return {x,r,store,writes:()=>writes,read:()=>JSON.parse(text),path,key};
}
test('104176 SENT persists once, preserves production ID, sign-off and validation, never regresses',async()=>{
 const {x,r,store,writes,read,path,key}=await fixture(),original=read();
 await store.saveDevReceipt(x,r);await store.saveDevReceipt(x,r);
 assert.equal(writes(),1);
 const record=(await store.readPdfConfirmations(x.controlDirectory))[path];
 assert.equal(record.dispDev.dispId,'104176');assert.equal(record.dispDev.status,'SENT');assert.equal(record.dispId,'888');assert.equal(record.signed,false);
 assert.deepEqual(read().files,original.files);assert.equal(read().imports.unrelated,42);
 await store.saveDevReceipt(x,{...r,status:'COMPLETED'});await store.saveDevReceipt(x,r);
 assert.equal(read().imports[key][path].dispDev.status,'COMPLETED');assert.equal(writes(),2);
 await assert.rejects(store.saveDevReceipt(x,{...r,dispId:999}));
 await store.saveDispRequest(x,'889','888');assert.equal(read().imports[key][path].dispDev.dispId,'104176');
});
test('Reject incompatible status, environment, validation, source and key without writing',async()=>{
 const {x,r,store,writes}=await fixture();
 for(const change of [{environment:'PROD'},{status:'UNKNOWN'},{status:'CREATED'},{id:'bad'},{revision:'bad'},{sourceHash:'bad'},{dispId:'bad'}])await assert.rejects(store.saveDevReceipt(x,{...r,...change}));
 await assert.rejects(store.saveDevReceipt({...x,sourceHandle:{getFile:async()=>'modified'}},r));
 assert.equal(writes(),0);
});
test('Review imports a prior matching sent receipt and links to DEV only',async()=>{
 const {x,r,store,writes,path}=await fixture(),dir=x.controlDirectory;
 const fake={async getDirectoryHandle(k){return {...fake,k}},async *keys(){yield r.id+'.json'},async getFileHandle(){return {getFile:async()=>({size:300,text:async()=>JSON.stringify({...r,status:this.k==='results'?'DRAFT':'SENT'})})}}};
 dir.getDirectoryHandle=fake.getDirectoryHandle;
 const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 const [sync,link]=new Function('results','controlStore',cut('function savedDev(','function dispText(')+cut('async function readH2Index','function dispIdFor(')+cut('async function devKey(','let devWatch')+cut('function dispBridgeResult(','(()=>{')+';return [syncDevArchive,devLink]')([x],store);
 const records=await sync(dir,{},()=>true);
 assert.equal(writes(),1);assert.match(link(records[path].dispDev),/dispdv\.in\.ep\.europa\.eu\/disp\/requests\/104176/);
});

const states=['DRAFT','SENT','ONGOING','COMPLETED','REJECTED','CANCELLED'];
const parts=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const [effective,manual,latest]=new Function(parts('function savedDev(','function dispText(')+parts('function needsDisp(','let devWatch')+parts('function dispBridgeResult(','(()=>{')+';return [savedDev,manualDisp,latestDisp]')();
test('All manual statuses work offline and do not confirm a signature',async()=>{
 const {x,r,store,read,path,key}=await fixture();
 let prev;
 for(const state of [...states,'DRAFT']){
  await store.saveLocalDispStatus(x,'PROD','888',state,prev);
  const rec=(await store.readPdfConfirmations(x.controlDirectory))[path];
  prev=manual(rec,x,'PROD','888');
  assert.equal(prev.status,state);assert.equal(rec.signed,false);assert.equal(rec.dispDev,undefined);
 }
 await assert.rejects(store.saveLocalDispStatus(x,'PROD','888','SENT',null));
 await assert.rejects(store.saveLocalDispStatus(x,'PROD','888','BAD',prev));
 await assert.rejects(store.saveLocalDispStatus(x,'DEV','888','SENT',null));
 await store.saveDispRequest(x,'999','888');assert(!read().imports[key][path].dispManual.PROD);
});
test('Manual DEV override survives terminal status and can resume the last automatic value',async()=>{
 const {x,r,store,path}=await fixture();
 await store.saveDevReceipt(x,{...r,status:'DRAFT'});
 await store.saveLocalDispStatus(x,'DEV',r.dispId,'SENT',null);
 const rec=(await store.saveDevReceipt(x,{...r,status:'CANCELLED'}))[path];
 assert.equal(effective(rec,x).status,'SENT');assert.equal(rec.dispDev.status,'CANCELLED');
 const restored=(await store.saveLocalDispStatus(x,'DEV',r.dispId,'',rec.dispManual.DEV))[path];
 assert.equal(effective(restored,x).status,'CANCELLED');assert.equal(restored.signed,false);
 assert.equal(effective((await store.saveDevReceipt(x,r))[path],x).status,'CANCELLED');
 assert.equal(effective(restored,{...x,controlRevision:'other'}),null);
});
test('Local status snapshots require a matching job, ID and environment',async()=>{
 const {r}=await fixture(),draft={...r,status:'DRAFT'},live={...r,status:'REJECTED',checkedAt:new Date().toISOString()};
 const get=change=>latest(r,draft,async name=>name==='sent'?r:{...live,...change});
 assert.equal((await get({})).status,'REJECTED');
 for(const change of [{dispId:7},{environment:'PROD'},{status:'ERROR'},{status:'bad'},{revision:'bad'},{sourceHash:'bad'},{checkedAt:'bad'}])assert.equal((await get(change)).status,'SENT');
 assert.equal((await latest(r,draft,async()=>null)).status,'DRAFT');
});


test('DEV automatic signature proof requires the completed receipt, matching PO, file and validation',async()=>{
 const {x,r,path,store,writes}=await fixture(true);
 const root=x.controlDirectory;
 const pdfName='resource-01-02-VALIDATED-signed.pdf',pdfHash=await sha('pdf');
 const saved={...r,automatic:true,status:'COMPLETED',dispId:String(r.dispId)};
 const rec={dispDev:saved};
 const result={...r,target:{month:'08',cs:'CS1',po:'101'},source:path,filename:'resource-01-02-VALIDATED.pdf'};
 const live={...saved,checkedAt:'2026-08-31T12:15:00Z',signed:{path:'08/Delivery/101/'+pdfName,hash:pdfHash}};
 const d={path,sourceHash:r.sourceHash,revision:r.revision,pdfHash,pdfName};
 let file='pdf',status=live;
 const folder=path=>({
  getDirectoryHandle:async sub=>folder(path+'/'+sub),
  getFileHandle:async name=>({getFile:async()=>path==='/08/Delivery/101'?file:
    {size:512,text:async()=>JSON.stringify(path==='/disp/dev/results'?result:status)}})
 });
 root.getDirectoryHandle=folder('').getDirectoryHandle;
 const proof=async(record=rec,doc=d)=>store.checkDevPdf(root,record,doc,'2026-08','101','CS1',true);
 assert.equal((await proof()).dispId,saved.dispId);
 assert.equal(await store.checkDevPdf(root,rec,d,'2026-08','102','CS1'),null);
 for(const change of [{dispId:'555'},{status:'ONGOING'},{environment:'PROD'},{revision:'other'},{id:'other'},{signed:{...live.signed,hash:'changed'}},{signed:{...live.signed,path:'elsewhere'}},{signed:null}]){
  status={...live,...change};assert.equal(await proof(),null);
 }
 status=live;
 assert.equal(await proof({...rec,signed:false,sourceHash:r.sourceHash,revision:r.revision}),null);
 assert.equal(await proof({...rec,dispManual:{DEV:saved}}),null);
 assert.equal(await proof({...rec,dispId:'777',dispSourceHash:r.sourceHash}),null);
 assert.equal(await proof(rec,{...d,pdfName:'other.pdf'}),null);
 file='changed';assert.equal(await proof(),null);assert.equal(writes(),0);
 await store.saveDevReceipt(x,saved);
 const dispatch={directory:root,month:'2026-08',po:'101',cs:'CS1',recipient:'test@example.invalid',
  subject:'Test',bodyHash:'test',total:100,author:'Demo',sentAt:'2025-01-01T00:00:00Z',action:'sent',
  documents:[{...d,autoDev:{dispId:saved.dispId,path:live.signed.path},confirmedAt:live.checkedAt}]};
 await assert.rejects(store.recordDelivery(dispatch),/Conferma DEV cambiata/);
 file='pdf';
 const event=await store.recordDelivery(dispatch);
 assert.equal(event.documents[0].autoDev.dispId,saved.dispId);
 assert.equal((await store.readPdfConfirmations(root))[path].signed,undefined);
});
test('DEV automatic confirmation still requires a detected signature and can be disabled',async()=>{
 const input={checked:true},store={checkDevPdf:async()=>({dispId:'101'})};
 const auto=new Function('$','controlStore','pdfConfirmationMatches','deliveryCode',html.slice(html.indexOf('function automaticSignatureEnabled('),html.indexOf('async function currentSignature('))+';return autoProof')(()=>input,store,()=>false,String);
 const root={},x={controlDirectory:root,expected:'2026-08',period:'2026-08',controlValidated:true,controlPersisted:true,po:'101',reference:'CS1'};
 const pdf={signatures:{status:'detected'},handle:{name:'ts-signed.pdf'}};
 const check=()=>auto(root,{},x,pdf,'2026-08','101','CS1',['08','Delivery','101']);
 assert.equal((await check()).dispId,'101');
 input.checked=false;assert.equal(await check(),null);
 input.checked=true;pdf.signatures.status='none';assert.equal(await check(),null);
 pdf.signatures.status='detected';x.manualExclusion={active:true};assert.equal(await check(),null);
});

test('Create DISP opens only the pending DEV job, never an existing, claimed or simulated request',()=>{
 const review=new Function(html.slice(html.indexOf('function bridgeReviewURL('),html.indexOf('function dispBridgeJob('))+';return bridgeReviewURL')();
 const id='a'.repeat(64),job={id,environment:'DEV',operation:'PREPARE_DRAFT'};
 assert.equal(review(id,job),'http://127.0.0.1:17843/#review='+id);
 for(const args of [[id,null],[id,job,{}],[id,job,null,{}],[id,job,null,null,{}],[id,job,null,null,null,true],[id,{...job,environment:'PROD'}],['bad',{...job,id:'bad'}]]){
  assert.equal(review(...args),'');
 }
 assert.ok(!html.includes('Open Bridge 1.13'));
});

test('Master contacts use the exact PO, CS and a unique roster match and reset FO between POs',()=>{
 const field={dataset:{masterDefault:'default@example.invalid'}};
 const a={po:'1',ref:'CS',dispFO:'fo@example.invalid',dispHoS:'chief',dispObserver:'obs'};
 const user={po:'1',ref:'CS',person:'Name',dispUser:'one',dispPM:'pm'};
 const people=[user,{...user,po:'2',dispUser:'other'}];
 const [contacts,select,cell]=new Function('contractDetails','roster','norm','$','txt',html.slice(html.indexOf('function dispMasterCell('),html.indexOf("async function dispIdentity("))+';return [dispContacts,selectDispFO,dispMasterCell]')([a],people,x=>x.toLowerCase(),()=>field,x=>String(x??'').trim());
 assert.deepEqual(contacts('1','CS','NAME'),{user:'one',pm:'pm',hos:'chief',observer:'obs',fo:'fo@example.invalid'});
 select('1','CS');assert.equal(field.value,a.dispFO);field.value='override@example.invalid';select('1','CS');assert.equal(field.value,'override@example.invalid');
 select('2','CS');assert.equal(field.value,field.dataset.masterDefault);
 people.push({...user});assert.equal(contacts('1','CS','Name').user,'');
 assert.equal(cell({get:(r,i)=>i===17?(r?' login ':'PM Username'):''},1,'PM Username'),'login');
 assert.equal(cell({get:()=>''},1,'User Username'),'');
});

test('Master change reconnects only a verified completed DEV PDF without altering original receipts',async()=>{
 const {x,r,path,store,writes}=await fixture(true),dir=x.controlDirectory;
 Object.assign(x,{period:'2026-08',expected:'2026-08',po:'101',reference:'CS1'});
 const revision=await sha('previous validation');
 const pdfName='resource-01-02-VALIDATED-signed.pdf',pdfHash=await sha('signed bytes');
 const result={...r,revision,target:{month:'08',cs:'CS1',po:'101'},source:path,filename:'resource-01-02-VALIDATED.pdf'};
 const live={...r,revision,status:'COMPLETED',checkedAt:'2026-08-31T12:15:00Z',signed:{path:'08/Delivery/101/'+pdfName,hash:pdfHash}};
 let file='signed bytes',status=live;
 const folder=p=>({
  getDirectoryHandle:async sub=>folder(p+'/'+sub),
  async *keys(){yield r.id+'.json'},
  getFileHandle:async name=>({getFile:async()=>p==='/08/Delivery/101'&&name===pdfName?file:
    {size:512,text:async()=>JSON.stringify(p==='/disp/dev/results'?result:status)}})
 });
 dir.getDirectoryHandle=folder('').getDirectoryHandle;
 const sync=new Function('results','controlStore','dispText',parts('async function previousCompleted','function dispIdFor(')+parts('async function devKey(','let devWatch')+parts('function dispBridgeResult(','(()=>{')+';return syncDevArchive')([x],store,a=>a);
 const run=async(records={})=>sync(dir,records,()=>true);
 for(const change of [{dispId:7},{environment:'PROD'},{status:'ONGOING'},{revision:'bad'},{sourceHash:'bad'},{signed:null},{signed:{...live.signed,path:'elsewhere'}}]){
  status={...live,...change};await run();assert.equal(writes(),0);
 }
 status=live;file='changed';await run();file='signed bytes';
 x.po='999';await run();x.po='101';x.reference='CS2';await run();x.reference='CS1';
 const source=x.sourceHandle;x.sourceHandle={getFile:async()=>'modified'};await run();x.sourceHandle=source;
 assert.equal(writes(),0);
 const records=await run(),rec=records[path];
 assert.equal(rec.dispDev.receiptRevision,revision);assert.equal(rec.dispDev.revision,x.controlRevision);
 assert.equal(effective(rec,x).status,'COMPLETED');assert.equal(result.revision,revision);
 await run(records);assert.equal(writes(),1);
 const proof=()=>store.checkDevPdf(dir,rec,{path,revision:r.revision,sourceHash:r.sourceHash,pdfName,pdfHash},x.expected,x.po,x.reference,true);
 assert.equal((await proof()).dispId,String(r.dispId));
 file='changed';assert.equal(await proof(),null);
});

test('Direct send popup shows each selected subset and blocks observer-only requests',()=>{
 const preview=html.slice(html.indexOf(' function preview(){',html.indexOf("const dialog=$('#bridgePanel')")),html.indexOf(' async function execute(fn)',html.indexOf("const dialog=$('#bridgePanel')")));
 const render=new Function('item','direct','submit','$','demo','tr','inputs','working',preview+';preview()');
 for(let mask=0;mask<=7;mask++){
  const rows=cfg.signers.map(({role,login},i)=>({role,login:{value:login},box:{checked:!!(mask&(1<<i))}}));
  const order={},direct={};
  render({rows},direct,{hidden:false},id=>id==='#bridgeOrder'?order:{},()=>false,a=>a,{},false);
  assert.equal(direct.hidden,false);
  assert.equal(direct.disabled,mask===0);
  const settings={signers:rows.map(x=>({role:x.role,login:x.login.value,include:x.box.checked})),observer:'watch'};
  if(!mask){assert.throws(()=>job(row,settings,new Date()));continue}
  const j=job(row,settings,new Date());
  assert.equal(order.textContent,j.assignments.map(a=>a.order+' · '+a.role+' ('+a.signatory+')').join(' → '));
  assert.equal(j.observer,'watch');
  assert.deepEqual(j.assignments.map(a=>a.order),j.assignments.map((_,i)=>i+1));
 }
});

test('DEV and PROD use separate keys and require a matching live Bridge and folder',async()=>{
 const keys=new Map(),folderId='12345678-1234-1234-1234-123456789abc',marker={folderId};
 let signal,packet;
 const root={async getDirectoryHandle(){return this},async getFileHandle(){return {getFile:async()=>({size:128,text:async()=>JSON.stringify(marker)})}}};
 const bridge=new Function('crypto','storedHandle','workbookHash','dispText','deliveryRead','receiptJson','marWrite','savedDirectoryHandle',parts('function dispConfig(','async function loadMaster(')+';return {dispIdentity,dispAuthorization,async activate(){dispRuntime=await dispFolderConfig(savedDirectoryHandle)}}')(
 crypto,async(k,v)=>v?keys.set(k,v)&&v:keys.get(k),async(f,bytes)=>Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex'),a=>a,async()=>({getDirectoryHandle:async()=>({})}),async()=>signal,async(d,k,b)=>{packet=JSON.parse(new TextDecoder().decode(b))},root);
 for(const environment of ['DEV','PROD']){
  Object.assign(marker,{environment,folderId});
  await bridge.activate();
  await assert.rejects(bridge.dispAuthorization(root));
  const id=await bridge.dispIdentity(true);
  assert.equal(id.key.extractable,false);
  signal={worker:28,id:id.session,environment,folderId,epoch:'pair1',at:new Date(0).toISOString()};
  await assert.rejects(bridge.dispAuthorization(root));
  signal.at=new Date().toISOString();
  signal.environment=environment==='DEV'?'PROD':'DEV';
  await assert.rejects(bridge.dispAuthorization(root));
  signal.environment=environment;
  const sign=await bridge.dispAuthorization(root);
  await sign('MAR',{id:'demo',environment,target:{po:'1234'}});
  assert.equal(JSON.parse(packet.payload).checkedPO,'1234');
  assert.equal(JSON.parse(packet.payload).confirmProduction,environment==='PROD');
  assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},Array.from(keys.values()).at(-1).publicKey,Buffer.from(packet.tag,'hex'),new TextEncoder().encode(packet.payload)),true);
  marker.folderId='aaaaaaaa-1234-1234-1234-123456789abc';
  await assert.rejects(sign('MAR',{id:'demo',environment}));
 }
 assert.equal(keys.size,2);
});

test('PROD receipts reject DEV jobs and persist in their own control field',async()=>{
 globalThis.dispRuntime={env:'PROD',area:'prod',slot:'dispProd',override:'AUTO_PROD'};
 try{
  const {x,r,path,store,read,key}=await fixture(true);
  assert.equal(job(row,cfg,new Date()).environment,'PROD');
  await assert.rejects(store.saveDevReceipt(x,r));
  const prod={...r,environment:'PROD',id:await sha(JSON.stringify(['PROD',path,x.controlSourceHash]))};
  await store.saveDevReceipt(x,prod);
  const rec=read().imports[key][path];
  assert.equal(rec.dispProd.dispId,'104176');
  assert.equal(rec.dispDev,undefined);
 }finally{delete globalThis.dispRuntime}
});
