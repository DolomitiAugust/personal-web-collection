import * as T from './vendor/three.module.min.js';
import {sampleSwell,swellShader} from './swell.js?v=25';

// Chapter 32. Seven complete rays, two broken at different joints. Local
// metres, with +X along the cylinder and +Z opposite the water chart's s.
const {sin,cos,PI}=Math,tau=2*PI;
const bone=0xf4deac,sand=0xc79864,copper=0xb5582b,oxide=0x803e25,
  gold=0xffb545,amber=0xe5711e,green=0x38655c,jade=0x74a898,
  seal=0x172e31,ink=0x10191d;

// Merge the overlapping scutes, grooves and sensor pits of a rigid part.
// Each section has an elliptical cross section perpendicular to its axis.
function shell(make){
  const p=[],rgb=[],faces=[],colour=new T.Color();
  let c=1,s=0;
  function radial(a){c=cos(a);s=sin(a);}
  const tangent=new T.Vector3(),across=tangent.clone(),up=tangent.clone();
  function loft(rows,n=10,upright=false,tube=false){
    let last=-1,closed=false;
    for(let j=0;j<rows.length;j++){
      const [x,y,z,h,w,tint]=rows[j];
      colour.setHex(tint);
      if(tube){
        const a=rows[j-1]??rows[j],b=rows[j+1]??rows[j];
        tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        across.set(-tangent.z,0,tangent.x).normalize();
        up.crossVectors(across,tangent);
      }else{
        up.set(upright?-1:0,upright?0:1,0);
        across.set(0,0,1);
      }
      const start=p.length/3;
      for(let i=0;i<n;i++){
        const a=tau*i/n,r=h*sin(a),q=w*cos(a);
        const l=z+up.z*r+across.z*q,d=x+up.x*r+across.x*q;
        p.push(d*c-l*s,y+up.y*r,d*s+l*c);
        const k=upright?1:.8+.2*sin(a);
        rgb.push(colour.r*k,colour.g*k,colour.b*k);
        if(last<0)continue;
        const j=(i+1)%n;
        if(h)faces.push(last+i,start+i,start+j);
        if(!closed)faces.push(last+i,start+j,last+j);
      }
      closed=!h;last=start;
    }
  }
  const disc=(rows,n=36)=>loft(rows.map(([y,r,t])=>[0,y,0,r,r,t]),n,true);
  function plate(x,y,z,length,h,w,tint,dy=0,dz=0,n=10){
    const profile=n<=8?[[0,0],[.29,1],[.72,.84],[1,0]]:[[0,0],[.09,.82],[.36,1],[.77,.83],[.96,.38],[1,0]];
    loft(profile.map(([k,r])=>[x+k*length,y+k*dy,z+k*dz,r*h,r*w,tint]),n);
  }
  make(loft,plate,radial,disc);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}

function core(){
  return shell((loft,plate,radial,disc)=>{
    disc([[-.15,0,seal],[-.11,.29,seal],[.04,.45,green],[.135,.454,seal],
      [.216,.368,copper],[.294,.296,sand],[.334,.246,bone],[.341,.19,bone],
      [.305,.18,ink],[.30,.13,seal],[.354,.118,jade],[.369,.101,seal],
      [.37,.084,ink],[.382,.074,copper],[.392,.048,gold],[.396,0,amber]]);
    for(let i=0;i<9;i++){
      radial(i*tau/9);
      plate(.19,.315,0,.39,.067,.094,bone,-.147);
      plate(.263,.351,0,.228,.019,.029,oxide,-.094);
      plate(.231,.364,0,.061,.015,.028,gold,-.012);
      radial((i+.5)*tau/9);
      plate(.213,.291,0,.213,.03,.04,green,-.119);
    }
  });
}

