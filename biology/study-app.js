(()=>{
"use strict";
/** Framework-independent learning logic; integrate into existing asl.cool code.
 * All numerical models are explicitly synthetic, never clinical tools. */
function seededRandom(seed=1){
 let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
}
function shuffled(items,rng=Math.random){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
const supportsCourse=(i,course)=> (i.courses??i.course??[]).includes(course);
function buildDiagnostic(bank,course,seed=1){
 const groups=[['homeostasis','feedback','glucose'],['cells','organization','systems','respiration'],['data','cer','cases']];
 const rng=seededRandom(seed);
 const available=bank.filter(q=>supportsCourse(q,course));
 return groups.flatMap((objectives,i)=>{
  const pool=available.filter(q=>objectives.includes(q.objective));
  if(pool.length<5)throw Error('Diagnostic pathway has fewer than 5 items: '+i);
  // Target mix: 1 recall, 2 apply, 2 analyze, backfill from pool.
  let picked=[];
  for(const skill of ['recall','apply','apply','analyze','analyze']){
    const eligible=pool.filter(x=>!picked.includes(x)&&x.difficulty===skill);
    const backup=pool.filter(x=>!picked.includes(x));
    picked.push(shuffled(eligible.length?eligible:backup,rng)[0]);
  }
  return picked.map(q=>({...q,pathway:['maintain-balance','cell-to-system','think-like-scientist'][i],options:q.options?shuffled(q.options,rng):undefined}));
 });
}
function buildReview(bank,course,objectives,count,seed){
 let pool=bank.filter(i=>supportsCourse(i,course)&&(!objectives?.length||objectives.includes(i.objective)));
 return shuffled(pool,seededRandom(seed)).slice(0,count).map(q=>q.options?{...q,options:shuffled(q.options,seededRandom(seed+q.id.length+q.id.charCodeAt(q.id.length-1)))}:q);
}
const normalize=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
function grade(item,answer){
 if(item.format==='mcq')return {correct:answer===item.correctOptionId,explanation:item.explanation};
 if(item.categories||item.category)return {correct:answer===item.category,explanation:item.explanation};
 if(item.format==='numeric'){
  const raw=typeof answer==='object'?answer.value:answer;
  const n=Number(raw);
  const valid=raw!==''&&raw!==null&&raw!==undefined&&Number.isFinite(n);
  const unitsCorrect=typeof answer!=='object'||item.unit==null||normalize(answer.unit)===normalize(item.unit);
  return {correct:valid&&Math.abs(n-item.answer)<=(item.tolerance??0)&&unitsCorrect,explanation:item.explanation,unitsChecked:typeof answer==='object'};
 }
 if(item.format==='categorical')return {correct:normalize(answer)===normalize(item.answer),explanation:item.explanation};
 if(item.format==='written-self-check')return {correct:null,requiresSelfCheck:true,model:item.answer,explanation:item.explanation};
 throw Error('Unknown format '+item.format);
}
function sequenceCheck(sequence,items,direction=sequence.direction){
 const reversed=(sequence.direction==='smallest-to-largest'&&direction==='largest-to-smallest');
 const expected=reversed?[...sequence.items].reverse():sequence.items;
 return {complete:items.length===expected.length,correct:items.length===expected.length&&items.every((x,i)=>x===expected[i]),expected,slots:expected.map((x,i)=>({index:i,correct:items[i]===x}))};
}
/** Feedback roles in the order used by the Prep guide. Positive loops can have
 * scenario-specific endpoint and no separate control organ. */
function feedbackCards(scenario,seed=1){
 const roles=['stimulus','sensor','controlCenter','effector','response'];
 return shuffled(roles.map(role=>({id:scenario.id+':'+role,role,text:scenario[role]})),seededRandom(seed));
}
function checkFeedback(scenario,orderedIds){
 const expected=['stimulus','sensor','controlCenter','effector','response'].map(r=>scenario.id+':'+r);
 return {correct:orderedIds.length===expected.length&&orderedIds.every((id,i)=>id===expected[i]),expected,endpoint:scenario.endpoint,type:scenario.type,signal:scenario.signal};
}
/** Particle bookkeeping model for Glucose Patrol.
 * Units are illustrative particles, not mg/dL, insulin dose, or physiology.
 * 1. Absorb fixed particles from gut. 2. Move available particles to cells,
 * 3. Record count, 4. No claim about actual metabolism (storage sink).
 * Maintains exact conservation: original + absorbed = blood + cellPool.
 */
function glucoseParticles({meal=24,steps=12,initial=8,signalMode='effective'}={}){
 if(!Number.isInteger(meal)||!Number.isInteger(steps)||!Number.isInteger(initial)||meal<0||steps<4||initial<0)throw Error('Invalid particle model inputs');
 if(!['effective','insufficient','impaired-response'].includes(signalMode))throw Error('Invalid mode');
 let blood=initial,cellPool=0,remaining=meal,totalAbsorbed=0;
 const records=[{step:0,blood,cellPool,gutRemaining:remaining,signal:0,absorbed:0,uptake:0,totalAbsorbed}];
 const absorptionRate=Math.max(1,Math.ceil(meal/4));
 for(let step=1;step<=steps;step++){
  const absorbed=Math.min(remaining,step<=4?absorptionRate:0);
  remaining-=absorbed;blood+=absorbed;totalAbsorbed+=absorbed;
  const excess=Math.max(0,blood-initial);
  const signal=signalMode==='insufficient'?Math.min(2,Math.ceil(excess/10)):Math.min(10,Math.ceil(excess/2));
  const uptake=Math.min(excess,signalMode==='impaired-response'?Math.floor(signal*.2):signalMode==='insufficient'?Math.floor(signal*.5):Math.ceil(signal*.7));
  blood-=uptake;cellPool+=uptake;
  records.push({step,blood,cellPool,gutRemaining:remaining,signal,absorbed,uptake,totalAbsorbed});
 }
 return {model:'illustrative conserved particle counts; not blood glucose concentrations or hormone doses',records,initial,meal,signalMode};
}
/** Non-clinical normalized feedback simulator. Return a variable toward its
 * model set point; disturbances are arbitrary model units and positive or
 * negative. When mechanism is impaired, disturbance can persist. */
function feedbackTrajectory({initial=0,target=0,disturbance=8,steps=14,gain=.45,capacity=3,mode='negative',endpoint=8,enabled=true}={}){
 if(![initial,target,disturbance,gain,capacity].every(Number.isFinite)||!Number.isInteger(steps)||steps<1||gain<0||gain>1||capacity<0||!['negative','positive'].includes(mode)||!Number.isFinite(endpoint)||endpoint<=0)throw Error('Invalid normalized model inputs');
 let value=initial,ended=false;
 const records=[{step:0,value,disturbance:0,correction:0,ended}];
 for(let step=1;step<=steps;step++){
  const pulse=step===1?disturbance:0;value+=pulse;
  const error=value-target;
  let delta=0;
  if(enabled&&!ended){
   if(mode==='negative')delta=-Math.sign(error)*Math.min(Math.abs(error)*gain,capacity,Math.abs(error));
   else if(Math.abs(error)>=endpoint)ended=true;
   else {
    delta=Math.sign(error)*Math.min(Math.abs(error)*gain,capacity,Math.max(0,endpoint-Math.abs(error)));
   }
  }
  value+=delta;if(mode==='positive'&&Math.abs(value-target)>=endpoint)ended=true;
  if(Math.abs(value-target)<1e-9)value=target;
  records.push({step,value:Number(value.toFixed(5)),disturbance:pulse,correction:Number(delta.toFixed(5)),ended});
 }
 return {model:'normalized teaching units, not a clinical simulation',mode,target,records,endpoint:mode==='positive'?endpoint:null};
}
/** Local mastery per objective. Recognition alone cannot meet Mastered.
 * This is transparent proposed policy, not a grade. Never score student free text
 * automatically; self-assessed written practice may be logged separately. */
function updateMastery(previous={},attempt){
 const state={level:0,correctStreak:0,correctByFormat:{},correctItemIds:[],attempts:0,correct:0,...previous};
 // Use distinct question IDs to prevent one item unlocking mastery.
 if(attempt.correct===null)return state;
 const next={...state,correctByFormat:{...state.correctByFormat},correctItemIds:[...state.correctItemIds],attempts:state.attempts+1};
 if(attempt.correct){
   next.correct++;next.correctStreak++;
   if(!next.correctItemIds.includes(attempt.id)){
    next.correctItemIds.push(attempt.id);next.correctByFormat[attempt.skill]=(next.correctByFormat[attempt.skill]||0)+1;
   }
   const distinct=next.correctItemIds.length;
   const higher=(next.correctByFormat.apply||0)+(next.correctByFormat.analyze||0);
   let attained=distinct>=5&&next.correctStreak>=3&&higher>=2?3:distinct>=3&&next.correctStreak>=2?2:1;
   next.level=Math.min(Math.max(next.level,attained),state.level+1);
 }else{
   next.correctStreak=0;next.level=Math.max(0,state.level-1);
 }
 return next;
}
function studyRecommendations(diagnosticResults){
 const names=['maintain-balance','cell-to-system','think-like-scientist'];
 const s=names.map(id=>{
  const rows=diagnosticResults.filter(r=>r.pathway===id);
  return {pathway:id,answered:rows.length,correct:rows.filter(r=>r.correct).length,accuracy:rows.length?rows.filter(r=>r.correct).length/rows.length:null};
 });
 return s.sort((a,b)=>(a.accuracy??-1)-(b.accuracy??-1));
}

/** Evidence-based practice routing for student-local review, not a prediction of exam score.
 * Rank by observed mastery/accuracy and uncorrected bank misses, with a stable
 * high-priority tie order for the three student-requested topics.
 */
function rankReviewObjectives(pool,progress={}){
 const priorities=['data','homeostasis','cells','systems','organization','feedback','glucose','cer','respiration','cases'];
 const missed=new Set(progress.missed??[]);
 return [...new Set(pool.map(q=>q.objective).filter(Boolean))].map(id=>{
  const items=pool.filter(q=>q.objective===id),stat=progress.objectives?.[id]??{};
  const attempts=stat.attempts??0,correct=stat.correct??0,level=stat.level??0,misses=items.filter(q=>missed.has(q.id)).length;
  const accuracy=attempts?correct/attempts:null;
  // Current level is strongest signal; unresolved errors and observed accuracy adjust ranking.
  const need=(3-level)*4+(accuracy===null?1:2*(1-accuracy))+Math.min(3,misses);
  return {id,level,attempts,accuracy,misses,need,poolSize:items.length};
 }).sort((a,b)=>b.need-a.need||(priorities.indexOf(a.id)<0?99:priorities.indexOf(a.id))-(priorities.indexOf(b.id)<0?99:priorities.indexOf(b.id)));
}
function makeAdaptiveReview(pool,progress={},count=10,seed=1){
 const random=seededRandom(seed),ranked=rankReviewObjectives(pool,progress),missed=new Set(progress.missed??[]);
 const unique=[...new Map(pool.map(q=>[q.id,q])).values()],groups=new Map();
 for(const {id} of ranked){
  const known=new Set(progress.objectives?.[id]?.correctItemIds??[]);
  // Prioritize unresolved bank misses, then distinct practice, then already-correct review.
  groups.set(id,shuffled(unique.filter(q=>q.objective===id),random).sort((a,b)=>(Number(missed.has(b.id))-Number(missed.has(a.id))) || Number(known.has(a.id))-Number(known.has(b.id))));
 }
 const out=[],counts=new Map(),limit=Math.min(Math.max(0,count),unique.length),focus=ranked.slice(0,Math.min(3,ranked.length)).map(r=>r.id);
 // Three focused turns then an interleaved wider-review turn. Skip empty groups.
 for(let i=0;i<limit;i++){
  const ordered=i%4===3?[...ranked.map(r=>r.id).filter(id=>!focus.includes(id)),...focus]:[...focus,...ranked.map(r=>r.id).filter(id=>!focus.includes(id))];
  const viable=ordered.filter(id=>groups.get(id)?.length);
  if(!viable.length)break;
  // Balance within the focus, while remediating the most-needed objective first on ties.
  let id=viable[0];if(i%4!==3){const focused=viable.filter(x=>focus.includes(x));if(focused.length)id=focused.sort((a,b)=>(counts.get(a)??0)-(counts.get(b)??0)||focus.indexOf(a)-focus.indexOf(b))[0];}
  else{const other=viable.filter(x=>!focus.includes(x));if(other.length)id=other.sort((a,b)=>(counts.get(a)??0)-(counts.get(b)??0)||ordered.indexOf(a)-ordered.indexOf(b))[0];}
  out.push(groups.get(id).shift());counts.set(id,(counts.get(id)??0)+1);
 }
 return {questions:out,ranked,focus};
}

const D=window.BIOLOGY_DATA;
const $=(q,el=document)=>el.querySelector(q);
const $$=(q,el=document)=>Array.from(el.querySelectorAll(q));
const main=$('#main'), announce=$('#announcer');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>typeof v==='number'?Number(v.toFixed(3)).toString():esc(v);
const key='aslcool.biology.interactive.v2';
function load(){
 try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}
}
let memory=load();
let course=memory.course==='accel'?'accel':'prep';
function save(){try{localStorage.setItem(key,JSON.stringify(memory));}catch{}}
function progress(){
 const p=memory[course]??={attempts:0,correct:0,objectives:{},missed:[],completed:{},known:{},diagnostics:[]};
 p.objectives??={};p.missed??=[];p.completed??={};p.known??={};p.diagnostics??=[];return p;
}
function record(item,correct){
 if(correct===null)return;
 const p=progress();p.attempts++;p.correct+=Number(correct);
 const obj=item.objective??'data';
 p.objectives[obj]=updateMastery(p.objectives[obj],{id:item.id,correct,skill:item.difficulty??'apply'});
 const missed=new Set(p.missed);correct?missed.delete(item.id):missed.add(item.id);p.missed=[...missed];save();
}
function complete(id){const p=progress();p.completed[id]=(p.completed[id]??0)+1;save();}
function setMain(html){main.innerHTML=html;}
function status(s){announce.textContent=s;}
const available=(items)=>items.filter(i=>supportsCourse(i,course));
const byId=(items,id)=>items.find(i=>i.id===id);
const dataset=(id)=>byId(D.datasets,id);
const selected=(a,b)=>a===b?'selected':'';
const options=(items,value,getLabel=i=>i.title??i.id)=>items.map(i=>'<option value="'+esc(i.id)+'" '+selected(i.id,value)+'>'+esc(getLabel(i))+'</option>').join('');
function handler(id,event,fn){const el=document.getElementById(id);if(el)el.addEventListener(event,fn);}
function bind(selector,fn,event='click'){ $$(selector,main).forEach(e=>e.addEventListener(event,()=>fn(e))); }
function pageHead(label,title,desc){return '<p class="subheading">'+esc(label)+'</p><h1>'+esc(title)+'</h1><p class="lead">'+esc(desc)+'</p>';}
function boxFeedback(kind,title,text){return '<div role="status" class="callout '+(kind==='bad'?'err':kind==='info'?'info':'')+'"><strong>'+esc(title)+'</strong>'+esc(text)+'</div>';}
function noItems(){setMain(pageHead('Review','No questions in this filter','Try another topic or course level.')+'<a class="btn" href="#home">Back to overview</a>');}
const legacyNav=[
 {section:'Study',items:[['home','⌂','Overview'],['lessons','▤','Lessons'],['flashcards','▱','Flashcards'],['practice','✓','Mixed practice'],['adaptive','↗','Targeted review'],['match','≍','Vocabulary match'],['myths','?','Misconception Check'],['workshop','▤','Practice Final Workshop']]},
 {section:'Earlier units',items:[['units','⧉','Units 1 to 3 review'],['decoder','⌬','Protein Decoder'],['karyotype','⌗','Karyotype Reader'],['mitosis','◍','Mitosis Sorter'],['meiosis','◌','Meiosis Lab'],['unit1lab','◎','Unit 1 Lab']]},
 {section:'Games',items:[['games','✦','Game Room'],['reviewboard','▦','Review Board'],['linklab','◇','Concept Link Lab'],['vault','▣','Evidence Vault'],['rescue','⟳','Homeostasis Rescue'],['pointtarget','◎','Graph Target'],['storymatch','∿','Graph Story Match'],['biomatrix','▦','Biology Matrix'],['systemroute','⇢','System Circuit'],['graphrepair','▤','Graph Repair'],['feedbackpilot','↕','Feedback Pilot'],['reporteditor','✎','Lab Report Editor'],['cellinvestigation','◉','Cell Investigation'],['cascade','↪','Cause & Effect Cascade'],['graphjury','⚖','Graph Jury'],['plotbuilder','✣','Plot Builder'],['zoomladder','▲','Zoom Ladder'],['membranebalance','⇄','Membrane Balance'],['controlledcomparison','⚖','Controlled Comparison']]},
 {section:'Think like a scientist',items:[['graph','▥','Graph Detective'],['evidence','◇','Evidence Sorter'],['cer','✎','CER Builder'],['casefiles','▧','Case Files'],['visualevidence','◉','Visual Evidence Lab']]},
 {section:'Maintain the balance',items:[['glucose','◉','Glucose Patrol'],['feedback','⟳','Feedback Builder'],['control','≋','Homeostasis Lab'],['repair','⚙','Feedback Troubleshooter']]},
 {section:'From cell to system',items:[['cells','✳','Cell Explorer'],['sequence','≡','Sequence Builder'],['team','⇄','Systems Teamwork'],['systemsgallery','▦','Systems Visual Explorer'],['cellchallenge','✳','Cell Function Challenge'],['classify','▦','Levels Classification']]}
];
const routes=legacyNav.flatMap(g=>g.items.map(i=>i[0])).concat(['progress','hub-learn','hub-practice','hub-labs','hub-games','hub-tests','games123','lessons123','cards123','homeo2','levels3','animate','div4','obs5','micro6','energy7','gen8','trans9','eco10','evo11','cls12','cas13','clm14']);
let route='home';
let transient={};
const routeLabel=Object.fromEntries(legacyNav.flatMap(g=>g.items.map(i=>[i[0],i[2]])));
const objectiveNames={cells:'Cell structures',organization:'Levels of organization',systems:'Body systems',respiration:'Cellular respiration',homeostasis:'Homeostasis',feedback:'Feedback loops',glucose:'Blood glucose regulation',data:'Data analysis',cer:'Scientific explanations',cases:'Disrupted homeostasis'};
const GROUPS=[
 {id:'learn',name:'Learn',blurb:'Understand it first.',desc:'Lessons, flashcards and explorers that teach the ideas.'},
 {id:'practice',name:'Practice',blurb:'Check what you know.',desc:'Questions and activities. Every answer is explained.'},
 {id:'labs',name:'Labs',blurb:'Explore it hands-on.',desc:'Simulations and interactive labs. Change things and see what happens.'},
 {id:'games',name:'Games',blurb:'Review for fun.',desc:'The same facts as a game. Untimed and replayable.'},
 {id:'tests',name:'Tests',blurb:'Quiz yourself like the real thing.',desc:'Mixed questions across units, with a score at the end.'}];
const UNIT_INFO={1:'Science skills',2:'DNA and proteins',3:'Cell division and chromosomes',4:'Cells and homeostasis'};
function acts(){
 const A=(g,u,r,t,d,preset)=>({g,u,r,t,d,preset});
 return [
 {g:'learn',u:0,us:[1,2,3,4],r:'animate',t:'Animated Processes',d:'Watch mitosis, meiosis, DNA replication, protein synthesis, the cell cycle, diffusion, osmosis, blood flow and feedback loops (blood glucose, body temperature, and what happens when a loop breaks) move stage by stage. Play it, step through it, or drag the slider.'},
 {g:'learn',u:0,us:[1,2,3],r:'cards123',t:'Flashcards and Order the Steps: Units 1 to 3',d:'Flip vocabulary cards and put the steps of replication, protein synthesis, mitosis and more in order.'},
 {g:'learn',u:0,us:[1,2,3],r:'lessons123',t:'Lessons: Units 1 to 3',d:'Short lessons with pictures, key words, worked examples and a quick check for each topic.'},
 A('learn',4,'lessons','Lessons','Short lessons with goals and key ideas for each Unit 4 concept.'),
 A('learn',4,'flashcards','Flashcards','Review key vocabulary with topic filters and known-card tracking.'),
 A('learn',4,'systemsgallery','Systems Visual Explorer','Recognize system pictures and connect major structures to functions.'),
 A('learn',4,'graph','Graph Detective','Read axes, compare values, measure change and interpret trends.'),
 A('learn',4,'myths','Misconception Check','Correct common misunderstandings and select scientific reasons.'),
 A('practice',1,'units','Unit 1 question rounds','Rounds of 10, 20 or 30 questions: claims, variables, the microscope and graphs.','u1'),
 A('practice',2,'units','Unit 2 question rounds','Rounds on DNA, replication, RNA, protein synthesis and mutations.','u2'),
 A('practice',3,'units','Unit 3 question rounds','Rounds on karyotypes, genes, the cell cycle, mitosis and meiosis.','u3'),
 A('practice',3,'mitosis','Mitosis Sorter','Put the stages in order and name each picture or description.'),
 A('practice',4,'practice','Mixed practice','Mixed Unit 4 questions with an explanation after every answer.'),
 {g:'practice',u:3,r:'div4',t:'Cell Division in Pictures',d:'Name each stage from its picture, find the picture for a stage, put six pictures in order, count chromosomes, and check the key ideas.'},
 {g:'practice',u:4,r:'obs5',t:'Observation Lab',d:'Tell what you can see from what was measured, predictions and explanations, using pictures, graphs and tables.'},
 {g:'practice',u:0,us:[1,2],r:'micro6',t:'Microscope Challenge',d:'Study simulated microscope views of onion, cheek, Elodea and tissue cells, count nuclei, and try the extra dividing-cell views.'},
 {g:'practice',u:0,us:[1,2],r:'energy7',t:'Cell Energy Lab',d:'Read pictures and made-up data about plants, seeds and yeast, and sort photosynthesis from cellular respiration.'},
 {g:'practice',u:4,r:'clm14',t:'Concept Link Lab (optional)',d:'Optional extra: choose the linking words that connect ideas, build concept maps for gene to protein, cell division, meiosis, transport, enzymes, genetics, evolution and ecosystems, spot the false link, and study the finished maps.'},
 {g:'practice',u:4,r:'cas13',t:'Cause and Effect Cascade (optional)',d:'Optional extra: choose what happens next in a chain, predict what goes up or down, and find what a broken link does to the rest of the chain, across all four units.'},
 {g:'practice',u:3,r:'cls12',t:'Classification Lab (optional)',d:'Optional extra: a dichotomous key, taxonomy rank ordering, a code-drawn cladogram, domain sorting, DNA evidence and picture questions.'},
 {g:'practice',u:3,r:'evo11',t:'Evolution Lab (optional)',d:'Optional extra: a moth camouflage lab, natural selection and genetic drift sandboxes, evidence graphs and an evolution detective.'},
 {g:'practice',u:4,r:'eco10',t:'Meadow Ecology Lab (optional)',d:'Optional extra: a meadow food web builder, ecosystem roles, population graphs, a population sandbox and an energy pyramid.'},
 {g:'practice',u:4,r:'trans9',t:'Transport and Enzymes Lab',d:'Membranes, osmosis, enzymes and food tests: picture questions, graphs of made-up data, an osmosis model, an indicator detective and a simulated enzyme explorer. Some tabs go beyond the required path.'},
 {g:'practice',u:3,r:'gen8',t:'Genetics Pictures Lab (optional)',d:'Optional extra: DNA and trait pictures, a Punnett square lab, graphs of made-up offspring counts, and a gel detective.'},
 A('practice',4,'levels3','Levels in Pictures','Name the level of each picture, fill in the missing link in a chain, and look closely at what a picture shows.'),
 A('practice',4,'homeo2','Homeostasis Pictures and Models','Picture questions on glucose, insulin and body systems, plus a graph and table to compare two models.'),
 A('practice',4,'adaptive','Targeted review','Questions chosen from the topics you miss most.'),
 A('practice',4,'match','Vocabulary Match','Connect key terms and definitions in a click-to-match game.'),
 A('practice',4,'evidence','Evidence Sorter','Separate qualitative and quantitative observations from reasoning and prediction.'),
 A('practice',4,'cer','CER Builder','Analyze paired data and construct claim, evidence and reasoning.'),
 A('practice',4,'casefiles','Case Files','Apply evidence, calculation and reasoning to unfamiliar investigations.'),
 A('practice',4,'feedback','Feedback Builder','Assemble sensors, control centers, effectors and responses.'),
 A('practice',4,'sequence','Sequence Builder','Order organization levels and trace materials through systems.'),
 A('practice',4,'classify','Levels Classification','Distinguish organelles, cells, tissues, organs, systems and organisms.'),
 A('practice',4,'team','Systems Teamwork','Trace material and signals through cooperating body systems.'),
 A('practice',4,'cellchallenge','Cell Function Challenge','Use observations to predict consequences of disrupted cell structures.'),
 A('labs',1,'unit1lab','Microscope parts','Name the highlighted part of the microscope.','parts'),
 A('labs',1,'unit1lab','What does it do?','Match each microscope part to its job.','fn'),
 A('labs',1,'unit1lab','Size and magnification','Total magnification and real size, with the math shown.','math'),
 A('labs',1,'unit1lab','Using a microscope','Put the steps for using a microscope in the right order.','steps'),
 A('labs',1,'unit1lab','Claim, evidence, reasoning','Pick the claim, the evidence and the reasoning in a CER answer.','cer'),
 A('labs',1,'unit1lab','Variables','Sort independent, dependent and controlled variables.','vars'),
 A('labs',2,'decoder','Protein Decoder','Decode DNA into mRNA and protein, then spot mutations.'),
 A('labs',3,'karyotype','Karyotype Reader','Read a chromosome picture, count, and name the condition.'),
 A('labs',3,'meiosis','Meiosis Lab','Walk through meiosis step by step, then count chromosomes.'),
 A('labs',4,'cells','Cell Explorer','Identify six cell structures and practice their functions.'),
 A('labs',4,'glucose','Glucose Patrol','Compare two after-meal particle models and investigate insufficient insulin signaling.'),
 A('labs',4,'control','Homeostasis Lab','Predict what happens when regulation responds to a disturbance.'),
 A('labs',4,'repair','Feedback Troubleshooter','Identify and repair a faulty model step, then predict the outcome.'),
 A('labs',4,'visualevidence','Visual Evidence Lab','Count and describe marked model examples, then compare what the visual evidence can support.'),
 A('games',4,'games','Game Room: all games','See every game and filter by topic.'),
 {g:'games',u:0,us:[1,2,3],r:'games123',t:'Review Games: Units 1 to 3',d:'Bank or Bust (push your luck), Match-Up (memory pairs) and Cell Cycle Race (dice board).'},
 ...gameList.map(g=>A('games',4,g.id,g.title,g.desc)),
 A('tests',0,'units','Final mix: Units 1 to 4','A mixed practice final across all four units, with a score at the end.','final'),
 A('tests',0,'units','Units 1 to 3 mix','Mixed questions from Units 1 to 3 only.','all'),
 A('tests',4,'workshop','Practice Final Workshop','A practice final for Unit 4, one step at a time.')
 ];
}
const ufilter=()=>memory.unitFilter??'all';
function inFilter(a,f=ufilter()){return f==='all'||(a.us?a.us.includes(+f):(a.u===0||String(a.u)===String(f)))}
function groupOf(r){
 if(r.startsWith('hub-'))return r.slice(4);
 const c=acts().filter(a=>a.r===r);if(!c.length)return null;
 return (c.find(a=>a.g===memory.group)||c[0]).g;
}
function refreshNav(){
 const g=groupOf(route),f=ufilter(),link=(href,label,cur,cls='')=>'<a class="nav-link '+cls+'" href="#'+href+'" '+(cur?'aria-current="page"':'')+'>'+esc(label)+'</a>';
 let h=link('home','Home',route==='home');
 GROUPS.forEach(G=>{
  h+=link('hub-'+G.id,G.name,route==='hub-'+G.id,'nav-group');
  if(g===G.id){h+='<div class="nav-sub">'+acts().filter(a=>a.g===G.id&&inFilter(a,f)&&!(a.r==='games')).map(a=>'<a class="nav-link nav-leaf" href="#'+a.r+'"'+(a.preset?' data-preset="'+a.preset+'"':'')+(route===a.r&&(!a.preset||(memory.last&&memory.last.p===a.preset))?' aria-current="page"':'')+'>'+esc(a.t)+'</a>').join('')+'</div>';}
 });
 h+=link('progress','My progress',route==='progress');
 $('#nav').innerHTML=h;
 $('#progress-button').setAttribute('aria-pressed',String(route==='progress'));
 const cn=$('#crsname');if(cn)cn.textContent=course==='prep'?'Biology Prep':'Biology Accel';
 const cr=$('#crumbs');
 if(cr){
  const a=memory.last&&memory.last.r===route?memory.last:acts().find(x=>x.r===route&&x.g===g);
  if(route==='home'||route==='progress'||!g||route.startsWith('hub-'))cr.innerHTML='';
  else{const G=GROUPS.find(x=>x.id===g);cr.innerHTML='<a href="#hub-'+g+'">← '+esc(G.name)+'</a><span class="crumb-now">'+esc(a?a.t:routeLabel[route]??'')+(a&&a.u&&!/Unit/.test(a.t)?' · Unit '+a.u:'')+'</span>';}
 }
}
function navigate(){
 const r=location.hash.slice(1);
 route=routes.includes(r)?r:'home';if(route.startsWith('hub-'))memory.group=route.slice(4);const _g=groupOf(route);if(_g&&!route.startsWith('hub-')){const pp=memory.pendingPreset||null,_m=acts().filter(x=>x.r===route&&x.g===_g),_a=_m.find(x=>(x.preset||null)===pp)||(_m.length>1?{t:routeLabel[route],u:0,preset:null}:_m[0])||{};memory.last={r:route,g:_g,t:_a.t||routeLabel[route]||route,u:_a.u,p:_a.preset||null};memory.pendingPreset=null;save();}refreshNav();render();main.focus({preventScroll:true});window.scrollTo(0,0);
}
function tile(id,symbol,title,desc,color=''){
 return '<a class="card tile" href="#'+id+'"><span class="tile-symbol '+color+'" aria-hidden="true">'+symbol+'</span><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p><span class="go">Open activity</span></a>';
}
function unitChips(){
 const f=ufilter();
 return '<div class="chips" role="group" aria-label="Show activities for"><span class="chips-label">Show me</span>'+[['all','All units'],[1,'Unit 1'],[2,'Unit 2'],[3,'Unit 3'],[4,'Unit 4']].map(([v,l])=>'<button type="button" class="chip" data-uf="'+v+'" aria-pressed="'+(String(f)===String(v))+'">'+l+'</button>').join('')+'</div>';
}
function bindChips(){bind('[data-uf]',e=>{memory.unitFilter=e.dataset.uf==='all'?'all':+e.dataset.uf;save();refreshNav();render();$('[data-uf="'+e.dataset.uf+'"]',main)?.focus();});}
function renderHome(){
 const f=ufilter(),last=memory.last,L=last&&acts().find(a=>a.r===last.r&&a.g===last.g);
 const cont=L?'<section class="card next" aria-labelledby="cont-h"><div class="ntxt"><p class="label">Continue learning</p><h2 id="cont-h">'+esc(last.t)+'</h2><p class="mute">'+esc(GROUPS.find(g=>g.id===last.g).name)+(last.u?' · Unit '+last.u+' · '+esc(UNIT_INFO[last.u]):'')+'</p></div><a class="btn primary" href="#'+last.r+'"'+(last.p?' data-preset="'+last.p+'"':'')+'>Continue</a></section>':'';
 const tiles=GROUPS.map(G=>{const n=acts().filter(a=>a.g===G.id&&a.r!=='games'&&inFilter(a,f)).length;return '<a class="card gtile g-'+G.id+'" href="#hub-'+G.id+'"><h2>'+esc(G.name)+'</h2><p class="gblurb">'+esc(G.blurb)+'</p><p class="small muted">'+esc(G.desc)+'</p><span class="gcount">'+n+' activit'+(n===1?'y':'ies')+(f==='all'?'':' for Unit '+f)+'</span></a>'}).join('');
 setMain('<h1 class="home-h">What do you want to do?</h1>'+cont+'<div class="gtiles">'+tiles+'</div>'+unitChips()+
  '<section class="section"><h2 class="small-h">The four units</h2><p class="mute small">Tap a unit to show only its activities in every group.</p><div class="utiles">'+[1,2,3,4].map(u=>'<button type="button" class="utile u'+u+'" data-uf="'+u+'"><span class="un">Unit '+u+'</span><strong>'+esc(UNIT_INFO[u])+'</strong></button>').join('')+'</div></section>'+
  '<p class="footer-note">Original practice made for your class. Use your teacher’s study guide for what is on the exam. Progress stays on this device.</p>');
 bindChips();
}
function renderHub(gid){
 const G=GROUPS.find(x=>x.id===gid),f=ufilter(),all=acts().filter(a=>a.g===gid),shown=all.filter(a=>inFilter(a,f));
 const tile=a=>'<a class="card htile" href="#'+a.r+'"'+(a.preset?' data-preset="'+a.preset+'"':'')+'><span class="ubadge '+(a.u?'u'+a.u:'uall')+'">'+(a.us?'Units 1 to 3':a.u?'Unit '+a.u:'All units')+'</span><h3>'+esc(a.t)+'</h3><p>'+esc(a.d)+'</p></a>';
 let body='';
 if(!shown.length)body='<div class="card"><h2>Nothing here for '+(f==='all'?'this group':'Unit '+f)+' yet</h2><p class="mute">Try another group for this unit, or show all units.</p><div class="row"><a class="btn primary" href="#hub-practice">Go to Practice</a></div></div>';
 else if(f==='all'){body=[0,1,2,3,4].map(u=>{const it=shown.filter(a=>a.u===u);return it.length?'<section class="section"><h2 class="small-h">'+(u?'Unit '+u+' · '+esc(UNIT_INFO[u]):'Across all units')+'</h2><div class="htiles">'+it.map(tile).join('')+'</div></section>':''}).join('');}
 else body='<div class="htiles section">'+shown.map(tile).join('')+'</div>';
 setMain('<h1 class="home-h">'+esc(G.name)+'</h1><p class="lead">'+esc(G.desc)+'</p>'+unitChips()+body);
 bindChips();
}
function renderProgress(){
 const p=progress(),accuracy=p.attempts?Math.round(100*p.correct/p.attempts)+'%':'—';
 const objectives=available(D.lessons).map(l=>l.id);
 setMain(pageHead('Progress','Your review progress','Track your own practice. This is not a course grade.')+
 '<div class="statline"><div class="stat"><strong>'+p.attempts+'</strong><span>Graded attempts</span></div><div class="stat"><strong>'+accuracy+'</strong><span>Practice accuracy</span></div><div class="stat"><strong>'+p.missed.length+'</strong><span>Items to revisit</span></div></div>'+
 '<div class="workspace section"><div class="card"><h2>Concept mastery</h2><div class="objective-list">'+objectives.map(id=>{const s=p.objectives[id],l=s?.level??0;return '<div class="objective"><div class="row between"><strong>'+esc(objectiveNames[id]??id)+'</strong><span class="small muted">'+['New','Learning','Familiar','Mastered'][l]+'</span></div><div class="scorebar"><i style="width:'+l/3*100+'%"></i></div><small class="muted">'+(s?.attempts??0)+' attempts</small></div>'}).join('')+'</div></div><div class="card"><h2>Activity history</h2>'+(Object.keys(p.completed).length?'<ul class="result-list">'+Object.entries(p.completed).map(([i,v])=>'<li>'+esc(routeLabel[i]??i)+'<span class="score">'+v+' completed</span></li>').join('')+'</ul>':'<p class="muted">Complete activities to build your history.</p>')+'<hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><button id="clear-progress" class="ghost danger">Reset '+(course==='prep'?'Prep':'Accel')+' progress</button><div id="reset-confirm"></div></div></div>');
 handler('clear-progress','click',()=>{$('#reset-confirm').innerHTML='<p class="small">This clears progress for this course on this device only.</p><button id="confirm-reset" class="danger">Confirm reset</button> <button id="cancel-reset" class="ghost">Cancel</button>';handler('confirm-reset','click',()=>{delete memory[course];transient={};save();renderProgress();status('Progress reset.');});handler('cancel-reset','click',()=>$('#reset-confirm').replaceChildren());});
}

const palette=['#8fceff','#f6c982','#c6b8ff','#7be8bd'];
function niceAxis(values,reference,bar=false){
 const all=[...values,...(reference??[])];
 let min=bar?Math.min(0,...all):Math.min(...all),max=Math.max(...all);
 if(min===max){min-=1;max+=1}
 const span=max-min, rough=span/5, power=10**Math.floor(Math.log10(rough));
 const ratio=rough/power, step=(ratio<=1?1:ratio<=2?2:ratio<=2.5?2.5:ratio<=5?5:10)*power;
 const low=bar?Math.floor(min/step)*step:Math.floor((min-span*.035)/step)*step;
 const hi=Math.ceil((max+span*.035)/step)*step;
 const ticks=[];for(let v=low,n=0;v<=hi+step*.01&&n<12;v+=step,n++)ticks.push(+v.toFixed(8));
 return {low,hi,ticks};
}
function drawChart(d,{focus=null,values=false,limit=null,target=false,chosen=null,domain=[]}={}){
 const bar=d.chartType==='bar',W=700,H=360,L=82,R=27,T=24,B=69,PW=W-L-R,PH=H-T-B;
 const points=d.x,series=d.series, numeric=points.every(v=>typeof v==='number');
 const axis=niceAxis([...series.flatMap(s=>s.values),...domain],d.reference,bar);
 const y=v=>T+PH*(axis.hi-v)/(axis.hi-axis.low);
 const x=i=>bar?L+PW*(i+.5)/points.length:numeric&&points.length>1?L+PW*(points[i]-points[0])/(points.at(-1)-points[0]):L+PW*i/Math.max(points.length-1,1);
 let parts=['<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(d.title+'; '+d.yName+' in '+d.yUnit+' by '+d.xName+'. Use the data table for exact values.')+'"><title>'+esc(d.title)+'</title><rect x="'+L+'" y="'+T+'" width="'+PW+'" height="'+PH+'" rx="6" fill="#101d2b"/>'];
 if(d.reference){
  const top=y(d.reference[1]),height=y(d.reference[0])-top;
  parts.push('<rect x="'+L+'" y="'+top+'" width="'+PW+'" height="'+height+'" fill="#7be8bd" opacity=".12"/><text x="'+(W-R-8)+'" y="'+(top+14)+'" font-size="11" fill="#a8ebd0" text-anchor="end">Model reference band</text>');
 }
 axis.ticks.forEach(v=>parts.push('<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#31465a"/><text x="'+(L-10)+'" y="'+(y(v)+5)+'" text-anchor="end" class="plot-ticks">'+fmt(v)+'</text>'));
 points.forEach((v,i)=>{
  if((points.length>9&&i%2===1&&i!==points.length-1))return;
  let label=String(v);if(bar&&label.length>14){const split=label.lastIndexOf(' ',14);if(split>0){parts.push('<text x="'+x(i)+'" y="'+(H-B+20)+'" class="plot-ticks" text-anchor="middle"><tspan x="'+x(i)+'">'+esc(label.slice(0,split))+'</tspan><tspan x="'+x(i)+'" dy="15">'+esc(label.slice(split+1))+'</tspan></text>');return}}
  parts.push('<text x="'+x(i)+'" y="'+(H-B+20)+'" text-anchor="middle" class="plot-ticks">'+esc(v)+'</text>');
 });
 parts.push('<line x1="'+L+'" x2="'+L+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#98b0c1"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+(H-B)+'" y2="'+(H-B)+'" stroke="#98b0c1"/><text x="'+(L+PW/2)+'" y="'+(H-12)+'" text-anchor="middle" class="plot-label">'+esc(d.xName+(d.xUnit&&d.xUnit!=='category'?' ('+d.xUnit+')':''))+'</text><text x="18" y="'+(T+PH/2)+'" text-anchor="middle" transform="rotate(-90 18 '+(T+PH/2)+')" class="plot-label">'+esc(d.yName+' ('+d.yUnit+')')+'</text>');
 if(focus!==null&&!bar)parts.push('<line x1="'+x(focus)+'" x2="'+x(focus)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#c6b8ff" stroke-dasharray="4 5" stroke-width="2"/>');
 series.forEach((s,j)=>{
  const color=palette[j%palette.length], indexes=s.values.map((_,i)=>i).filter(i=>limit===null||i<=limit);
  if(bar){
   const bw=Math.min(88,PW/points.length*.62/series.length);
   indexes.forEach(i=>{const v=s.values[i],left=x(i)+(j-(series.length-1)/2)*bw-bw*.45;parts.push('<rect x="'+left+'" y="'+Math.min(y(0),y(v))+'" width="'+(bw*.9)+'" height="'+Math.max(1,Math.abs(y(v)-y(0)))+'" rx="4" fill="'+color+'" opacity="'+(focus===null||focus===i?1:.65)+'"/>');if(values&&focus===i)parts.push('<text x="'+x(i)+'" y="'+(y(v)-8)+'" text-anchor="middle" fill="'+color+'" font-size="14" font-weight="700">'+fmt(v)+'</text>')});
  }else{
   parts.push('<polyline fill="none" stroke="'+color+'" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" '+(j%2?'stroke-dasharray="9 5"':'')+' points="'+indexes.map(i=>x(i)+','+y(s.values[i])).join(' ')+'"/>');
   indexes.forEach(i=>{const xx=x(i),yy=y(s.values[i]),r=focus===i?7:4.2;parts.push(j%2?'<rect x="'+(xx-r)+'" y="'+(yy-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" rx="1" fill="'+color+'" stroke="#10202b" stroke-width="1.5"/>':'<circle cx="'+xx+'" cy="'+yy+'" r="'+r+'" fill="'+color+'" stroke="#10202b" stroke-width="1.5"/>');if(values&&focus===i){const dy=j%2?22:-13;parts.push('<text x="'+Math.max(L+14,Math.min(W-R-14,xx))+'" y="'+(yy+dy)+'" font-size="14" font-weight="800" text-anchor="middle" fill="'+color+'" stroke="#101d2b" stroke-width="5" paint-order="stroke">'+fmt(s.values[i])+'</text>')}})
  }
 });
 if(target&&bar){
  const bw=Math.min(88,PW/points.length*.62/series.length);
  series.forEach((s,j)=>s.values.forEach((v,i)=>{
   const left=x(i)+(j-(series.length-1)/2)*bw-bw*.45,top=Math.min(y(0),y(v)),h=Math.max(6,Math.abs(y(v)-y(0))),active=chosen?.series===j&&chosen?.index===i;
   if(active)parts.push('<rect x="'+(left-3)+'" y="'+(top-3)+'" width="'+(bw*.9+6)+'" height="'+(h+6)+'" rx="4" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 2" fill="none" pointer-events="none"/>');
   parts.push('<rect class="point-hit" x="'+left+'" y="'+top+'" width="'+(bw*.9)+'" height="'+h+'" rx="4" fill="transparent" data-target-point="'+j+':'+i+'" aria-hidden="true"><title>'+esc(s.label+' at '+points[i])+'</title></rect>');
  }));
 }
 if(target&&!bar){
  series.forEach((s,j)=>s.values.forEach((v,i)=>{
   const xx=x(i),yy=y(v),active=chosen?.series===j&&chosen?.index===i;
   if(active)parts.push('<circle cx="'+xx+'" cy="'+yy+'" r="11" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 2" pointer-events="none"/>');
   parts.push('<circle class="point-hit" cx="'+xx+'" cy="'+yy+'" r="13" fill="transparent" data-target-point="'+j+':'+i+'" aria-hidden="true"><title>'+esc(s.label+' at '+points[i]+' '+d.xUnit)+'</title></circle>');
  }));
 }
 parts.push('</svg>');
 return '<div class="chart-wrap">'+parts.join('')+'<div class="legend">'+series.map((s,j)=>'<span><i class="'+(j%2?'dashed':'')+'" style="'+(j%2===0?'background:'+palette[j%palette.length]:'')+'"></i>'+esc(s.label)+'</span>').join('')+'</div></div>';
}
function table(d,focus=null){
 return '<div class="chart-table"><table><thead><tr><th scope="col">'+esc(d.xName+(d.xUnit&&d.xUnit!=='category'?' ('+d.xUnit+')':''))+'</th>'+d.series.map(s=>'<th scope="col">'+esc(s.label)+' ('+esc(d.yUnit)+')</th>').join('')+'</tr></thead><tbody>'+d.x.map((x,i)=>'<tr class="'+(i===focus?'highlight':'')+'"><th scope="row">'+esc(x)+'</th>'+d.series.map(s=>'<td>'+fmt(s.values[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function graphState(){
 if(!transient.graph){const d=available(D.datasets)[0];transient.graph={dataset:d.id,mode:'guide',point:0,q:null,answered:false,seen:[],feedback:null,barTable:false,answer:'',unit:''};}return transient.graph;
}
function chooseGraphQuestion(s){
 const eligible=available(D['graph-questions']).filter(q=>q.datasetId===s.dataset);
 let pool=eligible.filter(q=>!s.seen.includes(q.id));if(!pool.length){s.seen=[];pool=eligible}
 const q=shuffled(pool)[0]??null;s.q=q;s.answered=false;s.feedback=null;s.answer='';s.unit='';if(q)s.seen.push(q.id);
}
function graphChoices(q,d){
 if(q.answer==='within'||q.answer==='above'||q.answer==='below')return ['below','within','above'];
 return d.x.map(String);
}
function renderGraph(){
 const s=graphState(),d=dataset(s.dataset);if(!d||!supportsCourse(d,course)){delete transient.graph;return renderGraph()}
 if(s.mode==='practice'&&!s.q)chooseGraphQuestion(s);
 const q=s.q,f=s.feedback,point=Math.min(s.point,d.x.length-1);
 let controls='<div class="toolbar"><label for="graph-dataset">Scenario</label><select id="graph-dataset">'+options(available(D.datasets),d.id)+'</select><div class="tabs"><button id="graph-guide" class="'+(s.mode==='guide'?'active':'')+'">Explore</button><button id="graph-practice" class="'+(s.mode==='practice'?'active':'')+'">Practice</button></div></div>';
 let panel;
 if(s.mode==='guide'){
  const diff=d.series.length===2?Math.abs(d.series[0].values[point]-d.series[1].values[point]):null;
  panel='<div class="card"><h2>Inspect a point</h2><p class="muted">Select a '+(d.chartType==='bar'?'category':'time point')+' to see values side by side.</p><div class="field"><label for="graph-point">'+esc(d.xName)+'</label><input id="graph-point" type="range" min="0" max="'+(d.x.length-1)+'" value="'+point+'" step="1"><strong>'+esc(d.x[point])+' '+esc(d.xUnit==='category'?'':d.xUnit)+'</strong></div><div class="readout">'+d.series.map(a=>'<div><small>'+esc(a.label)+'</small><strong>'+fmt(a.values[point])+' '+esc(d.yUnit)+'</strong></div>').join('')+(diff!==null?'<div><small>Absolute difference</small><strong>'+fmt(diff)+' '+esc(d.yUnit.startsWith('%')?'percentage points':d.yUnit)+'</strong></div>':'')+'</div><div class="callout info"><strong>Read the graph first</strong>What is measured? Which units are used? Compare both series at the same x-value.</div><button id="graph-start" class="primary">Practice this dataset</button></div>';
 }else if(!q){panel='<div class="card"><p>No practice questions for this dataset.</p></div>';}
 else{
  let input;
  if(q.format==='numeric'){let units=shuffled([...new Set([q.unit,d.yUnit,d.xUnit,'percentage points','mg/dL','%'].filter(x=>x&&x!=='category'))]);if(!s.unitOptions||s.unitOptionsId!==q.id){s.unitOptions=units;s.unitOptionsId=q.id}
   input='<div class="field"><label for="graph-answer">Your value</label><input id="graph-answer" type="number" step="any" value="'+esc(s.answer)+'" '+(s.answered?'disabled':'')+' placeholder="Enter a number"></div><div class="field"><label for="graph-unit">Units</label><select id="graph-unit" '+(s.answered?'disabled':'')+'><option value="">Choose unit</option>'+s.unitOptions.map(u=>'<option value="'+esc(u)+'" '+selected(u,s.unit)+'>'+esc(u)+'</option>').join('')+'</select></div>';
  }else if(q.format==='categorical'){
   input='<div class="quiz-options">'+graphChoices(q,d).map(v=>'<button class="option '+(s.answered?(v===q.answer?'correct':v===s.answer?'wrong':''):'')+'" data-graph-choice="'+esc(v)+'" '+(s.answered?'disabled':'')+'>'+esc(v)+'</button>').join('')+'</div>';
  }else input='<div class="field"><label for="graph-written">Your explanation</label><textarea id="graph-written" '+(s.answered?'disabled':'')+' placeholder="Use values, units and a biological explanation.">'+esc(s.answer)+'</textarea></div>';
  panel='<section class="card"><div class="row between"><h2>Graph challenge</h2><span class="counter">Item '+s.seen.length+'</span></div><p class="question-text"><strong>'+esc(q.prompt)+'</strong></p>'+input+
  (!s.answered&&q.format!=='categorical'?'<button id="graph-check" class="primary">'+(q.format==='written-self-check'?'Compare with model':'Check answer')+'</button>':'')+
  '<div id="graph-error"></div>'+(s.answered?boxFeedback(q.format==='written-self-check'?'info':f?.correct?'good':'bad',q.format==='written-self-check'?'Model response':f?.correct?'Correct!':'Review your reading',q.explanation)+(q.format==='written-self-check'?'<div class="label">Self-check your response</div>'+((q.rubric??q.answer?.rubric??[]).map((x,i)=>'<label class="check-row"><input type="checkbox" data-graph-rubric="'+i+'">'+esc(x)+'</label>').join('')):'')+'<button id="graph-next" class="primary">Next question</button>':'')+'</section>';
 }
 const focus=s.mode==='guide'?point:null;
 setMain(pageHead('Think like a scientist','Graph Detective','Learn from unfamiliar charts and tables. Support your observations with measured values.')+controls+
 '<div class="workspace"><section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d,{focus,values:s.mode==='guide'})+
 '<details '+(s.mode==='guide'?'open':'')+'><summary>Accessible data table</summary>'+table(d,focus)+'</details><p class="footer-note">Synthetic classroom data; not a real patient measurement.</p></section>'+panel+'</div>');
 handler('graph-dataset','change',e=>{s.dataset=e.target.value;s.point=0;s.seen=[];s.q=null;s.answered=false;renderGraph()});
 for(const id of ['graph-guide','graph-practice','graph-start'])handler(id,'click',()=>{s.mode=id==='graph-guide'?'guide':'practice';if(s.mode==='practice'&&!s.q)chooseGraphQuestion(s);renderGraph()});
 handler('graph-point','change',e=>{s.point=+e.target.value;renderGraph();$('#graph-point')?.focus()});
 function submit(value){
  if(s.answered)return;
  if(q.format==='numeric'&&(s.answer.trim()===''||!s.unit)){ $('#graph-error').innerHTML=boxFeedback('info','Complete both fields','Enter a number and select its units.');return;}
  if(q.format==='written-self-check'&&!String(value).trim()){$('#graph-error').innerHTML=boxFeedback('info','Try an explanation first','Use a specific observation and connect it to the question.');return;}
  s.answer=q.format==='numeric'?s.answer:value;
  s.feedback=grade(q,q.format==='numeric'?{value:s.answer,unit:s.unit}:value);s.answered=true;
  record(q,s.feedback.correct);complete('graph');status(s.feedback.correct===null?'Model response displayed':s.feedback.correct?'Correct':'Review the explanation');renderGraph();
 }
 handler('graph-answer','input',e=>s.answer=e.target.value);handler('graph-unit','change',e=>s.unit=e.target.value);
 handler('graph-written','input',e=>s.answer=e.target.value);handler('graph-check','click',()=>submit(s.answer));
 bind('[data-graph-choice]',e=>submit(e.dataset.graphChoice));handler('graph-next','click',()=>{chooseGraphQuestion(s);renderGraph()});
}

function evidenceState(){
 if(!transient.evidence)transient.evidence={mode:'all',items:shuffled(available(D['evidence-sorter'])),index:0,answer:null,score:0,done:false};return transient.evidence;
}
const cats=D['evidence-sorter'].length? [{id:'qual',title:'Qualitative observation',desc:'Observed pattern or characteristic without a measurement.'},{id:'quant',title:'Quantitative evidence',desc:'Measured or counted information.'},{id:'reason',title:'Biological reasoning',desc:'Mechanism connecting observations to a claim.'},{id:'predict',title:'Prediction',desc:'Expected future result, not yet observed.'}]:[];
function renderEvidence(){
 const s=evidenceState(),q=s.items[s.index],visible=s.mode==='observations'?cats.slice(0,2):cats;
 let header=pageHead('Think like a scientist','Evidence Sorter','Identify what a statement actually does in a scientific investigation.')+
 '<div class="tabs"><button id="ev-all" class="'+(s.mode==='all'?'active':'')+'">All four categories</button><button id="ev-observations" class="'+(s.mode==='observations'?'active':'')+'">Qualitative vs quantitative</button></div>';
 if(s.done||!q)setMain(header+'<section class="card"><div class="statbig">'+s.score+' / '+s.items.length+'</div><h2>Session complete</h2><p>Classify an observed pattern, a measurement, a proposed mechanism, and a future expectation differently.</p><button id="ev-restart" class="primary">Practice again</button></section>');
 else setMain(header+'<div class="workspace"><section class="card"><div class="row between"><span class="counter">Question '+(s.index+1)+' / '+s.items.length+'</span><strong>'+s.score+' correct</strong></div><div class="progressbar"><i style="width:'+100*s.index/s.items.length+'%"></i></div><div class="statement">'+esc(q.statement)+'</div><div class="definition-list">'+visible.map(c=>'<button data-category="'+c.id+'" class="option '+(s.answer?(q.category===c.id?'correct':s.answer===c.id?'wrong':''):'')+'" '+(s.answer?'disabled':'')+'><strong>'+c.title+'</strong><small>'+c.desc+'</small></button>').join('')+'</div>'+
 (s.answer?boxFeedback(s.answer===q.category?'good':'bad',s.answer===q.category?'Correct!':'The correct category is '+cats.find(c=>c.id===q.category).title,q.explanation)+'<button id="ev-next" class="primary">'+(s.index===s.items.length-1?'See results':'Next statement')+'</button>':'')+'</section><aside class="card"><h2>How to tell</h2><p><strong>Evidence</strong> reports what was observed or measured.</p><p><strong>Reasoning</strong> connects observations to a mechanism.</p><p><strong>Prediction</strong> looks ahead to an outcome not yet observed.</p><p class="muted">A numerical prediction is still a prediction; a nonnumeric explanation is not automatically qualitative evidence.</p></aside></div>');
 function reset(mode){transient.evidence={mode,items:shuffled(available(D['evidence-sorter']).filter(i=>mode==='all'||['qual','quant'].includes(i.category))),index:0,answer:null,score:0,done:false};renderEvidence()}
 handler('ev-all','click',()=>reset('all'));handler('ev-observations','click',()=>reset('observations'));handler('ev-restart','click',()=>reset(s.mode));
 bind('[data-category]',el=>{if(s.answer)return;s.answer=el.dataset.category;const correct=s.answer===q.category;s.score+=Number(correct);record({...q,objective:'data',difficulty:'apply'},correct);status(correct?'Correct category':'Read the correct category and explanation');renderEvidence()});
 handler('ev-next','click',()=>{s.answer=null;s.index++;if(s.index>=s.items.length){s.done=true;complete('evidence')}renderEvidence()});
}
const roles=['stimulus','sensor','controlCenter','effector','response'];
const roleNames={stimulus:'Stimulus',sensor:'Sensor',controlCenter:'Control center',effector:'Effector',response:'Response'};
function newFeedback(id){
 const obj=byId(available(D['feedback-loops']),id)??available(D['feedback-loops'])[0];
 transient.feedback={id:obj.id,cards:feedbackCards(obj,Math.floor(Math.random()*2**31)),placed:[],checked:false,result:null,type:null,disruption:null,completed:false};
}
function renderFeedback(){
 if(!transient.feedback)newFeedback();const s=transient.feedback,o=byId(D['feedback-loops'],s.id);
 let choices=s.cards.filter(c=>!s.placed.includes(c.id));
 const result=s.result;
 const typeCorrect=s.type===o.type;
 setMain(pageHead('Maintain the balance','Feedback Loop Builder','Build the regulatory pathway in its correct order and explain how the response affects the original change.')+
 '<div class="toolbar"><label for="feedback-scenario">Scenario</label><select id="feedback-scenario">'+options(available(D['feedback-loops']),o.id)+'</select><button id="feedback-reset" class="ghost">Start over</button></div><div class="workspace equal"><section class="card"><h2>Choose the next step</h2><p class="small muted">Starting condition: '+esc(o.homeostasis)+'</p><div class="choice-list">'+(choices.length?choices.map(c=>'<button data-feedback-card="'+esc(c.id)+'">'+esc(c.text)+'</button>').join(''):'<p class="muted">All cards placed.</p>')+'</div><div class="row section"><button id="feedback-check" class="primary" '+(s.placed.length!==5||s.checked?'disabled':'')+'>Check sequence</button><button id="feedback-undo" class="ghost" '+(!s.placed.length?'disabled':'')+'>Undo last</button></div>'+
 (s.checked?boxFeedback(result.correct?'good':'bad',result.correct?'Correct sequence!':'Some steps need a different position',result.correct?'Now decide whether the response reverses or amplifies the original change.':'Look at the highlighted slots. The sensor detects the stimulus, then the control center coordinates the effector.'):'')+
 '</section><section class="card"><h2>Build the loop</h2><div class="slot-list">'+roles.map((r,i)=>{
 const c=s.cards.find(x=>x.id===s.placed[i]),correct=s.checked&&c?.role===r;return '<div class="slot '+(c?'filled ':'')+(s.checked&&c?(correct?'right':'incorrect'):'')+'"><span class="slot-name">'+roleNames[r]+'</span><span>'+esc(c?.text??'Place a card here')+'</span>'+(c?'<button class="ghost smallbtn" data-feedback-remove="'+i+'" aria-label="Remove '+roleNames[r]+'">×</button>':'')+'</div>'+(i<roles.length-1?'<div class="direction-marker" aria-hidden="true">↓</div>':'')}).join('')+'</div></section></div>'+
 (result?.correct?'<section class="card section"><h2>Does the response oppose or amplify the change?</h2><div class="row"><button data-feedback-type="negative" class="'+(s.type==='negative'?'selected':'')+'">Negative: opposes</button><button data-feedback-type="positive" class="'+(s.type==='positive'?'selected':'')+'">Positive: amplifies</button></div>'+
 (s.type?boxFeedback(typeCorrect?'good':'bad',typeCorrect?'Correct feedback type':'Think about the direction',typeCorrect?o.response+'. Endpoint: '+o.endpoint:'Does the response oppose the original disturbance or make it larger?'):'')+
 (s.type&&typeCorrect?'<div class="callout info"><strong>Signal</strong>'+esc(o.signal??'Information is transmitted between components.')+'</div>'+(o.disruption?'<h3>Find the disruption</h3><p>'+esc(o.disruption.label)+'</p><div class="quiz-options">'+['stimulus-to-sensor','sensor-to-controlCenter','controlCenter-to-effector','effector-to-response'].map((link,i)=>'<button class="option '+(s.disruption===link?'selected':'')+'" data-disruption="'+link+'">'+esc(['Stimulus → sensor','Sensor → control center','Control center → effector','Effector → response'][i])+'</button>').join('')+'</div>'+(s.disruption?boxFeedback(s.disruption===o.disruption.link?'good':'info',s.disruption===o.disruption.link?'Matches the model':'Compare to this model',o.disruption.feedback+' '+o.disruption.consequence):''):'<p class="muted">Consider which signal or action could prevent the loop from completing.</p>')+
 '<button id="feedback-complete" class="primary" '+(s.completed?'disabled':'')+'>'+(s.completed?'Activity completed':'Mark complete')+'</button>':'')+'</section>':''));
 handler('feedback-scenario','change',e=>{newFeedback(e.target.value);renderFeedback()});handler('feedback-reset','click',()=>{newFeedback(o.id);renderFeedback()});
 const clear=()=>{s.checked=false;s.result=null;s.type=null;s.disruption=null;s.completed=false};
 bind('[data-feedback-card]',e=>{s.placed.push(e.dataset.feedbackCard);clear();renderFeedback()});
 bind('[data-feedback-remove]',e=>{s.placed.splice(+e.dataset.feedbackRemove,1);clear();renderFeedback()});
 handler('feedback-undo','click',()=>{s.placed.pop();clear();renderFeedback()});
 handler('feedback-check','click',()=>{if(s.placed.length!==5||s.checked)return;s.result=checkFeedback(o,s.placed);s.checked=true;record({id:o.id+'-sequence',objective:'feedback',difficulty:'apply'},s.result.correct);renderFeedback()});
 bind('[data-feedback-type]',e=>{if(s.type===e.dataset.feedbackType)return;s.type=e.dataset.feedbackType;record({id:o.id+'-type',objective:'feedback',difficulty:'analyze'},s.type===o.type);renderFeedback()});
 bind('[data-disruption]',e=>{if(s.disruption===e.dataset.disruption)return;s.disruption=e.dataset.disruption;record({id:o.id+'-disruption',objective:'feedback',difficulty:'analyze'},s.disruption===o.disruption.link);renderFeedback()});
 handler('feedback-complete','click',()=>{if(!s.completed){s.completed=true;complete('feedback');renderFeedback()}});
}
function newGlucose(){
 transient.glucose={meal:24,mode:'insufficient',step:0,prediction:null,questionAnswered:false,questionCorrect:false,question:'',playing:false};return transient.glucose;
}
const poolPics={gut:['intestinal-absorption.jpg','Illustration of intestinal lining with blood vessels'],blood:['capillary-transport.jpg','Illustration of a blood vessel with red blood cells'],cell:['skeletal-muscle-tissue.jpg','Illustration of skeletal muscle fibers']};
function particlePool(label,n,cls){
 const pp=poolPics[cls];
 return '<div class="pool '+cls+'"><div class="pool-label"><span class="pool-name">'+(pp?'<img class="pool-pic" src="assets/homeo-02/'+pp[0]+'" alt="'+pp[1]+'" loading="lazy">':'')+esc(label)+'</span><span class="pool-count">'+n+'</span></div><div class="particles" role="img" aria-label="'+n+' illustrated glucose particles">'+Array.from({length:n},()=>'<span class="particle" aria-hidden="true"></span>').join('')+'</div></div>';
}
let glucoseTimer=null;
function pauseGlucose(){if(glucoseTimer){clearInterval(glucoseTimer);glucoseTimer=null;}if(transient.glucose)transient.glucose.playing=false;}
function renderGlucose(){
 const s=transient.glucose??newGlucose(),steps=12,A=glucoseParticles({meal:s.meal,steps,signalMode:'effective'}),B=glucoseParticles({meal:s.meal,steps,signalMode:s.mode}),a=A.records[s.step],b=B.records[s.step];
 function modelCard(r,name,description){
  return '<article class="sim-card"><h3>'+esc(name)+'</h3><p class="small muted">'+esc(description)+'</p>'+particlePool('Digestive pool',r.gutRemaining,'gut')+particlePool('Bloodstream',r.blood,'blood')+particlePool('Cell/storage pool',r.cellPool,'cell')+
  '<p class="small muted"><img class="sig-token" src="assets/homeo-02/insulin-token.png" alt="">Modeled signaling strength (teal signal symbol): '+r.signal+' / 10</p><div class="signal"><i style="width:'+10*r.signal+'%"></i></div><div class="readout"><div><small>Absorbed this step</small><strong>'+r.absorbed+'</strong></div><div><small>Uptake this step</small><strong>'+r.uptake+'</strong></div></div><p class="small">Particle count: '+(r.gutRemaining+r.blood+r.cellPool)+' of '+(s.meal+8)+' (conserved)</p></article>';
 }
 const d={title:'Bloodstream particle counts over simulation steps',xName:'Step',xUnit:'',yName:'Glucose particles',yUnit:'count',x:A.records.map(r=>r.step),series:[{label:'Model A',values:A.records.map(r=>r.blood)},{label:'Model B',values:B.records.map(r=>r.blood)}]};
 const finished=s.step===steps, endpointA=A.records.at(-1).blood,endpointB=B.records.at(-1).blood;
 setMain(pageHead('Maintain the balance','Glucose Patrol','Compare how two fictional models move glucose from digestion into blood and responsive body cells.')+
 '<div class="callout info"><strong>What will happen after both models receive the same meal?</strong>These are countable model particles, not actual blood concentrations, insulin doses or a medical simulation.</div>'+
 '<div class="toolbar"><label for="glucose-meal">Meal particle count</label><select id="glucose-meal"><option value="12" '+selected(s.meal,12)+'>12</option><option value="24" '+selected(s.meal,24)+'>24</option><option value="36" '+selected(s.meal,36)+'>36</option></select><label for="glucose-mode">Model B</label><select id="glucose-mode"><option value="insufficient" '+selected(s.mode,'insufficient')+'>Insufficient signal</option>'+(course==='accel'?'<option value="impaired-response" '+selected(s.mode,'impaired-response')+'>Impaired response</option>':'')+'</select></div>'+
 '<div class="card"><h2>Predict before you run the model</h2><p>At the final step, which model is likely to retain more glucose in blood?</p><div class="row">'+['Model A','Model B','Both the same'].map(p=>'<button data-glucose-predict="'+p+'" class="'+(s.prediction===p?'selected':'')+'" '+(s.step>0?'disabled':'')+'>'+p+'</button>').join('')+'</div></div>'+
 '<div class="sim-controls"><button id="glucose-prev" '+(s.step===0||s.playing?'disabled':'')+'>Previous step</button><button id="glucose-step" class="primary" '+(!s.prediction||finished||s.playing?'disabled':'')+'>Next step</button><button id="glucose-play" '+(!s.prediction||finished?'disabled':'')+'>'+(s.playing?'Pause':'Play')+'</button><button id="glucose-reset" class="ghost">Reset</button><div class="rangebox"><label class="label" for="glucose-slider">Step '+s.step+' / '+steps+'</label><input id="glucose-slider" type="range" min="0" max="'+steps+'" value="'+s.step+'" '+(!s.prediction||s.playing?'disabled':'')+'></div></div>'+
 '<div class="grid two">'+modelCard(a,'Model A · Effective regulation','Stronger signaling supports glucose uptake.')+modelCard(b,'Model B · '+(s.mode==='insufficient'?'Insufficient signal':'Impaired response'),s.mode==='insufficient'?'Low signaling limits uptake.':'Signal is present, but uptake responds less effectively.')+'</div>'+
 '<section class="card section"><h2>Glucose remaining in the blood pool</h2>'+drawChart(d,{focus:s.step,values:true,limit:s.step})+'<p class="small muted">Future steps are hidden until you advance.</p></section>'+
 (finished?'<section class="card"><h2>Evaluate your prediction</h2>'+boxFeedback(s.prediction===(endpointB>endpointA?'Model B':endpointB<endpointA?'Model A':'Both the same')?'good':'info','Final observation','Model A retains '+endpointA+' blood particles; Model B retains '+endpointB+'. Compare these quantities at the same simulation step.')+'<p><strong>Why might Model B retain more blood glucose?</strong></p><div class="quiz-options">'+[{id:'correct',t:s.mode==='insufficient'?'Low insulin signaling limits uptake by responsive cells.':'Responsive cells take up less glucose despite the signal.'},{id:'d1',t:'Glucose disappears from the body without being counted.'},{id:'d2',t:'Negative feedback always increases a disturbance.'}].map(x=>'<button class="option '+(s.questionAnswered?(x.id==='correct'?'correct':x.id===s.question?'wrong':''):'')+'" data-glucose-answer="'+x.id+'" '+(s.questionAnswered?'disabled':'')+'>'+esc(x.t)+'</button>').join('')+'</div>'+(s.questionAnswered?boxFeedback(s.questionCorrect?'good':'bad',s.questionCorrect?'Correct!':'Review the model','Glucose uptake helps lower the amount remaining in blood. These simplified counts illustrate the mechanism but are not actual measurements.')+'<a class="btn primary" href="#cer">Analyze paired graphs and write a CER</a>':'')+'</section>':''));
 handler('glucose-meal','change',e=>{pauseGlucose();const v=+e.target.value,newS=newGlucose();newS.meal=v;newS.mode=s.mode;renderGlucose()});
 handler('glucose-mode','change',e=>{pauseGlucose();const v=e.target.value,newS=newGlucose();newS.mode=v;newS.meal=s.meal;renderGlucose()});
 bind('[data-glucose-predict]',e=>{s.prediction=e.dataset.glucosePredict;renderGlucose()});
 function step(n){s.step=Math.min(steps,Math.max(0,n));if(s.step===steps){pauseGlucose()}renderGlucose()}
 handler('glucose-prev','click',()=>step(s.step-1));handler('glucose-step','click',()=>step(s.step+1));handler('glucose-slider','change',e=>step(+e.target.value));
 handler('glucose-reset','click',()=>{pauseGlucose();let n=newGlucose();n.meal=s.meal;n.mode=s.mode;renderGlucose()});
 handler('glucose-play','click',()=>{if(s.playing){pauseGlucose();renderGlucose()}else{s.playing=true;renderGlucose();glucoseTimer=setInterval(()=>{if(route!=='glucose'){pauseGlucose();return}step(s.step+1)},650)}});
 bind('[data-glucose-answer]',e=>{if(s.questionAnswered)return;s.questionAnswered=true;s.question=e.dataset.glucoseAnswer;s.questionCorrect=s.question==='correct';record({id:s.mode+'-'+s.meal+'-glucose',objective:'glucose',difficulty:'analyze'},s.questionCorrect);complete('glucose');renderGlucose()});
}
function renderControl(){
 if(!transient.control)transient.control={scenario:available(D['feedback-loops'])[0].id,enabled:true,step:0,prediction:null,answered:false,gain:45,disruption:6};
 const s=transient.control,o=byId(D['feedback-loops'],s.scenario),positive=o.type==='positive',sign=['low-glucose','cold'].includes(o.id)?-1:1;
 const active=feedbackTrajectory({disturbance:sign*s.disruption,steps:14,gain:s.gain/100,capacity:3,mode:o.type,endpoint:12,enabled:s.enabled}),disabled=feedbackTrajectory({disturbance:sign*s.disruption,steps:14,gain:s.gain/100,capacity:3,mode:o.type,endpoint:12,enabled:false});
 const d={title:'Normalized change after a disturbance',xName:'Model step',xUnit:'',yName:'Deviation from starting condition',yUnit:'model units',x:active.records.map(r=>r.step),series:[{label:s.enabled?'Feedback enabled':'Feedback disabled',values:active.records.map(r=>r.value)},{label:'No corrective/amplifying action',values:disabled.records.map(r=>r.value)}]};
 let r=active.records[s.step],finished=s.step===14;
 setMain(pageHead('Maintain the balance','Homeostasis Control Room','Predict and observe how a feedback mechanism changes a disturbed condition. The numbers are normalized teaching units.')+
 '<div class="toolbar"><label for="control-scenario">Scenario</label><select id="control-scenario">'+options(available(D['feedback-loops']),o.id)+'</select><button id="control-toggle" aria-pressed="'+s.enabled+'" class="'+(s.enabled?'selected':'')+'">Feedback '+(s.enabled?'enabled':'disabled')+'</button></div>'+
 '<div class="workspace"><section class="card"><h2>'+esc(o.title)+'</h2><p>'+esc(o.stimulus)+'</p><p class="small muted">Response if the illustrated mechanism functions: '+esc(o.response)+'</p><div class="field"><label for="control-gain">Response strength: '+s.gain+'%</label><input id="control-gain" type="range" min="20" max="90" step="5" value="'+s.gain+'" '+(s.step>0?'disabled':'')+'></div><div class="field"><label for="control-disturbance">Model disturbance: '+s.disruption+' units</label><input id="control-disturbance" type="range" min="2" max="10" step="1" value="'+s.disruption+'" '+(s.step>0?'disabled':'')+'></div>'+
 drawChart(d,{focus:s.step,values:true,limit:s.step})+'<div class="readout"><div><small>Current deviation</small><strong>'+fmt(r.value)+'</strong></div><div><small>Change due to feedback</small><strong>'+fmt(r.correction)+'</strong></div></div>'+(positive&&r.ended?boxFeedback('info','Model endpoint reached',o.endpoint):'')+'</section><section class="card"><h2>Predict and test</h2><p>With these model settings, what happens after the initial disturbance?</p><div class="quiz-options">'+[{id:'toward',text:'Deviation shrinks toward baseline'},{id:'amplify',text:'Deviation grows until an endpoint'},{id:'persist',text:'Deviation persists without corrective action'}].map(x=>'<button class="option '+(s.prediction===x.id?'selected':'')+'" data-control-predict="'+x.id+'" '+(s.step>0?'disabled':'')+'>'+x.text+'</button>').join('')+'</div><div class="field"><label for="control-step">Model step '+s.step+' / 14</label><input id="control-step" type="range" min="0" max="14" value="'+s.step+'" '+(!s.prediction?'disabled':'')+'></div><div class="row"><button id="control-next" class="primary" '+(!s.prediction||finished?'disabled':'')+'>Advance step</button><button id="control-reset">Reset</button></div>'+
 (finished?boxFeedback(s.prediction===(s.enabled?(positive?'amplify':'toward'):'persist')?'good':'bad','Compare prediction and observation',s.enabled?(positive?'Positive feedback amplifies the starting change until the modeled endpoint.':'Negative feedback reduces deviation toward baseline.'):'Without the modeled feedback response, the deviation persists.'):'')+(finished?'<p class="small muted">'+esc(o.endpoint)+'</p>':'')+'</section></div>');
 function reset(){s.step=0;s.prediction=null;s.answered=false;renderControl()}
 function step(n){s.step=Math.min(14,n);if(s.step===14&&!s.answered){s.answered=true;let expected=s.enabled?(positive?'amplify':'toward'):'persist';record({id:o.id+'-control-'+s.enabled,objective:'feedback',difficulty:'analyze'},s.prediction===expected);complete('control')}renderControl()}
 handler('control-scenario','change',e=>{s.scenario=e.target.value;reset()});handler('control-toggle','click',()=>{s.enabled=!s.enabled;reset()});
 handler('control-gain','change',e=>{s.gain=+e.target.value;reset()});handler('control-disturbance','change',e=>{s.disruption=+e.target.value;reset()});
 bind('[data-control-predict]',e=>{s.prediction=e.dataset.controlPredict;renderControl()});handler('control-step','change',e=>step(+e.target.value));handler('control-next','click',()=>step(s.step+1));handler('control-reset','click',reset);
}

const cellTargets=[
 {id:'nucleus',name:'Nucleus',x:276,y:214,color:'#c6b8ff',func:'Contains most DNA in an animal cell and helps regulate gene expression.',disrupt:'Cellular instructions and regulation may be disrupted.'},
 {id:'membrane',name:'Cell membrane',x:590,y:255,color:'#7be8bd',func:'Regulates movement of materials into and out of the cell.',disrupt:'The cell may struggle to control exchange with its surroundings.'},
 {id:'mitochondria',name:'Mitochondria',x:443,y:149,color:'#f6c982',func:'Site of most ATP production during aerobic cellular respiration.',disrupt:'Less ATP may be available for cell activity.'},
 {id:'ribosomes',name:'Ribosomes',x:449,y:242,color:'#8fceff',func:'Build proteins.',disrupt:'Protein synthesis may decline.'},
 {id:'cytoplasm',name:'Cytoplasm',x:238,y:350,color:'#9fd9c5',func:'Material inside the cell outside the nucleus; many cellular reactions occur there.',disrupt:'Reactions and support of cell structures may be affected.'},
 {id:'vacuole',name:'Vacuole',x:462,y:346,color:'#a4d8ff',func:'Small storage compartment for materials such as water, nutrients or waste.',disrupt:'Storage or regulation of stored materials may be impaired.'}
];
function paintCell(){
 const canvas=$('#cell-canvas');if(!canvas)return;const g=canvas.getContext('2d');g.clearRect(0,0,680,510);
 const ell=(x,y,rx,ry,fill,stroke,width=2)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}};
 const grad=g.createRadialGradient(275,205,12,340,250,265);grad.addColorStop(0,'#508b82');grad.addColorStop(.7,'#3d756e');grad.addColorStop(1,'#274d55');
 ell(340,255,250,190,grad,'#8fdfc4',9);g.beginPath();g.ellipse(340,255,240,180,0,0,Math.PI*2);g.strokeStyle='#284c4b';g.lineWidth=3;g.stroke();
 // nucleus with distinct envelope. Inner round pattern is decorative chromatin texture.
 let ng=g.createRadialGradient(257,195,4,276,214,100);ng.addColorStop(0,'#aaa0ed');ng.addColorStop(1,'#675b9d');
 ell(276,214,92,77,ng,'#d4c5ff',5);ell(266,210,33,27,'#5c4b8d','#baa9ee',2);
 // mitochondria: double membrane and inner folded cristae, all simplified in section
 function mito(x,y,angle){g.save();g.translate(x,y);g.rotate(angle);ell(0,0,54,26,'#b46b47','#ffd197',4);ell(0,0,47,20,'#d08c5f','#edb27d',2);g.strokeStyle='#6f3f46';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(-38,-10);for(let i=0;i<8;i++)g.lineTo(-36+i*10,(i%2?1:-1)*11);g.stroke();g.restore()}
 mito(443,149,-.28);mito(362,343,.18);mito(159,294,-.8);
 // nucleus / membrane avoid drawing extras that are not taught. Small ribosome dots.
 g.fillStyle='#b2dcfa';g.strokeStyle='#366382';g.lineWidth=1;
 [[429,222],[444,231],[459,216],[469,242],[433,247],[456,251],[478,227],[440,262],[420,238],[464,264],[172,172],[188,177],[160,198],[336,290]].forEach(([x,y])=>ell(x,y,4.2,4.2,'#c5dff2','#3e7690',1.1));
 // Small membrane-bound vacuole in an animal cell, not a large plant central vacuole
 let vg=g.createRadialGradient(450,336,2,462,346,35);vg.addColorStop(0,'#c6e8f8');vg.addColorStop(1,'#659cc0');ell(462,346,38,27,vg,'#d3efff',3);
 // Scale and title are page captions, not baked into the diagram.
}
function cellState(){
 if(!transient.cells)transient.cells={mode:'explore',art:'illustration',selected:'nucleus',queue:shuffled(cellTargets.map(x=>x.id)),i:0,answer:null,score:0,done:false,choiceOrder:shuffled(cellTargets.map(x=>x.id))};return transient.cells;
}
let leaderObs=null;
function layoutLeaders(){
 const stage=document.querySelector('.cell-stage.leaders');if(!stage)return;
 const pic=stage.querySelector('.cell-pic'),svg=stage.querySelector('.cell-leaders'),btns=[...stage.querySelectorAll('.hotspot')];
 if(!pic||!svg||!btns.length)return;
 const draw=()=>{
  const sr=stage.getBoundingClientRect(),pr=pic.getBoundingClientRect();if(!sr.width||!pr.width)return;
  const bw=btns[0].offsetWidth||34,gap=4,items=btns.map(b=>{const px=+b.dataset.px,py=+b.dataset.py;return{b,tx:pr.left-sr.left+px/100*pr.width,ty:pr.top-sr.top+py/100*pr.height,side:px<50?'L':'R'}});
  ['L','R'].forEach(side=>{
   const col=items.filter(i=>i.side===side).sort((a,b)=>a.ty-b.ty);let prev=-1e9;
   col.forEach(i=>{i.y=Math.max(i.ty,prev+bw+gap);prev=i.y});
   const over=col.length?col[col.length-1].y+bw/2-sr.height:0;if(over>0)col.forEach(i=>i.y-=over);
   col.forEach(i=>{i.y=Math.max(bw/2,i.y)});
  });
  let lines='<defs><marker id="cl-arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#dcf9eb"/></marker></defs>';
  items.forEach(i=>{
   const bx=i.side==='L'?bw/2+2:sr.width-bw/2-2,by=i.y;
   i.b.style.left=bx+'px';i.b.style.top=by+'px';
   const x1=i.side==='L'?bx+bw/2:bx-bw/2,dx=i.tx-x1,dy=i.ty-by,d=Math.hypot(dx,dy)||1,x2=i.tx-dx/d*5,y2=i.ty-dy/d*5;
   lines+='<line x1="'+x1+'" y1="'+by+'" x2="'+x2+'" y2="'+y2+'" stroke="#0b1620" stroke-width="5" stroke-linecap="round"/><line x1="'+x1+'" y1="'+by+'" x2="'+x2+'" y2="'+y2+'" stroke="#dcf9eb" stroke-width="2" marker-end="url(#cl-arrow)"/>';
  });
  svg.setAttribute('viewBox','0 0 '+sr.width+' '+sr.height);svg.innerHTML=lines;
 };
 draw();requestAnimationFrame(draw);
 stage.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',draw,{once:true})});
 if(leaderObs)leaderObs.disconnect();
 if(window.ResizeObserver){leaderObs=new ResizeObserver(draw);leaderObs.observe(stage)}
}
function renderCell(){
 const s=cellState(),t=byId(cellTargets,s.mode==='explore'?s.selected:s.queue[s.i])??cellTargets[0];
 const hotspotMode=s.mode==='find',matchMode=s.mode==='function',illustrated=s.art==='illustration';
 const markerHints={nucleus:'large purple inner sphere',membrane:'thin outer boundary',mitochondria:'orange folded oval',ribosomes:'tiny dark dot',cytoplasm:'interior material surrounding structures',vacuole:'small blue storage compartment'};
 const pos=x=>illustrated?V.cell.markers[x.id]:[100*x.x/680,100*x.y/510];
 let content;
 if(s.done&&s.mode!=='explore')content='<h2>Round complete</h2><div class="statbig">'+s.score+' / '+s.queue.length+'</div><button id="cell-restart" class="primary">Try again</button>';
 else if(s.mode==='explore')content='<h2>Explore six structures</h2><p class="muted">Select a numbered marker or structure name, then read its function and consequence.</p><div class="quiz-options">'+cellTargets.map((x,i)=>'<button class="option '+(x.id===s.selected?'selected':'')+'" data-cell-choice="'+x.id+'"><span class="letter">'+(i+1)+'</span>'+x.name+'</button>').join('')+'</div><div class="structure-card"><h3 style="color:'+t.color+'">'+t.name+'</h3><p>'+esc(t.func)+'</p><p class="small muted"><strong>If disrupted:</strong> '+esc(t.disrupt)+'</p></div>';
 else if(hotspotMode)content='<div class="row between"><h2>Find the structure</h2><span class="counter">'+(s.i+1)+' / '+s.queue.length+'</span></div><p>Which numbered marker identifies the <strong>'+t.name+'</strong>?</p><p class="small muted">Choose a marker on the diagram. A keyboard-accessible numbered list is available below.</p><div class="row">'+cellTargets.map((x,i)=>'<button class="smallbtn '+(s.answer?(x.id===t.id?'correct':s.answer===x.id?'wrong':''):'')+'" data-cell-choice="'+x.id+'" '+(s.answer?'disabled':'')+' aria-label="Marker '+(i+1)+': '+esc(markerHints[x.id])+'">'+(i+1)+'</button>').join('')+'</div>'+
 (s.answer?boxFeedback(s.answer===t.id?'good':'bad',s.answer===t.id?'Correct!':'Review marker '+(cellTargets.indexOf(t)+1),t.name+': '+t.func)+'<button id="cell-next" class="primary">Next</button>':'');
 else content='<div class="row between"><h2>Match the function</h2><span class="counter">'+(s.i+1)+' / '+s.queue.length+'</span></div><p>Which structure has this function?</p><div class="statement">'+esc(t.func)+'</div><div class="quiz-options">'+s.choiceOrder.map(id=>{const x=byId(cellTargets,id);return '<button data-cell-choice="'+id+'" class="option '+(s.answer?(id===t.id?'correct':s.answer===id?'wrong':''):'')+'" '+(s.answer?'disabled':'')+'>'+x.name+'</button>'}).join('')+'</div>'+(s.answer?boxFeedback(s.answer===t.id?'good':'bad',s.answer===t.id?'Correct!':'Correct answer: '+t.name,t.disrupt)+'<button id="cell-next" class="primary">Next</button>':'');
 setMain(pageHead('From cell to system','Cell Explorer','Learn the six structures in the Prep study guide and connect them to their functions.')+
 '<div class="tabs">'+[['explore','Explore'],['find','Picture identification'],['function','Function matching']].map(([id,label])=>'<button data-cell-mode="'+id+'" class="'+(s.mode===id?'active':'')+'">'+label+'</button>').join('')+'</div>'+
 '<div class="workspace"><div class="card"><h2>Animal cell cross-section</h2><div class="cell-art-toolbar">'+[['illustration','Illustration'],['schematic','Simplified diagram']].map(([id,label])=>'<button data-cell-art="'+id+'" class="'+(s.art===id?'selected':'')+'" aria-pressed="'+(s.art===id)+'">'+label+'</button>').join('')+'</div><div class="cell-stage leaders '+(illustrated?'illustrated-cell':'')+'"><div class="cell-pic">'+(illustrated?assetImage(V.cell.file,V.cell.alt):'<canvas id="cell-canvas" width="680" height="510" role="img" aria-label="Conceptual animal cell illustration with six numbered structures. Outer cell boundary, large internal circle, folded bean-shaped structure, clusters of dots, interior background, and small storage compartment."></canvas>')+'</div><svg class="cell-leaders" aria-hidden="true"></svg>'+cellTargets.map((x,i)=>'<button class="hotspot '+(s.mode==='explore'&&s.selected===x.id?'selected':s.answer?(x.id===t.id?'right':s.answer===x.id?'wrong':''):'')+'" data-px="'+pos(x)[0]+'" data-py="'+pos(x)[1]+'" data-cell-choice="'+x.id+'" aria-label="'+(s.mode==='explore'?'Explore '+x.name:'Marker '+(i+1)+': '+markerHints[x.id])+'" '+(matchMode||s.done||s.answer?'disabled':'')+'>'+(i+1)+'</button>').join('')+'</div><p class="small muted" style="margin-top:14px">Original conceptual teaching illustration, not to scale. Animal cells may contain small vacuoles. Only six structures are assessed here; other illustrated structures are contextual.</p></div><section class="card">'+content+'</section></div>');
 if(!illustrated)paintCell();
 layoutLeaders();
 bind('[data-cell-art]',e=>{s.art=e.dataset.cellArt;renderCell()});
 function reset(mode){transient.cells={mode,art:s.art,selected:'nucleus',queue:shuffled(cellTargets.map(x=>x.id)),i:0,answer:null,score:0,done:false,choiceOrder:shuffled(cellTargets.map(x=>x.id))};renderCell()}
 bind('[data-cell-mode]',e=>reset(e.dataset.cellMode));handler('cell-restart','click',()=>reset(s.mode));
 bind('[data-cell-choice]',e=>{if(s.answer||s.done||e.disabled)return;const id=e.dataset.cellChoice;if(s.mode==='explore'){s.selected=id;renderCell();return}s.answer=id;s.score+=Number(id===t.id);record({id:'cell-'+s.mode+'-'+t.id,objective:'cells',difficulty:s.mode==='find'?'recall':'apply'},id===t.id);renderCell()});
 handler('cell-next','click',()=>{s.i++;s.answer=null;s.choiceOrder=shuffled(cellTargets.map(x=>x.id));if(s.i>=s.queue.length){s.done=true;complete('cells')}renderCell()});
}
function newSequence(id,dir){
 const q=byId(available(D.sequences),id)??available(D.sequences)[0];
 transient.sequence={id:q.id,direction:dir??q.direction,pool:shuffled(q.items),placed:[],checked:false,result:null,completed:false};
}
function renderSequence(){
 if(!transient.sequence)newSequence();const s=transient.sequence,q=byId(D.sequences,s.id),organization=q.direction==='smallest-to-largest',left=s.pool.filter(x=>!s.placed.includes(x));
 setMain(pageHead('From cell to system','Sequence Builder','Build biological levels and trace the route of materials through cooperating systems.')+
 '<div class="toolbar"><label for="seq-model">Sequence</label><select id="seq-model">'+options(available(D.sequences),q.id,x=>({'levels-general':'Levels of organization','levels-circulatory':'Circulatory system','levels-respiratory':'Respiratory system','levels-digestive':'Digestive system','route-glucose':'Glucose pathway','route-oxygen':'Oxygen pathway','route-carbon-dioxide':'Carbon dioxide pathway','route-water':'Water pathway'}[x.id]??x.id))+'</select>'+
 (organization?'<label for="seq-direction">Direction</label><select id="seq-direction"><option value="smallest-to-largest" '+selected(s.direction,'smallest-to-largest')+'>Smallest → largest</option><option value="largest-to-smallest" '+selected(s.direction,'largest-to-smallest')+'>Largest → smallest</option></select>':'')+'<button id="seq-reset" class="ghost">Start over</button></div>'+
 '<div class="workspace equal"><section class="card"><h2>Choose the next item</h2><p class="muted">'+(organization?'Order the biological structures by size and organization.':'Follow the pathway from first to last.')+'</p><div class="choice-list">'+(left.length?left.map(x=>'<button data-seq-item="'+esc(x)+'">'+esc(x)+'</button>').join(''):'<p class="muted">Every item is placed.</p>')+'</div><div class="row section"><button id="seq-check" class="primary" '+(s.placed.length!==q.items.length||s.checked?'disabled':'')+'>Check sequence</button><button id="seq-undo" class="ghost" '+(!s.placed.length?'disabled':'')+'>Undo last</button></div>'+
 (s.checked?boxFeedback(s.result.correct?'good':'bad',s.result.correct?'Correct order!':'Review the highlighted items',s.result.correct?q.note:'Compare the level or pathway relationship in each highlighted slot. Remove and try again.')+(s.result.correct?'<button id="seq-next" class="primary">Try another sequence</button>':''):'')+'</section><section class="card"><h2>Your sequence</h2><div class="slot-list">'+q.items.map((_,i)=>{const item=s.placed[i],right=s.checked&&s.result?.slots[i]?.correct;return '<div class="slot '+(item?'filled ':'')+(s.checked&&item?(right?'right':'incorrect'):'')+'"><span class="slot-name">'+(i+1)+'</span><span>'+esc(item??'Select next item')+'</span>'+(item?'<button class="ghost smallbtn" aria-label="Remove item '+(i+1)+'" data-seq-remove="'+i+'">×</button>':'')+'</div>'+(i<q.items.length-1?'<div class="direction-marker" aria-hidden="true">↓</div>':'')}).join('')+'</div></section></div>');
 handler('seq-model','change',e=>{newSequence(e.target.value);renderSequence()});handler('seq-direction','change',e=>{newSequence(q.id,e.target.value);renderSequence()});handler('seq-reset','click',()=>{newSequence(q.id,s.direction);renderSequence()});
 function clear(){s.checked=false;s.result=null;s.completed=false}
 bind('[data-seq-item]',e=>{s.placed.push(e.dataset.seqItem);clear();renderSequence()});
 bind('[data-seq-remove]',e=>{s.placed.splice(+e.dataset.seqRemove,1);clear();renderSequence()});
 handler('seq-undo','click',()=>{s.placed.pop();clear();renderSequence()});
 handler('seq-check','click',()=>{if(s.checked||s.placed.length!==q.items.length)return;s.result=sequenceCheck(q,s.placed,s.direction);s.checked=true;record({id:q.id+'-'+s.direction,objective:organization?'organization':'systems',difficulty:'apply'},s.result.correct);if(s.result.correct&&!s.completed){s.completed=true;complete('sequence')}renderSequence()});
 handler('seq-next','click',()=>{const all=available(D.sequences),i=all.indexOf(q);newSequence(all[(i+1)%all.length].id);renderSequence()});
}
function cerState(){if(!transient.cer){transient.cer={id:available(D['cer-cases'])[0].id,claim:'',evidence:'',reasoning:'',shown:false,checks:[],done:false};}return transient.cer;}
function renderCer(){
 const s=cerState(),c=byId(D['cer-cases'],s.id);
 setMain(pageHead('Think like a scientist','CER Builder','Use a claim, relevant evidence, and biological reasoning to explain a fictional investigation.')+
 '<div class="toolbar"><label for="cer-case">Investigation</label><select id="cer-case">'+options(available(D['cer-cases']),c.id,x=>x.question)+'</select></div><div class="workspace">'+
 '<section class="card"><h2>Analyze the evidence</h2><p><strong>'+esc(c.question)+'</strong></p>'+c.datasets.map(id=>{let d=dataset(id);return '<section class="section"><h3>'+esc(d.title)+'</h3>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>'}).join('')+'<p class="footer-note">Original classroom model data, not a real clinical assessment.</p></section>'+
 '<section class="card"><h2>Construct your response</h2><div class="case-fields">'+[['claim','Claim','Answer the investigation question.'],['evidence','Evidence','Give specific measured values, time or category, and units.'],['reasoning','Reasoning','Explain how the mechanism connects evidence to your claim.']].map(([id,label,hint])=>'<div class="field"><label for="cer-'+id+'">'+label+'</label><span class="small muted">'+hint+'</span><textarea id="cer-'+id+'" '+(s.shown?'disabled':'')+' placeholder="'+esc(course==='prep'?({claim:'The model most likely…',evidence:'At ___, the value was ___ [unit], compared with…',reasoning:'This supports my claim because…'}[id]):hint)+'">'+esc(s[id])+'</textarea></div>').join('')+'</div><div id="cer-error"></div>'+
 (!s.shown?'<button id="cer-show" class="primary">Compare with model answer</button>':'<div class="callout info"><strong>Example scientific explanation</strong><p><b>Claim:</b> '+esc(c.claim)+'</p><p><b>Evidence:</b></p><ul>'+c.evidence.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul><p><b>Reasoning:</b> '+esc(c.reasoning)+'</p></div><h3>Self-check</h3><p class="muted small">Mark the elements actually present in your response. This is self-evaluation, not automatic scoring.</p>'+c.rubric.map((r,i)=>'<label class="check-row"><input type="checkbox" data-cer-check="'+i+'" '+(s.checks.includes(i)?'checked':'')+' '+(s.done?'disabled':'')+'>'+esc(r)+'</label>').join('')+'<div class="row section"><button id="cer-complete" class="primary" '+(s.done?'disabled':'')+'>'+(s.done?'Self-check saved':'Save self-check')+'</button><button id="cer-revise" class="ghost">Revise response</button></div>')+
 '</section></div>');
 handler('cer-case','change',e=>{transient.cer={id:e.target.value,claim:'',evidence:'',reasoning:'',shown:false,checks:[],done:false};renderCer()});
 for(const id of ['claim','evidence','reasoning'])handler('cer-'+id,'input',e=>s[id]=e.target.value);
 handler('cer-show','click',()=>{if(!s.claim.trim()||!s.evidence.trim()||!s.reasoning.trim()){$('#cer-error').innerHTML=boxFeedback('info','Try all three components','Write a claim, evidence and reasoning before comparing.');return;}s.shown=true;renderCer()});
 bind('[data-cer-check]',e=>{const id=+e.dataset.cerCheck;s.checks=e.checked?[...new Set([...s.checks,id])]:s.checks.filter(i=>i!==id)},'change');
 handler('cer-complete','click',()=>{if(s.done)return;s.done=true;complete('cer');const p=progress();p.cerSelf??={};p.cerSelf[c.id]={checked:s.checks.length,total:c.rubric.length};save();renderCer()});
 handler('cer-revise','click',()=>{s.shown=false;s.done=false;s.checks=[];renderCer()});
}

function renderLessons(){
 let ls=available(D.lessons);
 setMain(pageHead('Study','Unit 4 lessons','Read concise concept explanations, then open a related interactive activity.')+
 ls.map(l=>'<details class="card lesson"><summary>'+esc(l.title)+' <span class="small muted">'+esc(l.pathway)+'</span></summary><div class="section"><h3>Learning goals</h3><ul class="teach">'+l.goals.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul><h3>What to know</h3><ul class="teach">'+l.teach.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+(l.extension&&course==='accel'?'<div class="callout info">'+esc(l.extension)+'</div>':'')+'<div class="row"><a class="btn primary" href="#'+({cells:'cells',organization:'sequence',systems:'systemsgallery',respiration:'sequence',homeostasis:'control',feedback:'feedback',glucose:'glucose',data:'graph',cer:'cer',cases:'casefiles'}[l.id]??'practice')+'">Practice this concept</a><button data-lesson-review="'+esc(l.id)+'">Question set</button></div></div></details>').join(''));
 bind('[data-lesson-review]',e=>{startPractice('mixed',e.dataset.lessonReview);location.hash='practice'});
}
function newFlash(filter='all',mode='all'){
 let pool=available(D.vocabulary).filter(x=>(filter==='all'||x.objective===filter)&&(mode!=='unknown'||!progress().known[x.id]));
 transient.flash={filter,mode,items:shuffled(pool),i:0,flipped:false,round:0};
}
function renderFlash(){
 if(!transient.flash)newFlash();const s=transient.flash,q=s.items[s.i],known=q&&progress().known[q.id];
 setMain(pageHead('Study','Flashcards','Review vocabulary. Flip each card, then mark it known when you can recall its meaning independently.')+
 '<div class="toolbar"><label for="flash-topic">Topic</label><select id="flash-topic"><option value="all">All topics</option>'+[...new Set(available(D.vocabulary).map(x=>x.objective))].map(id=>'<option value="'+id+'" '+selected(s.filter,id)+'>'+esc(objectiveNames[id]??id)+'</option>').join('')+'</select><label for="flash-filter">Cards</label><select id="flash-filter"><option value="all" '+selected(s.mode,'all')+'>All cards</option><option value="unknown" '+selected(s.mode,'unknown')+'>Not marked known</option></select><button id="flash-shuffle">Shuffle</button></div>'+
 (q?'<div class="card" style="max-width:750px;margin:auto"><div class="row between"><span class="counter">Card '+(s.i+1)+' / '+s.items.length+'</span><span class="muted">'+(known?'Marked known':'Not marked known')+'</span></div><button id="flash-flip" class="flash" aria-label="Flip card" style="margin:16px 0"><span><small class="label">'+(s.flipped?'Definition':'Term')+'</small><br>'+esc(s.flipped?q.definition:q.term)+'<br><small class="label">Tap to flip</small></span></button><div class="row between"><button id="flash-prev" '+(s.i===0?'disabled':'')+'>Previous</button><button id="flash-known" class="'+(known?'selected':'')+'">'+(known?'Unmark known':'Mark known')+'</button><button id="flash-next" class="primary">'+(s.i===s.items.length-1?'Finish':'Next')+'</button></div></div>':'<div class="card"><h2>You have finished this deck.</h2><p>Try another topic, review known cards, or revisit your unknown cards.</p><button id="flash-again" class="primary">Study again</button></div>'));
 handler('flash-topic','change',e=>{newFlash(e.target.value,s.mode);renderFlash()});handler('flash-filter','change',e=>{newFlash(s.filter,e.target.value);renderFlash()});handler('flash-shuffle','click',()=>{newFlash(s.filter,s.mode);renderFlash()});handler('flash-again','click',()=>{newFlash(s.filter,s.mode);renderFlash()});
 handler('flash-flip','click',()=>{s.flipped=!s.flipped;renderFlash();$('#flash-flip')?.focus()});
 handler('flash-prev','click',()=>{s.i=Math.max(0,s.i-1);s.flipped=false;renderFlash()});
 handler('flash-next','click',()=>{s.i++;s.flipped=false;if(s.i===s.items.length)complete('flashcards');renderFlash()});
 handler('flash-known','click',()=>{const p=progress();if(p.known[q.id])delete p.known[q.id];else p.known[q.id]=true;save();renderFlash()});
}
function practicePool(){
 return [...available(D.questions),...available(D['graph-questions']).filter(q=>q.format!=='written-self-check'),...available(D['evidence-sorter']).map(e=>({...e,objective:'data',difficulty:'apply',format:'evidence'}))];
}
function mixItems(mode,filter,count=20){
 const seed=Math.floor(Math.random()*2**31);
 if(mode==='adaptive')return makeAdaptiveReview(practicePool(),progress(),count,seed).questions.map(q=>q.options?{...q,options:shuffled(q.options)}:q);
 if(mode==='diagnostic')return buildDiagnostic(D.questions,course,seed);
 let pool=practicePool().filter(i=>(filter==='all'||i.objective===filter));
 if(mode==='missed')pool=pool.filter(i=>progress().missed.includes(i.id));
 if(mode==='exam'&&filter==='all'){
  // include concept questions, scored graph readings, and observation classification. CER separately self-scored.
  let concepts=shuffled(pool.filter(q=>q.format==='mcq')), graphs=shuffled(pool.filter(q=>q.datasetId)), evidence=shuffled(pool.filter(q=>q.format==='evidence'));
  let p=[...concepts.slice(0,12),...graphs.slice(0,5),...evidence.slice(0,3)];p=shuffled(p);
  return p.map(q=>q.options?{...q,options:shuffled(q.options)}:q);
 }
 return shuffled(pool).slice(0,count).map(q=>q.options?{...q,options:shuffled(q.options)}:q);
}
function startPractice(mode='mixed',filter='all',count=15){
 transient.practice={mode,filter,items:mixItems(mode,filter,mode==='missed'?999:count),count,i:0,answers:[],draft:'',unit:'',finished:false,showResult:false,unitOptions:null};
 if(route==='practice')renderPractice();
}
function renderPractice(){
 let s=transient.practice,p=progress(),missedCount=practicePool().filter(i=>p.missed.includes(i.id)).length;
 if(!s){
  setMain(pageHead('Study','Mixed practice','Choose a concept set, a diagnostic, a mixed test, or retry your missed questions.')+
  '<div class="grid two">'+[
  ['adaptive','Targeted review','Choose a personalized practice session based on your local progress.'],
  ['mixed','Mixed review','15 randomized questions with immediate explanatory feedback.'],
  ['diagnostic','15-question diagnostic','Five questions in each of the three priority pathways.'],
  ['exam','Practice final review','20 questions with feedback released at the end; includes graph and evidence tasks.'],
  ['missed','Review missed','Revisit previously incorrect concept, graph and evidence questions.']
  ].map(([id,t,d])=>'<section class="card"><h2>'+t+'</h2><p class="muted">'+d+'</p>'+(id==='mixed'?'<div class="field"><label for="practice-topic">Topic</label><select id="practice-topic"><option value="all">All topics</option>'+[...new Set(available(D.questions).map(x=>x.objective))].map(id=>'<option value="'+id+'">'+esc(objectiveNames[id]??id)+'</option>').join('')+'</select></div>':'')+'<button data-practice-start="'+id+'" class="primary" '+(id==='missed'&&!missedCount?'disabled':'')+'>'+ (id==='missed'?'Review ('+p.missed.length+' marked)':'Start')+'</button></section>').join('')+'</div>');
  bind('[data-practice-start]',e=>{if(e.dataset.practiceStart==='adaptive'){location.hash='adaptive';return}startPractice(e.dataset.practiceStart,e.dataset.practiceStart==='mixed'?$('#practice-topic').value:'all')});return;
 }
 const q=s.items[s.i],ans=s.answers[s.i],immediate=s.mode!=='exam'&&s.mode!=='diagnostic';
 if(s.finished||!q){
  const graded=s.answers.filter(a=>a&&a.result.correct!==null),n=graded.filter(a=>a.result.correct).length;
  const diag=s.mode==='diagnostic'?studyRecommendations(s.answers.map(a=>({pathway:a.item.pathway,correct:a.result.correct}))):null;
  setMain(pageHead('Study',s.items.length?'Practice results':'No matching questions',s.items.length?'Review explanations and return to the areas that need practice.':'Try another course or topic filter.')+
  '<div class="card"><div class="statbig">'+n+' / '+graded.length+'</div><p>'+ (graded.length?Math.round(n/graded.length*100)+'% correct':'No scored items.')+'</p><div class="row"><button id="practice-retry" class="primary">New round</button><button id="practice-menu" class="ghost">Return to practice menu</button></div></div>'+
  (diag?'<section class="section card"><h2>Suggested study priority</h2>'+diag.map(a=>'<div class="objective"><div class="row between"><strong>'+esc({'maintain-balance':'Maintain the balance','cell-to-system':'From cell to system','think-like-scientist':'Think like a scientist'}[a.pathway])+'</strong><span>'+a.correct+' / '+a.answered+'</span></div><div class="scorebar"><i style="width:'+(a.accuracy??0)*100+'%"></i></div></div>').join('')+'<p class="small muted">Start with the lowest result. This diagnostic samples concepts and is not a course grade.</p></section>':'')+
  '<section class="section card"><h2>Review answers</h2><ul class="result-list">'+s.answers.map(a=>'<li><span class="score" style="color:'+(a.result.correct?'var(--mint)':'var(--red)')+'">'+(a.result.correct?'Correct':'Review')+'</span><strong>'+esc(a.item.prompt??a.item.statement)+'</strong><p class="small">'+esc(a.item.explanation)+'</p></li>').join('')+'</ul></section>');
  handler('practice-retry','click',()=>startPractice(s.mode,s.filter,s.count));handler('practice-menu','click',()=>{delete transient.practice;renderPractice()});return;
 }
 let input='',d=q.datasetId?dataset(q.datasetId):null;
 if(q.format==='mcq'){
  input='<div class="quiz-options">'+q.options.map((o,i)=>'<button class="option '+(ans?(immediate?(o.id===q.correctOptionId?'correct':o.id===ans.value?'wrong':''):(o.id===ans.value?'selected':'')):'')+'" data-practice-choice="'+esc(o.id)+'" '+(ans?'disabled':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span>'+esc(o.text)+'</button>').join('')+'</div>';
 }else if(q.format==='numeric'){
  if(s.unitOptionsId!==q.id){s.unitOptions=shuffled([...new Set([q.unit,d.yUnit,d.xUnit,'mg/dL','percentage points','%'].filter(Boolean).filter(u=>u!=='category'))]);s.unitOptionsId=q.id}
  input='<div class="field"><label for="practice-number">Value</label><input type="number" step="any" id="practice-number" value="'+esc(s.draft)+'" '+(ans?'disabled':'')+'></div><div class="field"><label for="practice-unit">Units</label><select id="practice-unit" '+(ans?'disabled':'')+'><option value="">Choose unit</option>'+s.unitOptions.map(u=>'<option value="'+esc(u)+'" '+selected(u,s.unit)+'>'+esc(u)+'</option>').join('')+'</select></div>'+(!ans?'<button id="practice-submit" class="primary">Submit response</button>':'');
 }else if(q.format==='categorical'||q.format==='evidence'){
  const opts=q.format==='evidence'?cats.map(x=>({id:x.id,text:x.title})):graphChoices(q,d).map(x=>({id:x,text:x}));
  const correct=q.category??q.answer;
  input='<div class="quiz-options">'+opts.map(o=>'<button class="option '+(ans?(immediate?(o.id===correct?'correct':o.id===ans.value?'wrong':''):(o.id===ans.value?'selected':'')):'')+'" data-practice-choice="'+esc(o.id)+'" '+(ans?'disabled':'')+'>'+esc(o.text)+'</button>').join('')+'</div>';
 }
 const head=pageHead('Study',({'mixed':'Mixed review','diagnostic':'Diagnostic assessment','exam':'Practice final review','missed':'Missed question review','adaptive':'Targeted review'}[s.mode]),'');
 setMain(head+'<div class="'+(d?'workspace':'')+'">'+(d?'<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>':'')+
 '<section class="card" '+(!d?'style="max-width:850px;margin:auto"':'')+'><div class="row between"><span class="counter">Question '+(s.i+1)+' / '+s.items.length+'</span><button id="practice-exit" class="ghost smallbtn">End session</button></div><div class="progressbar"><i style="width:'+100*s.i/s.items.length+'%"></i></div><h2>'+esc(q.prompt??q.statement)+'</h2>'+input+'<div id="practice-message"></div>'+
 (ans?(immediate?boxFeedback(ans.result.correct?'good':'bad',ans.result.correct?'Correct!':'Review the explanation',q.explanation):boxFeedback('info','Response recorded','Your feedback will appear at the end of the session.'))+'<button id="practice-next" class="primary">'+(s.i===s.items.length-1?'See results':'Next question')+'</button>':'')+'</section></div>');
 function submit(value){if(ans)return;const result=grade(q,q.format==='numeric'?{value:s.draft,unit:s.unit}:value);s.answers[s.i]={item:q,value,result};record(q,result.correct);status(immediate?(result.correct?'Correct':'Review the explanation'):'Response recorded');renderPractice()}
 bind('[data-practice-choice]',e=>submit(e.dataset.practiceChoice));handler('practice-number','input',e=>s.draft=e.target.value);handler('practice-unit','change',e=>s.unit=e.target.value);
 handler('practice-submit','click',()=>{if(!s.draft.trim()||!s.unit){$('#practice-message').innerHTML=boxFeedback('info','Complete the response','Enter a value and select the unit.');return}submit(s.draft)});
 handler('practice-next','click',()=>{s.i++;s.draft='';s.unit='';if(s.i>=s.items.length){s.finished=true;complete('practice');if(s.mode==='diagnostic'){progress().diagnostics.push({date:new Date().toISOString(),results:studyRecommendations(s.answers.map(a=>({pathway:a.item.pathway,correct:a.result.correct})))});save()}}renderPractice()});
 handler('practice-exit','click',()=>{s.finished=true;renderPractice()});
}

// Original supplementary labs; all data are fictional classroom models.
const L=D['application-labs'];
function labDataset(id){return dataset(id)??byId(L.datasets,id);}
function labItem(id,objective){return {id:'lab-'+id,objective,difficulty:'analyze'};}
function choiceButtons(items,key,current,correct,answered){
 return '<div class="quiz-options">'+items.map(x=>'<button data-'+key+'="'+esc(x.id)+'" class="option '+(answered?(x.id===correct?'correct':x.id===current?'wrong':''):'')+'" '+(answered?'disabled':'')+'>'+esc(x.text)+'</button>').join('')+'</div>';
}
function choicesFrom(texts,correct=0){return shuffled(texts.map((text,i)=>({id:String(i),text})));}
function startTeam(id){
 let scene=byId(available(L.systems),id)??available(L.systems)[0];
 transient.team={id:scene.id,index:0,answers:[],score:0,done:false,choices:scene.stages.map(x=>choicesFrom(x.choices)).concat([choicesFrom(scene.disruption.choices)])};
}
function renderTeam(){
 if(!transient.team)startTeam();
 const s=transient.team,c=byId(L.systems,s.id),st=c.stages[s.index],end=!st,answer=s.answers[s.index];
 const prompt=end?c.disruption.prompt:st.role,correct=end?String(c.disruption.answer):String(st.choices.indexOf(st.answer)),detail=end?c.disruption.detail:st.detail;
 const visual=st&&answer!==undefined?V.systems.find(x=>x.name===st.answer):null;
 let process='<div class="process-track">'+c.stages.map((a,i)=>'<div class="process-node '+(i===s.index&&!s.done?'current':'')+'"><small>'+esc(a.role)+'</small><strong>'+esc(s.answers[i]!==undefined?a.answer:'Choose a system or structure')+'</strong></div>'+(i<c.stages.length-1?'<span class="process-arrow" aria-hidden="true">↓</span>':'')).join('')+'</div>';
 setMain(pageHead('From cell to system','Systems Teamwork','Trace how structures and cooperating body systems support a regulated condition.')+
 '<div class="toolbar"><label for="team-scenario">Situation</label><select id="team-scenario">'+options(available(L.systems),s.id)+'</select><button id="team-reset">Start over</button></div><p class="lead">'+esc(c.intro)+'</p><div class="workspace equal"><section class="card"><h2>System map</h2>'+process+'</section><section class="card">'+
 (s.done?'<div class="statbig">'+s.score+' / '+(c.stages.length+1)+'</div><h2>Pathway complete</h2><p>Explain why a working system cannot always compensate for a problem in a different system.</p><button class="primary" id="team-next-scene">Next situation</button>':
 '<div class="counter">'+(end?'Apply what you learned':'Connection '+(s.index+1)+' / '+c.stages.length)+'</div><h2>'+esc(prompt)+'</h2>'+choiceButtons(s.choices[s.index],'team-choice',answer,correct,answer!==undefined)+(answer!==undefined?boxFeedback(answer===correct?'good':'bad',answer===correct?'Correct!':'Review the connection',detail)+(visual?'<details><summary>See system illustration</summary><div class="visual-inline">'+assetImage(visual.file,visual.alt)+'</div></details>':'')+'<button id="team-next" class="primary">'+(end?'See results':'Continue')+'</button>':''))+'</section></div>');
 handler('team-scenario','change',e=>{startTeam(e.target.value);renderTeam()});handler('team-reset','click',()=>{startTeam(c.id);renderTeam()});
 bind('[data-team-choice]',e=>{if(answer!==undefined||s.done)return;const pick=e.dataset.teamChoice;s.answers[s.index]=pick;const right=pick===correct;s.score+=Number(right);record(labItem(c.id+'-'+s.index,c.objective),right);renderTeam()});
 handler('team-next','click',()=>{if(answer===undefined)return;if(end){s.done=true;complete('team')}else s.index++;renderTeam()});
 handler('team-next-scene','click',()=>{let a=available(L.systems),i=a.findIndex(x=>x.id===c.id);startTeam(a[(i+1)%a.length].id);renderTeam()});
}
function startCellChallenge(){
 transient.cellChallenge={items:shuffled(available(L.cells)),index:0,phase:0,score:0,answer:null,results:[],predChoices:null,targets:shuffled(cellTargets)};
}
function renderCellChallenge(){
 if(!transient.cellChallenge)startCellChallenge();
 const s=transient.cellChallenge,c=s.items[s.index];
 if(!c){setMain(pageHead('From cell to system','Cell Function Challenge','Use evidence to identify the affected cellular structure and predict a consequence.')+'<section class="card"><div class="statbig">'+s.score+' / '+(2*s.items.length)+'</div><h2>Practice complete</h2><p>Review any structure whose job you confused.</p><ul class="result-list">'+s.results.map(r=>'<li><strong>'+esc(r.name)+'</strong><span class="score">'+r.score+' / 2</span><p>'+esc(r.explanation)+'</p></li>').join('')+'</ul><button id="cellchallenge-restart" class="primary">Try again</button> <a class="btn" href="#cells">Explore the cell</a></section>');handler('cellchallenge-restart','click',()=>{startCellChallenge();renderCellChallenge()});return;}
 const target=byId(cellTargets,c.target),phase=s.phase,isIdentification=phase===0;
 if(!s.predChoices)s.predChoices=choicesFrom([c.prediction,...c.distractors]);
 const opts=isIdentification?s.targets.map(t=>({id:t.id,text:t.name})):s.predChoices,correct=isIdentification?c.target:'0';
 setMain(pageHead('From cell to system','Cell Function Challenge','Identify the most directly relevant structure from the evidence, then predict how its function may be affected.')+
 '<div class="workspace"><section class="card"><div class="counter">Case '+(s.index+1)+' / '+s.items.length+'</div><div class="progressbar"><i style="width:'+100*s.index/s.items.length+'%"></i></div><h2>Observation</h2><div class="statement">'+esc(c.observation)+'</div><p class="muted">Focus on what is directly affected. Real cells have interconnected processes; one observation rarely establishes every possible cause.</p>'+(phase===1?'<div class="callout info"><strong>Relevant structure: '+esc(target.name)+'</strong>'+esc(target.func)+'</div>':'')+'</section><section class="card"><h2>'+(isIdentification?'Which structure is most directly involved?':'What is the most reasonable prediction?')+'</h2>'+choiceButtons(opts,'cellchallenge-choice',s.answer,correct,s.answer!==null)+
 (s.answer!==null?boxFeedback(s.answer===correct?'good':'bad',s.answer===correct?'Correct!':'Review the function',isIdentification?target.name+': '+target.func:c.explanation)+'<button id="cellchallenge-next" class="primary">'+(isIdentification?'Predict consequence':'Continue')+'</button>':'')+'</section></div>');
 bind('[data-cellchallenge-choice]',e=>{if(s.answer!==null)return;s.answer=e.dataset.cellchallengeChoice;let right=s.answer===correct;s.score+=Number(right);record(labItem(c.id+'-'+phase,'cells'),right);if(isIdentification)s.firstScore=Number(right);else s.results.push({name:target.name,score:s.firstScore+Number(right),explanation:c.explanation});renderCellChallenge()});
 handler('cellchallenge-next','click',()=>{if(s.answer===null)return;s.answer=null;if(isIdentification){s.phase=1}else{s.phase=0;s.index++;s.predChoices=null;s.targets=shuffled(cellTargets);if(s.index===s.items.length)complete('cellchallenge')}renderCellChallenge()});
}
function startCase(id){
 const c=byId(available(L.cases),id)??available(L.cases)[0];
 transient.file={id:c.id,i:0,answers:[],score:0,done:false,draft:'',unit:'',choices:c.checks.map(q=>q.type==='mcq'?choicesFrom(q.options,q.answer):shuffled([...new Set([q.unit,'mg/dL','beats/min','count','percentage points','model units'])]))};
}
function renderCaseFile(){
 if(!transient.file)startCase();
 const s=transient.file,c=byId(L.cases,s.id),q=c.checks[s.i],a=s.answers[s.i];
 let chartPanel=c.datasets.map(id=>{const d=labDataset(id);return '<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>'}).join('');
 const head=pageHead('Think like a scientist','Homeostasis Case Files','Read the evidence, calculate a comparison, connect it to biology, then choose the strongest justified conclusion.')+
 '<div class="toolbar"><label for="file-select">Investigation</label><select id="file-select">'+options(available(L.cases),c.id)+'</select><button id="file-reset">Start over</button></div><p class="lead">'+esc(c.intro)+'</p>';
 if(s.done||!q){setMain(head+'<div class="card"><div class="statbig">'+s.score+' / '+c.checks.length+'</div><h2>Investigation debrief</h2><ul class="result-list">'+c.checks.map((q,i)=>'<li><strong>'+esc(q.prompt)+'</strong><span class="score">'+(s.answers[i]?.correct?'Correct':'Review')+'</span><p>'+esc(q.explanation)+'</p></li>').join('')+'</ul><div class="row"><button id="file-next-case" class="primary">Next case</button><a class="btn" href="#cer">Write a CER</a></div></div>');}
 else{
 let input=q.type==='mcq'?choiceButtons(s.choices[s.i],'file-choice',a?.value,String(q.answer),!!a):
 '<div class="field"><label for="file-number">Value</label><input id="file-number" type="number" step="any" value="'+esc(s.draft)+'" '+(a?'disabled':'')+'></div><div class="field"><label for="file-unit">Units</label><select id="file-unit" '+(a?'disabled':'')+'><option value="">Choose unit</option>'+s.choices[s.i].map(u=>'<option value="'+esc(u)+'" '+selected(s.unit,u)+'>'+esc(u)+'</option>').join('')+'</select></div>'+(!a?'<button id="file-check" class="primary">Check answer</button>':'');
 setMain(head+'<div class="workspace"><div class="lab-chart-stack">'+chartPanel+'</div><section class="card"><div class="counter">Evidence task '+(s.i+1)+' / '+c.checks.length+'</div><div class="progressbar"><i style="width:'+100*s.i/c.checks.length+'%"></i></div><h2>'+esc(q.prompt)+'</h2>'+input+'<div id="file-message"></div>'+(a?boxFeedback(a.correct?'good':'bad',a.correct?'Correct!':'Review the evidence',q.explanation)+'<button id="file-next" class="primary">'+(s.i===c.checks.length-1?'See debrief':'Next task')+'</button>':'')+'<p class="footer-note">All values are fictional classroom model data.</p></section></div>');
 }
 handler('file-select','change',e=>{startCase(e.target.value);renderCaseFile()});handler('file-reset','click',()=>{startCase(c.id);renderCaseFile()});
 function submit(value,unit){if(a||s.done)return;let correct;
 if(q.type==='numeric'){if(!String(value).trim()||!unit){$('#file-message').innerHTML=boxFeedback('info','Complete both fields','Enter a number and choose its unit.');return}correct=Number.isFinite(Number(value))&&Math.abs(Number(value)-q.answer)<1e-7&&unit===q.unit;}else correct=value===String(q.answer);
 s.answers[s.i]={value,unit,correct};s.score+=Number(correct);record(labItem(c.id+'-'+q.id,q.objective),correct);renderCaseFile();}
 bind('[data-file-choice]',e=>submit(e.dataset.fileChoice));handler('file-number','input',e=>s.draft=e.target.value);handler('file-unit','change',e=>s.unit=e.target.value);handler('file-check','click',()=>submit(s.draft,s.unit));
 handler('file-next','click',()=>{if(!a)return;s.i++;s.draft='';s.unit='';if(s.i===c.checks.length){s.done=true;complete('casefiles')}renderCaseFile()});
 handler('file-next-case','click',()=>{const all=available(L.cases),i=all.findIndex(x=>x.id===c.id);startCase(all[(i+1)%all.length].id);renderCaseFile()});
}
// Match terms with definitions; matched cards remain visibly anchored and disabled.
function startMatch(topic='all',size=6){
 const used=new Set(),pool=shuffled(available(D.vocabulary).filter(x=>topic==='all'||x.objective===topic)).filter(x=>{let k=x.definition.trim().toLowerCase();if(used.has(k))return false;used.add(k);return true;}).slice(0,size);
 transient.match={topic,size,terms:shuffled(pool),defs:shuffled(pool),active:null,matched:[],attempts:0,errors:[],feedback:null,done:false};
}
function renderMatch(){
 if(!transient.match)startMatch();
 const s=transient.match,matched=s.matched,topics=[...new Set(available(D.vocabulary).map(x=>x.objective))];
 function buttons(rows,side){return '<div class="match-column">'+rows.map(x=>{let fixed=matched.includes(x.id);return '<button data-match-'+side+'="'+esc(x.id)+'" class="option '+(fixed?'correct':side==='term'&&s.active===x.id?'selected':'')+'" '+(fixed?'disabled':'')+'>'+esc(side==='term'?x.term:x.definition)+(fixed?' <span aria-label="matched">✓</span>':'')+'</button>'}).join('')+'</div>';}
 setMain(pageHead('Study','Vocabulary Match','Choose a term, then its matching definition. Focus on accurate relationships, not speed.')+
 '<div class="toolbar"><label for="match-topic">Topic</label><select id="match-topic"><option value="all" '+selected(s.topic,'all')+'>All topics</option>'+topics.map(t=>'<option value="'+esc(t)+'" '+selected(s.topic,t)+'>'+esc(objectiveNames[t]??t)+'</option>').join('')+'</select><label for="match-size">Round size</label><select id="match-size">'+[4,6,8].map(n=>'<option value="'+n+'" '+selected(s.size,n)+'>'+n+' pairs</option>').join('')+'</select><button id="match-reset">New round</button></div>'+
 '<div class="card"><div class="row between"><strong>'+matched.length+' / '+s.terms.length+' pairs matched</strong><span class="small muted">'+s.attempts+' attempts</span></div><div class="progressbar"><i style="width:'+100*matched.length/Math.max(1,s.terms.length)+'%"></i></div>'+
 (s.feedback?boxFeedback(s.feedback.right?'good':'bad',s.feedback.right?'Matched!':'Not quite',s.feedback.text):'<p class="small muted">Choose any term to begin.</p>')+
 (s.done?'<div class="callout"><strong>Round complete</strong>Review confused terms or start another round.</div>':'')+
 '<div class="match-grid"><section><h2>Terms</h2>'+buttons(s.terms,'term')+'</section><section><h2>Definitions</h2>'+buttons(s.defs,'def')+'</section></div></div>');
 handler('match-topic','change',e=>{startMatch(e.target.value,s.size);renderMatch()});handler('match-size','change',e=>{startMatch(s.topic,+e.target.value);renderMatch()});handler('match-reset','click',()=>{startMatch(s.topic,s.size);renderMatch()});
 bind('[data-match-term]',e=>{if(matched.includes(e.dataset.matchTerm))return;s.active=e.dataset.matchTerm;s.feedback=null;renderMatch()});
 bind('[data-match-def]',e=>{if(!s.active){s.feedback={right:false,text:'Choose an unmatched term first.'};renderMatch();return}const term=byId(s.terms,s.active),def=byId(s.defs,e.dataset.matchDef);if(matched.includes(def.id))return;
 let right=term.id===def.id;s.attempts++;record({id:'match-'+term.id,objective:term.objective,difficulty:'recall'},right);if(right){matched.push(term.id);s.feedback={right,text:term.term+': '+term.definition};s.active=null;if(matched.length===s.terms.length&&!s.done){s.done=true;complete('match');}}else{s.errors.push(term.id);s.feedback={right:false,text:'That definition describes '+def.term+'. Try another definition for '+term.term+'.'}}renderMatch()});
}
function renderAdaptive(){
 const pool=practicePool(),p=progress(),rank=rankReviewObjectives(pool,p);
 const recommended=rank.slice(0,3),modeLabels=['New','Learning','Familiar','Mastered'];
 const labRoutes={data:'graph',cells:'cellchallenge',systems:'team',organization:'sequence',glucose:'glucose',feedback:'feedback',homeostasis:'control',cer:'cer',respiration:'team',cases:'casefiles'};
 let s=transient.adaptive??={count:10};
 setMain(pageHead('Study','Your next review','Build a targeted review session from your practice history. The plan prioritizes less-practiced and lower-mastery concepts and includes mixed review.')+
 '<div class="workspace"><section class="card"><h2>Suggested focus</h2><p class="small muted">'+(p.attempts?'Based on your recorded practice on this device.':'No practice history yet. Start with the student-requested priority topics, then adapt as you answer.')+'</p>'+
 '<div class="recommendation-list">'+recommended.map((r,i)=>'<article class="recommendation"><div class="row between"><h3>'+esc(objectiveNames[r.id]??r.id)+'</h3><span class="small muted">'+modeLabels[r.level]+'</span></div><div class="scorebar"><i style="width:'+100*r.level/3+'%"></i></div><p class="small">'+(r.attempts?r.attempts+' scored attempts · '+Math.round(100*r.accuracy)+'% correct overall':'Not practiced yet')+(r.misses?' · '+r.misses+' bank questions to revisit':'')+'</p><a class="btn smallbtn" href="#'+(labRoutes[r.id]??'practice')+'">Review activity</a></article>').join('')+'</div></section><section class="card"><h2>Create a targeted session</h2><p>Questions emphasize the suggested focus areas while retaining practice in other topics. Every answer receives immediate feedback.</p><div class="field"><label for="adaptive-count">Number of questions</label><select id="adaptive-count">'+[5,10,20].map(n=>'<option value="'+n+'" '+selected(s.count,n)+'>'+n+' questions</option>').join('')+'</select></div><button id="adaptive-start" class="primary">Start targeted review</button><p class="footer-note">Recommendations use practice history, not your school grade or a prediction of the final exam.</p><hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><h3>Prefer a fresh baseline?</h3><p class="small muted">Take the diagnostic, with five questions from each of the three priority pathways.</p><button id="adaptive-diagnostic">Start diagnostic</button></section></div>'+
 '<section class="card section"><h2>All available themes</h2><div class="objective-list">'+rank.map(r=>'<div class="objective"><div class="row between"><strong>'+esc(objectiveNames[r.id]??r.id)+'</strong><span class="small muted">'+modeLabels[r.level]+'</span></div><div class="scorebar"><i style="width:'+100*r.level/3+'%"></i></div></div>').join('')+'</div></section>');
 handler('adaptive-count','change',e=>{s.count=+e.target.value});
 handler('adaptive-start','click',()=>{startPractice('adaptive','all',s.count);location.hash='practice'});
 handler('adaptive-diagnostic','click',()=>{startPractice('diagnostic');location.hash='practice'});
}

const W=D['exam-workshop'];
function beginClassification(size=12,filter='all'){
 let all=available(W.classification);
 let pool=filter==='all'?shuffled(all).slice(0,size):shuffled([...shuffled(all.filter(x=>x.answer===filter)).slice(0,Math.ceil(size/2)),...shuffled(all.filter(x=>x.answer!==filter)).slice(0,size-Math.min(Math.ceil(size/2),all.filter(x=>x.answer===filter).length))]);
 transient.classify={size,filter,items:pool,index:0,answer:null,score:0,results:[]};
}
function renderClassification(){
 if(!transient.classify)beginClassification();
 const s=transient.classify,q=s.items[s.index];
 let head=pageHead('From cell to system','Levels Classification','Sort each biological example into its level of organization. A cell is the smallest living unit; internal structures can be smaller.')+
 '<div class="toolbar"><label for="classify-topic">Level focus</label><select id="classify-topic"><option value="all" '+selected(s.filter,'all')+'>All levels</option>'+W.levels.map(x=>'<option value="'+esc(x)+'" '+selected(x,s.filter)+'>'+esc(x)+'</option>').join('')+'</select><label for="classify-size">Round</label><select id="classify-size">'+[6,12,24,36].map(n=>'<option value="'+n+'" '+selected(n,s.size)+'>'+n+' examples</option>').join('')+'</select><button id="classify-reset">New round</button></div>';
 if(!q){setMain(head+'<section class="card"><div class="statbig">'+s.score+' / '+s.items.length+'</div><h2>Classification complete</h2><ul class="result-list">'+s.results.filter(r=>!r.correct).map(r=>'<li><strong>'+esc(r.item.example)+'</strong><p>Correct level: '+esc(r.item.answer)+'. '+esc(r.item.explanation)+'</p></li>').join('')+'</ul><button id="classify-reset2" class="primary">Try again</button> <a href="#sequence" class="btn">Practice arranging levels</a></section>');}
 else setMain(head+'<div class="workspace equal"><section class="card"><div class="counter">Example '+(s.index+1)+' / '+s.items.length+'</div><div class="progressbar"><i style="width:'+100*s.index/s.items.length+'%"></i></div><p class="label">Classify this example</p><div class="statement">'+esc(q.example)+'</div>'+(s.answer!==null?boxFeedback(s.answer===q.answer?'good':'bad',s.answer===q.answer?'Correct!':'Correct level: '+q.answer,q.explanation)+'<button id="classify-next" class="primary">Continue</button>':'')+'</section><section class="card"><h2>Which level?</h2>'+choiceButtons(W.levels.map(x=>({id:x,text:x})),'classify-choice',s.answer,q.answer,s.answer!==null)+'</section></div>');
 const reset=()=>{beginClassification(s.size,s.filter);renderClassification()};
 handler('classify-topic','change',e=>{beginClassification(s.size,e.target.value);renderClassification()});handler('classify-size','change',e=>{beginClassification(+e.target.value,s.filter);renderClassification()});handler('classify-reset','click',reset);handler('classify-reset2','click',reset);
 bind('[data-classify-choice]',e=>{if(s.answer!==null)return;s.answer=e.dataset.classifyChoice;let correct=s.answer===q.answer;s.score+=Number(correct);s.results.push({item:q,correct});record({id:q.id,objective:'organization',difficulty:'apply'},correct);renderClassification()});
 handler('classify-next','click',()=>{if(s.answer===null)return;s.index++;s.answer=null;if(s.index===s.items.length)complete('classify');renderClassification()});
}
function beginRepair(id){
 const c=byId(available(W.repairs),id)??available(W.repairs)[0];
 transient.repair={id:c.id,phase:0,answers:[],score:0,done:false,choices:[shuffled(['Stimulus','Sensor','Control center','Effector','Response'].map(x=>({id:x,text:x}))),choicesFrom(c.repairs),choicesFrom(c.prediction)]};
}
function renderRepair(){
 if(!transient.repair)beginRepair();
 const s=transient.repair,c=byId(W.repairs,s.id),q=s.phase,ans=s.answers[q],right=q===0?c.role:'0';
 const captions=['Locate the issue indicated by the evidence','Choose the best repair to the model','Predict the outcome if the repair works'];
 const labels=['Stimulus','Sensor','Control center','Effector','Response'];
 const head=pageHead('Maintain the balance','Feedback Troubleshooter','Use an observation and the model diagram to locate a faulty or mislabeled step, repair the model, and predict the consequence.')+
 '<div class="toolbar"><label for="repair-select">Scenario</label><select id="repair-select">'+options(available(W.repairs),s.id)+'</select><button id="repair-reset">Start over</button></div>';
 const diagram='<section class="card"><h2>'+esc(c.title)+'</h2><p>'+esc(c.evidence)+'</p><div class="process-track">'+c.loop.map((text,i)=>'<div class="process-node '+(s.answers.length>0&&labels[i]===c.role?'fault-highlight':'')+'"><strong>'+esc(labels[i])+'</strong><small>'+esc(text.split(': ').slice(1).join(': '))+'</small></div>'+(i<4?'<span class="process-arrow" aria-hidden="true">↓</span>':'')).join('')+'</div></section>';
 if(s.done){setMain(head+'<div class="workspace equal">'+diagram+'<div class="card"><div class="statbig">'+s.score+' / 3</div><h2>Model debrief</h2><p><strong>Issue in the model:</strong> '+esc(c.role)+'</p><p><strong>Repair:</strong> '+esc(c.repairs[0])+'</p><p><strong>Predicted result:</strong> '+esc(c.prediction[0])+'</p>'+boxFeedback('info','Scientific explanation',c.explanation)+'<button id="repair-next-case" class="primary">Next model</button></div></div>');}
 else setMain(head+'<div class="workspace equal">'+diagram+'<section class="card"><div class="counter">Step '+(q+1)+' / 3</div><h2>'+captions[q]+'</h2>'+choiceButtons(s.choices[q],'repair-choice',ans,right,ans!==undefined)+(q>0?'<div class="callout info"><strong>Intended issue: '+esc(c.role)+'</strong>'+esc(q===2?c.repairs[0]:'Use the evidence stated for this fictional model.')+'</div>':'')+(ans!==undefined?boxFeedback(ans===right?'good':'bad',ans===right?'Correct!':'Review the intended model',q===0?'The intended issue is '+c.role+'. '+c.explanation:q===1?c.repairs[0]+'. '+c.explanation:c.prediction[0]+' '+c.explanation)+'<button id="repair-next" class="primary">'+(q===2?'See debrief':'Continue')+'</button>':'')+'</section></div>');
 handler('repair-select','change',e=>{beginRepair(e.target.value);renderRepair()});handler('repair-reset','click',()=>{beginRepair(c.id);renderRepair()});
 bind('[data-repair-choice]',e=>{if(ans!==undefined||s.done)return;let value=e.dataset.repairChoice;s.answers[q]=value;let correct=value===right;s.score+=Number(correct);record({id:c.id+'-'+q,objective:'feedback',difficulty:'analyze'},correct);renderRepair()});
 handler('repair-next','click',()=>{if(ans===undefined)return;if(q===2){s.done=true;complete('repair')}else s.phase++;renderRepair()});
 handler('repair-next-case','click',()=>{const all=available(W.repairs),i=all.findIndex(x=>x.id===c.id);beginRepair(all[(i+1)%all.length].id);renderRepair()});
}
function beginMyths(topic='all',size=10){
 const a=available(W.misconceptions).filter(q=>topic==='all'||q.objective===topic);
 const missing=new Set(progress().missed);
 const pool=shuffled(a).sort((x,y)=>Number(missing.has(y.id+'-truth')||missing.has(y.id+'-reason'))-Number(missing.has(x.id+'-truth')||missing.has(x.id+'-reason'))).slice(0,size);
 transient.myths={topic,size,items:pool,index:0,phase:0,answer:null,score:0,results:[],choices:pool.map(q=>choicesFrom(q.explanations))};
}
function renderMyths(){
 if(!transient.myths)beginMyths();
 const s=transient.myths,q=s.items[s.index],topics=[...new Set(available(W.misconceptions).map(x=>x.objective))];
 let head=pageHead('Study','Misconception Check','Decide whether the statement is scientifically accurate, then select an explanation. Correcting the reasoning matters as much as the initial choice.')+
 '<div class="toolbar"><label for="myth-topic">Topic</label><select id="myth-topic"><option value="all" '+selected(s.topic,'all')+'>All topics</option>'+topics.map(x=>'<option value="'+esc(x)+'" '+selected(s.topic,x)+'>'+esc(objectiveNames[x]??x)+'</option>').join('')+'</select><label for="myth-size">Round</label><select id="myth-size">'+[5,10,20].map(n=>'<option value="'+n+'" '+selected(s.size,n)+'>'+n+' statements</option>').join('')+'</select><button id="myth-reset">New round</button></div>';
 if(!q)setMain(head+'<section class="card"><div class="statbig">'+s.score+' / '+(2*s.items.length)+'</div><h2>Review the reasoning</h2><ul class="result-list">'+s.results.filter(x=>x.score<2).map(r=>'<li><strong>'+esc(r.q.statement)+'</strong><p>'+esc(r.q.explanations[0])+'</p></li>').join('')+'</ul><button id="myth-retry" class="primary">New round</button> <a class="btn" href="#adaptive">Targeted review</a></section>');
 else{
 const phase=s.phase,correct=phase===0?String(q.accurate):'0';
 const opts=phase===0?[{id:'true',text:'Accurate'},{id:'false',text:'Needs correction'}]:s.choices[s.index];
 setMain(head+'<div class="workspace equal"><section class="card"><div class="counter">Statement '+(s.index+1)+' / '+s.items.length+'</div><div class="statement">'+esc(q.statement)+'</div>'+(phase===1?'<div class="callout info"><strong>'+(q.accurate?'Accurate statement':'Statement needs correction')+'</strong>Select the explanation that best supports or corrects it.</div>':'')+'</section><section class="card"><h2>'+(phase===0?'Is the statement accurate?':'Which explanation is scientifically strongest?')+'</h2>'+choiceButtons(opts,'myth-choice',s.answer,correct,s.answer!==null)+(s.answer!==null?boxFeedback(s.answer===correct?'good':'bad',s.answer===correct?'Correct!':'Review the statement',phase===0?(q.accurate?'The statement is accurate. Explain why next.':'The statement needs a correction. Explain why next.'):q.explanations[0])+'<button id="myth-next" class="primary">'+(phase===0?'Explain':'Continue')+'</button>':'')+'</section></div>');
 bind('[data-myth-choice]',e=>{if(s.answer!==null)return;s.answer=e.dataset.mythChoice;let right=s.answer===correct;s.score+=Number(right);record({id:q.id+(phase===0?'-truth':'-reason'),objective:q.objective,difficulty:phase===0?'recall':'analyze'},right);if(phase===0)s.firstScore=Number(right);else s.results.push({q,score:s.firstScore+Number(right)});renderMyths()});
 handler('myth-next','click',()=>{if(s.answer===null)return;s.answer=null;if(phase===0)s.phase=1;else{s.phase=0;s.index++;if(s.index===s.items.length)complete('myths')}renderMyths()});
 }
 const reset=()=>{beginMyths(s.topic,s.size);renderMyths()};handler('myth-topic','change',e=>{beginMyths(e.target.value,s.size);renderMyths()});handler('myth-size','change',e=>{beginMyths(s.topic,+e.target.value);renderMyths()});handler('myth-reset','click',reset);handler('myth-retry','click',reset);
}
const examSections=['Core concepts','Cells and organization','Data and evidence','Homeostasis application'];
function buildWorkshopExam(){
 const Q=available(D.questions),Graph=available(D['graph-questions']),items=[];
 const add=(data,section)=>items.push({...data,section});
 function concept(q){return {id:q.id,sourceId:q.id,objective:q.objective,difficulty:q.difficulty,format:'choice',prompt:q.prompt,choices:shuffled(q.options),correct:q.correctOptionId,explanation:q.explanation}}
 // Equal first-section sampling across the student's concept priorities.
 for(const objectives of [['cells'],['organization','systems'],['homeostasis','feedback','glucose']])for(const q of shuffled(Q.filter(x=>objectives.includes(x.objective))).slice(0,2))add(concept(q),0);
 for(const q of shuffled(available(W.classification)).slice(0,3))add({id:'exam-'+q.id,sourceId:q.id,objective:'organization',difficulty:'apply',format:'choice',prompt:'Classify the biological example: '+q.example,choices:shuffled(W.levels.map(x=>({id:x,text:x}))),correct:q.answer,explanation:q.explanation},1);
 const seq=shuffled(available(D.sequences).filter(q=>q.direction==='smallest-to-largest'))[0],reverse=Math.random()<.5,expected=reverse?[...seq.items].reverse():seq.items;
 add({id:'exam-'+seq.id,sourceId:seq.id+'-'+(reverse?'largest-to-smallest':'smallest-to-largest'),objective:'organization',difficulty:'apply',format:'order',prompt:'Arrange this biological sequence from '+(reverse?'largest to smallest':'smallest to largest')+'.',choices:shuffled(seq.items.map(x=>({id:x,text:x}))),correct:expected,explanation:seq.note},1);
 const numerical=shuffled(Graph.filter(q=>q.format==='numeric'));const chosen=[],seen=new Set();
 for(const q of numerical)if(!seen.has(q.datasetId)&&chosen.length<3){chosen.push(q);seen.add(q.datasetId)}
 for(const q of numerical)if(chosen.length<3&&!chosen.some(x=>x.id===q.id))chosen.push(q);
 for(const q of chosen){const d=dataset(q.datasetId);add({id:q.id,sourceId:q.id,objective:'data',difficulty:q.difficulty,format:'numeric',prompt:q.prompt,correct:q.answer,unit:q.unit,tolerance:q.tolerance??0,units:shuffled([...new Set([q.unit,d.yUnit,d.xUnit,'mg/dL','percentage points','%','min','count'].filter(Boolean).filter(x=>x!=='category'))]),explanation:q.explanation,datasets:[q.datasetId]},2);}
 const cat=shuffled(Graph.filter(q=>q.format==='categorical'))[0];
 add({id:cat.id,sourceId:cat.id,objective:'data',difficulty:cat.difficulty,format:'choice',prompt:cat.prompt,choices:shuffled(graphChoices(cat,dataset(cat.datasetId)).map(x=>({id:String(x),text:String(x)}))),correct:String(cat.answer),explanation:cat.explanation,datasets:[cat.datasetId]},2);
 const ev=shuffled(available(D['evidence-sorter']))[0];
 add({id:ev.id,sourceId:ev.id,objective:'data',difficulty:'apply',format:'choice',prompt:'Classify this statement: '+ev.statement,choices:shuffled(cats.map(x=>({id:x.id,text:x.title}))),correct:ev.category,explanation:ev.explanation},2);
 const repairs=shuffled(available(W.repairs)).slice(0,3);
 repairs.forEach((r,i)=>{
  const phase=i,correct=phase===0?r.role:'0',choices=phase===0?shuffled(['Stimulus','Sensor','Control center','Effector','Response'].map(x=>({id:x,text:x}))):choicesFrom(phase===1?r.repairs:r.prediction);
  add({id:r.id+'-exam-'+phase,sourceId:r.id+'-'+phase,objective:'feedback',difficulty:'analyze',format:'choice',prompt:phase===0?'Which role is the intended issue?':phase===1?'Which change best repairs the model?':'Which consequence is most strongly supported?',context:r.evidence+(phase===2?' Assume the intended repair: '+r.repairs[0]+'.':''),loop:r.loop,choices,correct,explanation:r.explanation+' '+(phase===1?r.repairs[0]:phase===2?r.prediction[0]:'Intended issue: '+r.role+'.')},3);
 });
 const scene=shuffled(available(L.cases))[0],check=scene.checks.find(q=>q.objective==='homeostasis'||q.objective==='glucose'||q.objective==='systems'||q.objective==='cells'||q.objective==='feedback')??scene.checks.find(q=>q.type==='mcq');
 add({id:'exam-'+scene.id+'-'+check.id,sourceId:'lab-'+scene.id+'-'+check.id,objective:check.objective,difficulty:'analyze',format:'choice',prompt:check.prompt,context:scene.intro,datasets:scene.datasets,choices:choicesFrom(check.options),correct:String(check.answer),explanation:check.explanation},3);
 const cer=shuffled(available(D['cer-cases']))[0];
 add({id:'exam-'+cer.id,objective:'cer',format:'written',prompt:cer.question,datasets:cer.datasets,model:{claim:cer.claim,evidence:cer.evidence,reasoning:cer.reasoning,rubric:cer.rubric}},3);
 return items;
}
function startWorkshopExam(){transient.workshopExam={items:buildWorkshopExam(),answers:{},flags:[],index:0,stage:'running',results:null,selfChecks:[],selfSaved:false};}
function examAnswered(q,a){
 if(q.format==='choice')return typeof a==='string'&&q.choices.some(c=>c.id===a);
 if(q.format==='numeric')return !!a&&String(a.value??'').trim()!==''&&Number.isFinite(Number(a.value))&&q.units.includes(a.unit);
 if(q.format==='order')return Array.isArray(a)&&a.length===q.correct.length&&new Set(a).size===a.length&&a.every(x=>q.choices.some(c=>c.id===x));
 if(q.format==='written')return !!a&&['claim','evidence','reasoning'].every(k=>String(a[k]??'').trim()!=='');
 return false;
}
function checkWorkshopExam(q,a){
 if(q.format==='written')return {correct:null,answered:examAnswered(q,a)};
 if(!examAnswered(q,a))return {correct:false,answered:false};
 if(q.format==='choice')return {correct:q.correct===a,answered:true};
 if(q.format==='numeric')return {correct:Math.abs(Number(a.value)-q.correct)<=q.tolerance&&a.unit===q.unit,answered:true};
 return {correct:q.correct.every((x,i)=>x===a[i]),answered:true};
}
function workshopAnswerText(q,a,expected=false){
 if(q.format==='choice'){const id=expected?q.correct:a;return q.choices.find(x=>x.id===id)?.text??'Not answered';}
 if(q.format==='numeric')return expected?fmt(q.correct)+' '+q.unit:a&&String(a.value??'').trim()?String(a.value)+' '+(a.unit||'(unit missing)'):'Not answered';
 if(q.format==='order')return (expected?q.correct:a??[]).join(' → ')||'Not answered';
 return '';
}
function examQuestionMap(s){
 return '<div class="exam-map">'+examSections.map((title,j)=>'<section><h3>'+esc(title)+'</h3><div class="exam-map-buttons">'+s.items.map((q,i)=>q.section===j?'<button data-exam-jump="'+i+'" class="exam-num '+(examAnswered(q,s.answers[q.id])?'answered ':'')+(s.flags.includes(q.id)?'flagged ':'')+(s.index===i&&s.stage==='running'?'selected':'')+'" aria-label="Question '+(i+1)+', '+(examAnswered(q,s.answers[q.id])?'answered':'not complete')+(s.flags.includes(q.id)?', marked for review':'')+'">'+(i+1)+(s.flags.includes(q.id)?' ⚑':'')+'</button>':'').join('')+'</div></section>').join('')+'</div>';
}
function examCharts(q){return (q.datasets??[]).map(id=>{let d=labDataset(id);return '<section class="card"><h3>'+esc(d.title)+'</h3><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>'}).join('');}
function renderWorkshopExam(){
 let s=transient.workshopExam;
 const head=pageHead('Study','Practice Final Workshop','An original, untimed Unit 4 review—not a reproduction or prediction of the actual final examination.');
 if(!s){
  setMain(head+'<div class="workspace equal"><section class="card"><h2>20-task practice session</h2><ul class="teach"><li>6 core concept questions</li><li>4 cells and organization tasks</li><li>5 graph and evidence tasks</li><li>5 homeostasis application tasks, including a written CER</li></ul><p>There are 19 automatically scored tasks and one separate written self-check. No feedback or correct answers appear until you submit. You can change answers and flag questions for later review.</p><button id="workshop-start" class="primary">Start practice final</button></section><section class="card"><h2>Before you begin</h2><p>Take your time. Use the supplied charts and accessible tables, include the appropriate units, and answer the written task in your own words.</p><p class="small muted">Drafts remain in this tab while you navigate activities, but refreshing, switching levels or closing the tab clears the draft. Completed scored attempts contribute to local study progress.</p></section></div>');
  handler('workshop-start','click',()=>{startWorkshopExam();renderWorkshopExam()});return;
 }
 function jump(i){s.index=Math.max(0,Math.min(s.items.length-1,i));s.stage='running';renderWorkshopExam();}
 function mapEvents(){bind('[data-exam-jump]',e=>jump(+e.dataset.examJump));}
 if(s.stage==='review'){
  const blanks=s.items.filter(q=>q.format!=='written'&&!examAnswered(q,s.answers[q.id])).length,writing=s.items.find(q=>q.format==='written');
  setMain(head+'<div class="workspace equal"><section class="card"><h2>Review before submitting</h2><p>'+((s.items.length-1)-blanks)+' of '+(s.items.length-1)+' scored tasks answered.</p><p>'+(examAnswered(writing,s.answers[writing.id])?'Written response is complete.':'Written response is incomplete.')+'</p><p>'+s.flags.length+' marked for review.</p>'+examQuestionMap(s)+'<p class="small muted">You can return to any task. Unanswered scored tasks count as zero in this practice-final total but are not recorded as incorrect practice attempts.</p></section><section class="card"><h2>Ready to see feedback?</h2>'+(blanks?boxFeedback('info','Some tasks are unanswered',blanks+' scored task(s) will remain unanswered in the results.'):'<div class="callout"><strong>Every scored task answered</strong>You may still revise answers before submitting.</div>')+'<div class="row"><button id="workshop-return">Return to questions</button><button id="workshop-submit" class="primary">Submit practice final</button></div></section></div>');
  mapEvents();handler('workshop-return','click',()=>jump(s.index));handler('workshop-submit','click',()=>{
   if(s.stage!=='review')return;
   s.results=s.items.map(q=>checkWorkshopExam(q,s.answers[q.id]));
   for(let i=0;i<s.items.length;i++){let q=s.items[i],r=s.results[i];if(q.format!=='written'&&r.answered)record({id:q.sourceId??q.id,objective:q.objective,difficulty:q.difficulty??'apply'},r.correct);}
   const p=progress(),scored=s.results.filter(r=>r.correct!==null);
   p.workshopResults??=[];p.workshopResults.push({date:new Date().toISOString(),correct:scored.filter(r=>r.correct).length,total:scored.length,answered:scored.filter(r=>r.answered).length});p.workshopResults=p.workshopResults.slice(-20);
   complete('workshop');s.stage='results';renderWorkshopExam();
  });return;
 }
 if(s.stage==='results'){
  const scored=s.results.filter(r=>r.correct!==null),correct=scored.filter(r=>r.correct).length,answered=scored.filter(r=>r.answered).length,writing=s.items.find(q=>q.format==='written'),a=s.answers[writing.id]??{},model=writing.model;
  const breakdown=examSections.map((title,j)=>{const rr=s.items.map((q,i)=>q.section===j&&q.format!=='written'?s.results[i]:null).filter(Boolean);return '<div class="objective"><div class="row between"><strong>'+esc(title)+'</strong><span>'+rr.filter(r=>r.correct).length+' / '+rr.length+'</span></div><div class="scorebar"><i style="width:'+100*rr.filter(r=>r.correct).length/Math.max(1,rr.length)+'%"></i></div></div>'}).join('');
  setMain(head+'<div class="workspace equal"><section class="card"><div class="statbig">'+correct+' / '+scored.length+'</div><h2>Scored practice tasks</h2><p>'+answered+' answered · '+(scored.length-answered)+' unanswered · Written CER reported separately.</p><div class="row"><a class="btn primary" href="#adaptive">Target weak topics</a><button id="workshop-again">New practice final</button></div></section><section class="card"><h2>Section breakdown</h2>'+breakdown+'</section></div>'+
  '<section class="card section"><h2>Review every scored task</h2>'+s.items.map((q,i)=>{const r=s.results[i];if(q.format==='written')return '';return '<details class="exam-result"><summary><span class="'+(r.correct?'result-good':r.answered?'result-wrong':'muted')+'">'+(r.correct?'Correct':r.answered?'Review':'Unanswered')+'</span> · '+(i+1)+'. '+esc(q.prompt)+'</summary><div class="section">'+(q.context?'<p>'+esc(q.context)+'</p>':'')+examCharts(q)+'<p><strong>Your response:</strong> '+esc(workshopAnswerText(q,s.answers[q.id]))+'</p><p><strong>Expected:</strong> '+esc(workshopAnswerText(q,null,true))+'</p><p>'+esc(q.explanation)+'</p></div></details>'}).join('')+'</section>'+
  '<section class="card section"><h2>Written CER self-check</h2><p>'+esc(writing.prompt)+'</p>'+examCharts(writing)+'<div class="grid two"><div><h3>Your response</h3>'+['claim','evidence','reasoning'].map(k=>'<p><strong>'+k[0].toUpperCase()+k.slice(1)+':</strong> '+esc(a[k]||'Not written')+'</p>').join('')+'</div><div><h3>Model explanation</h3><p><strong>Claim:</strong> '+esc(model.claim)+'</p><p><strong>Evidence:</strong></p><ul>'+model.evidence.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p><strong>Reasoning:</strong> '+esc(model.reasoning)+'</p></div></div><p class="small muted">Check only the elements present in your own written response. Self-checks are not automatically scored.</p>'+model.rubric.map((r,i)=>'<label class="check-row"><input type="checkbox" data-workshop-rubric="'+i+'" '+(s.selfChecks.includes(i)?'checked':'')+' '+(s.selfSaved?'disabled':'')+'>'+esc(r)+'</label>').join('')+'<button id="workshop-save-self" class="primary" '+(s.selfSaved?'disabled':'')+'>'+(s.selfSaved?'Self-check saved':'Save self-check')+'</button></section>');
  bind('[data-workshop-rubric]',e=>{let i=+e.dataset.workshopRubric;s.selfChecks=e.checked?[...new Set([...s.selfChecks,i])]:s.selfChecks.filter(x=>x!==i)},'change');
  handler('workshop-save-self','click',()=>{if(s.selfSaved)return;s.selfSaved=true;let p=progress();p.workshopSelf={checked:s.selfChecks.length,total:model.rubric.length};save();renderWorkshopExam()});
  handler('workshop-again','click',()=>{startWorkshopExam();renderWorkshopExam()});return;
 }
 const q=s.items[s.index],a=s.answers[q.id],flagged=s.flags.includes(q.id);
 let input='';
 if(q.format==='choice')input='<div class="quiz-options">'+q.choices.map(x=>'<button data-exam-choice="'+esc(x.id)+'" class="option '+(a===x.id?'selected':'')+'" aria-pressed="'+(a===x.id)+'">'+esc(x.text)+'</button>').join('')+'</div>';
 else if(q.format==='numeric')input='<div class="field"><label for="exam-number">Numeric value</label><input id="exam-number" type="number" step="any" value="'+esc(a?.value??'')+'"></div><div class="field"><label for="exam-unit">Units</label><select id="exam-unit"><option value="">Choose unit</option>'+q.units.map(u=>'<option value="'+esc(u)+'" '+selected(a?.unit,u)+'>'+esc(u)+'</option>').join('')+'</select></div>';
 else if(q.format==='order'){let placed=Array.isArray(a)?a:[];input='<h3>Available items</h3><div class="choice-list">'+q.choices.filter(x=>!placed.includes(x.id)).map(x=>'<button data-exam-order="'+esc(x.id)+'">'+esc(x.text)+'</button>').join('')+'</div><h3>Your ordering</h3><div class="slot-list">'+q.correct.map((_,i)=>'<div class="slot"><span class="slot-name">'+(i+1)+'</span>'+esc(placed[i]??'Choose an item')+'</div>').join('')+'</div><div class="row"><button id="exam-undo" '+(!placed.length?'disabled':'')+'>Undo last</button><button id="exam-clear">Clear order</button></div>';}
 else input=['claim','evidence','reasoning'].map(k=>'<div class="field"><label for="exam-'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</label><textarea id="exam-'+k+'" placeholder="'+({claim:'Make a claim that answers the question.',evidence:'Support it with measurements, values and units.',reasoning:'Connect the evidence to the biological mechanism.'}[k])+'">'+esc(a?.[k]??'')+'</textarea></div>').join('');
 setMain(head+'<div class="toolbar"><span class="counter">'+esc(examSections[q.section])+' · Task '+(s.index+1)+' / '+s.items.length+'</span><button id="exam-flag" class="'+(flagged?'selected':'')+'" aria-pressed="'+flagged+'">'+(flagged?'Flagged for review':'Flag for review')+'</button><button id="exam-review">Review and submit</button></div><div class="progressbar"><i style="width:'+100*s.items.filter(x=>examAnswered(x,s.answers[x.id])).length/s.items.length+'%"></i></div>'+
 '<div class="exam-layout"><div class="exam-main">'+(q.datasets?.length?'<div class="lab-chart-stack">'+examCharts(q)+'</div>':'')+'<section class="card"><h2>'+esc(q.prompt)+'</h2>'+(q.context?'<p>'+esc(q.context)+'</p>':'')+(q.loop?'<div class="process-track">'+q.loop.map(t=>'<div class="process-node">'+esc(t)+'</div>').join('')+'</div>':'')+input+'<div class="row section"><button id="exam-prev" '+(s.index===0?'disabled':'')+'>Previous</button><button id="exam-next" class="primary">'+(s.index===s.items.length-1?'Review and submit':'Next task')+'</button></div></section></div><aside class="card exam-sidebar"><h2>Question map</h2><p class="small muted">Filled = answered; flag = marked for review.</p>'+examQuestionMap(s)+'</aside></div>');
 bind('[data-exam-choice]',e=>{s.answers[q.id]=e.dataset.examChoice;renderWorkshopExam()});
 for(const [id,key] of [['exam-number','value'],['exam-unit','unit'],['exam-claim','claim'],['exam-evidence','evidence'],['exam-reasoning','reasoning']])handler(id,id==='exam-unit'?'change':'input',e=>{s.answers[q.id]??={};s.answers[q.id][key]=e.target.value;});
 bind('[data-exam-order]',e=>{let placed=s.answers[q.id]??=[];if(!placed.includes(e.dataset.examOrder))placed.push(e.dataset.examOrder);renderWorkshopExam()});
 handler('exam-undo','click',()=>{s.answers[q.id]?.pop();renderWorkshopExam()});handler('exam-clear','click',()=>{s.answers[q.id]=[];renderWorkshopExam()});
 handler('exam-flag','click',()=>{s.flags=flagged?s.flags.filter(x=>x!==q.id):[...s.flags,q.id];renderWorkshopExam()});
 handler('exam-prev','click',()=>jump(s.index-1));handler('exam-next','click',()=>{if(s.index===s.items.length-1){s.stage='review';renderWorkshopExam()}else jump(s.index+1)});
 handler('exam-review','click',()=>{s.stage='review';renderWorkshopExam()});mapEvents();
}

const V=D['visual-assets'];
function assetImage(file,alt,cls='asset-image'){return '<img class="'+esc(cls)+'" src="assets/'+esc(file)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">';}
function galleryState(mode='explore',id){
 const avail=available(V.systems);
 transient.gallery={mode,selected:id??avail[0].id,items:shuffled(avail),index:0,answered:null,score:0,done:false,choices:shuffled(avail.map(x=>({id:x.id,text:x.name}))),roleChoices:null};
}
function renderSystemsGallery(){
 if(!transient.gallery)galleryState();const s=transient.gallery,all=available(V.systems),q=s.mode==='explore'?byId(all,s.selected):s.items[s.index];
 const head=pageHead('From cell to system','Systems Visual Explorer','Connect a body-system picture with its main structures, role, and relationship to homeostasis.')+
 '<div class="tabs">'+[['explore','Explore systems'],['picture','Identify the system'],['function','Match the function']].map(([id,t])=>'<button data-gallery-mode="'+id+'" class="'+(s.mode===id?'active':'')+'">'+t+'</button>').join('')+'</div>';
 if(s.done||!q){setMain(head+'<section class="card"><div class="statbig">'+s.score+' / '+s.items.length+'</div><h2>Round complete</h2><p>Revisit any unfamiliar system or apply the relationships in Systems Teamwork.</p><button id="gallery-restart" class="primary">Try again</button> <a href="#team" class="btn">Systems Teamwork</a></section>');}
 else if(s.mode==='explore'){
  setMain(head+'<div class="system-gallery-grid">'+all.map(x=>'<button data-gallery-select="'+x.id+'" class="system-thumb '+(x.id===q.id?'selected':'')+'" aria-pressed="'+(x.id===q.id)+'">'+assetImage(x.file,'','system-thumbnail')+'<span>'+esc(x.name)+'</span></button>').join('')+'</div><div class="workspace equal"><section class="card"><h2>'+esc(q.name)+'</h2>'+assetImage(q.file,q.alt,'system-hero-image')+'<p class="footer-note">Simplified system overview; does not label every organ or vessel. No required anatomy identification beyond the core review.</p></section><section class="card"><h2>What makes it up?</h2><ul class="teach">'+q.organs.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Primary role</h3><p>'+esc(q.function)+'</p><h3>How it supports other systems and cells</h3><p>'+esc(q.connection)+'</p><a class="btn primary" href="#team">Practice systems teamwork</a></section></div>');
 }else{
  if(!s.roleChoices)s.roleChoices=choicesFrom(q.roleOptions);
  const choices=s.mode==='picture'?s.choices:s.roleChoices,correct=s.mode==='picture'?q.id:'0';
  setMain(head+'<div class="workspace equal"><section class="card"><div class="counter">System '+(s.index+1)+' / '+s.items.length+'</div><h2>'+(s.mode==='picture'?'Which system is highlighted?':esc(q.name))+'</h2>'+assetImage(q.file,q.alt,'system-hero-image')+'</section><section class="card"><h2>'+(s.mode==='picture'?'Choose its name':'Choose the primary function')+'</h2>'+choiceButtons(choices,'gallery-choice',s.answered,correct,s.answered!==null)+
  (s.answered!==null?boxFeedback(s.answered===correct?'good':'bad',s.answered===correct?'Correct!':'Review the system',q.name+': '+q.function)+'<p>'+esc(q.connection)+'</p><button id="gallery-next" class="primary">Continue</button>':'')+'</section></div>');
  bind('[data-gallery-choice]',e=>{if(s.answered!==null)return;s.answered=e.dataset.galleryChoice;let right=s.answered===correct;s.score+=Number(right);record({id:'visual-system-'+q.id+'-'+s.mode,objective:'systems',difficulty:s.mode==='picture'?'recall':'apply'},right);renderSystemsGallery()});
  handler('gallery-next','click',()=>{if(s.answered===null)return;s.index++;s.answered=null;s.roleChoices=null;s.choices=shuffled(all.map(x=>({id:x.id,text:x.name})));if(s.index===s.items.length){s.done=true;complete('systemsgallery')}renderSystemsGallery()});
 }
 bind('[data-gallery-mode]',e=>{galleryState(e.dataset.galleryMode,s.selected);renderSystemsGallery()});
 bind('[data-gallery-select]',e=>{s.selected=e.dataset.gallerySelect;renderSystemsGallery()});
 handler('gallery-restart','click',()=>{galleryState(s.mode);renderSystemsGallery()});
}
function beginVisualEvidence(id){
 const c=byId(available(V.evidence),id)??available(V.evidence)[0];
 transient.visualEvidence={id:c.id,index:0,answers:[],score:0,draft:'',unit:'',done:false,choices:c.tasks.map(q=>q.type==='choice'?choicesFrom(q.choices):shuffled([...new Set([q.unit,'forms','people','groups','µm','mg/dL'])]))};
}
function visualEvidenceFigure(c){
 const description=c.context;
 return '<section class="card"><h2>'+esc(c.title)+'</h2><div class="evidence-image-wrap">'+assetImage(c.file,c.alt,'evidence-image')+(c.markers??[]).map(m=>'<span class="specimen-marker" aria-hidden="true" style="left:'+m.x+'%;top:'+m.y+'%"><b>'+esc(m.id)+'</b></span>').join('')+'</div><p class="small muted">'+esc(description)+'</p>'+
 (c.markers?'<details><summary>Accessible descriptions of marked forms</summary><div class="chart-table"><table><thead><tr><th scope="col">Marker</th><th scope="col">Visible appearance</th></tr></thead><tbody>'+c.markers.map(m=>'<tr><th scope="row">'+m.id+'</th><td>'+esc(m.appearance)+'</td></tr>').join('')+'</tbody></table></div></details>':'')+'</section>';
}
function renderVisualEvidence(){
 if(!transient.visualEvidence)beginVisualEvidence();const s=transient.visualEvidence,c=byId(V.evidence,s.id),q=c.tasks[s.index],a=s.answers[s.index];
 const head=pageHead('Think like a scientist','Visual Evidence Lab','Distinguish what you can see, what you can count, and what you can reasonably infer from original educational illustrations.')+
 '<div class="toolbar"><label for="visual-evidence-select">Illustration</label><select id="visual-evidence-select">'+options(available(V.evidence),c.id)+'</select><button id="visual-evidence-reset">Start over</button></div>';
 if(s.done||!q){
  let d=c.markers?{title:'Counts in the nine selected forms',chartType:'bar',xName:'Observed appearance',xUnit:'category',yName:'Marked forms',yUnit:'count',x:['Pink-red round','Purple lobed'],series:[{label:'Marked forms',values:[c.markers.filter(m=>m.appearance==='Pink-red round form').length,c.markers.filter(m=>m.appearance==='Purple lobed form').length]}]}:null;
  setMain(head+'<div class="workspace">'+visualEvidenceFigure(c)+'<section class="card"><div class="statbig">'+s.score+' / '+c.tasks.length+'</div><h2>Evidence debrief</h2><p>Qualitative observations describe appearances; quantitative evidence reports a count or measurement. A biological explanation is different from the observation itself.</p>'+(d?'<h3>Convert the marked-form counts into a chart</h3>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details><p class="small muted">These counts are of nine deliberately selected model forms, not the entire field or a real blood sample.</p>':'')+'<button id="visual-evidence-next-case" class="primary">Next illustration</button> <a class="btn" href="#graph">Continue to graphs</a></section></div>');
 }else{
  let inputs=q.type==='choice'?choiceButtons(s.choices[s.index],'visual-evidence-choice',a?.value,String(q.answer),!!a):
   '<div class="field"><label for="visual-evidence-number">Count</label><input id="visual-evidence-number" type="number" step="1" min="0" value="'+esc(s.draft)+'" '+(a?'disabled':'')+'></div><div class="field"><label for="visual-evidence-unit">What is counted?</label><select id="visual-evidence-unit" '+(a?'disabled':'')+'><option value="">Choose unit</option>'+s.choices[s.index].map(u=>'<option value="'+esc(u)+'" '+selected(u,s.unit)+'>'+esc(u)+'</option>').join('')+'</select></div>'+(!a?'<button id="visual-evidence-check" class="primary">Check answer</button>':'');
  setMain(head+'<div class="workspace">'+visualEvidenceFigure(c)+'<section class="card"><div class="counter">Task '+(s.index+1)+' / '+c.tasks.length+'</div><div class="progressbar"><i style="width:'+100*s.index/c.tasks.length+'%"></i></div><h2>'+esc(q.prompt)+'</h2>'+inputs+'<div id="visual-evidence-message"></div>'+(a?boxFeedback(a.right?'good':'bad',a.right?'Correct!':'Review the observation',q.explanation)+'<button id="visual-evidence-next" class="primary">Continue</button>':'')+'</section></div>');
  function submit(value,unit){if(a)return;let right=q.type==='choice'?value===String(q.answer):String(value).trim()!==''&&Number(value)===q.answer&&unit===q.unit;
   if(q.type==='numeric'&&(!String(value).trim()||!unit)){$('#visual-evidence-message').innerHTML=boxFeedback('info','Complete both fields','Enter a count and choose what was counted.');return;}
   s.answers[s.index]={value,unit,right};s.score+=Number(right);record({id:'visual-'+c.id+'-'+q.id,objective:'data',difficulty:'apply'},right);renderVisualEvidence();
  }
  bind('[data-visual-evidence-choice]',e=>submit(e.dataset.visualEvidenceChoice));
  handler('visual-evidence-number','input',e=>s.draft=e.target.value);handler('visual-evidence-unit','change',e=>s.unit=e.target.value);
  handler('visual-evidence-check','click',()=>submit(s.draft,s.unit));handler('visual-evidence-next','click',()=>{s.index++;s.draft='';s.unit='';if(s.index===c.tasks.length){s.done=true;complete('visualevidence')}renderVisualEvidence()});
 }
 handler('visual-evidence-select','change',e=>{beginVisualEvidence(e.target.value);renderVisualEvidence()});handler('visual-evidence-reset','click',()=>{beginVisualEvidence(c.id);renderVisualEvidence()});
 handler('visual-evidence-next-case','click',()=>{let a=available(V.evidence);beginVisualEvidence(a[(a.findIndex(x=>x.id===c.id)+1)%a.length].id);renderVisualEvidence()});
}

const G=D['review-games'];
function gameBest(id,score,max){
 const p=progress();p.gameBest??={};const old=p.gameBest[id];if(!old||score>old.score||(score===old.score&&max<old.max))p.gameBest[id]={score,max};save();
}
function gameHeader(title,desc){return pageHead('Game room',title,desc)}
const gameList=[
 {id:'zoomladder',icon:'▲',title:'Zoom Ladder',desc:'Put six pictures in order from organelle to organism, then explain how each level builds on the one before.',priority:'Levels of organization'},
 {id:'membranebalance',icon:'⇄',title:'Membrane Balance',desc:'Choose two exchange gates each turn to keep nutrient-like and waste-like particles in range.',priority:'Homeostasis · cell structures'},
 {id:'controlledcomparison',icon:'⚖',title:'Controlled Comparison',desc:'Pick the two trials that differ in only one factor, then read the bars, do the math and choose a justified inference.',priority:'Graphs and evidence'},
 {id:'reviewboard',icon:'▦',title:'Biology Review Board',desc:'Choose a category and point value. Solve a board of concept, data and application challenges.',priority:'Mixed final review'},
 {id:'linklab',icon:'◇',title:'Concept Link Lab',desc:'Connect three clue cards to each biological concept. Build complete networks of related ideas.',priority:'Cells · systems · feedback'},
 {id:'vault',icon:'▣',title:'Evidence Vault',desc:'Unlock a case by selecting a quantitative measurement, qualitative pattern and supporting mechanism.',priority:'Graph and evidence'},
 {id:'rescue',icon:'⟳',title:'Homeostasis Rescue',desc:'Investigate a faulty regulation model, spend limited action points wisely, then restore balance.',priority:'Homeostasis · feedback'},
 {id:'pointtarget',icon:'◎',title:'Graph Target',desc:'Find the exact point on a plotted classroom model, then read and report its measurement.',priority:'Graph reading · quantities'},
 {id:'storymatch',icon:'∿',title:'Graph Story Match',desc:'Find the graph that matches a qualitative story, then extract quantitative evidence.',priority:'Qualitative vs. quantitative'},
 {id:'biomatrix',icon:'▦',title:'Biology Matrix',desc:'Sort shuffled biological parts into a two-dimensional systems and organization grid.',priority:'Cell · tissue · organ · system'},
 {id:'systemroute',icon:'⇢',title:'System Circuit',desc:'Deliver nutrients, oxygen, wastes or signals through the correct cooperating systems.',priority:'Body systems · homeostasis'},
 {id:'graphrepair',icon:'▤',title:'Graph Repair',desc:'Rebuild a damaged data table using linked numerical clues, then reveal the restored graph.',priority:'Quantitative reasoning'},
 {id:'feedbackpilot',icon:'↕',title:'Feedback Pilot',desc:'Handle eight changing disturbances by selecting abstract responses that oppose deviations.',priority:'Negative feedback · homeostasis'},
 {id:'reporteditor',icon:'✎',title:'Lab Report Editor',desc:'Audit a damaged report against its chart; fix values, units, trends and evidence classifications.',priority:'Qualitative vs. quantitative'},
 {id:'cellinvestigation',icon:'◉',title:'Cell Investigation',desc:'Run model tests, identify a faulty cell part, and explain its function with evidence.',priority:'Cell structures and functions'},
 {id:'cascade',icon:'↪',title:'Cause & Effect Cascade',desc:'Predict the direction of change at each connected biological step and watch consequences propagate.',priority:'Homeostasis · system relationships'},
 {id:'graphjury',icon:'⚖',title:'Graph Jury',desc:'Collect the two relevant observations for a claim, calculate their relationship, then give an evidence verdict.',priority:'Graph comparisons · reasoning'},
 {id:'plotbuilder',icon:'✣',title:'Plot Builder',desc:'Reconstruct a chart directly on its coordinate grid using a data table, axes, and units.',priority:'Graphs · data literacy'}
];
const gameTopics={
 reviewboard:['mixed'],linklab:['cells','homeostasis'],vault:['data','homeostasis'],rescue:['homeostasis'],
 pointtarget:['data'],storymatch:['data'],biomatrix:['cells'],systemroute:['cells','homeostasis'],
 graphrepair:['data'],feedbackpilot:['homeostasis'],reporteditor:['data'],cellinvestigation:['cells'],cascade:['cells','homeostasis'],graphjury:['data'],plotbuilder:['data'],
 zoomladder:['cells'],membranebalance:['homeostasis','cells'],controlledcomparison:['data']
};
const gameFilters=[['all','All games'],['data','Graphs and evidence'],['homeostasis','Homeostasis'],['cells','Cells and systems'],['mixed','Mixed review']];
function renderGames(){
 const p=progress(),filter=transient.gameFilter??'all',shown=gameList.filter(g=>filter==='all'||gameTopics[g.id].includes(filter));
 setMain(gameHeader('Final Review Game Room','Choose a game to practice an exam skill. All games are untimed and replayable.')+
 '<div class="tabs game-filters" role="group" aria-label="Filter games by study goal">'+gameFilters.map(([id,label])=>'<button data-game-filter="'+id+'" class="'+(filter===id?'active':'')+'" aria-pressed="'+(filter===id)+'">'+esc(label)+'</button>').join('')+'</div>'+
 '<div class="game-grid section">'+shown.map(g=>'<a class="card game-tile" href="#'+g.id+'"><span class="game-emblem" aria-hidden="true">'+g.icon+'</span><div><h2>'+esc(g.title)+'</h2><p>'+esc(g.desc)+'</p><p class="small muted">'+esc(g.priority)+'</p></div><span class="btn primary">Play</span></a>').join('')+'</div><section class="section card"><h2>Local game history</h2><div class="result-list">'+gameList.map(g=>'<div class="row between game-history"><strong>'+esc(g.title)+'</strong><span class="small muted">'+(p.completed[g.id]??0)+' completed</span></div>').join('')+'</div><p class="footer-note">Game scores are practice points, not course grades. Revisit missed ideas and use the practice final when you want an assessment-style session.</p></section>');
 bind('[data-game-filter]',e=>{transient.gameFilter=e.dataset.gameFilter;renderGames();$('[data-game-filter="'+transient.gameFilter+'"]',main)?.focus()});
}
// Game 1: original category board. One unique question per point cell.
const boardCategories=[
 {id:'cell',title:'Cell structures',objectives:['cells']},
 {id:'levels',title:'Levels',objectives:['organization']},
 {id:'systems',title:'Body systems',objectives:['systems','respiration']},
 {id:'homeostasis',title:'Homeostasis',objectives:['homeostasis','feedback','glucose']},
 {id:'data',title:'Graph & evidence',objectives:['data','cer']}
];
const tiers=['recall','apply','analyze'];
function boardTileQuestion(category,difficulty,used,level=course){
 const eligible=q=>supportsCourse(q,level)&&category.objectives.includes(q.objective)&&!used.has(q.id);
 let concept=D.questions.filter(eligible),graphs=D['graph-questions'].filter(q=>eligible(q)&&q.format!=='written-self-check');
 // Make data application/analyze tiles genuinely graph-based whenever possible.
 const preferred=(category.id==='data'&&difficulty!=='recall'?graphs:concept).filter(q=>q.difficulty===difficulty);
 let pool=preferred.length?preferred:[...concept,...graphs].filter(q=>q.difficulty===difficulty);
 if(!pool.length)pool=[...concept,...graphs];const q=shuffled(pool)[0];
 if(!q)return null;used.add(q.id);
 const format=q.format==='numeric'?'numeric':'choice';
 const ds=q.datasetId?dataset(q.datasetId):null;
 const choices=format==='choice'?(q.format==='mcq'?shuffled(q.options):shuffled(graphChoices(q,ds).map(x=>({id:String(x),text:String(x)})))):null;
 return {...q,sourceFormat:q.format,format,choices,correct:format==='numeric'?q.answer:q.format==='mcq'?q.correctOptionId:String(q.answer),units:format==='numeric'?shuffled([...new Set([q.unit,ds.yUnit,ds.xUnit,'mg/dL','%','min','percentage points','count'].filter(Boolean).filter(v=>v!=='category'))]):null};
}
function beginReviewBoard(){
 let used=new Set(), tiles=[];
 for(const c of boardCategories)for(let i=0;i<tiers.length;i++){let q=boardTileQuestion(c,tiers[i],used);if(q)tiles.push({id:c.id+'-'+(i+1),category:c.id,points:i+1,difficulty:tiers[i],q,state:'open',response:null});}
 transient.reviewBoard={tiles,active:null,score:0,done:false,partial:false,draft:'',unit:''};
}
function renderReviewBoard(){
 if(!transient.reviewBoard)beginReviewBoard();
 const s=transient.reviewBoard,t=s.tiles.find(x=>x.id===s.active),finished=s.tiles.filter(t=>t.state!=='open').length,maximum=s.tiles.reduce((n,t)=>n+t.points,0);
 const top=gameHeader('Biology Review Board','Choose any category and challenge value. Earn points for correct answers; higher-value questions tend to require more application or analysis.')+
 '<div class="game-score"><div><span>Points</span><strong>'+s.score+' / '+maximum+'</strong></div><div><span>Tiles completed</span><strong>'+finished+' / '+s.tiles.length+'</strong></div><a class="btn ghost" href="#games">Game room</a></div>';
 if(s.done){const best=progress().gameBest?.reviewboard;setMain(top+'<section class="card"><h2>'+(s.partial?'Round ended':'Board complete!')+'</h2><div class="statbig">'+s.score+' points</div><p>'+s.tiles.filter(t=>t.state==='right').length+' correct · '+s.tiles.filter(t=>t.state==='wrong').length+' to review · '+s.tiles.filter(t=>t.state==='skipped'||t.state==='open').length+' skipped/not attempted</p>'+(best?'<p class="small muted">Best finished-board score on this device: '+best.score+' / '+best.max+'</p>':'')+
 '<ul class="result-list">'+s.tiles.filter(t=>t.state==='wrong').map(t=>'<li><strong>'+esc(t.q.prompt)+'</strong><p>'+esc(t.q.explanation)+'</p></li>').join('')+'</ul><button id="board-restart" class="primary">New board</button> <a class="btn" href="#adaptive">Review weaker topics</a></section>');handler('board-restart','click',()=>{beginReviewBoard();renderReviewBoard()});return;}
 if(!t){
  setMain(top+'<section class="card"><h2>Choose a challenge</h2><div class="review-board">'+boardCategories.map(c=>'<section class="review-board-col"><h3>'+esc(c.title)+'</h3>'+s.tiles.filter(t=>t.category===c.id).map(t=>'<button class="review-tile '+t.state+'" data-board-tile="'+esc(t.id)+'" '+(t.state!=='open'?'disabled':'')+' aria-label="'+esc(c.title+', '+t.points+' points, '+t.state)+'"><strong>'+(t.state==='right'?'✓':t.state==='wrong'?'×':t.state==='skipped'?'—':t.points)+'</strong><small>'+(t.state==='open'?['Recall','Apply','Analyze'][t.points-1]:t.state==='right'?'Correct':t.state==='wrong'?'Review':'Skipped')+'</small></button>').join('')+'</section>').join('')+'</div><div class="row section"><button id="board-end" class="ghost">End round early</button><span class="small muted">No time limit. Skip a question if needed.</span></div></section>');
  bind('[data-board-tile]',e=>{let tile=s.tiles.find(t=>t.id===e.dataset.boardTile);if(tile?.state!=='open')return;s.active=tile.id;s.draft='';s.unit='';renderReviewBoard()});handler('board-end','click',()=>{s.done=true;s.partial=true;renderReviewBoard()});return;
 }
 const q=t.q,answered=t.state!=='open',ds=q.datasetId?dataset(q.datasetId):null;
 let input=q.format==='choice'?choiceButtons(q.choices,'board-choice',t.response,q.correct,answered):
 '<div class="field"><label for="board-number">Numeric answer</label><input type="number" id="board-number" step="any" value="'+esc(s.draft)+'" '+(answered?'disabled':'')+'></div><div class="field"><label for="board-unit">Units</label><select id="board-unit" '+(answered?'disabled':'')+'><option value="">Choose unit</option>'+q.units.map(u=>'<option value="'+esc(u)+'" '+selected(s.unit,u)+'>'+esc(u)+'</option>').join('')+'</select></div>'+(!answered?'<button id="board-check" class="primary">Check answer</button>':'');
 setMain(top+'<div class="workspace '+(ds?'':'equal')+'">'+(ds?'<section class="card"><h2>'+esc(ds.title)+'</h2><p class="small muted">'+esc(ds.context)+'</p>'+drawChart(ds)+'<details><summary>Accessible data table</summary>'+table(ds)+'</details></section>':'<section class="card"><div class="game-big">'+t.points+'</div><h2>'+esc(boardCategories.find(c=>c.id===t.category).title)+'</h2><p>'+esc(t.difficulty)+' challenge. Read the question before choosing your answer.</p></section>')+'<section class="card"><h2>'+esc(q.prompt)+'</h2>'+input+'<div id="board-error"></div>'+
 (answered?boxFeedback(t.state==='right'?'good':'bad',t.state==='right'?'+'+t.points+' points!':'No points for this tile',q.explanation)+'<button id="board-return" class="primary">Return to board</button>':'<button id="board-skip" class="ghost">Skip this tile</button>')+'</section></div>');
 function submit(value,unit){
 if(answered)return;let right;
 if(q.format==='numeric'){if(!String(value).trim()||!unit){$('#board-error').innerHTML=boxFeedback('info','Complete both fields','Enter a value and select its unit.');return;}right=Number.isFinite(Number(value))&&Math.abs(Number(value)-q.correct)<=(q.tolerance??0)&&unit===q.unit;}
 else right=value===q.correct;
 t.response=value;t.state=right?'right':'wrong';if(right)s.score+=t.points;record(q,right);renderReviewBoard();
 }
 bind('[data-board-choice]',e=>submit(e.dataset.boardChoice));handler('board-number','input',e=>s.draft=e.target.value);handler('board-unit','change',e=>s.unit=e.target.value);handler('board-check','click',()=>submit(s.draft,s.unit));
 handler('board-skip','click',()=>{if(answered)return;t.state='skipped';leaveTile()});
 function leaveTile(){s.active=null;if(s.tiles.every(x=>x.state!=='open')){s.done=true;complete('reviewboard');gameBest('reviewboard',s.score,maximum)}renderReviewBoard();}
 handler('board-return','click',leaveTile);
}
// Game 2: anchored network of related clues. Select three clues per named node.
function beginLinkLab(id){
 let board=byId(available(G.connections),id)??available(G.connections)[0];
 let cards=shuffled(board.groups.flatMap(g=>g.clues.map((text,i)=>({id:g.id+'-'+i,group:g.id,text}))));
 transient.linklab={id:board.id,cards,active:board.groups[0].id,selected:[],solved:[],attempts:{},points:0,feedback:null,done:false};
}
function renderLinkLab(){
 if(!transient.linklab)beginLinkLab();let s=transient.linklab,b=byId(G.connections,s.id),g=byId(b.groups,s.active),attempts=s.attempts[g?.id]??0,remain=b.groups.filter(g=>!s.solved.includes(g.id));
 const top=gameHeader('Concept Link Lab','Make complete networks of related definitions, examples and functions. Select a concept, then exactly three matching clues.')+
 '<div class="toolbar"><label for="link-board">Puzzle board</label><select id="link-board">'+options(available(G.connections),s.id)+'</select><button id="link-reset">New puzzle</button><a class="btn ghost" href="#games">Game room</a></div>'+
 '<div class="game-score"><div><span>Network points</span><strong>'+s.points+' / '+3*b.groups.length+'</strong></div><div><span>Concepts linked</span><strong>'+s.solved.length+' / '+b.groups.length+'</strong></div></div><p class="lead">'+esc(b.intro)+'</p>';
 if(s.done){setMain(top+'<section class="card"><h2>Network restored</h2><div class="statbig">'+s.points+' / '+3*b.groups.length+'</div><ul class="result-list">'+b.groups.map(g=>'<li><strong>'+esc(g.label)+'</strong><p>'+esc(g.explanation)+'</p></li>').join('')+'</ul><button id="link-next-board" class="primary">Next puzzle board</button></section>');}
 else{
  const open=s.cards.filter(c=>!s.solved.includes(c.group));
  setMain(top+'<div class="network-layout"><section class="card"><h2>Choose a concept</h2><div class="network-nodes">'+b.groups.map(x=>'<button data-link-anchor="'+esc(x.id)+'" class="network-node '+(s.solved.includes(x.id)?'correct':x.id===s.active?'selected':'')+'" '+(s.solved.includes(x.id)?'disabled':'')+' aria-pressed="'+(x.id===s.active)+'">'+esc(x.label)+(s.solved.includes(x.id)?' ✓':'')+'</button>').join('')+'</div><h3 class="section">Selected concept</h3><p><strong>'+esc(g.label)+'</strong> · '+s.selected.length+' / 3 clues</p>'+
 (s.feedback?boxFeedback(s.feedback.right?'good':'info',s.feedback.right?'Concept linked':'Try again',s.feedback.text):'<p class="small muted">Choose three cards from the board. Once solved, their cards are removed.</p>')+'<div class="row"><button id="link-check" class="primary" '+(s.selected.length!==3?'disabled':'')+'>Check links</button><button id="link-clear" class="ghost">Clear selection</button>'+(attempts>=2?'<button id="link-reveal">Reveal this group</button>':'')+'</div></section><section class="card"><h2>Available clue cards</h2><div class="clue-grid">'+open.map(c=>'<button class="clue-card '+(s.selected.includes(c.id)?'selected':'')+'" data-link-card="'+esc(c.id)+'" aria-pressed="'+s.selected.includes(c.id)+'">'+esc(c.text)+'</button>').join('')+'</div></section></div>');
  bind('[data-link-anchor]',e=>{const id=e.dataset.linkAnchor;if(s.solved.includes(id)||id===s.active)return;s.active=id;s.selected=[];s.feedback=null;renderLinkLab()});
  bind('[data-link-card]',e=>{const id=e.dataset.linkCard;if(s.selected.includes(id))s.selected=s.selected.filter(x=>x!==id);else if(s.selected.length<3)s.selected.push(id);else{status('Select at most three clues.');return;}renderLinkLab()});
  handler('link-clear','click',()=>{s.selected=[];renderLinkLab()});
  function solve(assisted){
   const count=s.attempts[g.id]??0;
   s.points+=assisted?0:Math.max(1,3-count);s.solved.push(g.id);s.selected=[];s.feedback={right:true,text:g.label+': '+g.explanation+' Clues: '+g.clues.join(' · ')+(assisted?' (Revealed; no points awarded.)':'')};
   const next=b.groups.find(x=>!s.solved.includes(x.id));if(next)s.active=next.id;else{s.done=true;complete('linklab');gameBest('linklab-'+b.id,s.points,3*b.groups.length);}renderLinkLab();
  }
  handler('link-check','click',()=>{if(s.selected.length!==3)return;const n=s.selected.filter(id=>s.cards.find(c=>c.id===id)?.group===g.id).length,right=n===3;record({id:'link-'+b.id+'-'+g.id,objective:b.objective,difficulty:'apply'},right);
   if(right)solve(false);else{s.attempts[g.id]=(s.attempts[g.id]??0)+1;s.feedback={right:false,text:n+' of your three clues match '+g.label+'. Reconsider the relationship: '+g.explanation};renderLinkLab()}});
  handler('link-reveal','click',()=>{if(attempts<2)return;solve(true)});
 }
 handler('link-board','change',e=>{beginLinkLab(e.target.value);renderLinkLab()});handler('link-reset','click',()=>{beginLinkLab(b.id);renderLinkLab()});
 handler('link-next-board','click',()=>{let all=available(G.connections);beginLinkLab(all[(all.findIndex(x=>x.id===b.id)+1)%all.length].id);renderLinkLab()});
}
// Game 3: choose two best pieces of evidence, then unlock the mechanism.
function beginVault(id){
 const c=byId(available(G.vault),id)??available(G.vault)[0];
 transient.vault={id:c.id,stage:'evidence',cards:shuffled(c.evidence.map((e,i)=>({...e,id:String(i)}))),selected:[],attempts:0,feedback:null,keys:0,mechanisms:choicesFrom(c.mechanisms),answer:null,done:false,assisted:false};
}
function renderVault(){
 if(!transient.vault)beginVault();
 const s=transient.vault,c=byId(G.vault,s.id),evidenceCorrect=s.cards.filter(x=>x.answer);
 const top=gameHeader('Evidence Vault','Unlock a case by choosing relevant evidence and linking it to biological reasoning. The strongest pair includes a measured comparison and a qualitative pattern.')+
 '<div class="toolbar"><label for="vault-case">Investigation</label><select id="vault-case">'+options(available(G.vault),s.id)+'</select><button id="vault-reset">Start over</button><a href="#games" class="btn ghost">Game room</a></div><div class="game-score"><div><span>Keys earned</span><strong>'+s.keys+' / 3</strong></div><div><span>Locks opened</span><strong>'+(s.done?2:s.stage==='mechanism'?1:0)+' / 2</strong></div></div>';
 const charts='<div class="lab-chart-stack">'+c.datasets.map(id=>{let d=labDataset(id);return '<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d)+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>'}).join('')+'</div>';
 let panel;
 if(s.done)panel='<section class="card"><div class="statbig">'+s.keys+' / 3</div><h2>Vault debrief</h2><p><strong>Claim:</strong> '+esc(c.claim)+'</p><h3>Strong evidence pair</h3>'+evidenceCorrect.map(e=>'<div class="evidence-pick-review"><strong>'+(e.kind==='quant'?'Quantitative':'Qualitative')+'</strong><p>'+esc(e.text)+'</p></div>').join('')+'<h3>Reasoning</h3><p>'+esc(c.mechanisms[0])+'</p>'+boxFeedback('info','Conclusion',c.explanation)+'<button id="vault-nextcase" class="primary">Next case</button></section>';
 else if(s.stage==='evidence'){
  panel='<section class="card"><p class="small muted">Lock 1 · 2 keys for a first-try match</p><h2>Find the strongest evidence pair</h2><div class="statement">'+esc(c.claim)+'</div><p>Select exactly two cards: one quantitative and one qualitative observation that best support the claim.</p><div class="clue-grid vault-cards">'+s.cards.map(e=>'<button class="clue-card '+(s.selected.includes(e.id)?'selected':'')+'" data-vault-card="'+esc(e.id)+'" aria-pressed="'+s.selected.includes(e.id)+'">'+esc(e.text)+'</button>').join('')+'</div><div class="row section"><span class="counter">'+s.selected.length+' / 2 selected</span><button id="vault-check" class="primary" '+(s.selected.length!==2?'disabled':'')+'>Try lock</button><button id="vault-clear" class="ghost">Clear</button></div>'+(s.feedback?boxFeedback('info','Try another evidence pair',s.feedback):'')+(s.attempts>=2?'<button id="vault-reveal">Reveal evidence and continue</button>':'')+'</section>';
 }else{
  panel='<section class="card"><p class="small muted">Lock 2 · 1 key for correct reasoning</p><h2>Connect evidence to the claim</h2><p><strong>'+esc(c.claim)+'</strong></p>'+evidenceCorrect.map(e=>'<div class="evidence-pick-review"><strong>'+(e.kind==='quant'?'Quantitative evidence':'Qualitative observation')+'</strong><p>'+esc(e.text)+'</p></div>').join('')+'<h3>Which mechanism or explanation best supports the claim?</h3>'+choiceButtons(s.mechanisms,'vault-mechanism',s.answer,'0',s.answer!==null)+(s.answer!==null?boxFeedback(s.answer==='0'?'good':'bad',s.answer==='0'?'Mechanism unlocked':'Review the mechanism',c.explanation)+'<button id="vault-finish" class="primary">See debrief</button>':'')+'</section>';
 }
 setMain(top+'<div class="workspace">'+charts+panel+'</div>');
 handler('vault-case','change',e=>{beginVault(e.target.value);renderVault()});handler('vault-reset','click',()=>{beginVault(c.id);renderVault()});
 bind('[data-vault-card]',e=>{let id=e.dataset.vaultCard;if(s.selected.includes(id))s.selected=s.selected.filter(x=>x!==id);else if(s.selected.length<2)s.selected.push(id);else{status('Select at most two cards.');return;}renderVault()});
 handler('vault-clear','click',()=>{s.selected=[];renderVault()});
 handler('vault-check','click',()=>{if(s.stage!=='evidence'||s.selected.length!==2)return;let n=s.selected.filter(id=>s.cards.find(x=>x.id===id)?.answer).length;record({id:'vault-'+c.id+'-evidence',objective:'data',difficulty:'analyze'},n===2);
 if(n===2){s.keys+=s.attempts===0?2:1;s.stage='mechanism';s.feedback=null;}else{s.attempts++;s.feedback=n+' of 2 selected observations are the strongest pair. Choose a relevant comparison at the specified condition (with units) and an accurately described comparative trend. Reject unsupported claims.';}renderVault()});
 handler('vault-reveal','click',()=>{if(s.attempts<2)return;s.assisted=true;s.stage='mechanism';renderVault()});
 bind('[data-vault-mechanism]',e=>{if(s.answer!==null)return;s.answer=e.dataset.vaultMechanism;const right=s.answer==='0';if(right)s.keys++;record({id:'vault-'+c.id+'-mechanism',objective:c.objective,difficulty:'analyze'},right);renderVault()});
 handler('vault-finish','click',()=>{if(s.answer===null||s.done)return;s.done=true;complete('vault');gameBest('vault-'+c.id,s.keys,3);renderVault()});
 handler('vault-nextcase','click',()=>{const all=available(G.vault);beginVault(all[(all.findIndex(x=>x.id===c.id)+1)%all.length].id);renderVault()});
}
// Game 4: an abstract feedback-model repair mission with a limited action budget.
const rescueRoles=['sensor','control','effector'];
function rescueReading(role,fault,fixed){
 if(fixed)return role==='sensor'?'The sensor detects the current deviation.':role==='control'?'Incoming information is detected and a corrective command is sent when needed.':'The effector receives the command and can carry out corrective action.';
 if(role==='sensor')return fault==='sensor'?'The variable has changed, but the sensor reports no change. This is a detection problem.':'The sensor detects the change and sends the information onward.';
 if(role==='control')return fault==='sensor'?'No change information reaches this role; no correction is commanded.':fault==='control'?'Change information reaches this role, but it does not produce a corrective command.':'Change information arrives and a corrective command is produced.';
 return fault==='effector'?'A corrective command arrives, but the effector does not carry out the requested action.':'No effective corrective command arrives. The effector is not being asked to act.';
}
function beginRescue(id,faultOverride){
 let c=byId(available(G.rescue),id)??available(G.rescue)[0];
 const fault=rescueRoles.includes(faultOverride)?faultOverride:shuffled(rescueRoles)[0];
 transient.rescue={id:c.id,fault,points:7,value:6,fixed:false,checked:[],diagnosis:[],history:[6],log:[],done:false,win:false,evidenceRepair:false,repairs:0,stars:0};
}
function rescueAdvance(s){
 // Abstract negative-feedback decrement only, not a physiological equation.
 if(s.fixed)s.value=Math.max(0,s.value-3);
 s.history.push(s.value);
 if(s.value<=1){s.done=true;s.win=true;s.stars=1+Number(s.evidenceRepair)+Number(s.evidenceRepair&&s.repairs===1);complete('rescue');gameBest('rescue-'+s.id,s.stars,3);}
 else if(s.points<=0){s.done=true;s.win=false;}
}
const homeoPics={pancreas:['pancreas.jpg','Illustration of a pancreas'],signal:['insulin-signaling.jpg','Illustration of an insulin signal binding to a receptor on a cell membrane'],uptake:['glucose-uptake.jpg','Illustration of a glucose transport protein in a cell membrane'],gut:['intestinal-absorption.jpg','Illustration of intestinal lining with blood vessels'],cap:['capillary-transport.jpg','Illustration of a blood vessel with red blood cells'],muscle:['skeletal-muscle-tissue.jpg','Illustration of skeletal muscle fibers']};
const stationPics={'Small intestine (lumen)':'gut','Blood near the intestinal lining':'gut','Body tissue capillaries':'cap','Body cell':'muscle','Pancreas detects higher blood glucose':'pancreas','Bloodstream':'cap','Responsive muscle/fat cells and liver':'signal','Increased muscle/fat glucose uptake and liver storage':'uptake'};
const rescueRolePics={sensor:'pancreas',control:'signal',effector:'muscle'};
function homeoPic(k,size=120,cap){const p=homeoPics[k];return p?'<figure class="homeo-pic" style="max-width:'+size+'px"><img src="assets/homeo-02/'+p[0]+'" alt="'+esc(p[1])+'" loading="lazy">'+(cap?'<figcaption class="small muted">'+esc(cap)+'</figcaption>':'')+'</figure>':'';}
function renderRescue(){
 if(!transient.rescue)beginRescue();
 let s=transient.rescue,c=byId(G.rescue,s.id);
 const graph={title:'Model deviation after each action',chartType:'line',xName:'Action step',xUnit:'step',yName:'Deviation',yUnit:'model units',x:s.history.map((_,i)=>i),series:[{label:'Deviation',values:s.history}],reference:[0,1]};
 // drawChart expects at least two x values for a meaningful axis; show starting readout before any action.
 const chart=s.history.length>1?drawChart(graph)+'<details><summary>Accessible data table</summary>'+table(graph)+'</details>':'<div class="game-big">'+s.value+'</div><p class="small muted">Starting deviation in arbitrary model units. Run an action to plot the trajectory.</p>';
 const top=gameHeader('Homeostasis Rescue','Investigate one faulty role in a fictional negative feedback model, fix it, and return to the target range before using all action points.')+
 '<div class="toolbar"><label for="rescue-case">Model</label><select id="rescue-case">'+options(available(G.rescue),s.id)+'</select><button id="rescue-reset">New mission</button><a href="#games" class="btn ghost">Game room</a></div><p class="lead">'+esc(c.context)+'</p>'+
 '<div class="game-score"><div><span>Action points</span><strong>'+s.points+' / 7</strong></div><div><span>Current deviation</span><strong>'+s.value+' units</strong></div><div><span>Target zone</span><strong>0–1 units</strong></div></div>';
 let panel='<section class="card"><h2>Model trajectory</h2><p class="small muted">'+esc(c.variable)+'</p>'+chart+'<h3 class="section">Mission log</h3>'+(s.log.length?'<ul class="result-list">'+[...s.log].reverse().map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="small muted">No actions taken.</p>')+'</section>';
 if(s.done){
  panel+='<section class="card">'+(s.win?'<div class="game-big">★ '+s.stars+' / 3</div><h2>Balance restored!</h2>':'<h2>Action points exhausted</h2>')+
   '<p><strong>Faulty role:</strong> '+esc(c.roles.find(r=>r.id===s.fault).name)+'</p>'+boxFeedback('info','Mission debrief',c.explanation+' '+rescueReading(s.fault,s.fault,false))+
   (s.win?'<p>'+(s.evidenceRepair?'You collected evidence of the fault before repairing it.':'You restored the model, but collecting direct evidence first would make the explanation stronger.')+'</p>':'<p>Inspect the components, identify direct evidence of the fault, repair that model role, then advance the simulation.</p>')+
   '<button id="rescue-retry" class="primary">New hidden fault</button> <a class="btn" href="#repair">Review feedback roles</a></section>';
 }else{
  panel+='<section class="card"><h2>Investigate and repair</h2><p class="small muted">Inspect a role (1 point). Repair a model role (2 points). Run one model step (1 point). A properly repaired model counteracts the deviation. Actions are conceptual and cannot be applied to a real person.</p><div class="process-track">'+c.roles.map(r=>'<div class="process-node">'+(c.id==='rescue-glucose'?homeoPic(rescueRolePics[r.id],110):'')+'<strong>'+esc(r.name)+'</strong><small>'+esc(r.job)+'</small>'+(s.diagnosis.some(d=>d.role===r.id)?'<div class="callout info"><strong>Latest inspection</strong>'+esc(s.diagnosis.filter(d=>d.role===r.id).at(-1).reading)+'</div>':'<p class="small muted">Not inspected.</p>')+'<div class="row"><button data-rescue-probe="'+r.id+'" '+(s.points<1?'disabled':'')+'>Inspect · 1</button><button data-rescue-fix="'+r.id+'" '+(s.points<2||s.fixed?'disabled':'')+'>Repair model role · 2</button></div></div>').join('')+'</div><div class="row section"><button id="rescue-run" class="primary">Run step · 1</button></div></section>';
 }
 setMain(top+'<div class="workspace equal">'+panel+'</div>');
 handler('rescue-case','change',e=>{beginRescue(e.target.value);renderRescue()});handler('rescue-reset','click',()=>{beginRescue(c.id);renderRescue()});handler('rescue-retry','click',()=>{beginRescue(c.id);renderRescue()});
 bind('[data-rescue-probe]',e=>{if(s.done||s.points<1)return;let id=e.dataset.rescueProbe,reading=rescueReading(id,s.fault,s.fixed);s.points--;s.checked.push(id);s.diagnosis.push({role:id,reading});s.log.push('Inspected '+c.roles.find(r=>r.id===id).name+': '+reading);rescueAdvance(s);renderRescue()});
 bind('[data-rescue-fix]',e=>{if(s.done||s.fixed||s.points<2)return;const id=e.dataset.rescueFix;const right=id===s.fault;s.points-=2;s.repairs++;
  if(right){s.evidenceRepair=s.checked.includes(id);s.fixed=true;s.log.push('Repair restored the faulty model role; negative feedback can now reduce deviation.');}else{s.log.push('The selected role was not the primary fault. The model remains unable to correct the deviation.');}
  // Correct blind repairs are not treated as evidence-based mastery; the game still lets the learner progress.
  if(!right||s.evidenceRepair)record({id:'rescue-'+c.id+'-'+s.fault,objective:'feedback',difficulty:'analyze'},right);
  rescueAdvance(s);renderRescue();
 });
 handler('rescue-run','click',()=>{if(s.done||s.points<1)return;s.points--;s.log.push(s.fixed?'The repaired feedback model opposes the deviation.':'The unresolved fault leaves the deviation unchanged.');rescueAdvance(s);renderRescue()});
}

// Four replayable final-review games. All model data is synthetic.
const AG=D['advanced-games'];
function pointTasks(d){
 const tasks=[];
 const at=i=>fmt(d.x[i])+(d.xUnit&&d.xUnit!=='category'?' '+d.xUnit:'');
 function add(id,j,i,prompt,why){
  const val=d.series[j].values[i];
  tasks.push({id:d.id+'-'+id,dataset:d.id,series:j,index:i,prompt,why:why+' '+d.series[j].label+' at '+at(i)+': '+fmt(val)+' '+d.yUnit+'.',value:val});
 }
 d.series.forEach((s,j)=>{
  for(const [kind,val] of [['highest',Math.max(...s.values)],['lowest',Math.min(...s.values)]]){
   const ix=s.values.map((v,i)=>v===val?i:-1).filter(i=>i>=0);
   if(ix.length===1)add(j+'-'+kind,j,ix[0],'Select the '+kind+' observed '+(d.chartType==='bar'?'bar':'point')+' on '+s.label+'.','Compare every observed value in the named series.');
  }
  if(d.reference&&d.chartType!=='bar'){
   const inBand=v=>v>=d.reference[0]&&v<=d.reference[1];
   const first=s.values.findIndex(v=>!inBand(v));
   const reentry=s.values.findIndex((v,i)=>first>=0&&i>first&&inBand(v));
   if(reentry>=0)add(j+'-return',j,reentry,'Select the first observed point where '+s.label+' returns to the shaded reference band after leaving it.','Find the first measured point back within the band, not an estimated crossing between observations.');
  }
  // Two direct readings per series, stable IDs and meaningful prompts.
  for(const i of [Math.floor(d.x.length/2),d.x.length-1]){
   if(d.x.length>2)add(j+'-read-'+i,j,i,'Select '+s.label+' at '+at(i)+'.','Read the horizontal axis for the requested position, then follow it to the named series.');
  }
 });
 if(d.series.length===2){
  const gaps=d.x.map((_,i)=>Math.abs(d.series[0].values[i]-d.series[1].values[i]));
  const ix=gaps.map((v,i)=>v===Math.max(...gaps)?i:-1).filter(i=>i>=0);
  if(ix.length===1&&gaps[ix[0]]>0){
   const i=ix[0],j=Number(d.series[1].values[i]>d.series[0].values[i]);
   add('gap',j,i,'Find the observed time with the greatest vertical gap between the models. Select the higher point at that time.','The greatest measured gap is '+fmt(gaps[i])+' '+(d.yUnit.startsWith('%')?'percentage points':d.yUnit)+'.');
  }
 }
 return tasks;
}
function pointDatasets(){return available([...D.datasets,...AG.targets]).filter(d=>d.x.length>2)}
function pointDataset(id){return byId(pointDatasets(),id)}
function beginPointTarget(filter='mixed'){
 const ds=pointDatasets(),pool=(filter==='mixed'?ds:ds.filter(d=>d.id===filter)).flatMap(pointTasks);
 transient.pointTarget={filter,items:shuffled(pool).slice(0,8),i:0,selected:null,stage:'point',number:'',unit:'',score:0,results:[],done:false};
}
function advancedScore(a,b,label='Points'){return '<div class="game-score"><div><span>'+esc(label)+'</span><strong>'+a+'</strong></div><div><span>Progress</span><strong>'+esc(b)+'</strong></div><a class="btn ghost" href="#games">Game room</a></div>'}
function renderPointTarget(){
 if(!transient.pointTarget)beginPointTarget();
 const s=transient.pointTarget,q=s.items[s.i],d=pointDataset(q.dataset);
 const top=gameHeader('Graph Target','Select the exact measured point or bar, then report its y-value and unit. Earn one point for finding the right observation and one for reporting it accurately.')+
 '<div class="toolbar"><label for="target-filter">Dataset</label><select id="target-filter"><option value="mixed" '+selected('mixed',s.filter)+'>Mixed scenarios</option>'+options(pointDatasets(),s.filter)+'</select><button id="target-reset">New round</button></div>'+advancedScore(s.score+' / '+s.items.length*2,(s.done?s.items.length:s.i+1)+' / '+s.items.length);
 if(s.done){
  setMain(top+'<section class="card"><h2>Round complete</h2><div class="statbig">'+s.score+' / '+s.items.length*2+'</div><ul class="result-list">'+s.results.filter(r=>!r.point||!r.measure).map(r=>'<li><strong>'+esc(r.q.prompt)+'</strong><p>'+esc(r.q.why)+'</p></li>').join('')+'</ul><button class="primary" id="target-again">Play again</button> <a class="btn" href="#graph">Explore more graphs</a></section>');
 }else{
  const verified=s.stage!=='point',marked=s.selected,unitOptions=[...new Set([d.yUnit,d.xUnit==='category'?null:d.xUnit,'percentage points','model units','%','count'].filter(Boolean))];
  let side='<section class="card"><h2>Find the observation</h2><p class="question-text">'+esc(q.prompt)+'</p>';
  if(!verified){
   side+='<p class="small muted">Click a mark on the graph, or choose both coordinates with these controls. If two markers overlap, use the controls.</p>'+
    '<div class="field"><label for="target-series">Series</label><select id="target-series"><option value="">Select a series</option>'+d.series.map((x,j)=>'<option value="'+j+'" '+selected(j,marked?.series)+'>'+esc(x.label)+'</option>').join('')+'</select></div>'+
    '<div class="field"><label for="target-x">Observed '+esc(d.xName.toLowerCase())+'</label><select id="target-x"><option value="">Select a position</option>'+d.x.map((x,i)=>'<option value="'+i+'" '+selected(i,marked?.index)+'>'+esc(x)+' '+esc(d.xUnit==='category'?'':d.xUnit)+'</option>').join('')+'</select></div>'+
    '<button id="target-check" class="primary" '+(marked?.series==null||marked?.index==null?'disabled':'')+'>Lock point</button>';
  }else{
   side+=boxFeedback(s.pointRight?'good':'bad',s.pointRight?'Correct point':'Correct point now marked','The correct observation is on '+d.series[q.series].label+' at '+fmt(d.x[q.index])+(d.xUnit==='category'?'':' '+d.xUnit)+'.')+
   '<h3 class="section">Report the measurement</h3><p>Read the y-value of the marked observation. Use the accessible data table for an exact value.</p>'+
   '<div class="field"><label for="target-number">Measured value</label><input id="target-number" type="number" step="any" value="'+esc(s.number)+'" '+(s.stage==='review'?'disabled':'')+'></div>'+
   '<div class="field"><label for="target-unit">Unit</label><select id="target-unit" '+(s.stage==='review'?'disabled':'')+'><option value="">Select a unit</option>'+unitOptions.map(u=>'<option value="'+esc(u)+'" '+selected(u,s.unit)+'>'+esc(u)+'</option>').join('')+'</select></div>';
   if(s.stage==='measure')side+='<button id="target-measure" class="primary">Check measurement</button><div id="target-error"></div>';
   else side+=boxFeedback(s.results.at(-1).measure?'good':'bad',s.results.at(-1).measure?'Correct measurement':'Check the axis and unit',q.why)+'<button id="target-next" class="primary">'+(s.i===s.items.length-1?'Finish round':'Next observation')+'</button>';
  }
  side+='</section>';
  setMain(top+'<div class="workspace"><section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d,{target:true,chosen:verified?{series:q.series,index:q.index}:marked,focus:verified?q.index:null})+
    '<details><summary>Accessible data table</summary>'+table(d,verified?q.index:null)+'</details><p class="footer-note">Simulated classroom data, not clinical measurements.</p></section>'+side+'</div>');
  bind('[data-target-point]',e=>{if(s.stage!=='point')return;const [series,index]=e.dataset.targetPoint.split(':').map(Number);s.selected={series,index};renderPointTarget();$('#target-check')?.focus()});
  function chooseField(k,v){s.selected??={series:null,index:null};s.selected[k]=v===''?null:Number(v);renderPointTarget();$('#target-'+(k==='series'?'series':'x'))?.focus()}
  handler('target-series','change',e=>chooseField('series',e.target.value));handler('target-x','change',e=>chooseField('index',e.target.value));
  handler('target-check','click',()=>{if(s.stage!=='point'||s.selected?.series==null||s.selected?.index==null)return;s.pointRight=s.selected.series===q.series&&s.selected.index===q.index;s.score+=Number(s.pointRight);record({id:'target-'+q.id+'-point',objective:'data',difficulty:'analyze'},s.pointRight);s.stage='measure';renderPointTarget();$('#target-number')?.focus()});
  handler('target-number','input',e=>s.number=e.target.value);handler('target-unit','change',e=>s.unit=e.target.value);
  handler('target-measure','click',()=>{if(s.stage!=='measure')return;if(!s.number.trim()||!s.unit){$('#target-error').innerHTML=boxFeedback('info','Complete both fields','Enter the value and the unit.');return}const right=Number.isFinite(+s.number)&&Math.abs(+s.number-q.value)<.00001&&s.unit===d.yUnit;s.score+=Number(right);s.results.push({q,point:s.pointRight,measure:right});record({id:'target-'+q.id+'-measurement',objective:'data',difficulty:'apply'},right);s.stage='review';renderPointTarget();$('#target-next')?.focus()});
  handler('target-next','click',()=>{if(s.stage!=='review')return;if(s.i+1===s.items.length){s.done=true;complete('pointtarget');gameBest('pointtarget-'+s.filter,s.score,s.items.length*2)}else{s.i++;s.selected=null;s.stage='point';s.number='';s.unit=''}renderPointTarget()});
 }
 handler('target-filter','change',e=>{beginPointTarget(e.target.value);renderPointTarget()});
 for(const id of ['target-reset','target-again'])handler(id,'click',()=>{beginPointTarget(s.filter);renderPointTarget()});
}
function storyDataset(p){return {title:'Model trajectories',chartType:'line',xName:'Step',xUnit:'step',yName:'Variable',yUnit:'model units',x:[0,1,2,3,4,5],series:[{label:'Model A',values:p.a},{label:'Model B',values:p.b}],reference:[3,5]}}
function beginStoryMatch(){
 const pool=available(AG.profiles);transient.storyMatch={items:shuffled(pool).map(p=>({p,options:shuffled([p,...shuffled(pool.filter(x=>x.id!==p.id)).slice(0,3)])})),i:0,stage:'match',choice:null,number:'',score:0,results:[],done:false};
}
function renderStoryMatch(){
 if(!transient.storyMatch)beginStoryMatch();
 const s=transient.storyMatch,v=s.items[s.i],p=v.p;
 const top=gameHeader('Graph Story Match','Match a qualitative observation to one of four identical-scale graphs. Then use the winning graph to support the observation with a quantitative comparison.')+
 '<div class="toolbar"><button id="story-reset">New round</button></div>'+advancedScore(s.score+' / '+s.items.length*2,(s.done?s.items.length:s.i+1)+' / '+s.items.length);
 if(s.done)setMain(top+'<section class="card"><h2>All stories matched</h2><div class="statbig">'+s.score+' / '+s.items.length*2+'</div><ul class="result-list">'+s.results.filter(r=>!r.match||!r.measure).map(r=>'<li><strong>'+esc(r.p.story)+'</strong><p>'+esc(r.p.why)+'</p></li>').join('')+'</ul><button class="primary" id="story-again">Shuffle a new round</button> <a class="btn" href="#vault">Try Evidence Vault</a></section>');
 else if(s.stage==='match'){
  setMain(top+'<section class="card"><h2>Which graph matches this story?</h2><p class="question-text">'+esc(p.story)+'</p><p class="small muted">All charts share the same axes, units, and shaded model target band. Model A is solid; Model B is dashed.</p></section><div class="story-grid section">'+v.options.map((option,i)=>'<section class="card story-option"><h3>Graph '+String.fromCharCode(65+i)+'</h3>'+drawChart(storyDataset(option),{domain:[0,10]})+'<details><summary>Accessible data table</summary>'+table(storyDataset(option))+'</details><button class="primary" data-story-graph="'+esc(option.id)+'">Select graph '+String.fromCharCode(65+i)+'</button></section>').join('')+'</div>');
  bind('[data-story-graph]',e=>{if(s.stage!=='match')return;s.choice=e.dataset.storyGraph;s.matchRight=s.choice===p.id;s.score+=Number(s.matchRight);record({id:'story-'+p.id+'-qualitative',objective:'data',difficulty:'analyze'},s.matchRight);s.stage='number';renderStoryMatch();$('#story-number')?.focus()});
 }else{
  const letter=String.fromCharCode(65+v.options.findIndex(x=>x.id===p.id));
  setMain(top+'<div class="workspace"><section class="card"><h2>Graph '+letter+' — matching trajectory</h2>'+drawChart(storyDataset(p),{domain:[0,10]})+'<details><summary>Accessible data table</summary>'+table(storyDataset(p))+'</details><p class="footer-note">All values are fictional, normalized model units. A reference band alone does not establish a diagnosis.</p></section><section class="card">'+boxFeedback(s.matchRight?'good':'bad',s.matchRight?'Correct graph':'Compare the matching pattern','Qualitative observation: '+p.story)+'<h2>Now quantify the pattern</h2><p class="question-text">'+esc(p.ask)+'</p><div class="field"><label for="story-number">Difference or change (model units)</label><input type="number" step="any" id="story-number" value="'+esc(s.number)+'" '+(s.stage==='review'?'disabled':'')+'></div>'+(s.stage==='number'?'<button id="story-check" class="primary">Check evidence</button><div id="story-error"></div>':boxFeedback(s.results.at(-1).measure?'good':'bad',s.results.at(-1).measure?'Correct evidence':'Review the calculation',p.why)+'<button id="story-next" class="primary">'+(s.i===s.items.length-1?'Finish round':'Next story')+'</button>')+'</section></div>');
  handler('story-number','input',e=>s.number=e.target.value);
  handler('story-check','click',()=>{if(s.stage!=='number')return;if(!s.number.trim()){$('#story-error').innerHTML=boxFeedback('info','Enter a value','Use the plotted points or open the accessible table.');return}const right=Number.isFinite(+s.number)&&Math.abs(+s.number-p.answer)<.00001;s.score+=Number(right);record({id:'story-'+p.id+'-quantitative',objective:'data',difficulty:'apply'},right);s.results.push({p,match:s.matchRight,measure:right});s.stage='review';renderStoryMatch();$('#story-next')?.focus()});
  handler('story-next','click',()=>{if(s.stage!=='review')return;if(s.i===s.items.length-1){s.done=true;complete('storymatch');gameBest('storymatch',s.score,s.items.length*2)}else{s.i++;s.stage='match';s.choice=null;s.number=''}renderStoryMatch()});
 }
 for(const id of ['story-reset','story-again'])handler(id,'click',()=>{beginStoryMatch();renderStoryMatch()});
}
const matrixPics={"Mitochondrion in a heart muscle cell": "level-mitochondrion.jpg", "Heart muscle cell": "level-cardiac-muscle-cell.jpg", "Cardiac muscle tissue": "level-cardiac-muscle-tissue.jpg", "Heart": "level-heart-organ.jpg", "Circulatory system": "system-cardiovascular.jpg", "Nucleus of an intestinal lining cell": "cell-part-nucleus.jpg", "Intestinal lining cell": "level-intestinal-lining-cell.jpg", "Intestinal epithelial tissue": "level-intestinal-epithelial-tissue.jpg", "Small intestine": "level-small-intestine.jpg", "Digestive system": "system-digestive.jpg", "Mitochondrion in a lung lining cell": "level-mitochondrion.jpg", "Lung lining cell": "level-lung-lining-cell.jpg", "Lung epithelial tissue": "level-lung-epithelial-tissue.jpg", "Lung": "level-lung-organ.jpg", "Respiratory system": "system-respiratory.jpg"};
function matrixThumb(label,w){const f=matrixPics[label];return f?'<img src="assets/levels-03/'+f+'" alt="" loading="lazy" style="width:'+w+'px;height:'+w+'px;object-fit:contain;border-radius:8px;background:#12142a;display:block;margin:0 auto 4px">':'';}
function beginBioMatrix(id){
 const b=byId(available(AG.boards),id)??available(AG.boards)[0];
 transient.bioMatrix={id:b.id,cards:shuffled(b.rows.flatMap(r=>r.parts.map((p,i)=>({...p,id:r.id+'-'+i,row:r.id,level:i})))),filled:[],selected:null,missed:[],score:0,feedback:null,done:false};
}
function renderBioMatrix(){
 if(!transient.bioMatrix)beginBioMatrix();
 const s=transient.bioMatrix,b=byId(AG.boards,s.id),active=byId(s.cards,s.selected);
 const top=gameHeader('Biology Matrix','Build complete organizational chains. Choose a shuffled part, then place it in the correct system row and biological level column. Every first-try placement earns a point.')+
 '<div class="toolbar"><label for="matrix-board">Board</label><select id="matrix-board">'+options(available(AG.boards),s.id)+'</select><button id="matrix-reset">New board</button></div>'+advancedScore(s.score+' / '+s.cards.length,s.filled.length+' / '+s.cards.length,'First-try points');
 const grid='<div class="matrix-scroll"><table class="bio-matrix"><thead><tr><th scope="col">Function</th>'+b.levels.map(l=>'<th scope="col">'+esc(l)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr><th scope="row">'+esc(r.title)+'</th>'+b.levels.map((l,i)=>{const id=r.id+'-'+i,c=byId(s.cards,id),filled=s.filled.includes(id);return '<td>'+(filled?'<div class="matrix-filled">'+matrixThumb(c.label,56)+'<strong>'+esc(c.label)+'</strong><small>'+esc(c.why)+'</small></div>':'<button class="matrix-slot" data-matrix-slot="'+id+'" aria-label="'+esc('Place in '+r.title+', '+l)+'" '+(!active?'disabled':'')+'>Place here</button>')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div>';
 const feedback=s.feedback?boxFeedback(s.feedback.right?'good':'bad',s.feedback.right?'Part placed':'Try another position',s.feedback.text):'';
 setMain(top+'<section class="card"><h2>'+esc(b.title)+'</h2><p class="small muted">All rows belong to one human organism. Organelle and cell examples are tied to a named tissue or organ for this puzzle; many organelles and cell types occur in multiple systems.</p>'+grid+'</section>'+
 '<section class="card section">'+(s.done?'<h2>Organism assembled!</h2><p>Cells contain organelles; groups of cells form tissues; organs contain tissues; organ systems contain cooperating organs. The systems together support the organism.</p>'+feedback+'<button id="matrix-next" class="primary">Next board</button>':'<h2>Parts bank</h2><p>'+(active?'Selected: '+esc(active.label):'Select one part, then choose an empty grid position.')+'</p>'+feedback+'<div class="clue-grid">'+s.cards.filter(c=>!s.filled.includes(c.id)).map(c=>'<button class="clue-card '+(c.id===s.selected?'selected':'')+'" data-matrix-card="'+esc(c.id)+'" aria-pressed="'+(c.id===s.selected)+'">'+matrixThumb(c.label,64)+esc(c.label)+'</button>').join('')+'</div>')+'</section>');
 bind('[data-matrix-card]',e=>{s.selected=e.dataset.matrixCard;s.feedback=null;renderBioMatrix();$('[data-matrix-card="'+s.selected+'"]',main)?.focus()});
 bind('[data-matrix-slot]',e=>{
  if(!active||s.done)return;
  const dest=byId(s.cards,e.dataset.matrixSlot);if(!dest||s.filled.includes(dest.id))return;
  const right=dest.id===active.id;
  if(right){
   if(!s.missed.includes(active.id)){s.score++;record({id:'matrix-'+b.id+'-'+active.id,objective:'organization',difficulty:'apply'},true)}
   s.filled.push(active.id);s.feedback={right:true,text:active.why};s.selected=null;if(s.filled.length===s.cards.length){s.done=true;complete('biomatrix');gameBest('biomatrix-'+b.id,s.score,s.cards.length)}
  }else{
   if(!s.missed.includes(active.id)){s.missed.push(active.id);record({id:'matrix-'+b.id+'-'+active.id,objective:'organization',difficulty:'apply'},false)}
   const level=dest.level===active.level,system=dest.row===active.row;
   s.feedback={right:false,text:level?'Correct biological level, but the context belongs in a different function row.':system?'Correct function row, but this belongs at another biological level.':'Reconsider both the function context and the organizational level.'};
  }
  renderBioMatrix();if(s.done)$('#matrix-next')?.focus();else if(!right)$('[data-matrix-slot="'+dest.id+'"]',main)?.focus();else $('[data-matrix-card]',main)?.focus();
 });
 handler('matrix-board','change',e=>{beginBioMatrix(e.target.value);renderBioMatrix()});
 handler('matrix-reset','click',()=>{beginBioMatrix(b.id);renderBioMatrix()});
 handler('matrix-next','click',()=>{const all=available(AG.boards);beginBioMatrix(all[(all.findIndex(x=>x.id===b.id)+1)%all.length].id);renderBioMatrix()});
}
function beginSystemRoute(id){
 const m=byId(available(AG.missions),id)??available(AG.missions)[0];
 transient.systemRoute={id:m.id,i:0,path:[m.steps[0].at],options:shuffled(m.steps[0].branches.map((c,i)=>({...c,id:i}))),missed:[],feedback:null,score:0,locked:false,done:false};
}
const stationLevelPics={'Small intestine (lumen)':[['level-small-intestine.jpg','Illustration of a coiled small intestine']],'Body cell':[['../bio-animal-cell.jpg','Illustration of an animal cell']],'Cellular respiration':[['level-mitochondrion.jpg','Illustration of a mitochondrion']],'Lungs':[['system-respiratory.jpg','Illustration of the respiratory system'],['level-lung-organ.jpg','Illustration of a lung']],'Blood at lung gas-exchange surface':[['level-lung-epithelial-tissue.jpg','Illustration of a thin sheet of lung lining cells']],'Blood near lung gas-exchange surface':[['level-lung-epithelial-tissue.jpg','Illustration of a thin sheet of lung lining cells']],'Body cells':[['../bio-animal-cell.jpg','Illustration of an animal cell']],'Lung airspace':[['level-lung-organ.jpg','Illustration of a lung']]};
function levelStationPics(at){const l=stationLevelPics[at];return l?'<div class="row" style="gap:10px;flex-wrap:nowrap">'+l.map(p=>'<figure class="homeo-pic" style="max-width:150px"><img src="assets/levels-03/'+p[0]+'" alt="'+esc(p[1])+'" loading="lazy"></figure>').join('')+'</div>':'';}
function renderSystemRoute(){
 if(!transient.systemRoute)beginSystemRoute();
 const s=transient.systemRoute,m=byId(AG.missions,s.id),st=m.steps[s.i];
 const top=gameHeader('System Circuit','Deliver a material or signal by navigating the correct biological connections. Choose a destination and the process that moves it there. Wrong routes stay blocked until you correct them.')+
 '<div class="toolbar"><label for="route-mission">Mission</label><select id="route-mission">'+options(available(AG.missions),s.id)+'</select><button id="route-reset">Restart mission</button></div>'+advancedScore(s.score+' / '+m.steps.length,(s.done?m.steps.length:s.i+(s.locked?1:0))+' / '+m.steps.length+' connections','First-try connections');
 const track='<section class="card"><div class="row between"><h2>Delivery route</h2><span class="counter">'+esc(m.token)+'</span></div><p>'+esc(m.intro)+'</p><ol class="route-track">'+s.path.map((p,i)=>'<li class="'+(i===s.path.length-1?'current':'')+'"><span aria-hidden="true">'+(i===s.path.length-1?'●':'✓')+'</span><strong>'+esc(p)+'</strong></li>').join('')+(s.done?'':'<li class="route-unknown"><span>?</span> Next connection</li>')+'</ol><p class="footer-note">Simplified pathway: a connection may include intervening vessels or tissues, not every anatomical structure.</p></section>';
 let panel;
 if(s.done)panel='<section class="card"><h2>Delivery complete!</h2><div class="statbig">'+s.score+' / '+m.steps.length+'</div>'+boxFeedback('good','Systems working together',m.debrief)+'<ul class="result-list">'+m.steps.map(x=>'<li><strong>'+esc(x.at)+' → '+esc(x.branches[0].dest)+'</strong><p>'+esc(x.why)+'</p></li>').join('')+'</ul><button id="route-next-mission" class="primary">Next mission</button></section>';
 else panel='<section class="card"><p class="small muted">Current station: '+esc(st.at)+'</p>'+homeoPic(stationPics[st.at],180)+levelStationPics(st.at)+'<h2>'+esc(st.goal)+'</h2><div class="route-branches">'+s.options.map(c=>'<button data-route-branch="'+c.id+'" class="route-branch '+(s.locked&&c.correct?'correct':'')+'" '+(s.locked||s.feedback?.attempted?.includes(c.id)?'disabled':'')+'><strong>'+esc(c.dest)+'</strong><small>'+esc(c.action)+'</small></button>').join('')+'</div>'+
 (s.feedback?boxFeedback(s.locked?'good':'bad',s.locked?'Connection established':'Connection blocked',s.feedback.text):'')+
 (s.locked?'<button id="route-advance" class="primary">'+(s.i===m.steps.length-1?'Complete delivery':'Continue delivery')+'</button>':'')+'</section>';
 setMain(top+'<div class="workspace equal">'+track+panel+'</div>');
 bind('[data-route-branch]',e=>{
  if(s.locked||s.done)return;const c=s.options.find(x=>x.id===+e.dataset.routeBranch);if(!c||s.feedback?.attempted?.includes(c.id))return;
  if(c.correct){if(!s.missed.includes(s.i)){s.score++;record({id:'route-'+m.id+'-'+s.i,objective:m.id==='insulin'||m.id==='water'?'feedback':'systems',difficulty:'apply'},true)}s.path.push(c.dest);s.locked=true;s.feedback={text:st.why};}
  else{if(!s.missed.includes(s.i)){s.missed.push(s.i);record({id:'route-'+m.id+'-'+s.i,objective:m.id==='insulin'||m.id==='water'?'feedback':'systems',difficulty:'apply'},false)}s.feedback={text:'That connection does not complete the requested transfer. '+st.why,attempted:[...(s.feedback?.attempted??[]),c.id]};}
  renderSystemRoute();if(s.locked)$('#route-advance')?.focus();
 });
 handler('route-advance','click',()=>{if(!s.locked)return;if(s.i===m.steps.length-1){s.done=true;complete('systemroute');gameBest('systemroute-'+m.id,s.score,m.steps.length)}else{s.i++;s.locked=false;s.feedback=null;s.options=shuffled(m.steps[s.i].branches.map((c,i)=>({...c,id:i})))}renderSystemRoute()});
 handler('route-mission','change',e=>{beginSystemRoute(e.target.value);renderSystemRoute()});handler('route-reset','click',()=>{beginSystemRoute(m.id);renderSystemRoute()});handler('route-next-mission','click',()=>{const all=available(AG.missions);beginSystemRoute(all[(all.findIndex(x=>x.id===m.id)+1)%all.length].id);renderSystemRoute()});
}

// Final-prep puzzle extension; uses the existing course-filtered synthetic data.
const diffUnit=d=>d.yUnit.startsWith('%')?'percentage points':d.yUnit;
const reading=(d,j,i)=>d.series[j].label+' at '+d.x[i]+(d.xUnit&&d.xUnit!=='category'?' '+d.xUnit:'');
const cleanNum=n=>Number(n.toFixed(6));
// Graph Repair: connected missing cells; every clue is an equality with a known or earlier cell.
function buildGraphRepair(d){
 const coords=d.series.flatMap((s,j)=>s.values.map((v,i)=>({id:j+':'+i,j,i,v})));
 const start=shuffled(coords)[0],known=new Set([start.id]),clues=[],hidden=[];
 const n=Math.min(4,coords.length-1);
 for(let k=0;k<n;k++){
  const choices=coords.filter(c=>!known.has(c.id)).flatMap(c=>coords.filter(a=>known.has(a.id)&&((a.j===c.j&&Math.abs(a.i-c.i)===1)||(a.i===c.i&&a.j!==c.j))).map(a=>({a,c})));
  if(!choices.length)break;
  const {a,c}=shuffled(choices)[0],delta=cleanNum(c.v-a.v),label=reading(d,c.j,c.i),anchor=reading(d,a.j,a.i);
  hidden.push(c);known.add(c.id);clues.push({id:c.id,anchor:a.id,delta,text:delta===0?label+' has the same value as '+anchor+'.':label+' is '+fmt(Math.abs(delta))+' '+diffUnit(d)+' '+(delta>0?'higher':'lower')+' than '+anchor+'.'});
 }
 return {hidden,clues,anchor:start};
}
function beginGraphRepair(id){
 const d=pointDataset(id)??shuffled(pointDatasets())[0],p=buildGraphRepair(d);
 transient.graphRepair={id:d.id,...p,entries:{},results:null,done:false};
}
function renderGraphRepair(){
 if(!transient.graphRepair)beginGraphRepair();
 const s=transient.graphRepair,d=pointDataset(s.id),n=s.hidden.length;
 const top=gameHeader('Graph Repair','Some data-table cells have disappeared. Use the linked numerical clues to reconstruct them, then reveal the original graph. Work through the clues in order when one depends on another missing cell.')+
 '<div class="toolbar"><label for="repairgraph-dataset">Dataset</label><select id="repairgraph-dataset">'+options(pointDatasets(),s.id)+'</select><button id="repairgraph-new">New puzzle</button><a class="btn ghost" href="#games">Game room</a></div>';
 const tableHtml='<div class="chart-table"><table><thead><tr><th scope="col">'+esc(d.xName+(d.xUnit==='category'?'':' ('+d.xUnit+')'))+'</th>'+d.series.map(x=>'<th scope="col">'+esc(x.label+' ('+d.yUnit+')')+'</th>').join('')+'</tr></thead><tbody>'+d.x.map((x,i)=>'<tr><th scope="row">'+esc(x)+'</th>'+d.series.map((sr,j)=>{const id=j+':'+i,h=s.hidden.findIndex(c=>c.id===id),result=s.results?.find(r=>r.id===id);return '<td>'+(h<0?fmt(sr.values[i]):s.done?'<strong class="'+(result.right?'repair-good':'repair-bad')+'">'+fmt(sr.values[i])+'</strong><small class="repair-check">'+(result.right?'Correct':'You entered '+esc(result.entered))+'</small>':'<label class="repair-input-label" for="repairgraph-'+j+'-'+i+'">Missing '+(h+1)+'</label><input class="repair-input" type="number" step="any" id="repairgraph-'+j+'-'+i+'" data-repair-input="'+id+'" aria-label="'+esc(reading(d,j,i)+' in '+d.yUnit)+'" value="'+esc(s.entries[id]??'')+'">')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div>';
 let panel='<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+tableHtml+
 (s.done?'<div class="section">'+drawChart(d)+'</div>':'<p class="footer-note">Use the units in the table headers. Differences between percentage readings are stated in percentage points.</p>')+'</section>';
 panel+='<section class="card"><h2>'+(s.done?'Reconstruction report':'Repair clues')+'</h2><ol class="puzzle-clues">'+s.clues.map((c,i)=>'<li><strong>Missing '+(i+1)+'</strong><p>'+esc(c.text)+'</p>'+(s.done?'<p class="small muted">'+(s.results[i].right?'✓ ':'Correct value: ')+fmt(s.hidden[i].v)+' '+esc(d.yUnit)+'</p>':'')+'</li>').join('')+'</ol>'+
 (s.done?boxFeedback('good','Restored chart',s.results.filter(r=>r.right).length+' of '+n+' missing values reconstructed correctly.')+'<button id="repairgraph-again" class="primary">New random puzzle</button>':'<button class="primary" id="repairgraph-check">Restore chart</button><div id="repairgraph-error"></div>')+'</section>';
 setMain(top+'<div class="workspace">'+panel+'</div>');
 $$('[data-repair-input]',main).forEach(e=>e.addEventListener('input',()=>s.entries[e.dataset.repairInput]=e.value));
 handler('repairgraph-check','click',()=>{if(s.done)return;if(s.hidden.some(c=>String(s.entries[c.id]??'').trim()==='')){$('#repairgraph-error').innerHTML=boxFeedback('info','Complete the table','Enter a value for each missing cell.');return}
  s.results=s.hidden.map(c=>({id:c.id,entered:s.entries[c.id],right:Number.isFinite(+s.entries[c.id])&&Math.abs(+s.entries[c.id]-c.v)<.00001}));s.done=true;for(const r of s.results)record({id:'graphrepair-'+d.id+'-'+r.id,objective:'data',difficulty:'analyze'},r.right);complete('graphrepair');gameBest('graphrepair-'+d.id,s.results.filter(r=>r.right).length,n);renderGraphRepair();$('#repairgraph-again')?.focus()
 });
 handler('repairgraph-dataset','change',e=>{beginGraphRepair(e.target.value);renderGraphRepair()});
 handler('repairgraph-new','click',()=>{beginGraphRepair(s.id);renderGraphRepair()});handler('repairgraph-again','click',()=>{beginGraphRepair();renderGraphRepair()});
}

// Feedback Pilot: a player controls direction, not medical treatment. Arbitrary bounded model values.
const pilotMissions=[
 {id:'rises',title:'Repeated upward disturbances',courses:['prep','accel'],events:[3,3,2,0,0,2,0,0],intro:'A fictional regulated variable is repeatedly pushed upward. Decide how a negative-feedback controller should respond.'},
 {id:'mixed',title:'Changing disturbances',courses:['prep','accel'],events:[3,-3,2,-2,0,0,0,0],intro:'Disturbances can push the abstract variable in either direction. A controller should respond to the current measurement, not the previous direction.'},
 {id:'coolwarm',title:'Alternating temperature-style model',courses:['accel'],events:[-3,-2,3,2,0,0,0,0],intro:'A normalized temperature-like model changes under alternating disturbances. These values are not degrees, real body temperatures, or treatment instructions.'}
];
const clampPilot=n=>Math.max(0,Math.min(12,n));
const pilotAction=value=>value>7?-1:value<5?1:0;
function beginFeedbackPilot(id){
 const m=byId(available(pilotMissions),id)??available(pilotMissions)[0],events=shuffled(m.events);
 transient.feedbackPilot={id:m.id,events,i:0,value:6,sensed:clampPilot(6+events[0]),turns:[],score:0,inBand:0,stage:'choose',done:false};
}
function renderFeedbackPilot(){
 if(!transient.feedbackPilot)beginFeedbackPilot();
 const s=transient.feedbackPilot,m=byId(pilotMissions,s.id),t=s.turns.at(-1);
 const top=gameHeader('Feedback Pilot','Pilot an abstract negative-feedback controller through eight disturbances. Read the sensor, choose an opposing response or hold steady, and watch the model change.')+
 '<div class="toolbar"><label for="pilot-mission">Mission</label><select id="pilot-mission">'+options(available(pilotMissions),m.id)+'</select><button id="pilot-reset">New mission</button></div>'+
 advancedScore(s.score+' / '+s.events.length,(s.done?s.events.length:s.i+1)+' / '+s.events.length,'Correct directions');
 const hist={chartType:'line',title:'Measured and resulting model values',xName:'Turn',xUnit:'',yName:'Regulated variable',yUnit:'model units',x:[0,...s.turns.map(t=>t.turn)],reference:[5,7],series:[{label:'Before response',values:[6,...s.turns.map(t=>t.sensed)]},{label:'After response',values:[6,...s.turns.map(t=>t.after)]}]};
 const chart=s.turns.length?drawChart(hist,{domain:[0,12]})+'<details><summary>Accessible trajectory table</summary>'+table(hist)+'</details>':'<p class="muted">Starting value: 6 model units. Your graph will appear after the first response.</p>';
 const panel='<section class="card"><h2>Model trajectory</h2><p class="small muted">'+esc(m.intro)+'</p>'+chart+'<p class="footer-note">Target band 5–7 arbitrary model units; each nonzero action changes the model by 2 units (bounded from 0 to 12). This is not a simulation of real physiology or medical treatment.</p><h3>Turn log</h3>'+(s.turns.length?'<div class="result-list">'+[...s.turns].reverse().map(r=>'<div class="row between"><span>Turn '+r.turn+': '+r.sensed+' → '+r.after+'</span><strong>'+ (r.correct?'✓ Opposes deviation':'Review direction')+'</strong></div>').join('')+'</div>':'<p class="small muted">No responses yet.</p>')+'</section>';
 let action;
 if(s.done){
  action='<section class="card"><h2>Mission complete</h2><div class="statbig">'+s.score+' / '+s.events.length+'</div><p>'+s.inBand+' of '+s.events.length+' resulting measurements were within the target band. A correctly directed response may need more than one turn to restore the range.</p>'+boxFeedback('good','Principle','Negative feedback opposes the deviation. When the variable is in its target band, this simplified controller holds steady.')+'<button id="pilot-again" class="primary">Replay with new disturbances</button></section>';
 }else{
  const val=s.stage==='review'?t.after:s.sensed;
  const bandState=val<5?'Below target':val>7?'Above target':'Within target';
  action='<section class="card"><h2>'+(s.stage==='choose'?'Sensor reading':'Response recorded')+'</h2><div class="pilot-gauge"><div class="pilot-band"></div><div class="pilot-marker" style="left:'+val/12*100+'%"></div></div><div class="row between small muted"><span>0</span><span>5–7 target</span><span>12</span></div><div class="readout"><div><small>Sensor now</small><strong>'+val+' model units</strong></div><div><small>State</small><strong>'+bandState+'</strong></div></div>'+
  (s.stage==='choose'?'<p>Current disturbance: '+(s.events[s.i]>0?'+':'')+s.events[s.i]+' model units from the previous resulting value. Which controller response is appropriate?</p><div class="pilot-actions"><button data-pilot-action="-1">Decrease by 2</button><button data-pilot-action="0">Hold steady</button><button data-pilot-action="1">Increase by 2</button></div>':boxFeedback(t.correct?'good':'bad',t.correct?'Correct controller direction':'Reconsider the deviation','Sensor measured '+t.sensed+'. '+(t.sensed>7?'Above target: the model should decrease.':t.sensed<5?'Below target: the model should increase.':'Within target: hold steady in this model.')+' Your action produced '+t.after+'.')+'<button id="pilot-next" class="primary">'+(s.i===s.events.length-1?'Finish mission':'Reveal next disturbance')+'</button>')+'</section>';
 }
 setMain(top+'<div class="workspace">'+panel+action+'</div>');
 bind('[data-pilot-action]',e=>{
  if(s.stage!=='choose'||s.done)return;const a=+e.dataset.pilotAction,right=a===pilotAction(s.sensed),after=clampPilot(s.sensed+a*2);
  s.turns.push({turn:s.i+1,sensed:s.sensed,action:a,after,correct:right});s.value=after;s.score+=Number(right);s.inBand+=Number(after>=5&&after<=7);s.stage='review';record({id:'pilot-'+m.id+'-'+(s.sensed>7?'high':s.sensed<5?'low':'within'),objective:'feedback',difficulty:'apply'},right);renderFeedbackPilot();$('#pilot-next')?.focus();
 });
 handler('pilot-next','click',()=>{if(s.stage!=='review')return;if(s.i+1===s.events.length){s.done=true;complete('feedbackpilot');gameBest('feedbackpilot-'+m.id,s.score,s.events.length)}else{s.i++;s.sensed=clampPilot(s.value+s.events[s.i]);s.stage='choose'}renderFeedbackPilot()});
 handler('pilot-mission','change',e=>{beginFeedbackPilot(e.target.value);renderFeedbackPilot()});
 for(const id of ['pilot-reset','pilot-again'])handler(id,'click',()=>{beginFeedbackPilot(m.id);renderFeedbackPilot()});
}

// Lab Report Editor: exactly four randomly corrupted dropdown fields in a graph-grounded report.
function buildReport(d){
 const j=0,i=shuffled(d.x.map((_,i)=>i))[0],k=d.x.length-1,v=d.series[j].values[i],first=d.series[j].values[0],last=d.series[j].values[k];
 const secondJ=d.series.length>1?1:0,secondI=d.series.length>1?i:(i+1)%d.x.length,other=d.series[secondJ].values[secondI],diff=cleanNum(Math.abs(v-other));
 const direction=(a,b)=>a>b?'higher than':a<b?'lower than':'the same as';
 const fields=[];
 function field(id,correct,wrong){
  const value=String(correct),options=shuffled([...new Set([value,...wrong.map(String)])]);fields.push({id,correct:value,options});
 }
 const nWrong=x=>[fmt(cleanNum(x+1)),fmt(cleanNum(Math.max(0,x-1))),fmt(cleanNum(x+5))].filter(a=>a!==fmt(x)).slice(0,2);
 const unitWrong=u=>[...new Set([d.xUnit,d.yUnit,'model units','count','mg/dL','percentage points','%'].filter(x=>x&&x!=='category'&&x!==u))].slice(0,2);
 field('value',fmt(v),nWrong(v));field('unit',d.yUnit,unitWrong(d.yUnit));field('quanttype','quantitative observation',['qualitative observation','causal explanation']);
 field('direction',direction(last,first),['higher than','lower than','the same as']);field('qualtype','qualitative observation',['quantitative observation','causal explanation']);
 field('comparison',direction(v,other),['higher than','lower than','the same as']);field('difference',fmt(diff),nWrong(diff));field('diffunit',diffUnit(d),unitWrong(diffUnit(d)));
 field('conclusion','shows the measured pattern',['proves the exact biological mechanism','establishes the cause without other evidence']);
 const corrupt=new Set(shuffled(fields).slice(0,4).map(f=>f.id));
 const entries=Object.fromEntries(fields.map(f=>[f.id,corrupt.has(f.id)?shuffled(f.options.filter(o=>o!==f.correct))[0]:f.correct]));
 return {i,k,j,secondJ,secondI,fields,entries,corrupt:[...corrupt]};
}
function beginReportEditor(id){
 const d=pointDataset(id)??shuffled(pointDatasets())[0];
 transient.reportEditor={id:d.id,...buildReport(d),done:false,results:null};
}
function renderReportEditor(){
 if(!transient.reportEditor)beginReportEditor();
 const s=transient.reportEditor,d=pointDataset(s.id);
 const top=gameHeader('Lab Report Editor','Four of the nine editable fields in this draft report are wrong. Check the source graph, fix the errors, and leave correct statements unchanged.')+
 '<div class="toolbar"><label for="editor-dataset">Source graph</label><select id="editor-dataset">'+options(pointDatasets(),s.id)+'</select><button id="editor-new">New report</button><a class="btn ghost" href="#games">Game room</a></div>';
 function token(id){
  const f=byId(s.fields,id),r=s.results?.find(x=>x.id===id);
  return s.done?'<span class="report-token '+(r.right?'repair-good':'repair-bad')+'">'+esc(f.correct)+(r.right?' ✓':' (corrected)')+'</span>':'<select class="report-select" data-editor-field="'+id+'" aria-label="'+esc(id==='quanttype'?'Type of first observation':id==='qualtype'?'Type of second observation':id==='diffunit'?'Difference units':id)+'">'+f.options.map(x=>'<option value="'+esc(x)+'" '+selected(x,s.entries[id])+'>'+esc(x)+'</option>').join('')+'</select>';
 }
 const report='<div class="report-lines"><p><strong>1. Measurement.</strong> '+esc(reading(d,s.j,s.i))+' has a value of '+token('value')+' '+token('unit')+'. This is a '+token('quanttype')+'.</p>'+
 '<p><strong>2. Pattern.</strong> The '+(d.chartType==='bar'?'last category':'final observed')+' value of '+esc(d.series[s.j].label)+' is '+token('direction')+' its '+(d.chartType==='bar'?'first category':'initial observed')+' value. This is a '+token('qualtype')+'.</p>'+
 '<p><strong>3. Comparison.</strong> '+esc(reading(d,s.j,s.i))+' is '+token('comparison')+' '+esc(reading(d,s.secondJ,s.secondI))+'. The absolute difference is '+token('difference')+' '+token('diffunit')+'.</p>'+
 '<p><strong>4. Interpretation.</strong> The graph '+token('conclusion')+'.</p></div>';
 setMain(top+'<div class="workspace"><section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d)+'<details><summary>Accessible source data table</summary>'+table(d)+'</details><p class="footer-note">Synthetic classroom data. Comparisons of two percentage readings use percentage points.</p></section><section class="card"><h2>'+(s.done?'Corrected lab report':'Draft lab report')+'</h2>'+report+
 (s.done?boxFeedback('info','Audit score',s.results.filter(r=>r.right).length+' / '+s.fields.length+' fields correct. '+s.results.filter(r=>r.corrected).length+' / 4 original errors repaired.')+'<ul class="result-list">'+s.results.filter(r=>!r.right).map(r=>'<li>'+esc(r.id+': you selected '+r.entered+'; correct: '+r.correct)+'</li>').join('')+'</ul><button id="editor-next" class="primary">Audit another report</button>':'<button class="primary" id="editor-check">Submit audited report</button>')+'</section></div>');
 $$('[data-editor-field]',main).forEach(e=>e.addEventListener('change',()=>s.entries[e.dataset.editorField]=e.value));
 handler('editor-check','click',()=>{if(s.done)return;s.results=s.fields.map(f=>({id:f.id,entered:s.entries[f.id],correct:f.correct,right:s.entries[f.id]===f.correct,corrected:s.corrupt.includes(f.id)&&s.entries[f.id]===f.correct}));s.done=true;
  for(const r of s.results)record({id:'editor-'+d.id+'-'+r.id,objective:'data',difficulty:'analyze'},r.right);
  complete('reporteditor');gameBest('reporteditor-'+d.id,s.results.filter(r=>r.right).length,s.fields.length);renderReportEditor();$('#editor-next')?.focus()
 });
 handler('editor-dataset','change',e=>{beginReportEditor(e.target.value);renderReportEditor()});handler('editor-new','click',()=>{beginReportEditor(s.id);renderReportEditor()});handler('editor-next','click',()=>{beginReportEditor();renderReportEditor()});
}

// Cell Investigation: fictional single-fault models, not diagnostic laboratory claims.
const cellInvestigationParts=[
 {id:'nucleus',name:'Nucleus',test:'Examine whether DNA instructions are available for normal regulation.',normal:'DNA instructions are available for normal regulation in the model.',fault:'The model reports that DNA-based regulation is disrupted.',why:'The nucleus contains most of the cell’s DNA and helps regulate gene expression.'},
 {id:'membrane',name:'Cell membrane',test:'Observe control of material exchange at the cell boundary.',normal:'Selective exchange works as expected in the model.',fault:'Selective exchange at the boundary is impaired.',why:'The cell membrane selectively controls what enters and leaves the cell.'},
 {id:'mitochondria',name:'Mitochondria',test:'Check mitochondrial ATP production under supplied oxygen and nutrients.',normal:'Mitochondrial ATP production is functioning normally in the model.',fault:'Mitochondrial ATP production is directly reduced despite supplied oxygen and nutrients.',why:'Mitochondria are where most ATP is produced during aerobic respiration.'},
 {id:'ribosomes',name:'Ribosomes',test:'Check whether the model assembles proteins from provided instructions.',normal:'Protein assembly is functioning normally in the model.',fault:'The model cannot assemble proteins from available instructions as expected.',why:'Ribosomes build proteins, using instructions carried by RNA.'},
 {id:'cytoplasm',name:'Cytoplasm',test:'Observe the internal medium and reactions occurring there.',normal:'The medium and the selected cytoplasmic reaction work normally in the model.',fault:'The selected reaction in the cell’s internal medium is disrupted.',why:'The cytoplasm contains the internal material outside the nucleus; many cell reactions happen there.'},
 {id:'vacuole',name:'Vacuole',test:'Check the model’s internal storage compartment.',normal:'The selected storage compartment retains its contents normally.',fault:'The model storage compartment does not retain its contents as expected.',why:'Vacuoles are storage compartments; animal cells may contain small vacuoles.'}
];
function beginCellInvestigation(faultId){
 const target=byId(cellInvestigationParts,faultId)??shuffled(cellInvestigationParts)[0],candidates=shuffled([target,...shuffled(cellInvestigationParts.filter(x=>x.id!==target.id)).slice(0,2)]);
 transient.cellInvestigation={target:target.id,candidates,probes:[],wrong:[],answer:null,done:false,stars:0};
}
function renderCellInvestigation(){
 if(!transient.cellInvestigation)beginCellInvestigation();
 const s=transient.cellInvestigation,fault=byId(cellInvestigationParts,s.target);
 // There are exactly three candidate parts. Direct positive result or both other negative results are sufficient under this toy model's stated assumptions.
 const evidenceReady=s.probes.includes(s.target)||s.candidates.filter(c=>c.id!==s.target).every(c=>s.probes.includes(c.id));
 const top=gameHeader('Cell Investigation','A fictional cell model has exactly one directly disrupted function. Run tests to narrow three suspect parts, then identify the structure from the evidence.')+
 '<div class="toolbar"><button id="cellinvestigation-new">New case</button><a class="btn ghost" href="#games">Game room</a></div>'+
 advancedScore(s.done?s.stars+' / 3 stars':s.probes.length+' / 3 tests',s.done?'Case solved':s.probes.length+' tests run','Investigation');
 let testPanel='<section class="card"><h2>Model tests</h2><p class="small muted">These simplified independent checks are fictional; real cell dysfunction can involve many connected structures. The model has exactly one primary fault.</p><div class="process-track">'+s.candidates.map(c=>'<div class="process-node"><strong>'+esc(c.test)+'</strong>'+(s.probes.includes(c.id)?boxFeedback(c.id===s.target?'bad':'good',c.id===s.target?'Direct disruption':'Model check normal',c.id===s.target?c.fault:c.normal):(s.done?'<p class="small muted">Not tested.</p>':'<button data-cellprobe="'+c.id+'">Run check</button>'))+'</div>').join('')+'</div></section>';
 let decision;
 if(s.done){
  decision='<section class="card"><h2>Investigation solved</h2><div class="statbig">★ '+s.stars+' / 3</div>'+boxFeedback('good',fault.name,fault.why+' '+fault.fault)+'<p>'+(s.stars===3?'Strong evidence with efficient testing and a first-try diagnosis.':'You identified the part. Try to use minimal sufficient evidence and commit only when you can justify the answer.')+'</p><button id="cellinvestigation-again" class="primary">Investigate another cell</button></section>';
 }else{
  decision='<section class="card"><h2>Identify the affected structure</h2><p>'+(evidenceReady?'Your test results now support one primary fault. Select the structure.':'Collect more evidence before making a diagnosis. You need either a direct disruption or normal results for both alternatives.')+'</p><div class="quiz-options">'+s.candidates.map(c=>'<button class="option" data-celldiagnosis="'+c.id+'" '+(!evidenceReady||s.wrong.includes(c.id)?'disabled':'')+'>'+esc(c.name)+'</button>').join('')+'</div>'+
   (s.wrong.length?boxFeedback('bad','Not supported','Re-read the observed tests and match the affected function to its cell structure.'):'')+'</section>';
 }
 setMain(top+'<div class="workspace equal">'+testPanel+decision+'</div>');
 bind('[data-cellprobe]',e=>{if(s.done||s.probes.includes(e.dataset.cellprobe))return;s.probes.push(e.dataset.cellprobe);renderCellInvestigation()});
 bind('[data-celldiagnosis]',e=>{
  if(s.done||!evidenceReady||s.wrong.includes(e.dataset.celldiagnosis))return;const id=e.dataset.celldiagnosis,right=id===s.target;record({id:'cellinvestigation-'+s.target,objective:'cells',difficulty:'analyze'},right);
  if(right){s.stars=1+Number(s.wrong.length===0)+Number(s.probes.length<=2&&s.wrong.length===0);s.done=true;s.answer=id;complete('cellinvestigation');gameBest('cellinvestigation-'+s.target,s.stars,3)}
  else s.wrong.push(id);renderCellInvestigation();
 });
 for(const id of ['cellinvestigation-new','cellinvestigation-again'])handler(id,'click',()=>{beginCellInvestigation();renderCellInvestigation()});
}

const TG=D['transfer-games'];
const dirName=d=>d===1?'Increases':d===-1?'Decreases':'Stays unchanged';
function beginCascade(id,direction){
 const c=byId(available(TG.cascade),id)??available(TG.cascade)[0];
 transient.cascade={id:c.id,start:c.starts.includes(direction)?direction:shuffled(c.starts)[0],index:0,predictions:[],score:0,stage:'predict',done:false};
}
function cascadeDirections(c,start){
 const result=[start];for(const n of c.nodes)result.push(result.at(-1)*n.relation);return result;
}
function renderCascade(){
 if(!transient.cascade)beginCascade();
 const s=transient.cascade,c=byId(TG.cascade,s.id),expected=cascadeDirections(c,s.start),n=c.nodes[s.index];
 const top=gameHeader('Cause & Effect Cascade','Follow a disturbance through a biological chain. Predict each direction of change relative to the comparison model. Every revealed consequence becomes the starting point for the next link.')+
 '<div class="toolbar"><label for="cascade-case">Scenario</label><select id="cascade-case">'+options(available(TG.cascade),s.id)+'</select><button id="cascade-new">New disturbance</button></div>'+
 advancedScore(s.score+' / '+c.nodes.length,(s.done?c.nodes.length:s.predictions.length)+' / '+c.nodes.length+' predictions');
 const nodes=[{label:c.start},...c.nodes];
 const chain='<section class="card"><h2>Consequence chain</h2><p class="small muted">'+esc(c.context)+'</p><ol class="cascade-track">'+nodes.map((x,i)=>{
  const revealed=i===0||i<=s.predictions.length;const current=!s.done&&i===s.index+1&&!revealed;return '<li class="'+(revealed?'cascade-revealed':current?'cascade-current':'cascade-hidden')+'"><span class="cascade-arrow" aria-hidden="true">'+(revealed?(expected[i]>0?'↑':expected[i]<0?'↓':'—'):'?')+'</span><div><strong>'+esc(x.label)+'</strong><small>'+(revealed?dirName(expected[i]):current?'Predict this consequence':'Not yet revealed')+'</small></div></li>'
 }).join('')+'</ol><p class="footer-note">These arrows describe direction under the stated conditions, not exact real-world magnitudes or diagnoses.</p></section>';
 let panel;
 if(s.done)panel='<section class="card"><h2>Cascade complete</h2><div class="statbig">'+s.score+' / '+c.nodes.length+'</div><ul class="result-list">'+c.nodes.map((x,i)=>'<li><strong>'+esc(x.label)+' — '+dirName(expected[i+1])+'</strong><p>'+esc(x.reason)+'</p></li>').join('')+'</ul><button class="primary" id="cascade-flip">Replay opposite disturbance</button> <button id="cascade-nextcase">Next scenario</button></section>';
 else panel='<section class="card"><p class="small muted">Previous change: '+esc(nodes[s.index].label)+' — '+dirName(expected[s.index])+'</p><h2>What happens next?</h2><p class="question-text">'+esc(n.label)+'</p>'+
 '<div class="pilot-actions">'+[1,0,-1].map(d=>'<button data-cascade-direction="'+d+'" class="'+(s.stage==='review'&&d===expected[s.index+1]?'correct':'')+'" '+(s.stage==='review'?'disabled':'')+'>'+esc(dirName(d))+'</button>').join('')+'</div>'+
 (s.stage==='review'?boxFeedback(s.predictions.at(-1).right?'good':'bad',s.predictions.at(-1).right?'Correct prediction':'Review the relationship',n.reason)+'<button id="cascade-advance" class="primary">'+(s.index===c.nodes.length-1?'Finish cascade':'Next link')+'</button>':'')+'</section>';
 setMain(top+'<div class="workspace equal">'+chain+panel+'</div>');
 bind('[data-cascade-direction]',e=>{if(s.stage!=='predict'||s.done)return;const a=+e.dataset.cascadeDirection,right=a===expected[s.index+1];s.predictions.push({a,right});s.score+=Number(right);record({id:'cascade-'+c.id+'-'+s.start+'-'+s.index,objective:n.objective,difficulty:'analyze'},right);s.stage='review';renderCascade();$('#cascade-advance')?.focus()});
 handler('cascade-advance','click',()=>{if(s.stage!=='review')return;if(s.index+1===c.nodes.length){s.done=true;complete('cascade');gameBest('cascade-'+c.id,s.score,c.nodes.length)}else{s.index++;s.stage='predict'}renderCascade()});
 handler('cascade-case','change',e=>{beginCascade(e.target.value);renderCascade()});handler('cascade-new','click',()=>{beginCascade(c.id);renderCascade()});
 handler('cascade-flip','click',()=>{beginCascade(c.id,-s.start);renderCascade()});handler('cascade-nextcase','click',()=>{const all=available(TG.cascade);beginCascade(all[(all.findIndex(x=>x.id===c.id)+1)%all.length].id);renderCascade()});
}

// Graph Jury: generate two-reading propositions and insufficient-evidence scope checks.
function juryTasks(d){
 const tasks=[],compare=(a,b)=>a>b?'greater than':a<b?'less than':'equal to';
 function pair(tag,a,b,label){
  const parse=id=>id.split(':').map(Number),[j1,i1]=parse(a),[j2,i2]=parse(b),v1=d.series[j1].values[i1],v2=d.series[j2].values[i2],rel=compare(v1,v2),other=rel==='greater than'?'less than':'greater than';
  for(const [name,relation] of [['true',rel],['false',other]])tasks.push({
   id:d.id+'-'+tag+'-'+name,dataset:d.id,claim:reading(d,j1,i1)+' is '+relation+' '+reading(d,j2,i2)+'.',pair:[a,b],diff:cleanNum(Math.abs(v1-v2)),unit:diffUnit(d),verdict:relation===rel?'supports':'contradicts',
   why:reading(d,j1,i1)+' = '+fmt(v1)+' '+d.yUnit+'; '+reading(d,j2,i2)+' = '+fmt(v2)+' '+d.yUnit+'. The first is '+rel+' the second. '+label
  });
 }
 const last=d.x.length-1;
 for(const j of d.series.keys()){
  pair('endpoint-'+j,j+':'+last,j+':0',d.chartType==='bar'?'This is a comparison between two categories, not elapsed time.':'This compares the final observed value with the initial observed value.');
  const mid=Math.floor(last/2);
  if(mid>0&&mid<last){pair('middle-'+j,j+':'+mid,j+':0','Compare the named observed positions.');pair('late-'+j,j+':'+last,j+':'+mid,'Compare the named observed positions.');}
 }
 if(d.series.length>=2){
  for(const i of [...new Set([Math.floor(last/2),last])])pair('matched-'+i,'0:'+i,'1:'+i,'Both observations must be at the same observed position.');
  const peaks=d.series.slice(0,2).map(s=>s.values.map((v,i)=>v===Math.max(...s.values)?i:-1).filter(i=>i>=0));
  if(peaks.every(p=>p.length===1))pair('peak','0:'+peaks[0][0],'1:'+peaks[1][0],'The selected observations are the unique measured peaks of those series.');
 }
 tasks.push({id:d.id+'-scope',dataset:d.id,claim:'These plotted measurements alone prove the exact biological mechanism responsible for every observed difference.',pair:null,verdict:'insufficient',why:'A graph can support statements about observed values, patterns and differences. Establishing the exact causal mechanism requires additional evidence; selecting two values alone cannot prove it.'});
 return tasks;
}
function beginGraphJury(filter='mixed'){
 const pool=(filter==='mixed'?pointDatasets():[pointDataset(filter)].filter(Boolean)).flatMap(juryTasks);
 const scope=shuffled(pool.filter(q=>q.verdict==='insufficient'))[0],yes=shuffled(pool.filter(q=>q.verdict==='supports'))[0];
 const key=q=>q.dataset+':'+(q.pair?([...q.pair].sort().join('|')):'scope');
 const used=new Set([key(scope),key(yes)]),no=shuffled(pool.filter(q=>q.verdict==='contradicts'&&!used.has(key(q))))[0];
 const items=[scope,yes,no].filter(Boolean);if(no)used.add(key(no));
 for(const q of shuffled(pool.filter(q=>q.pair)))if(items.length<6&&!used.has(key(q))){items.push(q);used.add(key(q))}
 transient.graphJury={filter,items:shuffled(items),index:0,selected:['',''],noPair:false,clickSlot:0,stage:'collect',number:'',verdict:null,score:0,results:[],done:false};
}
function renderGraphJury(){
 if(!transient.graphJury)beginGraphJury();
 const s=transient.graphJury,q=s.items[s.index],d=pointDataset(q.dataset),max=s.items.reduce((a,x)=>a+(x.pair?3:2),0);
 const coords=d.series.flatMap((sr,j)=>d.x.map((x,i)=>({id:j+':'+i,label:reading(d,j,i)})));
 const top=gameHeader('Graph Jury','Decide whether a statement is supported, contradicted, or not established by the plotted measurements. First collect the two relevant readings, then quantify and judge the evidence.')+
 '<div class="toolbar"><label for="jury-filter">Scenario</label><select id="jury-filter"><option value="mixed" '+selected('mixed',s.filter)+'>Mixed graphs</option>'+options(pointDatasets(),s.filter)+'</select><button id="jury-new">New trial</button></div>'+advancedScore(s.score+' / '+max,(s.done?s.items.length:s.index+1)+' / '+s.items.length+' claims');
 function pointFor(id){if(!id)return null;const [series,index]=id.split(':').map(Number);return {series,index}}
 const chosen=s.stage==='collect'?pointFor(s.selected[(s.clickSlot+1)%2]||s.selected[s.clickSlot]):pointFor(q.pair?.[0]);
 const chart='<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+drawChart(d,{target:s.stage==='collect',chosen})+'<details><summary>Accessible data table</summary>'+table(d)+'</details></section>';
 let side='<section class="card"><h2>Claim on trial</h2><div class="statement">'+esc(q.claim)+'</div>';
 if(s.done){
  setMain(top+'<section class="card"><h2>Jury debrief</h2><div class="statbig">'+s.score+' / '+max+'</div><ul class="result-list">'+s.results.map(r=>'<li><strong>'+esc(r.q.claim)+'</strong><p>'+esc(r.q.verdict==='supports'?'Supported by these data':r.q.verdict==='contradicts'?'Contradicted by these data':'Not established by this graph')+' — '+esc(r.q.why)+'</p><p class="small muted">'+r.points+' / '+(r.q.pair?3:2)+' points</p></li>').join('')+'</ul><button id="jury-again" class="primary">Hear another trial</button></section>');
 }else{
  if(s.stage==='collect'){
   side+='<p>Choose the two observations named in the statement (either order), or declare that no pair of measurements can establish it. Click plotted markers to fill Reading 1 and then Reading 2, or use the dropdowns.</p>'+
   [0,1].map(k=>'<div class="field"><label for="jury-reading-'+k+'">Reading '+(k+1)+'</label><select id="jury-reading-'+k+'"><option value="">Choose observation</option>'+coords.map(x=>'<option value="'+x.id+'" '+selected(x.id,s.selected[k])+'>'+esc(x.label)+'</option>').join('')+'</select></div>').join('')+
   '<button id="jury-evidence" class="primary" '+(!s.selected.every(Boolean)||s.selected[0]===s.selected[1]?'disabled':'')+'>Submit readings</button> <button id="jury-no-pair">No pair can establish claim</button>';
  }else{
   const evidenceText=q.pair?'The relevant readings are '+coords.find(x=>x.id===q.pair[0]).label+' and '+coords.find(x=>x.id===q.pair[1]).label+'.':'A single pair cannot demonstrate the exact causal mechanism.';
   side+=boxFeedback(s.evidenceRight?'good':'bad',s.evidenceRight?'Relevant evidence identified':'Reconsider what evidence is needed',evidenceText);
   if(q.pair)side+='<div class="field"><label for="jury-number">Absolute difference ('+esc(q.unit)+')</label><input id="jury-number" type="number" step="any" value="'+esc(s.number)+'" '+(s.stage==='review'?'disabled':'')+'></div>';
   side+='<h3>Verdict</h3><div class="quiz-options">'+[['supports','Supported by the observed values'],['contradicts','Contradicted by the observed values'],['insufficient','Not established by the graph alone']].map(([id,label])=>'<button data-jury-verdict="'+id+'" class="option '+(s.verdict===id?'selected':'')+' '+(s.stage==='review'&&id===q.verdict?'correct':'')+'" aria-pressed="'+(s.verdict===id)+'" '+(s.stage==='review'?'disabled':'')+'>'+label+'</button>').join('')+'</div>';
   if(s.stage==='judge')side+='<button id="jury-judge" class="primary">Deliver verdict</button><div id="jury-error"></div>';
   else side+=boxFeedback(s.results.at(-1).verdict?'good':'bad',s.results.at(-1).verdict?'Correct verdict':'Review the evidence',q.why)+(q.pair?'<p>Exact absolute difference: <strong>'+fmt(q.diff)+' '+esc(q.unit)+'</strong></p>':'')+'<button id="jury-next" class="primary">'+(s.index===s.items.length-1?'See debrief':'Next claim')+'</button>';
  }
  setMain(top+'<div class="workspace">'+chart+side+'</section></div>');
  function pick(k,id){s.selected[k]=id;s.clickSlot=(k+1)%2;renderGraphJury();$('#jury-reading-'+k)?.focus()}
  for(const k of [0,1])handler('jury-reading-'+k,'change',e=>pick(k,e.target.value));
  bind('[data-target-point]',e=>{if(s.stage!=='collect')return;pick(s.clickSlot,e.dataset.targetPoint)});
  function collect(noPair){
   if(s.stage!=='collect')return;if(!noPair&&(!s.selected.every(Boolean)||s.selected[0]===s.selected[1]))return;
   s.evidenceRight=q.pair===null?noPair:!noPair&&s.selected.every(id=>q.pair.includes(id));s.score+=Number(s.evidenceRight);record({id:'jury-'+q.id+'-evidence',objective:'data',difficulty:'analyze'},s.evidenceRight);s.stage='judge';renderGraphJury();if(q.pair)$('#jury-number')?.focus();
  }
  handler('jury-evidence','click',()=>collect(false));handler('jury-no-pair','click',()=>collect(true));
  handler('jury-number','input',e=>s.number=e.target.value);
  bind('[data-jury-verdict]',e=>{if(s.stage!=='judge')return;s.verdict=e.dataset.juryVerdict;renderGraphJury();$('[data-jury-verdict="'+s.verdict+'"]',main)?.focus()});
  handler('jury-judge','click',()=>{
   if(s.stage!=='judge')return;if(!s.verdict||(q.pair&&!s.number.trim())){$('#jury-error').innerHTML=boxFeedback('info','Complete the verdict',q.pair?'Enter the absolute difference and choose a verdict.':'Choose a verdict.');return}
   const number=q.pair?Number.isFinite(+s.number)&&Math.abs(+s.number-q.diff)<.00001:null,verdict=s.verdict===q.verdict;
   const points=Number(s.evidenceRight)+Number(number===true)+Number(verdict);s.score+=Number(number===true)+Number(verdict);
   s.results.push({q,number,verdict,evidence:s.evidenceRight,points});if(q.pair)record({id:'jury-'+q.id+'-diff',objective:'data',difficulty:'apply'},number);record({id:'jury-'+q.id+'-verdict',objective:'data',difficulty:'analyze'},verdict);
   s.stage='review';renderGraphJury();$('#jury-next')?.focus();
  });
  handler('jury-next','click',()=>{if(s.stage!=='review')return;if(s.index===s.items.length-1){s.done=true;complete('graphjury');gameBest('graphjury-'+s.filter,s.score,max)}else{s.index++;s.selected=['',''];s.clickSlot=0;s.noPair=false;s.number='';s.verdict=null;s.stage='collect'}renderGraphJury()});
 }
 handler('jury-filter','change',e=>{beginGraphJury(e.target.value);renderGraphJury()});
 for(const id of ['jury-again','jury-new'])handler(id,'click',()=>{beginGraphJury(s.filter);renderGraphJury()});
}

// Plot Builder: fixed exact tick spacing for these authored educational data sets.
function beginPlotBuilder(id){
 const d=byId(available(TG.plots),id)??available(TG.plots)[0];
 transient.plotBuilder={id:d.id,stage:'axes',xAxis:'',yAxis:'',score:0,axisResult:null,placed:[],selected:{i:null,v:null},missed:[],feedback:null,trend:null,done:false};
}
function axisLabel(name,unit){return name+(unit&&unit!=='category'?' ('+unit+')':'')}
function plotBuilderSvg(d,s){
 const W=640,H=350,L=72,R=28,T=20,B=68,PW=W-L-R,PH=H-T-B,isBar=d.chartType==='bar',lo=d.ticks[0],hi=d.ticks.at(-1);
 const x=i=>isBar?L+PW*(i+.5)/d.x.length:L+PW*i/(d.x.length-1),y=v=>T+PH*(hi-v)/(hi-lo);
 const chart=['<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(d.title+'; interactive plotting grid. Use the observation and value controls to enter the same coordinates.')+'"><rect x="'+L+'" y="'+T+'" width="'+PW+'" height="'+PH+'" rx="5" fill="#0f1d2a"/>'];
 for(const t of d.ticks)chart.push('<line x1="'+L+'" y1="'+y(t)+'" x2="'+(W-R)+'" y2="'+y(t)+'" stroke="#31475b"/><text x="'+(L-9)+'" y="'+(y(t)+4)+'" class="plot-ticks" text-anchor="end">'+t+'</text>');
 d.x.forEach((v,i)=>chart.push('<line x1="'+x(i)+'" y1="'+T+'" x2="'+x(i)+'" y2="'+(H-B)+'" stroke="#294157" stroke-dasharray="3 5"/><text x="'+x(i)+'" y="'+(H-B+20)+'" class="plot-ticks" text-anchor="middle">'+esc(v)+'</text>'));
 chart.push('<line x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(H-B)+'" stroke="#90b0c5"/><line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="#90b0c5"/><text class="plot-label" x="'+(L+PW/2)+'" y="'+(H-12)+'" text-anchor="middle">'+esc(axisLabel(d.xName,d.xUnit))+'</text><text class="plot-label" x="17" y="'+(T+PH/2)+'" transform="rotate(-90 17 '+(T+PH/2)+')" text-anchor="middle">'+esc(axisLabel(d.yName,d.yUnit))+'</text>');
 const vals=d.series[0].values;
 if(isBar){const width=Math.min(85,PW/d.x.length*.55);for(const i of s.placed)chart.push('<rect x="'+(x(i)-width/2)+'" y="'+y(vals[i])+'" width="'+width+'" height="'+(y(0)-y(vals[i]))+'" rx="3" fill="#8fceff"/>')}
 else{for(let i=1;i<vals.length;i++)if(s.placed.includes(i-1)&&s.placed.includes(i))chart.push('<line x1="'+x(i-1)+'" y1="'+y(vals[i-1])+'" x2="'+x(i)+'" y2="'+y(vals[i])+'" stroke="#8fceff" stroke-width="3"/>');for(const i of s.placed)chart.push('<circle cx="'+x(i)+'" cy="'+y(vals[i])+'" r="5.5" fill="#8fceff"/>')}
 if(s.stage==='plot'){
  if(s.selected.i!==null&&s.selected.v!==null)chart.push('<circle cx="'+x(s.selected.i)+'" cy="'+y(s.selected.v)+'" r="8" fill="none" stroke="#ffc579" stroke-width="3" pointer-events="none"/>');
  d.x.forEach((_,i)=>d.ticks.forEach(v=>chart.push('<circle class="plot-snap" cx="'+x(i)+'" cy="'+y(v)+'" r="10" fill="transparent" data-plot-grid="'+i+':'+v+'" aria-hidden="true"><title>'+esc(d.x[i]+' / '+v+' '+d.yUnit)+'</title></circle>')));
 }
 chart.push('</svg>');return '<div class="chart-wrap">'+chart.join('')+'</div>';
}
function renderPlotBuilder(){
 if(!transient.plotBuilder)beginPlotBuilder();
 const s=transient.plotBuilder,d=byId(TG.plots,s.id),values=d.series[0].values,next=d.x.findIndex((_,i)=>!s.placed.includes(i)),max=d.x.length+3;
 const top=gameHeader('Plot Builder','Build a graph from a table. Assign quantities and units to the axes, place each observed value on the exact grid, then describe the completed graph.')+
 '<div class="toolbar"><label for="plot-dataset">Dataset</label><select id="plot-dataset">'+options(available(TG.plots),s.id)+'</select><button id="plot-reset">Start over</button></div>'+advancedScore(s.score+' / '+max,s.placed.length+' / '+d.x.length+' plotted observations');
 const inputTable='<div class="chart-table"><table><thead><tr><th scope="col">'+esc(axisLabel(d.xName,d.xUnit))+'</th><th scope="col">'+esc(axisLabel(d.yName,d.yUnit))+'</th></tr></thead><tbody>'+d.x.map((x,i)=>'<tr class="'+(next===i?'highlight':'')+'"><th scope="row">'+esc(x)+(s.placed.includes(i)?' ✓':'')+'</th><td>'+fmt(values[i])+'</td></tr>').join('')+'</tbody></table></div>';
 const graph='<section class="card"><h2>'+esc(d.title)+'</h2><p class="small muted">'+esc(d.context)+'</p>'+inputTable+(s.stage==='axes'?'':plotBuilderSvg(d,s))+'</section>';
 const xLabel=axisLabel(d.xName,d.xUnit),yLabel=axisLabel(d.yName,d.yUnit);
 const trends=[['increase','Final/last value is greater than first'],['decrease','Final/last value is less than first'],['same','Final/last value is equal to first']];
 const correctTrend=values.at(-1)>values[0]?'increase':values.at(-1)<values[0]?'decrease':'same';
 let side;
 if(s.done){
  side='<section class="card"><h2>Graph complete</h2><div class="statbig">'+s.score+' / '+max+'</div>'+boxFeedback(s.trend===correctTrend?'good':'bad','Describe the comparison',trends.find(t=>t[0]===correctTrend)[1]+': '+fmt(values.at(-1))+' '+d.yUnit+' compared with '+fmt(values[0])+' '+d.yUnit+'.')+'<p>A graph displays measurements; the qualitative comparison describes the relationship, while the two numerical readings are quantitative evidence.</p><button class="primary" id="plot-next">Next dataset</button></section>';
 }else if(s.stage==='axes'){
  const labels=[xLabel,yLabel,'Observation label (no measurement)','Model name (category)'];
  side='<section class="card"><h2>Set the axes</h2><p>Which quantity belongs on each axis? Include the correct measurement units.</p><div class="field"><label for="plot-xaxis">Horizontal axis (x)</label><select id="plot-xaxis"><option value="">Choose axis label</option>'+labels.map(v=>'<option value="'+esc(v)+'" '+selected(v,s.xAxis)+'>'+esc(v)+'</option>').join('')+'</select></div><div class="field"><label for="plot-yaxis">Vertical axis (y)</label><select id="plot-yaxis"><option value="">Choose axis label</option>'+[...labels].reverse().map(v=>'<option value="'+esc(v)+'" '+selected(v,s.yAxis)+'>'+esc(v)+'</option>').join('')+'</select></div><button id="plot-axis-check" class="primary">Build grid</button><div id="plot-error"></div></section>';
 }else if(s.stage==='plot'){
  side='<section class="card">'+(s.axisResult?boxFeedback(s.axisResult.x&&s.axisResult.y?'good':'info','Correct axes','Horizontal: '+xLabel+'. Vertical: '+yLabel+'.'):'')+'<h2>Plot observation '+(next+1)+'</h2><p class="question-text">Use the highlighted table row for '+esc(d.x[next])+(d.xUnit==='category'?'':' '+esc(d.xUnit))+'. Select the corresponding grid intersection'+(d.chartType==='bar'?' to set the height of the bar': '')+'.</p><p class="small muted">Click the grid, or choose both coordinates below.</p>'+
  '<div class="field"><label for="plot-x">Horizontal position</label><select id="plot-x"><option value="">Choose position</option>'+d.x.map((x,i)=>'<option value="'+i+'" '+selected(i,s.selected.i)+'>'+esc(x)+(d.xUnit==='category'?'':' '+esc(d.xUnit))+'</option>').join('')+'</select></div><div class="field"><label for="plot-y">Vertical value ('+esc(d.yUnit)+')</label><select id="plot-y"><option value="">Choose value</option>'+d.ticks.map(v=>'<option value="'+v+'" '+selected(v,s.selected.v)+'>'+v+'</option>').join('')+'</select></div>'+
  '<button id="plot-place" class="primary" '+(s.selected.i===null||s.selected.v===null?'disabled':'')+'>Place '+(d.chartType==='bar'?'bar':'point')+'</button>'+(s.feedback?boxFeedback(s.feedback.right?'good':'bad',s.feedback.right?'Observation plotted':'Recheck coordinates',s.feedback.text):'')+'</section>';
 }else{
  side='<section class="card"><h2>Describe the completed graph</h2><p>Which qualitative statement accurately compares the first and last '+(d.chartType==='bar'?'categories':'observations')+'?</p><div class="quiz-options">'+trends.map(([id,label])=>'<button data-plot-trend="'+id+'" class="option">'+label+'</button>').join('')+'</div></section>';
 }
 setMain(top+'<div class="workspace">'+graph+side+'</div>');
 handler('plot-xaxis','change',e=>s.xAxis=e.target.value);handler('plot-yaxis','change',e=>s.yAxis=e.target.value);
 handler('plot-axis-check','click',()=>{if(s.stage!=='axes')return;if(!s.xAxis||!s.yAxis){$('#plot-error').innerHTML=boxFeedback('info','Set both axes','Choose a horizontal and vertical axis label.');return}const x=s.xAxis===xLabel,y=s.yAxis===yLabel;s.score+=Number(x)+Number(y);s.axisResult={x,y};record({id:'plot-'+d.id+'-x',objective:'data',difficulty:'apply'},x);record({id:'plot-'+d.id+'-y',objective:'data',difficulty:'apply'},y);s.stage='plot';renderPlotBuilder()});
 function selectPoint(i,v){s.selected={i,v};renderPlotBuilder()}
 bind('[data-plot-grid]',e=>{if(s.stage!=='plot')return;const [i,v]=e.dataset.plotGrid.split(':').map(Number);selectPoint(i,v);$('#plot-place')?.focus()});
 handler('plot-x','change',e=>{selectPoint(e.target.value===''?null:+e.target.value,s.selected.v);$('#plot-x')?.focus()});handler('plot-y','change',e=>{selectPoint(s.selected.i,e.target.value===''?null:+e.target.value);$('#plot-y')?.focus()});
 handler('plot-place','click',()=>{
  if(s.stage!=='plot'||s.selected.i===null||s.selected.v===null)return;
  const right=s.selected.i===next&&s.selected.v===values[next];
  if(right){if(!s.missed.includes(next)){s.score++;record({id:'plot-'+d.id+'-'+next,objective:'data',difficulty:'apply'},true)}s.placed.push(next);s.selected={i:null,v:null};s.feedback={right:true,text:'Correct placement for '+d.x[next]+'.'};if(s.placed.length===d.x.length)s.stage='trend';}
  else{if(!s.missed.includes(next)){s.missed.push(next);record({id:'plot-'+d.id+'-'+next,objective:'data',difficulty:'apply'},false)}s.feedback={right:false,text:s.selected.i!==next?'The horizontal position must match the highlighted observation.':'The vertical position must match its measured value. Try again.'}}
  renderPlotBuilder();
 });
 bind('[data-plot-trend]',e=>{if(s.stage!=='trend')return;s.trend=e.dataset.plotTrend;const right=s.trend===correctTrend;s.score+=Number(right);record({id:'plot-'+d.id+'-trend',objective:'data',difficulty:'analyze'},right);s.done=true;complete('plotbuilder');gameBest('plotbuilder-'+d.id,s.score,max);renderPlotBuilder();$('#plot-next')?.focus()});
 handler('plot-dataset','change',e=>{beginPlotBuilder(e.target.value);renderPlotBuilder()});handler('plot-reset','click',()=>{beginPlotBuilder(d.id);renderPlotBuilder()});
 handler('plot-next','click',()=>{const all=available(TG.plots);beginPlotBuilder(all[(all.findIndex(x=>x.id===d.id)+1)%all.length].id);renderPlotBuilder()});
}

let bxSession=null;
function mountBx(activity){
 setMain('<div id="bx-root"></div>');
 bxSession=window.BiologyExpansion.mount(document.getElementById('bx-root'),{activity,course,assetBase:'assets/expansion-01/',
  onAttempt:a=>record({id:a.id,objective:a.objective,difficulty:a.difficulty},a.correct),
  onComplete:r=>complete(r.id),onNavigate:()=>{location.hash='#games';}});
}
function render(){
 if(bxSession){try{bxSession.destroy();}catch{}bxSession=null;}
 if(window.Animate)window.Animate.stop();
 if(route!=='glucose')pauseGlucose();
 const f={home:renderHome,homeo2:()=>window.Homeo2.render({esc,setMain,pageHead,announce,record,complete}),cls12:()=>window.Cls12.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),cas13:()=>window.Cas13.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),clm14:()=>window.Clm14.render({esc,setMain,pageHead,announce,record,complete}),evo11:()=>window.Evo11.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),eco10:()=>window.Eco10.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),trans9:()=>window.Trans9.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),gen8:()=>window.Gen8.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),energy7:()=>window.Energy7.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),micro6:()=>window.Micro6.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),obs5:()=>window.Obs5.render({esc,setMain,pageHead,announce,record,complete,course:()=>course}),div4:()=>window.Div4.render({esc,setMain,pageHead,announce,record,complete}),animate:()=>window.Animate.render({esc,setMain,pageHead,announce,record,complete}),levels3:()=>window.Levels3.render({esc,setMain,pageHead,announce,record,complete}),zoomladder:()=>mountBx('zoomladder'),membranebalance:()=>mountBx('membranebalance'),controlledcomparison:()=>mountBx('controlledcomparison'),cards123:()=>window.Cards123.render({esc,setMain,pageHead,announce}),lessons123:()=>window.Lessons123.render({esc,setMain,pageHead,announce}),games123:()=>window.Games123.render({esc,setMain,pageHead,announce}),'hub-learn':()=>renderHub('learn'),'hub-practice':()=>renderHub('practice'),'hub-labs':()=>renderHub('labs'),'hub-games':()=>renderHub('games'),'hub-tests':()=>renderHub('tests'),graph:renderGraph,evidence:renderEvidence,feedback:renderFeedback,glucose:renderGlucose,control:renderControl,cells:renderCell,sequence:renderSequence,cer:renderCer,practice:renderPractice,flashcards:renderFlash,lessons:renderLessons,unit1lab:()=>window.UnitOneLab.render({esc,setMain,pageHead,announce}),meiosis:()=>window.MeiosisLab.render({esc,setMain,pageHead,announce}),mitosis:()=>window.MitosisSorter.render({esc,setMain,pageHead,announce}),karyotype:()=>window.KaryotypeReader.render({esc,setMain,pageHead,announce}),decoder:()=>window.ProteinDecoder.render({esc,setMain,pageHead,announce}),units:()=>window.UnitsReview.render({esc,setMain,shuffled,pageHead,announce,unit4:()=>D.questions.filter(q=>q.format==='mcq'&&(q.courses||[]).includes(course)).map(q=>{const c=q.options.find(o=>o.id===q.correctOptionId);return ['o_'+q.objective,q.prompt,c.text,q.options.filter(o=>o.id!==q.correctOptionId).map(o=>o.text),q.explanation,'Unit 4 \u00B7 '+(objectiveNames[q.objective]||q.objective)]})}),progress:renderProgress,team:renderTeam,cellchallenge:renderCellChallenge,casefiles:renderCaseFile,match:renderMatch,adaptive:renderAdaptive,classify:renderClassification,repair:renderRepair,myths:renderMyths,workshop:renderWorkshopExam,systemsgallery:renderSystemsGallery,visualevidence:renderVisualEvidence,games:renderGames,reviewboard:renderReviewBoard,linklab:renderLinkLab,vault:renderVault,rescue:renderRescue,pointtarget:renderPointTarget,storymatch:renderStoryMatch,biomatrix:renderBioMatrix,systemroute:renderSystemRoute,graphrepair:renderGraphRepair,feedbackpilot:renderFeedbackPilot,reporteditor:renderReportEditor,cellinvestigation:renderCellInvestigation,cascade:renderCascade,graphjury:renderGraphJury,plotbuilder:renderPlotBuilder}[route]??renderHome;
 f();
}
$('#course').value=course;
$('#course').addEventListener('change',e=>{pauseGlucose();course=e.target.value==='accel'?'accel':'prep';memory.course=course;transient={};save();refreshNav();render();status('Switched to Biology '+(course==='prep'?'Prep':'Accel')+'.')});
$('#progress-button').addEventListener('click',()=>{if(route==='progress')location.hash='home';else location.hash='progress'});
document.querySelector('.skip')?.addEventListener('click',e=>{e.preventDefault();main.focus();});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-preset]');if(a){memory.pendingPreset=a.dataset.preset;if(window.UnitsReview)window.UnitsReview.preset=a.dataset.preset;}});
window.addEventListener('hashchange',navigate);
window.addEventListener('pagehide',pauseGlucose);
navigate();

})();
