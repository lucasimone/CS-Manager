const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
test('production opens overview without invented financial values',async({page})=>{
 await page.goto('/');
 await expect(page.locator('#overviewView')).toBeVisible();
 await expect(page.locator('[data-overview-action="active-consumption"]').first()).toContainText('—');
 await expect(page.locator('#overviewTrend')).toContainText('Nessun timesheet analizzato');
 await expect(page.locator('#overviewFaMetrics')).toBeHidden();
 await expect(page.locator('#overviewFaEmpty')).toContainText('Carica l’Excel contratti');
 await page.locator('[data-overview-action="settings"]').click();
 await expect(page.locator('#settingsView')).toBeVisible();
});
test('expanded demo opens portfolio and supports month and financial drill-down',async({page})=>{
 test.setTimeout(120000);
 await page.goto('/demo/expanded.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:90000});
 await expect(page.locator('#overviewView')).toBeVisible();
 await expect(page.locator('[data-overview-action="contracts"] strong')).toHaveText('9');
 await expect(page.locator('#overviewTrend .overview-trend-row')).toHaveCount(3);
 const faTot=page.locator('#overviewFaMetrics strong');
 await expect(page.locator('#overviewFaYear')).toHaveValue('2026');
 for(const viewportWidth of [1549,1024,390]){
   await page.setViewportSize({width:viewportWidth,height:900});
   expect(await faTot.evaluateAll(values=>values.every(el=>{
     const range=document.createRange();
     range.selectNodeContents(el);
     return range.getClientRects().length===1 && el.scrollWidth<=el.clientWidth+1;
   }))).toBe(true);
 }
 await page.setViewportSize({width:1440,height:900});
 await expect(faTot.nth(0)).toContainText('2.000.000,00');
 await expect(faTot.nth(1)).toContainText('805.000,00');
 await expect(faTot.nth(2)).toContainText('1.195.000,00');
 await page.locator('#overviewMonth').selectOption('2026-10');
 await expect(faTot.nth(2)).toContainText('1.195.000,00');
 const count=await page.evaluate(()=>results.filter(x=>x.expected==='2026-10'&&!x.manualExclusion?.active&&!x.controlValidated).length);
 await expect(page.locator('[data-overview-action="unvalidated"] strong')).toHaveText(count+' →');
 await page.screenshot({path:'test-results/portfolio-overview.png',fullPage:true});
 await page.locator('[data-overview-action="unvalidated"]').click();
 await expect(page.locator('#viewMonth')).toHaveValue('2026-10');
 await expect(page.locator('#filter')).toHaveValue('unvalidated');
 await expect(page.locator('#rows tr')).toHaveCount(count);
 await openPage(page,'overview');
 await page.locator('[data-overview-action="active-consumption"]').first().click();
 await expect(page.locator('#costPortfolio')).toBeVisible();
 await expect(page.locator('#costStatus')).toHaveValue('Active');
 await openPage(page,'overview');
 await page.evaluate(()=>{
   const row={year:'2027',fa:'DEMO-FA-TEST',cc:'TEST',heading:'Synthetic check',cents:10000};
   faData.budget.push(row);
   faData.allocations.push({...row,po:'9000000000',ref:'DEMO/EXAMPLE',cents:11000},
     {...row,fa:'MISSING-FA',po:'9000000000',ref:'DEMO/EXAMPLE',cents:900},
     {...row,fa:'',po:'9000000000',ref:'DEMO/EXAMPLE',cents:400});
   renderOverview();
 });
 await page.locator('#overviewFaYear').selectOption('2027');
 await expect(faTot.nth(1)).toContainText('110,00');
 await expect(faTot.nth(2)).toContainText('-10,00');
 await expect(page.locator('#overviewFaIssues li')).toHaveCount(3);
 await expect(page.locator('#overviewFaIssues')).toContainText('Quote PO senza FA');
 await expect(page.locator('#overviewFaIssues')).toContainText('Quote senza stanziamento corrispondente');
 await expect(page.locator('#overviewMonth')).toHaveValue('2026-10');
 await page.locator('#overviewFaOpen').click();
 await expect(page.locator('#faBudgetView')).toBeVisible();
 await expect(page.locator('#faBudgetYear')).toHaveValue('2027');
 await expect(page.locator('#faBudgetMetrics strong').nth(2)).toContainText('-10,00');
});
