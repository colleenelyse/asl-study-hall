(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.GeometryDetective=factory()})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const labels={follows:'Guaranteed',contradicted:'Impossible with the givens',undetermined:'Not enough information'};
const definitions={follows:'The claim must be true in every situation matching the givens.',contradicted:'The claim cannot be true in any situation matching the givens.',undetermined:'The givens allow the claim to be true in some cases and false in others.'};
function shuffle(a,rng){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function eligible(cards,o={}){return cards.filter(c=>(!o.level||o.level==='All'||c.levels.includes(o.level))&&(!o.topic||o.topic==='All'||c.topic===o.topic)&&(!o.confirmedOnly||!c.provisional_alignment)&&(!o.ids||o.ids.includes(c.id)))}
function start(cards,o={},rng=Math.random){let a=eligible(cards,o);if(o.shuffle!==false)a=shuffle(a,rng);return{items:a.map(card=>({card,reasons:shuffle(card.reasons,rng)})),index:0,phase:a.length?'verdict':'empty',verdict:null,reason:null,verdictScore:0,reasonScore:0,review:[]}}
function current(s){return s.items[s.index]}
function chooseVerdict(s,id){if(s.phase!=='verdict'||!Object.hasOwn(labels,id))return false;s.verdict=id;s.phase='reason';return true}
function chooseReason(s,i){if(s.phase!=='reason'||!Number.isInteger(i))return false;const item=current(s),r=item.reasons[i];if(!r)return false;s.reason=r;let v=s.verdict===item.card.verdict;if(v)s.verdictScore++;if(r.correct)s.reasonScore++;s.review.push({id:item.card.id,title:item.card.title,verdict:v,reason:r.correct});s.phase='evidence';return true}
function next(s){if(s.phase!=='evidence')return false;s.index++;s.verdict=null;s.reason=null;s.phase=s.index>=s.items.length?'done':'verdict';return true}
function missed(s){return s.review.filter(x=>!x.verdict||!x.reason).map(x=>x.id)}
return {labels,definitions,eligible,start,current,chooseVerdict,chooseReason,next,missed};
});
