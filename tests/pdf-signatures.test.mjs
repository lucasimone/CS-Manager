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

async function scan(fields,{objectStreams=true}={}){
  Object.assign(context,{fields,objectStreams});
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
      if(field.name)signature.set(PDFName.of('Name'),PDFHexString.fromText(field.name));
      object.set(PDFName.of('V'),document.context.register(signature));
    }
    return inspectPdfSignatures(await document.save({useObjectStreams:objectStreams}));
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
