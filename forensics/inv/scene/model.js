/* Synthetic scene-documentation exercise. Coordinates are exact model values, not real scene measurements. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.SceneModel=a})(globalThis,function(){
'use strict';
const cols=8,rows=6,total=5,questionTotal=19;
const modes=['guided','delayed'],patterns=[
 {id:'strip',label:'Strip / line',detail:'One serpentine sweep by parallel rows.'},
 {id:'grid',label:'Grid',detail:'A row sweep followed by a perpendicular column sweep.'},
 {id:'zone',label:'Zone',detail:'Search each of four marked quadrants separately.'}
];
const scenes=[
 {title:'Classroom documentation exercise',location:'School classroom training area',photo:'../img/classroom-999e.jpg',alt:'Illustrative classroom location',pattern:'zone',brief:'The training coordinator has divided the rectangular practice area into four separately assigned quadrants. Which pattern fits that plan?'},
 {title:'Museum gallery documentation exercise',location:'Exhibit gallery training area',photo:'../img/museum-gallery-83ec.jpg',alt:'Illustrative museum gallery location',pattern:'grid',brief:'The training coordinator requires two complete sweeps in perpendicular directions. Which pattern fits that plan?'},
 {title:'Workshop documentation exercise',location:'Workshop training area',photo:'../img/workshop-050a.jpg',alt:'Illustrative workshop location',pattern:'strip',brief:'The training coordinator requires a single systematic sweep in parallel rows. Which pattern fits that plan?'}
];
const evidence=[
 {id:'E1',label:'Questioned footwear impression',symbol:'▧',note:'A visible patterned impression; not an identification.',photo:'../img/A1-impression-mud-0533.png',alt:'Illustrative modeled footwear impression'},
 {id:'E2',label:'Paper tag',symbol:'▱',note:'A folded paper tag; no authorship or source inference.'},
 {id:'E3',label:'Fiber sample',symbol:'≈',note:'A small fiber-like training sample; source not determined.',photo:'../img/synthetic-6272.png',alt:'Illustrative synthetic fiber sample'},
 {id:'E4',label:'Glass-like fragment',symbol:'◇',note:'A fragment-shaped training sample; composition not established.',photo:'../img/glass-e481.png',alt:'Illustrative glass fragment sample'}
];
const locations=[
 [[1,1],[5,0],[3,4],[7,3]],[[6,4],[2,1],[0,3],[4,2]],
 [[3,1],[7,4],[1,5],[5,2]],[[0,0],[4,3],[6,1],[2,4]],
 [[5,0],[2,3],[7,5],[0,2]],[[1,4],[6,2],[3,0],[4,5]]
];
const round=x=>Math.round(x*10)/10;
const key=(c,r)=>String.fromCharCode(65+c)+(r+1);
function validForm(n){return Number.isInteger(n)&&n>=1&&n<=6}
function build(n){
 if(!validForm(n))throw Error('Choose a form from 1 through 6.');
 let s=scenes[Math.floor((n-1)/2)];let items=evidence.map((e,i)=>{let [c,r]=locations[n-1][i],x=c+.5,y=r+.5;return {...e,c,r,cell:key(c,r),x,y,dA:round(Math.hypot(x,y)),dB:round(Math.hypot(cols-x,y))}});
 return {form:n,...s,cols,rows,cellMeters:1,anchors:{A:{x:0,y:0},B:{x:cols,y:0}},items}
}
function sweep(bounds,axis){let [c0,c1,r0,r1]=bounds,out=[];if(axis==='row'){for(let r=r0;r<r1;r++){let cc=Array.from({length:c1-c0},(_,i)=>c0+i);if((r-r0)%2)cc.reverse();for(let c of cc)out.push({c,r,pass:1})}}else{for(let c=c0;c<c1;c++){let rr=Array.from({length:r1-r0},(_,i)=>r0+i);if((c-c0)%2)rr.reverse();for(let r of rr)out.push({c,r,pass:2})}}return out}
function route(id){let whole=[0,cols,0,rows];if(id==='strip')return sweep(whole,'row');if(id==='grid')return [...sweep(whole,'row'),...sweep(whole,'col')];if(id==='zone')return [[0,4,0,3],[4,8,0,3],[0,4,3,6],[4,8,3,6]].flatMap((b,i)=>sweep(b,'row').map(p=>({...p,zone:i+1})));throw Error('Unknown pattern')}
function create(form,mode='guided'){if(!modes.includes(mode))throw Error('Unknown feedback mode');return {scene:build(form),mode,prep:null,pattern:null,steps:0,searchRecorded:false,measurements:null,sketch:null,reportData:null}}
function progress(s){let n=s?Number(!!s.prep)+Number(s.searchRecorded)+Number(!!s.measurements)+Number(!!s.sketch)+Number(!!s.reportData):0;return {completed:n,total,complete:n===total}}
const prepChoices=[{id:'overview',label:'Record the initial condition and overview before adding markers in this exercise.'},{id:'handle',label:'Move every exhibit before recording its position.'},{id:'guess',label:'Infer who moved the objects before making observations.'}];
const limitChoices=[{id:'positions',label:'The sketch records modeled positions and measurements, not who placed the items or when.'},{id:'identity',label:'The marker locations identify the person who placed the items.'},{id:'certainty',label:'Complete search coverage proves all possible evidence was found.'}];
const orientationChoices=[{id:'north',label:'North is up; A is northwest and B northeast.'},{id:'south',label:'South is up; A is southwest and B southeast.'},{id:'none',label:'Orientation and reference points can be omitted.'}];
const scaleChoices=[{id:'one',label:'Each grid cell represents 1 m × 1 m.'},{id:'half',label:'Each grid cell represents 0.5 m × 0.5 m.'},{id:'screen',label:'Map size on a screen gives the real-world dimensions.'}];
const has=(list,id)=>list.some(x=>x.id===id);
function recordPrep(s,choice){if(s.prep||!has(prepChoices,choice))return false;s.prep=choice;return true}
function selectPattern(s,id){if(!s.prep||s.searchRecorded||s.steps||!has(patterns,id))return false;s.pattern=id;return true}
function step(s,count=1){if(!s.pattern||s.searchRecorded||!Number.isInteger(count)||count<1||count>96)return false;let n=route(s.pattern).length;s.steps=Math.min(n,s.steps+count);return true}
function coverage(s){let path=s.pattern?route(s.pattern).slice(0,s.steps):[],seen={};for(let p of path){let k=key(p.c,p.r);seen[k]=(seen[k]||0)+1}let found=s.scene.items.filter(e=>seen[e.cell]).map(e=>e.id);return {seen,found,unique:Object.keys(seen).length,visits:s.steps,planned:s.pattern?route(s.pattern).length:0,current:path.at(-1)||null}}
function recordSearch(s){if(!s.pattern||s.searchRecorded||s.steps!==route(s.pattern).length||coverage(s).unique!==cols*rows)return false;s.searchRecorded=true;return true}
const finite=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
function recordMeasurements(s,m){if(!s.searchRecorded||s.measurements||!m||typeof m!=='object')return false;let out={};for(let e of s.scene.items){let v=m[e.id];if(!v||!finite(v.x,cols)||!finite(v.y,rows))return false;out[e.id]={x:v.x,y:v.y}}if(!finite(m.A,Math.hypot(cols,rows))||!finite(m.B,Math.hypot(cols,rows)))return false;out.A=m.A;out.B=m.B;s.measurements=out;return true}
function validCell(v){return typeof v==='string'&&/^[A-H][1-6]$/.test(v)}
function recordSketch(s,m){if(!s.measurements||s.sketch||!m||!has(orientationChoices,m.orientation)||!has(scaleChoices,m.scale))return false;let out={orientation:m.orientation,scale:m.scale,placements:{}};for(let e of s.scene.items){let v=m.placements?.[e.id];if(!validCell(v))return false;out.placements[e.id]=v}if(new Set(Object.values(out.placements)).size!==s.scene.items.length)return false;s.sketch=out;return true}
function submit(s,data){if(!s.sketch||s.reportData||!data||!has(limitChoices,data.limit))return false;for(let k of ['notes','followup'])if(typeof data[k]!=='string'||data[k].trim().length<12||data[k].length>2000)return false;s.reportData={limit:data.limit,notes:data.notes.trim(),followup:data.followup.trim()};return true}
function task(id,prompt,answer,expected,why,numeric=false){return {id,prompt,answer,expected,correct:numeric?Math.abs(answer-expected)<=.051:answer===expected,why}}
function tasks(s){
 let out=[],a=(id,prompt,answer,expected,why,num=false)=>out.push(task(id,prompt,answer,expected,why,num));
 if(s.prep)a('prep','Record initial condition',s.prep,'overview','The exercise records the initial condition before adding markers; do not move evidence for the sketch.');
 if(s.searchRecorded)a('pattern','Select coordinated search pattern',s.pattern,s.scene.pattern,'Match the explicitly assigned search plan. All three modeled routes cover the whole grid.');
 if(s.measurements){for(let e of s.scene.items){a(e.id+'-x',e.id+' east of west boundary (m)',s.measurements[e.id].x,e.x,'The '+e.cell+' cell center is '+e.x+' m east of the west boundary.',true);a(e.id+'-y',e.id+' south of north baseline (m)',s.measurements[e.id].y,e.y,'The '+e.cell+' cell center is '+e.y+' m south of the north baseline.',true)}let e=s.scene.items[0];a('distance-A','E1 distance from anchor A (m)',s.measurements.A,e.dA,'Calculate √(x² + y²) and round to the nearest 0.1 m.',true);a('distance-B','E1 distance from anchor B (m)',s.measurements.B,e.dB,'Calculate √((8 − x)² + y²) and round to the nearest 0.1 m.',true)}
 if(s.sketch){for(let e of s.scene.items)a(e.id+'-cell',e.id+' position on sketch',s.sketch.placements[e.id],e.cell,'Transfer the observed cell location without moving the exhibit.');a('orientation','Sketch orientation and fixed anchors',s.sketch.orientation,'north','The plan uses north up, with A and B at the northwest and northeast corners.');a('scale','Sketch scale',s.sketch.scale,'one','Each cell represents exactly 1 m × 1 m, independent of screen size.')}
 if(s.reportData)a('limit','Interpretation limitation',s.reportData.limit,'positions','Document the modeled location; the sketch alone cannot establish an actor, intent, or event sequence.');
 return out
}
function report(s){if(!s.reportData)return null;let t=tasks(s),cov=coverage(s);return {version:1,form:s.scene.form,mode:s.mode,title:s.scene.title,prep:s.prep,pattern:s.pattern,visits:cov.visits,uniqueCells:cov.unique,measurements:s.measurements,sketch:s.sketch,notes:s.reportData.notes,followup:s.reportData.followup,limit:s.reportData.limit,tasks:t,score:t.filter(r=>r.correct).length,total:questionTotal}}
function verify(input){try{if(!input||input.version!==1||!validForm(input.form)||!modes.includes(input.mode))return null;let s=create(input.form,input.mode);if(!recordPrep(s,input.prep)||!selectPattern(s,input.pattern)||input.visits!==route(input.pattern).length||input.uniqueCells!==cols*rows)return null;step(s,input.visits);if(!recordSearch(s)||!recordMeasurements(s,input.measurements)||!recordSketch(s,input.sketch)||!submit(s,input))return null;return report(s)}catch{return null}}
return {cols,rows,total,questionTotal,patterns,scenes,prepChoices,limitChoices,orientationChoices,scaleChoices,key,validForm,build,route,create,progress,recordPrep,selectPattern,step,coverage,recordSearch,recordMeasurements,recordSketch,submit,tasks,report,verify}
});
