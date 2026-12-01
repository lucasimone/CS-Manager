const {test,expect}=require('@playwright/test');

async function openTimesheet(page){
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await page.locator('[data-page="timesheets"]').click();
 await page.locator('#rows button[data-i]').first().click();
}

test('validate, preview and print, save a DISP ID and reopen the saved request',async({page})=>{
 await openTimesheet(page);
 const review=page.locator('[data-timesheet-step="review"]');
 const pdf=page.locator('[data-timesheet-step="pdf"]');
 const disp=page.locator('[data-timesheet-step="disp"]');
 await expect(review).toHaveAttribute('aria-current','step');
 await expect(pdf).toBeDisabled();
 await expect(disp).toBeDisabled();
 await page.locator('#saveControl').click();
 await expect(page.locator('#controlSaveStatus')).toContainText('Controlli salvati');
 await expect(pdf).toBeDisabled();
 await page.locator('#validateTimesheet').click();
 await expect(pdf).toHaveAttribute('aria-current','step');
 await expect(page.locator('#timesheetPdfTitle')).toBeFocused();
 await expect(page.locator('#timesheetPrintPreview table').first()).toBeVisible();
 await page.evaluate(()=>{window.print=()=>{window.printRequested=true;window.dispatchEvent(new Event('afterprint'))}});
 await page.locator('#browserPdf').click();
 await expect.poll(()=>page.evaluate(()=>window.printRequested)).toBe(true);
 await expect(pdf).toHaveAttribute('aria-current','step');
 await page.locator('#goToDisp').click();
 await expect(disp).toHaveAttribute('aria-current','step');
 await page.locator('#dispId').fill('not-an-id');
 await expect(page.locator('#saveDisp')).toBeDisabled();
 await page.locator('#dispId').fill('123456');
 await page.locator('#saveDisp').click();
 const savedLink=page.locator('#dispLink a');
 await expect(savedLink).toHaveText('Apri DISP');
 await expect(savedLink).toHaveAttribute('href',/\/123456$/);
 await expect(page.locator('#dispFeedback')).toContainText('ID DISP salvato');
 await page.locator('#dispId').fill('654321');
 await expect(savedLink).toBeHidden();
 page.once('dialog',dialog=>dialog.dismiss());
 await page.locator('#timesheetBack').click();
 await expect(page.locator('#dispId')).toHaveValue('654321');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#timesheetBack').click();
 await page.locator('#rows button[data-i]').first().click();
 await disp.click();
 await expect(page.locator('#dispId')).toHaveValue('123456');
 await expect(savedLink).toBeVisible();
});

test('filter review items without losing the draft and block validation until the comment is entered',async({page})=>{
 await openTimesheet(page);
 const rows=page.locator('#controlCheckRows .control-row');
 const item=rows.first();
 await item.locator('select').selectOption('Accettato con commento');
 await expect(page.locator('#validateTimesheet')).toBeDisabled();
 await page.locator('#reviewPending').click();
 await expect(page.locator('#controlCheckRows .control-row:visible')).toHaveCount(1);
 await item.locator('input').fill('Motivo di prova');
 await expect(item.locator('input')).toBeFocused();
 await expect(page.locator('#validateTimesheet')).toBeEnabled();
 await page.locator('#reviewAll').click();
 await expect(item.locator('input')).toHaveValue('Motivo di prova');
});

test('revoking validation requires confirmation and blocks printing and DISP again',async({page})=>{
 await openTimesheet(page);
 await page.locator('#validateTimesheet').click();
 await expect(page.locator('#timesheetPdf')).toBeVisible();
 await page.locator('[data-timesheet-back="review"]').click();
 await page.locator('#reviewMore summary').click();
 page.once('dialog',dialog=>dialog.dismiss());
 await page.locator('#revokeValidation').click();
 await expect(page.locator('[data-timesheet-step="pdf"]')).toBeEnabled();
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#revokeValidation').click();
 await expect(page.locator('[data-timesheet-step="pdf"]')).toBeDisabled();
 await expect(page.locator('[data-timesheet-step="disp"]')).toBeDisabled();
 await expect(page.locator('#validateTimesheet')).toBeEnabled();
});
