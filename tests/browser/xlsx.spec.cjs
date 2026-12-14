const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const root=path.join(__dirname,'..','fixtures','generated');
test.beforeEach(async({page})=>{
 await page.goto('/');
 await expect(page.locator('#overviewView')).toBeVisible();
});
test('real browser parses Standard and V2 XLSX with cached formulas',async({page})=>{
 await page.evaluate(async()=>{
  const master=new File([await (await fetch('/tests/fixtures/generated/master.xlsx')).arrayBuffer()],'master.xlsx');
  await loadMaster(master);
 });
 for(const [name,format,person] of [['standard.xlsx','Standard','Demo Standard'],['v2.xlsx','V2','Demo Vtwo']]){
  const parsed=await page.evaluate(async name=>{
   const file=new File([await(await fetch('/tests/fixtures/generated/2026/10/demo/'+name)).arrayBuffer()],name);
   const r=await parseTS(file,'2026-10');r.sourceFile=file;
   const {facts,extraHours}=await buildControlFacts(r,readControlConfiguration());
   const result=evaluateTimesheetControls(facts);
   return {format:r.format,person:r.person,period:r.period,os:r.os,ns:r.ns,status:r.status,valid:result.valid,checks:result.checks,extraHours};
  },name);
  expect(parsed).toMatchObject({format,person,period:'2026-10',os:8.5,ns:5,status:'ok',valid:true,extraHours:false});
 }
});
test('reports missing descriptions in the detected task column and opens the cell in preview',async({page})=>{
 const facts=await page.evaluate(async()=>{
  const file=new File([await(await fetch('/tests/fixtures/generated/missing-task.xlsx')).arrayBuffer()],'missing-task.xlsx');
  const r=await parseTS(file,'2026-10');
  r.sourceFile=file;
  await prepareTimesheetControl(r,readControlConfiguration(),false);
  await openTimesheetDetail(r);
  return r.controlFacts.missingTaskCells;
 });
 expect(facts).toEqual(['L12','L14']);
 await page.locator('#issuesTab').click();
 await page.locator('#timesheetIssues button[data-cell="L12"]').click();
 await expect(page.locator('[data-preview-row="11"][data-preview-col="11"]')).toHaveClass(/preview-target/);
});
test('wrong month, missing cached value and malformed XLSX are detected',async({page})=>{
 const cases=await page.evaluate(async()=>{
  const output={};
  for(const name of ['wrong-month.xlsx','missing-cache.xlsx','bad.xlsx']){
   const file=new File([await(await fetch('/tests/fixtures/generated/'+name)).arrayBuffer()],name);
   const r=await parseTS(file,'2026-10');r.sourceFile=file;
   const {facts}=await buildControlFacts(r,readControlConfiguration());
   output[name]={status:r.status,checks:evaluateTimesheetControls(facts).checks};
  }
  return output;
 });
 expect(cases['wrong-month.xlsx'].checks.find(x=>x.id==='month').automatic).toBe('Anomalo');
 expect(cases['missing-cache.xlsx'].checks.find(x=>x.id==='formulas').automatic).toBe('Anomalo');
 expect(cases['bad.xlsx'].status).toBe('error');
});
test('native file input fallback analyses only monthly root workbooks',async({page},testInfo)=>{
 const fs=require('node:fs/promises'),year=testInfo.outputPath('2026'),month=path.join(year,'10');
 await fs.mkdir(path.join(month,'archive'),{recursive:true});
 for(const name of ['standard.xlsx','v2.xlsx'])await fs.copyFile(path.join(root,'2026','10','demo',name),path.join(month,name));
 await fs.copyFile(path.join(month,'standard.xlsx'),path.join(month,'archive','old.xlsx'));
 await openPage(page,'settings');
 await page.locator('#master').setInputFiles(path.join(root,'master.xlsx'));
 await expect(page.locator('#masterState')).toHaveAttribute('data-state','valid');
 await page.locator('#yearFolder').setInputFiles(year);
 await page.locator('#run').click();
 await expect(page.locator('#closeAnalysisDialog')).toBeEnabled({timeout:30000});
 await page.locator('#closeAnalysisDialog').click();
 await expect(page.locator('#filesView')).toBeVisible();
 await expect(page.locator('#rows tr')).toHaveCount(2);
 await page.locator('#rows button[data-i]').first().click();
 await expect(page.locator('#timesheetDetailView')).toBeVisible();
 await expect(page.locator('#browserPdf')).toBeDisabled();
 await page.screenshot({path:'test-results/timesheet-detail.png',fullPage:true});
});
test('main navigation renders without page errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [route,id] of [['overview','overviewView'],['contracts','contractsView'],['profiles','profilesView'],['timesheets','filesView'],['delivery','deliveryView'],['calendar','epCalendarView'],['consumption','costView'],['settings','settingsView'],['log','activityLog'],['guide','guideView']]){
  await openPage(page,route);
  await expect(page.locator('#'+id)).toBeVisible();
 }
 expect(errors).toEqual([]);
});

