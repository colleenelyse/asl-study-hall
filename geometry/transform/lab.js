(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./geometry.js'));else root.GeoTransformLab=factory(root.GeoTransform)})(typeof globalThis==='object'?globalThis:this,function(G){
'use strict';
const defaults={translation:{dx:3,dy:-2},reflection:{axis:'y'},rotation:{deg:90,cx:0,cy:0},dilation:{k:1.5,cx:0,cy:0},composition:{order:'reflect-translate',dx:3,dy:0},similarity:{k:1.5,deg:0},shadow:{rHeight:2,rShadow:3,targetShadow:12}};
const reset=id=>({...defaults[id]});
function compute(id,s){
 let p=G.P,ops=[],diagram,explanation='',metrics=[],table=null;
 const translation=(dx,dy)=>({kind:'translate',dx,dy}),reflection=axis=>({kind:'reflect',axis});
 if(id==='translation'){ops=[translation(s.dx,s.dy)];explanation='Each vertex moves by the same vector '+G.pt([s.dx,s.dy])+'. Side lengths, angles, area and orientation remain fixed.'}
 else if(id==='reflection'){ops=[reflection(s.axis)];explanation='The image lies the same perpendicular distance from the mirror line as the original. Orientation reverses; lengths and angles are preserved.'}
 else if(id==='rotation'){ops=[{kind:'rotate',deg:s.deg,center:[s.cx,s.cy]}];explanation='Each vertex turns through '+Math.abs(s.deg)+'° '+(s.deg<0?'clockwise':'counterclockwise')+' about '+G.pt([s.cx,s.cy])+'. Its distance to the center is unchanged.'}
 else if(id==='dilation'){ops=[{kind:'dilate',k:s.k,center:[s.cx,s.cy]}];explanation='Multiply distances from the center by '+G.fmt(s.k)+'. Corresponding angle measures stay fixed; perimeter scales by k, and area by k².'}
 else if(id==='composition'){
   const R=reflection('y'),T=translation(s.dx,s.dy);ops=s.order==='reflect-translate'?[R,T]:[T,R];const reversed=[...ops].reverse();
   const middle=G.transform(p,[ops[0]]),end=G.transform(p,ops),other=G.transform(p,reversed);
   diagram={kind:'graph',source:p,sets:[p,middle,end],ops,showAxis:true};
   metrics=[['First',G.opLabel(ops[0])],['Second',G.opLabel(ops[1])],['A final',G.pt(end[0])],['A if reversed',G.pt(other[0])]];
   explanation='Both orders preserve size and shape. When the translation has a horizontal component, reflecting across the y-axis changes that component’s sign. A final point can therefore differ when you swap the order.';table={before:p,after:end,other};
 }
 else if(id==='similarity'){
    diagram={kind:'similar',base:6,k:s.k,deg:s.deg,showAngles:true,showSides:true};
    metrics=[['Side scale',G.fmt(s.k)],['Perimeter scale',G.fmt(s.k)],['Area scale',G.fmt(s.k*s.k)],['Right angle','90°']];
    explanation='The original legs have lengths 6 and 4. The image legs are '+G.fmt(6*s.k)+' and '+G.fmt(4*s.k)+'. Their ratios match, and a turn does not change the triangle’s shape.';
 }
 else if(id==='shadow'){
   const h=s.rHeight*s.targetShadow/s.rShadow;diagram={kind:'shadow',...s,hideHeight:false};
   metrics=[['Reference height',G.fmt(s.rHeight)+' m'],['Shadow scale',G.fmt(s.targetShadow/s.rShadow)],['Target height',G.fmt(h)+' m'],['Sun elevation',G.fmt(Math.atan2(s.rHeight,s.rShadow)*180/Math.PI)+'°']];
   explanation='The two poles are vertical and the ground is level. The parallel sunlight model gives AA similarity. Multiply the reference height by target shadow ÷ reference shadow.';
 }
 if(!diagram){let q=G.transform(p,ops);diagram={kind:'graph',source:p,ops,connect:id==='translation'||id==='reflection',showAxis:true};table={before:p,after:q};const a=G.metrics(p),b=G.metrics(q);metrics=[['AB → A′B′',G.fmt(a.sides[0])+' → '+G.fmt(b.sides[0])],['Area',G.fmt(a.area)+' → '+G.fmt(b.area)],['Perimeter',G.fmt(a.perimeter)+' → '+G.fmt(b.perimeter)],['Orientation',b.orientation]]}
 return {diagram,explanation,metrics,table,ops};
}
return {defaults,reset,compute};
});
