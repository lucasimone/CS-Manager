import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const src=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(first,next){
  const start=src.indexOf('function '+first+'(');
  const end=src.indexOf('function '+next+'(',start);
  assert.ok(start>=0&&end>start,'Missing '+first+' or '+next);
  return src.slice(start,end);
}
const lines=src.split('\n');
const script=new vm.Script([
  ...['calendarDate','contractInputDate','displayPeriod'].map(name=>lines.find(line=>line.startsWith('function '+name+'('))),
  part('deliveryCatalog','deliveryRegisterRows'),
  part('reportTiming','activityReportChecks'),
  part('savedDev','manualSuffix'),
  part('dispIdFor','reviewDispBadge'),
  part('agendaLocalDay','initWorkAgenda')
].join('\n'));

const month='2026-12';
const contract=(po,ref,type,to)=>({po,ref,type,to,from:'2026-01-01',status:'Active'});
function setup(){
  const root={name:'2026'},scope=JSON.stringify([month,'','']);
  const files={poDirectory:root,dataset:{scope},agendaScope:{root,month,scope},cards:new Map()};
  const elements={'#mailMonth':{value:month},'#poFiles':files};
  const context=vm.createContext({
    Date,txt:x=>String(x??'').trim(),dispText:(_,en)=>en,$:id=>elements[id],
    contractDate1904:false,contractDetails:[],results:[],epCalendar:{dates:{},errors:[]},
    savedDirectoryHandle:root,pdfConfirmationArchive:{directory:root,records:{}},
    dispRuntime:{slot:'dispDev',override:'DEV',env:'DEV'},
    deliveryGroups:period=>period===month?context.deliveryCatalog(context.contractDetails).TM:[]
  });
  script.runInContext(context);
  return context;
}

test('calendar uses local days and excludes invalid or duplicate contract end dates',()=>{
  const c=setup();
  assert.equal(c.agendaLocalDay(new Date(2026,11,31,23,59)),'2026-12-31');
  assert.equal(c.agendaLocalDay(new Date(2027,0,1,0,1)),'2027-01-01');
  c.contractDetails=[
    contract('1','CS1','FP','31/12/2026'),contract('1','CS1','FP','2026-12-31'),
    contract('2','CS2','QTM','31/02/2026'),contract('3','CS3','TM','')
  ];
  assert.deepEqual(Array.from(c.agendaEntries(),e=>[e.kind,e.date]),[['due','2026-12-31']]);
});

test('DISP status is dated by its recorded update, never by an assumed deadline or signature',()=>{
  const c=setup();
  const row={controlDirectory:c.savedDirectoryHandle,controlPath:'12/test.xlsx',controlValidated:true,
    controlRevision:'rev',controlSourceHash:'hash',person:'Test',po:'1',reference:'CS1',expected:month,period:month};
  c.results.push(row);
  const bridge={environment:'DEV',sourceHash:'hash',revision:'rev',dispId:'1234',automatic:true,status:'SENT'};
  const record={dispDev:bridge};
  c.pdfConfirmationArchive.records[row.controlPath]=record;
  assert.equal(c.agendaEntries().length,0);
  bridge.recordedAt='unavailable';
  assert.equal(c.agendaEntries().length,0);
  bridge.recordedAt=new Date(2026,11,22,10).toISOString();
  const events=()=>Array.from(c.agendaEntries(),e=>[e.kind,e.date]);
  assert.deepEqual(events(),[['status','2026-12-22']]);
  assert.match(c.agendaEntries()[0].title,/SENT/);
  assert.match(c.agendaEntries()[0].detail,/DEV #1234/);
  record.dispManual={DEV:{...bridge,status:'COMPLETED',at:new Date(2026,11,23,12).toISOString()}};
  assert.deepEqual(events(),[['status','2026-12-23']]);
  assert.match(c.agendaEntries()[0].title,/COMPLETED/);
  row.controlRevision='changed';
  assert.deepEqual(events(),[]);
});

test('a manually entered PROD ID has no event until its status is recorded against the current source',()=>{
  const c=setup();
  c.results.push({controlDirectory:c.savedDirectoryHandle,controlPath:'12/test.xlsx',controlValidated:true,
    controlRevision:'rev',controlSourceHash:'hash',person:'Test',expected:month});
  const record={dispId:'4567',dispSourceHash:'hash'};
  c.pdfConfirmationArchive.records['12/test.xlsx']=record;
  assert.equal(c.agendaEntries().length,0);
  record.dispManual={PROD:{environment:'PROD',sourceHash:'hash',revision:'rev',dispId:'4567',status:'ONGOING',
    at:new Date(2026,11,24,12).toISOString()}};
  assert.equal(c.agendaEntries().length,1);
  assert.match(c.agendaEntries()[0].detail,/PROD #4567/);
  c.pdfConfirmationArchive.directory={name:'2026'};
  assert.equal(c.agendaEntries().length,0);
});

test('only ready PDF dates from the current Delivery folder and scope are shown',()=>{
  const c=setup(),files=c.$('#poFiles');
  const row=(title,state,signedOn)=>({title,pdf:{state,signatures:{signedOn}}});
  files.cards.set('1',{g:{po:'1',ref:'CS1'},rows:[
    row('Monthly Activity Report','ready','2026-12-29'),row('Test','ready','2026-12-28'),
    row('Changed','changed','2026-12-25'),row('Undated','ready',null)
  ]});
  const dates=()=>Array.from(c.agendaEntries().filter(e=>e.kind==='sign'),e=>e.date).sort();
  assert.deepEqual(dates(),['2026-12-28','2026-12-29']);
  files.dataset.scope='different filter';
  assert.deepEqual(dates(),[]);
  files.dataset.scope=files.agendaScope.scope;
  c.$('#mailMonth').value='2026-11';
  assert.deepEqual(dates(),[]);
  c.$('#mailMonth').value=month;
  files.agendaScope.root={name:'2026'};
  assert.deepEqual(dates(),[]);
});

test('ITS20 monthly reports use the fifth EP workday of the following month, for TM only',()=>{
  const c=setup();
  c.contractDetails=[
    contract('1','ITS20/CS1','TM','2027-06-30'),contract('2','OTHER','TM','2027-06-30'),
    contract('3','ITS20/CS3','QTM','2027-06-30'),contract('4','ITS20/CS4','FP','2027-06-30')
  ];
  for(let day=1;day<=8;day++)c.epCalendar.dates['2027-01-0'+day]=day<=3?0:8;
  const january=()=>Array.from(c.agendaEntries().filter(e=>e.date.startsWith('2027-01')),e=>[e.kind,e.date]);
  assert.deepEqual(january(),[['due','2027-01-08']]);
  delete c.epCalendar.dates['2027-01-04'];
  assert.deepEqual(january(),[]);
});
