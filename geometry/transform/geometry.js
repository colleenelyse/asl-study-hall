/* Original coordinate and similarity model, browser/Node compatible. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.GeoTransform=factory()})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const W=960,H=640, EPS=1e-9,P=[[-2,1],[1,1],[-1,3]],N=['A','B','C'];
const theme={dark:{bg:'#0e192b',grid:'#263a50',axis:'#9cb1c5',ink:'#e5eff9',source:'#78dce3',image:'#ffd28b',third:'#a9b8fc',fill:'#1c394b',fill2:'#55442e',aux:'#92e5bd',muted:'#9fb3c7',ground:'#274c45',wood:'#b38963',sky:'#16364a'},light:{bg:'#f5f8fb',grid:'#d6dfe7',axis:'#73879a',ink:'#213348',source:'#067f8e',image:'#996000',third:'#6856aa',fill:'#d6ebf0',fill2:'#f6e4c4',aux:'#16754e',muted:'#52697d',ground:'#c9e1b6',wood:'#a47651',sky:'#dfedf6'}};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dist=(a,b)=>Math.hypot(...sub(a,b)),mid=(a,b)=>mul(add(a,b),.5),unit=a=>mul(a,1/Math.hypot(...a)),mean=ps=>mul(ps.reduce(add,[0,0]),1/ps.length),fmt=x=>String(Math.round((Math.abs(x)<EPS?0:x)*100)/100),pt=p=>'('+p.map(fmt).join(', ')+')',clean=x=>Math.abs(x)<EPS?0:Math.abs(x-Math.round(x))<EPS?Math.round(x):x;
const tr=(p,dx,dy)=>add(p,[dx,dy]);
function reflect(p,axis){const [x,y]=p;return ({x:[x,-y],y:[-x,y],diag:[y,x],negdiag:[-y,-x]})[axis]}
function rotate(p,deg,center=[0,0]){const [x,y]=sub(p,center),r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return add(center,[x*c-y*s,x*s+y*c]).map(clean)}
function dilate(p,k,center=[0,0]){if(k<=0)throw Error('positive scale factor required');return add(center,mul(sub(p,center),k)).map(clean)}
function apply(p,o){switch(o.kind){case 'translate':return tr(p,o.dx,o.dy);case 'reflect':return reflect(p,o.axis);case 'rotate':return rotate(p,o.deg,o.center);case 'dilate':return dilate(p,o.k,o.center);default:throw Error('unknown transformation')}}
function transform(ps,ops){return ps.map(p=>ops.reduce(apply,p))}
function signedArea(ps){return ps.reduce((a,p,i)=>a+cross(p,ps[(i+1)%ps.length]),0)/2}
const sides=ps=>ps.map((p,i)=>dist(p,ps[(i+1)%ps.length])),perimeter=ps=>sides(ps).reduce((a,b)=>a+b,0),area=ps=>Math.abs(signedArea(ps));
function angles(ps){return ps.map((p,i)=>{let a=unit(sub(ps[(i+ps.length-1)%ps.length],p)),b=unit(sub(ps[(i+1)%ps.length],p));return Math.acos(Math.max(-1,Math.min(1,dot(a,b))))*180/Math.PI})}
const metrics=ps=>({sides:sides(ps),perimeter:perimeter(ps),area:area(ps),angles:angles(ps),orientation:signedArea(ps)>0?'Counterclockwise':'Clockwise'});
const axisNames={x:'x-axis',y:'y-axis',diag:'y = x',negdiag:'y = −x'};
function opLabel(o){if(o.kind==='translate')return 'Translate '+pt([o.dx,o.dy]);if(o.kind==='reflect')return 'Reflect across '+axisNames[o.axis];if(o.kind==='rotate')return 'Rotate '+Math.abs(o.deg)+'° '+(o.deg<0?'clockwise':'counterclockwise')+' about '+pt(o.center||[0,0]);return 'Dilate by '+fmt(o.k)+' about '+pt(o.center||[0,0])}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function painter(t){const c=theme[t]||theme.dark,arr=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"><rect width="${W}" height="${H}" fill="${c.bg}"/>`];const col=k=>c[k]||k;
 const xy=p=>p.map(v=>Number(v.toFixed(3))).join(',');
 return {c,arr,line(ps,stroke='ink',w=3,dash=false){arr.push(`<polyline points="${ps.map(xy).join(' ')}" fill="none" stroke="${col(stroke)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="9 7"':''}/>`)},
 poly(ps,stroke='ink',fill='fill',w=4,opacity=1){arr.push(`<polygon points="${ps.map(xy).join(' ')}" fill="${col(fill)}" fill-opacity="${opacity}" stroke="${col(stroke)}" stroke-width="${w}" stroke-linejoin="round"/>`)},
 box(x,y,w,h,fill='fill',stroke='none',r=0){arr.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${col(fill)}" stroke="${col(stroke)}"/>`)},
 dot(p,r=4,fill='ink'){arr.push(`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${col(fill)}"/>`)},
 text(p,t,fill='ink',size=23,anchor='middle',weight=650){arr.push(`<text x="${p[0]}" y="${p[1]}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="central" fill="${col(fill)}">${esc(t)}</text>`)},
 arrow(a,b,col='aux',w=3){this.line([a,b],col,w);let u=unit(sub(a,b)),v=[-u[1],u[0]];this.line([add(b,add(mul(u,11),mul(v,6))),b,add(b,add(mul(u,11),mul(v,-6)))],col,w)},
 right(p,a,b,col='axis',r=17){let u=mul(unit(sub(a,p)),r),v=mul(unit(sub(b,p)),r);this.line([add(p,u),add(p,add(u,v)),add(p,v)],col,2.7)},
 brace(a,b,label,col='ink',off=25){let v=unit(sub(b,a)),n=[-v[1],v[0]],x=add(a,mul(n,off)),y=add(b,mul(n,off));this.line([x,y],col,2);for(let p of [x,y])this.line([add(p,mul(n,-9)),add(p,mul(n,9))],col,2);this.text(add(mid(x,y),mul(n,18)),label,col,21)},
 end(){return arr.join('')+'</svg>'}
 }
}
function graph({source=P,ops=[],sets=null,connect=false,showCenter=true,showAxis=true,label=true,compare=null,caption='',hideOriginal=false},t='dark'){
 const g=painter(t),out=sets||[source,transform(source,ops)],drawSets=hideOriginal?out.slice(1):out;
 let points=out.flat().slice();for(let o of ops)if(o.center)points.push(o.center);if(compare)points.push(...compare);
 const maxX=Math.max(5,Math.ceil(Math.max(...points.map(p=>Math.abs(p[0])))+.6)),maxY=Math.max(4,Math.ceil(Math.max(...points.map(p=>Math.abs(p[1])))+.6));
 const sc=Math.min(820/(2*maxX),500/(2*maxY)),X=Math.max(maxX,Math.floor(820/(2*sc))),Y=Math.max(maxY,Math.floor(500/(2*sc)));
 const F=p=>[480+p[0]*sc,310-p[1]*sc], xstep=sc<27?2:1;
 for(let i=-X;i<=X;i++){g.line([F([i,-Y]),F([i,Y])],i===0?'axis':'grid',i===0?2.5:1);if(i!==0&&i%xstep===0)g.text(add(F([i,0]),[0,13]),String(i),'muted',13,'middle',500)}
 for(let j=-Y;j<=Y;j++){g.line([F([-X,j]),F([X,j])],j===0?'axis':'grid',j===0?2.5:1);if(j!==0&&j%xstep===0)g.text(add(F([0,j]),[-12,0]),String(j),'muted',13,'end',500)}
 g.text(add(F([X,0]),[16,-12]),'x','axis',19);g.text(add(F([0,Y]),[13,-15]),'y','axis',19);
 for(let o of ops){
   if(o.kind==='reflect'&&showAxis){let a,b;if(o.axis==='x'){a=[-X,0];b=[X,0]}else if(o.axis==='y'){a=[0,-Y];b=[0,Y]}else {const r=Math.min(X,Y);a=[-r,o.axis==='diag'?-r:r];b=[r,o.axis==='diag'?r:-r]}g.line([F(a),F(b)],'aux',3.5,true)}
   if(o.center&&showCenter){let p=F(o.center);g.dot(p,6,'aux');g.text(add(p,[14,-20]),'O','aux',21)}
 }
 if(connect&&out.length>=2){let p=out[0],q=out[out.length-1];for(let i=0;i<p.length;i++)if(dist(p[i],q[i])>EPS){g.line([F(p[i]),F(q[i])],'muted',2,true)}}
 if(ops.length===1&&ops[0].kind==='dilate'&&showCenter){let o=ops[0];for(let i=0;i<source.length;i++){let a=out[0][i],b=out[out.length-1][i],far=dist(a,o.center)>dist(b,o.center)?a:b;if(dist(far,o.center)>EPS)g.line([F(o.center),F(far)],'aux',2,true)}}
 const colors=['source','image','third'], fills=['fill','fill2','none'];
 drawSets.forEach((ps,i)=>g.poly(ps.map(F),colors[i%3],fills[i%3],4,i===0?.65:.44));
 if(compare)g.poly(compare.map(F),'third','none',3);
 if(label){
   let pts=[];
   drawSets.forEach((ps,k)=>ps.forEach((p,i)=>{
    let name=N[i]+(k===0?'':k===1?'′':'″'),pix=F(p),ctr=F(mean(ps)),v=sub(pix,ctr);if(Math.hypot(...v)<1)v=[1,-1];let u=unit(v);
    const match=pts.find(e=>dist(e.pix,pix)<.1);if(match){match.name+=' / '+name;match.col='ink'}else pts.push({pix,name,col:colors[k%3],u})
   }));
   let occupied=[];
   for(const p of pts){g.dot(p.pix,4,p.col);let width=p.name.length*11,r;const offsets=[p.u,[-p.u[1],p.u[0]],[p.u[1],-p.u[0]],mul(p.u,-1),[0,-1],[0,1],[1,0],[-1,0]];
    outer:for(let d of [22,36,52])for(let v of offsets){let cand=add(p.pix,mul(v,d)),box=[cand[0]-width/2,cand[1]-12,cand[0]+width/2,cand[1]+12];if(box[0]<22||box[2]>938||box[1]<15||box[3]>580||occupied.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))continue;r=cand;occupied.push(box);break outer}g.text(r||add(p.pix,[0,-23]),p.name,p.col,19)
   }
 }
 // Legend outside the plotted field.
 g.line([[64,602],[99,602]],'source',5);g.text([110,602],'Original','source',17,'start');
 if(drawSets.length>1){g.line([[250,602],[285,602]],'image',5);g.text([298,602],drawSets.length===3?'Step 1':'Image','image',17,'start')}
 if(drawSets.length===3||compare){g.line([[408,602],[443,602]],'third',5);g.text([456,602],compare?'Other order':'Final image','third',17,'start')}
 if(caption)g.text([898,602],caption,'ink',17,'end');
 return g.end()
}
function angledTriangle(B,C,L=1){let b=B*Math.PI/180,c=C*Math.PI/180,x=L*Math.tan(c)/(Math.tan(b)+Math.tan(c));return [[x,x*Math.tan(b)],[0,0],[L,0]]}
function similar({base=6,k=1.5,deg=0,showAngles=true,showSides=true,labelMode='all',unknown=''},t='dark'){
 const g=painter(t),p=[[0,0],[base,0],[0,base*2/3]],q=p.map(a=>rotate(mul(a,k),deg));
 let bounds=ps=>[Math.min(...ps.map(a=>a[0])),Math.max(...ps.map(a=>a[0])),Math.min(...ps.map(a=>a[1])),Math.max(...ps.map(a=>a[1]))],b1=bounds(p),b2=bounds(q),sc=Math.min(340/Math.max(b1[1]-b1[0],b2[1]-b2[0]),405/Math.max(b1[3]-b1[2],b2[3]-b2[2]));
 let map=(ps,b,cen)=>ps.map(a=>[cen+(a[0]-(b[0]+b[1])/2)*sc,310-(a[1]-(b[2]+b[3])/2)*sc]);
 const P1=map(p,b1,245),P2=map(q,b2,715);
 for(const [idx,ps,raw,col] of [[0,P1,p,'source'],[1,P2,q,'image']]){
    g.poly(ps,col,idx?'fill2':'fill',4,.7);let ctr=mean(ps);
    for(let i=0;i<3;i++){let u=unit(sub(ps[i],ctr));g.text(add(ps[i],mul(u,24)),N[i]+(idx?'′':''),col,21)}
    if(showAngles){g.right(ps[0],ps[1],ps[2],col,16)}
    if(showSides){
      for(let i of [0,2]){let a=ps[i],b=ps[(i+1)%3],z=mid(a,b),v=unit(sub(b,a)),n=[-v[1],v[0]];if(dot(n,sub(ctr,z))>0)n=mul(n,-1);
       let val=idx&&unknown===String(i)?'x':fmt(dist(raw[i],raw[(i+1)%3]));g.text(add(z,mul(n,26)),val,col,23)}
    }
 }
 g.text([245,577],'Original','source',21);g.text([715,577],'Image','image',21);
 if(labelMode==='all')g.text([480,615],'Corresponding sides share one scale factor','muted',18)
 return g.end()
}
function shadow({rHeight=2,rShadow=3,targetShadow=12,hideHeight=false,showNumbers=true,scene=true},t='dark'){
 const g=painter(t),targetHeight=rHeight/rShadow*targetShadow,scale=Math.min(340/Math.max(rShadow,targetShadow),365/Math.max(rHeight,targetHeight));
 const baseY=498,starts=[122,535],items=[[rHeight,rShadow,'source'],[targetHeight,targetShadow,'image']];
 if(scene){g.box(35,90,890,408,'sky','none',10);g.box(35,498,890,58,'ground','none',6)}
 for(let i=0;i<2;i++){let [h,d,col]=items[i],A=[starts[i],baseY-h*scale],B=[starts[i],baseY],C=[starts[i]+d*scale,baseY];
    if(scene){g.line([A,B],'wood',12);g.dot(A,6,'wood');g.line([B,C],'muted',13)}
    g.poly([A,B,C],col,'none',3);g.right(B,A,C,col,15);
    if(showNumbers){g.text(add(mid(A,B),[-18,0]),i&&hideHeight?'x':fmt(h)+' m',col,22,'end');g.text(add(mid(B,C),[0,25]),fmt(d)+' m',col,20)}
    g.text([starts[i]+Math.max(0,d*scale/2),575],i?'Flagpole':'Reference pole',col,19)
 }
 if(showNumbers&&!hideHeight)g.text([480,612],'Equal sun angle; proportional heights and shadows','muted',16);
 return g.end()
}
return {P,N,theme,axisNames,add,sub,mul,dot,cross,dist,mid,mean,fmt,pt,translate:tr,reflect,rotate,dilate,apply,transform,signedArea,sides,perimeter,area,angles,metrics,opLabel,graph,similar,shadow};
});
