const {openPage}=require('./navigation.cjs');
const {test,expect}=require('@playwright/test');
const routes=[['overview','overviewView'],['contracts','contractsView'],['profiles','profilesView'],['timesheets','filesView'],['delivery','deliveryView'],['calendar','epCalendarView'],['consumption','costView'],['settings','settingsView'],['log','activityLog'],['guide','guideView']];
async function ready(page){
 await page.goto('/demo/index.html');
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true',{timeout:30000});
}
test('isolated demo validates both timesheets and prepares financial summary',async({page})=>{
 await ready(page);
 await expect(page.locator('#contractRows tr')).toHaveCount(1);
 await openPage(page,'timesheets');
 await expect(page.locator('#rows tr')).toHaveCount(2);
 for(let i=0;i<2;i++){
   await page.locator('#rows button[data-i]').nth(i).click();
   await expect(page.locator('#validateTimesheet')).toBeEnabled();
   await page.locator('#validateTimesheet').click();
 await page.locator('#choiceManual').click();
   await expect(page.locator('#browserPdf')).toBeEnabled();
   await page.locator('#timesheetBack').click();
 }
 await openPage(page,'delivery');
 await page.locator('#mailMonth').selectOption('2026-10');
 await page.locator('#mailCS').selectOption('DEMO/CS001');
 const card=page.locator('#poFiles .dl-card');
 await expect(card).toHaveAttribute('data-stage','pending');
 await expect(card.locator('[data-upload="sheet"]')).toHaveCount(2);
 await expect(card.locator('[data-open-pane="mail"]')).toHaveCount(0);
 const fixtures=async count=>page.evaluate(async count=>{
   const {PDFDocument,PDFHexString}=PDFLib;
   const card=[...document.querySelector('#poFiles').cards.values()][0];
   let dir=savedDirectoryHandle;
   for(const part of card.path.split('/'))dir=await dir.getDirectoryHandle(part,{create:true});
   for(const [i,row] of card.rows.entries()){
     const pdf=await PDFDocument.create();pdf.addPage();pdf.setTitle(row.name);
     if(i<count){
       const signature=pdf.context.obj({Type:'Sig',ByteRange:[0,16,100,25],Contents:PDFHexString.of('0102'),Name:PDFHexString.fromText('Synthetic PDF signer')});
       const field=pdf.context.obj({FT:'Sig',T:PDFHexString.fromText('Signature'),V:pdf.context.register(signature)});
       pdf.getForm().acroForm.addField(pdf.context.register(field));
     }
     const writer=await (await dir.getFileHandle(row.name,{create:true})).createWritable();
     await writer.write(await pdf.save());await writer.close();
   }
   await refreshPoDelivery(true);
 },count);
 await fixtures(1);
 await expect(card.locator('.dl-progress')).toContainText('1/3 PDF');
 await expect(card.locator('.dl-report .dl-signers')).toContainText('Synthetic PDF signer');
 await expect(card.locator('.dl-sheet .po-pdf.review')).toHaveCount(2);
 await expect(card.locator('[data-open-pane="mail"]')).toHaveCount(0);
 await fixtures(3);
 await expect(card.locator('.dl-progress')).toContainText('3/3 PDF');
 await card.locator('[data-mar="confirm"]').click();
 const confirmSignature=card.locator('[data-sheet-action="confirm"]');
 await expect(confirmSignature).toHaveCount(2);
 await confirmSignature.first().click();
 await expect(confirmSignature).toHaveCount(1);
 await confirmSignature.first().click();
 await expect(card).toHaveAttribute('data-stage','ready');
 await card.locator('[data-open-pane="mail"]').click();
 await page.locator('#mailRecipient').fill('demo@example.invalid');
 await page.locator('#prepareFinanceMail').click();
 await expect(page.locator('#financeMailPreview')).toHaveValue(/DEMO\/CS001/);
 await expect(page.locator('#financeMailPreview')).toHaveValue(/Delivery[\\/]1000000001/);
 await page.locator('#dlToLog').click();
 const confirmSent=page.locator('#confirmFinancialSent');
 const sentDate=page.locator('#financialSentAt');
 const trackingStatus=page.locator('#financialTrackingStatus');
 const history=page.locator('#financialHistory');
 await expect(confirmSent).toBeEnabled();
 await expect(history).toContainText('Nessuna consegna registrata');
 await sentDate.fill('');
 await confirmSent.click();
 await expect(trackingStatus).toHaveText('Inserisci data e ora effettive di invio.');
 await expect(sentDate).toBeFocused();
 await expect(sentDate).toHaveAttribute('aria-invalid','true');

 const {local,iso,display,future}=await page.evaluate(()=>{
   const localValue=date=>new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
   const local=localValue(new Date(Date.now()-86400000));
   const date=new Date(local);
   return {local,iso:date.toISOString(),display:new Intl.DateTimeFormat(undefined,{dateStyle:'short',timeStyle:'short'}).format(date),
    future:localValue(new Date(Date.now()+86400000))};
 });
 await sentDate.fill(future);
 await confirmSent.click();
 await expect(trackingStatus).toHaveText('La data e ora di invio non possono essere future.');
 await sentDate.fill(local);
 await page.evaluate(()=>{
   savedDirectoryHandle.requestPermission=async()=> 'denied';
 });
 await confirmSent.click();
 await expect(trackingStatus).toHaveText('Scrittura archivio non autorizzata.');
 await expect(history).toContainText('Nessuna consegna registrata');
 await page.evaluate(()=>{
   window.signatureSteps=[];
   savedDirectoryHandle.requestPermission=async({mode})=>{
     window.signatureSteps.push(mode);
     return 'granted';
   };
 });
 await confirmSent.click();
 await expect(history).toContainText('Invio dichiarato');
 await expect(history).toContainText('demo@example.invalid');
 await expect(history).toContainText(display);
 await page.locator('#dlClose').click();
 await page.locator('#poFilesRefresh').click();
 await expect(card).toHaveAttribute('data-stage','sent');
 await expect(card.locator('[data-open-pane="mail"]')).toHaveCount(0);
 await card.locator('[data-open-pane="history"]').click();
 await page.locator('#reloadFinancialHistory').click();
 await expect(history).toContainText('demo@example.invalid');
});
for(const [width,height,language,dark,collapse] of [[1920,1080,'en',false,false],[1440,900,'fr',true,false],[1280,800,'it',false,true]]){
 test('visual evidence '+width+' '+language,async({page})=>{
  await page.setViewportSize({width,height});await ready(page);
  await page.locator('#workspacePreferences summary').click();
  await page.locator('#language').selectOption(language);
  if(dark)await page.locator('#themeToggle').click();
  await page.locator('#workspacePreferences summary').click();
  if(collapse)await page.locator('#burger').click();
  const prefix='test-results/visual/'+width+'-'+language;
  for(const [route,id] of routes){
   await openPage(page,route);
   await expect(page.locator('#'+id)).toBeVisible();
   await page.screenshot({path:prefix+'/'+route+'.png',fullPage:true,animations:'disabled'});
  }
  await openPage(page,'contracts');
  await page.locator('#contractRows button[data-contract-row]').first().click();
  await expect(page.locator('#contractDetailView')).toBeVisible();
  await page.screenshot({path:prefix+'/contract-detail.png',fullPage:true});
  await openPage(page,'timesheets');
  await page.locator('#rows button[data-i]').first().click();
  await expect(page.locator('#timesheetDetailView')).toBeVisible();
  await page.screenshot({path:prefix+'/timesheet-detail.png',fullPage:true});
  await page.locator('#workspacePreferences summary').click();
  await page.locator('#openChangelog').click();
  await page.locator('#workspacePreferences summary').click();
  await expect(page.locator('#changelogView')).toBeVisible();
  await page.screenshot({path:prefix+'/changelog.png',fullPage:true});
 });
}
