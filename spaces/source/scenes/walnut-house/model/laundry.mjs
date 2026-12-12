// Service bay beside the slanted facade; u runs down the plan, v faces the lounge.
export function laundry(api) {
  const { THREE: T, P, group, mesh, box, ball, cyl, rod } = api;
  const pi=Math.PI, tau=2*pi, a=pi/2;
  const point=(u,v,h)=>[463-v,562+u,h];
  const block=(n,u,v,h,w,d,t,m,r=0)=>box(n,...point(u,v,h),w,d,t,m,r,a);
  const pot=(n,u,v,h,r,t,m,rt=r)=>cyl(n,...point(u,v,h),r,t,m,rt);
  const stem=(n,start,end,r,m)=>rod(n,point(...start),point(...end),r,m);
  const bevel=(n,u,v,h,profile,m,front=false)=>{
    const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r/P,y/P)),64);
    if(front)g.rotateX(a);
    return mesh(n,g,m,...point(u,v,h),a);
  };
  const tube=(n,coords,r,m)=>{
    const path=new T.CatmullRomCurve3(coords.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
    return mesh(n,new T.TubeGeometry(path,36,r/P,8),m,...point(0,0,0),a);
  };
  group('Laundry');
  // Sink base: the column interrupts the back left corner.
  block('Sink return',-26.15,4.6,21.1,.98,17.1,41.9,'wood',.12);
  block('Sink divider',-4.19,0,21.07,1.08,27.9,41.95,'wood',.15);
  block('Sink toe recess',-15.2,4.2,2.5,21.4,14,4.96,'woodDark',.22);
  block('Sink door shadow',-15.2,12.3,23.31,22.1,1.1,37.16,'recess',.13);
  block('Sink front',-15.12,13.49,23.14,22.46,1.11,36.58,'wood',.22);
  block('Sink pull recess',-15.1,13.96,39.92,18.2,.26,.79,'woodDark',.08);
  block('Brushed pull',-15.1,14.33,40.18,18.3,.73,.35,'aluminium',.16);
  block('Washer end panel',26.46,0,21,.85,27.82,41.94,'wood',.18);
  // Rack is inset to keep the adjoining window clear.
  block('Utility backing',6.52,-13.21,76,38.4,1,63.7,'wood',.21);
  block('Shadow reveal',6.48,-7.03,99.07,38.8,12.84,28.5,'recess',.32);
  block('Towel shelf',6.48,-6.48,72.99,38.7,13.93,1.27,'wood',.23);
  block('Towel cubby base',6.48,-6.48,84.95,38.7,13.93,1.4,'wood',.23);
  for(const u of [-12.36,25.26]){
    block('Shelf support',u,-6.48,78.99,.97,13.93,12.3,'wood',.21);
    block('Cabinet side',u,-6.48,99.91,.97,13.93,29.14,'wood',.15);
  }
  for(const u of [-2.91,15.86]){
    block('Utility cupboard',u,.32,99.96,18.5,1.28,28.51,'enamel',.28);
    block('Finger pull',u,1.08,86.41,16.1,.36,.56,'wood',.12);
  }
  block('Utility task light',6.5,-.92,72.18,36.84,.95,.4,'cove',.15);
  function towel(u,v,h,w,d,m) {
    block('Folded linen',u,v,h+.99,w,d,1.96,m,.96);
    block('Cotton hem',u,v+d/2-.01,h+1,w-1.54,.1,.23,'linen',.04);
    block('Fold at side',u+w/2-.015,v,h+.92,.08,d-1.37,.11,'seam',.028);
  }
  for(let i=0;i<4;i++)towel(-2.68+.28*Math.sin(i*2),-5.74,73.64+1.95*i,15.1,10.11,i%2?'oat':'white');
  for(let j=0;j<2;j++){
    const u=10.78+j*8.66;
    pot('Wash powder jar',u,-6,77.36,3.57,7.46,j?'soap':'white');
    pot('Jar top',u,-6,81.46,3.68,.84,'wood');
    pot('Lid knob',u,-6,82.29,.93,.83,'woodDark');
  }
  // Front loader. The rolled profiles form the door and the seal rather than
  // a stack of opaque flat circles on the front.
  const U=11.3, H=19.74;
  for(const i of [-1,1])for(const j of [-1,1]){
    pot('Levelling screw',U+i*11.71,j*11,1.04,.76,1.43,'steel');
    pot('Rubber foot',U+i*11.71,j*11,.36,1.14,.69,'recess');
  }
  block('Washer chassis',U,-.44,21.24,28.87,26.02,39.97,'enamel',.64);
  block('Door panel',U,13.02,17.69,28.6,1.92,32.04,'white',.42);
  block('Appliance kick plate',U,13.04,2.42,28.49,1.3,2.03,'enamel',.34);
  block('Lower trim',U,13.998,3.34,27.85,.078,.13,'aluminium');
  block('Pump cover joint',U+9.85,14.01,5.64,5.88,.14,3.73,'gray',.068);
  block('Service flap',U+9.85,14.12,5.64,5.61,.18,3.44,'enamel',.076);
  block('Flap notch',U+9.85,14.22,7,1.37,.11,.35,'aluminium',.043);
  const door=(n,m,p)=>bevel(n,U,13.89,H,p,m,true);
  door('Polished door bezel','chrome',[[11.71,-.11],[11.78,.13],[11.74,.42],[11.47,.69],[11.12,.73],[10.97,.41],[10.87,-.1]]);
  door('Dark door surround','oxide',[[11.52,.06],[11.45,.86],[11.18,1.31],[10.58,1.74],[9.8,1.95],[9.39,1.96],[9.06,1.71],[8.78,.85],[8.75,.12]]);
  door('Rim glint','steel',[[10.96,1.43],[10.87,1.59],[10.78,1.64],[10.65,1.6]]);
  door('Door gasket','recess',[[9.51,1.73],[9.38,1.94],[9.11,1.95],[8.87,1.69],[8.52,.81],[8,.44],[7.7,.22],[0,.22]]);
  door('Porthole bowl','smoke',[[8.88,.75],[8.87,1.55],[8.63,1.74],[8.3,1.75],[7.6,1.49],[6.4,1.18],[4.8,.99],[2.5,.92],[0,.92]]);
  door('Domed door glazing','glass',[[8.97,1.41],[8.84,1.79],[8.36,2.09],[7.18,2.34],[5.18,2.58],[2.81,2.77],[0,2.81]]);
  tube('Pull on porthole',[-.45,-.29,0,.29,.45].map(phi=>[U+10.43*Math.cos(phi),15.49,H+10.43*Math.sin(phi)]),.31,'recess');
  block('Console seam',U,12.83,37.32,28.59,1.98,7.7,'aluminium',.38);
  block('Machine fascia',U,13.14,37.38,28.49,2.21,7.26,'enamel',.35);
  block('Detergent gap',U-9.27,14.27,37.18,8.73,.12,5.41,'aluminium',.06);
  block('Detergent drawer',U-9.27,14.35,37.18,8.5,.19,5.12,'white',.09);
  block('Drawer grip',U-9.27,14.48,35.28,7,.08,.63,'oxide',.04);
  block('Inset edge',U-9.27,14.6,35.67,7.2,.26,.29,'steel',.12);
  bevel('Program dial',U-.85,14.14,37.42,[[2.53,0],[2.48,.38],[2.2,.55],[1.92,.55],[1.96,1.39],[1.81,1.53],[.01,1.53]],'chrome',true);
  bevel('Dial face',U-.85,15.65,37.42,[[1.67,0],[1.55,.09],[0,.09]],'ink',true);
  block('Dial pointer',U-.85,15.79,38.57,.13,.08,.66,'white');
  for(let i=-6;i<=6;i++){
    const t=i*.387;
    stem('Programme mark',[U-.85+2.83*Math.sin(t),14.23,37.42+2.83*Math.cos(t)],[U-.85+3.14*Math.sin(t),14.27,37.42+3.14*Math.cos(t)],.061,'ink');
  }
  block('Wash selector',U+8.63,14.31,37.38,9.96,.35,5.31,'smoke',.17);
  const digits=[[0,1,1,0,0,0,0],[1,1,0,1,1,0,1],[1,1,1,1,1,1,0]];
  const segments=[[0,.97],[.52,.49],[.52,-.49],[0,-.97],[-.52,-.49],[-.52,.49],[0,0]];
  digits.forEach((digit,i)=>digit.forEach((on,k)=>{
    if(!on)return;
    const [du,dh]=segments[k];
    block('Illuminated clock',U+[5,7.52,9.34][i]+du,14.52,37.94+dh,du?.128:.93,.055,du?.84:.12,'readout');
  }));
  for(const h of [37.56,38.34])block('Separator',U+6.36,14.52,h,.17,.055,.17,'readout');
  bevel('Start button',U+11.91,14.47,37.62,[[1,0],[.91,.06],[0,.06]],'oxide',true);
  for(let i=0;i<4;i++)block('Option indicators',U+5.12+i*1.49,14.52,35.86,.79,.04,.16,i===1?'readout':'gray');
  // Tray of refillable bottles and folded hand towels above the machine.
  block('Tray',12,-4.67,44.14,22,10.31,.86,'wood',.39);
  function pump(u,v,scale,m){
    const p=[[0,0],[2.36,0],[2.59,.26],[2.64,.7],[2.64,7.97],[2.46,8.49],[1.16,9.58],[1.06,10.22],[0,10.22]];
    bevel('Laundry liquid',u,v,44.57,p.map(([r,h])=>[r*scale,h*scale]),m);
    pot('Bottle neck',u,v,44.57+10.54*scale,1.18*scale,.96*scale,'oxide');
    pot('Pump valve',u,v,44.57+11.46*scale,.41*scale,1.16*scale,'aluminium');
    block('Dispenser',u+.87*scale,v,44.57+12.1*scale,3.24*scale,1.03*scale,.41*scale,'oxide',.11);
    bevel('Paper band',u,v,44.57,[[2.66*scale,2.36*scale],[2.66*scale,6.78*scale]],'linen');
    for(let i=0;i<3;i++)block('Bottle label',u,v+2.67*scale,44.57+(5.77-.61*i)*scale,i?1.77:2.28,.08,i?.093:.21,'ink');
  }
  pump(6,-5,1.08,'pine');pump(12.48,-4.75,.87,'soap');
  pot('Bar soap dish',18.98,-4.56,45.01,3.36,.86,'ceramic',3.8);
  block('Glycerin soap',19,-4.52,46.11,5.41,3.45,1.37,'soap',.65);
  towel(13.15,6.24,43.73,16.83,9.55,'oat');
  towel(13.59,6.22,45.66,16.14,9.48,'linen');
  // Handwoven hamper with tapered canes and rolled towels.
  const bu=-28,bv=32;
  bevel('Hamper lining',bu,bv,0,[[0,.11],[8.44,.11],[9.41,1.03],[10.62,23.61],[10.98,24.24],[10.72,24.75],[10.17,24.8],[9.92,24.36],[9.65,19],[8.38,6],[.1,6]],'oat');
  for(let i=0;i<30;i++){
    const phi=i*tau/30;
    const at=(r,y)=>[bu+r*Math.cos(phi),bv+r*Math.sin(phi),y];
    stem('Rattan upright',at(9.31,.96),at(10.61,23.69),.24,'woodLight');
  }
  for(let i=0;i<=23;i++){
    const h=1.16+i*.95;
    const ring=new T.TorusGeometry((9.55+i*.055)/P,.32/P,6,48);
    ring.rotateX(a);
    mesh('Rattan weft',ring,i%4?'woodLight':'taupe',...point(bu,bv,h),a);
  }
  for(const s of [-1,1]){
    tube('Leather carry loop',[[bu+s*10,bv-3.2,21.6],[bu+s*10.1,bv-3.35,26.5],[bu+s*10.1,bv,28.7],[bu+s*10.1,bv+3.35,26.5],[bu+s*10,bv+3.2,21.6]],.45,'woodDark');
  }
  for(const [du,dv,top,r,tex] of [[4,3,27,4.09,'linen'],[-4.25,3,26,4.1,'cream'],[0,-4.29,28.26,4.52,'sage']]){
    pot('Rolled bath linen',bu+du,bv+dv,(top+7)/2,r,top-7,tex);
    const spiral=[];
    for(let i=0;i<100;i++){
      const theta=i*.21,dr=.16+i*(r-.29)/100;
      spiral.push(new T.Vector3(Math.cos(theta)*dr/P,0,Math.sin(theta)*dr/P));
    }
    mesh('Spiral hem',new T.TubeGeometry(new T.CatmullRomCurve3(spiral),100,.123/P,5),tex,...point(bu+du,bv+dv,top),a);
  }
}
