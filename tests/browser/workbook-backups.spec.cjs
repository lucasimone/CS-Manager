const {test,expect}=require('@playwright/test');

test('backups contain the latest three originals and storage failure protects the master',async({page})=>{
  await page.goto('/');
  const result=await page.evaluate(async()=>{
    let file,writes=0;
    const handle={getFile:async()=>file,createWritable:async()=>{writes++;return {}}};
    for(const text of ['one','two','three','four']){
      file=new File([text],'sample.xlsx');
      await backedUpWorkbookWriter(handle,await workbookHash(file));
    }
    const copies=await workbookCopies(file.name);
    workbookCopies=async()=>{throw Error('Storage full')};
    let message;
    try{await backedUpWorkbookWriter(handle,await workbookHash(file))}catch(error){message=error.message}
    return {contents:await Promise.all(copies.map(c=>c.blob.text())),writes,message};
  });
  expect(result).toEqual({contents:['four','three','two'],writes:4,message:'Storage full'});
});
