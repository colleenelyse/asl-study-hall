/* G14 synthetic case generator and deterministic structured rubric. No real evidence. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.CapstoneModel=a})(globalThis,function(){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const families=[
 {title:'The missing loan kit',item:'camera training kit',serial:'LK-410',origin:'school media cabinet',storage:'equipment check-in shelf',loan:'media classroom loan desk',discovery:'inventory cart',image:'../img/classroom-999e.jpg',alt:'Illustrative school classroom'},
 {title:'The exhibit inventory gap',item:'replica exhibit medallion',serial:'EX-628',origin:'museum education display',storage:'education collection locker',loan:'outreach desk',discovery:'cataloguing trolley',image:'../img/museum-gallery-83ec.jpg',alt:'Illustrative museum gallery'},
 {title:'The workshop inventory mystery',item:'robotics demonstration module',serial:'RT-315',origin:'workshop demonstration shelf',storage:'parts storage cabinet',loan:'robotics demonstration desk',discovery:'inspection bench',image:'../img/workshop-050a.jpg',alt:'Illustrative workshop'}
];
const hypotheses=[
 {id:'relocation',label:'Documented internal relocation'},
 {id:'loan',label:'Documented loan'},
 {id:'located',label:'Item located, movement authority unverified'}
];
const conclusions=[...hypotheses,{id:'unresolved',label:'Neither location nor movement established'}];
const patterns={
 A:['10101','01110','11011','01110','10101'],
 B:['10101','01110','10001','11111','01010']
};
const labels={supported:'Supported by records',notEstablished:'Not established by these records'};
function q(id,prompt,options,answer,why){return {id,prompt,options:options.map(([id,label])=>({id,label})),answer,why}}
function validForm(n){return Number.isInteger(n)&&n>=1&&n<=12}
function build(n){
 if(!validForm(n))throw Error('Select case form 1–12.');
 const fi=Math.floor((n-1)/4),v=(n-1)%4,f=families[fi],outcome=conclusions[v];
 const moved=v===0,loaned=v===1,found=v===2,known=v!==3,dest=moved?f.storage:loaned?f.loan:f.discovery;
 const auditId=known?f.serial:f.serial.slice(0,-1)+'9';
 const log=moved?'Completed internal transfer record: '+f.serial+' → '+f.storage+'. Inventory coordinator approval recorded.':loaned?'Completed loan record: '+f.serial+' → '+f.loan+'. Checkout and return agreement recorded.':found?'Movement register has no verified completed entry for '+f.serial+'. A draft transfer request is unsigned.':'The register has an unsigned draft request for '+f.serial+' and a conflicting spreadsheet location; neither is verified as completed.';
 const audit=known?'Independent inventory check at '+dest+': item label '+auditId+'; serial verified against original catalog. '+(moved||loaned?'Destination receipt independently recorded.':'No verified transfer approval accompanies the item.'):'Inventory search found a similar item at '+dest+', but label reads '+auditId+', not '+f.serial+'. No verified receipt for the reported item.';
 const partial=(fi+v)%3===0;
 const ref=(fi+v)%2===0?'A':'B';
 const trace=patterns[ref].map((row,i)=>partial&&i>=2?'?????':row);
 const traceAnswer=partial?'both':ref;
 const blank=(fi+v)%4===3;
 const refInkA=[32+2*fi,67+v],refInkB=[20+fi,52+v,80],refInk=(fi+v)%2===0?'A':'B';
 const ink={Q:(refInk==='A'?refInkA:refInkB).slice(),A:refInkA,B:refInkB,Blank:blank?[26]:[]};
 const custodyIssue=(fi+v)%3===2;
 const evidence=[
 {id:'E1',title:'Initial scene record',kind:'photo',text:'At the scheduled inventory check, the '+f.item+' is reported absent from the '+f.origin+'. Catalog identifier: '+f.serial+'. The report records an absence, not an explanation.',question:q('E1','What can be recorded from the initial scene?', [['a','The item is reported absent; preserve and document the scene.'],['b','An unauthorized removal has been proven.'],['c','A particular person moved the item.']],'a','An initial absence report does not establish cause, timing, intent or identity.')},
 {id:'E2',title:'Movement register',kind:'record',text:log,question:q('E2','What does the movement register establish?', [['transfer','Completed approved internal transfer is recorded.'],['loan','Completed loan is recorded.'],['none','No verified completed movement entry is available.']],moved?'transfer':loaned?'loan':'none','Distinguish a completed verified record from a draft or conflicting entry. The register alone does not locate the item.')},
 {id:'E3',title:'Independent destination audit',kind:'inventory',text:audit,expectedSerial:f.serial,observedSerial:auditId,destination:dest,question:q('E3','Can the cataloged item be confirmed at the destination?', [['yes','Yes: verified catalog identifier matches.'],['no','No: similar appearance is not an identifier match.']],known?'yes':'no',known?'The independent audit records the exact identifier.':'The similar item has a different identifier; the reported item is not located by this audit.')},
 {id:'E4',title:'Partial impression comparison',kind:'tread',text:'A modeled impression from shared flooring is compared to two training reference patterns. Blank cells are absent tread; question marks are unobserved areas. Compare only visible cells.',trace,referenceA:patterns.A,referenceB:patterns.B,question:q('E4','Which reference patterns are consistent with all visible cells?', [['A','Reference A only'],['B','Reference B only'],['both','Both A and B'],['neither','Neither']],traceAnswer,partial?'The visible two rows are identical in both reference patterns. Unobserved cells cannot be counted as mismatches.':'Only the selected reference agrees with every visible cell. This is a modeled class comparison, not individual identification.')},
 {id:'E5',title:'Ink examination and control',kind:'ink',text:'A recovered paper tag is compared with two training ink references. The procedural blank should have no bands. The lanes are simplified, simulated observations; percentages are distance relative to the solvent front.',bands:ink,question:q('E5','What result may be recorded for this training batch?', [['A','Questioned band pattern is consistent with A; control acceptable.'],['B','Questioned band pattern is consistent with B; control acceptable.'],['hold','Hold the comparison: procedural blank is not acceptable.']],blank?'hold':refInk,blank?'The blank contains an unexpected band; document and hold the result for review.':'The blank shows no bands, and the full modeled questioned profile agrees with one reference. This does not identify the writer.')},
 {id:'E6',title:'Custody receipt',kind:'custody',text:'The paper tag package is listed separately from the inventory records. The receiving examiner records '+(custodyIssue?'a lifted seal edge and an unexplained discrepancy.':'an intact recorded seal and matching package identifier.')+' The comparison record applies only to this training tag.',seal:custodyIssue?'Discrepancy recorded':'Seal intact',question:q('E6','What should happen to the package?', [['release','Record receipt and continue authorized review.'],['hold','Document discrepancy and hold the item for review; do not assert the cause.']],custodyIssue?'hold':'release',custodyIssue?'A seal discrepancy warrants documentation and review; it is not proof of tampering.':'Matching identifier and intact recorded seal support continuing the assigned workflow; they do not prove the complete evidence history.')}
 ];
 const matrix=hypotheses.map(h=>q('H-'+h.id,'How well is this explanation established: '+h.label+'?',Object.entries(labels),outcome.id===h.id?'supported':'notEstablished','Assess this against the independently verified movement and destination records. Not established is not the same as disproved.'));
 const final=[
  ...matrix,q('conclusion','Choose the strongest supported conclusion.',conclusions.map(c=>[c.id,c.label]),outcome.id,known?(moved||loaned?'The completed movement record and independent matching destination audit agree.':'Identity and location are verified, but movement authority is not.'): 'A conflicting or unsigned movement record and nonmatching item identifier cannot establish location or movement.'),
  q('limit','Which limitation belongs in the report?', [['identity','A shared-floor impression and a tag ink comparison cannot establish who moved the item or intent.'],['certainty','A consistent class pattern identifies the person who moved the item.'],['ignore','Ignore control failures if other evidence seems to agree.']],'identity','Class-level consistency and even reliable analytical results do not establish individual activity or authorization. Retain qualified/held results.')
 ];
 for(let [i,t] of [...evidence.map(e=>e.question),...final].entries()){let k=(n+i)%t.options.length;t.options=t.options.slice(k).concat(t.options.slice(0,k));if((n+i)%2===0)t.options.reverse()}
 return {form:n,title:f.title,item:f.item,serial:f.serial,origin:f.origin,image:f.image,alt:f.alt,outcome:outcome.id,evidence,final};
}
const total=9,questionTotal=11;
function create(form,mode='guided'){if(!['guided','delayed'].includes(mode))throw Error('Invalid feedback mode.');return {case:build(form),mode,answers:{},inspected:[],finalRecorded:false,submitted:false,citations:[],reasoning:'',limits:'',followup:''}}
function validChoice(q,x){return typeof x==='string'&&q.options.some(o=>o.id===x)}
function inspect(s,id){if(s.submitted||!s.case.evidence.some(e=>e.id===id))return false;if(!s.inspected.includes(id))s.inspected.push(id);return true}
function record(s,id,value){if(s.submitted||s.finalRecorded||!s.inspected.includes(id)||Object.hasOwn(s.answers,id))return false;let e=s.case.evidence.find(x=>x.id===id);if(!e||!validChoice(e.question,value))return false;s.answers[id]=value;return true}
function recordFinal(s,answers){if(s.submitted||s.finalRecorded||!s.case.evidence.every(e=>Object.hasOwn(s.answers,e.id)))return false;if(!answers||!s.case.final.every(q=>validChoice(q,answers[q.id])))return false;for(let q of s.case.final)s.answers[q.id]=answers[q.id];s.finalRecorded=true;return true}
function submit(s,data){if(s.submitted||!s.finalRecorded||!data||!Array.isArray(data.citations))return false;let c=data.citations;if(new Set(c).size!==c.length||c.length<2||c.length>6||!c.every(id=>s.inspected.includes(id)))return false;
 for(let k of ['reasoning','limits','followup'])if(typeof data[k]!=='string'||data[k].trim().length<12||data[k].length>2000)return false;
 s.citations=c.slice().sort();for(let k of ['reasoning','limits','followup'])s[k]=data[k].trim();s.submitted=true;return true}
function progress(s){if(!s)return {completed:0,total,complete:false};return {completed:1+s.case.evidence.filter(e=>Object.hasOwn(s.answers,e.id)).length+Number(s.finalRecorded)+Number(s.submitted),total,complete:s.submitted}}
function result(q,a){return {id:q.id,prompt:q.prompt,answer:a,submitted:q.options.find(o=>o.id===a)?.label||'',expected:q.options.find(o=>o.id===q.answer)?.label||'',correct:a===q.answer,why:q.why}}
function report(s){if(!s.submitted)return null;let tasks=[...s.case.evidence.map(e=>e.question),...s.case.final].map(q=>result(q,s.answers[q.id]));return {version:1,form:s.case.form,mode:s.mode,title:s.case.title,score:tasks.filter(t=>t.correct).length,total:questionTotal,tasks,citations:s.citations.slice(),reasoning:s.reasoning,limits:s.limits,followup:s.followup}}
function verify(input){try{if(!input||input.version!==1||!validForm(input.form)||!['guided','delayed'].includes(input.mode)||!Array.isArray(input.tasks)||input.tasks.length!==questionTotal)return null;let s=create(input.form,input.mode),qs=[...s.case.evidence.map(e=>e.question),...s.case.final];if(qs.some((q,i)=>input.tasks[i]?.id!==q.id||!validChoice(q,input.tasks[i].answer)))return null;let a=Object.fromEntries(input.tasks.map(t=>[t.id,t.answer]));for(let e of s.case.evidence){inspect(s,e.id);if(!record(s,e.id,a[e.id]))return null}if(!recordFinal(s,a)||!submit(s,input))return null;return report(s)}catch{return null}}
return {families,conclusions,hypotheses,labels,validForm,build,create,inspect,record,recordFinal,submit,progress,result,report,verify,total,questionTotal};
});
