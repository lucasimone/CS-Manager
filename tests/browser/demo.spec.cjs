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
   await expect(page.locator('#browserPdf')).toBeEnabled();
   await page.locator('#timesheetBack').click();
 }
 await openPage(page,'delivery');
 await page.locator('#mailMonth').selectOption('2026-10');
 await page.locator('#mailCS').selectOption('DEMO/CS001');
 await page.locator('#mailLocation').fill('DEMO/excel');
 await expect(page.locator('#financialNextStep')).toContainText('Financial Officer');
 await page.locator('#mailRecipient').fill('demo@example.invalid');
 await expect(page.locator('#financialNextStep')).toContainText('Prepara riepilogo');
 await expect(page.locator('#prepareFinanceMail')).toBeDisabled();
 await page.locator('#pickPdfFolder').click();
 await expect(page.locator('#pdfTrackingRows [data-signature-index]')).toHaveCount(2);
 const writePdf=async(signed)=>{
   await page.evaluate(async enabled=>{
     const handles=pdfTrackingSnapshot.rows.map(row=>row.pdf.handle);
     if(enabled)window.originalDemoPdfs=await Promise.all(handles.map(handle=>handle.getFile()));
     for(const [index,handle] of handles.entries()){
       let payload=window.originalDemoPdfs[index];
       if(enabled){
         const {PDFDocument,PDFHexString,PDFString}=PDFLib;
         const pdf=await PDFDocument.create();
         pdf.addPage();
         if(index===0){
           const signature=pdf.context.obj({Type:'Sig',ByteRange:[0,16,100,25],
             Contents:PDFHexString.of('0102'),Name:PDFHexString.fromText('Synthetic PDF signer')});
           const field=pdf.context.obj({FT:'Sig',T:PDFString.of('Signature'),V:pdf.context.register(signature)});
           pdf.getForm().acroForm.addField(pdf.context.register(field));
         }
         payload=await pdf.save();
       }
       const writer=await handle.createWritable();
       await writer.write(payload);
       await writer.close();
     }
   },signed);
   await page.locator('#refreshPdfTracking').click();
 };
 await writePdf(true);
 await expect(page.locator('#pdfTrackingRows [data-pdf-signature="detected"]')).toContainText('Synthetic PDF signer');
 await expect(page.locator('#pdfTrackingRows [data-pdf-signature="none"]')).toHaveCount(1);
 await expect(page.locator('#pdfTrackingRows [data-signature-index]').first()).toHaveText('Conferma firma DISP');
 await writePdf(false);
 await expect(page.locator('#pdfTrackingRows [data-pdf-signature="unknown"]')).toHaveCount(2);
 const confirmSignature=page.locator('#pdfTrackingRows [data-signature-index]');
 const signatureError=page.locator('#pdfTrackingError');
 const author=await page.locator('#userName').evaluate(input=>{
   const name=input.value;
   input.value='';
   return name;
 });
 await confirmSignature.first().click();
 await expect(signatureError).toContainText('Inserisci il nome utente');
 await page.locator('#userName').evaluate((input,name)=>{input.value=name},author);

 await page.evaluate(()=>{
   savedDirectoryHandle.requestPermission=()=>new Promise(resolve=>{window.denyWrite=()=>resolve('denied')});
 });
 await confirmSignature.first().click();
 await expect(confirmSignature.first()).toHaveAttribute('aria-busy','true');
 await expect(confirmSignature.first()).toBeDisabled();
 await page.evaluate(()=>window.denyWrite());
 await expect(signatureError).toContainText('Scrittura archivio non autorizzata.');
 await page.evaluate(()=>renderDeliveryReview());
 await expect(signatureError).toBeVisible();
 await expect(confirmSignature.first()).toHaveText('Conferma firma DISP');

 await page.evaluate(()=>{
   window.signatureSteps=[];
   savedDirectoryHandle.requestPermission=async({mode})=>{
     window.signatureSteps.push(mode);
     return 'granted';
   };
   const verify=verifyFinanceScope;
   verifyFinanceScope=async(scope)=>{
     window.signatureSteps.push('verify');
     return verify(scope);
   };
   const entries=pdfTrackingFolder.entries;
   pdfTrackingFolder.entries=async function*(){
     window.signatureSteps.push('scan');
     yield* entries.call(this);
   };
 });
 const dialogs=[];
 page.on('dialog',async dialog=>{dialogs.push(dialog.message());await dialog.accept()});
 for(let i=0;i<2;i++){
   await confirmSignature.nth(i).click();
   await expect(confirmSignature.nth(i)).toHaveText('Revoca conferma');
 }
 expect(dialogs).toEqual([]);
 await expect(signatureError).toBeHidden();
 expect(await page.evaluate(()=>window.signatureSteps)).toEqual(['readwrite','verify','readwrite','verify']);
 await confirmSignature.first().click();
 await expect(confirmSignature.first()).toHaveText('Conferma firma DISP');
 await confirmSignature.first().click();
 await expect(confirmSignature.first()).toHaveText('Revoca conferma');
 await page.locator('#refreshPdfTracking').click();
 await expect(confirmSignature.first()).toHaveText('Revoca conferma');
 await expect(confirmSignature.last()).toHaveText('Revoca conferma');
 await expect(page.locator('#prepareFinanceMail')).toBeDisabled();
 await page.evaluate(async()=>{
   const folder=pdfTrackingFolder;
   const report=await folder.getFileHandle('Monthly Activity Report.pdf',{create:true});
   const writer=await report.createWritable();await writer.write('%PDF-1.4 unsigned');await writer.close();
   window.showOpenFilePicker=async()=>[report];
 });
 await page.locator('#pickActivityReport').click();
 await expect(page.locator('#activityReportStatus')).toContainText('nessuna firma digitale');
 await expect(page.locator('#prepareFinanceMail')).toBeDisabled();
 await page.evaluate(async()=>{
   const pdf=await PDFLib.PDFDocument.create();pdf.addPage();
   const sig=pdf.context.obj({Type:'Sig',ByteRange:[0,16,100,25],Contents:PDFLib.PDFHexString.of('0102')});
   const field=pdf.context.obj({FT:'Sig',T:PDFLib.PDFString.of('Report signature'),V:pdf.context.register(sig)});
   pdf.getForm().acroForm.addField(pdf.context.register(field));
   const [report]=await window.showOpenFilePicker();const writer=await report.createWritable();
   await writer.write(await pdf.save());await writer.close();
 });
 await page.locator('#pickActivityReport').click();
 await expect(page.locator('#deliveryReadiness .finance-check-row').filter({hasText:'Monthly Activity Report'})).toContainText('Firma rilevata');
 await expect(page.locator('#prepareFinanceMail')).toBeEnabled();
 await page.locator('#prepareFinanceMail').click();
 await expect(page.locator('#financeMailPreview')).toHaveValue(/Monthly total: €1,420\.00/);
 await expect(page.locator('#financeMailPreview')).toHaveValue(/Monthly Activity Report: DEMO\/2026\/10\/DEMO PDFs\/Monthly Activity Report.pdf/);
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
 await page.locator('#prepareFinanceMail').click();
 await expect(confirmSent).toBeEnabled();
 await expect(sentDate).toHaveValue(local);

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
 expect(dialogs).toHaveLength(1); // Only revoking the DISP confirmation asks for confirmation.
 await expect(history).toContainText('Invio dichiarato');
 await expect(page.locator('#mailCS option:checked')).toHaveAttribute('label',/✓ Consegnato/);
 await expect(history).toContainText('demo@example.invalid');
 await expect(history.locator('tbody time').first()).toHaveAttribute('datetime',iso);
 await expect(history.locator('tbody time').first()).toHaveText(display);
 expect((await page.evaluate(()=>window.signatureSteps)).slice(0,2)).toEqual(['readwrite','verify']);

 await confirmSent.click();
 await expect(trackingStatus).toHaveText('Questa consegna è già registrata.');
 await expect(history.locator('tbody tr')).toHaveCount(1);
 await page.locator('#reloadFinancialHistory').click();
 await expect(history.locator('tbody time').first()).toHaveAttribute('datetime',iso);
 await expect(history.locator('tbody time').first()).toHaveText(display);
 await page.screenshot({path:'test-results/demo-delivery-validated.png',fullPage:true});
 const archiveName='CS-Manager-controls.json';
 const savedArchive=await page.evaluate(async name=>{
   const handle=await (await savedDirectoryHandle.getDirectoryHandle('CS-Manager-config')).getFileHandle(name);
   return (await handle.getFile()).text();
 },archiveName);
 await page.reload();
 await expect(page.locator('#demoBanner')).toHaveAttribute('data-ready','true');
 await openPage(page,'timesheets');
 await page.locator('#rows button[data-i]').first().click();
 await expect(page.locator('#timesheetSteps button').nth(1)).toBeDisabled();

 // The synthetic filesystem is disposable. Restore only its saved archive after reloading.
 await page.evaluate(async({name,contents})=>{
   const handle=await (await savedDirectoryHandle.getDirectoryHandle('CS-Manager-config')).getFileHandle(name);
   const writer=await handle.createWritable();
   await writer.write(contents);
   await writer.close();
   await runAnalysis(true);
 },{name:archiveName,contents:savedArchive});
 await openPage(page,'delivery');
 await page.locator('#mailMonth').selectOption('2026-10');
 await expect(page.locator('#tmCollection [data-delivery-key]').filter({hasText:'✓ Consegnato'})).toBeVisible();
 await page.locator('#mailCS').selectOption('DEMO/CS001');
 const savedConfirmation=page.locator('#pdfTrackingRows td').filter({hasText:'Conferma salvata · PDF da verificare'});
 await expect(savedConfirmation).toHaveCount(2);
 await expect(confirmSignature).toHaveCount(0);

 await page.locator('#pickPdfFolder').click();
 await expect(confirmSignature).toHaveCount(2);
 await expect(confirmSignature.first()).toHaveText('Revoca conferma');
 await expect(confirmSignature.last()).toHaveText('Revoca conferma');

 await page.evaluate(async()=>{
   const handle=pdfTrackingSnapshot.rows[0].pdf.handle;
   const writer=await handle.createWritable();
   await writer.write('%PDF-1.4\n% changed synthetic PDF\n%%EOF');
   await writer.close();
 });
 await page.locator('#refreshPdfTracking').click();
 await expect(confirmSignature.first()).toHaveText('Conferma firma DISP');
 await expect(confirmSignature.last()).toHaveText('Revoca conferma');
 await expect(page.locator('#pdfTrackingRows td').filter({hasText:'Conferma precedente · da verificare'})).toHaveCount(1);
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
