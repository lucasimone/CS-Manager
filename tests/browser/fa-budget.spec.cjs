const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');

test('annual FA budgets and new PRJ allocations persist in the master workbook',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 const text=(year,appropriation)=>[
   ['FA','Heading','Appropriations','CC','FiscalYear'],
   ['DEMO-FA-1','Synthetic FA','€'+appropriation,'CC-100',year],
   ['DEMO-FA-2','Synthetic FA two','€10.000,00','CC-200',year]
 ].map(row=>row.join('\t')).join('\n');
 const budgetPage=page.locator('[data-page="faBudget"]');
 await openPage(page,'faBudget');
 await page.locator('#faBudgetImport summary').click();
 const importYear=async(year,appropriation)=>{
   await page.locator('#faImportPaste').fill(text(year,appropriation));
   await page.locator('#faImportSubmit').click();
   await expect(page.locator('#faImportStatus')).toHaveText('Stanziamenti FA salvati nel file Excel.');
 };
 await importYear('2026','150.000,00');
 await page.locator('#faImportPaste').clear();
 await page.evaluate(async()=>{
   const source=await writeFaMaster(await savedMasterHandle.getFile(),'budget',[
     {year:'2027',fa:'DEMO-FA-1',cc:'CC-100',heading:'Synthetic FA',cents:20000000},
     {year:'2027',fa:'DEMO-FA-2',cc:'CC-200',heading:'Synthetic FA two',cents:1000000}
   ]);
   const files=new DataTransfer();
   files.items.add(new File([source],'fa-source.xlsx'));
   const input=document.querySelector('#faImportFile');
   input.files=files.files;
   input.dispatchEvent(new Event('change',{bubbles:true}));
 });
 await page.locator('#faImportSheet').selectOption('CSM FA Budget');
 await page.locator('#faImportSubmit').click();
 await expect(page.locator('#faImportStatus')).toHaveText('Stanziamenti FA salvati nel file Excel.');
 const firstFA=page.locator('#faBudgetRows tr').filter({hasText:'DEMO-FA-1'});
 await expect(firstFA).toContainText('200.000,00');
 await page.locator('#faBudgetYear').selectOption('2026');
 await expect(firstFA).toContainText('150.000,00');

 await openPage(page,'contracts');
 await page.locator('#newContract').click();
 await page.locator('#editType').fill('PRJ');
 await page.locator('#editRef').fill('DEMO-CS-FA');
 await page.locator('#editBudget').fill('100000');
 await page.locator('#saveContract').click();
 await expect(page.locator('#contractSaveNotice')).toBeVisible();
 const prj=page.locator('#contractRows tr').filter({hasText:'DEMO-CS-FA'});
 await prj.locator('[data-contract-row]').click();
 await page.locator('#contractFundingTab').click();
 await page.locator('#editFaFunding').click();
 const row=page.locator('.fa-editor-row').first();
 await row.locator('[data-fa-year]').selectOption('2026');
 await row.locator('[data-fa-code]').selectOption({label:'DEMO-FA-1 · CC-100 · Synthetic FA'});
 await row.locator('[data-fa-amount]').fill('150.001,00');
 await page.locator('#saveFaFunding').click();
 await expect(page.locator('#faFundingError')).toContainText('Disponibilità insufficiente');
 await row.locator('[data-fa-amount]').fill('42.000,00');
 await expect(page.locator('#faEditorTotals')).toContainText('58.000,00');
 await page.locator('#saveFaFunding').click();
 await expect(page.locator('#faFundingError')).toContainText('deve essere uguale');
 await page.locator('#faAddRow').click();
 const last=page.locator('.fa-editor-row').last();
 await last.locator('[data-fa-year]').selectOption('2026');
 await last.locator('[data-fa-code]').selectOption({label:'DEMO-FA-ARC · DEMO-CC-SERVICES · Archives'});
 await last.locator('[data-fa-amount]').fill('58.000,00');
 await page.locator('#saveFaFunding').click();
 await expect(page.locator('#faFundingStatus')).toHaveText('Ripartizione FA salvata.');
 await expect(page.locator('#faContractReadRows')).toContainText('42.000,00');
 await page.locator('#contractStartEdit').click();
 await expect(page.locator('#editPO')).toHaveValue(/^TMP-/);
 await page.locator('#editPO').fill('0999000041');
 await page.locator('#saveContract').click();
 await expect(page.locator('#contractSaveNotice')).toBeVisible();
 await openPage(page,'faBudget');
 await firstFA.locator('[data-fa-usage]').click();
 await expect(page.locator('#faUsageView')).toBeVisible();
 await expect(page.locator('#faBudgetView')).toBeHidden();
 await expect(page.locator('#faUsageMetrics')).toContainText('108.000,00');
 await expect(page.locator('#faUsageRows tr')).toContainText('0999000041');
 await expect(page.locator('#faUsageRows [data-fa-contract]')).toHaveText('DEMO-CS-FA');
 await page.locator('#faUsageBack').click();
 await expect(firstFA.locator('[data-fa-usage]')).toBeFocused();
 await page.locator('#faBudgetCC').selectOption('CC-200');
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(1);
 await expect(firstFA).toHaveCount(0);

 const saved=await page.evaluate(async()=>{
   const file=await savedMasterHandle.getFile(),w=await workbook(file);
   return {names:w.sheets.map(x=>x.name),...(await readFaMaster(w))};
 });
 expect(saved.names).toEqual(expect.arrayContaining(['Contracts','CSM FA Budget','CSM FA Distribution']));
 expect(saved.budget.filter(row=>/^DEMO-FA-[12]$/.test(row.fa))).toHaveLength(4);
 expect(saved.allocations.filter(row=>row.ref==='DEMO-CS-FA')).toEqual([{year:'2026',fa:'DEMO-FA-1',cc:'CC-100',po:'0999000041',ref:'DEMO-CS-FA',cents:4200000},{year:'2026',fa:'DEMO-FA-ARC',cc:'DEMO-CC-SERVICES',po:'0999000041',ref:'DEMO-CS-FA',cents:5800000}]);
});

