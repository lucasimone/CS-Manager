const {test,expect}=require('@playwright/test');
const {readFile}=require('node:fs/promises');
async function expectDemoFunding(page,committed,remaining,fa='DEMO-FA-WEB'){
 await page.locator('[data-page="faBudget"]').click();
 await expect(page.locator('#faBudgetYear')).toHaveValue('2026');
 await expect(page.locator('#faBudgetRows tr')).toHaveCount(6);
 const totals=page.locator('#faBudgetMetrics .metric strong');
 await expect(totals.nth(0)).toContainText('2.000.000,00');
 await expect(totals.nth(1)).toContainText(committed);
 await expect(totals.nth(2)).toContainText(remaining);
 const web=page.locator('#faBudgetRows tr').filter({hasText:fa});
 await web.locator('[data-fa-usage]').click();
 await expect(page.locator('#faUsageRows tr').filter({hasText:'1000000001'})).toContainText('DEMO/CS001');
 await expect(page.locator('#faUsageView')).toBeVisible();
 await page.locator('#faUsageBack').click();
}
test('production preferences opens demo in a separate tab',async({page,context})=>{
 await page.goto('/');
 await page.locator('#workspacePreferences summary').click();
 const link=page.locator('#launchDemo');
 await expect(link).toBeVisible();
 await expect(link).toHaveAttribute('href','demo/index.html');
 await expect(link).toHaveAttribute('target','_blank');
 const popupPromise=context.waitForEvent('page');
 await link.click();
 const demo=await popupPromise;
 await expect(demo.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await expect(page.locator('#demoBanner')).toHaveCount(0);
 await demo.locator('#workspacePreferences summary').click();
 await expect(demo.locator('#launchDemo')).not.toBeVisible();
 await demo.locator('#workspacePreferences summary').click();
 await expectDemoFunding(demo,'100.000,00','1.900.000,00');
 await demo.close();
});
test('expanded synthetic portfolio loads isolated data and varied operational states',async({page})=>{
 test.setTimeout(120000);
 await page.goto('/');
 await page.evaluate(()=>{localStorage.setItem('ts-checker-user','production sentinel');localStorage.setItem('ts-checker-theme','dark')});
 await page.goto('/demo/expanded.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:90000});
 await expect(page.locator('#contractRows tr')).toHaveCount(12);
 await expect(page.locator('#userName')).toHaveValue('Demo reviewer');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 const snapshot=await page.evaluate(()=>({contracts:contractDetails.length,resources:roster.length,months:[...new Set(results.map(x=>x.expected))].sort(),validated:results.filter(x=>x.controlValidated&&!x.manualExclusion?.active).length,excluded:results.filter(x=>x.manualExclusion?.active).length,issues:results.filter(x=>x.status==='review'||x.status==='error').length,unvalidated:results.filter(x=>!x.controlValidated&&!x.manualExclusion?.active).length,localUser:localStorage.getItem('ts-checker-user'),localTheme:localStorage.getItem('ts-checker-theme')}));
 expect(snapshot.contracts).toBe(12);expect(snapshot.resources).toBe(40);expect(snapshot.months).toEqual(['2026-08','2026-09','2026-10']);
 expect(snapshot.validated).toBeGreaterThan(0);expect(snapshot.excluded).toBeGreaterThan(0);expect(snapshot.issues).toBeGreaterThan(0);expect(snapshot.unvalidated).toBeGreaterThan(0);
 expect(snapshot.localUser).toBe('production sentinel');expect(snapshot.localTheme).toBe('dark');
 await expect(page.locator('#contractRows')).toContainText('Frozen — animation production');
 await expectDemoFunding(page,'805.000,00','1.195.000,00','DEMO-FA-ANIM');
 await expect(page.locator('#faTemplateYearLabel')).toHaveCount(0);
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#demoDownloadWorkbook').click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('CS-Manager-demo-film.xlsx');
 const names=await page.evaluate(async encoded=>{
   const w=await workbook(new Blob([Uint8Array.from(atob(encoded),char=>char.charCodeAt(0))]));
   return w.sheets.map(sheet=>sheet.name);
 },(await readFile(await download.path())).toString('base64'));
 expect(names).toEqual(['Calendar','Contracts','Persone e tariffe PO','FA','CS-Distribution']);
 await page.locator('[data-page="timesheets"]').click();
 await page.screenshot({path:'test-results/expanded-demo-timesheets.png',fullPage:true});
 await page.locator('[data-page="consumption"]').click();
 await expect(page.locator('#costPortfolio')).toBeVisible();
 await page.screenshot({path:'test-results/expanded-demo-consumption.png',fullPage:true});
});

test('the Settings download provides the blank master workbook with fiscal-year columns',async({page})=>{
 await page.goto('/');
 await page.locator('[data-page="settings"]').click();
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#createTemplate').click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('CS-Manager-template.xlsx');
 const sheets=await page.evaluate(async encoded=>{
   const w=await workbook(new Blob([Uint8Array.from(atob(encoded),char=>char.charCodeAt(0))]));
   return Object.fromEntries(await Promise.all(w.sheets.map(async sheet=>{
     const data=await w.read(sheet);
     return [sheet.name,[...data.cells].filter(([key])=>key.startsWith('0,')).map(([,value])=>value)];
   })));
 },(await readFile(await download.path())).toString('base64'));
 expect(Object.keys(sheets)).toEqual(['Contracts','Persone e tariffe PO','Calendar','FA','CS-Distribution']);
 expect(sheets.FA).toEqual(['FA','Heading','Appropriations','CC','FiscalYear']);
 expect(sheets['CS-Distribution']).toEqual(['PO','FA','FA-Description','Amount','Fiscal Year','CC','CS']);
});
