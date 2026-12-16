/* G16 uses invented archived pattern/control data and an explicit teaching policy.
 * No wet-lab instructions, real specimen data, or operational laboratory validation. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.QualityModel=a})(globalThis,function(){
'use strict';
const total=5,questionTotal=10,forms=10,modes=['guided','delayed'];
const expectedPositive=[2,5,8],reference=[1,4,7],different=[1,5,9],bandsEqual=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]),fmt=a=>a.length?a.join(', '):'No detected bands';
const fixtures=[
 {title:'Batch 01',scenario:'Routine archived comparison',question:reference},
 {title:'Batch 02',scenario:'Routine archived comparison',question:different},
 {title:'Batch 03',scenario:'Routine archived comparison',question:[]},
 {title:'Batch 04',scenario:'Archived comparison with control review',question:reference,blank:[4]},
 {title:'Batch 05',scenario:'Archived comparison with control review',question:[],positive:[]},
 {title:'Batch 06',scenario:'Archived comparison with duplicate review',question:reference,replicate:different},
 {title:'Batch 07',scenario:'Archived comparison with instrument review',question:reference,calibration:56},
 {title:'Batch 08',scenario:'Archived comparison with receipt review',question:reference,idMismatch:true},
 {title:'Batch 09',scenario:'Archived comparison with receipt review',question:different,seal:'Seal discrepancy noted'},
 {title:'Batch 10',scenario:'Archived comparison with combined review',question:reference,blank:[4],positive:[2,5],calibration:47,seal:'Seal discrepancy noted'}
];
const checks=[
 {id:'id',label:'Accession identifier',stage:0,prompt:'Does the recorded package ID match the intake record?'},
 {id:'seal',label:'Seal record',stage:0,prompt:'Is the seal status acceptable under the exercise policy?'},
 {id:'calibration',label:'Calibration check',stage:1,prompt:'Is the simulated calibration check within the permitted interval?'},
 {id:'blank',label:'Negative / blank control',stage:1,prompt:'Does the blank show the expected no-band result?'},
 {id:'positive',label:'Positive control',stage:1,prompt:'Does the positive control reproduce all expected bands exactly?'},
 {id:'replicates',label:'Duplicate agreement',stage:1,prompt:'Do the two questioned readings have identical recorded patterns?'}
];
const checkChoices=[{id:'pass',label:'Meets the training check'},{id:'flag',label:'Does not meet the training check'}];
const observedChoices=[
 {id:'same',label:'Both questioned readings agree with the reference pattern.'},
 {id:'different',label:'Both questioned readings agree with each other, but differ from the reference.'},
 {id:'none',label:'Both questioned readings have no detected bands.'},
 {id:'discordant',label:'The two questioned readings disagree.'}
];
const dispositionChoices=[{id:'release',label:'Release a qualified model observation'},{id:'hold',label:'Hold the result for documented review'}];
const claimChoices=[
 {id:'compatible',label:'The two recorded questioned patterns are consistent with the reference in this model; source identity is not established.'},
 {id:'distinguishable',label:'The recorded questioned pattern differs from the reference in this model; broader event/source conclusions are not established.'},
 {id:'noDetection',label:'No bands were detected in either questioned reading under the modeled conditions; absence of material is not established.'},
 {id:'noInterpretation',label:'Do not release a comparison interpretation while one or more required checks are unresolved.'},
 {id:'absolute',label:'A visually similar pattern proves the same person or item was the source.'}
];
const followupChoices=[
 {id:'qualifiedReview',label:'Document the observed result and limitations, and route the report through the exercise’s review step.'},
 {id:'resolve',label:'Document every failed check and request authorized review/resolution before any interpretive release.'},
 {id:'ignore',label:'Ignore inconsistent records if the questioned pattern looks persuasive.'}
];
function validForm(n){return Number.isInteger(n)&&n>=1&&n<=forms}
function build(n){if(!validForm(n))throw Error('Form must be 1–'+forms);let f=fixtures[n-1],id='LAB-'+(200+n),actual=f.idMismatch?'LAB-'+(300+n):id,
 blank=[...(f.blank||[])],positive=[...(f.positive??expectedPositive)],q1=[...f.question],q2=[...(f.replicate??f.question)],calibration=f.calibration??(n%2===0?52:49),seal=f.seal||'Intact recorded seal';
 let status={id:id===actual,seal:seal==='Intact recorded seal',calibration:calibration>=48&&calibration<=52,blank:blank.length===0,positive:bandsEqual(positive,expectedPositive),replicates:bandsEqual(q1,q2)};
 let observed=!status.replicates?'discordant':q1.length===0?'none':bandsEqual(q1,reference)?'same':'different',failed=checks.filter(c=>!status[c.id]).map(c=>c.id),disposition=failed.length?'hold':'release';
 let claim=disposition==='hold'?'noInterpretation':{same:'compatible',different:'distinguishable',none:'noDetection'}[observed];
 return {form:n,title:f.title,scenario:f.scenario,receipt:{expectedId:id,recordedId:actual,seal},calibration:{expected:50,min:48,max:52,observed:calibration,unit:'training units'},lanes:{blank,positive,expectedPositive:[...expectedPositive],q1,q2,reference:[...reference]},status,failed,observed,disposition,claim,followup:disposition==='hold'?'resolve':'qualifiedReview'}
}
function create(form,mode='guided'){if(!modes.includes(mode))throw Error('Invalid feedback mode');return {batch:build(form),mode,stages:[],revealed:0,notes:null}}
function progress(s){let completed=s?.stages?.length||0;return {completed,total,complete:completed===total}}
function reveal(s,count=1){if(s.stages.length!==1||!Number.isInteger(count)||count<=0||count>4)return false;s.revealed=Math.min(4,s.revealed+count);return true}
const has=(list,id)=>list.some(x=>x.id===id);
function validStage(stage,answers){if(!answers||typeof answers!=='object')return false;if(stage===0||stage===1)return checks.filter(c=>c.stage===stage).every(c=>has(checkChoices,answers[c.id]));if(stage===2)return has(observedChoices,answers.observed);if(stage===3)return has(dispositionChoices,answers.disposition)&&has(claimChoices,answers.claim)&&has(followupChoices,answers.followup);return false}
function record(s,stage,answers){if(stage!==s.stages.length||stage>3||stage===1&&s.revealed!==4||!validStage(stage,answers))return false;let keys=stage<2?checks.filter(c=>c.stage===stage).map(c=>c.id):stage===2?['observed']:['disposition','claim','followup'];s.stages.push(Object.fromEntries(keys.map(k=>[k,answers[k]])));return true}
function submit(s,data){if(s.stages.length!==4||!data)return false;for(let k of ['reasoning','limitations'])if(typeof data[k]!=='string'||data[k].trim().length<12||data[k].length>2000)return false;s.notes={reasoning:data.reasoning.trim(),limitations:data.limitations.trim()};s.stages.push({submitted:true});return true}
const getLabel=(choices,id)=>choices.find(c=>c.id===id)?.label||id;
function tasks(s){let b=s.batch,out=[];
 let reasons={id:'The receipt lists '+b.receipt.expectedId+'; the package entry is '+b.receipt.recordedId+'. They '+(b.status.id?'agree.':'do not agree; the identity discrepancy remains unresolved.'),seal:'Recorded status: '+b.receipt.seal+'. An unresolved seal discrepancy requires review under the training policy.',calibration:'Acceptable interval: 48–52 training units, inclusive. Recorded value: '+b.calibration.observed+'.',blank:'Expected blank: no detected bands. Recorded blank: '+fmt(b.lanes.blank)+'. An unexpected signal invalidates this training check; it does not identify the contamination source.',positive:'Expected positive: '+fmt(b.lanes.expectedPositive)+'. Observed: '+fmt(b.lanes.positive)+'. A failed positive means the exercise has not demonstrated the expected response.',replicates:'Q1: '+fmt(b.lanes.q1)+'. Q2: '+fmt(b.lanes.q2)+'. Compare entire patterns, not just one band.'};
 function t(id,prompt,answer,expected,choices,why){out.push({id,prompt,answer,expected,answerLabel:getLabel(choices,answer),expectedLabel:getLabel(choices,expected),correct:answer===expected,why})}
 for(let c of checks)if(s.stages[c.stage])t(c.id,c.prompt,s.stages[c.stage][c.id],b.status[c.id]?'pass':'flag',checkChoices,reasons[c.id]);
 if(s.stages[2])t('observed','Describe the recorded pattern relationship (not a release decision).',s.stages[2].observed,b.observed,observedChoices,'Reference: '+fmt(b.lanes.reference)+'. Observed Q1: '+fmt(b.lanes.q1)+'. Q2: '+fmt(b.lanes.q2)+'. Observations can be described even when interpretation is on hold.');
 if(s.stages[3]){let a=s.stages[3];t('disposition','Select the appropriate disposition.',a.disposition,b.disposition,dispositionChoices,b.failed.length?'Unresolved checks: '+b.failed.map(x=>checks.find(c=>c.id===x).label).join(', ')+'. Every required check must pass under this teaching policy.':'All six required training checks meet the stated criteria. Release only a qualified observation.');t('claim','Choose a reportable statement.',a.claim,b.claim,claimChoices,b.disposition==='hold'?'A comparison appearance alone cannot overcome failed controls or receipt problems. Hold interpretation.':'Report the limited recorded relationship, not identity, presence/absence beyond the detection record, or a wider event conclusion.');t('followup','Choose the next documentation step.',a.followup,b.followup,followupChoices,b.disposition==='hold'?'Record all flagged checks and request authorized review, without releasing an interpretation.':'Retain the records, state limitations, and use the review step.')}
 return out
}
function report(s){if(!s.notes||s.stages.length!==5)return null;let t=tasks(s);return {version:1,form:s.batch.form,mode:s.mode,title:s.batch.title,answers:Object.assign({},...s.stages.slice(0,4)),reasoning:s.notes.reasoning,limitations:s.notes.limitations,tasks:t,score:t.filter(r=>r.correct).length,total:questionTotal}}
function verify(input){try{if(!input||input.version!==1||!validForm(input.form)||!modes.includes(input.mode))return null;let s=create(input.form,input.mode);if(!record(s,0,input.answers))return null;reveal(s,4);for(let n=1;n<4;n++)if(!record(s,n,input.answers))return null;if(!submit(s,input))return null;return report(s)}catch{return null}}
return {total,questionTotal,forms,checks,checkChoices,observedChoices,dispositionChoices,claimChoices,followupChoices,fmt,validForm,build,create,progress,reveal,record,submit,tasks,report,verify}
});
