import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const code=(first,last)=>html.slice(html.indexOf(first),html.indexOf(last,html.indexOf(first)));
test('Config defaults, two-digit Excel path and multiple skip prefixes',async()=>{
  const fields={deliveryBasePath:{value:'previous',dataset:{}},skipPrefix:{value:'SKIP',dataset:{}},mailRecipient:{value:'',dataset:{}}};
  const globals={$:id=>fields[id.slice(1)],txt:v=>String(v||'').trim(),updateDeliveryPath(){}};
  vm.createContext(globals);
  vm.runInContext(code('async function loadDeliveryConfig','async function loadMaster(')+code('function deliveryMonthPath','function updateDeliveryPath')+code('function isExcludedFolder','async function collectDirectory'),globals);
  const rows=[['Drive','\\\\server\\team\\2026'],['Skip','SKIP;_;'],['Delivery_FO','fo@example.invalid']];
  const cells=new Map(rows.flatMap((r,i)=>r.map((v,j)=>[i+','+j,v])));
  await globals.loadDeliveryConfig({sheets:[{name:'Config'}],read:async()=>({cells,get:(i,j)=>cells.get(i+','+j)})});
  assert.equal(fields.mailRecipient.value,'fo@example.invalid');
  assert.equal(globals.deliveryMonthPath(fields.deliveryBasePath.value,'2026-01'),'\\\\server\\team\\2026\\01');
  assert.equal(globals.isExcludedFolder('_draft',fields.skipPrefix.value),true);
  assert.equal(globals.isExcludedFolder('skip_old',fields.skipPrefix.value),true);
  assert.equal(globals.isExcludedFolder('11',fields.skipPrefix.value),false);
  await globals.loadDeliveryConfig({sheets:[]});
  assert.equal(fields.deliveryBasePath.value,'previous');
  assert.equal(fields.mailRecipient.value,'');
});
test('folder scan reads only workbooks at the month root',async()=>{
  const globals={logActivity(){}};
  vm.createContext(globals);
  vm.runInContext(code('function isExcludedFolder','return found}')+'return found}',globals);
  const x={kind:'file',getFile:async()=>({name:'one.xlsx'})};
  const nested={kind:'directory',entries(){throw Error('nested folders must not be opened')}};
  const month={kind:'directory',entries:()=>[['one.xlsx',x],['~$one.xlsx',x],['PDF',nested],['_backup',nested]]};
  const root={name:'2026',entries:()=>[['01',month],['SKIP_old',nested]]};
  const rows=await globals.collectDirectory(root,'SKIP;_;');
  assert.deepEqual(Array.from(rows,r=>r.path),['2026/01/one.xlsx']);
});

test('configured Drive starts normal analysis once the chosen directory is available',async()=>{
  let runs=0,permission='granted';
  const directory={name:'2026',queryPermission:async()=>permission,isSameEntry:async other=>directory===other};
  const progress={};
  const state={
    savedDirectoryHandle:directory,masterLoaded:true,loadedWorkbookHash:'hash',pendingMasterReads:0,
    analysisRunning:false,activateMaster:async()=>{},translateText:text=>text,storedHandle:async()=>{},
    handleStatus(){},$:id=>id==='#run'?{click(){runs++}}:progress
  };
  vm.createContext(state);
  vm.runInContext(code('let workbookDrive=','async function activateMaster(source)'),state);
  const evaluate=source=>vm.runInContext(source,state);
  await evaluate("openAnalysisWorkbook({})");
  assert.equal(runs,0);
  await evaluate("workbookDrive='//first/team/2026';openAnalysisWorkbook({})");
  assert.match(progress.textContent,/first\/team\/2026/);
  assert.equal(runs,0);
  await evaluate('selectedAnnualFolder=savedDirectoryHandle;resumeDriveAnalysis()');
  assert.equal(runs,1);
  await evaluate('resumeDriveAnalysis()');
  assert.equal(runs,1);
  permission='prompt';
  await evaluate('openAnalysisWorkbook({})');
  assert.equal(runs,1);
  permission='granted';
  await evaluate('resumeDriveAnalysis()');
  assert.equal(runs,2);
  await evaluate("workbookDrive='//other/team/2026';openAnalysisWorkbook({})");
  assert.equal(runs,2);
});

