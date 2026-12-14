import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const code=(first,last)=>html.slice(html.indexOf(first),html.indexOf(last,html.indexOf(first)));
test('Config defaults, two-digit Excel path and multiple skip prefixes',async()=>{
  const fields={deliveryBasePath:{value:'previous',dataset:{}},skipPrefix:{value:'SKIP',dataset:{}},mailRecipient:{value:'',dataset:{}}};
  const globals={$:id=>fields[id.slice(1)],txt:v=>String(v||'').trim(),updateDeliveryPath(){}};
  vm.createContext(globals);
  vm.runInContext(code('async function loadDeliveryConfig','async function loadMaster(')+code('function deliveryMonthPath','function updateDeliveryPath')+code('function isExcludedFolder','async function collectDirectory'),globals);
  const rows=[['Drive','\\\\server\\team\\2026'],['Skip','SKIP;_;'],['Delivery_FO','fo@example.invalid']];
  const cells=new Map(rows.flatMap((r,i)=>r.map((v,j)=>[i+','+j,v])));
  await globals.loadDeliveryConfig({sheets:[{name:'Config'}],read:async()=>({cells,get:(i,j)=>cells.get(i+','+j)})});
  assert.equal(fields.mailRecipient.value,'fo@example.invalid');
  assert.equal(globals.deliveryMonthPath(fields.deliveryBasePath.value,'2026-01'),'\\\\server\\team\\2026\\01');
  assert.equal(globals.isExcludedFolder('_draft',fields.skipPrefix.value),true);
  assert.equal(globals.isExcludedFolder('skip_old',fields.skipPrefix.value),true);
  assert.equal(globals.isExcludedFolder('11',fields.skipPrefix.value),false);
  await globals.loadDeliveryConfig({sheets:[]});
  assert.equal(fields.deliveryBasePath.value,'previous');
  assert.equal(fields.mailRecipient.value,'');
});
test('folder scan reads only workbooks at the month root',async()=>{
  const globals={logActivity(){}};
  vm.createContext(globals);
  vm.runInContext(code('function isExcludedFolder','return found}')+'return found}',globals);
  const x={kind:'file',getFile:async()=>({name:'one.xlsx'})};
  const nested={kind:'directory',entries(){throw Error('nested folders must not be opened')}};
  const month={kind:'directory',entries:()=>[['one.xlsx',x],['~$one.xlsx',x],['PDF',nested],['_backup',nested]]};
  const root={name:'2026',entries:()=>[['01',month],['SKIP_old',nested]]};
  const rows=await globals.collectDirectory(root,'SKIP;_;');
  assert.deepEqual(Array.from(rows,r=>r.path),['2026/01/one.xlsx']);
});

test('configured Drive starts normal analysis once the chosen directory is available',async()=>{
  let runs=0,permission='granted';
  const directory={name:'2026',queryPermission:async()=>permission,isSameEntry:async other=>directory===other};
  const progress={};
  const state={
    savedDirectoryHandle:directory,masterLoaded:true,loadedWorkbookHash:'hash',pendingMasterReads:0,
    analysisRunning:false,activateMaster:async()=>{},translateText:text=>text,storedHandle:async()=>{},
    handleStatus(){},$:id=>id==='#run'?{click(){runs++}}:progress
  };
  vm.createContext(state);
  vm.runInContext(code('let workbookDrive=','async function activateMaster(source)'),state);
  const evaluate=source=>vm.runInContext(source,state);
  await evaluate("openAnalysisWorkbook({})");
  assert.equal(runs,0);
  await evaluate("workbookDrive='//first/team/2026';openAnalysisWorkbook({})");
  assert.match(progress.textContent,/first\/team\/2026/);
  assert.equal(runs,0);
  await evaluate('selectedAnnualFolder=savedDirectoryHandle;resumeDriveAnalysis()');
  assert.equal(runs,1);
  await evaluate('resumeDriveAnalysis()');
  assert.equal(runs,1);
  permission='prompt';
  await evaluate('openAnalysisWorkbook({})');
  assert.equal(runs,1);
  permission='granted';
  await evaluate('resumeDriveAnalysis()');
  assert.equal(runs,2);
  await evaluate("workbookDrive='//other/team/2026';openAnalysisWorkbook({})");
  assert.equal(runs,2);
});
