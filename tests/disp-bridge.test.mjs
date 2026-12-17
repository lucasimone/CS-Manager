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
