window.mountDetective=function(host,bank,opts){
'use strict';
const E=GeometryDetective;
const q=s=>host.querySelector(s),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),state={level:'All',topic:'All',theme:'dark',shuffle:true,confirmedOnly:false,level:(opts&&opts.level)||'All',round:null,stage:'given',missOnly:false};
q('#topic').innerHTML='<option>All</option>'+[...new Set(bank.map(c=>c.topic))].map(t=>'<option>'+esc(t)+'</option>').join('');
function restart(ids=null){state.round=E.start(bank,{...state,ids});state.missOnly=!!ids;state.stage='given';render()}
for(const key of ['level','topic'])q('#'+key).addEventListener('change',e=>{state[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;restart()});
q('#restart').onclick=()=>restart();
function draw(){
 const s=state.round,im=q('#diagram'),item=E.current(s);if(!im||!item)return;let c=item.card;im.src=c.assets[state.stage];im.alt=state.stage==='given'?c.givens:c.correction;
 q('#view-caption').textContent=state.stage==='given'?'Use only the given information and explicit markings, not the drawing’s appearance.':c.correction;
 q('#tabs').innerHTML=['given','evidence'].map(v=>'<button data-stage="'+v+'" '+(v==='evidence'&&s.phase!=='evidence'?'disabled':'')+' aria-pressed="'+(state.stage===v)+'">'+(v==='given'?'Given diagram':'Evidence')+'</button>').join('');
 q('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.stage=b.dataset.stage;draw();q('#tabs [aria-pressed=true]').focus()})
}
function render(){
 const s=state.round,n=s.items.length,item=E.current(s);
 q('#progress').innerHTML='<span><strong>'+Math.min(s.index+1,n)+'</strong> / '+n+' cases'+(state.missOnly?' (review)':'')+'</span><div class="progressbar" role="progressbar" aria-label="Cases completed" aria-valuemin="0" aria-valuemax="'+Math.max(1,n)+'" aria-valuenow="'+s.review.length+'"><div style="width:'+(n?100*s.review.length/n:0)+'%"></div></div><span>Verdicts: <strong>'+s.verdictScore+'</strong></span><span>Reasons: <strong>'+s.reasonScore+'</strong></span>';
 if(s.phase==='empty'){q('#work').innerHTML='<div class="panel results"><h2>No cases match these filters.</h2><p>Choose another course or topic.</p></div>';return}
 if(s.phase==='done'){
   const misses=E.missed(s);q('#work').innerHTML='<div class="panel results"><h2 id="question-title" tabindex="-1">Case review complete</h2><div class="scores"><div>Verdicts<strong>'+s.verdictScore+' / '+n+'</strong></div><div>Reasons<strong>'+s.reasonScore+' / '+n+'</strong></div></div><div class="review"><h3>'+(misses.length?'Practice these cases again':'All claims and reasons correct')+'</h3>'+(misses.length?'<ul>'+s.review.filter(r=>!r.verdict||!r.reason).map(r=>'<li>'+esc(r.title)+' — '+(!r.verdict&&!r.reason?'verdict and reason':!r.verdict?'verdict':'reason')+'</li>').join('')+'</ul>':'')+'</div><div class="actions">'+(misses.length?'<button id="missed" class="primary">Retry missed cases</button>':'')+'<button id="again">Start new round</button></div></div>';q('#again').onclick=()=>restart();if(misses.length)q('#missed').onclick=()=>restart(misses);return
 }
 const c=item.card;
 let html='<div class="panel cols"><figure class="figure"><img id="diagram" alt="" width="960" height="640"><nav id="tabs" class="stage-tabs" aria-label="Diagram stage"></nav><figcaption class="scene-caption" id="view-caption"></figcaption></figure><section><div class="lesson">'+esc(c.topic)+' · '+esc(c.lesson)+'</div><h2 id="question-title" tabindex="-1">'+esc(c.title)+'</h2><div class="given"><small>Given</small>'+esc(c.givens)+'</div><div class="claim"><small>Claim</small>'+esc(c.claim)+'</div>';
 if(s.phase==='verdict'){
   html+='<h3 class="instruction">Step 1: Classify the claim.</h3><div class="verdicts" role="group" aria-label="Verdict">'+Object.entries(E.labels).map(([id,label])=>'<button data-v="'+id+'"><strong>'+esc(label)+'</strong><span>'+esc(E.definitions[id])+'</span></button>').join('')+'</div>'
 }else if(s.phase==='reason'){
   html+='<p class="chosen">Your verdict: <span class="chip">'+esc(E.labels[s.verdict])+'</span></p><h3 class="instruction" id="reason-title" tabindex="-1">Step 2: Choose the best reasoning.</h3><div class="choices" role="group" aria-label="Reason choices">'+item.reasons.map((r,i)=>'<button data-reason="'+i+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(r.text)+'</span></button>').join('')+'</div>'
 }else{
   const correctV=s.verdict===c.verdict,correctR=s.reason.correct,right=item.reasons.find(r=>r.correct);
   html+='<div id="feedback" class="feedback" tabindex="-1" aria-live="polite"><div class="part"><h3 class="'+(correctV?'good':'bad')+'">'+(correctV?'Verdict: correct':'Verdict: review')+'</h3><p>Your choice: '+esc(E.labels[s.verdict])+'</p>'+(!correctV?'<p><strong>Correct verdict: '+esc(E.labels[c.verdict])+'</strong></p>':'')+'<p>'+esc(E.definitions[c.verdict])+'</p></div><div class="part"><h3 class="'+(correctR?'good':'bad')+'">'+(correctR?'Reasoning: correct':'Reasoning: review')+'</h3><p>'+esc(s.reason.feedback)+'</p>'+(!correctR?'<p><strong>Correct reasoning: '+esc(right.text)+'</strong></p><p>'+esc(right.feedback)+'</p>':'')+'</div><div class="part"><strong>What the evidence shows</strong><p>'+esc(c.correction)+'</p></div><button class="primary" id="next">'+(s.index===n-1?'See results':'Next case')+'</button></div>'
 }
 q('#work').innerHTML=html+'</section></div>';draw();
 q('#work').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(E.chooseVerdict(s,b.dataset.v)){render();q('#reason-title').focus()}});
 q('#work').querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>{if(E.chooseReason(s,Number(b.dataset.reason))){state.stage='evidence';render();q('#feedback').focus()}});
 if(s.phase==='evidence')q('#next').onclick=()=>{E.next(s);state.stage='given';render();q('#question-title')?.focus()};
}
if(opts&&opts.level){q('#level').value=opts.level}
restart()
};