test('reads the FA and CS-Distribution sheets directly and shows only matched allocations in the balance',async({page})=>{
 await page.goto('/');
 const loaded=await page.evaluate(async()=>{
   const range=rows=>{
     const cells=new Map(rows.flatMap((row,r)=>row.map((value,c)=>[r+','+c,value])));
     return {cells,get:(row,col)=>cells.get(row+','+col)??''};
   };
   const faHeaders=['FA','Heading','Appropriations','CC','FiscalYear'];
   const distributionHeaders=['PO','FA','FA-Description',' Amount ','Fiscal Year'];
   const faRows=[['DEMO-FA','Example work',10000,'DEMO-CC',2026],['DEMO-FA','Example work',20000,'DEMO-CC',2027]];
   const distributions=[
     ['1000000001','DEMO-FA','Example work',3000,2026],
     ['1000000001','MISSING-FA','Missing example',1000,2026],
     ['1000000001','DEMO-FA','Example work','€4.000,00',2027],
     ['1000000001','','','€2.000,00',2027]
   ];
   const read=(budget,distributions)=>readFaMaster({
     sheets:[{name:'FA'},{name:'CS-Distribution'}],
     read:sheet=>range(sheet.name==='FA'?budget:distributions)
   });
   const budget=[faHeaders,[],...faRows];
   const missingColumn=await read([faHeaders.slice(0,-1),...faRows],[]);
   const missingYear=await read([faHeaders,[],faRows[0].slice(0,-1)],[]);
   const missingDistributionColumn=await read(budget,[distributionHeaders.slice(0,-1)]);
   const missingDistributionYear=await read(budget,[distributionHeaders,distributions[0].slice(0,-1)]);
   const invalidDistributionYear=await read(budget,[distributionHeaders,[...distributions[0].slice(0,-1),'unknown']]);
   faData=invalidDistributionYear;
   masterLoaded=true;
   showPage('faBudget');
   return {missingColumn,missingYear,invalidDistributionYear,missingDistributionColumn,missingDistributionYear,valid:await read(budget,[distributionHeaders,...distributions])};
 });
 expect(loaded.missingColumn.error).toBe('Colonna FiscalYear mancante in FA (riga 1).');
 expect(loaded.missingYear.error).toBe('Esercizio mancante o non valido in FA (riga 3).');
 expect(loaded.valid.error).toBe('');
 expect(loaded.missingDistributionColumn.error).toBe('Colonna FiscalYear mancante in CS-Distribution (riga 1).');
 expect(loaded.missingDistributionYear.error).toBe('Esercizio mancante o non valido in CS-Distribution (riga 2).');
 expect(loaded.invalidDistributionYear.error).toBe('Esercizio mancante o non valido in CS-Distribution (riga 2).');
 await expect(page.locator('#faBudgetEmpty')).toHaveText(loaded.invalidDistributionYear.error);
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(0);
 await page.evaluate(valid=>{
   faData=valid;
   contractDetails=[{po:'1000000001',ref:'DEMO/CS001',sheetRow:2,from:'2026-03-15',to:'2027-02-28'}];
   renderFaBudget();
 },loaded.valid);
 await expect(page.locator('#faBudgetYear')).toHaveValue('2027');
 const amounts=await page.evaluate(()=>{
   const euros=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
   return Object.fromEntries([1000,2000,3000,4000,7000,16000].map(value=>[value,euros.format(value)]));
 });
 const metrics=page.locator('#faBudgetMetrics strong');
 await expect(metrics.nth(1)).toContainText(amounts[4000]);
 await expect(metrics.nth(2)).toContainText(amounts[16000]);
 await page.locator('#faUnassigned summary').click();
 await expect(page.locator('#faUnassignedRows')).toContainText(amounts[2000]);
 await page.locator('#faBudgetYear').selectOption('2026');
 await expect(page.locator('#faUnassigned')).toBeHidden();
 await expect(metrics.nth(1)).toContainText(amounts[3000]);
 await expect(metrics.nth(2)).toContainText(amounts[7000]);
 await expect(metrics).toHaveCount(3);
 await expect(page.locator('#faUnmatched')).toContainText(amounts[1000]);
 await expect(page.locator('#faBudgetRows')).toContainText('Stanziamento FA non trovato');
 await page.locator('#faBudgetCC').selectOption('DEMO-CC');
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(1);
 await page.locator('#faBudgetRows [data-fa-usage]').click();
 await expect(page.locator('#faUsageRows')).toContainText('1000000001');
 await expect(page.locator('#faUsageRows [data-fa-contract]')).toHaveText('DEMO/CS001');
 await page.locator('#faUsageBack').click();
 await expect(page.locator('#faBudgetCC')).toHaveValue('DEMO-CC');
 await expect(page.locator('#faBudgetImport')).toBeHidden();
});

