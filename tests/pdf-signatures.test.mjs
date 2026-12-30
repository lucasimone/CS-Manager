import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const library=html.match(/<script id="pdfParserLibrary">([\s\S]*?)<\/script>/)?.[1];
assert.ok(library);
const start=html.indexOf('function cmsSignerNames(');
const end=html.indexOf('function pdfTrackingScope(',start);
assert.ok(start>=0&&end>start);
const context=vm.createContext({TextDecoder,setTimeout,console:{warn(){}}});
vm.runInContext(library+html.slice(start,end),context);
const cms=Buffer.from(readFileSync(new URL('./fixtures/pdf-signature-cms.base64',import.meta.url),'utf8'),'base64');

async function scan(fields,{objectStreams=true,includeDate=false}={}){
  Object.assign(context,{fields,objectStreams,includeDate});
  const result=await vm.runInContext(`(async()=>{
    const {PDFDocument,PDFHexString,PDFString,PDFName}=PDFLib;
    const document=await PDFDocument.create();
    document.addPage();
    const form=document.getForm().acroForm;
    for(const [i,field] of fields.entries()){
      const object=document.context.obj({FT:'Sig',T:PDFString.of('Signature '+i)});
      form.addField(document.context.register(object));
      if(field.hex===undefined)continue;
      const signature=document.context.obj({
        Type:field.timestamp?'DocTimeStamp':'Sig',
        ByteRange:field.range??[0,16,100,25],
        Contents:PDFHexString.of(field.hex)
      });
      if(field.date)signature.set(PDFName.of('M'),PDFString.of(field.date));
      if(field.name)signature.set(PDFName.of('Name'),PDFHexString.fromText(field.name));
      object.set(PDFName.of('V'),document.context.register(signature));
    }
    return inspectPdfSignatures(await document.save({useObjectStreams:objectStreams}),includeDate);
  })()`,context);
  return JSON.parse(JSON.stringify(result));
}

test('empty fields, placeholder contents and a document timestamp are not reported as signatures',async()=>{
  assert.deepEqual(await scan([{}, {hex:'00000000'}, {hex:'0102',timestamp:true}]),
    {status:'none',names:[]});
});
test('signer name comes from the certificate selected by CMS SignerInfo',async()=>{
  assert.deepEqual(await scan([{hex:cms.toString('hex')+'0000',name:'PDF metadata fallback'}]),
    {status:'detected',names:['Synthetic Timesheet Signer']});
});
test('classic PDF tables expose multiple reported names and deduplicate repeats',async()=>{
  assert.deepEqual(await scan([{hex:'0102',name:'Zoë Signer'},{hex:'0103',name:'Other Signer'},{hex:'0104',name:'Zoë Signer'}],{objectStreams:false}),
    {status:'detected',names:['Zoë Signer','Other Signer']});
});
test('malformed signature ranges and malformed PDFs are reported as unknown',async()=>{
  assert.deepEqual(await scan([{hex:'0102',name:'Ignored',range:[0,16,100,999999999]}]),
    {status:'unknown',names:[]});
  context.unreadable=new TextEncoder().encode('%PDF-1.4\n%%EOF');
  const result=await vm.runInContext('inspectPdfSignatures(unreadable)',context);
  assert.equal(result.status,'unknown');
});

test('report uses latest dated signature and flags incomplete dates',async()=>{
 const fields=[{hex:'0102',date:"D:20261106233000-02'00'"},{hex:'0304',date:'D:20261109'}];
 assert.equal((await scan(fields,{includeDate:true})).signedOn,'2026-11-09');
 assert.equal((await scan([...fields,{hex:'0506'}],{includeDate:true})).signedOn,null);
 assert.equal((await scan([{hex:'0102',date:'D:20260230'}],{includeDate:true})).signedOn,null);
});
test('report deadline counts EP working days across month and year boundaries',()=>{
 const timing=vm.runInContext('('+html.slice(html.indexOf('function reportTiming('),html.indexOf('function activityReportChecks('))+')',context);
 const dates=Object.fromEntries([0,0,0,8.5,8.5,8.5,8.5,5,0,0,8.5,8.5].map((h,i)=>['2027-01-'+String(i+1).padStart(2,'0'),h]));
 for(const [date,late] of [['2027-01-08',0],['2027-01-12',2]]){
   const result=timing('2026-12',date,{dates});
   assert.equal(result.due,'2027-01-08');assert.equal(result.lateDays,late);
 }
 delete dates['2027-01-11'];
 assert.equal(timing('2026-12','2027-01-12',{dates}).lateDays,null);
});


