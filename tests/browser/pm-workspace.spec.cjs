const {test, expect} = require('@playwright/test')

test('concurrent PM decisions survive refresh and expose disagreement', async ({context}) => {
  await context.addInitScript(() => { window.showDirectoryPicker = () => navigator.storage.getDirectory() })
  const a = await context.newPage()
  const b = await context.newPage()
  for (const page of [a,b]) await page.goto('/pm.html')
  await a.evaluate(async () => {
    const {writeJson} = await import('/src/pm-reconciliation.mjs')
    const root = await navigator.storage.getDirectory()
    const exchange = await root.getDirectoryHandle('PM-Review', {create:true})
    const stream=await (await root.getFileHandle('source.xlsx',{create:true})).createWritable()
    await stream.write(await (await fetch('/tests/fixtures/generated/2026/10/demo/standard.xlsx')).arrayBuffer())
    await stream.close()
    const source = await (await root.getFileHandle('source.xlsx')).getFile()
    const digest = await crypto.subtle.digest('SHA-256',await source.arrayBuffer())
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
    await writeJson(exchange,'checks.json',{version:1,items:[{path:'source.xlsx',hash,context:'test',
      person:'Demo',pm:'Example PM',period:'2026-10',os:8,ns:0,checks:[{id:'hours',label:'Hours',outcome:'OK'}]}]})
  })
  for (const page of [a,b]) {
    await page.getByText('Open shared folder',{exact:true}).click()
    await page.getByRole('button',{name:'Review',exact:true}).click()
    await page.getByLabel('Reviewed by').fill(page === a ? 'Alice' : 'Bob')
  }
  await expect(a.locator('#month')).toHaveValue('2026-10')
  await a.setViewportSize({width:1440,height:900})
  await expect(a.locator('#previewGrid')).toContainText('Demo Standard')
  await expect(a.locator('#form')).toBeVisible()
  const form=await a.locator('#form').boundingBox()
  const calendar=await a.locator('#monthPanel').boundingBox()
  expect(calendar.y).toBeGreaterThanOrEqual(form.y+form.height)
  expect((await a.locator('#previewPanel').boundingBox()).x).toBeGreaterThanOrEqual(calendar.x+calendar.width)
  await expect(a.locator('#reviewDays button')).toHaveCount(31)
  await a.locator('#reviewDays button').first().click()
  await expect(a.locator('#dayInfo')).toContainText('OS 8.5 h')
  await expect(a.locator('#previewGrid .selected-day')).toHaveCount(1)
  await a.setViewportSize({width:390,height:844})
  const stacked=await a.locator('#monthPanel').boundingBox()
  expect((await a.locator('#previewPanel').boundingBox()).y).toBeGreaterThanOrEqual(stacked.y+stacked.height)
  await b.getByRole('combobox',{name:'Hours',exact:true}).selectOption('Rifiutato')
  for (const page of [a,b]) {
    await page.getByRole('button',{name:'Save decision'}).click()
    await expect(page.locator('#status')).toContainText('Decision saved')
  }
  await a.getByRole('button',{name:'Refresh'}).click()
  await expect(a.locator('#rows')).toContainText('conflict')
  await a.getByRole('button',{name:'Review',exact:true}).click()
  for (const author of ['Alice','Bob']) await expect(a.locator('#history')).toContainText(author)
})

test('PM review header keeps its logo and actions visible on desktop and mobile',async({page})=>{
  await page.goto('/pm.html')
  const header=page.locator('.pm-header'),logo=header.getByAltText('CS-Manager')
  await expect(logo).toBeVisible()
  expect(await logo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900})
    const link=await header.getByRole('link').boundingBox()
    const refresh=await header.getByRole('button',{name:'Refresh'}).boundingBox()
    expect(refresh.x+refresh.width).toBeLessThanOrEqual(width)
    expect(link.x).toBeGreaterThan((await logo.boundingBox()).x)
  }
})
