window.mountTransform=function(host,opts){
'use strict';
const G=GeoTransform,B=GeoTransformBank,L=GeoTransformLab,F=GeoTransformPractice;
const state={id:'translation',mode:'explore',theme:'dark',lab:L.reset('translation'),topic:'all',practice:null};
const q=s=>host.querySelector(s),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tabClick(id){state.id=id;state.lab=L.reset(id);state.mode='explore';drawAll()}
function drawTabs(){q('#tabs').innerHTML=B.activities.map(a=>'<button data-tab="'+a.id+'" aria-pressed="'+(state.id===a.id)+'">'+esc(a.title)+'</button>').join('');q('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>tabClick(b.dataset.tab));q('#explore').setAttribute('aria-pressed',state.mode==='explore');q('#practice').setAttribute('aria-pressed',state.mode==='practice')}
function range(id,name,min,max,step,suffix=''){let v=state.lab[id];return '<label class="control"><strong>'+esc(name)+': <output id="v-'+id+'">'+G.fmt(v)+esc(suffix)+'</output></strong><input type="range" data-field="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" aria-label="'+esc(name)+'"></label>'}
function select(id,name,opts){return '<label class="control"><strong>'+esc(name)+'</strong><select data-field="'+id+'">'+opts.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(state.lab[id])===String(v)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'}
function center(){return '<div class="control-row">'+range('cx','Center x',-2,2,1)+range('cy','Center y',-2,2,1)+'</div>'}
function controls(){
 let id=state.id;
 if(id==='translation')return range('dx','Horizontal change',-5,5,1)+range('dy','Vertical change',-4,4,1);
 if(id==='reflection')return select('axis','Mirror line',Object.entries(G.axisNames));
 if(id==='rotation')return range('deg','Turn',-180,180,15,'°')+center();
 if(id==='dilation')return range('k','Scale factor',.5,2.5,.25)+center();
 if(id==='composition')return select('order','Operation order',[['reflect-translate','Reflect, then translate'],['translate-reflect','Translate, then reflect']])+range('dx','Horizontal change',-4,4,1)+range('dy','Vertical change',-3,3,1);
 if(id==='similarity')return range('k','Scale factor',.5,2.5,.25)+range('deg','Image turn',-180,180,15,'°');
 return range('rHeight','Reference height',1,3,.25,' m')+range('rShadow','Reference shadow',2,5,.5,' m')+range('targetShadow','Target shadow',5,16,1,' m')
}
function bindings(){q('#lab-controls').querySelectorAll('[data-field]').forEach(el=>el.addEventListener(el.tagName==='INPUT'?'input':'change',()=>{let k=el.dataset.field;state.lab[k]=el.tagName==='INPUT'?Number(el.value):el.value;if(el.tagName==='INPUT'){let out=q('#v-'+k);out.textContent=G.fmt(Number(el.value))+(k==='deg'?'°':state.id==='shadow'?' m':'')}updateLab()}));q('#reset').onclick=()=>{state.lab=L.reset(state.id);renderExplore()};q('#swap').onclick=()=>{state.lab.order=state.lab.order==='reflect-translate'?'translate-reflect':'reflect-translate';renderExplore()}}
function updateLab(){
 const x=L.compute(state.id,state.lab);q('#diagram').innerHTML=B.render(x.diagram,state.theme);q('#diagram').setAttribute('aria-label',x.explanation);q('#metrics').innerHTML=x.metrics.map(([k,v])=>'<div class="metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('');q('#explain').textContent=x.explanation;
 q('#coord').innerHTML=x.table?'<table class="coordinates"><thead><tr><th>Vertex</th><th>Original</th><th>Image</th>'+(x.table.other?'<th>Reverse order</th>':'')+'</tr></thead><tbody>'+G.N.map((n,i)=>'<tr><th>'+n+'</th><td>'+esc(G.pt(x.table.before[i]))+'</td><td>'+esc(G.pt(x.table.after[i]))+'</td>'+(x.table.other?'<td>'+esc(G.pt(x.table.other[i]))+'</td>':'')+'</tr>').join('')+'</tbody></table>':'';
}
function renderExplore(){
 const a=B.activities.find(a=>a.id===state.id);
 q('#work').innerHTML='<div class="panel cols"><section><div id="diagram" class="diagram" role="img"></div><div id="coord"></div></section><section><h2>'+esc(a.title)+'</h2><p class="muted">'+esc(a.description)+'</p><div id="lab-controls" class="controls">'+controls()+'</div><div class="question-controls"><button id="reset">Reset controls</button><button class="primary" id="swap" '+(state.id==='composition'?'':'hidden')+'>Reverse order</button></div><div id="metrics" class="metrics"></div><p id="explain" class="feedback" aria-live="polite"></p><button id="try-topic" class="primary">Practice this topic</button></section></div>';
 bindings();q('#try-topic').onclick=()=>startPractice(state.id);updateLab()
}
function startPractice(topic='all',ids=null){state.mode='practice';state.topic=topic;state.practice=F.start(B.cards,topic,ids);drawAll()}
function renderPractice(){
 const s=state.practice,n=s.items.length,x=F.current(s);
 const selector='<label class="control">Practice topic<select id="practice-topic"><option value="all">All topics</option>'+B.activities.map(a=>'<option value="'+a.id+'" '+(state.topic===a.id?'selected':'')+'>'+esc(a.title)+'</option>').join('')+'</select></label>';
 if(s.phase==='done'||s.phase==='empty'){
  const missed=F.missed(s);q('#work').innerHTML='<div class="panel results"><h2 id="question-title" tabindex="-1">'+(n?'Practice complete':'No questions')+'</h2><div class="scores"><div>First-attempt score<strong>'+s.score+' / '+n+'</strong></div></div>'+selector+(missed.length?'<ul class="review">'+s.review.filter(r=>!r.correct).map(r=>'<li>'+esc(r.title)+'</li>').join('')+'</ul><button id="retry" class="primary">Retry missed questions</button>':'')+' <button id="again">New round</button></div>';q('#practice-topic').onchange=e=>startPractice(e.target.value);q('#again').onclick=()=>startPractice(state.topic);if(missed.length)q('#retry').onclick=()=>startPractice(state.topic,missed);return
 }
 const c=x.card,feedback=s.phase==='feedback',a=B.activities.find(a=>a.id===c.topic);
 q('#work').innerHTML='<div class="progress"><span><strong>'+Math.min(s.index+1,n)+'</strong> / '+n+' questions</span><div class="progressbar" role="progressbar" aria-label="Questions completed" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+s.review.length+'"><div style="width:'+(s.review.length/n*100)+'%"></div></div><span>Correct: <strong>'+s.score+'</strong></span></div><div class="panel cols"><section><div class="diagram" id="practice-diagram" role="img" aria-label="'+esc(c.question)+'">'+B.render(c.diagram,state.theme)+'</div></section><section>'+selector+'<div class="question-topic">'+esc(a.title)+'</div><h2 id="question-title" tabindex="-1">'+esc(c.title)+'</h2><p class="prompt">'+esc(c.question)+'</p><div class="choices" role="group" aria-label="Answer options">'+x.options.map((v,i)=>'<button data-answer="'+i+'" '+(feedback?'disabled':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(v.text)+'</span></button>').join('')+'</div>'+(feedback?'<div class="feedback" id="feedback" tabindex="-1" aria-live="polite"><h3 class="'+(s.choice.correct?'good':'bad')+'">'+(s.choice.correct?'Correct!':'Review this one')+'</h3><p>'+esc(s.choice.feedback)+'</p>'+(!s.choice.correct?'<p><strong>Correct answer: '+esc(x.options.find(v=>v.correct).text)+'</strong></p><p>'+esc(x.options.find(v=>v.correct).feedback)+'</p>':'')+'<p>'+esc(c.work)+'</p><button class="primary" id="next">'+(s.index===n-1?'See results':'Next question')+'</button></div>':'')+'</section></div>';
 q('#practice-topic').onchange=e=>startPractice(e.target.value);q('#work').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(F.choose(s,Number(b.dataset.answer))){renderPractice();q('#feedback').focus()}});if(feedback)q('#next').onclick=()=>{F.next(s);renderPractice();q('#question-title')?.focus()}
}
function drawAll(){drawTabs();if(state.mode==='explore')renderExplore();else renderPractice()}
q('#explore').onclick=()=>{state.mode='explore';drawAll()};q('#practice').onclick=()=>startPractice('all');
drawAll();
};