test('Delivery reads report and timesheet status separately from signed PDF availability',async()=>{
 const {webcrypto}=await import('node:crypto');
 const api=html.slice(html.indexOf('function deliveryCode('),html.indexOf('function deliveryCard('));
 const digest=async(_,bytes)=>Buffer.from(await webcrypto.subtle.digest('SHA-256',bytes)).toString('hex');
 Object.assign(context,{workbookHash:digest,TextEncoder,esc:String,dispText:t=>t,dispIdFor:()=>'',savedDev:()=>null,
   suggestedPdfFilename:()=> 'A-VALIDATED.pdf',devKey:async()=> 'job',devLink:d=>d.status,hex:cms.toString('hex')});
 vm.runInContext(api,context);
 const bytes=await vm.runInContext(`(async()=>{
   const doc=await PDFLib.PDFDocument.create();doc.addPage();
   const sig=doc.context.obj({Type:'Sig',ByteRange:[0,16,100,25],Contents:PDFLib.PDFHexString.of(hex)});
   doc.getForm().acroForm.addField(doc.context.register(doc.context.obj({FT:'Sig',T:PDFLib.PDFString.of('Test'),V:doc.context.register(sig)})));
   return doc.save();
 })()`,context);
 function folder(children){
  const get=n=>{if(children[n])return children[n];throw Object.assign(Error(),{name:'NotFoundError'})};
  return {entries:()=>Object.entries(children),getDirectoryHandle:get,getFileHandle:get};
 }
 const json=o=>({getFile:async()=>new Blob([JSON.stringify(o)])});
 const pdf=name=>({kind:'file',name,getFile:async()=>({size:bytes.length,lastModified:1,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)})});
 const g={po:'123',ref:'ABC/CS1',rows:[{person:'Demo',validated:true,active:[{controlPath:'08/A.xlsx',controlSourceHash:'a',controlRevision:'v'}]}]};
 const id=await digest(null,new TextEncoder().encode(JSON.stringify(['DEV','MAR','08','ABC/CS1','123'])));
 const target={month:'08',cs:g.ref,po:g.po},filename='Monthly Activity Report - 2026-08 - CS-ABC~2FCS1_PO-123.pdf';
 const receipt={environment:'DEV',dispId:'456',id,target,filename,sourceHash:'src'};
 const checkedAt=new Date().toISOString(),status={...receipt,kind:'MAR',status:'COMPLETED',checkedAt};
 const ts={environment:'DEV',dispId:'789',id:'job',revision:'v',sourceHash:'a',status:'ONGOING',checkedAt};
 const reports={[id+'.json']:json(status)},dev=folder({'report-results':folder({[id+'.json']:json(receipt)}),'report-status':folder(reports),status:folder({'job.json':json(ts)})});
 const files={},root=folder({'08':folder({Delivery:folder({'123':folder(files)})})});
 const read=async()=>JSON.parse(JSON.stringify((await context.deliveryRows(g,{root,dev,month:'2026-08',records:{},cache:new Map()})).rows));
 const first=await read();
 assert.deepEqual(first.map(r=>[r.disp,r.pdf.state]),[['COMPLETED','missing'],['ONGOING','missing']]);
 files[first[0].name]=pdf(first[0].name);
 files['a-validated-signed.pdf']=pdf('A-VALIDATED-signed.pdf');
 assert.deepEqual((await read()).map(r=>r.pdf.state),['ready','ready']);
 assert.equal((await read())[0].reportConfirmed,false);
 const signed={hash:await digest(null,bytes),path:'08/Delivery/123/'+first[0].name};
 root.name='2026';
 context.automaticSignatureEnabled=()=>true;
 reports[id+'.json']=json({...status,signed});
 assert.equal((await read())[0].proof.dispId,'456');
 for(const change of [{status:'ONGOING'},{signed:{...signed,path:'another PO'}},{dispId:'111'}]){
  reports[id+'.json']=json({...status,signed,...change});
  assert.equal((await read())[0].reportConfirmed,false);
 }
 reports[id+'.json']=json({...status,signed});
 context.automaticSignatureEnabled=()=>false;
 const choice=(await read())[0].choice;
 assert.equal((await read())[0].reportConfirmed,false);
 context.marChoices(root).set(choice,true);
 assert.equal((await read())[0].manualMar,true);
 context.marChoices(root).clear();
 reports[id+'.json']=json({...status,signed:{hash:'wrong'}});
 assert.equal((await read())[0].pdf.state,'changed');
 reports[id+'.json']=json({...status,target:{...target,po:'456'}});
 assert.notEqual((await read())[0].disp,'COMPLETED');
 delete files['a-validated-signed.pdf'];
 files['a-validated.pdf']=pdf('A-VALIDATED.pdf');
 // User saved both files in the PO directory with no Bridge or DISP metadata.
 g.expected=1;
 const x=g.rows[0].active[0];
 Object.assign(x,{controlValidated:true,controlPersisted:true,controlSignature:'sig'});
 vm.runInContext(html.slice(html.indexOf('function pdfConfirmationMatchesValidation('),html.indexOf('function setPdfConfirmationArchive(')),context);
 const offline=async records=>(await context.deliveryRows(g,{root,dev:null,month:'2026-08',records,cache:new Map()})).rows;
 const rows=await offline({});
 assert.equal(rows[1].pdf.state,'ready');
 assert.equal(rows[1].sheetConfirmed,false);
 assert.equal(rows[0].reportConfirmed,false);
 assert.match(context.sheetControls(rows[1],1,false),/data-sheet-action="confirm"/);
 const record={sourceHash:'a',signature:'sig',revision:'v',signed:true,pdfName:rows[1].pdf.name,pdfHash:rows[1].pdf.hash};
 context.marChoices(root).set(rows[0].choice,true);
 const confirmed=await offline({[x.controlPath]:record});
 assert.equal(confirmed[0].reportConfirmed,true);
 assert.equal(confirmed[1].manualSheet,true);
 assert.match(context.sheetControls(confirmed[1],1,false),/data-sheet-action="undo"/);
 record.pdfHash='changed';
 assert.equal((await offline({[x.controlPath]:record}))[1].sheetConfirmed,false);
 delete files['a-validated.pdf'];
 assert.match(context.dlDropControl((await offline({}))[1],1,false),/data-upload="sheet"/);
 files['a-validated.pdf']=pdf('A-VALIDATED.pdf');
 assert.equal((await read())[1].pdf.state,'ready');
});