test('Delivery resolves verified automatic and manual PDF locations without requiring Drive',async()=>{
 const root={name:'FY2026'},fields={},$=id=>fields[id]??={value:'',checkValidity:()=>true};
 const month='2026-08',g={po:'101',ref:'CS1',expected:1,validated:1};
 $('#mailMonth').value=month;$('#mailCS').value=g.ref;$('#mailPO').value=g.po;
 $('#mailRecipient').value='fo@example.invalid';
 const folder={root,parts:['08','Delivery','101']},scope={rows:[{x:{profile:'BA',person:'Demo',ns:2,os:3},entry:{rateNS:30,rateOS:40},cost:180}],invalid:[],excluded:[]};
 const card={g,path:folder.parts.join('/'),rows:['MAR-signed.pdf','TS-signed.pdf'].map(name=>({pdf:{name,state:'ready'}}))};
 let checks=0;
 const ctx=vm.createContext({$,pdfTrackingScope:()=>({g:{deliveryType:"TM"}}),savedDirectoryHandle:root,currentDeliveryFolder:()=>folder,financeScope:()=>scope,financialDeliveryKey:JSON.stringify,
  financialHistoryCache:null,contractDetails:[],dispText:it=>it,displayPeriod:m=>m,activityReport:{name:'MAR-signed.pdf'},contractDate1904:false,
  results:[],roster:[],tmCollection:()=>({groups:[]}),clearFinanceDraft(){ctx.financeDraft=null},verifyFinanceScope(){},verifyTMDocumentReadiness(){checks++}});
 vm.runInContext(code('function deliveryMonthPath','function updateDeliveryPath')+code('var annualBridgePaths','async function verifyActivityReport')+
  code('function financeMessage(','async function verifyFinanceScope(')+code('function poMailPlan(','function poDraftMarkup(')+
  code("$('#prepareFinanceMail').onclick=","$('#openFinanceMail').onclick="),ctx);
 ctx.planDelivery(card,month,root);
 assert.equal(card.plan.draft.pdfLocation,'FY2026/08/Delivery/101');
 assert.equal(card.plan.draft.location,'FY2026/08');
 await $('#prepareFinanceMail').onclick();
 assert.equal(ctx.financeDraft.body,card.plan.draft.body);
 assert.equal(checks,1);
 const unc='\\\\server\\team\\FY2026';
 const read=path=>ctx.readBridgePath({getFileHandle:async name=>{
  assert.equal(name,'annual-path.json');
  return {getFile:async()=>new Blob([JSON.stringify({name:'FY2026',path,version:1,environment:'DEV'})])};
 }},root);
 for(const invalid of ['FY2026','C:\\other','../FY2026','C:\\..\\FY2026','https://server/FY2026'])assert.equal(await read(invalid),'');
 assert.equal(await read(unc),unc);
 assert.equal(await read('S:\\Contracts\\FY2026'),'S:\\Contracts\\FY2026');
 ctx.annualBridgePaths.set(root,unc);
 ctx.planDelivery(card,month,root);
 assert.equal(card.plan.draft.location,unc+'\\08');
 assert.equal(card.plan.draft.pdfLocation,unc+'\\08\\Delivery\\101');
 assert.equal(card.plan.draft.reportPath,unc+'\\08\\Delivery\\101\\MAR-signed.pdf');
 assert.ok(card.plan.draft.body.includes('\n• Demo | NS: 2.00 h'));
 assert.equal(ctx.sharedPdfPath(),card.plan.draft.pdfLocation);
 assert.equal(ctx.financePaths(month,{name:'FY2026'},folder.parts).relative,true);
 $('#deliveryBasePath').value='T:\\FY2026';
 assert.equal(ctx.sharedPdfPath(),'T:\\FY2026\\08\\Delivery\\101');
 $('#deliveryBasePath').value='';
 ctx.annualBridgePaths.delete(root);

 folder.parts=['08','PDF'];
 card.rows.forEach(r=>r.pdf.manual=true);
 ctx.planDelivery(card,month,root);
 await $('#prepareFinanceMail').onclick();
 assert.equal(checks,2);
 assert.equal(ctx.financeDraft.body,card.plan.draft.body);
 assert.equal(ctx.financeDraft.reportPath,'FY2026/08/PDF/MAR-signed.pdf');
 $('#mailLocation').value='\\\\server\\team\\2026\\08';
 assert.equal(ctx.sharedPdfPath(),'\\\\server\\team\\2026\\08\\PDF');
 $('#mailLocation').value='https://example.invalid/share?month=08';
 assert.equal(ctx.sharedPdfPath(),'FY2026/08/PDF');
 $('#deliveryBasePath').value='Z:\\2026\\';
 assert.equal(ctx.sharedPdfPath(),'Z:\\2026\\08\\PDF');
 ctx.currentDeliveryFolder=()=>null;
 await $('#prepareFinanceMail').onclick();
 assert.equal(ctx.financeDraft,null);
});

