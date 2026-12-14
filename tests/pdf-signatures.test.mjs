import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const library=html.match(/<script id="pdfParserLibrary">([\s\S]*?)<\/script>/)?.[1];
assert.ok(library);
const start=html.indexOf('function cmsSignerNames(');
const end=html.indexOf('function pdfTrackingScope(',start);
assert.ok(start>=0&&end>start);
const context=vm.createContext({TextDecoder,setTimeout,console:{warn(){}}});
vm.runInContext(library+html.slice(start,end),context);
const cms=Buffer.from(readFileSync(new URL('./fixtures/pdf-signature-cms.base64',import.meta.url),'utf8'),'base64');

async function scan(fields,{objectStreams=true,includeDate=false}={}){
  Object.assign(context,{fields,objectStreams,includeDate});
  const result=await vm.runInContext(`(async()=>{
    const {PDFDocument,PDFHexString,PDFString,PDFName}=PDFLib;
    const document=await PDFDocument.create();
    document.addPage();
    const form=document.getForm().acroForm;
    for(const [i,field] of fields.entries()){
      const object=document.context.obj({FT:'Sig',T:PDFString.of('Signature '+i)});
      form.addField(document.context.register(object));
      if(field.hex===undefined)continue;
      const signature=document.context.obj({
        Type:field.timestamp?'DocTimeStamp':'Sig',
        ByteRange:field.range??[0,16,100,25],
        Contents:PDFHexString.of(field.hex)
      });
      if(field.date)signature.set(PDFName.of('M'),PDFString.of(field.date));
      if(field.name)signature.set(PDFName.of('Name'),PDFHexString.fromText(field.name));
      object.set(PDFName.of('V'),document.context.register(signature));
    }
    return inspectPdfSignatures(await document.save({useObjectStreams:objectStreams}),includeDate);
  })()`,context);
  return JSON.parse(JSON.stringify(result));
}

test('empty fields, placeholder contents and a document timestamp are not reported as signatures',async()=>{
  assert.deepEqual(await scan([{}, {hex:'00000000'}, {hex:'0102',timestamp:true}]),
    {status:'none',names:[]});
});
test('signer name comes from the certificate selected by CMS SignerInfo',async()=>{
  assert.deepEqual(await scan([{hex:cms.toString('hex')+'0000',name:'PDF metadata fallback'}]),
    {status:'detected',names:['Synthetic Timesheet Signer']});
});
test('classic PDF tables expose multiple reported names and deduplicate repeats',async()=>{
  assert.deepEqual(await scan([{hex:'0102',name:'Zoë Signer'},{hex:'0103',name:'Other Signer'},{hex:'0104',name:'Zoë Signer'}],{objectStreams:false}),
    {status:'detected',names:['Zoë Signer','Other Signer']});
});
test('malformed signature ranges and malformed PDFs are reported as unknown',async()=>{
  assert.deepEqual(await scan([{hex:'0102',name:'Ignored',range:[0,16,100,999999999]}]),
    {status:'unknown',names:[]});
  context.unreadable=new TextEncoder().encode('%PDF-1.4\n%%EOF');
  const result=await vm.runInContext('inspectPdfSignatures(unreadable)',context);
  assert.equal(result.status,'unknown');
});

test('report uses latest dated signature and flags incomplete dates',async()=>{
 const fields=[{hex:'0102',date:"D:20261106233000-02'00'"},{hex:'0304',date:'D:20261109'}];
 assert.equal((await scan(fields,{includeDate:true})).signedOn,'2026-11-09');
 assert.equal((await scan([...fields,{hex:'0506'}],{includeDate:true})).signedOn,null);
 assert.equal((await scan([{hex:'0102',date:'D:20260230'}],{includeDate:true})).signedOn,null);
});
test('report deadline counts EP working days across month and year boundaries',()=>{
 const timing=vm.runInContext('('+html.slice(html.indexOf('function reportTiming('),html.indexOf('function activityReportChecks('))+')',context);
 const dates=Object.fromEntries([0,0,0,8.5,8.5,8.5,8.5,5,0,0,8.5,8.5].map((h,i)=>['2027-01-'+String(i+1).padStart(2,'0'),h]));
 for(const [date,late] of [['2027-01-08',0],['2027-01-12',2]]){
   const result=timing('2026-12',date,{dates});
   assert.equal(result.due,'2027-01-08');assert.equal(result.lateDays,late);
 }
 delete dates['2027-01-11'];
 assert.equal(timing('2026-12','2027-01-12',{dates}).lateDays,null);
});
