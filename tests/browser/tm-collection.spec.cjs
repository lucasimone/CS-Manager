const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
test('TM delivery shows missing resources even in months without analyzed files',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await openPage(page,'delivery');
 await page.locator('#mailMonth').selectOption('2026-09');
 await expect(page.locator('#tmCollection [data-tm-group]')).toHaveCount(1);
 await page.locator('#openTmTools').click();
 await page.locator('#tmCollection [data-tm-group]').click();
 await page.locator('#openTmTools').click();
 await expect(page.locator('#tmCollection [data-tm-state="missing"]')).toHaveCount(2);
 await page.locator('#tmReminder').click();
 await expect(page.locator('#tmReminderText')).toBeVisible();
 await expect(page.locator('#tmReminderText')).toHaveValue(/Demo Standard/);
 await page.locator('#closeTmTools').click();
 await page.locator('#mailMonth').selectOption('2026-10');
 await page.locator('#openTmTools').click();
 await page.locator('#tmCollection [data-tm-group]').click();
 await page.locator('#openTmTools').click();
 await expect(page.locator('#tmCollection [data-tm-state="missing"]')).toHaveCount(0);
 await page.locator('#closeTmTools').click();
 await openPage(page,'overview');
 await page.locator('#overviewMonth').selectOption('2026-10');
 await expect(page.locator('#overviewTMCollection')).toContainText('2 / 2');
});
test('monthly TM exclusion updates both views and can be reversed',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 const choose=async month=>{if(await page.locator('#tmTools').isVisible())await page.locator('#closeTmTools').click();await openPage(page,'delivery');await page.locator('#mailMonth').selectOption(month);await page.locator('#openTmTools').click()};
 const expected=page.locator('#tmCollection .metric strong').first();
 await choose('2026-09');
 await expect(expected).toHaveText('2');
 await page.locator('[data-tm-toggle]').click();
 await expect(expected).toHaveText('0');
 await page.locator('#closeTmTools').click();
 await openPage(page,'overview');
 await page.locator('#overviewMonth').selectOption('2026-09');
 await expect(page.locator('#overviewTMCollection strong')).toHaveText('0 / 0');
 await choose('2026-10');
 await expect(expected).toHaveText('2');
 await choose('2026-09');
 await expect(expected).toHaveText('0');
 await page.locator('[data-tm-toggle]').click();
 await expect(expected).toHaveText('2');
});

test('the production workspace remembers monthly exclusions after reload',async({page})=>{
 await page.goto('/index.html');
 await page.evaluate(()=>{
   const month=document.querySelector('#mailMonth');
   month.add(new Option('09/2026','2026-09',true,true));
   document.querySelector('#tmCollection').innerHTML='<table><tbody>'+tmContractRow('2026-09',{
     po:'123',ref:'CS-1',title:'Test contract',expected:1,received:0,missing:1,duplicates:0,validated:0
   })+'</tbody></table>';
   document.querySelector('[data-tm-toggle]').click();
 });
 await page.reload();
 expect(await page.evaluate(()=>deliveryExcluded('2026-09',{po:'123',ref:'CS-1'}))).toBe(true);
 expect(await page.evaluate(()=>deliveryExcluded('2026-10',{po:'123',ref:'CS-1'}))).toBe(false);
});
