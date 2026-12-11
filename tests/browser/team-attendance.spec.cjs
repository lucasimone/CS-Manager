const {test,expect}=require('@playwright/test');

test('team workspace shares leave between sessions and generates a CSV timesheet without a master',async({page,context})=>{
 await context.addInitScript(()=>{window.showDirectoryPicker=()=>navigator.storage.getDirectory()});
 await page.goto('/?team');
 await page.locator('#connectTeam').click();
 await page.locator('#teamContent summary').click();
 const year=2027;
 // Use the app's XLSX writer with the same Date/Hours worksheet shape as the annual team calendar.
 const data=await page.evaluate(async year=>{
   const dates=[];
   for(let d=new Date(Date.UTC(year,0,1));d.getUTCFullYear()===year;d.setUTCDate(d.getUTCDate()+1)){
     const wd=d.getUTCDay();dates.push([d.toISOString().slice(0,10),wd===0||wd===6?0:wd===5?5:8.5]);
   }
   const blob=new Blob([Uint8Array.from(atob(rosterTemplateBase64),c=>c.charCodeAt(0))]);
   const get=await unzip(blob),workbookDoc=xml(await get('xl/workbook.xml'));
   nodes(workbookDoc,'sheet')[0].setAttribute('name','Working Hours');
   const sheet='<worksheet xmlns="'+sheetNS+'"><sheetData>'+[['Date','Hours'],...dates].map(([d,h],i)=>
     '<row r="'+(i+1)+'"><c r="A'+(i+1)+'" t="inlineStr"><is><t>'+d+'</t></is></c><c r="B'+(i+1)+'" t="inlineStr"><is><t>'+h+'</t></is></c></row>').join('')+'</sheetData></worksheet>';
   const result=await replaceZipEntries(blob,new Map([['xl/workbook.xml',new XMLSerializer().serializeToString(workbookDoc)],['xl/worksheets/sheet1.xml',sheet]]));
   return Array.from(new Uint8Array(await result.arrayBuffer()));
 },year);
 await page.locator('#teamCalendarFile').setInputFiles({name:'hours.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from(data)});
 await expect(page.locator('#teamMessage')).toContainText('Calendar ready');
 await page.locator('#memberName').fill('Demo Member');
 await page.locator('#memberRef').fill('DEMO/01');await page.locator('#memberPO').fill('100000001');
 await page.locator('#memberProfile').fill('DEV - SEN');await page.locator('#memberForm button').click();
 await page.locator('#absenceDate').fill('2027-01-04');
 await page.locator('#absenceType').selectOption('half');await page.locator('#absenceForm button').click();
 await expect(page.locator('#daySummary')).toContainText('Partial: Demo Member');
 const second=await context.newPage();await second.goto('/?team');await second.locator('#connectTeam').click();
 await second.locator('#absenceDate').fill('2027-01-04');
 await expect(second.locator('#daySummary')).toContainText('Partial: Demo Member');
 await second.locator('#teamGenerate').click();
 await second.locator('#rtCsv').setInputFiles({name:'work.csv',mimeType:'text/csv',buffer:Buffer.from('Day_of_month;Tickets;Hours\n4;Task;4.25')});
 await expect(second.locator('#rtTotals')).toContainText('4,25 h');
 const download=second.waitForEvent('download');await second.locator('#rosterForm button[type=submit]').click();
 expect((await download).suggestedFilename()).toContain('2027-01');
 await second.locator('#absenceType').selectOption('clear');await second.locator('#absenceForm button').click();
 await expect(second.locator('#daySummary')).toContainText('Scheduled: Demo Member');
 await page.locator('#absenceForm button').click();
 await expect(page.locator('#teamMessage')).toContainText('This day changed');
});
