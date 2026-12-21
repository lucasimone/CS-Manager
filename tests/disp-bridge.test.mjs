import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const src=html.slice(html.indexOf('function dispBridgeJob('),html.indexOf('(()=>{',html.indexOf('function dispBridgeResult(')));
const [job,receipt]=new Function(src+';return [dispBridgeJob,dispBridgeResult]')();
const row={controlValidated:true,controlPath:'12/demo.xlsx',controlRevision:'v1',controlSourceHash:'hash'};
const cfg={signers:['User','PM','HoS'].map(role=>({role,login:role,include:role!=='PM'})),observer:''};
test('DEV queue requires validation and one or more distinct signers',()=>{
 for(const r of [{...row,controlValidated:false},{...row,manualExclusion:{active:true}}])assert.throws(()=>job(r,cfg,new Date()));
 for(const opt of [{...cfg,observer:'user'},{...cfg,signers:[]}])assert.throws(()=>job(row,opt,new Date()));
});
test('DEV draft skips absent PM, renumbers, binds result to revision and environment',()=>{
 const x=job(row,cfg,new Date(2026,11,17));x.id='key';
 assert.deepEqual(x.assignments.map(a=>[a.role,a.order]),[['User',1],['HoS',2]]);
 assert.equal(new Date(x.deadline).getDate(),24);
 const result={id:x.id,environment:'DEV',sourceHash:'hash',revision:'v1',status:'DRAFT',dispId:123};
 assert.equal(receipt(x,result),'DRAFT · DISP #123');
 for(const change of [{environment:'PROD'},{sourceHash:'other'},{id:'other'},{revision:'v2'},{dispId:'invalid'}])assert.throws(()=>receipt(x,{...result,...change}));
});
test('Review switches between Validate and saved badge, locking PDF and DISP on revoke or edits',()=>{
 const actions=html.slice(html.indexOf('function pdfAllowed('),html.indexOf("let timesheetStep='review'"));
 const run=new Function('previewCurrent','pdfDirty','unresolved',`
 const els={}, $=id=>els[id]??={};
 const steps=['review','pdf','disp'].map(timesheetStep=>({dataset:{timesheetStep},setAttribute(){},removeAttribute(){}}));
 const document={querySelectorAll:()=>steps},reviewSaving=false,printPreparing=false,dispSaving=false,dispExpected=null,timesheetStep='review';
 const controlRows=()=>[{querySelector:()=>({value:unresolved?'Anomalo':'OK'}),classList:{toggle(){}},dataset:{}}],controlStateKey=()=>'',needsControlReview=()=>unresolved,canSaveTimesheet=()=>true,updateDispActions=()=>{};
 ${actions}
 updatePdfAction();
 return [$('#validateTimesheet').hidden,$('#validateTimesheet').disabled,$('#validatedBadge').hidden,$('#bridgeOpen').hidden,$('#bridgeOpen').disabled,$('#browserPdf').disabled,steps[2].disabled];`);
 const saved={...row,controlDirectory:{},sourceHandle:{},controlSignature:'sig',sheet:'TS'};
 assert.deepEqual(run(saved,false,false),[true,true,false,false,false,false,false]);
 for(const [r,dirty] of [[{...saved,controlValidated:false},false],[saved,true]]){
   assert.deepEqual(run(r,dirty,false),[false,false,true,true,true,true,true]);
   assert.deepEqual(run(r,dirty,true),[false,true,true,true,true,true,true]);
 }
});

test('v2 job contains only the chosen sheet and month calendar, without tokens',()=>{
 const x=job({...row,sheet:'TM',period:'2026-11',token:'fake'},cfg,new Date(),{'2026-11-02':0,'2026-10-15':8.5});
 assert.equal(x.version,2);assert.equal(x.sheet,'TM');assert.equal(x.environment,'DEV');
 assert.deepEqual(x.calendar.dates,{'2026-11-02':0});assert.ok(!('token' in x));
});
test('Unconfirmed status retains created ID without claiming a draft',()=>{
 const key={id:'a',sourceHash:'b',revision:'c'};
 assert.equal(receipt(key,{...key,status:'CREATED',environment:'DEV',dispId:123}),'CREATED · DISP #123');
});
test('Validation offers both routes and defers the action until selection',()=>{
 const elements={},$=k=>elements[k]??={click(){this.clicked=true},showModal(){this.open=true},close(){this.open=false}};
 const actions=[];
 const flow=new Function('$','document','previewCurrent','pdfAllowed','showTimesheetStep','displayPeriod',html.slice(html.indexOf('function chooseValidatedFlow('),html.indexOf('function dispBridgeJob('))+';return chooseValidatedFlow')($,{documentElement:{lang:'it'}},row,()=>true,k=>actions.push(k),()=> '');
 flow(row);assert.deepEqual(actions,[]);$('#choiceAuto').onclick();assert($('#bridgeOpen').clicked);
 flow(row);$('#choiceManual').onclick();assert.deepEqual(actions,['pdf']);
 assert(html.includes("if(intent==='validate'&&r===previewCurrent&&pdfAllowed(r))chooseValidatedFlow(r)"));
});
test('DEV number survives reopening and only matches the validated source revision',async()=>{
 const el={},$=k=>el[k]??={value:''};
 const files={};const dir={async getDirectoryHandle(k){return {...dir,k}},async getFileHandle(){const data=files[this.k];if(!data)throw new DOMException('missing','NotFoundError');return {getFile:async()=>({size:100,text:async()=>JSON.stringify(data)})}}};
 const current={...row,controlDirectory:dir};
 const [watch,key]=new Function('$','previewCurrent','pdfAllowed','activeAppPage',html.slice(html.indexOf('function displayDev('),html.indexOf('(()=>{',html.indexOf('function dispBridgeResult(')))+';return [watchDev,devKey]')($,current,()=>true,'overview');
 files.results={id:await key(current),sourceHash:'hash',environment:'DEV',revision:'v1',status:'DRAFT',dispId:'727'};
 await watch(current);assert.equal($('#devNumber').value,'727');assert.equal($('#devState').textContent,'DRAFT');
 files.sent={...files.results,status:'SENT'};await watch(current);assert.equal($('#devState').textContent,'SENT');
 current.controlRevision='v2';await watch(current);assert.equal($('#devNumber').value,'');assert(!el['#dispId']);
});
test('Review opens the original result from a compact person and file button',()=>{
 const header=html.split('<tbody id="rows">')[0].split('<thead><tr>').at(-1);
 assert.equal(header.match(/<th>/g).length,8);
 const tpl=html.split("$('#rows').innerHTML=visible.map(x=>")[1].split(").join('')")[0];
 const render=new Function('x','results','esc','timesheetPm','displayPeriod','fmt','timesheetOperationalState','reviewDispBadge','return '+tpl);
 const r={person:'Demo User',file:'demo.xlsx'},id=x=>x;
 const line=render(r,[{},r],id,()=> 'Test PM',id,id,()=> 'validated',()=> '');
 assert.equal(line.match(/<td[ >]/g).length,8);
 assert.match(line.split('</td>')[0],/<button type="button"[^>]+data-i="1"[^>]*>.*Demo User.*demo.xlsx.*<\/button>.*Test PM/);
 assert.equal(line.match(/data-i=/g).length,1);
});
