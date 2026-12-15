const {test,expect}=require('@playwright/test');

test('team workspace shares leave between sessions and generates a CSV timesheet without a master',async({page,context})=>{
 await context.addInitScript(()=>{window.showDirectoryPicker=()=>navigator.storage.getDirectory()});
 await page.goto('/?team');
 await page.locator('#connectTeam').click();
 await page.getByText('Team members and working calendar',{exact:true}).click();
 const data=await calendarBytes(page,2027);
 await page.locator('#teamCalendarFile').setInputFiles({name:'hours.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from(data)});
 await expect(page.locator('#teamMessage')).toContainText('Calendar ready');
 await page.locator('#memberName').fill('Demo Member');
 await page.locator('#memberRef').fill('DEMO/01');await page.locator('#memberPO').fill('100000001');
 await page.locator('#memberProfile').fill('DEV');await page.locator('#memberForm button').click();
 await expect(page.locator('#teamPerson option[value]:not([value=""])')).toHaveText('Demo Member');
 await expect(page.locator('#teamWorkspace')).toHaveJSProperty('inert',false);
 await expect(page.locator('#teamPerson')).toHaveValue('');
 await expect(page.locator('#teamGenerate')).toBeDisabled();
 await expect(page.locator('#absenceForm button')).toBeDisabled();
 await page.locator('#teamPerson').selectOption({label:'Demo Member'});
 await expect(page.locator('#teamAssignment option')).toHaveText('DEMO/01 · 100000001');
 await expect(page.locator('#teamGenerate')).toBeVisible();
 await expect(page.locator('#attendanceTable')).toBeHidden();
 await page.locator('#teamAvailability summary').click();
 await expect(page.locator('#attendanceTable')).toBeVisible();
 await page.locator('#absenceDate').fill('2027-01-04');
 await page.locator('#absenceType').selectOption('half');await page.locator('#absenceForm button').click();
 await expect(page.locator('#daySummary')).toContainText('Partial: Demo Member');
 const hoursBar=page.locator('#hoursBar');
 await expect(hoursBar).toBeVisible();
 const monthlyTotal=await hoursBar.evaluate(bar=>bar.max);
 expect(monthlyTotal).toBe(156);
 await expect(hoursBar).toHaveJSProperty('value',monthlyTotal-4.25);
 await expect(page.locator('#hoursDetail')).toHaveText('4.25 h of absence this month');
 const second=await context.newPage();await second.goto('/?team');await second.locator('#connectTeam').click();
 await second.locator('#absenceDate').fill('2027-01-04');
 await expect(second.locator('#daySummary')).toContainText('Partial: Demo Member');
 await expect(second.locator('#teamPerson')).toHaveValue('');
 const day=second.locator('[data-date="2027-01-04"]');
 await expect(day).toHaveAttribute('data-state','scheduled');
 await second.locator('#teamPerson').selectOption({label:'Demo Member'});
 await expect(day).toHaveAttribute('data-state','partial');
 await second.locator('#teamGenerate').click();
 await expect(second.locator('#rtProfile')).toBeHidden();
 await expect(second.locator('#rtLevel')).toBeHidden();
 async function dropCsv(row){
   await second.locator('#rtDrop').evaluate((target,row)=>{
     const dataTransfer=new DataTransfer();
     dataTransfer.items.add(new File(['Day_of_month;Tickets;Hours\n'+row],'work.csv',{type:'text/csv'}));
     target.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}));
   },row);
 }
 await dropCsv('4;Task;invalid');
 await expect(second.locator('#rtError')).toContainText('work.csv');
 await expect(second.locator('#rtError')).toContainText('2');
 await expect(second.locator('#rtError')).toContainText('invalid');
 await dropCsv('4;Design for "Visits";4.25');
 await expect(second.locator('#rtTotals')).toContainText('4,25 h');
 const download=second.waitForEvent('download');await second.locator('#rosterForm button[type=submit]').click();
 expect((await download).suggestedFilename()).toContain('2027-01');
 await second.locator('#absenceType').selectOption('clear');await second.locator('#absenceForm button').click();
 await expect(second.locator('#daySummary')).toContainText('Scheduled: Demo Member');
 await page.locator('#absenceForm button').click();
 await expect(page.locator('#teamMessage')).toContainText('This day changed');
});