test('PO needs signed report and all expected signed timesheets before drafting mail',()=>{
 const ctx=vm.createContext({dispText:it=>it,displayPeriod:m=>m});
 vm.runInContext(html.slice(html.indexOf('function financeMessage('),html.indexOf('async function verifyFinanceScope('))+
   html.slice(html.indexOf('function poMailPlan('),html.indexOf('function planDelivery(')),ctx);
 const g={ref:'CS-01',po:'101',expected:1,validated:1},card={g,rows:['report-signed.pdf','TS-signed.pdf'].map(name=>({pdf:{name,state:'ready'}}))};
 const paths={recipient:'officer@example.invalid',location:'year/08',pdfLocation:'year/08/Delivery/101'};
 const scope={rows:[{x:{profile:'BA',person:'Demo',ns:2,os:3},entry:{rateNS:30,rateOS:40},cost:180}],invalid:[],excluded:[]};
 const plan=(sent=false)=>ctx.poMailPlan(card,'2026-08',scope,paths,sent);
 card.rows[0].reportConfirmed=false;assert.equal(plan().draft,undefined);card.rows[0].reportConfirmed=true;
 card.rows[1].sheetConfirmed=false;assert.equal(plan().draft,undefined);card.rows[1].sheetConfirmed=true;
 const {draft}=plan();
 assert.match(draft.subject,/CS-01 .*PO 101/);
 assert.equal(draft.recipient,paths.recipient);
 assert.match(draft.body,/Monthly total: €180.00/);
 assert.equal(draft.reportPath,'year/08/Delivery/101/report-signed.pdf');
 assert.ok(draft.body.endsWith('The files are available in the following shared folders:\n\n• Timesheets (Excel): year/08\n• Electronically signed timesheets and Monthly Activity Report (PDF): year/08/Delivery/101\n\nKind regards,'));
 assert.ok(!draft.body.includes('report-signed.pdf'));
 assert.equal(plan(true).draft,undefined);
 for(const row of card.rows){
  for(const state of ['missing','review','unknown','changed']){
   row.pdf.state=state;assert.equal(plan().draft,undefined);
  }
  row.pdf.state='ready';row.incomplete=true;assert.equal(plan().draft,undefined);row.incomplete=false;
 }
 g.duplicates=1;assert.equal(plan().draft,undefined);g.duplicates=0;
 scope.invalid.push({});assert.equal(plan().draft,undefined);scope.invalid=[];
 card.rows.pop();assert.equal(plan().draft,undefined);
});
test('automatic PO preview leaves dispatch and signature confirmation manual',()=>{
 const fields={},get=id=>fields[id]??={checkValidity:()=>true};
 const ctx=vm.createContext({$:get,dispText:it=>it,financialDeliveryKey:(...a)=>JSON.stringify(a),
  pdfTrackingBusy:false,financialTrackingBusy:false,poMailFocus:'',financeDraft:null,
  currentDeliveryFolder:()=>ctx.deliveryFolderSelection,pdfConfirmationMatches:r=>!!r?.signed,
  renderPdfTracking(){},renderFinancialHistory(){},clearFinanceDraft(){ctx.financeDraft=null;get('#openFinanceMail').disabled=true;get('#financeMailPreview').value=''}});
 vm.runInContext(html.slice(html.indexOf('function syncPoDraft('),html.indexOf('function reviewPoMail(')),ctx);
 const draft={month:'2026-08',po:'101',cs:'01',recipient:'test@example.invalid',subject:'Test',body:'Body'};
 const card={plan:{draft},g:{expected:1},folder:{name:'101'},path:'08/Delivery/101',rows:[
  {pdf:{name:'report.pdf',hash:'1',signatures:{}}},{pdf:{name:'sheet.pdf'},source:{controlPath:'file'}}]};
 const root={},records={file:{signed:false}};
 ctx.syncPoDraft(card,root,records);
 assert.equal(get('#financeMailPreview').value,'Subject: Test\n\nBody');
 assert.equal(get('#openFinanceMail').disabled,true);
 assert.equal(records.file.signed,false);
 records.file.signed=true;
 ctx.syncPoDraft(card,root,records);
 assert.equal(get('#openFinanceMail').disabled,false);
 assert.equal(ctx.financeDraft.auto,true);
 card.plan={};ctx.syncPoDraft(card,root,records);
 assert.equal(ctx.financeDraft,null);
 assert.equal(get('#openFinanceMail').disabled,true);
});