// Dark flexible underside; a run of diminishing ivory shields sweeps
// around the tip. The broken rays end in a bare, ringed coupling.
function ray(count){
  return shell((loft,plate)=>{
    const axis=x=>.107*sin((x-.31)*2.86)+.066*(x-.4);
    const width=x=>.197-.077*x;
    const height=x=>.097-.035*x+.018*sin(4*x);
    const end=.36+.20*count;
    let rows=[[.18,0,0,0,0,ink]];
    for(let i=0;i<=count*2;i++){
      const x=.31+.1*i,w=width(x);
      rows.push([x,height(x),axis(x),.72*w,w,i%2?green:seal]);
    }
    rows.push([end,height(end),axis(end),0,0,seal]);
    loft(rows,12);
    for(let i=0;i<count;i++){
      const x=.34+i*.2,w=width(x),h=height(x),z=axis(x),dz=axis(x+.25)-z;
      const dye=i%3===2?copper:i%3===1?sand:bone;
      loft([[x,h,z,0,0,seal],[x+.016,h+.18*w,z,.76*w,.94*w,oxide],
        [x+.042,h+.27*w,z+dz*.15,.81*w,.98*w,dye],
        [x+.141,h+.29*w,z+dz*.55,.68*w,.9*w,dye],
        [x+.202,h+.34*w,z+dz*.83,.52*w,.76*w,bone],
        [x+.25,h+.58*w,z+dz,.05*w,.27*w,sand],
        [x+.26,h+.58*w,z+dz,0,0,oxide]],12);
      plate(x+.045,h+1.035*w,z,.125,.12*w,.19*w,oxide,-.054*w,dz*.52,8);
      for(const side of [-1,1]){
        plate(x+.022,h,z+side*w*.72,.156,.25*w,.29*w,green,.018,dz*.63+side*w*.33,8);
        plate(x+.058,h+.28*w,z+side*w*.91,.075,.13*w,.115*w,gold,.004,dz*.34,6);
      }
    }
    if(count<9){
      const h=height(end),z=axis(end),r=width(end);
      loft([[end-.037,h,z,r*.71,r*.85,ink],[end-.005,h,z,r*.83,r,seal],
        [end+.03,h,z,r*.85,r,sand],[end+.032,h,z,r*.58,r*.74,bone],
        [end+.028,h,z,0,0,ink]],18);
      for(let j=-1;j<=1;j++)plate(end,h+.006,j*.056+z,
        .08+.018*j,.02,.018,j?jade:copper,j*.014,.01,8);
    }else plate(end-.052,.022,axis(end),.124,.033,.042,amber,.024,.024);
  });
}

function carapace(){
  return shell((loft,plate)=>{
    // Pleated tail, ridged crown and paired feelers.
    plate(-.415,.058,0,.59,.076,.092,seal,.031);
    for(let i=0;i<5;i++){
      const x=-.407+.07*i,w=.09+i*.011;
      loft([[x,.071,0,0,0,seal],[x+.018,.083,0,.84*w,w,oxide],
        [x+.032,.09,0,.91*w,w,i===4?bone:copper],
        [x+.065,.092,0,.96*w,w*1.04,i===4?sand:copper],
        [x+.087,.092,0,.87*w,w*.92,sand],[x+.1,.08,0,0,0,seal]]);
      plate(x+.026,.09+w*.92,0,.046,.009,.019,amber,.004,0,6);
    }
    for(let j=-1;j<=1;j++)plate(-.526,.038,j*.09,.19,.037,.058,green,.03,-j*.055);
    plate(-.091,.13,0,.334,.129,.153,green,.015,0,16);
    plate(-.062,.217,0,.34,.064,.086,copper,-.065);
    plate(-.046,.27,0,.25,.015,.02,gold,-.041);
    for(const j of [-1,1]){
      plate(-.056,.159,.112*j,.246,.07,.048,jade,.009,-.013*j);
      plate(.143,.186,.095*j,.101,.041,.047,ink,.011);
      plate(.205,.201,.095*j,.043,.018,.021,gold,.001);
      loft([[.162,.16,.045*j,.011,.015,bone],[.31,.242,.065*j,.009,.009,amber],
        [.447,.263,.121*j,.006,.006,gold],[.576,.242,.18*j,0,0,sand]],7,false,true);
    }
  });
}

function tenders(material){
  // Independent hinges, shared castings.
  const body=carapace();
  const pair=Array.from({length:2},()=>{
    const root=new T.Group();
    root.name='Marine biot · tender';
    root.add(new T.Mesh(body,material));
    return {root,pincers:[]};
  });
  for(const j of [-1,1]){
    const oars=shell((loft)=>{
      for(let i=0;i<4;i++){
        const x=-.209+i*.081,dx=(i-1.5)*.061;
        loft([[x,.107,.077*j,.028,.027,seal],[x+dx,.151,.159*j,.022,.023,copper],
          [x+dx-.006,.16,.184*j,.022,.023,bone],[x+dx-.024,.146,.206*j,.019,.02,sand],
          [x+dx-.057,.087,.23*j,.015,.018,green],[x+dx-.073,.04,.24*j,.014,.022,jade],
          [x+dx-.102,-.041,.263*j,0,0,seal]],8,false,true);
      }
    });
    const shear=shell((loft,plate)=>{
      loft([[0,0,0,.045,.045,seal],[.09,.016,.082*j,.053,.062,green],
        [.123,.014,.08*j,.048,.052,sand],[.19,0,.058*j,.032,.042,seal]]);
      plate(.173,0,.056*j,.177,.057,.068,copper,-.026,-.025*j);
      plate(.216,.041,.032*j,.081,.021,.019,gold,-.015);
      plate(.29,-.043,.074*j,.153,.024,.031,bone,-.028,-.05*j);
    });
    const jaw=shell((loft,plate)=>{
      plate(0,0,0,.131,.022,.022,bone,-.012,.015*j);
    });
    for(const {root,pincers} of pair){
      const arm=new T.Mesh(shear,material),legs=new T.Mesh(oars,material),claw=new T.Mesh(jaw,material);
      arm.position.set(.132,.125,.098*j);
      claw.position.set(.301,-.02,-.006*j);
      arm.add(claw);root.add(arm,legs);
      pincers.push({j,legs,arm,claw});
    }
  }
  return pair;
}

