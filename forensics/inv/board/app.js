'use strict';
const $=id=>document.getElementById(id),M=BoardModel,d=JSON.parse($('scenario').textContent),el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
let states=Object.fromEntries(d.boards.map(b=>[b.id,M.create(b)])),current=d.boards[0].id,inspected='E1',chosen='',claimMessages={},hypoMessages={},lastSnapshot='';
const b=()=>d.boards.find(x=>x.id===current),s=()=>states[current],evidence=id=>b().evidence.find(e=>e.id===id);
function button(txt,fn,cls='',id=''){let n=el('button',txt,cls);n.type='button';if(id)n.id=id;n.onclick=fn;return n}
function select(options,value,fn,id){let n=el('select');if(id)n.id=id;let o=el('option','Choose…');o.value='';o.disabled=true;n.append(o);for(let [v,t] of options){o=el('option',t);o.value=v;n.append(o)}n.value=value||'';n.onchange=()=>fn(n.value);return n}
function img(src,alt,cls){let n=el('img',undefined,cls);n.src=src;n.alt=alt;return n}
function tag(txt,c=''){return el('span',txt,'tag '+c)}
function textFeedback(root,msg,ok){root.textContent=msg||'';root.className='feedback '+(msg?(ok?'ok':'no'):'')}
function transition(a){let res=M.apply(b(),s(),a);states[current]=res.state;return res}
function withFocus(fn){let id=document.activeElement?.id;fn();if(id){let n=$(id);if(n&&n!==document.activeElement)n.focus({preventScroll:true})}}
function progress(){
 const p=M.combined(d,states),q=M.progress(b(),s());
 $('overallProgress').textContent=p.completed+' of '+p.total+' checks complete';$('overallBar').style.width=(p.completed/p.total*100)+'%';
 $('caseProgress').textContent=q.completed+' / '+q.total+' checks in this case';$('completed').textContent=p.complete?'Both case reports recorded. Print or save your reports before you leave.':q.complete?'This case report is recorded. Continue to the other case.':'';
 const snapshot=JSON.stringify(p);if(snapshot!==lastSnapshot){lastSnapshot=snapshot;if(true)self.postMessage({channel:'forensics-i4',labId:'G10',type:'labSnapshot',payload:p},'*')}
 return p
}
function renderTabs(){let root=$('caseTabs');root.replaceChildren();for(let board of d.boards){let p=M.progress(board,states[board.id]),bt=button('',()=>switchCase(board.id),board.id===current?'on':'','case-'+board.id);bt.setAttribute('aria-pressed',String(board.id===current));bt.append(el('strong',board.title),el('small',p.completed+'/'+p.total+' checks'+(p.complete?' · Report recorded':'')));root.append(bt)}}
function switchCase(id){if(current===id)return;current=id;inspected='E1';chosen='';claimMessages={};hypoMessages={};textFeedback($('reportFeedback'),'');renderAll()}
function renderSources(){
 $('scene').src=b().scene;$('caseTitle').textContent=b().title;$('brief').textContent=b().brief;
 let root=$('sourceTabs');root.replaceChildren();for(let e of b().evidence){let n=button('',()=>{inspected=e.id;withFocus(renderSources)},e.id===inspected?'on':'','inspect-'+e.id);n.setAttribute('aria-pressed',String(e.id===inspected));n.append(el('strong',e.id+' · '+e.title),tag(s().read.includes(e.id)?'Inspected':'Not inspected',s().read.includes(e.id)?'good':''));root.append(n)}
 let e=evidence(inspected);root=$('inspector');root.replaceChildren();let row=el('div',undefined,'chip-row');row.append(tag(e.id),tag(e.kind));root.append(row,el('h3',e.title));
 if(e.images){let grid=el('div',undefined,'specimens');for(let i of e.images){let card=el('div',undefined,'specimen');card.append(img(i.src,i.label),el('span',i.label));grid.append(card)}root.append(grid)}
 else if(e.image&&!e.table)root.append(img(e.image,e.title,'source-photo'));
 if(e.table){let t=el('table',undefined,'record-table');for(let [i,r] of e.table.entries()){let tr=el('tr');for(let v of r){let cell=el(i?'td':'th',v);if(!i)cell.scope='col';tr.append(cell)}t.append(tr)}root.append(t)}
 let fl=el('div',undefined,'factline');fl.append(el('strong','Record / result'),el('div',e.fact));let li=el('div',undefined,'limitline');li.append(el('strong','Limitation'),el('div',e.limit));root.append(fl,li);
 let a=button(s().read.includes(e.id)?'Inspected · select for linking':'Mark inspected & select',()=>{transition({type:'read',id:e.id});chosen=e.id;withFocus(()=>{renderSources();renderBoard();renderCitations();refreshReport();renderTabs();progress()})},'primary','mark-inspected');root.append(a);
}
function renderBoard(){
 let bank=$('bank');bank.replaceChildren();for(let e of b().evidence){let read=s().read.includes(e.id);let bt=button('',()=>{if(!read){inspected=e.id;renderSources();$('inspect').scrollIntoView({block:'start'});$('mark-inspected').focus({preventScroll:true});return}chosen=e.id;withFocus(renderBoard)},'bank-card'+(e.id===chosen?' on':''),'bank-'+e.id);bt.setAttribute('aria-pressed',String(chosen===e.id));if(e.image)bt.append(img(e.image,''));else bt.append(el('span','▤','doc-symbol'));let words=el('span');words.append(el('strong',e.id+' · '+e.title),el('small',read?'Ready to link':'Inspect first'));bt.append(words);bt.draggable=read;bt.ondragstart=ev=>{ev.dataTransfer.setData('text/plain',e.id);ev.dataTransfer.effectAllowed='link';chosen=e.id;$('bankInfo').textContent='Dragging '+e.id+' · '+e.title};bank.append(bt)}
 $('bankInfo').textContent=chosen?'Selected: '+chosen+' · '+evidence(chosen).title:'Select an inspected source to connect it.';
 let root=$('claims');root.replaceChildren();for(let c of b().claims){let l=s().links[c.id],checked=M.claimCheck(b(),s(),c.id),valid=checked.source&&checked.type;
 let card=el('article',undefined,'claim'+(valid?' checked':''));card.dataset.claim=c.id;card.ondragover=ev=>{ev.preventDefault();card.classList.add('drop')};card.ondragleave=ev=>{if(!card.contains(ev.relatedTarget))card.classList.remove('drop')};card.ondrop=ev=>{ev.preventDefault();card.classList.remove('drop');link(c.id,ev.dataTransfer.getData('text/plain'))};
 let top=el('div',undefined,'chip-row');top.append(tag(c.id),tag(valid?'Checked':l.source?'Linked':'No link',valid?'good':l.source?'warn':''));card.append(top,el('p',c.text,'statement'));
 let line=el('div',undefined,'link-line');line.append(el('span',l.source?l.source+' · '+evidence(l.source).title:'Select a source','link-source'),el('span','',l.source?'link-beam':'link-gap'),el('span',c.id,'link-target'));card.append(line);
 let act=el('div',undefined,'actions');let linkButton=button('Link selected',()=>link(c.id,chosen),'','link-'+c.id);linkButton.disabled=!chosen;act.append(linkButton);if(l.source)act.append(button('Remove link',()=>{transition({type:'unlink',id:c.id});delete claimMessages[c.id];withFocus(renderAfterBoard)},'','unlink-'+c.id));card.append(act);
 let wrap=el('div',undefined,'claim-select'),label=el('label','Assessment');label.htmlFor='classify-'+c.id;wrap.append(label,select(Object.entries(M.TYPES),l.type,v=>{transition({type:'classify',id:c.id,choice:v});delete claimMessages[c.id];withFocus(renderAfterBoard)},'classify-'+c.id));card.append(wrap);
 let chk=button('Check connection',()=>{let res=transition({type:'checkClaim',id:c.id});claimMessages[c.id]={ok:res.ok,msg:res.message+(res.ok?' '+c.why:'')};withFocus(renderAfterBoard)},'primary','check-'+c.id);card.append(chk);
 let f=el('output');f.setAttribute('aria-live','polite');let m=claimMessages[c.id];textFeedback(f,m?.msg||(valid?'Correct. '+c.why:''),m?.ok||valid);card.append(f);root.append(card);
 }
}
function link(id,source){let res=transition({type:'link',id,source});claimMessages[id]={ok:res.ok,msg:res.message};if(res.ok)chosen=source;withFocus(renderAfterBoard)}
function renderAfterBoard(){renderBoard();renderTabs();refreshReport();progress()}
function renderHypotheses(){let root=$('hypotheses');root.replaceChildren();for(let h of b().hypotheses){let a=s().hypotheses[h.id],correct=M.hypothesisCheck(b(),s(),h.id);let card=el('article',undefined,'hypo'+(correct?' done':''));card.append(tag(correct?'Inquiry checked':'Possible explanation',correct?'good':''),el('h3',h.title));let label=el('label',h.question);label.htmlFor='hypo-'+h.id;card.append(label,select(h.options,a.choice,v=>{transition({type:'chooseHypothesis',id:h.id,choice:v});delete hypoMessages[h.id];withFocus(renderAfterHypo)},'hypo-'+h.id),button('Check inquiry',()=>{let res=transition({type:'checkHypothesis',id:h.id});hypoMessages[h.id]={ok:res.ok,msg:res.message+(res.ok?' '+h.why:'')};withFocus(renderAfterHypo)},'primary','hypo-check-'+h.id));let f=el('output');f.setAttribute('aria-live','polite');let m=hypoMessages[h.id];textFeedback(f,m?.msg||(correct?h.why:''),m?.ok||correct);card.append(f);root.append(card)}}
function renderAfterHypo(){renderHypotheses();renderTabs();refreshReport();progress()}
function renderCitations(){let root=$('citations');root.replaceChildren();for(let e of b().evidence){let row=el('div',undefined,'cite-card'),input=el('input');input.type='checkbox';input.id='cite-'+e.id;input.checked=s().report.citations.includes(e.id);input.disabled=!s().read.includes(e.id);input.onchange=()=>{transition({type:'cite',id:e.id,value:input.checked});draftChanged()};let label=el('label',e.id+' · '+e.title+' ('+e.kind+')');label.htmlFor=input.id;row.append(input,label);root.append(row)}}
function renderReport(){
 const r=s().report;let n=$('conclusion');n.replaceChildren();let o=el('option','Choose a conclusion…');o.value='';o.disabled=true;n.append(o);for(let [v,t] of b().conclusions){let opt=el('option',t);opt.value=v;n.append(opt)}n.value=r.conclusion;
 for(let field of ['reasoning','limitations','followup'])$(field).value=r[field];renderCitations();refreshReport()
}
function reportText(board,st){let r=st.report;return board.title+' — '+(r.submitted?'FINAL REPORT':'DRAFT')+'\n\nCONCLUSION\n'+(board.conclusions.find(x=>x[0]===r.conclusion)?.[1]||'(Choose a conclusion)')+'\n\nCITED SOURCES\n'+(board.evidence.filter(e=>r.citations.includes(e.id)).map(e=>e.id+' · '+e.title).join('\n')||'(Select sources)')+'\n\nREASONING\n'+(r.reasoning||'(Write reasoning)')+'\n\nLIMITATIONS\n'+(r.limitations||'(Write limitations)')+'\n\nFOLLOW-UP\n'+(r.followup||'(Explain a follow-up)')}
function refreshReport(){let board=b(),st=s(),r=M.reportChecks(board,st);let root=$('requirements');let boardDone=board.claims.every(c=>{let a=M.claimCheck(board,st,c.id);return a.source&&a.type}),hypoDone=board.hypotheses.every(h=>M.hypothesisCheck(board,st,h.id));root.replaceChildren();for(let [ok,label] of [[st.read.length===board.evidence.length,'Inspect all five sources'],[boardDone,'Check all five claim connections and assessments'],[hypoDone,'Check all three hypothesis-specific inquiries'],[r.conclusion,'Select the conclusion the evidence supports'],[r.citations,'Cite an observation and a comparison'],[r.writing,'Enter reasoning, limitations, and follow-up'],[r.submit,'Record report']]){let row=el('div',undefined,'requirement'+(ok?' met':''));row.append(el('span','','dot'),el('span',(ok?'Met: ':'Pending: ')+label));root.append(row)}$('preview').textContent=reportText(board,st)}
function draftChanged(){textFeedback($('reportFeedback'),'');refreshReport();renderTabs();progress()}
$('conclusion').onchange=()=>{transition({type:'conclusion',choice:$('conclusion').value});draftChanged()};for(let field of ['reasoning','limitations','followup'])$(field).oninput=()=>{transition({type:'write',field,value:$(field).value});draftChanged()};
$('submit').onclick=()=>{let res=transition({type:'submit'});textFeedback($('reportFeedback'),res.message,res.ok);refreshReport();renderTabs();progress()};
function download(name,body,mime){let a=el('a'),url=URL.createObjectURL(new Blob([body],{type:mime}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('export').onclick=()=>download('G10-evidence-board-portfolio.json',JSON.stringify({version:1,fictional:true,module:'G10',summary:M.combined(d,states),boards:states},null,2),'application/json');
$('exportText').onclick=()=>download('my-forensics-reports.txt','PRACTICE CASES (made up)\n\n'+d.boards.map(x=>reportText(x,states[x.id])).join('\n\n'+'—'.repeat(35)+'\n\n'),'text/plain;charset=utf-8');
$('reset').onclick=()=>{if(confirm('Reset both live case boards? Save your reports first if you want to keep them. ')){states=Object.fromEntries(d.boards.map(x=>[x.id,M.create(x)]));current=d.boards[0].id;inspected='E1';chosen='';claimMessages={};hypoMessages={};textFeedback($('reportFeedback'),'');renderAll()}};
function renderAll(){renderTabs();renderSources();renderBoard();renderHypotheses();renderReport();progress()}
renderAll();
