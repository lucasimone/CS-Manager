const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
async function ready(page){
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
}
test('portfolio summary subtracts calculated costs from the budget and supports drill-down',async({page})=>{
 await ready(page);
 await openPage(page,'consumption');
 await expect(page.locator('#costPortfolio')).toBeVisible();
 await expect(page.locator('#costPortfolioRows tr')).toHaveCount(1);
 await expect(page.locator('#costPortfolioRows tr td').nth(0)).toContainText('1000000001');
 const amounts=await page.evaluate(()=>[100000,98580,1420].map(value=>
   new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(value)));
 await expect(page.locator('#costPortfolioRows tr td').nth(2)).toHaveText(amounts[0]);
 await expect(page.locator('#costPortfolioRows tr td').nth(3)).toHaveText(amounts[1]);
 await expect(page.locator('#costPortfolioRows tr td').nth(4)).toHaveText(amounts[2]);
 await expect(page.locator('#costPortfolioRows tr td').nth(1)).toHaveText('2');
 await page.getByRole('button',{name:'1000000001',exact:true}).click();
 await expect(page.locator('#costPO')).toHaveValue('1000000001');
 await expect(page.locator('#costDetails')).toBeVisible();
 await expect(page.locator('#costPortfolio')).not.toBeVisible();
 await page.locator('#costPO').selectOption('');
 await expect(page.locator('#costPortfolio')).toBeVisible();
});
test('delivery readiness follows persisted validations without claiming PDF existence',async({page})=>{
 await ready(page);
 await openPage(page,'delivery');
 await page.locator('#mailMonth').selectOption('2026-10');
 await page.locator('#mailCS').selectOption('DEMO/CS001');
 const sheets=page.locator('#poFiles .dl-sheet');
 await expect(sheets).toHaveCount(2);
 await expect(sheets.locator('[data-upload="sheet"]')).toHaveCount(0);
 await page.locator('#poFiles [data-delivery-i]').first().click();
 await page.locator('#validateTimesheet').click();
 await page.locator('#choiceManual').click();
 await expect(page.locator('#browserPdf')).toBeEnabled();
 await page.locator('#timesheetBack').click();
 await expect(sheets.locator('[data-upload="sheet"]')).toHaveCount(1);
 await expect(page.locator('#poFiles .dl-progress')).toContainText('0/3 PDF');
 await page.screenshot({path:'test-results/delivery-readiness.png',fullPage:true});
});
test('CS selection scopes costs and starred contracts persist by CS and PO',async({page})=>{
 await page.goto('/');
 await openPage(page,'consumption');
 const addSecondCS=()=>page.evaluate(async()=>{
   const file=await (await fetch('/tests/fixtures/generated/master.xlsx')).blob();
   await loadMaster(file);
   contractDetails.push({...contractDetails[0],ref:'DEMO/CS002',title:'Second contract',budget:500});
   updateCosts();
 });
 await addSecondCS();
 await page.locator('#costCS').selectOption('DEMO/CS002');
 await expect(page.locator('#costPO')).toHaveValue('1000000001');
 await expect(page.locator('#costMetrics')).toContainText('500,00');
 await page.locator('#costDetailStars button').click();
 await page.reload();
 await openPage(page,'consumption');
 await addSecondCS();
 await page.locator('#costStarred').check();
 await expect(page.locator('#costCS option')).toHaveCount(2);
 await expect(page.locator('#costPortfolioRows')).toContainText('Second contract');
 const star=page.locator('#costPortfolioRows [data-cost-star]');
 await expect(star).toHaveAttribute('aria-pressed','true');
 await star.click();
 await expect(page.locator('#costPortfolioRows tr')).toHaveCount(0);
 await page.locator('#costStarred').uncheck();
 await expect(page.locator('#costCS option')).toHaveCount(3);
});
test('star filter stays aligned on desktop and fits narrow layouts',async({page})=>{
 await ready(page);
 await openPage(page,'consumption');
 const filter=page.locator('.cost-star-filter');
 for(const width of [1440,768,390]){
   await page.setViewportSize({width,height:900});
   const geometry=await filter.evaluate(label=>{
     const box=label.getBoundingClientRect();
     const text=label.lastElementChild.getBoundingClientRect();
     const toolbar=label.closest('.cost-toolbar').getBoundingClientRect();
     return {right:box.right,edge:toolbar.right,height:box.height,textHeight:text.height,
       bottom:box.bottom,poBottom:document.querySelector('#costPO').getBoundingClientRect().bottom};
   });
   expect(geometry.right).toBeLessThanOrEqual(geometry.edge+1);
   expect(geometry.textHeight).toBeLessThan(geometry.height);
   if(width===1440)expect(Math.abs(geometry.bottom-geometry.poBottom)).toBeLessThan(2);
 }
 const toggle=page.locator('#costStarred');
 await toggle.focus();
 await page.keyboard.press('Space');
 await expect(toggle).toBeChecked();
});
