const {test,expect}=require('@playwright/test');

for(const format of ['Standard','V2','Generic']){
 test(format+' PDF prints the final row on one A4 page',async({page})=>{
  await page.goto('/demo/index.html');
  await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
  await page.locator('[data-page="timesheets"]').click();
  const index=await page.evaluate(format=>results.findIndex(row=>row.format===(format==='Generic'?'Standard':format)),format);
  expect(index).toBeGreaterThanOrEqual(0);
  await page.locator('#rows button[data-i="'+index+'"]').click();
  await page.locator('#controlValidated').check();
  await page.locator('#saveControl').click();
  await expect(page.locator('#browserPdf')).toBeEnabled();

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
