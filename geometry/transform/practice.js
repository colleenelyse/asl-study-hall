(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.GeoTransformPractice=factory()})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(cards,topic='all',ids=null,rng=Math.random){let items=cards.filter(c=>(topic==='all'||c.topic===topic)&&(!ids||ids.includes(c.id)));items=shuffle(items,rng).map(c=>({card:c,options:shuffle(c.options,rng)}));return {items,index:0,choice:null,score:0,review:[],phase:items.length?'answer':'empty'}}
const current=s=>s.items[s.index];
function choose(s,i){if(s.phase!=='answer'||!Number.isInteger(i))return false;let x=current(s),c=x.options[i];if(!c)return false;s.choice=c;s.review.push({id:x.card.id,title:x.card.title,correct:c.correct});if(c.correct)s.score++;s.phase='feedback';return true}
function next(s){if(s.phase!=='feedback')return false;s.index++;s.choice=null;s.phase=s.index===s.items.length?'done':'answer';return true}
const missed=s=>s.review.filter(r=>!r.correct).map(r=>r.id);
return{start,current,choose,next,missed}
});