test('Stage unsigned MAR once by PO without selecting a Delivery folder',async()=>{
 const local=vm.createContext({TextEncoder,TextDecoder,Uint8Array,dispText:t=>t,workbookHash:async(f,b)=>context.workbookHash(null,b??await f.arrayBuffer()),inspectPdfSignatures:async()=>({status:'none'})});
 vm.runInContext(html.slice(html.indexOf('function deliveryCode('),html.indexOf('function deliveryCard(')),local);
 const files=new Map();
 function dir(base){
  function get(n,opt){
   const key=base+'/'+n;
   if(!files.has(key)&&!opt?.create)throw Object.assign(Error(),{name:'NotFoundError'});
   if(!files.has(key))files.set(key,new Blob());
   return {getFile:()=>files.get(key),createWritable:()=>({write:b=>files.set(key,new Blob([b])),abort:async()=>{},close:async()=>{}})};
  }
  return {name:'2026',getFileHandle:get,getDirectoryHandle:n=>dir(base+'/'+n)};
 }
 const root=dir(''),g={ref:'CS/1',po:'101'};
 const stage=(name,body)=>local.stageMar(root,'08',g,Object.assign(new Blob(['%PDF-1.6',body,'%%EOF']),{name}));
 await stage('original.pdf','a');
 await stage('original.pdf','a');
 assert.equal(files.size,2);
 const key=[...files.keys()].find(k=>k.startsWith('/disp/dev/report-pending/'));
 const job=JSON.parse(await files.get(key).text());
 assert.equal(job.filename,'Monthly Activity Report - 2026-08 - CS-CS~2F1_PO-101.pdf');
 assert.equal(job.sourceHash,await context.workbookHash(null,await files.get('/08/pdf/'+job.filename).arrayBuffer()));
 await assert.rejects(stage('original.pdf','b'));
 await assert.rejects(stage('already-signed.pdf','a'));
 local.inspectPdfSignatures=async()=>({status:'detected'});
 await assert.rejects(stage('original.pdf','a'));
});

test('Queued MAR offers Bridge and manual actions until the report is signed',()=>{
 const ctx=vm.createContext({dispText:(it,en)=>en,esc:String});
 vm.runInContext(html.slice(html.indexOf('function dlDropControl('),html.indexOf('async function monthlyReceipt(')),ctx);
 const row={queued:'08/pdf/MAR.pdf',jobId:'a'.repeat(64),canImport:true};
 const actions=ctx.marControls(row);
 assert.ok(actions.includes('http://127.0.0.1:17843/#report='+row.jobId));
 assert.match(actions,/data-mar="download"/);
 assert.match(ctx.dlDropControl(row,0,false),/data-upload="import"/);
 assert.ok(!actions.includes('data-mar="add"'));
 assert.ok(!ctx.marControls({...row,jobId:'bad'}).includes('#report='));
 assert.ok(!ctx.marControls({...row,proof:{}}).includes('data-mar'));
 assert.ok(ctx.marControls({...row,choice:'hash'}).includes('data-mar="confirm"'));
});

