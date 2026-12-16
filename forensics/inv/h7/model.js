/* Deterministic training model. Tracer identities are sets, not quantities or probabilities. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TransferModel=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ORDER=['A','B','M'],TARGETS=['A','B','blank','mat'],SAMPLES=['A','B','blank'];
const sorted=v=>ORDER.filter(x=>v.includes(x));
const union=(a,b)=>sorted([...a,...b]);
const clone=s=>JSON.parse(JSON.stringify(s));
function create(initial){const nodes={};for(const k of [...TARGETS,'tool'])nodes[k]=sorted(initial[k]||[]);return {nodes,packets:{},toolNumber:1,history:[]}}
function apply(previous,action){
 const s=clone(previous),before=clone(s.nodes),type=action.type;let target=action.target||null;
 if(type==='replace'){s.nodes.tool=[];s.toolNumber++;}
 else if(type==='contact'||type==='collect'){
  if(!TARGETS.includes(target))throw Error('Invalid target');
  if(type==='collect'&&!SAMPLES.includes(target))throw Error('Cannot collect this target');
  if(SAMPLES.includes(target)&&Object.prototype.hasOwnProperty.call(s.packets,target))throw Error('Sample is already sealed');
  const shared=union(s.nodes.tool,s.nodes[target]);s.nodes.tool=shared;s.nodes[target]=[...shared];
  if(type==='collect')s.packets[target]=[...shared];
 }else if(type==='cleanMat'){s.nodes.mat=[];}
 else throw Error('Invalid action');
 const delta={};for(const k of [...TARGETS,'tool'])delta[k]=s.nodes[k].filter(x=>!before[k].includes(x));
 s.history.push({type,target,toolNumber:s.toolNumber,before,after:clone(s.nodes),delta,packets:clone(s.packets)});
 return s
}
function same(a,b){return !!a&&!!b&&sorted(a).join(',')===sorted(b).join(',')}
function matches(packets,expected){return SAMPLES.every(k=>same(packets[k],expected[k]))}
function completed(s){return SAMPLES.every(k=>Object.prototype.hasOwnProperty.call(s.packets,k))}
return {create,apply,same,matches,completed,clone,ORDER,SAMPLES}
});
