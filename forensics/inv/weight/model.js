/* Invented frequency model. Not forensic population data or a source-identification procedure. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.WeightModel=a})(globalThis,function(){
'use strict';
const total=5,questionTotal=10,forms=10,modes=['guided','delayed'],labels=['Starting population','Reveal signal results','Interpret the evidence','Change the assumptions','Report & reflect'];
// All 1,000-record cohorts are hypothetical. Rates are selected for classroom arithmetic, not observed measurements.
const fixtures=[
 ['Footwear pattern','A visible tread feature is recorded in an invented collection of shoe impressions.','the designated tread family',100,90,20,400],
 ['Blue fiber appearance','A visually similar blue fiber is recorded in a fictional material collection.','the designated fabric family',200,80,40,500],
 ['Ink band pattern','An archived classroom strip shows a particular symbolic band pattern.','the designated ink family',300,70,30,100],
 ['Glass measurement range','A synthetic reading falls in a specified toy measurement range.','the designated glass family',500,60,40,200],
 ['Tire tread feature','A particular tread-block feature is recorded in a fictional comparison set.','the designated tread family',200,90,10,600],
 ['Faint impression feature','A sparse model impression shows a feature shared by many items.','the designated impression family',400,50,50,700],
 ['Soil appearance','A toy comparison detects a specified grain appearance more often in other materials.','the designated soil family',500,20,70,800],
 ['Paper surface feature','A fictional document comparison records a common surface characteristic.','the designated paper family',700,60,50,300],
 ['Synthetic trace feature','A toy reading has a high signal rate in both groups.','the designated trace family',100,90,80,500],
 ['Mixed material feature','An invented visual feature is uncommon in both groups but more frequent in the designated group.','the designated material family',300,20,10,600]
];
function validForm(n){return Number.isInteger(n)&&n>=1&&n<=forms}
const validCount=n=>Number.isInteger(n)&&n>=100&&n<=900&&n%100===0;
function distribution(start,hRate,oRate){
 if(!validCount(start)||![hRate,oRate].every(n=>Number.isInteger(n)&&n>=10&&n<=90&&n%10===0))throw Error('Invalid teaching cohort');
 let other=1000-start,hPositive=start*hRate/100,oPositive=other*oRate/100,positive=hPositive+oPositive;
 return {total:1000,h:start,other,hPositive,oPositive,hNegative:start-hPositive,oNegative:other-oPositive,positive,negative:1000-positive,hRate,oRate,prior:start/1000,posterior:hPositive/positive};
}
const pct=v=>(100*v).toFixed(1).replace(/\.0$/,'')+'%';
const fraction=(n,d)=>n+' / '+d+' ('+pct(n/d)+')';
function build(n){
 if(!validForm(n))throw Error('Form must be 1–'+forms);
 let [title,scenario,family,prior,hRate,oRate,target]=fixtures[n-1];
 let original=distribution(prior,hRate,oRate),changed=distribution(target,hRate,oRate),questions=[],positiveMeaning=hRate>oRate?'toward':hRate<oRate?'away':'neutral';
 function add(stage,id,prompt,choices,expected,why){
  let pos=(n+questions.length*2)%choices.length;
  questions.push({stage,id,prompt,options:choices.slice(pos).concat(choices.slice(0,pos)),expected,why});
 }
 function choice(stage,id,prompt,labels,why){add(stage,id,prompt,labels.map((label,i)=>({id:'c'+i,label})), 'c0',why)}
 function count(stage,id,prompt,correct,wrong,why){let vals=[...new Set([correct,...wrong,correct+10,Math.max(0,correct-10)])].slice(0,3);add(stage,id,prompt,vals.map(v=>({id:String(v),label:v+' records'})),String(correct),why)}
 function ratio(stage,id,prompt,num,den,wrong,why){
  let all=[[num,den],...wrong,[num,1000],[1,2],[1,10],[9,10]],seen=new Set(),opts=[];
  for(let [a,b] of all){if(b<=0||a>b||a<0)continue;let r=(a/b).toFixed(8);if(seen.has(r))continue;seen.add(r);opts.push({id:a+'/'+b,label:fraction(a,b)});if(opts.length===3)break}
  add(stage,id,prompt,opts,num+'/'+den,why);
 }
 ratio(0,'prior','Before seeing the feature, what fraction of this starting cohort is in group A?',prior,1000,[[1000-prior,1000],[hRate,100]],'Start with '+prior+' group A records out of 1,000; this is the stipulated base rate, not a measurement from a real investigation.');
 choice(0,'scope','What do the starting numbers represent?',['Assumed group counts in an invented comparison population.','A measured probability that a specific person committed an event.','A verified frequency for all real materials in this evidence category.'],'All cohort counts and signal rates were selected for this classroom model; they do not estimate real source or event probabilities.');
 count(1,'aPositive','How many group A records show the feature?',original.hPositive,[original.hNegative,original.oPositive,prior],'Group A: '+prior+' × '+hRate+'% = '+original.hPositive+' positive records.');
 count(1,'otherPositive','How many other-group records also show the feature?',original.oPositive,[original.oNegative,original.hPositive,original.other],'Other group: '+original.other+' × '+oRate+'% = '+original.oPositive+' positive records.');
 count(1,'totalPositive','How many records in the entire cohort show the feature?',original.positive,[original.hPositive,original.oPositive,original.negative],'Add positive records from both groups: '+original.hPositive+' + '+original.oPositive+' = '+original.positive+'.');
 ratio(2,'conditional','Among feature-positive records only, what fraction belongs to group A?',original.hPositive,original.positive,[[original.hPositive,prior],[original.oPositive,original.positive],[prior,1000]],'Change the denominator to the positive-only group. '+original.hPositive+' group A positives / '+original.positive+' total positives = '+pct(original.posterior)+'.');
 let directions=[{id:'toward',label:'Toward group A: the feature is more frequent in A than in other records.'},{id:'away',label:'Away from group A: the feature is more frequent in other records than in A.'},{id:'neutral',label:'Neither: the feature appears at the same rate in both groups.'}];
 add(2,'direction','In which direction does this feature change the model estimate?',directions,positiveMeaning,'Compare P(feature | A) = '+hRate+'% with P(feature | other) = '+oRate+'%. The observed feature '+(positiveMeaning==='neutral'?'does not change the stipulated base-rate estimate.':positiveMeaning==='toward'?'raises the group A fraction relative to its base rate.':'lowers the group A fraction relative to its base rate.')+' It is not a categorical source finding.');
 ratio(3,'newConditional','At the assigned alternate starting count of '+target+' group A records, what fraction of the positive records belongs to group A?',changed.hPositive,changed.positive,[[original.hPositive,original.positive],[changed.hPositive,changed.h],[target,1000],[changed.oPositive,changed.positive]],'With rates unchanged, the new cohort has '+changed.hPositive+' group A positives and '+changed.oPositive+' other positives, so '+changed.hPositive+' / '+changed.positive+' = '+pct(changed.posterior)+'.');
 choice(3,'changed','Why did the positive-only group A fraction change after the starting count changed?',['The same signal rates were applied to different starting group sizes.','The slider changed the sensitivity or frequency of the feature within each group.','The second population established a different actual source identity.'],'The feature rates remain '+hRate+'% and '+oRate+'%; only assumed population composition changes. In this model both rates are nonzero.');
 choice(3,'duplicate','A second report simply copies the first feature observation. How should it affect the model?',['Do not count a copied observation as new independent evidence.','Multiply the two apparent support values as though the observations were independent.','Treat the copied report as proof that group A is the source.'],'A copied observation provides no new information about the source. Combining genuinely distinct observations would require a justified dependence model.');
 return {form:n,title,scenario,family,original,target,changed,positiveMeaning,questions};
}
function create(form,mode='guided'){if(!modes.includes(mode))throw Error('Invalid mode');return {case:build(form),mode,stages:[],revealed:0,alternate:build(form).original.h,visitedTarget:false,notes:null}}
function progress(s){let completed=s?.stages?.length||0;return {completed,total,complete:completed===total}}
function reveal(s,n=1){if(s.stages.length!==1||!Number.isInteger(n)||n<1||n>2)return false;s.revealed=Math.min(2,s.revealed+n);return true}
function setAlternate(s,n){if(s.stages.length!==3||!validCount(n))return false;s.alternate=n;if(n===s.case.target)s.visitedTarget=true;return true}
function record(s,stage,data){if(!Number.isInteger(stage)||stage<0||stage>3||stage!==s.stages.length||stage===1&&s.revealed!==2||stage===3&&(!s.visitedTarget||s.alternate!==s.case.target)||!data||typeof data!=='object')return false;let q=s.case.questions.filter(q=>q.stage===stage);if(!q.every(x=>x.options.some(o=>o.id===data[x.id])))return false;s.stages.push(Object.fromEntries(q.map(x=>[x.id,data[x.id]])));return true}
function submit(s,data){if(s.stages.length!==4||!data)return false;for(let k of ['reasoning','limitations'])if(typeof data[k]!=='string'||data[k].trim().length<12||data[k].length>2000)return false;s.notes={reasoning:data.reasoning.trim(),limitations:data.limitations.trim()};s.stages.push({submitted:true});return true}
function tasks(s){return s.case.questions.filter(q=>s.stages[q.stage]).map(q=>{let answer=s.stages[q.stage][q.id],label=v=>q.options.find(o=>o.id===v)?.label;return {id:q.id,stage:q.stage,prompt:q.prompt,answer,expected:q.expected,answerLabel:label(answer),expectedLabel:label(q.expected),correct:answer===q.expected,why:q.why}})}
function report(s){if(!s.notes||s.stages.length!==5)return null;let ts=tasks(s);return {version:1,form:s.case.form,mode:s.mode,title:s.case.title,answers:Object.assign({},...s.stages.slice(0,4)),reasoning:s.notes.reasoning,limitations:s.notes.limitations,tasks:ts,score:ts.filter(t=>t.correct).length,total:questionTotal}}
function verify(input){try{if(!input||input.version!==1||!validForm(input.form)||!modes.includes(input.mode))return null;let s=create(input.form,input.mode);if(!record(s,0,input.answers))return null;reveal(s,2);if(!record(s,1,input.answers)||!record(s,2,input.answers))return null;setAlternate(s,s.case.target);if(!record(s,3,input.answers)||!submit(s,input))return null;return report(s)}catch{return null}}
return {total,questionTotal,forms,labels,validForm,distribution,pct,fraction,build,create,progress,reveal,setAlternate,record,submit,tasks,report,verify}
});