test('Manual report import rejects unsigned files, timesheets and overwrites',async()=>{
 const files=new Map(),t=(it,en)=>en;
 const dir={getDirectoryHandle:async()=>dir,entries:()=>[...files],getFileHandle:async(n,opt)=>{
  if(!files.has(n)&&!opt?.create)throw Object.assign(Error(),{name:'NotFoundError'});
  if(!files.has(n)){
   let blob=new Blob();
   files.set(n,{kind:'file',getFile:async()=>blob,createWritable:async()=>({write:b=>{blob=new Blob([b])},close:async()=>{},abort:async()=>{}})});
  }
  return files.get(n);
 }};
 dir.name='2026';
 const ctx=vm.createContext({TextEncoder,Uint8Array,dispText:t,confirm:()=>true,clearFinanceDraft(){},$:()=>({value:'2026-08'}),
  suggestedPdfFilename:()=> 'sheet.pdf',
  inspectPdfSignatures:async()=>({status:'none'}),workbookHash:async(f,b)=>context.workbookHash(null,b??await f.arrayBuffer())});
 vm.runInContext(html.slice(html.indexOf('function deliveryCode('),html.indexOf('function deliveryCard(')),ctx);
 ctx.deliveryGroups=()=>[{po:'101',rows:[{active:[{}]}]}];
 const load=(name,data)=>ctx.importMar(dir,'08',{ref:'CS/1',po:'101'},Object.assign(new Blob([data]),{name}),()=>true);
 await assert.rejects(load('original.pdf','x'),/Signature not detected/);
 ctx.inspectPdfSignatures=async()=>({status:'detected'});
 await assert.rejects(load('sheet-signed.pdf','x'),/timesheet/);
 await load('returned.pdf','report');
 await load('returned.pdf','report');
 await assert.rejects(load('another.pdf','different'),/Different file/);
 assert.equal(files.size,1);
 assert.equal(await (await files.get('Monthly Activity Report - 2026-08 - CS-CS~2F1_PO-101-signed.pdf').getFile()).text(),'report');
});

test('Delivery exposes one PO table and puts TM tools behind a button',()=>{
 for(const id of ['pdfTrackingPanel','pickPdfFolder','refreshPdfTracking','pickActivityReport','marPanelActions'])assert.ok(!html.includes('id="'+id+'"'));
 assert.match(html,/<dialog id="tmTools"[^>]*>.*?id="tmCollection".*?<\/dialog>/);
 assert.ok(html.includes('id="poFilesRefresh"'));
});

test('Timesheet import accepts a renamed signed copy and refuses the wrong receipt or another document', async()=>{
 let output;
 const ctx=vm.createContext({dispText:t=>t,Uint8Array,verifyFinanceScope:async()=>{},confirm:()=>true,inspectPdfSignatures:async()=>({status:'detected'}),
  suggestedPdfFilename:()=> 'A-VALIDATED.pdf',workbookHash:async()=> 'hash',marWrite:async(d,n)=>{output=n}});
 vm.runInContext(html.slice(html.indexOf('function deliveryCode('),html.indexOf('function signedFilename('))+
 html.slice(html.indexOf('function signedFilename('),html.indexOf('function deliveryCandidates('))+
 html.slice(html.indexOf('async function importSignedSheet('),html.indexOf('async function sheetAction(')),ctx);
 const root={requestPermission:async()=> 'granted',getDirectoryHandle:async()=>root};
 const row={source:{},name:'A-VALIDATED-signed.pdf'},other={name:'B-signed.pdf',pdf:{}};
 const card={rows:[row,other],g:{po:'101'},path:'08/Delivery/101'};
 const load=name=>ctx.importSignedSheet(Object.assign(new Blob(['doc']),{name}),card,row,root,'2026-08',()=>true);
 await assert.rejects(load('B-signed.pdf'));
 row.expected='different';await assert.rejects(load('returned.pdf'));
 assert.equal(output,undefined);
 row.expected='';await load('returned.pdf');assert.equal(output,row.name);
});

test('Delivery shows a single email preview, with actions tied to PO state',()=>{
 const ctx=vm.createContext({results:[],dispText:(it,en)=>en,esc:String,activityReportChecks:()=>[], $:()=>({value:'2026-08'}),sheetControls:()=>'',marControls:()=>''});
 vm.runInContext(html.slice(html.indexOf('function dlDropControl('),html.indexOf('async function marAction('))+html.slice(html.indexOf('function observerGuide('),html.indexOf('function marControls('))+html.slice(html.indexOf('function poDraftMarkup('),html.indexOf('var poDraftActive='))+html.slice(html.indexOf('function deliveryStage('),html.indexOf('var poScanToken=')),ctx);
 for(const [plan,stage,pane] of [[{reason:'Missing report'},'pending',''],[{draft:{body:'private text'}},'ready','mail'],[{sent:true},'sent','history']]){
  const result=ctx.deliveryCard({g:{po:'1',ref:'CS',expected:1},path:'08/Delivery/1',rows:[{title:'Report',disp:'—',pdf:{state:plan.reason?'missing':'ready'}}],plan},false);
  assert.ok(result.includes('data-stage="'+stage+'"'));
  if(!pane)assert.match(result,/data-review-docs/);else assert.ok(result.includes('data-open-pane="'+pane+'"'));
  assert.doesNotMatch(result,/private text|Financial Officer draft|<textarea/);
 }
 assert.equal(html.split('id="financeMailPreview"').length,2);
});
test('Filtering the PO list keeps document sections intact and reports empty results',()=>{
 const cards=['ready','pending'].map(stage=>({dataset:{stage}})),filter={dataset:{filter:'ready'},querySelectorAll:()=>[]},empty={};
 const ctx=vm.createContext({$:id=>({'#dlCounts':filter,'#dlEmpty':empty,'#poFiles':{querySelectorAll:()=>cards,childElementCount:2}}[id])});
 vm.runInContext(html.slice(html.indexOf('function filterDelivery('),html.indexOf('function deliveryPanel(')),ctx);
 ctx.filterDelivery();assert.deepEqual(cards.map(x=>x.hidden),[false,true]);
 filter.dataset.filter='sent';ctx.filterDelivery();assert.equal(empty.hidden,false);
 filter.dataset.filter='all';ctx.filterDelivery();assert.deepEqual(cards.map(x=>x.hidden),[false,false]);
});

