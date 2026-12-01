const {test,expect}=require('@playwright/test');

test('backups rotate by file identity, even when two workbooks share a name',async({page})=>{
  await page.goto('/');
  const result=await page.evaluate(async()=>{
    const root=await navigator.storage.getDirectory();
    const first=await root.getDirectoryHandle('first',{create:true});
    const second=await root.getDirectoryHandle('second',{create:true});
    const a=await first.getFileHandle('sample.xlsx',{create:true});
    const b=await second.getFileHandle('sample.xlsx',{create:true});
    const seed=await a.createWritable();
    await seed.write('one');
    await seed.close();
    savedMasterHandle=a;
    for(const text of ['two','three','four','five']){
      loadedWorkbookHash=await workbookHash(await a.getFile());
      await commitWorkbook(a,loadedWorkbookHash,new Blob([text]));
    }
    const aliases=await first.getFileHandle('sample.xlsx');
    const key=await workbookBackupKey(aliases,false);
    savedMasterHandle=b;
    loadedWorkbookHash=await workbookHash(await b.getFile());
    await commitWorkbook(b,loadedWorkbookHash,new Blob(['other']));
    const other=await workbookBackupKey(b,false);
    const copies=await workbookCopies(key);
    const otherCopies=await workbookCopies(other);
    return {contents:await Promise.all(copies.map(c=>c.blob.text())),other:await otherCopies[0].blob.text(),distinct:key!==other};
  });
  expect(result).toEqual({contents:['four','three','two'],other:'',distinct:true});
});

test('backup failure protects the master, and external changes abort the writer before close',async({page})=>{
  await page.goto('/');
  const result=await page.evaluate(async()=>{
    let file=new File(['original'],'sample.xlsx'),writes=0,closes=0,aborts=0;
    const handle={
      name:file.name,getFile:async()=>file,
      createWritable:async()=>({
        async write(){writes++;file=new File(['external'],file.name)},
        async close(){closes++},
        async abort(){aborts++}
      })
    };
    savedMasterHandle=handle;
    loadedWorkbookHash=await workbookHash(file);
    const copy=new Blob(['changed']),saveCopies=workbookCopies;
    const attempt=async()=>{try{await commitWorkbook(handle,loadedWorkbookHash,copy)}catch(error){return error.message}};
    workbookCopies=async()=>{throw new DOMException('Storage full','QuotaExceededError')};
    const storageError=await attempt();
    workbookCopies=saveCopies;
    const conflict=await attempt();
    return {storageError,conflict,writes,closes,aborts,disk:await file.text()};
  });
  expect(result).toEqual({storageError:'Storage full',conflict:expect.stringContaining('Excel è cambiato'),writes:1,closes:0,aborts:1,disk:'external'});
});

test('a concurrent tab cannot overwrite the first saved change',async({context,page})=>{
  const second=await context.newPage();
  await Promise.all([page.goto('/'),second.goto('/')]);
  const hash=await page.evaluate(async()=>{
    const root=await navigator.storage.getDirectory();
    const handle=await root.getFileHandle('shared.xlsx',{create:true});
    return workbookHash(await handle.getFile());
  });
  const result=await Promise.all([page,second].map((tab,index)=>tab.evaluate(async({hash,index})=>{
    const root=await navigator.storage.getDirectory();
    const handle=await root.getFileHandle('shared.xlsx');
    savedMasterHandle=handle;
    loadedWorkbookHash=hash;
    try{await commitWorkbook(handle,hash,new Blob([String(index)]));return String(index)}
    catch(error){return error.message}
  },{hash,index})));
  const winner=result.find(value=>value==='0'||value==='1');
  expect(winner).toBeDefined();
  expect(result.filter(value=>value.includes('Excel è cambiato'))).toHaveLength(1);
  expect(await page.evaluate(async()=>{
    const root=await navigator.storage.getDirectory();
    return (await (await root.getFileHandle('shared.xlsx')).getFile()).text();
  })).toBe(winner);
});
