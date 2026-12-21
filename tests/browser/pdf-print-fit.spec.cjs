const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');

for(const format of ['Standard','V2','V2 with spacer','Generic']){
 test(format+' PDF prints the final row on one A4 page',async({page})=>{
  await page.goto('/demo/index.html');
  await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
  await openPage(page,'timesheets');
  const index=await page.evaluate(format=>results.findIndex(row=>row.format===(format==='Generic'?'Standard':format.split(' ')[0])),format);
  expect(index).toBeGreaterThanOrEqual(0);
  await page.locator('#rows button[data-i="'+index+'"]').click();
  if(format==='V2 with spacer'){
    await page.evaluate(()=>{
      // Simulate a blank worksheet row after day 31, shifting TOTAL and the signature blocks.
      const render=browserStandardForm;
      browserStandardForm=(data,...args)=>{
        const shift=fn=>(r,c)=>r===41?'':fn(r>41?r-1:r,c);
        return render({...data,get:shift(data.get),hasFormula:shift(data.hasFormula)},...args);
      };
    });
  }
  await page.locator('#validateTimesheet').click();
  await page.locator('#choiceManual').click();
  await expect(page.locator('#browserPdf')).toBeEnabled();

  if(format!=='Generic'){
    const paper=page.locator('#pdfPreviewPaper.standard');
    await expect(paper.locator('.ts-form-sign')).toHaveCount(2);
    await expect(paper.locator('.ts-form-hours .total')).toBeVisible();
    const fit=await paper.evaluate(el=>{
      const bounds=el.querySelector('.browser-print-viewport').getBoundingClientRect();
      const last=el.querySelector('.ts-form-sign:last-child').getBoundingClientRect();
      return last.bottom<=bounds.bottom && last.right<=bounds.right+0.5;
    });
    expect(fit).toBe(true);
  }
  await page.evaluate(isGeneric=>{
    window.print=()=>{};
    if(isGeneric)browserStandardForm=()=>null;
  },format==='Generic');
  // Exercise growth that can occur only after the browser switches to print media.
  await page.addStyleTag({content:`@media print {
    #browserPrintPage .ts-form-sign td { height:15mm; }
    #browserPrintPage .browser-print-table td { padding-block:9px; }
  }`});
  await page.locator('#browserPdf').click();
  if(format==='V2 with spacer'){
    for(const root of ['#timesheetPrintPreview','#browserPrintPage']){
      await expect(page.locator(root+' .ts-form-hours th')).toHaveCount(12);
      await expect(page.locator(root+' tr[data-day-kind]')).toHaveCount(31);
      await expect(page.locator(root+' .total td').nth(2)).toHaveText('8,50');
      await expect(page.locator(root+' .total td').nth(3)).toHaveText('5,00');
      await expect(page.locator(root+' .ts-form-sign')).toHaveCount(2);
      await expect(page.locator(root+' tr[data-day-kind="off"] td').first()).toHaveCSS('background-color','rgb(191, 191, 191)');
    }
  }
  const footerSelector=format==='Generic'?'.browser-print-table tbody tr:last-child':'.ts-form-sign:last-child tr:last-child';
  const footer=page.locator('#browserPrintPage '+footerSelector);
  await expect(footer).toBeAttached();
  await page.evaluate(selector=>{
    window.addEventListener('beforeprint',()=>{
      const viewport=document.querySelector('#browserPrintPage .browser-print-viewport').getBoundingClientRect();
      const footer=document.querySelector('#browserPrintPage '+selector).getBoundingClientRect();
      window.printFit={bottom:footer.bottom-viewport.bottom,right:footer.right-viewport.right};
    },{once:true});
  },footerSelector);

  const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});
  const printed=await page.evaluate(async bytes=>{
    const doc=await PDFLib.PDFDocument.load(Uint8Array.from(bytes));
    const size=doc.getPage(0).getSize();
    return {pages:doc.getPageCount(),size,fit:window.printFit};
  },Array.from(pdf));
  expect(printed.pages).toBe(1);
  expect(printed.size.width).toBeCloseTo(595,0);
  expect(printed.size.height).toBeCloseTo(842,0);
  expect(printed.fit.bottom).toBeLessThan(-1);
  expect(printed.fit.right).toBeLessThan(-1);
 });
}

test('completed V2 template preserves split hours and tasks on colour-coded days',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
   const dates={};
   for(let day=1;day<=31;day++)dates['2026-12-'+String(day).padStart(2,'0')]=8.5;
   dates['2026-12-04']=5;
   dates['2026-12-25']=0;
   epCalendar={dates,errors:[]};
   const {blob}=await generateRosterTimesheet({ref:'TEST/CS1',po:'1000000001'},'2026-12','Demo','TEST','DEV','SEN');
   const book=await workbook(blob),sheet=await book.read(book.sheets[0]);
   // Populate the validated values as read from the source sheet.
   const saved=new Map([['36,2','Support on closure'],['36,9',2],['36,10',3]]);
   const data={...sheet,get:(r,c)=>saved.get(r+','+c)??sheet.get(r,c)};
   const preview=document.querySelector('#timesheetPrintPreview');
   preview.innerHTML=browserStandardForm(data,false,await loadPdfTemplate());
   const row=day=>preview.querySelectorAll('tbody tr[data-day-kind]')[day-1];
   const colour=day=>getComputedStyle(row(day).cells[0]).backgroundColor;
   return {colours:[4,5,11,25].map(colour),task:row(25).cells[1].textContent,
     hours:[8,9].map(i=>row(25).cells[i].textContent),columns:row(25).cells.length};
 });
 expect(result).toEqual({colours:['rgb(255, 192, 0)','rgb(191, 191, 191)','rgb(0, 176, 240)','rgb(191, 191, 191)'],
   task:'Support on closureEP Closure',hours:['2,00','3,00'],columns:12});
});
