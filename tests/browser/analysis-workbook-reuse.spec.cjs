const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');

test('analysis opens each timesheet once and reads a changed master again',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});

 const report=await page.evaluate(async()=>{
  const opens=[];
  const openWorkbook=workbook;
  workbook=(file,...options)=>{
   opens.push(file.name);
   return openWorkbook(file,...options);
  };
  const masterName=savedMasterHandle.name;
  const snapshot=()=>results.map(r=>({file:r.file,signature:r.controlSignature,status:r.status}));
  const before=snapshot();

  await runAnalysis();
  const after=snapshot();
  const reused=[...opens];

  const master=await savedMasterHandle.getFile();
  const get=await unzip(master);
  const book=await openWorkbook(master);
  const sheet=book.sheets.find(s=>s.name==='Contracts');
  const changed=(await get(sheet.path)).replace('Synthetic contract','Updated synthetic contract');
  const replacement=await replaceZipFile(master,sheet.path,changed);
  const writer=await savedMasterHandle.createWritable();
  await writer.write(replacement);
  await writer.close();

  opens.length=0;
  await runAnalysis();
  return {before,after,reused,updated:[...opens],masterName,title:contractDetails[0].title};
 });

 expect(report.before).toHaveLength(2);
 expect(report.after).toEqual(report.before);
 expect(report.reused).toHaveLength(report.before.length);
 expect(report.reused).not.toContain(report.masterName);
 expect(report.updated.filter(name=>name===report.masterName)).toHaveLength(1);
 expect(report.title).toBe('Updated synthetic contract');
 await expect(page.locator('#logEntries')).toContainText('Timesheet reading and checks');
 await expect(page.locator('#logEntries')).toContainText('Control archive verification and save');
});


test('Analyze logs one timing summary for a completed run and for an early exit',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});

 const analyze=async()=>{
  await page.locator('#quickAnalyze').click();
  await page.locator('#closeAnalysisDialog').click();
 };
 const timings=page.locator('#logEntries .log-message').filter({hasText:'Analysis timings ('});

 await analyze();
 await expect(timings).toHaveCount(1);
 await expect(timings).toContainText(/Analysis timings \(completed\) · Total: \d+\.\d{2} s · Files found: 2/);
 for(const phase of ['Permissions and source access','Timesheet folder scan','Contracts workbook',
  'Timesheet reading and checks','Duplicates and control preparation',
  'Control archive verification and save','Display results']){
  await expect(timings).toContainText(phase+': ');
 }

 await page.evaluate(()=>{savedMasterHandle=null;});
 await analyze();
 await expect(timings).toHaveCount(1);
 await expect(timings).toContainText(/Analysis timings \(stopped\) · Total: \d+\.\d{2} s · Files found: 0/);
 await expect(timings).toContainText('Permissions and source access: ');
});

test('the analysis window closes automatically after completion and keeps early errors visible',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await page.clock.install();

 const dialog=page.locator('#analysisDialog');
 const close=page.locator('#closeAnalysisDialog');
 await page.locator('#quickAnalyze').click();
 await expect(close).toBeEnabled();
 await expect(dialog).toBeVisible();
 await page.clock.fastForward(3000);
 await expect(dialog).toBeHidden();
 await expect(page.locator('#filesView')).toBeVisible();

 await page.evaluate(()=>{savedMasterHandle=null;});
 await page.locator('#quickAnalyze').click();
 await expect(close).toBeEnabled();
 await page.clock.fastForward(3000);
 await expect(dialog).toBeVisible();
 await close.click();
 await expect(dialog).toBeHidden();
});

