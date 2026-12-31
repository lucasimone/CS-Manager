const fs=require('fs'),vm=require('vm'),s=fs.readFileSync('index.html','utf8'),assert=require('node:assert/strict')
for(const a of s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(a[1])
class El{
 constructor([name,attrs={},children=[],val='',ns]){this.name=name;this.localName=name.split(':').pop();this.attributes=attrs;this.children=children.map(x=>new El(x));this.val=val;this.namespaceURI=ns}
 get textContent(){return this.val+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this.val=String(v);this.children=[]}
 get firstElementChild(){return this.children[0]}
 get documentElement(){return this.children[0]}
 querySelector(){return null}
 getElementsByTagNameNS(ns,n){return this.children.flatMap(e=>[...(e.localName===n?[e]:[]),...e.getElementsByTagNameNS(ns,n)])}
 getAttributeNS(ns,n){return this.getAttribute('r:'+n)}
 getAttribute(n){return this.attributes[n]??null}
 setAttributeNS(ns,n,v){this.setAttribute(n,v)}
 setAttribute(n,v){this.attributes[n]=String(v)}
 removeAttribute(n){delete this.attributes[n]}
 createElementNS(ns,n){return new El([n,{},[],'',ns])}
 insertBefore(c,d){this.children.splice(d?this.children.indexOf(d):this.children.length,0,c)}
 appendChild(c){this.children.push(c)}
}
class DOMParser{parseFromString(s){return new El(['doc',{},[JSON.parse(require('child_process').execFileSync('python',['-c',`import xml.dom.minidom as m,sys,json
def rec(e):return [e.tagName,dict(e.attributes.items()),[rec(x) for x in e.childNodes if x.nodeType==1],''.join(x.data for x in e.childNodes if x.nodeType==3),e.namespaceURI]
print(json.dumps(rec(m.parseString(sys.stdin.buffer.read()).documentElement)))`],{input:s}))]])}}
const quote=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
class XMLSerializer{serializeToString(e){return e.name==='doc'?this.serializeToString(e.documentElement):'<'+e.name+Object.entries(e.attributes).map(([k,v])=>' '+k+'="'+quote(v)+'"').join('')+'>'+quote(e.val)+e.children.map(c=>this.serializeToString(c)).join('')+'</'+e.name+'>'}}
const seg=(a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)}
const line=a=>seg(a,'\n')
const enc=new TextDecoder(),txt=x=>String(x??'').trim(),norm=txt,esc=txt,displayPeriod=txt
let masterLoaded=true,analysisRunning=false,contractDate1904=false,epCalendar={dates:{}},contractDetails=[],roster=[],results=[]
const $=()=>({dataset:{}}),number=x=>txt(x)?Number(x):null,renderCalendarStatus=()=>{},renderContracts=()=>{},renderProfiles=()=>{},renderOverview=()=>{},loadDeliveryConfig=async()=>{},readFaMaster=async()=>({}),loadEPCalendar=async()=>({dates:{}})
let contracts,profileMissingColumns,faData
eval([seg('function dispMasterCell(', 'function dispContacts('),seg('async function loadMaster(', 'const faSheets='),seg('async function unzip(','function datePeriod('),line('const blankWorkbookBase64='),line('function previewColumn('),line('const sheetNS='),line('function crc32('),line('function concatBytes('),seg('async function replaceZipFile(','async function writeFaMaster('),seg('async function writeMasterSheet(','async function saveContractCopy('),seg('function calculateCost(','function renderMonthly('),seg('function isTemporaryContractPO(', 'let contractReturnPage'),seg('function profileStatus(x)','return \'unknown\'}')+"return 'unknown'}",seg('const carrySheet=', 'function carryPreview('),`
(async()=>{
 const c={po:'001',ref:'CS1',from:'2026-04-01',to:'2028-04-30',status:'Active',budget:5000,dispHoS:'hos'};
 contractDetails=[c,{...c,po:'002',to:'2026-12-31'},{...c,po:'003',status:'Closed'}]
 const u={po:'001',ref:'CS1',person:'Demo',profile:'DEV',rateNS:60,rateOS:80,dispPM:'pm'};
 roster=[u,{...u,person:'Ex',activeRaw:'No'}]
 const x={po:'001',reference:'CS1',person:'Demo',expected:'2026-10',status:'ok',ns:5,os:2,controlValidated:true}
 results=[x,{...x,expected:'2026-11',controlValidated:false},{...x,expected:'2026-12',status:'review'},{...x,expected:'2026-09',manualExclusion:{active:true}}]
 assert.equal(carryCandidates(2027).length,1);assert.equal(carryPeople([c]).length,1);
 const file=await carryBuild([c],2027)
 assert((await file.arrayBuffer()).byteLength>1000)
 await loadMaster(file);assert.equal(carry.rows.length,3);assert.equal(roster.length,1);assert.equal(roster[0].dispPM,'pm');assert.equal(contractDetails[0].dispHoS,'hos');assert.equal(contractDetails[0].po,'001')
 roster[0].rateNS=90;results=[x,{...x,expected:'2027-01',ns:1,os:0}]
 const v=carrySum(carry.rows.concat(carryCurrent(c,carry.year)))
 assert.equal(v.cents,55000);assert.equal(v.pendingCents,46000);assert.equal(v.unknown,1)
 assert(carryView(c).includes('550,00'))
 const next=await carryRead(await workbook(await carryBuild([c],2028)))
 assert.equal(next.rows.length,4);assert.equal(carrySum(next.rows).cents,55000)
 console.log('PASS')
})()`].join('\n'))