test('workbook reread keeps numeric FA cents and assigns a mismatched CS only for a unique PO',async({page})=>{
 const result=await page.evaluate(async()=>{
  const file=new File([await (await fetch('/tests/fixtures/generated/master.xlsx')).arrayBuffer()],'master.xlsx');
  const book=await workbook(file),get=await unzip(file);
  const rosterPath=book.sheets.find(s=>s.name==='Persone e tariffe PO').path;
  const faPath=book.sheets.find(s=>s.name==='CSM FA Distribution').path;
  const source=await replaceZipEntries(file,new Map([
    [rosterPath,(await get(rosterPath)).replace('>DEMO/CS001<','>DEMO/LEGACY<')],
    [faPath,(await get(faPath)).replace('<v>60000</v>','<v>59999.99999999999</v>')]
  ]));
  await loadMaster(source);
  const unique={ref:roster[0].ref,sourceRef:roster[0].rosterRef,cents:faData.allocations[0]?.cents,error:faData.error};
  const contractPath=book.sheets.find(s=>s.name==='Contracts').path;
  const contractXml=await get(contractPath);
  const duplicate=contractXml.match(/<row r="2">.*?<\/row>/)[0]
    .replace(/([A-Z]|r=")2"/g,(match,prefix)=>prefix+'3"').replace('>DEMO/CS001<','>DEMO/CS002<');
  await loadMaster(await replaceZipFile(source,contractPath,contractXml.replace('</sheetData>',duplicate+'</sheetData>')));
  return {unique,ambiguous:roster.map(row=>row.ref)};
 });
 expect(result).toEqual({unique:{ref:'DEMO/CS001',sourceRef:'DEMO/LEGACY',cents:6000000,error:''},ambiguous:['DEMO/LEGACY','DEMO/CS001']});
});

test('saving FA through a real browser file handle preserves other worksheets and formula caches',async({page})=>{
 const result=await page.evaluate(async()=>{
  const file=await (await fetch('/tests/fixtures/generated/master.xlsx')).blob();
  const book=await workbook(file),get=await unzip(file);
  const contract=book.sheets.find(s=>s.name==='Contracts');
  const xmlWithFormula=(await get(contract.path)).replace('<v>100000</v>','<f>2*50000</f><v>100000</v>');
  const source=await replaceZipFile(file,contract.path,xmlWithFormula);
  const root=await navigator.storage.getDirectory();
  const handle=await root.getFileHandle('roundtrip.xlsx',{create:true});
  const writer=await handle.createWritable();
  await writer.write(source);
  await writer.close();
  savedMasterHandle=handle;
  await activateMaster(handle);
  const allocations=faData.allocations.map((row,index)=>({...row,cents:row.cents+(index===0?-25:25)}));
  await commitWorkbook(handle,loadedWorkbookHash,await writeFaMaster(loadedWorkbookSnapshot,'allocations',allocations));
  const saved=await handle.getFile(),reopened=await workbook(saved);
  const data=await reopened.read(reopened.sheets.find(s=>s.name==='Contracts'));
  return {
    sheets:reopened.sheets.map(s=>s.name),
    unchanged:(await (await unzip(saved))(contract.path))===xmlWithFormula,
    formula:data.hasFormula(1,6),budget:data.get(1,6),
    cents:(await readFaMaster(reopened)).allocations.map(row=>row.cents)
  };
 });
 expect(result).toEqual({sheets:['Calendar','Contracts','Persone e tariffe PO','CSM FA Budget','CSM FA Distribution'],
  unchanged:true,formula:true,budget:'100000',cents:[5999975,4000025]});
});

test('labelled hyphenated reference selects the detailed PO and builds daily checks',async({page})=>{
 const actual=await page.evaluate(async()=>{
  const file=new File([await(await fetch('/tests/fixtures/generated/hyphenated.xlsx')).arrayBuffer()],'hyphenated.xlsx');
  const r=await parseTS(file,'2026-10');
  r.sourceFile=file;
  const {facts}=await buildControlFacts(r,readControlConfiguration());
  return [r.po,r.reference,r.person,r.total,facts.days.length];
 });
 expect(actual.slice(0,4)).toEqual(['1000000001','DEMO-CS001','Demo Vtwo',13.5]);
 expect(actual[4]).toBeGreaterThan(0);
});

test('reading and editing an existing roster resource ignores its numbered PO worksheet',async({page})=>{
 const result=await page.evaluate(async()=>{
   const base=await (await fetch('/tests/fixtures/generated/master.xlsx')).blob();
   const po='1000000001';
   const source=await writeMasterSheet(base,po,['Balance','Profile','Person','','Site','Rate','Hours'],[[999,'DEV','Demo Standard','','NS',999,999]]);
   const poPath=(await workbook(source)).sheets.find(sheet=>sheet.name===po).path;
   const before=await (await unzip(source))(poPath);
   const open=workbook;
   workbook=async(...args)=>{
     const book=await open(...args),read=book.read;
     book.read=sheet=>{
       if(sheet.name===po)throw Error('Read numbered PO worksheet');
       return read(sheet);
     };
     return book;
   };
   try{
     await loadMaster(source);
     const original=roster[0],initial=original.maxNS;
     const saved=await saveResourceWorkbook(source,original,{...original,maxNS:60,maxOS:0,rateNS:70});
     await loadMaster(saved);
     const after=await (await unzip(saved))(poPath);
     return {initial,hours:[roster[0].maxNS,roster[0].maxOS],rate:roster[0].rateNS,preserved:before===after};
   }finally{workbook=open}
 });
 expect(result).toEqual({initial:null,hours:[60,0],rate:70,preserved:true});
});
