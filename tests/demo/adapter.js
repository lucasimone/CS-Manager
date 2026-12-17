// QA-only adapter: embedded synthetic bytes, disposable writes, no native handles.
function demoDirectory(name){
 const children=new Map();
 return {kind:'directory',name,children,
   async queryPermission(){return 'granted'},
   async requestPermission(){return 'granted'},
   async *entries(){yield* children.entries()},
   async resolve(handle){
     if(handle===this)return [];
     for(const [name,child] of children){
       if(handle===child)return [name];
       if(child.kind==='directory'){const path=await child.resolve(handle);if(path)return [name,...path]}
     }
     return null;
   },
   async getDirectoryHandle(name,{create=false}={}){
     if(create&&!children.has(name))children.set(name,demoDirectory(name));
     const handle=children.get(name);
     if(!handle||handle.kind!=='directory')throw new DOMException('Synthetic directory not found','NotFoundError');
     return handle;
   },
   async getFileHandle(name,{create=false}={}){
     if(!children.has(name)&&create)children.set(name,demoFile(name,new Uint8Array()));
     const h=children.get(name);
     if(!h||h.kind!=='file')throw new DOMException('Synthetic file not found','NotFoundError');
     return h;
   }
 };
}
function demoFile(name,bytes){
 let blob=new Blob([bytes]);
 return {kind:'file',name,async queryPermission(){return 'granted'},async requestPermission(){return 'granted'},
   async getFile(){return new File([blob],name)},
   async createWritable(){
     let pending=blob,closed=false;
     return {async write(value){if(closed)throw Error('Writer closed');pending=new Blob([value])},
       async close(){if(closed)throw Error('Writer closed');blob=pending;closed=true},
       async abort(){closed=true}};
   }
 };
}
function decodeDemo(value){return Uint8Array.from(atob(value),c=>c.charCodeAt(0))}
async function startDemo(){
 const banner=document.createElement('div');
 banner.id='demoBanner';banner.setAttribute('role','status');
 banner.style.cssText='position:relative;z-index:1;padding:6px 12px;background:#573d91;color:white;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;font:600 12px system-ui';
 const label=document.createElement('span');label.textContent=demoExpanded?'Demo · Disney film projects · fictional contracts and budgets':'DEMO / QA — synthetic data only · changes reset on reload';
 const reset=document.createElement('button');reset.id='demoReset';reset.textContent='Reset demo';reset.style.cssText='background:white;color:#573d91;padding:3px 10px;border:0;border-radius:4px';
 reset.onclick=()=>{if(confirm('Reset synthetic demo data?'))location.reload()};
 const exit=document.createElement('a');exit.id='demoExit';exit.href='../';exit.target='_blank';exit.rel='noopener noreferrer';exit.textContent='Open production';exit.style.cssText='color:white;text-decoration:underline';banner.append(label,exit,reset);
 if(demoExpanded){
   const download=document.createElement('button');
   download.id='demoDownloadWorkbook';download.textContent='Download sample Excel';download.style.cssText=reset.style.cssText;
   download.onclick=()=>downloadWorkbook(new Blob([decodeDemo(demoFixtures['master.xlsx'])],
     {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'CS-Manager-demo-film.xlsx');
   banner.insertBefore(download,exit);
 }
 const loading=document.createElement('dialog');
 loading.id='demoLoading';
 loading.textContent='Preparazione dei timesheet di prova…';
 document.body.append(loading);
 loading.oncancel=e=>e.preventDefault();
 loading.showModal();
 document.body.prepend(banner);
 if(demoExpanded&&location.hash==='#disp'){
   label.textContent='DISP · Caricamento dei timesheet di prova…';
   for(const k of Object.keys(demoFixtures).filter(k=>k!=='master.xlsx').slice(8))delete demoFixtures[k];
 }
 document.title='CS-Manager — DEMO / QA';
 for(const id of ['pickMaster','pickDirectory','reconnectMaster','reconnectDirectory','master','yearFolder','files','folder','nativeMasterLabel']){
   const node=$('#'+id);if(!node)continue;
   node.disabled=true;node.classList.add('hidden');node.onclick=null;node.onchange=null;
 }
 // Defense in depth: never invoke production handle persistence or native pickers.
 storedHandle=async()=>{throw Error('Persistent handles disabled in demo')};
 window.showOpenFilePicker=async()=>{throw new DOMException('Demo only','AbortError')};
 window.showDirectoryPicker=async()=>{throw new DOMException('Demo only','AbortError')};
 // Disable external email actions while retaining production draft preparation.
 $('#openFinanceMail').onclick=()=>{$('#financeMailStatus').textContent='DEMO: email opening disabled.'};
 $('#pmContactOpen').onclick=()=>{alert('DEMO: email opening disabled.')};
 window.print=()=>{alert('DEMO: native printing disabled.')};
 const year=demoDirectory('2026');
 for(const [key,value] of Object.entries(demoFixtures)){
   if(key==='master.xlsx')continue;
   const parts=key.split('/'),month=parts[1],name=parts.at(-1);
   const dir=await year.getDirectoryHandle(month,{create:true});
   dir.children.set(name,demoFile(name,decodeDemo(value)));
 }
 savedMasterHandle=demoFile('master.xlsx',decodeDemo(demoFixtures['master.xlsx']));
 savedDirectoryHandle=year;editedMasterFile=null;
 $('#userName').value='Demo reviewer';updateTopUser();$('#skipPrefix').value='SKIP';
 $('#deliveryBasePath').value='DEMO/2026';
 handleStatus('master',savedMasterHandle,true);handleStatus('directory',year,true);
 await activateMaster(await savedMasterHandle.getFile());
 await runAnalysis();
 const expectedFiles=Object.keys(demoFixtures).length-1;
 if(results.length!==expectedFiles||!masterLoaded)throw Error('Synthetic analysis failed');
 if(demoExpanded){
   // Seed a representative mix of saved validation states via the real archive store.
   const seedBatch=await controlStore.beginBatch(year);
   for(let i=0;i<results.length;i++){
     const x=results[i];
     if(x.status!=='ok'||!x.controlEvaluation||!x.sourceHandle||!x.controlSignature||x.controlBlocked)continue;
     if(i%3!==0){
       await seedBatch.stage({directory:x.controlDirectory,path:x.controlPath,sourceHandle:x.sourceHandle,expectedSourceHash:x.controlSourceHash,expectedRevision:x.controlRevision,context:x.controlContext,checks:archiveTimesheetChecks(x.controlEvaluation.checks),author:'Demo reviewer',validated:true});
     }
   }
   await seedBatch.commit();
   const candidates=results.filter(x=>x.status==='ok'&&x.controlEvaluation&&x.sourceHandle&&!x.controlBlocked).slice(0,2);
   for(const x of candidates){const current=await controlStore.readControl(year,x.controlPath);await controlStore.setExclusion(year,x.controlPath,x.sourceHandle,x.controlSourceHash,null,current.revision,true,'Synthetic demonstration exclusion','Demo reviewer');}
   await runAnalysis();
 }
 const syntheticPdfs=new Map();
 $('#pickPdfFolder').onclick=async()=>{
   const scope=pdfTrackingScope();if(!scope.g)return;
   let folder=syntheticPdfs.get(scope.key);
   if(!folder){folder=demoDirectory('DEMO PDFs');syntheticPdfs.set(scope.key,folder);
     let i=0;for(const p of scope.g.rows){if(!p.validated)continue;let name=suggestedPdfFilename(p.active[0]);if(!demoExpanded||i++%3!==2)folder.children.set(name,demoFile(name,new TextEncoder().encode('%PDF-1.4\n% Synthetic QA placeholder; not a signed document\n%%EOF')))}
   }
   const monthFolder=await year.getDirectoryHandle(scope.month.slice(5));
   monthFolder.children.set(folder.name,folder);
   await useDeliveryFolder(folder);
 };
 loading.close();loading.remove();
 showPage(demoExpanded?'overview':'contracts');banner.dataset.ready='true';
 if(demoExpanded){
   if(location.hash==='#disp')label.textContent='DISP · Dati sintetici · Nessun invio reale';
   const testDisp=document.createElement('button');
   testDisp.textContent='DISP · Demo';testDisp.style.cssText=reset.style.cssText;
   const detail=$('#timesheetDetailView');
   const syncShortcut=()=>{testDisp.hidden=!detail.classList.contains('hidden')};
   new MutationObserver(syncShortcut).observe(detail,{attributes:true,attributeFilter:['class']});
   syncShortcut();
   banner.insertBefore(testDisp,exit);
   testDisp.onclick=async()=>{
     if(activeAppPage==='timesheetDetail')return;
     const x=results.find(r=>r.controlValidated&&!r.manualExclusion?.active&&r.sourceHandle&&r.sheet);
     if(!x)return;
     await openTimesheetDetail(x);
     if(previewCurrent===x)$('#bridgeOpen').click();
   };
   if(location.hash==='#disp')testDisp.click();
 }
}
startDemo().catch(error=>{
 document.getElementById('demoLoading')?.remove();
 const banner=$('#demoBanner');if(banner){banner.dataset.ready='false';banner.textContent='DEMO initialization failed: '+error.message}
 console.error(error);
});
