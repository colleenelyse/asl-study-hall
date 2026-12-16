/* Original Euclidean constructions. Model coordinates use mathematical y-up. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./geometry-primitives.js'));else root.TriangleModel=factory(root.GeometryLab)})(typeof globalThis==='object'?globalThis:this,G=>{
'use strict';
const {add,sub,mul,mid,dist,dot,cross,norm,unit,ang,rad,deg,clamp,painter}=G;
const eps=1e-8,close=(a,b)=>Math.abs(a-b)<eps,avg=p=>mul(p.reduce(add,[0,0]),1/p.length);
function foot(p,a,b){const v=sub(b,a);return add(a,mul(v,dot(sub(p,a),v)/dot(v,v)))}
function triangle(x=0.8,y=5.0){return [[clamp(x,-4.6,4.6),clamp(y,2.2,7)],[-4,0],[4,0]]}
const PRESETS={acute:[0.8,5.5],right:[0,4],obtuse:[1.2,2.8],external:[-4.6,4.0],equilateral:[0,4*Math.sqrt(3)]};
function fromAngles(B,C,a=8){if(B<=0||C<=0||B+C>=180)throw Error('Invalid angles');const h=a/(1/Math.tan(rad(B))+1/Math.tan(rad(C)));return [[-a/2+h/Math.tan(rad(B)),h],[-a/2,0],[a/2,0]];}
function sideStatus(a,b,c){if(![a,b,c].every(x=>Number.isFinite(x)&&x>0))return 'invalid';const [x,y,z]=[a,b,c].sort((u,v)=>u-v);return close(x+y,z)?'degenerate':x+y>z?'valid':'impossible'}
function fromSides(a,b,c){const st=sideStatus(a,b,c);if(st!=='valid')return null;const x=(c*c+a*a-b*b)/(2*a),h=Math.sqrt(Math.max(0,c*c-x*x));return [[x-a/2,h],[-a/2,0],[a/2,0]]}
function circumcenter(p){const [a,b,c]=p;const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));if(Math.abs(d)<eps)throw Error('Degenerate triangle');const [aa,bb,cc]=p.map(v=>dot(v,v));return [(aa*(b[1]-c[1])+bb*(c[1]-a[1])+cc*(a[1]-b[1]))/d,(aa*(c[0]-b[0])+bb*(a[0]-c[0])+cc*(b[0]-a[0]))/d]}
function measures(p){const a=p.map((_,i)=>dist(p[(i+1)%3],p[(i+2)%3])),alpha=p.map((v,i)=>ang(p[(i+1)%3],v,p[(i+2)%3])),area=Math.abs(cross(sub(p[1],p[0]),sub(p[2],p[0])))/2,perimeter=a.reduce((n,x)=>n+x,0),centroid=avg(p),O=circumcenter(p),I=mul(p.reduce((s,v,i)=>add(s,mul(v,a[i])),[0,0]),1/perimeter),H=sub(p.reduce(add,[0,0]),mul(O,2)),feet=p.map((v,i)=>foot(v,p[(i+1)%3],p[(i+2)%3])),midpoints=p.map((_,i)=>mid(p[(i+1)%3],p[(i+2)%3])),touch=p.map((_,i)=>foot(I,p[(i+1)%3],p[(i+2)%3])),r=2*area/perimeter,R=dist(O,p[0]);const sort=[...alpha].sort((a,b)=>b-a);const type=close(sort[0],90)?'right':sort[0]>90?'obtuse':'acute';const sideType=close(a[0],a[1])&&close(a[1],a[2])?'equilateral':close(a[0],a[1])||close(a[1],a[2])||close(a[2],a[0])?'isosceles':'scalene';return {p,a,alpha,area,perimeter,centroid,O,I,H,feet,midpoints,touch,r,R,type,sideType}}
function fit(points,circles=[]){let all=[...points];for(const [c,r] of circles)all.push([c[0]-r,c[1]-r],[c[0]+r,c[1]+r]);const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=Math.min(620/Math.max(1,x1-x0),350/Math.max(1,y1-y0)),ctr=[(x0+x1)/2,(y0+y1)/2];return{map:p=>[400+(p[0]-ctr[0])*s,250-(p[1]-ctr[1])*s],scale:s}}
function labeler(g){let taken=[];return function mark(p,name,preferred=[0,-24],color='ink',size=22,dot=true){if(dot)g.circle(p,4.5,color,color,0);const width=Math.max(size*.60,name.length*size*.6),h=size+4;const candidates=[preferred,[0,-29],[29,5],[-29,5],[0,32],[26,-22],[-26,-22],[30,27],[-30,27],[0,-47],[49,5],[-49,5],[0,49]];let best=null;for(const [dx,dy] of candidates){const q=[p[0]+dx,p[1]+dy],box=[q[0]-width/2,q[1]-h+3,q[0]+width/2,q[1]+8];if(box[0]<12||box[1]<8||box[2]>788||box[3]>492)continue;if(taken.every(b=>b[2]+4<box[0]||box[2]+4<b[0]||b[3]+4<box[1]||box[3]+4<b[1])){best={q,box};break}}if(!best){let q=[clamp(p[0]+preferred[0],20+width/2,780-width/2),clamp(p[1]+preferred[1],32,480)];best={q,box:[q[0]-width/2,q[1]-h,q[0]+width/2,q[1]+8]}}taken.push(best.box);g.text(best.q,name,color,size);}}
const away=(p,c,d=26)=>{const w=sub(p,c);return norm(w)<eps?[0,-d]:add(mul(unit(w),d),[0,7])};
const fmt=x=>Math.abs(x-Math.round(x))<1e-6?String(Math.round(x)):x.toFixed(1);
function lineThrough(g,pts,color='a',width=3,dash=''){const valid=pts.filter(p=>p&&p.every(Number.isFinite));let a=valid[0],b=valid.find(p=>dist(p,a)>eps);if(!a||!b)return;const u=unit(sub(b,a));let t=valid.map(p=>dot(sub(p,a),u));g.line(add(a,mul(u,Math.min(...t))),add(a,mul(u,Math.max(...t))),color,width,dash)}
function projectionRight(g,f,p,base1,base2){if(dist(f,p)<eps)return;let ref=dist(f,base1)>eps?base1:base2;if(dist(f,ref)>eps)g.right(f,ref,p,17,'p')}
function render(p,mode,theme='dark',opts={}){const m=measures(p),g=painter(theme),all=opts.all!==false,idx=opts.index??0;
 let extra=[],circles=[];
 if(mode==='circumcenter'){extra=[m.O,...m.midpoints];circles=[[m.O,m.R]]}
 if(mode==='incenter'){extra=[m.I,...m.touch];circles=[[m.I,m.r]]}
 if(mode==='orthocenter'||mode==='altitude'||mode==='compare'){extra=[...m.feet];if(mode==='orthocenter')extra.push(m.H)}
 if(mode==='angles'&&opts.exterior){const [A,B,C]=p;extra.push(add(C,mul(unit(sub(C,B)),2.3)))}
 const {map:P,scale:s}=fit([...p,...extra],circles),ps=p.map(P),center=P(m.centroid),label=labeler(g);
 g.poly(ps,'ink','fill',.78,4);
 for(const [c,r] of circles)g.circle(P(c),r*s,'muted','none',3);
 // extend bases if the foot is outside the side; use dashed lines to distinguish extension.
 const extendBase=(j,F)=>{let a=p[(j+1)%3],b=p[(j+2)%3],v=sub(b,a),t=dot(sub(F,a),v)/dot(v,v);if(t< -eps)g.line(P(F),P(a),'muted',2,'8 7');if(t>1+eps)g.line(P(b),P(F),'muted',2,'8 7')};
 const median=j=>{const [v,u,w]=[ps[j],ps[(j+1)%3],ps[(j+2)%3]],D=P(m.midpoints[j]);g.line(v,D,'a',3);g.mark(u,D,j+1,'a',.58);g.mark(D,w,j+1,'a',.42)};
 const altitude=j=>{const F=m.feet[j],a=P(F),v=ps[j];extendBase(j,F);if(mode==='orthocenter')lineThrough(g,[v,a,P(m.H)],'b',3);else g.line(v,a,'b',4);projectionRight(g,a,v,ps[(j+1)%3],ps[(j+2)%3])};
 switch(mode){
 case 'angles':{
  for(let i=0;i<3;i++){const v=ps[i],b=ps[(i+1)%3],c=ps[(i+2)%3],bis=unit(add(unit(sub(b,v)),unit(sub(c,v))));if(opts.hideAngle===i||opts.hideAngles?.includes(i))continue;let txt=opts.unknown===i?'x°':fmt(m.alpha[i])+'°';if(close(m.alpha[i],90)&&opts.unknown!==i)g.right(v,b,c,20,'p');g.text(add(add(v,mul(bis,65)),[0,7]),txt,'a',22)}
  if(opts.sideType==='isosceles'||opts.sideType==='equilateral'){g.mark(ps[0],ps[1],1,'p');g.mark(ps[0],ps[2],1,'p');if(opts.sideType==='equilateral')g.mark(ps[1],ps[2],1,'p')}
  if(opts.exterior){let end=P(add(p[2],mul(unit(sub(p[2],p[1])),2.3)));g.line(ps[2],end,'muted',3,'8 6');g.arc(ps[2],ps[0],end,43,'b');const dir=unit(add(unit(sub(ps[0],ps[2])),unit(sub(end,ps[2]))));g.text(add(add(ps[2],mul(dir,79)),[0,7]),opts.extUnknown?'x°':fmt(180-m.alpha[2])+'°','b',22)}
  break}
 case 'median':if(all){for(let i=0;i<3;i++)median(i)}else median(idx);break;
 case 'altitude':if(all){for(let i=0;i<3;i++)altitude(i)}else altitude(idx);break;
 case 'compare':median(idx);altitude(idx);break;
 case 'centroid':for(let i=0;i<3;i++)median(i);g.circle(P(m.centroid),6,'p','p',0);break;
 case 'midsegment':{const D=P(m.midpoints[2]),E=P(m.midpoints[1]);g.poly([ps[0],D,E],'a','a',.10,4);g.mark(ps[0],D,1,'a');g.mark(D,ps[1],1,'a');g.mark(ps[0],E,2,'b');g.mark(E,ps[2],2,'b');g.parallel(D,E,1,'p',.28);g.parallel(ps[1],ps[2],1,'p',.28);g.text(add(mid(D,E),[0,-15]),opts.midText??(opts.hideLength?'x':fmt(m.a[0]/2)),'p');g.text(add(mid(ps[1],ps[2]),[0,32]),opts.baseText??fmt(m.a[0]),'p');break}
 case 'circumcenter':for(let j=0;j<3;j++){const D=P(m.midpoints[j]),a=ps[(j+1)%3],b=ps[(j+2)%3],O=P(m.O);let v=unit(sub(b,a)),n=[-v[1],v[0]],delta=dot(sub(O,D),n);g.line(add(D,mul(n,Math.min(-25,delta))),add(D,mul(n,Math.max(25,delta))),'c',3,'8 6');g.mark(a,D,j+1,'a',.55);g.mark(D,b,j+1,'a',.45);g.right(D,b,add(D,mul(n,27)),17,'p')}for(const v of ps)g.line(P(m.O),v,'b',3);break;
 case 'incenter':for(let j=0;j<3;j++){const A=ps[j],B=ps[(j+1)%3],C=ps[(j+2)%3],I=P(m.I),D=P(m.touch[j]);g.line(A,I,'a',3);g.arc(A,B,I,24,'a',j+1);g.arc(A,I,C,24,'a',j+1);g.line(I,D,'b',3);projectionRight(g,D,I,B,C)}break;
 case 'orthocenter':for(let i=0;i<3;i++)altitude(i);break;
 case 'side-order':{for(let j=0;j<3;j++){const a=ps[(j+1)%3],b=ps[(j+2)%3],v=ps[j],M=mid(a,b);g.text(add(M,away(M,center,27)),fmt(m.a[j]),'b');if(opts.showAngles){const dir=unit(sub(center,v));g.text(add(add(v,mul(dir,57)),[0,6]),fmt(m.alpha[j])+'°','a')}}break}
 }
 for(let j=0;j<3;j++)label(ps[j],String.fromCharCode(65+j),away(ps[j],center,27),'ink',22);
 if(mode==='median'||mode==='centroid'||mode==='compare'){for(const j of (all&&mode!=='compare'?[0,1,2]:[idx]))label(P(m.midpoints[j]),['D','E','F'][j],away(P(m.midpoints[j]),center,24),'a',20)}
 if(mode==='altitude'||mode==='orthocenter'||mode==='compare'){for(const j of (all&&mode!=='compare'?[0,1,2]:[idx])){let F=P(m.feet[j]);if(ps.some(v=>dist(v,F)<1e-5))continue;if(mode==='compare'&&dist(F,P(m.midpoints[idx]))<1e-5)continue;label(F,['K','L','M'][j],away(F,center,23),'b',20)}}
 if(mode==='midsegment'){label(P(m.midpoints[2]),'D',[-25,-13],'a',20);label(P(m.midpoints[1]),'E',[25,-13],'a',20)}
 if(mode==='centroid')label(P(m.centroid),'G',[24,-13],'p',23);
 if(mode==='circumcenter')label(P(m.O),'O',[25,-10],'b',23);
 if(mode==='incenter')label(P(m.I),'I',[25,17],'b',23);
 if(mode==='orthocenter'){let H=P(m.H);label(H,'H',[24,-14],'p',23)}
 return g.svg((opts.alt||mode+' construction of a '+m.type+' '+m.sideType+' triangle ABC'));
}
function renderFeasibility(a,b,c,theme='dark'){const g=painter(theme),st=sideStatus(a,b,c);const B=[-a/2,0],C=[a/2,0],p=fromSides(a,b,c),fs=fit([B,C,...(p||[])],[[B,c],[C,b]]),P=fs.map,l=labeler(g);
 // show the circles on which vertex A must lie; a visible intersection produces a triangle.
 g.circle(P(B),c*fs.scale,'a','none',2);g.circle(P(C),b*fs.scale,'b','none',2);g.line(P(B),P(C),'ink',4);
 if(p){g.poly(p.map(P),'p','p',.13,4);l(P(p[0]),'A',[0,-19],'p')}
 else if(st==='degenerate'){const x=(c*c+a*a-b*b)/(2*a);l(P([x-a/2,0]),'A',[0,-22],'p')}
 l(P(B),'B',[0,30]);l(P(C),'C',[0,30]);g.text(add(mid(P(B),P(C)),[0,-13]),fmt(a),'ink',20);g.text(add(P(B),[-c*fs.scale*.63,-c*fs.scale*.4]),'AB = '+c,'a',19);g.text(add(P(C),[b*fs.scale*.62,b*fs.scale*.42]),'AC = '+b,'b',19);return g.svg('Side lengths BC '+a+', AC '+b+', AB '+c+'; '+st+'. Circles show possible locations of the third vertex.') }
return {PRESETS,triangle,fromAngles,fromSides,sideStatus,measures,circumcenter,foot,fit,render,renderFeasibility,fmt};
});
