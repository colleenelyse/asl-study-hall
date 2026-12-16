/* Original geometry model and exact SVG renderer. No dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GeometryLab=api})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), pt=(x,y)=>[x,y],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,s)=>[a[0]*s,a[1]*s],mid=(a,b)=>mul(add(a,b),.5),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a)),dist=(a,b)=>norm(sub(a,b)),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,ray=(p,r,d)=>add(p,[r*Math.cos(rad(d)),r*Math.sin(rad(d))]),bearing=(a,b)=>deg(Math.atan2(b[1]-a[1],b[0]-a[0])),ang=(a,b,c)=>deg(Math.acos(clamp(dot(unit(sub(a,b)),unit(sub(c,b))),-1,1))), near=(a,b,t=1e-7)=>Math.abs(a-b)<t,eq=(a,b)=>dist(a,b)<1e-7;
const PALETTES={dark:{bg:'#101b2e',ink:'#dce8f5',muted:'#98adc5',a:'#6be2f5',b:'#ffd47c',c:'#d9afff',p:'#90e5b4',fill:'#214058',grid:'#29415b'},light:{bg:'#f8fafc',ink:'#233449',muted:'#677b92',a:'#08799e',b:'#a96900',c:'#8053b8',p:'#087960',fill:'#e0eef5',grid:'#dbe8f1'}};
const TITLES={parallelogram:'Parallelogram',rectangle:'Rectangle',rhombus:'Rhombus',square:'Square',kite:'Kite',trapezoid:'Trapezoid',isosceles:'Isosceles trapezoid',general:'General quadrilateral'};
const TYPES=Object.keys(TITLES).filter(t=>t!=='general');
function shape(type,x=58,y=50,z=70){x=clamp(x,0,100);y=clamp(y,0,100);z=clamp(z,0,100);const w=300+1.8*x,h=150+1.4*y,s=3*(z-50),c=[400,250];let p;
 if(type==='parallelogram')p=[[-w/2-s/2,-h/2],[w/2-s/2,-h/2],[w/2+s/2,h/2],[-w/2+s/2,h/2]];
 else if(type==='rectangle')p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 else if(type==='square'){const q=(180+1.5*x)/2;p=[[-q,-q],[q,-q],[q,q],[-q,q]]}
 else if(type==='rhombus')p=[[0,-h/2],[w/2,0],[0,h/2],[-w/2,0]];
 else if(type==='kite'){const u=70+.8*y,l=u+45+.7*z,cy=(u-l)/2;p=[[0,cy-u],[w/2,cy],[0,cy+l],[-w/2,cy]]}
 else if(type==='trapezoid'||type==='isosceles'){const bottom=360+1.2*x,top=bottom*(.4+.002*z),off=type==='isosceles'?0:1.8*(z-50);p=[[-top/2+off,-h/2],[top/2+off,-h/2],[bottom/2,h/2],[-bottom/2,h/2]]}
 else if(type==='general')p=[[-180,-120],[150,-142],[219,118],[-130,152]];
 else throw Error('Unknown shape '+type);
 return p.map(v=>add(c,v));
}
function metrics(p){const sides=p.map((a,i)=>dist(a,p[(i+1)%4])),angles=p.map((a,i)=>ang(p[(i+3)%4],a,p[(i+1)%4])),v=p.map((a,i)=>sub(p[(i+1)%4],a)),parallel=(a,b)=>Math.abs(cross(unit(a),unit(b)))<1e-9,pairs=[parallel(v[0],v[2]),parallel(v[1],v[3])],opposites=near(sides[0],sides[2])&&near(sides[1],sides[3]),allEqual=sides.every(s=>near(s,sides[0])),right=angles.every(a=>near(a,90)),d=[dist(p[0],p[2]),dist(p[1],p[3])],bisect=eq(mid(p[0],p[2]),mid(p[1],p[3])),perp=Math.abs(dot(unit(sub(p[2],p[0])),unit(sub(p[3],p[1]))))<1e-9,adjacent=(near(sides[0],sides[3])&&near(sides[1],sides[2]))||(near(sides[0],sides[1])&&near(sides[2],sides[3]));return {sides,angles,pairs,opposites,allEqual,right,d,bisect,perp,equalDiagonals:near(d[0],d[1]),adjacent,parallelPairs:pairs.filter(Boolean).length};}
const handles={parallelogram:[2],rectangle:[2],square:[2],rhombus:[1,2],kite:[1],trapezoid:[2],isosceles:[2]};
function dragShape(type,state,i,pos){const [px,py]=pos,x=state.x,y=state.y,z=state.z;let next={...state};if(type==='square')next.x=clamp((px-400+py-250-180)/1.5,0,100);else if(type==='rhombus'){if(i===1)next.x=clamp((2*(px-400)-300)/1.8,0,100);if(i===2)next.y=clamp((2*(py-250)-150)/1.4,0,100)}else if(type==='kite')next.x=clamp((2*(px-400)-300)/1.8,0,100);else{next.x=clamp((2*(px-400)-(type==='parallelogram'?3*(z-50):0)-(type==='trapezoid'||type==='isosceles'?360:300))/(type==='trapezoid'||type==='isosceles'?1.2:1.8),0,100);next.y=clamp((2*(py-250)-150)/1.4,0,100)}return next;}
function crook(x=510,y=250){const A=[125,105],C=[190,395],B=[clamp(x,290,660),clamp(y,175,325)];const alpha=bearing(A,B),beta=-bearing(C,B),bend=ang(A,B,C);return{A,B,C,alpha,beta,bend};}
function polygon(n=6,regular=true){n=clamp(Math.round(n),3,12);const gaps=Array.from({length:n},(_,i)=>regular?1:1+.32*Math.sin(i*2.399+.4));let total=gaps.reduce((a,b)=>a+b,0),cur=-90;return gaps.map(g=>{const p=ray([400,250],178,cur);cur+=g/total*360;return p})}
function polygonMetrics(p){const n=p.length,interior=p.map((v,i)=>ang(p[(i+n-1)%n],v,p[(i+1)%n])),exterior=interior.map(a=>180-a);return{n,interior,exterior,interiorSum:interior.reduce((a,b)=>a+b,0),exteriorSum:exterior.reduce((a,b)=>a+b,0)}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function painter(theme='dark'){const c=PALETTES[theme]||PALETTES.dark,s=[],v=p=>p.map(n=>Number(n.toFixed(3))).join(','),color=q=>c[q]||q,raw=h=>s.push(h);
 const line=(a,b,k='ink',w=4,dash='')=>raw('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color(k)+'" stroke-width="'+w+'" stroke-linecap="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>');
 const circle=(p,r,k='ink',fill='none',w=3,attr='')=>raw('<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" stroke="'+color(k)+'" fill="'+color(fill)+'" stroke-width="'+w+'" '+attr+'/>');
 const poly=(ps,k='ink',fill='fill',opacity=1,w=4)=>raw('<polygon points="'+ps.map(v).join(' ')+'" stroke="'+color(k)+'" fill="'+color(fill)+'" fill-opacity="'+opacity+'" stroke-width="'+w+'" stroke-linejoin="round"/>');
 const text=(p,t,k='ink',size=23,anchor='middle')=>raw('<text x="'+p[0]+'" y="'+p[1]+'" fill="'+color(k)+'" font-size="'+size+'" text-anchor="'+anchor+'" font-family="system-ui, sans-serif" font-weight="650">'+esc(t)+'</text>');
 const mark=(a,b,n=1,k='a',t=.5)=>{const u=unit(sub(b,a)),w=[-u[1],u[0]],p=add(a,mul(sub(b,a),t));for(let i=0;i<n;i++){const q=add(p,mul(u,(i-(n-1)/2)*10));line(add(q,mul(w,10)),add(q,mul(w,-10)),k,3)}};
 const parallel=(a,b,n=1,k='a',t=.5)=>{const u=unit(sub(b,a)),w=[-u[1],u[0]],p=add(a,mul(sub(b,a),t));for(let i=0;i<n;i++){const q=add(p,mul(u,(i-(n-1)/2)*15));for(const l of [-1,1])line(add(add(q,mul(u,-12)),mul(w,l*8)),q,k,3)}};
 const arc=(p,a,b,r=38,k='a',n=1)=>{let x=bearing(p,a),y=bearing(p,b);if((y-x+360)%360>180)[x,y]=[y,x];for(let i=0;i<n;i++){const rr=r+i*8;raw('<path d="M'+v(ray(p,rr,x))+' A'+rr+','+rr+' 0 0 1 '+v(ray(p,rr,y))+'" fill="none" stroke="'+color(k)+'" stroke-width="3" stroke-linecap="round"/>')}};
 const right=(p,a,b,size=22,k='a')=>{const u=unit(sub(a,p)),v=unit(sub(b,p));const q=add(p,mul(u,size)),r=add(p,mul(v,size)),m=add(q,mul(v,size));line(q,m,k,3);line(r,m,k,3)};
 const vertex=(p,t,center=[400,250],handle=null)=>{const d=unit(sub(p,center));circle(p,5,'ink','ink',0);text(add(add(p,mul(d,26)),[0,7]),t,'ink',22);if(handle!==null)circle(p,12,'a','bg',4,'data-handle="'+handle+'" style="cursor:grab;touch-action:none"')};
 function svg(title){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-label="'+esc(title)+'"><rect width="800" height="500" fill="'+c.bg+'"/>'+s.join('')+'</svg>'}
 return{c,raw,line,circle,poly,text,mark,parallel,arc,right,vertex,svg};
}
function renderShape(type,x,y,z,theme='dark',showDiags=true,showHandles=true,label=null){const p=shape(type,x,y,z),m=metrics(p),g=painter(theme);g.poly(p);p.forEach((v,i)=>g.vertex(v,'ABCD'[i],[400,250],showHandles&&handles[type]?.includes(i)?i:null));if(m.pairs[0]){g.parallel(p[0],p[1],1,'a',.25);g.parallel(p[3],p[2],1,'a',.25)}if(m.pairs[1]){g.parallel(p[0],p[3],2,'a',.25);g.parallel(p[1],p[2],2,'a',.25)}
 if(m.allEqual)p.forEach((v,i)=>g.mark(v,p[(i+1)%4],1,'b'));else if(type==='kite'){g.mark(p[0],p[1],1,'b');g.mark(p[0],p[3],1,'b');g.mark(p[1],p[2],2,'b');g.mark(p[3],p[2],2,'b')}else if(m.opposites){g.mark(p[0],p[1],1,'b');g.mark(p[3],p[2],1,'b');g.mark(p[0],p[3],2,'b');g.mark(p[1],p[2],2,'b')}else if(type==='isosceles'||(type==='trapezoid'&&near(m.sides[1],m.sides[3]))){g.mark(p[0],p[3],1,'b');g.mark(p[1],p[2],1,'b')}
 if(m.right)p.forEach((v,i)=>g.right(v,p[(i+3)%4],p[(i+1)%4],22,'p'));
 if(showDiags){g.line(p[0],p[2],'c',3,'10 8');g.line(p[1],p[3],'p',3,'10 8');if(m.bisect){const o=mid(p[0],p[2]);g.circle(o,5,'ink','ink',0);g.text(add(o,[30,-12]),'O','ink',20);if(m.perp)g.right(o,p[0],p[1],22,'a')}else if(type==='kite'){const o=mid(p[1],p[3]);g.circle(o,5,'ink','ink',0);g.right(o,p[0],p[1],22,'a')}}
 return g.svg(label||TITLES[type]+' with mathematically accurate geometry marks');}
function renderCrook(x,y,theme='dark',split=true,showHandle=true){const {A,B,C,alpha,beta,bend}=crook(x,y),g=painter(theme);for(const h of [A[1],C[1]]){g.line([65,h],[735,h],'ink',4);g.parallel([65,h],[735,h],1,'ink',.94)}
 g.line(A,B,'a',5);g.line(B,C,'b',5);const a0=[735,A[1]],c0=[735,C[1]];g.arc(A,a0,B,67,'a');g.arc(C,B,c0,67,'b');
 g.text(ray(A,116,alpha/2),alpha.toFixed(1)+'°','a',23);let q=ray(C,116,-beta/2);g.text(add(q,[0,0]),beta.toFixed(1)+'°','b',23);
 g.vertex(A,'A',[A[0],A[1]+50]);g.vertex(C,'C',[C[0],C[1]-50]);g.vertex(B,'B',[B[0]-50,B[1]],showHandle?'bend':null);
 if(split){const L=[65,B[1]];g.line(L,B,'muted',3,'10 8');g.parallel(L,B,1,'muted',.08);g.arc(B,L,A,60,'a');g.arc(B,C,L,60,'b');g.text(add(ray(B,104,180+alpha/2),[0,-10]),'α','a',24);g.text(add(ray(B,104,180-beta/2),[0,15]),'β','b',24)}
 g.arc(B,A,C,125,'c');return g.svg('Parallel lines with bend angle '+bend.toFixed(1)+' degrees. Outer angles '+alpha.toFixed(1)+' and '+beta.toFixed(1)+' degrees.');}
function renderPolygon(n,regular,mode,reveal,theme='dark'){const p=polygon(n,regular),m=polygonMetrics(p),g=painter(theme);g.poly(p);if(mode==='triangles'){const k=Math.min(n-2,reveal);for(let i=1;i<=k;i++){const c=['a','b','c','p'][(i-1)%4];g.poly([p[0],p[i],p[i+1]],c,c,.12,2);const o=mul(add(add(p[0],p[i]),p[i+1]),1/3);g.text(add(o,[0,7]),String(i),c,22)}if(k)for(let i=2;i<=k+1&&i<n-1;i++)g.line(p[0],p[i],'ink',3)}
 else{for(let i=0;i<Math.min(n,reveal);i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],u=unit(sub(b,a)),e=add(b,mul(u,48));g.line(b,e,'muted',2,'7 6');g.arc(b,e,c,25,'a');const out=unit(sub(b,[400,250]));g.text(add(add(b,mul(out,43)),[0,7]),m.exterior[i].toFixed(1)+'°','a',18)}}
 if(mode==='triangles')p.forEach((v,i)=>g.vertex(v,String.fromCharCode(65+i)));else p.forEach(v=>g.circle(v,4,'ink','ink',0));return g.svg((regular?'Regular':'Irregular')+' '+n+'-gon showing '+mode);}
const PROOFS=[
{id:'both-parallel',claim:'Both pairs of opposite sides are parallel.',enough:true,reason:'This is the definition of a parallelogram.',shape:'parallelogram',marks:'parallel2'},
{id:'one-parallel',claim:'One pair of opposite sides is parallel.',enough:false,reason:'A trapezoid can have exactly one parallel pair. A second parallel pair is not guaranteed.',shape:'trapezoid',marks:'parallel1'},
{id:'both-equal',claim:'Both pairs of opposite sides are congruent.',enough:true,reason:'The opposite-sides converse guarantees a parallelogram.',shape:'parallelogram',marks:'equal2'},
{id:'one-equal',claim:'One pair of opposite sides is congruent.',enough:false,reason:'An isosceles trapezoid has congruent opposite legs, but only one pair of parallel sides.',shape:'isosceles',marks:'legEqual'},
{id:'same-pair',claim:'The same pair of opposite sides is both parallel and congruent.',enough:true,reason:'A single pair that is BOTH parallel and congruent is sufficient.',shape:'parallelogram',marks:'samePair'},
{id:'equal-diags',claim:'The diagonals are congruent.',enough:false,reason:'An isosceles trapezoid has congruent diagonals without being a parallelogram.',shape:'isosceles',marks:'equalDiags'},
{id:'opposite-angles',claim:'Both pairs of opposite angles are congruent.',enough:true,reason:'The opposite-angles converse guarantees a parallelogram.',shape:'parallelogram',marks:'angle2'},
{id:'perp-diags',claim:'The diagonals are perpendicular.',enough:false,reason:'A nonsquare, non-rhombus kite can have perpendicular diagonals without two parallel side pairs.',shape:'kite',marks:'perp'},
{id:'bisect',claim:'The diagonals bisect each other.',enough:true,reason:'Mutual bisection of the diagonals guarantees a parallelogram.',shape:'parallelogram',marks:'bisect'},
{id:'one-bisects',claim:'One diagonal bisects the other.',enough:false,reason:'A kite can have one diagonal bisect the other without the reverse being true.',shape:'kite',marks:'oneBisect'},
{id:'one-angle',claim:'One pair of opposite angles is congruent.',enough:false,reason:'A non-rhombus kite has a pair of congruent opposite angles, but this alone is not enough.',shape:'kite',marks:'angle1'}];
function renderProof(item,theme='dark',answered=false){const p=shape(item.shape,58,60,72),[a,b,c,d]=p,g=painter(theme);g.poly(p,'ink','fill');p.forEach((q,i)=>g.vertex(q,'ABCD'[i]));const eqSides=()=>{g.mark(a,b,1,'b');g.mark(d,c,1,'b');g.mark(a,d,2,'b');g.mark(b,c,2,'b')};
 switch(item.marks){
 case 'parallel2':g.parallel(a,b);g.parallel(d,c);g.parallel(a,d,2);g.parallel(b,c,2);break;
 case 'parallel1':g.parallel(a,b);g.parallel(d,c);break;
 case 'equal2':eqSides();break;
 case 'legEqual':g.mark(a,d);g.mark(b,c);break;
 case 'samePair':g.parallel(a,b,1,'a',.3);g.parallel(d,c,1,'a',.3);g.mark(a,b,1,'b',.68);g.mark(d,c,1,'b',.68);break;
 case 'angle2':g.arc(a,b,d,36,'a');g.arc(c,b,d,36,'a');g.arc(b,a,c,36,'b',2);g.arc(d,a,c,36,'b',2);break;
 case 'angle1':g.arc(b,a,c,38,'a');g.arc(d,a,c,38,'a');break;
 default:{g.line(a,c,'c',3);g.line(b,d,'p',3);const o=mid(b,d);if(item.marks!=='equalDiags')g.circle(o,5,'ink','ink',0);if(item.marks==='equalDiags'){g.mark(a,c,1,'a',.7);g.mark(b,d,1,'a',.7)}if(item.marks==='perp')g.right(o,a,b,23,'a');if(item.marks==='bisect'){g.mark(a,o,1,'c');g.mark(c,o,1,'c');g.mark(b,o,2,'p');g.mark(d,o,2,'p')}if(item.marks==='oneBisect'){g.mark(b,o,1,'p');g.mark(d,o,1,'p')}break}
 }
 return g.svg(item.claim+(answered&&!item.enough?' Counterexample shown.':''));}
const FAMILIES=[
{type:'general',given:'No additional relationships are given.',alt:'Four-sided figure with no special relationship marks.',answers:['Quadrilateral'],best:'Quadrilateral',why:'It has four sides, and the marks give no special defining properties.'},
{type:'parallelogram',given:'Both pairs of opposite sides are parallel.',alt:'Four-sided figure with one and two parallel arrow marks on the corresponding opposite sides.',answers:['Quadrilateral','Parallelogram'],best:'Parallelogram',why:'Both pairs of opposite sides are parallel; no right angles or four congruent sides are promised.'},
{type:'rectangle',given:'Four right angles.',alt:'Four-sided figure with four right-angle boxes and opposite sides marked congruent and parallel.',answers:['Quadrilateral','Parallelogram','Rectangle'],best:'Rectangle',why:'Four right angles establish a rectangle, which is also a parallelogram.'},
{type:'rhombus',given:'Four congruent sides.',alt:'Four-sided figure with identical side tick marks and two pairs of parallel arrows.',answers:['Quadrilateral','Parallelogram','Rhombus'],best:'Rhombus',why:'Four congruent sides establish a rhombus. It need not have four right angles.'},
{type:'square',given:'Four right angles and four congruent sides.',alt:'Four-sided figure with four right-angle boxes and identical side tick marks.',answers:['Quadrilateral','Parallelogram','Rectangle','Rhombus','Square'],best:'Square',why:'Four right angles AND four congruent sides establish a square; all five names listed apply.'},
{type:'kite',given:'Two adjacent congruent pairs with distinct side lengths.',alt:'Four-sided figure with two adjacent one-tick sides and two adjacent two-tick sides; the two pairs have distinct lengths.',answers:['Quadrilateral','Kite'],best:'Kite',why:'Two distinct pairs of adjacent congruent sides establish this non-rhombus kite.'},
{type:'trapezoid',given:'Exactly one pair of parallel sides.',alt:'Four-sided figure with exactly one parallel pair of sides.',answers:['Quadrilateral','Trapezoid'],best:'Trapezoid',why:'Exactly one pair of parallel sides matches the course’s exclusive trapezoid definition.'},
{type:'isosceles',given:'Exactly one pair of parallel sides and congruent legs.',alt:'Four-sided figure with exactly one parallel pair and two nonparallel legs marked congruent.',answers:['Quadrilateral','Trapezoid','Isosceles trapezoid'],best:'Isosceles trapezoid',why:'Exactly one parallel pair and congruent legs establish an isosceles trapezoid.'}];
function overlap(t=0){t=clamp(t,0,1);const A=[240,370],B=[560,370],C=[345,142],D=[455,142];const shrink=1; // rigid translations, never resize
 const left=[A,C,B].map(v=>add([400-188*t,250],mul(sub(v,[400,250]),shrink)));
 const right=[B,D,A].map(v=>add([400+188*t,250],mul(sub(v,[400,250]),shrink)));
 return{left,right,scale:shrink,original:[A,C,B,D]}}
function renderOverlap(t,theme='dark',reveal=true){const g=painter(theme),{left,right}=overlap(t);for(const [p,names,c] of [[left,'ACB','a'],[right,'BDA','b']]){g.poly(p,c,c,.13,4);if(reveal){g.mark(p[0],p[1],1,'a');g.mark(p[1],p[2],2,'b');g.mark(p[2],p[0],3,'p')}}
 if(t<.03){g.vertex(left[0],'A',[400,250]);g.vertex(left[2],'B',[400,250]);g.vertex(left[1],'C',[400,250]);g.vertex(right[1],'D',[400,250])}
 else if(t>=.93){for(const [p,names] of [[left,'ACB'],[right,'BDA']])p.forEach((v,i)=>{g.circle(v,5,'ink','ink',0);g.text(add(v,[0,i===1?-17:32]),names[i],'ink',22)})}
 return g.svg('Congruent triangles ACB and BDA '+(t>=.93?'separated for comparison':'shown at an intermediate separation')+'.');}
return {clamp,pt,add,sub,mul,mid,dot,cross,norm,unit,dist,rad,deg,ray,bearing,ang,near,eq,TITLES,TYPES,PALETTES,shape,metrics,dragShape,handles,crook,polygon,polygonMetrics,painter,renderShape,renderCrook,renderPolygon,PROOFS,renderProof,FAMILIES,overlap,renderOverlap};
});
