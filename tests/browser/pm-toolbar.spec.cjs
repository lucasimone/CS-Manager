const {test, expect} = require('@playwright/test')
const {openPage} = require('./navigation.cjs')
test('PM actions stay aligned and fit the review workspace', async ({page}) => {
  await page.goto('/')
  await openPage(page,'timesheets')
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:900})
    const bar=page.locator('.pm-tools-actions')
    await expect(bar).toBeVisible()
    const boxes=await bar.locator('button,a').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().toJSON()))
    expect(boxes.every(box=>box.x>=0 && box.right<=width && box.height>=40)).toBe(true)
    if(width===1440) expect(new Set(boxes.map(box=>box.y)).size).toBe(1)
  }
})
