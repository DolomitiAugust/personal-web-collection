import {greenery} from './botanical.mjs';

// All coordinates use the original plan's local reference.
export function bathlife(api){
  const {THREE:T,group,box,ball,rod,mesh,cyl,mat,P}=api;
  const {sin,cos,PI}=Math;
  const cloths=new Map();
  function fabric(key){
    if(!cloths.has(key)){
      const m=mat(key).clone();m.side=T.DoubleSide;cloths.set(key,m);
    }
    return cloths.get(key);
  }
  function towel(x,z,h,angle,width,length,shade){
    const c=cos(angle),s=sin(angle);
    const pt=(u,v,k)=>[x+u*c-v*s,z+u*s+v*c,k];
    const span=width*.5+1.48;
    for(const j of [-1,1]){
      rod('Towel support',pt(j*span,-.28,h),pt(j*span,3.32,h),.38,'oxide');
      rod('Rail escutcheon',pt(j*span,-.16,h),pt(j*span,.49,h),.97,'brass');
    }
    rod('Bath bar',pt(-span-.28,3.19,h),pt(span+.28,3.19,h),.41,'oxide');
    function drape(t0,t1,n,front,band=false){
      const vertices=[],tri=[],uv=[],nx=40;
      for(let j=0;j<=n;j++)for(let i=0;i<=nx;i++){
        const t=t0+(t1-t0)*j/n,a=i/nx;
        const phase=21*a+1.3*t+.41*sin(7*a+3*t);
        const fold=.48*sin(phase)+.16*sin(phase*2.2)+.12*cos(32*a+1.7*t);
        const r=.66+(band?.043:0);
        const fall=t<0?0:t;
        const v=t<0?3.19+r*cos(-t*PI):3.19+front*(r+fall*.54+fold*(.18+.68*fall));
        const y=t<0?r*sin(-t*PI):-fall*(length+(front<0?-3:0))+.41*fall*fold+.47*fall*fall*sin(a*7);
        const u=(a-.5)*(width+.54*fall)+fall*.23*sin(3*a+4*fall);
        vertices.push(u/P,y/P,v/P);
        uv.push(u/29,(y+.2*fold)/29);
        if(i&&j){const p=j*(nx+1)+i;tri.push(p-nx-2,p-1,p,p-nx-2,p,p-nx-1);}
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(tri);g.computeVertexNormals();
      mesh(band?'Woven dobby':'Cotton bath sheet',g,fabric(band?(shade==='linen'?'sage':'linen'):shade),x,z,h,angle);
    }
    drape(-1,0,14,1);drape(0,1,26,-1);drape(0,1,26,1);
    drape(.857,.891,2,1,true);drape(.917,.931,1,1,true);
  }
  function slippers(x,z,a,m){
    for(const sign of [-1,1]){
      const heading=a+.073*sign;
      const X=x+3.64*sign*cos(a)-.65*sign*sin(a);
      const Z=z+3.64*sign*sin(a)+.65*sign*cos(a);
      const profile=new T.Shape();
      profile.moveTo(-2.77/P,-3.6/P);
      profile.bezierCurveTo(-2.67/P,-7.39/P,2.83/P,-7.41/P,2.77/P,-3.6/P);
      profile.lineTo(2.33/P,4.02/P);
      profile.bezierCurveTo(2.19/P,7.06/P,-2.25/P,7.2/P,-2.31/P,4.02/P);
      profile.closePath();
      const base=new T.ExtrudeGeometry(profile,{depth:.51/P,bevelThickness:.12/P,bevelSize:.12/P,bevelSegments:2,curveSegments:12});
      base.clearGroups();base.rotateX(PI/2);
      mesh('Bath slipper sole',base,m,X,Z,.64,heading);
      const band=new T.CylinderGeometry(2.81/P,2.76/P,4.08/P,26,1,true,-PI/2,PI);
      band.scale(1,1,.93);band.rotateX(-PI/2);band.translate(0,.57/P,-1.92/P);
      mesh('Soft slide strap',band,fabric(m),X,Z,0,heading);
    }
  }
  function ledge(x,z,h,color){
    box('Slatted shelf',x,z+3.85,h,16.8,7.8,.73,'wood',.31);
    for(const s of [-1,1])box('Recessed shelf pin',x+s*5.86,z+1.09,h-.9,.6,2.3,1.9,'oxide',.18);
    for(const [dx,height,r,tone] of [[-4.83,4.56,1.57,'cream'],[-.95,6.13,1.55,color],[3.58,3.11,2.04,'enamel']]){
      cyl('Bath salts',x+dx,z+4,h+.37+height/2,r,height,tone);
      cyl('Jar lid',x+dx,z+4,h+.68+height,r+.07,.62,'wood');
      box('Linen label',x+dx,z+4+r,h+.42+height/2,r*1.04,.08,height*.44,'linen',.03);
    }
  }
  group('Bath01');
  towel(59.9,291.04,75,0,14.7,24,'sage');
  slippers(54,370,-1.14,'oat');
  group('Bath02');
  towel(480,141,75,-PI/2,13.8,24,'linen');
  slippers(493,125,.13,'sage');
  group('Bath03');
  towel(550,132,72,-PI/2,12,21,'sage');
  slippers(567,117,-.12,'oat');
  group('Bath04');
  towel(1011,245,72,0,13,22,'linen');
  ledge(1030.5,245,72,'pine');
  group('Bath05');
  towel(1031.7,327.9,78,0,11.43,26.5,'sage');
  slippers(984,365,-.12,'sage');
  greenery(api,1009.2,336.96,42.28,.343);
  // On the left of the existing basin, keep the soap pump and mixer unobstructed.
  const x=971.86,z=338.5;
  box('Walnut vanity tray',x,z,42.58,11.86,8.36,.64,'wood',.3);
  for(const j of [-1,1]){
    box('Tray end',x+5.77*j,z,43.1,.32,8.36,.77,'wood',.13);
    box('Tray rim',x,z+4.02*j,43.1,11.52,.32,.77,'wood',.11);
  }
  for(const [du,dv,r,h,col] of [[-2.76,-1.34,1.68,6.94,'enamel'],[1.11,-1.55,1.51,5.13,'pine'],[2.75,1.77,1.61,2,'cream']]){
    cyl('Skincare',x+du,z+dv,42.9+h/2,r,h,col);
    cyl('Flask shoulder',x+du,z+dv,43.17+h,r,.55,col,h>3?r*.51:r);
    cyl('Screw cap',x+du,z+dv,43.79+h,h>3?r*.55:r,.75,h>3?'brass':'woodDark');
    box('Paper wrap',x+du,z+dv+r,43+h*.5,r*1.16,.062,h*.4,'linen',.02);
    box('Printed line',x+du,z+dv+r+.043,43+h*.52,r*.79,.028,.13,'olive');
  }
  const dish=new T.LatheGeometry([[0,.06],[1.72,.06],[2.4,.33],[2.94,.99],[2.88,1.14],[2.23,.6],[1.47,.32],[0,.32]].map(([r,h])=>new T.Vector2(r/P,h/P)),32);
  dish.scale(1.28,1,.79);mesh('Stone soap dish',dish,'enamel',971.17,346.1,42.2);
  box('Olive soap',971.17,346.1,43.42,4.45,2.73,1.33,'soap',.56,-.1);
  // A second shallow shelf below the existing shower rack.
  ledge(1050.9,330.91,35.24,'sage');
}
