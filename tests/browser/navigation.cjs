async function openPage(page, route){
 const target=page.locator(`[data-page="${route}"]`);
 if(!await target.isVisible())await target.locator('xpath=ancestor::div[@class="nav-section"]').locator('.nav-disclosure').click();
 await target.click();
}
module.exports={openPage};
