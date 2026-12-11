import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const dates=['2026-11-02','2026-11-03','2026-11-04','2026-11-05','2026-11-06'];
const days=dates.map((date,i)=>({date,hours:[8.5,8.5,8.5,0,5][i]}));
const checks=vm.runInNewContext(readFileSync('src/attendance-checks.js','utf8')+';attendanceChecks',{calendarMonth:()=>({days})});
function register(){
  const revisions=new Map(dates.slice(0,3).map((date,i)=>[JSON.stringify(['a',date]),[[{type:'full'},{type:'half'},{type:'hours',hours:2}][i]]]));
  return {people:new Set(['a']),dates:{},revisions};
}
function facts(hours){return {actualMonth:'2026-11',calendarRows:hours.map((os,i)=>({date:dates[i],os,ns:0,extra:0}))}}
test('aggregate assignments using full, half and hourly absences',()=>{
  const a=facts([0,2,3,0,5]),b=facts([0,2.25,3.5,0,0]);
  assert.equal(checks.reconcile('a','2026-11',[a,b],register()).ok,true);
  a.reportedTotal=12;b.reportedTotal=0;
  assert.match(checks.reconcile('a','2026-11',[a,b],register()).detail,/Totale nel timesheet/);
});
test('equal monthly sums cannot mask misplaced hours or task-only rows',()=>{
  const f=facts([2,2.25,6.5,0,5]);f.calendarRows[3].taskCell='B14';
  const c=checks.reconcile('a','2026-11',[f],register());
  assert.equal(c.ok,false);assert.deepEqual([...c.dates],[dates[0],dates[1],dates[3]]);assert.match(c.detail,/B14/);
});
test('clear and conflict use active revision state',()=>{
  const r=register(),key=JSON.stringify(['a',dates[0]]),f=facts([8.5,4.25,6.5,0,5]);
  r.revisions.set(key,[null]);assert.equal(checks.reconcile('a','2026-11',[f],r).ok,true);
  r.revisions.set(key,[null,{type:'full'}]);assert.equal(checks.reconcile('a','2026-11',[f],r).ok,false);
});
