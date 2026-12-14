const {test,expect}=require('@playwright/test');
const {openPage}=require('./navigation.cjs');
test('contract consumption separates NS and OS and accumulates the budget share',async({page})=>{
  await page.goto('/demo/index.html');
  await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
  await openPage(page,'consumption');
  const po=await page.evaluate(()=>{
    const r=results[0],entry=roster.find(e=>e.po===r.po&&e.ref===r.reference&&norm(e.person)===norm(r.person));
    Object.assign(entry,{maxNS:500,maxOS:400,availableNS:999,availableOS:999,rateNS:1,rateOS:1});
    contractDetails.find(c=>c.po===r.po).budget=1000;
    results=[{...r,expected:'2026-10',ns:200,os:0},{...r,expected:'2026-11',ns:0,os:100}];
    updateCosts();
    return r.po;
  });
  await page.locator('#costPO').selectOption(po);
  await expect(page.locator('#costMetrics')).toContainText(/1\.?000,00/);
  await expect(page.locator('#costMetrics')).toContainText('700,00');
  const rows=page.locator('#monthlyRows tr');
  await expect(rows.nth(0)).toContainText('20%');
  await expect(rows.nth(1)).toContainText('30%');
  await page.locator('#costPersonMonth').selectOption('2026-11');
  await page.locator('.cost-chart summary').click();
  const person=page.locator('.resource-balance').filter({hasText:'300 h / 500 h'});
  await expect(person).toContainText('300 h / 400 h');
  await page.evaluate(()=>{
    const entry=roster.find(e=>e.maxNS===500&&e.maxOS===400);
    entry.maxOS=88;updateCosts();
  });
  await expect(person).toContainText('-12 h / 88 h');
});
