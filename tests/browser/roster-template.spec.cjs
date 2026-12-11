const {test,expect}=require('@playwright/test');
const {openPage}=require('./navigation.cjs');

test('download a missing resource template with calendar styles and month-end formulas',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await openPage(page,'timesheets');
 await page.evaluate(()=>{
   roster.push({...roster[0],person:'Demo VAN TEST',profile:'DEV - SEN'});
   for(let day=1;day<=31;day++){
     const date='2026-12-'+String(day).padStart(2,'0');
     epCalendar.dates[date]=day===25?0:day===4?5:8.5;
   }
   update();
 });
 await page.locator('#rosterMonth').fill('2026-12');
 await page.locator('#roster summary').click();
 await page.locator('#roster li').filter({hasText:'Demo VAN TEST'}).locator('[data-roster-template]').click();
 await expect(page.locator('#rtSurname')).toHaveValue('VAN TEST');
 const download=page.waitForEvent('download');
 await page.locator('#rosterForm button[type=submit]').click();
 const saved=await download;
 expect(saved.suggestedFilename()).toBe('TS-DEMOCS001-2026-12-DemoVANTEST.xlsx');
 const data=require('node:fs').readFileSync(await saved.path()).toString('base64');
 const result=await page.evaluate(async data=>{
   const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'blank.xlsx');
   const get=await unzip(file),doc=xml(await get('xl/worksheets/sheet1.xml'));
   const val=ref=>doc.querySelector('c[r="'+ref+'"]')?.textContent;
   const parsed=await parseTS(file,'2026-12');
   return [parsed.reference,parsed.person,parsed.period,val('D10'),val('C17'),val('C18'),val('C37'),val('B43'),val('D44'),val('E44'),val('C13')];
 },data);
 expect(result).toEqual(['DEMO/CS001','Demo VAN TEST','2026-12','DEV - SEN','Saturday','Sunday','EP Closure','31','SUM(D13:D43)0','SUM(E13:E43)0','']);
});

test('November and leap February keep totals at row 43 and use the legend fills across B–M',async({page})=>{
 await page.goto('/');
 const checks=await page.evaluate(async()=>{
  const results=[];
  for(const [month,count] of [['2026-11',30],['2028-02',29],['2027-02',28]]){
   const dates={};
   for(let d=1;d<=count;d++)dates[month+'-'+String(d).padStart(2,'0')]=8.5;
   dates[month+'-02']=0;dates[month+'-06']=5;
   epCalendar={dates,errors:[]};
   const {blob}=await generateRosterTimesheet({ref:'TEST/CS1',po:'1000000001'},month,'Demo','TEST','DEV','SEN');
   const get=await unzip(blob),doc=xml(await get('xl/worksheets/sheet1.xml')),styles=xml(await get('xl/styles.xml')).querySelector('cellXfs').children;
   const cell=id=>doc.querySelector('c[r="'+id+'"]'),fill=id=>styles[Number(cell(id).getAttribute('s'))].getAttribute('fillId');
   const legendMatches=(day,legend)=>[...'BCDEFGHIJKLM'].every(col=>fill(col+(day+12))===fill('O'+legend));
   results.push([cell('B'+(count+12)).textContent,cell('D43').textContent,cell('E43').textContent]);
   if(month==='2026-11')results.push([legendMatches(2,17),legendMatches(6,15),legendMatches(13,16),cell('C14').textContent,cell('C18').textContent]);
  }
  return results;
 });
 expect(checks).toEqual([['30','SUM(D13:D42)0','SUM(E13:E42)0'],[true,true,true,'EP Closure',''],['29','SUM(D13:D42)0','SUM(E13:E42)0'],['28','SUM(D13:D42)0','SUM(E13:E42)0']]);
});

test('roster reminder addresses the person and includes the selected monthly share',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 const draft=await page.evaluate(()=>{
   $('#deliveryBasePath').value='//files/Timesheets/2026';
   return rosterReminder({...roster[0],person:'Demo Example',email:'demo@example.invalid'},'2026-11');
 });
 const url=new URL(draft);
 expect(decodeURIComponent(url.pathname)).toBe('demo@example.invalid');
 expect(url.searchParams.get('subject')).toContain('11/2026');
 expect(url.searchParams.get('body')).toContain('//files/Timesheets/2026/11');
 expect(url.searchParams.get('body')).toContain('Demo Example');
});

test('roster actions align between rows and fit narrow screens',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await openPage(page,'timesheets');
 await page.locator('#rosterMonth').fill('2026-11');
 await page.locator('#roster summary').click();
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  const positions=await page.locator('#roster li').evaluateAll(rows=>rows.map(row=>{
   const [generate,remind]=[...row.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
   return {left:generate.left,right:generate.right,reminder:remind.left,end:remind.right,limit:row.getBoundingClientRect().right};
  }));
  expect(positions.length).toBeGreaterThan(1);
  for(const p of positions){
   expect(p.left).toBe(positions[0].left);
   expect(p.reminder).toBe(positions[0].reminder);
   expect(p.right).toBeLessThanOrEqual(p.reminder);
   expect(p.end).toBeLessThanOrEqual(p.limit+1);
  }
 }
});

test('CSV import combines daily tickets and writes the reviewed split and cached totals',async({page})=>{
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await openPage(page,'timesheets');
 await page.evaluate(()=>{
   roster.push({...roster[0],person:'Demo CSV',profile:'DEV - SEN'});
   update();
 });
 await page.locator('#rosterMonth').fill('2026-10');
 await page.locator('#roster summary').click();
 await page.locator('#roster li').filter({hasText:'Demo CSV'}).locator('[data-roster-template]').click();
 const input=page.locator('#rtCsv');
 const upload=content=>input.setInputFiles({name:'summary.csv',mimeType:'text/csv',buffer:Buffer.from(content)});
 await upload('Day_of_month; Tickets; Hours\n32;Task;2');
 await expect(page.locator('#rtError')).not.toBeEmpty();
 await upload('Day_of_month; Tickets; Hours\n05;"Task A; details";2,25\n05;Task B;1\n06;Task C;4\n12;Task D;4\n13;Task E;3,25');
 await expect(page.locator('#rtTotals')).toContainText('On-site: 7,25 h');
 await page.locator('#rtMode').selectOption('weeks');
 await page.locator('#rtImport summary').click();
 const selectors=page.locator('#rtDays select');
 await expect(selectors.nth(0)).toHaveValue('OS');
 await expect(selectors.nth(1)).toHaveValue('OS');
 await expect(selectors.nth(2)).toHaveValue('NS');
 await selectors.first().selectOption('NS');
 await expect(page.locator('#rtTotals')).toContainText('Near-site: 10,5 h');
 const downloading=page.waitForEvent('download');
 await page.locator('#rosterForm button[type=submit]').click();
 const saved=await downloading;
 const bytes=require('node:fs').readFileSync(await saved.path()).toString('base64');
 const data=await page.evaluate(async b64=>{
   const file=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],'timesheet.xlsx');
   const book=await workbook(file),sheet=await book.read(book.sheets[0]);
   const parsed=await parseTS(file,'2026-10');
   return [sheet.get(16,2),Number(sheet.get(16,4)),Number(sheet.get(17,3)),Number(sheet.get(43,3)),Number(sheet.get(43,4)),parsed.os,parsed.ns];
 },bytes);
 expect(data).toEqual(['Task A; details\nTask B',3.25,4,4,10.5,4,10.5]);
});
