// Recessed automatic dishwasher and oven hardware in local joinery coordinates.
export function appliances(api, sink, main){
 const {THREE:T,P}=api;
 const digits=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
 function time(f,u,v,h,s){
  for(const [i,char] of [...s].entries()){
   const x=u+1.32*i;
   if(char===':'){for(const j of [-1,1])f.b('Clock point',x,v,h+j*.31,.13,.045,.13,'readout');continue;}
   for(const [k,[a,b]] of [[0,.78],[.42,.39],[.42,-.39],[0,-.78],[-.42,-.39],[-.42,.39],[0,0]].entries()){
    if(digits[+char][k]==='1')f.b('Display segment',x+a,v,h+b,a?.107:.78,.05,a?.69:.11,'readout',.018);
   }
  }
 }
 // 600 mm integrated machine under the draining board.
 const u=-28.83;
 sink.b('Automatic dishwasher',u,-.02,21.06,29.08,26.28,40.9,'aluminium',.38);
 sink.b('Plinth grille',u,12.7,2.63,28.74,1.84,4.28,'recess',.15);
 for(let i=0;i<5;i++)sink.b('Cooling slot',u,13.65,1.4+i*.6,26.25,.1,.13,'oxide');
 sink.b('Door gasket',u,13.28,23.04,28.95,.62,36.46,'recess',.22);
 sink.b('Brushed steel dish drawer',u,13.75,19.98,28.79,.94,30.15,'steel',.26);
 sink.b('Control face',u,13.84,38.72,28.77,1.01,5.46,'aluminium',.26);
 sink.b('Capacitive black strip',u,14.37,38.84,27.93,.1,3.72,'smoke',.048);
 for(const du of [-10.81,10.81])sink.r('Steel pull mount',u+du,14.19,33.42,u+du,16.19,33.42,.45,'steel');
 sink.b('Long recessed pull',u,16.05,33.52,24,.83,1.09,'aluminium',.38);
 sink.b('Shadow line',u,14.2,35.55,28.41,.16,.81,'ink');
 time(sink,u+2.78,14.45,38.83,'1:42');
 for(let i=0;i<5;i++){
  const x=u-8.81+i*2.34;
  sink.b('Wash mode icon',x,14.45,39.2,1.16,.04,.16,i===2?'readout':'gray');
  for(let k=0;k<3;k++)sink.b('Water symbol',x+(k-1)*.31,14.45,38.6,.11,.04,k===1?.63:.42,'white');
 }
 for(const j of [-12,11])sink.m('Program key',new T.TorusGeometry(.65/P,.085/P,6,24),'readout',u+j,14.47,38.77);
 for(const k of [-1,1])sink.r('Hinge pin',u+k*13.63,14.24,6.6,u+k*13.63,14.4,6.6,.23,'aluminium');
 // Oven with two wire racks and a glazed front.
 // Black enamel interior, fan grille, and two actual wire shelves behind the glazing.
 main.b('Enamel rear',-1,-9.53,21.15,27.1,1.1,23.2,'recess',.34);
 for(const i of [-1,1]){
   main.b('Oven cheek',-1+i*13.25,3,21.15,.7,24.6,23.4,'smoke',.15);
   main.b('Oven deck',-1,3,21.15+11.42*i,26.25,24.6,.68,'recess',.19);
 }
 for(const r of [1.35,2.22,3.06,3.91,4.83])
   main.m('Convection fan guard',new T.TorusGeometry(r/P,.09/P,6,32),'aluminium',-1,-8.65,21);
 for(const h of [15.16,21.26]){
   for(const i of [-1,1])main.r('Rack slide',-1+i*12,-8.4,h,-1+i*12,14.81,h,.18,'aluminium');
   for(const v of [-8.3,4.2,14.62])main.r('Rack crosspiece',-13,v,h,11,v,h,.131,'steel');
   for(let i=0;i<19;i++)main.r('Rack wire',-11.78+i*1.2,-8.3,h+.136,-11.78+i*1.2,14.62,h+.136,.072,'steel');
 }
 main.b('Oven top rail',-1,15.15,31.91,27.5,.84,1.96,'black',.2);
 main.b('Oven window',-1,15.58,20.3,22.52,.16,16.7,new T.MeshStandardMaterial({name:'Tinted front',color:0x293339,roughness:.11,metalness:.26,transparent:true,opacity:.24,depthWrite:false}),.07);
 for(const i of [-1,1]){
  main.b('Ceramic side frit',-1+i*11.78,15.69,20.42,2.41,.36,20.33,'black',.17);
  main.b('Ceramic top frit',-1,15.69,20.42+i*9.28,22.3,.38,2.51,'black',.17);
  main.r('Oven pull spacer',-1+9.24*i,15.2,33,-1+9.24*i,17.39,33,.51,'black');
  const c=-1+9*i;
  for(let j=0;j<=12;j++){
    const a=j*Math.PI/8+.76;
    main.r('Temperature mark',c+1.48*Math.sin(a),15.57,36.62-1.48*Math.cos(a),c+1.74*Math.sin(a),15.57,36.62-1.74*Math.cos(a),.051,'cream');
  }
 }
 for(let i=0;i<23;i++)main.b('Oven vent',-12+i,15.31,7.93,.61,.09,1.12,'ink',.04);
 time(main,-3.63,15.64,36.52,'18:35');
}