async function calendarBytes(page,year){
 // Use the app's XLSX writer with the same Date/Hours worksheet shape as the annual team calendar.
 return page.evaluate(async year=>{
   const dates=[];
   for(let d=new Date(Date.UTC(year,0,1));d.getUTCFullYear()===year;d.setUTCDate(d.getUTCDate()+1)){
     const wd=d.getUTCDay();dates.push([d.toISOString().slice(0,10),d.getUTCMonth()===0&&d.getUTCDate()===1||wd===0||wd===6?0:wd===5?5:8.5]);
   }
   const blob=new Blob([Uint8Array.from(atob(rosterTemplateBase64),c=>c.charCodeAt(0))]);
   const get=await unzip(blob),workbookDoc=xml(await get('xl/workbook.xml'));
   nodes(workbookDoc,'sheet')[0].setAttribute('name','Working Hours');
   const sheet='<worksheet xmlns="'+sheetNS+'"><sheetData>'+[['Date','Hours'],...dates].map(([d,h],i)=>
     '<row r="'+(i+1)+'"><c r="A'+(i+1)+'" t="inlineStr"><is><t>'+d+'</t></is></c><c r="B'+(i+1)+'" t="inlineStr"><is><t>'+h+'</t></is></c></row>').join('')+'</sheetData></worksheet>';
   const result=await replaceZipEntries(blob,new Map([['xl/workbook.xml',new XMLSerializer().serializeToString(workbookDoc)],['xl/worksheets/sheet1.xml',sheet]]));
   return Array.from(new Uint8Array(await result.arrayBuffer()));
 },year);
}
test('annual folder reads independent sources on open and refresh',async({page})=>{
 await page.addInitScript(()=>{window.showDirectoryPicker=()=>navigator.storage.getDirectory()});
 await page.goto('/?team');
 const write=(name,bytes)=>page.evaluate(async({name,bytes})=>{
   const dir=await navigator.storage.getDirectory(),file=await dir.getFileHandle(name,{create:true}),w=await file.createWritable();
   await w.write(typeof bytes==='string'?bytes:new Uint8Array(bytes));await w.close();
 },{name,bytes});
 const roster=person=>JSON.stringify({format:'cs-manager-team-v1',people:[{person,ref:'CS',po:'PO',profile:'DEV - SEN'}]});
 await write('Working_hours_2027.xlsx',await calendarBytes(page,2027));
 await page.locator('#connectTeam').click();
 await expect(page.locator('#teamMessage')).toContainText('Loaded Working_hours_2027.xlsx');
 await expect(page.locator('#teamMonth')).toHaveValue(/^2027-/);
 await page.locator('#teamMonth').fill('2027-01');
 const day=date=>page.locator('#weekGrid button[data-date="'+date+'"]');
 await expect(day('2027-01-08')).toContainText('Short Friday');
 await expect(day('2027-01-01')).toContainText('EP closed');
 await expect(day('2027-01-01')).toContainText('LU + BE holiday');
 await expect(day('2027-01-02')).not.toContainText('EP closed');
 await day('2027-01-18').click();
 await expect(page.locator('#teamDayEvents')).toContainText('Plenary · Strasbourg');
 await page.locator('#teamMonth').fill('2027-11');
 await day('2027-11-11').click();
 await expect(page.locator('#teamDayEvents')).toContainText('Plenary · Brussels');
 await expect(page.locator('#teamDayEvents')).toContainText('Armistice Day · Belgium');
 await expect(day('2027-11-11')).toContainText('8.5 h');
 await write('CS-Manager-team.json',roster('Demo One'));
 await page.locator('#reloadTeam').click();
 await expect(page.locator('#teamGenerate')).toBeDisabled();
 await page.locator('#teamPerson').selectOption({label:'Demo One'});
 await expect(page.locator('#teamGenerate')).toBeEnabled();
 await expect(page.locator('#teamPerson option[value]:not([value=""])')).toHaveText('Demo One');
 await write('Working_hours_2027.xlsx','invalid');
 await write('CS-Manager-team.json',roster('Demo Two'));
 await page.locator('#reloadTeam').click();
 await expect(page.locator('#teamMessage')).toContainText('Working_hours_2027.xlsx —');
 await expect(page.locator('#teamPerson option[value]:not([value=""])')).toHaveText('Demo Two');
 await expect(page.locator('#teamGenerate')).toBeDisabled();
});

