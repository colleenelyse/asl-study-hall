/* Original educational model data, no real patient or assessment data. */
(function(root,factory){const data=factory();if(typeof module==='object'&&module.exports)module.exports=data;else root.BIOLOGY_EXPANSION_DATA=data})(typeof globalThis!=='undefined'?globalThis:this,function(){
const both=['prep','accel'];
const levels=[
 {id:'organelle',level:'Organelle',name:'Mitochondrion',file:'level-mitochondrion.jpg',alt:'Single bean-shaped structure with internal orange membrane folds.',why:'A mitochondrion is an organelle inside a cell; it carries out major stages of aerobic ATP production.'},
 {id:'cell',level:'Cell',name:'Cardiac muscle cell',file:'level-cardiac-muscle-cell.jpg',alt:'One elongated branching striated pink structure with a central purple nucleus.',why:'A cardiac muscle cell is one living specialized cell that contracts.'},
 {id:'tissue',level:'Tissue',name:'Cardiac muscle tissue',file:'level-cardiac-muscle-tissue.jpg',alt:'Several connected pink striated structures with separate purple nuclei and visible cell boundaries.',why:'Cardiac muscle tissue consists of many cooperating cells and associated structures.'},
 {id:'organ',level:'Organ',name:'Heart',file:'level-heart-organ.jpg',alt:'Isolated muscular red-brown anatomical structure with major blood vessels emerging from its upper surface.',why:'The heart is an organ containing multiple tissue types, including muscle and connective tissue.'},
 {id:'system',level:'Organ system',name:'Circulatory system',file:'system-cardiovascular.png',alt:'Whole-body anatomical view highlighting an internal pump and a network of blood vessels.',why:'The circulatory system includes the heart and blood vessels working together to transport materials.'},
 {id:'organism',level:'Organism',name:'Human',file:'level-human-organism.jpg',alt:'One complete clothed human standing, visible from head to toe.',why:'A human is an organism whose multiple organ systems cooperate.'}
];
const links=[
 {id:'organelle-cell',from:'organelle',to:'cell',correct:'Organelles operate within a cell.',wrong:['An organelle contains a complete organ system.','A cell is made only of mitochondria.'],why:'Mitochondria are structures within cardiac muscle cells; a cell includes other components too.'},
 {id:'cell-tissue',from:'cell',to:'tissue',correct:'Many specialized cells cooperate as tissue.',wrong:['One cell always contains a whole tissue.','A tissue consists of entire organ systems.'],why:'Many cardiac muscle cells and associated supporting structures form cardiac muscle tissue.'},
 {id:'tissue-organ',from:'tissue',to:'organ',correct:'Different tissues cooperate in one organ.',wrong:['One tissue contains whole organs.','An organ contains only one kind of cell.'],why:'The heart contains several tissue types; cardiac muscle tissue supplies contraction.'},
 {id:'organ-system',from:'organ',to:'system',correct:'Organs and other structures cooperate in an organ system.',wrong:['The heart alone is a complete circulatory system.','Individual mitochondria are organ systems.'],why:'The circulatory system includes the heart and blood vessels; it transports materials throughout the body.'},
 {id:'system-organism',from:'system',to:'organism',correct:'Multiple organ systems maintain the organism.',wrong:['A human is only a circulatory system.','One organ system contains several organisms.'],why:'Multiple organ systems cooperate to support homeostasis in the whole human.'}
];
const membrane=[
 {id:'steady',title:'Everyday cellular balance',courses:both,events:[[1,1],[2,1],[1,2],[2,2],[1,1],[2,2]],intro:'Balance nutrient-like input and waste-like removal across six disturbances.'},
 {id:'busy',title:'Increased model activity',courses:both,events:[[2,2],[2,2],[1,2],[2,1],[2,2],[1,1]],intro:'The model uses nutrient-like particles and produces waste-like particles in larger amounts during many turns.'},
 {id:'variable',title:'Changing model demands',courses:both,events:[[1,2],[1,1],[2,2],[2,1],[1,2],[2,1]],intro:'Nutrient use and waste production vary independently. Read both variables before acting.'}
];
// Every four-row experiment has exactly one valid two-trial comparison: differing
// factor with all controls identical. Numeric data are synthetic classroom observations.
function comparison(id,title,factor,controls,metric,unit,rows,why,courses=both){
 return {id,title,factor,controls,metric,unit,courses,rows:rows.map((r,i)=>({id:'r'+i,factor:r[0],controls:r[1],value:r[2]})),why};
}
const comparisons=[
 comparison('insulin','Insulin signal and post-meal glucose','Modeled insulin signal',['Same starting glucose (mg/dL)','Meal (model units)','Observation time (min)'],'Final glucose','mg/dL',[
  ['Effective',[90,20,120],100],['Weaker',[90,20,120],180],['Effective',[90,30,120],130],['Weaker',[90,20,60],160]
 ],'Compare the same meal, starting glucose and observation time. The model with a weaker insulin signal has a higher final glucose reading under these conditions. Insulin promotes glucose uptake and storage in responsive tissues.'),
 comparison('membrane','Membrane exchange and cellular balance','Selective exchange',['Starting deviation (model units)','Disturbance (model units)','Observation step'],'Remaining internal deviation','model units',[
  ['Effective',[0,6,4],1],['Impaired',[0,6,4],5],['Effective',[0,8,4],3],['Impaired',[2,6,3],6]
 ],'With the same starting deviation, disturbance and observation step, effective selective exchange is associated with less remaining deviation in these fictional cell models.'),
 comparison('digestion','Nutrient transfer into blood','Model absorption capacity',['Food input (model units)','Observation step','Starting transferred count'],'Nutrient particles transferred','count',[
  ['Effective',[24,5,0],18],['Reduced',[24,5,0],8],['Effective',[30,5,0],22],['Reduced',[24,3,0],5]
 ],'The small intestine absorbs nutrients into the body; circulation transports them. Compare identical input and observation timing before attributing differences to the modeled absorption capacity.'),
 comparison('oxygen','Respiratory and circulatory cooperation','Oxygen transfer capacity',['Starting oxygen (model units)','Circulation (model units)','Observation step'],'Oxygen delivered to tissues','model units',[
  ['Effective',[12,5,6],10],['Reduced',[12,5,6],4],['Effective',[12,8,6],11],['Reduced',[10,5,3],3]
 ],'With circulation, starting oxygen and observation step held constant, less oxygen transferred into blood results in less oxygen available for delivery to tissues in this controlled model.'),
 comparison('pump','Cellular function and organ output','ATP production capacity',['Affected model cells (count)','Starting work demand (model units)','Observation step'],'Modeled heart pumping capacity','model units',[
  ['Effective',[12,6,5],8],['Reduced',[12,6,5],4],['Effective',[8,6,5],9],['Reduced',[12,4,3],6]
 ],'In this simplified ATP-limited model, fewer usable ATP resources reduce cell and tissue contraction capacity. Broad organ function depends on cooperating cells and tissues.'),
 comparison('heat','Heat-loss response','Evaporative heat loss',['Starting temperature deviation (model units)','Heat disturbance (model units)','Observation step'],'Remaining positive temperature deviation','model units',[
  ['Effective',[2,4,5],1],['Reduced',[2,4,5],5],['Effective',[2,6,5],2],['Reduced',[1,4,3],4]
 ],'Under the same modeled heat disturbance, effective evaporative heat loss counteracts the positive deviation. These are arbitrary model units, not body temperatures or medical guidance.',['accel']),
 comparison('water','Water-balance regulation','Model conservation response',['Starting deficit (model units)','Water input (model units)','Observation step'],'Remaining water deficit','model units',[
  ['Effective',[6,2,5],2],['Reduced',[6,2,5],5],['Effective',[6,4,5],0],['Reduced',[8,2,3],7]
 ],'With the same initial deficit, intake and observation step, an effective modeled conservation response is associated with a smaller remaining deficit. The model does not provide hydration instructions.',['accel'])
];
return {levels,links,membrane,comparisons};
})
