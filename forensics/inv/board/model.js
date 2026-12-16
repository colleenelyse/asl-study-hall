/* G10 teaching model. Data and validation are local, not secure grading. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.BoardModel=a})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const TYPES={observation:'Recorded observation',comparison:'Limited comparison',statement:'Reported statement',unsupported:'Not established'};
const clone=x=>JSON.parse(JSON.stringify(x));
const validText=x=>typeof x==='string'&&x.trim().length>0;
function create(b){return {read:[],links:Object.fromEntries(b.claims.map(c=>[c.id,{source:'',type:'',checked:false}])),hypotheses:Object.fromEntries(b.hypotheses.map(h=>[h.id,{choice:'',checked:false}])),report:{conclusion:'',citations:[],reasoning:'',limitations:'',followup:'',submitted:false}}}
function claimCheck(b,s,id){let c=b.claims.find(x=>x.id===id),l=s.links[id];if(!c||!l)return {source:false,type:false};return {source:l.checked&&l.source===c.source&&s.read.includes(l.source),type:l.checked&&l.type===c.type}}
function hypothesisCheck(b,s,id){let h=b.hypotheses.find(x=>x.id===id),a=s.hypotheses[id];return !!h&&!!a&&a.checked&&a.choice===h.answer}
function reportChecks(b,s){let r=s.report,cited=b.evidence.filter(e=>r.citations.includes(e.id)&&s.read.includes(e.id));return {conclusion:r.conclusion===b.correctConclusion,citations:cited.some(e=>e.kind==='Recorded observation')&&cited.some(e=>e.kind==='Synthetic comparison'),writing:validText(r.reasoning)&&validText(r.limitations)&&validText(r.followup),submit:r.submitted===true}}
function checks(b,s){let q=[...b.evidence.map(e=>s.read.includes(e.id))];for(let c of b.claims){let a=claimCheck(b,s,c.id);q.push(a.source,a.type)}for(let h of b.hypotheses)q.push(hypothesisCheck(b,s,h.id));q.push(...Object.values(reportChecks(b,s)));return q}
function progress(b,s){let q=checks(b,s);return {completed:q.filter(Boolean).length,total:q.length,complete:q.every(Boolean)}}
function apply(b,old,a){let s=clone(old),l=s.links[a.id],h=s.hypotheses[a.id],r=s.report;
const result=(ok,message)=>({state:s,ok,message});
const invalid=msg=>({state:old,ok:false,message:msg});
const edit=()=>{r.submitted=false};
switch(a.type){
case 'read':if(!b.evidence.some(e=>e.id===a.id))return invalid('Unknown source.');if(!s.read.includes(a.id)){s.read.push(a.id);edit()}return result(true,'Source inspected.');
case 'link':if(!l||!s.read.includes(a.source))return invalid('Inspect the evidence card before linking it.');l.source=a.source;l.checked=false;edit();return result(true,'Evidence linked. Assess the claim, then check.');
case 'unlink':if(!l)return invalid('Unknown claim.');l.source='';l.checked=false;edit();return result(true,'Link removed.');
case 'classify':if(!l||!Object.hasOwn(TYPES,a.choice))return invalid('Select a valid assessment.');l.type=a.choice;l.checked=false;edit();return result(true,'Assessment selected. Check the link and classification.');
case 'checkClaim':if(!l||!l.source||!l.type)return invalid('Choose an inspected source and assessment first.');l.checked=true;edit();{let x=claimCheck(b,s,a.id);return result(x.source&&x.type,x.source?(x.type?'Correct source and assessment.':'Correct source. Reconsider the assessment.'):(x.type?'Correct assessment. Reconsider which source directly addresses this claim.':'Reconsider both the source and assessment.'))}
case 'chooseHypothesis':if(!h||!b.hypotheses.find(x=>x.id===a.id).options.some(o=>o[0]===a.choice))return invalid('Choose one of the listed follow-ups.');h.choice=a.choice;h.checked=false;edit();return result(true,'Follow-up selected.');
case 'checkHypothesis':if(!h?.choice)return invalid('Select an inquiry before checking.');h.checked=true;edit();return result(hypothesisCheck(b,s,a.id),hypothesisCheck(b,s,a.id)?'Appropriate hypothesis-specific inquiry.':'Try an inquiry that tests this explanation directly.');
case 'conclusion':if(!b.conclusions.some(c=>c[0]===a.choice))return invalid('Choose a conclusion.');r.conclusion=a.choice;edit();return result(true,'Conclusion selected.');
case 'cite':if(!s.read.includes(a.id))return invalid('Inspect this source first.');if(a.value&&!r.citations.includes(a.id))r.citations.push(a.id);else if(!a.value)r.citations=r.citations.filter(x=>x!==a.id);edit();return result(true,'Citations updated.');
case 'write':if(!['reasoning','limitations','followup'].includes(a.field)||typeof a.value!=='string')return invalid('Invalid response.');r[a.field]=a.value.slice(0,2400);edit();return result(true,'Draft updated.');
case 'submit':r.submitted=false;{let q=checks(b,s);if(!q.slice(0,-1).every(Boolean))return result(false,'Complete the checked links and inquiries, select a supported conclusion, cite at least one observation and one comparison, and fill all three response fields.');r.submitted=true;return result(true,'Report recorded. Reread it: does it name specific evidence and say what we still do not know?')}
default:return invalid('Invalid action.')
}}
function report(b,s){if(!progress(b,s).complete)return null;return {id:b.id,title:b.title,conclusion:b.conclusions.find(x=>x[0]===s.report.conclusion)[1],citations:b.evidence.filter(e=>s.report.citations.includes(e.id)).map(e=>({id:e.id,title:e.title})),reasoning:s.report.reasoning,limitations:s.report.limitations,followup:s.report.followup,links:b.claims.map(c=>({claim:c.text,source:s.links[c.id].source,assessment:TYPES[s.links[c.id].type]})),inquiries:b.hypotheses.map(h=>({hypothesis:h.title,choice:h.options.find(o=>o[0]===s.hypotheses[h.id].choice)[1]}))}}
function combined(data,states){let completed=0,total=0,reports=[];for(let b of data.boards){let s=states[b.id],p=progress(b,s);completed+=p.completed;total+=p.total;let r=report(b,s);if(r)reports.push(r)}return {completed,total,complete:completed===total,reports}}
return {TYPES,create,apply,claimCheck,hypothesisCheck,reportChecks,progress,report,combined,clone}
});
