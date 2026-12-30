const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
test('timesheet preview calendar navigates to source cells',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await openPage(page,'timesheets');
 await page.locator('#rows button[data-i]').first().click();
 await page.locator('#detailsTab').click();
 await expect(page.locator('#tsCalendarGrid [data-ts-date]')).toHaveCount(31);
 const regularDay=page.locator('#tsCalendarGrid [data-ts-state="ok"]').first();
 const zeroHoursDay=page.locator('#tsCalendarGrid [data-ts-state="closed"]').first();
 // The compact demo has no anomalies. Use a copy of a rendered day to check the error palette.
 await regularDay.evaluate(day=>{
  const issue=day.cloneNode(true);
  issue.removeAttribute('data-ts-date');
  issue.dataset.tsState='error';
  day.after(issue);
 });
 const issueDay=page.locator('#tsCalendarGrid [data-ts-state="error"]');
 const originalTheme=await page.locator('html').getAttribute('data-theme');

 await page.locator('html').evaluate(html=>html.setAttribute('data-theme','light'));
 await expect(regularDay).toHaveCSS('background-color','rgb(228, 245, 236)');
 await expect(zeroHoursDay).toHaveCSS('background-color','rgb(228, 232, 238)');
 await expect(issueDay).toHaveCSS('background-color','rgb(252, 225, 223)');

 await page.locator('html').evaluate(html=>html.setAttribute('data-theme','dark'));
 await expect(regularDay).toHaveCSS('background-color','rgb(36, 72, 61)');
 await expect(zeroHoursDay).toHaveCSS('background-color','rgb(52, 66, 85)');
 await expect(issueDay).toHaveCSS('background-color','rgb(85, 43, 48)');

 await page.locator('html').evaluate((html,theme)=>{
  if(theme===null) html.removeAttribute('data-theme');
  else html.setAttribute('data-theme',theme);
 },originalTheme);
 await issueDay.evaluate(day=>day.remove());
 await page.locator('[data-ts-date="2026-10-01"]').click();
 await expect(page.locator('#tsCalendarDay [data-ts-cell]')).toHaveCount(3);
 await page.locator('#tsCalendarDay [data-ts-cell]').nth(1).click();
 await expect(page.locator('#previewGrid .ts-calendar-cell-focus')).toHaveCount(1);
 await page.locator('#tsCalendarOnlyIssues').check();
 await expect(page.locator('#tsCalendarGrid [data-ts-state="ok"]')).toHaveCount(0);
 await page.screenshot({path:'test-results/timesheet-calendar-review.png',fullPage:true});
});

test('changing the language translates an open timesheet without changing its draft or Excel values', async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
 await openPage(page,'timesheets');
 await page.locator('#rows button[data-i]').first().click();
 await page.locator('#reviewAll').click();
 const comment=page.locator('#controlCheckRows input').first();
 await comment.fill('Review draft');
 await page.locator('#detailsTab').click();
 const range=page.locator('#previewRange');
 await expect(range).toHaveText(/^Righe \d/);
 const sample=page.locator('#previewGrid td').first();
 await sample.evaluate(cell=>{cell.textContent='Totale';});

 await page.locator('#workspacePreferences summary').click();
 const language=page.locator('#language');
 await language.selectOption('en');
 await expect(page.locator('#detailsTab')).toHaveText('Preview');
 await expect(range).toHaveText(/^Rows \d+–\d+ of \d+$/);
 await expect(page.locator('#tsCalendarSummary')).toContainText('EP limit');
 await expect(page.locator('#controlCheckRows select').first()).toHaveAttribute('aria-label',/^Status: /);
 await expect(sample).toHaveText('Totale');

 await language.selectOption('fr');
 await expect(page.locator('#detailsTab')).toHaveText('Aperçu');
 await expect(range).toHaveText(/^Lignes \d+–\d+ sur \d+$/);
 await expect(page.locator('#controlCheckRows select').first()).toHaveAttribute('aria-label',/^Statut : /);
 await expect(sample).toHaveText('Totale');

 await language.selectOption('it');
 await expect(page.locator('#detailsTab')).toHaveText('Anteprima');
 await expect(range).toHaveText(/^Righe \d/);
 await expect(page.locator('#tsCalendarSummary')).toContainText('Limite EP');
 await expect(page.locator('#controlCheckRows select').first()).toHaveAttribute('aria-label',/^Stato: /);
 await expect(comment).toHaveValue('Review draft');
 await expect(sample).toHaveText('Totale');
});
