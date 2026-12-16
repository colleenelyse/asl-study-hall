/* Fictional, simplified teaching workflow, not an operational forensic protocol. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.CustodyModel=a})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function create(data){return {secured:false,overall:false,glovesFresh:false,forcepsFresh:false,items:Object.fromEntries(data.items.map(e=>[e.id,{documented:false,packaged:false,label:null,sealed:false,custodian:null,pending:null,receivedLocker:false,labReceipt:false,held:false,condition:null}])),events:[],rejected:0}}
function log(s,type,id,description,extra={}){s.events.push({seq:s.events.length+1,time:'T+'+String(s.events.length+1).padStart(3,'0'),type,item:id||null,description,...extra})}
function apply(previous,action,data){const s=clone(previous),type=action.type,id=action.id||null,item=s.items[id],reference=data.items.find(e=>e.id===id);let error='';
const fail=msg=>{error=msg;s.rejected++;log(s,'rejected',id,msg,{attempt:type});return {state:s,ok:false,message:msg}};
const ok=msg=>({state:s,ok:true,message:msg});
if(type==='secure'){if(s.secured)return fail('The scene is already secured.');s.secured=true;log(s,type,null,'Scene secured.');return ok('Scene secured.')}
if(type==='overall'){if(!s.secured)return fail('Secure the scene before documenting the overall view.');if(s.overall)return fail('Overall photograph already logged.');s.overall=true;log(s,type,null,'Overall photograph logged (simulated).');return ok('Overall photograph logged.')}
if(type==='gloves'){s.glovesFresh=true;log(s,type,null,'Fresh gloves selected (simulation).');return ok('Fresh gloves ready.')}
if(type==='forceps'){s.forcepsFresh=true;log(s,type,null,'Fresh forceps selected (simulation).');return ok('Fresh forceps ready.')}
if(!item||!reference)return fail('Select a valid evidence item.');
if(type==='document'){if(!s.secured||!s.overall)return fail('Secure the scene and log the overall photograph first.');if(item.documented)return fail('Item documentation is already recorded.');item.documented=true;log(s,type,id,'Location and close-up photograph logged.');return ok('Location and close-up recorded.')}
if(type==='package'){
 if(!item.documented)return fail('Document this item before collection.');if(item.packaged)return fail('Item is already packaged separately.');if(!s.glovesFresh)return fail('Select fresh gloves before handling a new item in this simulation.');
 if(action.tool!==reference.tool)return fail('Choose the tool assigned to this training item.');if(action.tool==='forceps'&&!s.forcepsFresh)return fail('Select fresh forceps between items in this simulated exercise.');
 if(action.container!==reference.container)return fail('Choose the separate package assigned to this item in the training scenario.');
 item.packaged=true;item.custodian='tech';item.container=action.container;item.tool=action.tool;s.glovesFresh=false;if(action.tool==='forceps')s.forcepsFresh=false;log(s,type,id,'Collected into a separate package.',{tool:action.tool,container:action.container,custodian:'tech'});return ok('Item packaged separately. Create the evidence label next.')}
if(type==='label'){
 if(!item.packaged)return fail('Package the item first.');if(item.sealed)return fail('A sealed label cannot be silently edited. Preserve the original and use an authorized correction process.');
 if(action.labelId!==id||action.caseId!==data.caseId)return fail('Label must match the case and the selected evidence ID.');
 item.label={caseId:data.caseId,itemId:id,collector:data.collector,location:reference.location};log(s,type,id,'Label recorded.',{label:clone(item.label)});return ok('Label recorded; verify and seal.')}
if(type==='seal'){
 if(!item.label)return fail('Record a correct label before sealing.');if(item.sealed)return fail('Package is already sealed.');
 item.sealed=true;item.condition='Intact';log(s,type,id,'Seal applied and condition recorded.',{condition:'Intact'});return ok('Seal recorded as intact. Ready for a transfer offer.')}
if(type==='offer'){
 if(!item.sealed)return fail('Finish packaging, label and seal before transfer.');if(item.held)return fail('This package is on hold; do not continue the normal workflow.');if(item.pending)return fail('A receiving acknowledgement is already pending.');if(item.labReceipt)return fail('Laboratory receipt is already recorded.');
 const expected=item.custodian==='tech'?'locker':item.custodian==='locker'?'lab':null;
 if(action.to!==expected)return fail('Choose the next authorized receiving role in this training workflow.');
 item.pending={from:item.custodian,to:action.to};log(s,type,id,'Transfer offered; current custody stays with sender until receipt.',clone(item.pending));return ok('Transfer offered. Record receiving acknowledgement.')}
if(type==='receive'){
 if(!item.pending)return fail('Record a transfer offer before receiving acknowledgement.');if(action.receiver!==item.pending.to)return fail('Receiving role does not match the pending transfer.');
 const pending=clone(item.pending),observed=pending.to==='lab'&&id===data.discrepancy.item?data.discrepancy.condition:'Intact';
 if(action.condition!==observed)return fail('Record the observed seal condition exactly as shown on the receipt card.');
 item.pending=null;item.custodian=pending.to;item.condition=observed;
 if(pending.to==='locker')item.receivedLocker=true;else item.labReceipt=true;
 log(s,type,id,'Receiving acknowledgement recorded.',{...pending,condition:observed});
 if(observed!=='Intact'){item.discrepancy=true;return ok('Receipt acknowledged with a damaged-seal discrepancy. Stop and document a hold.')}
 return ok('Receipt recorded with an intact seal.')}
if(type==='hold'){
 if(!item.discrepancy||!item.labReceipt)return fail('A discrepancy hold is only available for the reported lab seal issue.'); if(item.held)return fail('A hold is already recorded.');
 if(action.disposition!=='hold-notify'||typeof action.note!=='string'||!action.note.trim())return fail('Document the observed issue, preserve the package and notify the responsible reviewer in this simulation.');
 item.held=true;item.holdNote=action.note.slice(0,1000);log(s,type,id,'Package held at lab; responsible reviewer notified.',{custodian:item.custodian,condition:item.condition,note:item.holdNote});return ok('Discrepancy and hold recorded. Custody remains with the receiving examiner.')}
return fail('Unknown operation.')}
function progress(s){const items=Object.values(s.items),checks=[s.secured,s.overall,...items.map(i=>i.documented),...items.map(i=>i.packaged),...items.map(i=>i.label!==null),...items.map(i=>i.sealed),...items.map(i=>i.receivedLocker),...items.map(i=>i.labReceipt),items.some(i=>i.held)];return {completed:checks.filter(Boolean).length,total:checks.length,workflowComplete:checks.every(Boolean)}}
function audit(data,answers){return data.audit.every((q,i)=>answers[i]===q.answer)}
return {create,apply,progress,audit,clone}
});