test('saved validation survives an unrelated master edit, and closed months can be reread explicitly',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await openPage(page,'timesheets');
 await expect(page.locator('#closeMonth')).toBeHidden();

 for(let i=0;i<2;i++){
  await page.locator('#rows button[data-i]').nth(i).click();
  await page.locator('#validateTimesheet').click();
 await page.locator('#choiceManual').click();
  await expect(page.locator('#browserPdf')).toBeEnabled();
  await page.locator('#timesheetBack').click();
 }

 const archivedTaskChecks=await page.evaluate(async()=>Promise.all(results.map(async row=>{
  const saved=await controlStore.readControl(savedDirectoryHandle,row.controlPath);
  return [row.controlEvaluation.checks.find(check=>check.id==='tasks')?.automatic,
    saved.data.checks.some(check=>check.id==='tasks')];
 })));
 expect(archivedTaskChecks).toEqual([['OK',false],['OK',false]]);

 const result=await page.evaluate(async()=>{
  const prior=results.map(row=>row.controlRevision);
  const master=await savedMasterHandle.getFile();
  const book=await workbook(master);
  const sheet=book.sheets.find(sheet=>sheet.name==='Contracts');
  const read=await unzip(master);
  const payload=await read(sheet.path);
  const changed=payload.replace('Synthetic contract','Edited synthetic contract');
  const writer=await savedMasterHandle.createWritable();
  await writer.write(await replaceZipFile(master,sheet.path,changed));
  await writer.close();
  await runAnalysis();
  return {prior,current:results.map(row=>row.controlRevision),validated:results.map(row=>row.controlValidated),
   title:contractDetails[0].title};
 });
 expect(result.title).toBe('Edited synthetic contract');
 expect(result.validated).toEqual([true,true]);
 expect(result.current).toEqual(result.prior);

 page.on('dialog',dialog=>dialog.accept());
 await page.locator('#closeMonth').click();
 await expect(page.locator('#monthClosureStatus')).toContainText('Mese chiuso');
 const cached=await page.evaluate(async()=>{
  results=[];
  await runAnalysis();
  return results.map(row=>[row.closedMonth,row.controlValidated,calculateCost(row,roster).cost]);
 });
 expect(cached).toHaveLength(2);
 expect(cached.every(([month,validated,cost])=>month==='2026-10'&&validated&&cost>0)).toBe(true);
 await expect(page.locator('#logEntries')).toContainText('Closed month skipped: 2026-10');

 await page.locator('#rows button[data-i]').first().click();
 await expect(page.locator('#timesheetDetailStatus')).toHaveText('Validato');
 await page.locator('#detailsTab').click();
 await expect(page.locator('#previewGrid table')).toBeVisible();
 await page.locator('#timesheetBack').click();

 await page.evaluate(async()=>{
  const closure=(await controlStore.readMonthClosures(savedDirectoryHandle)).current['10'];
  const handle=await openClosedMonthFile(closure.rows[0].controlPath);
  const file=await handle.getFile();
  const book=await workbook(file);
  const sheet=book.sheets[0];
  const read=await unzip(file);
  const writer=await handle.createWritable();
  await writer.write(await replaceZipFile(file,sheet.path,(await read(sheet.path))+'\n'));
  await writer.close();
 });
 await openPage(page,'settings');
 await page.locator('#runAll').click();
 await expect(page.locator('#closeAnalysisDialog')).toBeEnabled();
 await page.locator('#closeAnalysisDialog').click();
 const reopened=await page.evaluate(async()=>({
  validated:results.filter(row=>row.controlValidated).length,
  closed:Object.keys((await controlStore.readMonthClosures(savedDirectoryHandle)).saved)
 }));
 expect(reopened).toEqual({validated:1,closed:[]});
 await expect(page.locator('#logEntries')).toContainText('Month reopened after reanalysis: 2026-10');
});

test('archive failure leaves analyzed months available for review',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await page.evaluate(async()=>{
  const begin=controlStore.beginAnalysis;
  controlStore.beginAnalysis=async(...args)=>{
   const session=await begin(...args);
   session.batch.commit=async()=>{throw new DOMException('Stale snapshot','InvalidStateError')};
   return session;
  };
  document.querySelector('#viewMonth').replaceChildren();
  await runAnalysis();
 });
 await expect(page.locator('#analysisNotice')).toContainText('Stale snapshot');
 await expect(page.locator('#viewMonth')).toHaveValue('2026-10');
 await expect(page.locator('#rows tr')).toHaveCount(2);
 expect(await page.evaluate(()=>results.every(r=>!r.controlValidated&&!r.controlPersisted))).toBe(true);
});