test('Hours and costs stay inside the matching PO and outside the email dialog',()=>{
 const row={expected:'2026-08',reference:'CS',po:'101',person:'Demo',file:'demo.xlsx',os:3,ns:5,controlValidated:true};
 const ctx=vm.createContext({results:[row,{...row,po:'102',person:'Other'},{...row,expected:'2026-07',person:'Earlier'}],roster:[],calculateCost:()=>({entry:{profile:'BA'},cost:200}),deliveryStatus:()=> 'OK',translateText:String,fmt:String,esc:String,dispText:(it,en)=>en,activityReportChecks:()=>[], $:()=>({value:'2026-08'}),marControls:()=>''});
 vm.runInContext(html.slice(html.indexOf('function dlDropControl('),html.indexOf('async function marAction('))+html.slice(html.indexOf('function observerGuide('),html.indexOf('function marControls('))+html.slice(html.indexOf('function poDraftMarkup('),html.indexOf('var poDraftActive='))+html.slice(html.indexOf('function deliveryStage('),html.indexOf('var poScanToken=')),ctx);
 const card=ctx.deliveryCard({g:{po:'101',ref:'CS'},path:'08/Delivery/101',rows:[{title:'Report',disp:'—',pdf:{state:'ready'}}],plan:{draft:{}}},true);
 assert.match(card,/<details[^>]*open[\s\S]*Hours & costs[\s\S]*Demo[\s\S]*<td>3<\/td><td>5<\/td><td>€200.00[\s\S]*<\/details>/);
 assert.doesNotMatch(card,/Other|Earlier/);
 assert.doesNotMatch(html.split('<dialog id="dlDialog"')[1].split('</dialog>')[0],/data-dl-tab="costs"|deliveryReview|Ore e costi/);
});

test('Delivery shows the same DISP evidence for report and timesheet and keeps PDF seals separate',()=>{
 const ctx=vm.createContext({results:[],dispText:(it,en)=>en,esc:s=>String(s).replaceAll('<','&lt;'),activityReportChecks:()=>[], $:()=>({value:'2026-08'}),sheetControls:()=>'',marControls:()=>''});
 vm.runInContext(html.slice(html.indexOf('function dlDropControl('),html.indexOf('async function marAction('))+html.slice(html.indexOf('function observerGuide('),html.indexOf('function marControls('))+html.slice(html.indexOf('function poDraftMarkup('),html.indexOf('var poDraftActive='))+html.slice(html.indexOf('function deliveryStage('),html.indexOf('var poScanToken=')),ctx);
 const pdf={state:'ready',signatures:{count:1,names:['European Parliament Digital Signature Portal (DISP-DEV)']}};
 const signerInfo={count:2,names:['Demo A','<Demo B>']};
 const body=ctx.deliveryCard({g:{po:'1',ref:'CS'},path:'08/Delivery/1',rows:['Report','Sheet'].map(title=>({title,disp:'—',pdf,proof:{},signerInfo})),plan:{draft:{}}},true);
 assert.equal(body.split('2 signatures · DISP').length,3);
 assert.equal(body.split('Demo A').length,3);
 assert.match(body,/Signers/);assert.doesNotMatch(body,/Actions|<Demo B>|Digital Signature Portal/);
 assert.match(ctx.signerCell({pdf}),/1 PDF signature.*Names unavailable/);
 assert.doesNotMatch(ctx.signerCell({pdf}),/DISP-DEV/);
 assert.equal(ctx.signerCell({pdf:{state:'missing'}}),'—');
 assert.match(ctx.signerCell({pdf:{state:'missing'},signerInfo:{count:1,names:['Demo']}}),/1 signature · DISP.*Demo/);
});

