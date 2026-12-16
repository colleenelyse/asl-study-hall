/* Portable, dependency-free expansion; do not overwrite existing Biology Study Lab. */
(function(root,factory){
 const data=typeof module==='object'&&module.exports?require('./expansion-data.js'):root.BIOLOGY_EXPANSION_DATA;
 const api=factory(data);if(typeof module==='object'&&module.exports)module.exports=api;else root.BiologyExpansion=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(D){
'use strict';
const games=[
 {id:'zoomladder',title:'Zoom Ladder',summary:'Arrange six real-looking organization illustrations, then connect every level to the next.',objective:'organization',image:'level-cardiac-muscle-tissue.png'},
 {id:'membranebalance',title:'Membrane Balance',summary:'Control two fictional exchange gates and keep internal nutrient and waste counts within target ranges.',objective:'homeostasis',image:'level-cardiac-muscle-cell.png'},
 {id:'controlledcomparison',title:'Controlled Comparison',summary:'Choose a fair pair of trials, compare measurements, build evidence, and evaluate conclusions.',objective:'data',image:'level-heart-organ.png'}
];
const shuffle=(arr,rng=Math.random)=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const eligible=(items,c)=>items.filter(x=>x.courses.includes(c));
const available=(game,c)=>game==='membranebalance'?eligible(D.membrane,c):game==='controlledcomparison'?eligible(D.comparisons,c):[];
const idOf=(arr,id)=>arr.find(x=>x.id===id);
const fmt=n=>String(n);
const validCourse=c=>c==='accel'?'accel':'prep';
const inRange=(v,lo,hi)=>v>=lo&&v<=hi;
const gameDef=id=>idOf(games,id);
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function initialZoom(rng){
 return {stage:'arrange',cards:shuffle(D.levels.map(x=>x.id),rng),slots:Array(6).fill(null),selected:null,missed:[],score:0,max:11,link:0,linkResults:[],linkOptions:[],message:null,done:false};
}
function prepareTurn(s){
 const [request,produced]=s.events[s.i],used=Math.min(request,s.insideN);
 s.before={n:s.insideN,w:s.insideW};s.insideN-=used;s.usedN+=used;s.insideW+=produced;s.generatedW+=produced;
 s.event={request,produced,used};s.sensed={n:s.insideN,w:s.insideW};s.gates={nutrient:null,waste:null};s.stage='choose';s.message=null;
}
function initialMembrane(m,rng){
 const s={mission:m.id,events:shuffle(m.events.map(x=>[...x]),rng),i:0,insideN:4,outsideN:20,insideW:1,outsideW:0,usedN:0,generatedW:0,
           initialN:24,initialW:1,history:[],score:0,max:m.events.length*2,done:false};
 prepareTurn(s);return s;
}
function isFair(a,b){return a.id!==b.id&&a.factor!==b.factor&&a.controls.every((v,k)=>v===b.controls[k]);}
function pairedCorrect(c,ids){return ids.length===2&&ids.every(x=>c.rows.some(r=>r.id===x))&&isFair(idOf(c.rows,ids[0]),idOf(c.rows,ids[1]));}
function initialComparison(c,rng){
 return {case:c.id,rows:shuffle(c.rows.map(r=>r.id),rng),chosen:[],pair:null,missedPair:false,attemptedPairs:[],answer:'',relation:null,kind:null,conclusion:null,stage:'pair',score:0,max:5,done:false,message:null};
}
function init(game,course='prep',scenario,rng=Math.random){
 course=validCourse(course);
 if(!gameDef(game))throw Error('Unknown expansion activity: '+game);
 let s;
 if(game==='zoomladder')s=initialZoom(rng);
 if(game==='membranebalance'){const options=available(game,course),m=idOf(options,scenario)||options[0];s=initialMembrane(m,rng)}
 if(game==='controlledcomparison'){const options=available(game,course),c=idOf(options,scenario)||options[0];s=initialComparison(c,rng)}
 return {game,course,...s};
}
function event(id,objective,correct){return {id:'exp01-'+id,objective,difficulty:'apply',correct:Boolean(correct)}}
function relation(a,b){return a>b?'higher':a<b?'lower':'equal'}
function exact(raw,expected){return typeof raw==='string'&&raw.trim()!==''&&Number.isFinite(+raw)&&Math.abs(+raw-expected)<1e-6}
function move(previous,action,rng=Math.random){
 const s=clone(previous),attempts=[];let completed=false;const emit=(id,obj,right)=>attempts.push(event(id,obj,right));
 if(!action||s.done)return {state:s,attempts,completed};
 const v=action.value;
 if(s.game==='zoomladder'){
  if(s.stage==='arrange'){
   if(action.type==='select'&&s.cards.includes(v)&&!s.slots.includes(v)){s.selected=v;s.message=null}
   if(action.type==='place'&&s.selected&&Number.isInteger(+v)&&+v>=0&&+v<6&&!s.slots[+v]){
    const i=+v,card=s.selected,right=D.levels[i].id===card,key='zoom-'+card;
    if(right){s.slots[i]=card;if(!s.missed.includes(card)){s.score++;emit(key,'organization',true)}s.selected=null;s.message={right:true,text:D.levels[i].why};
     if(s.slots.every(Boolean)){s.stage='links';s.link=0;s.linkOptions=shuffle([D.links[0].correct,...D.links[0].wrong],rng);s.message=null}
    }else{if(!s.missed.includes(card)){s.missed.push(card);emit(key,'organization',false)}s.message={right:false,text:'That image belongs at a different level. Compare the scale of the individual structure with the neighboring levels.'}}
   }
  }else if(s.stage==='links'){
   const link=D.links[s.link];
   if(action.type==='link'&&!s.linkResults[s.link]&&s.linkOptions.includes(v)){
    const right=v===link.correct;s.score+=Number(right);s.linkResults.push({right,selected:v});emit('zoom-'+link.id,'organization',right);s.message={right,text:link.why};
   }
   if(action.type==='next'&&s.linkResults[s.link]){
    if(s.link===D.links.length-1){s.done=true;s.stage='done';completed=true}
    else{s.link++;const next=D.links[s.link];s.linkOptions=shuffle([next.correct,...next.wrong],rng);s.message=null}
   }
  }
 }
 if(s.game==='membranebalance'){
  if(s.stage==='choose'){
   if(action.type==='gate-nutrient'&&['open','closed'].includes(v))s.gates.nutrient=v;
   if(action.type==='gate-waste'&&['open','closed'].includes(v))s.gates.waste=v;
   if(action.type==='advance'&&s.gates.nutrient!==null&&s.gates.waste!==null){
    const n=s.gates.nutrient==='open'?Math.min(2,s.outsideN):0,w=s.gates.waste==='open'?Math.min(2,s.insideW):0;
    s.insideN+=n;s.outsideN-=n;s.insideW-=w;s.outsideW+=w;
    const nRight=inRange(s.insideN,3,5),wRight=inRange(s.insideW,0,2);
    s.score+=Number(nRight)+Number(wRight);emit('membrane-'+s.mission+'-'+s.i+'-nutrient','homeostasis',nRight);emit('membrane-'+s.mission+'-'+s.i+'-waste','homeostasis',wRight);
    s.history.push({turn:s.i+1,used:s.event.used,unmet:s.event.request-s.event.used,produced:s.event.produced,sensedN:s.sensed.n,sensedW:s.sensed.w,entered:n,exited:w,afterN:s.insideN,afterW:s.insideW,nRight,wRight});
    s.message={right:nRight&&wRight,text:'Nutrient count '+s.insideN+' (target 3–5); waste count '+s.insideW+' (target 0–2). '+(nRight&&wRight?'Both are within their model ranges.':'Use the sensor readings before the next exchange.')};s.stage='review';
   }
  }else if(s.stage==='review'&&action.type==='next'){
   if(s.i===s.events.length-1){s.stage='done';s.done=true;completed=true}else{s.i++;prepareTurn(s)}
  }
 }
 if(s.game==='controlledcomparison'){
  const c=idOf(D.comparisons,s.case);
  if(s.stage==='pair'){
   if(action.type==='trial'&&s.rows.includes(v)){s.chosen=s.chosen.includes(v)?s.chosen.filter(x=>x!==v):s.chosen.length<2?[...s.chosen,v]:[s.chosen[1],v];s.message=null}
   if(action.type==='check-pair'&&s.chosen.length===2){
    const right=pairedCorrect(c,s.chosen);
    const [a,b]=s.chosen.map(x=>idOf(c.rows,x));
    if(right){
     if(!s.missedPair){s.score++;emit('comparison-'+c.id+'-pair','data',true)}
     s.pair=[...s.chosen].sort((x,y)=>s.rows.indexOf(x)-s.rows.indexOf(y));s.stage='measure';s.message={right:true,text:'Fair comparison: the selected factor differs while all listed controls match.'};
    }else{
     if(!s.missedPair){s.missedPair=true;emit('comparison-'+c.id+'-pair','data',false)}
     s.attemptedPairs.push([...s.chosen]);const mismatched=c.controls.filter((_,i)=>a.controls[i]!==b.controls[i]);s.message={right:false,text:(a.factor===b.factor?'The factor is the same in both trials. ':'')+(mismatched.length?'Different controls: '+mismatched.join(', ')+'. ':'')+'Choose another pair.'};
    }
   }
  }else if(s.stage==='measure'){
   if(action.type==='number')s.answer=String(v??'');
   if(action.type==='relation'&&['higher','lower','equal'].includes(v))s.relation=v;
   if(action.type==='kind'&&['quantitative','qualitative','reasoning'].includes(v))s.kind=v;
   if(action.type==='check-measure'){
    if(!s.answer.trim()||s.relation===null||s.kind===null){s.message={right:false,text:'Enter the difference, choose the comparison, and classify the statement.'}}
    else{
     const [a,b]=s.pair.map(x=>idOf(c.rows,x)),expected=Math.abs(a.value-b.value),r=relation(a.value,b.value),nRight=exact(s.answer,expected),rRight=s.relation===r,kRight=s.kind==='qualitative';
     s.measureResults={number:nRight,relation:rRight,kind:kRight};s.score+=Number(nRight)+Number(rRight)+Number(kRight);emit('comparison-'+c.id+'-number','data',nRight);emit('comparison-'+c.id+'-relation','data',rRight);emit('comparison-'+c.id+'-kind','data',kRight);
     s.stage='conclusion';s.message={right:nRight&&rRight&&kRight,text:'Exact absolute difference = '+fmt(expected)+' '+c.unit+'. The first selected trial is '+r+(r==='equal'?' to the second':' than the second')+'. This relationship without a numerical value is a qualitative observation.'};
    }
   }
  }else if(s.stage==='conclusion'&&action.type==='conclusion'&&['model','proof','unrelated'].includes(v)){
   const right=v==='model';s.conclusion=v;s.score+=Number(right);emit('comparison-'+c.id+'-conclusion','cer',right);s.stage='done';s.done=true;completed=true;
   s.message={right,text:c.why+' These controlled fictional trials support the modeled comparison; they do not establish a universal real-world causal law.'};
  }
 }
 return {state:s,attempts,completed};
}
function pool(n,kind){const capped=Math.min(n,24);return '<div class="bx-particles" aria-hidden="true">'+Array.from({length:capped},()=>'<span class="bx-particle '+kind+'"></span>').join('')+'</div>'}
function selectOption(v,current,label=v){return '<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(label)+'</option>'}
const button=(label,type,value='',extra='',disabled=false)=>'<button type="button" data-bx-action="'+esc(type)+'" data-bx-value="'+esc(value)+'" class="bx-button '+extra+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const feedback=m=>m?'<div class="bx-feedback '+(m.right?'bx-good':'bx-bad')+'" role="status"><strong>'+(m.right?'Correct':'Review')+'</strong><p>'+esc(m.text)+'</p></div>':'';
function cardImage(card,assetBase){return '<img src="'+esc(assetBase+card.file)+'" alt="'+esc(card.alt)+'" loading="eager">'}
function trialName(s,id){return 'Trial '+(s.rows.indexOf(id)+1)}
function imageCard(card,assetBase){return '<figure class="bx-figure">'+cardImage(card,assetBase)+'<figcaption>'+esc(card.name)+'</figcaption></figure>'}
function renderZoom(s,assetBase){
 if(s.done||s.stage==='links'){
  const link=D.links[s.link],a=idOf(D.levels,link.from),b=idOf(D.levels,link.to),r=s.linkResults[s.link];
  const ladder='<div class="bx-complete-ladder">'+D.levels.map(c=>'<div>'+cardImage(c,assetBase)+'<strong>'+esc(c.level)+'</strong><small>'+esc(c.name)+'</small></div>').join('')+'</div>';
  if(s.done)return '<section class="bx-card"><h2>Organization ladder complete</h2>'+ladder+'<div class="bx-debrief">'+D.levels.map(c=>'<p><strong>'+esc(c.level)+':</strong> '+esc(c.why)+'</p>').join('')+'</div>'+button('Shuffle and replay','restart','','bx-primary')+'</section>';
  return '<section class="bx-card"><h2>Connect the levels</h2><p class="bx-muted">Relationship '+(s.link+1)+' of 5</p><div class="bx-two-images">'+imageCard(a,assetBase)+'<span aria-hidden="true" class="bx-connector">→</span>'+imageCard(b,assetBase)+'</div><h3>How does the smaller example connect to the larger example?</h3><div class="bx-options">'+s.linkOptions.map(o=>button(o,'link',o,r&&o===link.correct?'bx-correct':'',!!r)).join('')+'</div>'+feedback(s.message)+(r?button(s.link===4?'Finish ladder':'Next relationship','next','','bx-primary'):'')+'</section>';
 }
 const availableCards=s.cards.filter(id=>!s.slots.includes(id));
 return '<section class="bx-card"><h2>Arrange smallest to largest</h2><p>Select an illustration, then choose its level. Each picture is a separate example; images are not to scale.</p><div class="bx-image-bank">'+availableCards.map((id,i)=>{const c=idOf(D.levels,id);return '<button type="button" class="bx-image-choice '+(s.selected===id?'bx-selected':'')+'" data-bx-action="select" data-bx-value="'+id+'" aria-pressed="'+(s.selected===id)+'">'+cardImage(c,assetBase)+'<span>Image '+(s.cards.indexOf(id)+1)+(s.selected===id?' · selected':'')+'</span></button>'}).join('')+'</div>'+feedback(s.message)+'<div class="bx-level-slots">'+D.levels.map((c,i)=>'<div class="bx-level-slot"><strong>'+esc(c.level)+'</strong>'+(s.slots[i]?'<div class="bx-placed">'+cardImage(c,assetBase)+'<span>'+esc(c.name)+'</span></div>':button('Place selected image','place',String(i),'',!s.selected))+'</div>').join('')+'</div></section>';
}
function renderMembrane(s){
 const m=idOf(D.membrane,s.mission),last=s.history.at(-1);
 const status=(label,n,lo,hi,kind)=>'<div class="bx-meter"><span>'+label+'</span><strong>'+n+'</strong><small>Target '+lo+'–'+hi+' count</small>'+pool(n,kind)+'</div>';
 const gates='<div class="bx-exchange"><div class="bx-pool"><h3>Outside model cell</h3><p>Nutrient-like: <strong>'+s.outsideN+'</strong></p>'+pool(s.outsideN,'bx-n')+'<p>Waste-like: <strong>'+s.outsideW+'</strong></p>'+pool(s.outsideW,'bx-w')+'</div><div class="bx-gates"><strong>Selective boundary</strong><p>Permit up to 2 nutrient-like particles to enter</p><div class="bx-choice-row">'+['open','closed'].map(x=>button(x==='open'?'Permit entry':'Block entry','gate-nutrient',x,s.gates.nutrient===x?'bx-selected':'',s.stage!=='choose')).join('')+'</div><p>Permit up to 2 waste-like particles to leave</p><div class="bx-choice-row">'+['open','closed'].map(x=>button(x==='open'?'Permit exit':'Block exit','gate-waste',x,s.gates.waste===x?'bx-selected':'',s.stage!=='choose')).join('')+'</div></div><div class="bx-pool"><h3>Inside model cell</h3>'+status('Nutrient-like',s.insideN,3,5,'bx-n')+status('Waste-like',s.insideW,0,2,'bx-w')+'</div></div>';
 const history='<details '+(s.done?'open':'')+'><summary>Turn history data table</summary><div class="bx-table-wrap"><table><thead><tr><th scope="col">Turn</th><th scope="col">N before gate</th><th scope="col">W before gate</th><th scope="col">N entered</th><th scope="col">W exited</th><th scope="col">N after</th><th scope="col">W after</th><th scope="col">Unmet use</th></tr></thead><tbody>'+s.history.map(r=>'<tr><th scope="row">'+r.turn+'</th><td>'+r.sensedN+'</td><td>'+r.sensedW+'</td><td>'+r.entered+'</td><td>'+r.exited+'</td><td>'+r.afterN+(r.nRight?' ✓':' —')+'</td><td>'+r.afterW+(r.wRight?' ✓':' —')+'</td><td>'+r.unmet+'</td></tr>').join('')+'</tbody></table></div><p class="bx-muted">N = nutrient-like particles. W = waste-like particles. Every value is a model count.</p></details>';
 if(s.done){
  const inBoth=s.history.filter(r=>r.nRight&&r.wRight).length,unmet=s.history.reduce((n,r)=>n+r.unmet,0);
  return '<section class="bx-card"><h2>Cell model finished</h2><p>Both target ranges maintained on <strong>'+inBoth+' of '+s.history.length+' completed turns</strong>. Unmet model nutrient use: '+unmet+' particles.</p><p>The selective membrane regulates exchange. Internal values change as particles are used, generated and moved; homeostasis is dynamic, not perfectly static.</p>'+history+button('Replay shuffled disturbances','restart','','bx-primary')+'</section>';
 }
 return '<section class="bx-card"><h2>'+esc(m.title)+'</h2><p>'+esc(m.intro)+'</p><div class="bx-callout"><strong>Turn '+(s.i+1)+' of '+s.events.length+'</strong><p>The model requested '+s.event.request+' nutrient-like particles, used '+s.event.used+', and generated '+s.event.produced+' waste-like particles. '+(s.event.used<s.event.request?'Not enough nutrient-like particles were available before this turn.':'')+'</p></div>'+gates+
 (s.stage==='choose'?'<p class="bx-muted">Choose both gates. Each open gate transfers at most two available particles, in its stated model direction.</p>'+button('Run exchange','advance','','bx-primary',Object.values(s.gates).includes(null)):feedback(s.message)+'<p>'+last.entered+' entered; '+last.exited+' left.</p>'+button(s.i===s.events.length-1?'See results':'Next disturbance','next','','bx-primary'))+history+'<p class="bx-note">Fictional selective-exchange game: its one-way gates, independent particle use/production, rates, and target counts are classroom rules, not real cellular transport mechanisms, dosage, or physiology. Nutrient-like particle accounting: '+s.insideN+' inside + '+s.outsideN+' outside + '+s.usedN+' used = '+s.initialN+'. Waste-like accounting: '+s.insideW+' inside + '+s.outsideW+' outside = '+s.initialW+' starting + '+s.generatedW+' generated.</p></section>';
}
function renderComparison(s){
 const c=idOf(D.comparisons,s.case);
 const rows=s.rows.map((id,i)=>{const r=idOf(c.rows,id);return '<tr class="'+(s.chosen.includes(id)?'bx-table-selected':'')+'"><th scope="row">'+(s.stage==='pair'?'<button type="button" class="bx-button '+(s.chosen.includes(id)?'bx-selected':'')+'" data-bx-action="trial" data-bx-value="'+id+'" aria-pressed="'+s.chosen.includes(id)+'">Trial '+(i+1)+'</button>':'Trial '+(i+1))+'</th><td>'+esc(r.factor)+'</td>'+r.controls.map(v=>'<td>'+fmt(v)+'</td>').join('')+'<td>'+fmt(r.value)+'</td></tr>'}).join('');
 const table='<div class="bx-table-wrap"><table><thead><tr><th scope="col">Trial</th><th scope="col">'+esc(c.factor)+'</th>'+c.controls.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'<th scope="col">'+esc(c.metric)+' ('+esc(c.unit)+')</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
 const start='<section class="bx-card"><h2>'+esc(c.title)+'</h2><p>All trials are fictional classroom models. The observed outcome is '+esc(c.metric.toLowerCase())+'.</p>'+table;
 if(s.stage==='pair')return start+'<h3>Select two trials that differ only in '+esc(c.factor.toLowerCase())+'.</h3><p>Check every other listed control. '+s.chosen.length+' / 2 selected.</p>'+feedback(s.message)+button('Check selected pair','check-pair','','bx-primary',s.chosen.length!==2)+'</section>';
 const [a,b]=s.pair.map(id=>idOf(c.rows,id)),nameA=trialName(s,a.id),nameB=trialName(s,b.id),max=Math.max(...c.rows.map(r=>r.value),1);
 const bars='<div class="bx-bar-chart" role="img" aria-label="'+esc(nameA+': '+a.value+' '+c.unit+'; '+nameB+': '+b.value+' '+c.unit+'. Bars use a zero baseline and common scale.')+'"><h3>Matched measurements</h3>'+[a,b].map(r=>'<div class="bx-bar-row"><strong>'+trialName(s,r.id)+'</strong><div class="bx-bar-track"><div class="bx-bar" style="width:'+r.value/max*100+'%"></div></div><span>'+r.value+' '+esc(c.unit)+'</span></div>').join('')+'<p class="bx-muted">Zero baseline; both bars use the same scale.</p></div>';
 if(s.stage==='measure')return start+bars+feedback(s.message)+'<div class="bx-fields"><label for="bx-diff">Absolute difference ('+esc(c.unit)+')</label><input id="bx-diff" data-bx-input="number" type="number" step="any" value="'+esc(s.answer)+'"><fieldset><legend>How does '+nameA+' compare with '+nameB+'?</legend><div class="bx-choice-row">'+[['higher','Higher'],['lower','Lower'],['equal','Equal']].map(([x,label])=>button(label,'relation',x,s.relation===x?'bx-selected':'')).join('')+'</div></fieldset><fieldset><legend>A description of the relationship without a numerical measurement is which type of observation?</legend><div class="bx-choice-row">'+['qualitative','quantitative','reasoning'].map(x=>button(x,'kind',x,s.kind===x?'bx-selected':'')).join('')+'</div></fieldset>'+button('Check evidence','check-measure','','bx-primary')+'</div></section>';
 if(s.stage==='conclusion')return start+bars+feedback(s.message)+'<h3>What does this controlled pair support?</h3><div class="bx-options">'+button('The different factor is associated with the observed outcome in these matched classroom trials.','conclusion','model')+button('Two fictional readings prove that this mechanism always causes the same result in every human.','conclusion','proof')+button('The pair supports no comparison, even though the listed controls match.','conclusion','unrelated')+'</div></section>';
 return start+bars+feedback(s.message)+'<p><strong>Review:</strong> '+esc(c.why)+'</p>'+button('Try another comparison','next-case','','bx-primary')+'</section>';
}
function render(s,assetBase='assets/'){
 const g=gameDef(s.game),scenarioItems=available(s.game,s.course),scenario=s.mission||s.case;
 return '<div class="bx-activity"><div class="bx-top"><div><p class="bx-kicker">Final review extension</p><h1 data-bx-heading tabindex="-1">'+esc(g.title)+'</h1></div><div class="bx-score" aria-live="polite"><span>Points</span><strong>'+s.score+' / '+s.max+'</strong></div></div><p class="bx-summary">'+esc(g.summary)+'</p>'+
 '<div class="bx-toolbar">'+(scenarioItems.length?'<label for="bx-scenario">Scenario</label><select id="bx-scenario" data-bx-change="scenario">'+scenarioItems.map(x=>selectOption(x.id,scenario,x.title)).join('')+'</select>':'')+button('Restart','restart')+button('Game list','home')+'</div>'+
 (s.game==='zoomladder'?renderZoom(s,assetBase):s.game==='membranebalance'?renderMembrane(s):renderComparison(s))+'</div>';
}
function renderHome(course,assetBase){
 return '<div class="bx-activity"><h1 data-bx-heading tabindex="-1">Biology final review — expansion</h1><p>Choose an untimed, interactive activity.</p><label for="bx-course">Course</label><select id="bx-course" data-bx-change="course">'+selectOption('prep',course,'Biology Prep')+selectOption('accel',course,'Biology Accel')+'</select><div class="bx-menu">'+games.map(g=>'<article class="bx-card"><img class="bx-menu-image" src="'+esc(assetBase+g.image)+'" alt=""><h2>'+esc(g.title)+'</h2><p>'+esc(g.summary)+'</p>'+button('Play','play',g.id,'bx-primary')+'</article>').join('')+'</div></div>';
}
function mount(container,options={}){
 if(!container||typeof container.addEventListener!=='function')throw Error('Provide an existing DOM element.');
 let course=validCourse(options.course),state=options.activity?init(options.activity,course,options.scenario,options.rng):null;
 const assetBase=String(options.assetBase||'assets/').replace(/\/?$/,'/'),rng=options.rng||Math.random;
 const notifyAttempts=typeof options.onAttempt==='function'?options.onAttempt:()=>{},notifyComplete=typeof options.onComplete==='function'?options.onComplete:()=>{},notifyNavigate=typeof options.onNavigate==='function'?options.onNavigate:null;
 const update=(focus=false)=>{container.innerHTML=state?render(state,assetBase):renderHome(course,assetBase);if(focus)container.querySelector('[data-bx-heading]')?.focus()};
 function dispatch(type,value){
  if(type==='home'){if(notifyNavigate){notifyNavigate('games');return}state=null;update(true);return}
  if(type==='play'){if(gameDef(value)){state=init(value,course,undefined,rng);update(true)}return}
  if(type==='course'){course=validCourse(value);if(state)state=init(state.game,course,undefined,rng);update(true);return}
  if(!state)return;
  if(type==='scenario'||type==='restart'){state=init(state.game,course,type==='scenario'?value:state.mission||state.case,rng);update(true);return}
  if(type==='next-case'){const cases=available(state.game,course),i=cases.findIndex(c=>c.id===state.case);state=init(state.game,course,cases[(i+1)%cases.length].id,rng);update(true);return}
  if(type==='number'){state=move(state,{type,value},rng).state;return}
  const oldStage=state.stage,ret=move(state,{type,value},rng);state=ret.state;for(const a of ret.attempts)notifyAttempts({...a,activity:state.game,course});
  if(ret.completed)notifyComplete({id:state.game,course,score:state.score,max:state.max,scenario:state.case||state.mission||null});
  update(oldStage!==state.stage||type==='next');
  if(oldStage===state.stage&&['select','trial','gate-nutrient','gate-waste','relation','kind','link'].includes(type)){
   // Restore keyboard focus where the control remains enabled.
   for(const el of container.querySelectorAll('[data-bx-action]'))if(el.dataset.bxAction===type&&el.dataset.bxValue===String(value)&&!el.disabled){el.focus();break}
  }
 }
 const click=e=>{const el=e.target.closest?.('[data-bx-action]');if(el&&container.contains(el)&&!el.disabled)dispatch(el.dataset.bxAction,el.dataset.bxValue)};
 const input=e=>{if(e.target.dataset?.bxInput)dispatch(e.target.dataset.bxInput,e.target.value)};
 const change=e=>{if(e.target.dataset?.bxChange)dispatch(e.target.dataset.bxChange,e.target.value)};
 container.addEventListener('click',click);container.addEventListener('input',input);container.addEventListener('change',change);update();
 return {getState:()=>state?clone(state):null,dispatch,setCourse:c=>dispatch('course',c),destroy:()=>{container.removeEventListener('click',click);container.removeEventListener('input',input);container.removeEventListener('change',change);container.innerHTML=''}};
}
return {games,data:D,available,init,move,render,renderHome,mount,isFair,pairedCorrect};
});