function inspect(pincers,t,reach){
  for(const {j,legs,arm,claw} of pincers){
    legs.rotation.x=.19*sin(t*4.2+j);
    legs.rotation.y=.148*cos(t*4.2+j);
    const phase=t*2.85+j*1.14;
    arm.rotation.y=j*(.23*reach+.108*cos(phase));
    arm.rotation.z=.14+.184*sin(phase)-.071*reach;
    claw.rotation.z=.22+.23*cos(phase*1.85);
    claw.rotation.y=j*(.112+.21*sin(phase));
  }
}

// The two sets of paddles disturb the wave surface locally. The ripples
// use the same wave phase as the ocean, down to the reflected component.
function wakes(root,x,s,pair){
  const surface=new T.Vector3(),origin=new T.Vector2(x,s);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{surface:{value:surface},origin:{value:origin},
      port:{value:pair[0].root.position},starboard:{value:pair[1].root.position}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform vec3 surface;
      uniform vec2 origin;
      varying vec2 p;
      varying float nearWater;
      ${swellShader}
      void main(){
        p=position.xz;
        vec2 q=origin+vec2(p.x,-p.y);
        float h=sampleSwell(q,surface.x,surface.y).x;
        vec4 mv=modelViewMatrix*vec4(p.x,h+.008,p.y,1.);
        nearWater=1.-smoothstep(.013,.023,length(mv.xyz));
        gl_Position=projectionMatrix*mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      uniform vec3 surface,port,starboard;
      varying vec2 p;
      varying float nearWater;
      float ripple(vec2 centre,float time){
        vec2 d=p-centre;
        float r=length(d);
        float travel=35.*r-7.4*time+.54*sin(16.*d.x+4.*d.y+time);
        float light=pow(max(0.,sin(travel)),4.)-.41*max(0.,cos(travel));
        float edge=sin(18.*d.y-7.*d.x+2.*time)*.26+.47;
        float fade=(1.-smoothstep(.23,.91,r))*(1.-smoothstep(.75,3.1,fwidth(travel)));
        return light*edge*fade-.39*(1.-smoothstep(.17,.45,r));
      }
      void main(){
        float w=ripple(port.xz,surface.z)+ripple(starboard.xz,surface.z+1.4);
        float a=.46*abs(w)*nearWater;
        if(a<.002)discard;
        gl_FragColor=vec4(w>0.?vec3(.49,.64,.57):vec3(.017,.045,.036),a);
        #include <logdepthbuf_fragment>
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(7,7,62,62).rotateX(-PI/2),material);
  mesh.name='Paddle ripples';root.add(mesh);
  return surface;
}

export function marine(x=-4988.75,s=-80.822){
  const root=new T.Group(),material=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.39,metalness:.27
  });
  root.name='Marine biots';
  const hub=new T.Mesh(core(),material);
  hub.name='Nine-rayed biot';root.add(hub);
  const intact=ray(9),rays=[];
  for(let i=0;i<9;i++){
    const count=i===3?3:i===6?4:9;
    const mesh=new T.Mesh(count===9?intact:ray(count),material);
    mesh.name=(count===9?'Ray ':'Broken ray ')+(i+1);
    mesh.rotation.order='YZX';
    root.add(mesh);rays.push(mesh);
  }
  const pair=tenders(material);
  for(const helper of pair)root.add(helper.root);
  const wake=wakes(root,x,s,pair);
  function pose(time,clock=time,strength=1){
    wake.set(clock,strength,time);
    const [surface,slope,arc]=sampleSwell(x,s,clock,strength);
    hub.position.y=surface;
    hub.rotation.set(arc,0,slope);
    const angle=.063*sin(.64*time)-.072;
    hub.rotation.y=-angle;
    for(let i=0;i<9;i++){
      const a=i*tau/9+angle,arm=rays[i];
      const length=i===3?1:i===6?1.2:2.16;
      const [tip]=sampleSwell(x+length*cos(a),s-length*sin(a),clock,strength);
      arm.position.y=surface;
      arm.rotation.set(.041*sin(time+i),-a,
        (tip-surface)/length+.018*sin(time*1.29+i*2));
    }
    for(let i=0;i<2;i++){
      const t=time+7.1*i,reach=.5+.5*sin(.81*t);
      const a=(i+1)*tau/3+angle+.125-.041*i+.118*cos(.53*t);
      const r=1.70+.193*i-.098*reach;
      const dx=r*cos(a),dz=r*sin(a);
      const [h,du,dv]=sampleSwell(x+dx,s-dz,clock,strength);
      const helper=pair[i];
      helper.root.position.set(dx,h,dz);
      helper.root.rotation.set(-du*sin(a)-dv*cos(a)+.058*sin(3.1*t),
        PI-a-.155*cos(.53*t),-du*cos(a)+dv*sin(a)+.042*cos(2.3*t),'YZX');
      inspect(helper.pincers,t,reach);
    }
  }
  pose(0);
  return {root,pose};
}
