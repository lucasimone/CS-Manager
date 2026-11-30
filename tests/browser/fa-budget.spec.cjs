const {test,expect}=require('@playwright/test');

test('annual FA budgets and new PRJ allocations persist in the master workbook',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 const text=appropriation=>'FA\tHeading\t Appropriations \tCC\r\n\t\t\t\r\nDEMO-FA-1\tSynthetic FA\t €'+appropriation+' \tCC-100\r\nDEMO-FA-2\tSynthetic FA two\t€10.000,00\tCC-200';
 const budgetPage=page.locator('[data-page="faBudget"]');
 await budgetPage.click();
 await page.locator('#faBudgetImport summary').click();
 const importYear=async(year,appropriation)=>{
   await page.locator('#faImportYear').fill(year);
   await page.locator('#faImportPaste').fill(text(appropriation));
   await page.locator('#faImportSubmit').click();
   await expect(page.locator('#faImportStatus')).toHaveText('Stanziamenti FA salvati nel file Excel.');
 };
 await importYear('2026','150.000,00');
 await page.locator('#faImportYear').fill('2027');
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

 await page.locator('[data-page="contracts"]').click();
 await page.locator('#newContract').click();
 await page.locator('#editType').fill('PRJ');
 await page.locator('#editRef').fill('DEMO-CS-FA');
 await page.locator('#editBudget').fill('480000');
 await page.locator('#faAddRow').click();
 const row=page.locator('.fa-editor-row').first();
 await row.locator('[data-fa-year]').selectOption('2026');
 await row.locator('[data-fa-code]').selectOption({label:'DEMO-FA-1 · CC-100 · Synthetic FA'});
 await row.locator('[data-fa-amount]').fill('150.001,00');
 await page.locator('#saveContract').click();
 await expect(page.locator('#contractError')).toContainText('Disponibilità insufficiente');
 await row.locator('[data-fa-amount]').fill('42.000,00');
 await expect(page.locator('#faEditorTotals')).toContainText('438.000,00');
 await page.locator('#saveContract').click();
 await expect(page.locator('#contractSaveNotice')).toBeVisible();
 const prj=page.locator('#contractRows tr').filter({hasText:'DEMO-CS-FA'});
 await prj.locator('[data-contract-row]').click();
 await page.locator('#contractBudgetTab').click();
 await expect(page.locator('#faContractReadRows')).toContainText('42.000,00');
 await page.locator('#contractStartEdit').click();
 await expect(page.locator('#editPO')).toHaveValue(/^TMP-/);
 await page.locator('#editPO').fill('0999000041');
 await page.locator('#saveContract').click();
 await expect(page.locator('#contractSaveNotice')).toBeVisible();
 await budgetPage.click();
 await firstFA.locator('summary').click();
 await expect(firstFA).toContainText('108.000,00');
 await expect(firstFA.getByRole('button')).toHaveText('0999000041 · DEMO-CS-FA');
 await page.locator('#faBudgetCC').selectOption('CC-200');
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(1);
 await expect(firstFA).toHaveCount(0);

 const saved=await page.evaluate(async()=>{
   const file=await savedMasterHandle.getFile(),w=await workbook(file);
   return {names:w.sheets.map(x=>x.name),...(await readFaMaster(w))};
 });
 expect(saved.names).toEqual(expect.arrayContaining(['Contracts','CSM FA Budget','CSM FA Distribution']));
 expect(saved.budget.filter(row=>/^DEMO-FA-[12]$/.test(row.fa))).toHaveLength(4);
 expect(saved.allocations.filter(row=>row.ref==='DEMO-CS-FA')).toEqual([{year:'2026',fa:'DEMO-FA-1',cc:'CC-100',po:'0999000041',ref:'DEMO-CS-FA',cents:4200000}]);
});

test('distributes only attributable spend and reconciles the annual total',async({page})=>{
 await page.goto('/');
 const out=await page.evaluate(()=>{
   const identity={year:'2026',po:'0999000041',ref:'DEMO-CS-FA',cc:'CC-100'};
   const contract=faContractKey(identity);
   const allocations=[
     {...identity,fa:'FA-A',cents:4200000},
     {...identity,fa:'FA-B',cents:1800000}
   ];
   const budget=allocations.map(x=>({...x,cents:15000000}));
   const annualCosts=new Map([['2026'+contract,480000]]);
   const contractLimits=new Map([[contract,48000000]]);
   const {rows,unattributed}=faBreakdown(budget,allocations,annualCosts,contractLimits);
   const mixed=faBreakdown(budget,[...allocations,{...identity,year:'2027',fa:'FA-A',cents:1000000}],annualCosts,contractLimits);
   return {
     spent:rows.map(row=>row.spent),
     committed:rows.map(row=>row.committed),
     unallocated:unattributed.get('2026'),
     multiYearUnallocated:mixed.unattributed.get('2026')
   };
 });
 expect(out).toEqual({spent:[42000,18000],committed:[4200000,1800000],unallocated:420000,multiYearUnallocated:480000});
});

test('reads the FA and CS-Distribution sheets directly and shows only matched allocations in the balance',async({page})=>{
 await page.goto('/');
 const loaded=await page.evaluate(async()=>{
   const range=rows=>{
     const cells=new Map(rows.flatMap((row,r)=>row.map((value,c)=>[r+','+c,value])));
     return {cells,get:(row,col)=>cells.get(row+','+col)??''};
   };
   const source=new Map([
     ['FA',range([['FA','Heading','Appropriations','CC'],['DEMO-FA','Example work',10000,'DEMO-CC']])],
     ['CS-Distribution',range([[' PO ','FA','FA-Description','\u00a0Amount\u00a0'],['1000000001','DEMO-FA','Example work',3000],['1000000001','MISSING-FA','Missing example',1000],['1000000001','','',2000]])]
   ]);
   const workbook={sheets:[...source.keys()].map(name=>({name})),read:sheet=>source.get(sheet.name)};
   faData=await readFaMaster(workbook);
   contractDetails=[{po:'1000000001',ref:'DEMO/CS001',sheetRow:2}];
   masterLoaded=true;
   showPage('faBudget');
   const dated=range([['FA','Heading','Appropriations','CC','FiscalYear'],['DEMO-FA','Example work',5000,'DEMO-CC',2027]]);
   const datedData={...faData,budget:parseFaBudget(dated,'',true)};
   return {error:faData.error,native:faData.native,inferred:templateFaView(datedData,'',contractDetails).allocations[0].year};
 });
 expect(loaded).toEqual({error:'',native:true,inferred:'2027'});
 await expect(page.locator('#faBudgetYear option')).toHaveText('Senza anno');
 await page.locator('#faTemplateYear').fill('2026');
 await page.locator('#faTemplateYear').blur();
 await expect(page.locator('#faBudgetYear')).toHaveValue('2026');
 const metrics=page.locator('#faBudgetMetrics strong');
 await expect(metrics.nth(1)).toContainText('3.000,00');
 await expect(metrics.nth(2)).toContainText('7.000,00');
 await expect(metrics.nth(5)).toContainText('1.000,00');
 await expect(page.locator('#faBudgetRows')).toContainText('Stanziamento FA non trovato');
 await page.locator('#faUnassigned summary').click();
 await expect(page.locator('#faUnassignedRows')).toContainText('2.000,00');
 await page.locator('#faBudgetCC').selectOption('DEMO-CC');
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(1);
 await page.locator('#faBudgetRows summary').click();
 await expect(page.locator('#faBudgetRows [data-fa-contract]')).toHaveText('1000000001 · DEMO/CS001');
 await expect(page.locator('#faBudgetImport')).toBeHidden();
});
