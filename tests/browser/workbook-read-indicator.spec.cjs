const {test,expect}=require('@playwright/test');

test('restoring the workbook after reload displays its name until reading ends',async({page})=>{
  await page.addInitScript(()=>{
    window.showOpenFilePicker=async()=>[];
    window.showDirectoryPicker=async()=>{};
    const open=indexedDB.open.bind(indexedDB);
    indexedDB.open=(name,...args)=>{
      if(name!=='ts-checker-settings')return open(name,...args);
      const request={result:{transaction:()=>{const tx={objectStore:()=>({get:key=>{
        const read={result:key==='master'?{
          name:'Sample.xlsx',queryPermission:async()=>'granted',
          getFile:()=>new Promise((resolve,reject)=>{window.failRead=()=>reject(Error('Read failed'))})
        }:null};
        setTimeout(()=>{read.onsuccess?.();tx.oncomplete?.()},0);
        return read;
      }})};return tx},close(){}}};
      setTimeout(()=>request.onsuccess?.(),0);
      return request;
    };
  });
  await page.goto('/');
  await page.reload();
  const notice=page.locator('#masterReadNotice');
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('Sample.xlsx');
  await page.waitForFunction(()=>typeof window.failRead==='function');
  await page.evaluate(()=>window.failRead());
  await expect(notice).toBeHidden();
});