test('Offline DISP reads one name per portal signature, never an arbitrary certificate reason',async()=>{
 const portal='European Parliament Digital Signature Portal';
 assert.equal(context.dispPdfPerson(portal,'Zoë DE LA TOUR'),'Zoë DE LA TOUR');
 assert.equal(context.dispPdfPerson(portal+' (DiSP-DEV)','Jean-Luc D’ALBA'),'Jean-Luc D’ALBA');
 assert.equal(context.dispPdfPerson('Other certificate','Demo User'),'');
 assert.equal(context.dispPdfPerson(portal,'<b>Demo</b>'),'');
 const local=vm.createContext({TextDecoder,setTimeout,console:{warn(){}},portal});
 vm.runInContext(library+html.slice(start,end)+';cmsSignerNames=()=>[portal]',local);
 const result=await vm.runInContext(`(async()=>{
  const {PDFDocument,PDFHexString,PDFString,PDFName}=PDFLib;
  const doc=await PDFDocument.create();doc.addPage();
  const form=doc.getForm().acroForm;
  for(const [i,name] of ['Test One','Test Two','Test Three'].entries()){
   const obj=doc.context.obj({FT:'Sig',T:PDFString.of('Signature '+i)});
   form.addField(doc.context.register(obj));
   obj.set(PDFName.of('V'),doc.context.register(doc.context.obj({Type:'Sig',ByteRange:[0,16,100,25],Contents:PDFHexString.of('0102'),Reason:i?PDFHexString.fromText(name):PDFString.of(name)})));
  }
  return inspectPdfSignatures(await doc.save(),true);
 })()`,local);
 assert.equal(result.count,3);assert.deepEqual([...result.names],['Test One','Test Two','Test Three']);
});

test('Bridge status expires, rejects other environments and distinguishes a stopped monitor',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(html.slice(html.indexOf('function bridgeHealth('),html.indexOf('async function refreshBridgePulse(')),ctx);
 const now=Date.now(), info={version:1,environment:'DEV',state:'active',updatedAt:new Date(now).toISOString()};
 assert.equal(ctx.bridgeHealth(info,now),'active');
 assert.equal(ctx.bridgeHealth(info,now+91000),'stale');
 assert.equal(ctx.bridgeHealth(info,now-30000),'unknown');
 assert.equal(ctx.bridgeHealth({...info,environment:'PROD'},now),'unknown');
 for(const state of ['error','paused','checking','stopped'])assert.equal(ctx.bridgeHealth({...info,state},now),state);
 assert.equal(ctx.bridgeHealth(null,now),'unknown');
});
test('Bridge reads only the selected directory and clears status after disconnect',async()=>{
 const nodes={},$=id=>nodes[id]??={dataset:{},setAttribute(){}};
 const path=[],root={name:'2026',async getDirectoryHandle(k){path.push(k);return this},async getFileHandle(k){path.push(k);return {getFile:async()=>({size:160,text:async()=>JSON.stringify({version:1,environment:'DEV',state:'active',updatedAt:new Date().toISOString()})})}}};
 const ctx=vm.createContext({$,savedDirectoryHandle:root,dispText:(it,en)=>en,document:{documentElement:{lang:'en'}}});
 vm.runInContext(html.slice(html.indexOf('function bridgeHealth('),html.indexOf('async function receiptJson(')),ctx);
 await ctx.refreshBridgePulse();assert.equal($('#bridgePulse').dataset.state,'active');assert.deepEqual(path,['disp','dev','monitor-health.json']);
 ctx.savedDirectoryHandle=null;await ctx.refreshBridgePulse();assert.equal($('#bridgePulse').dataset.state,'folder');
});