test('saves an app distribution over a native Excel distribution without counting it twice',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await page.evaluate(async()=>{
   const file=await savedMasterHandle.getFile(), get=await unzip(file);
   const part='xl/workbook.xml';
   const source=(await get(part)).replace('name="CSM FA Budget"','name="FA"')
     .replace('name="CSM FA Distribution"','name="CS-Distribution"');
   const workbook=await replaceZipFile(file,part,source);
   const writer=await savedMasterHandle.createWritable();
   await writer.write(workbook);
   await writer.close();
   await activateMaster(await savedMasterHandle.getFile());
 });
 await openPage(page,'contracts');
 await page.locator('#contractRows [data-contract-row]').first().click();
 await page.evaluate(()=>{
   editingContract.budget=100000.00000000001;
   const resources=roster.filter(row=>row.po===editingContract.po);
   for(const resource of resources)Object.assign(resource,{maxNS:1250,maxOS:0,appManaged:true,row:null});
   renderContractBudgetCheck(editingContract,resources);
 });
 await page.locator('#contractBudgetTab').click();
 await expect(page.locator('#contractBudgetCheck')).toContainText('Il costo previsto coincide con il budget.');
 await expect(page.locator('#contractBudgetCheck')).not.toContainText('foglio PO');
 await page.locator('#contractFundingTab').click();
 await page.locator('#editFaFunding').click();
 const amounts=page.locator('[data-fa-amount]');
 await amounts.first().fill('70000');
 await amounts.last().fill('30000');
 await page.locator('#saveFaFunding').click();
 await expect(page.locator('#faFundingStatus')).toHaveText('Ripartizione FA salvata.');
 const saved=await page.evaluate(async()=>{
   await activateMaster(await savedMasterHandle.getFile());
   return {source:faData.allocations.map(row=>row.cents),effective:currentFaView().allocations.map(row=>row.cents)};
 });
 expect(saved).toEqual({source:[6000000,4000000],effective:[7000000,3000000]});
 await page.setViewportSize({width:860,height:850});
 await openPage(page,'faBudget');
 const metrics=page.locator('#faBudgetMetrics strong');
 await expect(metrics).toHaveCount(3);
 expect(await metrics.evaluateAll(elements=>elements.every(element=>element.scrollWidth<=element.clientWidth))).toBe(true);
});

test('can download a valid edited allocation with a file-input workbook',async({page})=>{
 await page.goto('/');
 await openPage(page,'settings');
 const input=page.locator('#master');
 await input.setInputFiles(require('node:path').join(__dirname,'../fixtures/generated/master.xlsx'));
 await expect(page.locator('#masterState')).toHaveAttribute('data-state','valid');
 await openPage(page,'contracts');
 await page.locator('#contractRows [data-contract-row]').first().click();
 await page.locator('#contractFundingTab').click();
 await page.locator('#editFaFunding').click();
 const amounts=page.locator('[data-fa-amount]');
 await expect(page.locator('#saveFaFunding')).toHaveText('Scarica Excel aggiornato');
 await amounts.first().fill('45.000,00');
 await page.locator('#saveFaFunding').click();
 await expect(page.locator('#faFundingError')).toContainText('deve essere uguale');
 await expect(page.locator('#faEditorTotals')).toContainText('15.000,00');
 await page.locator('#faAddRow').click();
 const added=page.locator('.fa-editor-row').last();
 await added.locator('[data-fa-code]').selectOption({label:'DEMO-FA-ARC · DEMO-CC-SERVICES · Archives'});
 await added.locator('[data-fa-amount]').fill('15.000,00');
 await expect(page.locator('#faFundingError')).toBeEmpty();
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#saveFaFunding').click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('master-FA-updated.xlsx');
 await expect(page.locator('#faFundingStatus')).toContainText('file scaricato');
 await expect(page.locator('#faContractReadRows tr')).toHaveCount(3);
 await openPage(page,'settings');
 await input.setInputFiles(await download.path());
 await expect(page.locator('#masterState')).toHaveAttribute('data-state','valid');
 const saved=await page.evaluate(()=>currentFaView().allocations.map(row=>[row.fa,row.cents]));
 expect(saved).toEqual([['DEMO-FA-WEB',4500000],['DEMO-FA-DATA',4000000],['DEMO-FA-ARC',1500000]]);
});