test('manager publishes working days in the attendance folder for a new team session',async({page,context})=>{
 await context.addInitScript(()=>{window.showDirectoryPicker=()=>navigator.storage.getDirectory()});
 await page.goto('/');
 await page.evaluate(()=>{
   contractDetails=[{po:'PO1',ref:'CS1',status:'ACTIVE'}];
   roster=[{person:'Shared member',po:'PO1',ref:'CS1',profile:'DEV'}];
   epCalendar={dates:{'2027-01-08':5},metadata:{},errors:[]};
   document.querySelector('#publishTeamRoster').click();
 });
 await expect(page.locator('#pmReport')).toContainText('1 calendar days');
 await page.evaluate(()=>{
   epCalendar={dates:{'2028-01-03':8.5},metadata:{},errors:[]};
   document.querySelector('#publishTeamRoster').click();
 });
 await expect(page.locator('#pmReport')).toContainText('2 calendar days');
 const second=await context.newPage();await second.goto('/?team');
 // Hold the settings write open, as can happen on a slower browser profile.
 await second.evaluate(()=>{
   const save=window.storedHandle;
   window.storedHandle=async(key,value,...rest)=>{
     if(value)await new Promise(resolve=>{window.finishTeamSettingsWrite=resolve});
     return save(key,value,...rest);
   };
 });
 await second.locator('#connectTeam').click();
 await second.waitForFunction(()=>typeof window.finishTeamSettingsWrite==='function');
 await expect(second.locator('#teamMonth')).toBeHidden();
 await second.evaluate(()=>window.finishTeamSettingsWrite());
 await second.locator('#teamMonth').fill('2027-01');
 await expect(second.locator('#teamPerson option[value]:not([value=""])')).toHaveText('Shared member');
 await expect(second.locator('[data-date="2027-01-08"]')).toContainText('Short Friday');
 await second.locator('#teamMonth').fill('2028-01');
 await expect(second.locator('[data-date="2028-01-03"]')).toContainText('8.5 h');
});

test('absence controls align on desktop and stack on mobile',async({page})=>{
 await page.addInitScript(()=>{window.showDirectoryPicker=()=>navigator.storage.getDirectory()});
 await page.goto('/?team');
 await page.locator('#connectTeam').click();
 const controls=page.locator('#absenceForm :is(input,select,button):visible');
 await page.setViewportSize({width:1280,height:800});
 await expect(controls).toHaveCount(3);
 await page.locator('#absenceType').selectOption('hours');
 await expect(controls).toHaveCount(4);
 const bounds=()=>controls.evaluateAll(items=>items.map(item=>item.getBoundingClientRect().toJSON()));
 const desktop=await bounds();
 expect(new Set(desktop.map(box=>box.bottom)).size).toBe(1);
 expect(desktop.every(box=>box.height===44)).toBe(true);
 await page.setViewportSize({width:390,height:844});
 const mobile=await bounds();
 expect(mobile.every((box,i)=>box.right<=390&&(!i||box.top>=mobile[i-1].bottom))).toBe(true);
});