test('Monthly confirmations and dispatch are restricted to TM even with validated QTM and FP files',async()=>{
 const month='2026-08',po='1000000002',ref='DEMO/CS002';
 const x={expected:month,period:month,po,reference:ref,status:'ok',controlValidated:true,controlPersisted:true,controlPath:'08/A.xlsx',controlRevision:'v',controlSourceHash:'a'};
 const controls={},$=id=>controls[id]??={value:''};
 $('#mailMonth').value=month;$('#mailPO').value=po;$('#mailCS').value=ref;
 $('#dlDialog').open=true;$('#dlDialog').dataset={dlTab:'mail'};
 const contract={po,ref,type:'QTM'};
 const dir={},folder={queryPermission:async()=>'granted',entries:()=>[['A-signed.pdf',{kind:'file',getFile:async()=>({})}]]};
 const ctx=vm.createContext({$,deliveryKind:'TM',tmCollection:(m,cs)=>({groups:cs.map(c=>({po,ref,expected:1,validated:1,rows:[{validated:true,active:[x],files:[x]}]}))}),roster:[],contractDate1904:false,contractDetails:[contract],dispText:it=>it,
  results:[x,{...x,po:'Other'},{...x,expected:'2026-07'},{...x,manualExclusion:{active:true}}],
  savedDirectoryHandle:dir,pdfTrackingFolder:folder,pdfTrackingBusy:false,
  controlStore:{readPdfConfirmations:async()=>({})},verifyActivityReport:async()=>{},currentSignature:async()=>true,workbookHash:async()=>'hash'});
 const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 vm.runInContext(part('function deliveryGroups(','async function deliveryRows(')+part('function pdfTrackingScope(','function renderPdfTracking(')+
 part('function deliveryDialogState(','function openDeliveryDialog(')+part('async function verifyTMDocumentReadiness(','var financialHistoryCache=')+part('function financialDocuments(','function financialHistoryTimestamp('),ctx);
 for(const type of ['QTM','FP','']){
  contract.type=type;
  assert.equal(ctx.pdfTrackingScope().g,undefined);
  await assert.rejects(ctx.verifyTMDocumentReadiness(month,po,ref),/Verifica prima/);
 }
 contract.type='TM';
 const {g,key}=ctx.pdfTrackingScope();
 assert.equal(g.expected,1);assert.equal(g.validated,1);assert.equal(g.rows[0].active[0],x);
 ctx.deliveryDialogState({g,plan:{draft:{}}});
 for(const id of ['#dlToLog','#dlHistoryTab','#dlLogFields'])assert.equal($(id).hidden,false);
 const row={x,signed:true,pdf:{handle:{name:'A-signed.pdf'},hash:'hash'},autoProof:{checkedAt:'date',dispId:'123'}};
 ctx.pdfTrackingSnapshot={key,directory:dir,rows:[row]};
 await ctx.verifyTMDocumentReadiness(month,po,ref);
 assert.equal(ctx.financialDocuments({rows:[{x}]},ctx.pdfTrackingSnapshot)[0].autoDev.dispId,'123');
 ctx.workbookHash=async()=>'changed';
 await assert.rejects(ctx.verifyTMDocumentReadiness(month,po,ref),/modificati/);
 ctx.deliveryKind='FP';assert.equal(ctx.pdfTrackingScope().g,undefined);
 await assert.rejects(ctx.verifyTMDocumentReadiness(month,po,ref),/Verifica prima/);
});

test('Monthly PO filters and automatic checks require an unambiguous TM match by PO and CS',()=>{
 const ctx=vm.createContext({contractDetails:[],results:[{po:'1',reference:'A',expected:'2026-08'}],tmCollection:(m,list)=>({groups:list.map(c=>({...c,rows:[]}))}),roster:[],contractDate1904:false,dispText:(it,en)=>en,esc:String});
 const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 vm.runInContext(part('function deliveryGroups(','async function deliveryRows(')+part('function deliveryTimesheetFiles(','async function loadPdfConfirmationArchive(')+part('function deliveryTypeBadge(','function deliveryCounts('),ctx);
 const groups=()=>ctx.deliveryGroups('2026-08');
 const item={po:'1',ref:'A',type:' tm '};
 ctx.contractDetails.push({po:'1',ref:'B',type:'FP'},{po:'2',ref:'A',type:'QTM'});
 assert.equal(groups().length,0);
 ctx.contractDetails.push(item);
 assert.equal(groups().length,1);assert.equal(ctx.deliveryTimesheetFiles().length,1);
 assert.match(ctx.deliveryTypeBadge(groups()[0]),/>TM<\/b>/);
 ctx.contractDetails.push({...item,type:'QTM'});
 assert.equal(ctx.deliveryCatalog(ctx.contractDetails).unclassified,2);
 assert.equal(groups().length,0);assert.equal(ctx.deliveryTimesheetFiles().length,0);
 assert.ok(html.includes("$('#dlContext').innerHTML=deliveryTypeBadge(card.g)"));
});
test('QTM and FP lists work without timesheets and FP follows contract end dates',()=>{
 const ctx=vm.createContext({txt:x=>String(x??'').trim()});
 const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 vm.runInContext(part('function deliveryCatalog(','function renderDeliveryRegister(')+part('function calendarDate(','function calendarFromRows(')+html.split('\n').find(l=>l.startsWith('function contractInputDate(')),ctx);
 const contracts=[{po:'1',ref:'A',type:'qtm',status:'ACTIVE'},{po:'1',ref:'B',type:' FP ',to:'2027-01-01'},{po:'2',ref:'A',type:'FP',to:'31/08/2026'},{po:'3',ref:'C',type:'FP',to:'bad'},{po:'4',ref:'D',type:'other'}];
 const c=ctx.deliveryCatalog(contracts);
 assert.equal(c.unclassified,1);assert.equal(c.QTM.length,1);assert.equal(c.TM.length,0);
 const fp=ctx.deliveryRegisterRows('FP',c.FP,'',false);
 assert.equal(fp.map(r=>r.c.po).join(','),'2,1,3');
 assert.equal(fp[0].to,'2026-08-31');assert.equal(fp[2].to,'');
 assert.equal(ctx.deliveryRegisterRows('FP',c.FP,'B',false)[0].c.po,'1');
});
