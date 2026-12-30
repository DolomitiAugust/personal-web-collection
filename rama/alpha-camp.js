// Chapters 16–17. All the furniture and the people are in metres;
// one frame places the entire camp on the north plain in kilometres.
import * as T from './vendor/three.module.min.js';
import {outfit,animate,bend} from './expedition.js?v=17';

const {PI,cos,sin,min,max,sqrt,hypot,abs}=Math;
const {smoothstep:smooth,lerp}=T.MathUtils;
const V=(...v)=>new T.Vector3(...v);
const shell=0x293335,steel=0xa6b5af,metal=0x627073,brass=0xc09b60,trim=0xd6c492,
  tape=0xc76732,orange=0xde6d24,web=0x514936,seal=0x161b1c,wood=0xaa764d,
  wax=0xcabb94,moss=0x68725d,canvas=0x998561,ocean=0x3f6974,blue=0x345465;
const warm=0xffcd80,cool=0xbbe2ff,signal=0x86fecc;
// At the bowl join the first belt of refined triangles shares vertices
// with a 192-sided ring. The seam passes through the middle of the aisle.
const steep=Math.tan(PI/192),gentle=Math.tan(PI/1536);
const grade=(x,z)=>z>0?z*steep:-z*gentle+max(0,-z-(40+x)*.1636)*(steep-gentle);
const lights=[[-1.18,1.72,-2.188],[1.27,1.39,1.61],[4.48,1.82,-1.78],[-3.9,1.28,2.21]];

// An expedition lantern falls off in a few metres. Evaluate only on
// camp meshes, avoiding additional light passes on the whole cylinder.
function practical(material,moving){
  material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 campPoint;\n'+s.vertexShader.replace('#include <project_vertex>',
      (moving?'campPoint=((modelMatrix*vec4(transformed,1.)).xyz-vec3(-19.96,-8.,0.))*1000.;':'campPoint=transformed;')+
      '\n#include <project_vertex>');
    s.fragmentShader=`
      varying vec3 campPoint;
      vec3 bulb(vec3 n,vec3 g,vec3 rgb){
        vec3 d=g-campPoint;
        float q=max(.01,dot(d,d));
        return rgb*(.085+max(0.,dot(d,n)*inversesqrt(q)))/(.085+q);
      }
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 nw=inverseTransformDirection(normal,viewMatrix);
        vec3 amber=vec3(.96,.516,.216);
        vec3 blue=vec3(.35,.62,.81);
        vec3 flux=${lights.map((p,i)=>'bulb(nw,vec3('+p+'),'+['amber','amber*.67','blue*.65','amber*.73'][i]+')').join('+')};
        outgoingLight+=flux*diffuseColor.rgb;
        // Pitting in the paint and the warp of the canvas, fading
        // smoothly as the projected spacing falls below a pixel.
        float weave=sin(campPoint.y*803.)*sin((campPoint.x+campPoint.z)*731.);
        vec3 h=fract(campPoint*vec3(14.73,38.24,25.43));
        h+=dot(h,h.zxy+31.72);
        float fleck=fract((h.x+h.y)*h.z)-.5;
        outgoingLight*=1.+(.17*fleck+.085*weave)*(1.-smoothstep(.003,.014,length(fwidth(campPoint))));
        #include <opaque_fragment>
      `);
  };
  material.customProgramCacheKey=()=>moving?'alpha-crew':'alpha-baggage';
  return material;
}

// A single batch for the opaque gear and one for the lamps, meter
// faces and radio indicators. No textures, fonts or external assets.
export function equipment(parent,solid){
  const batch=()=>({p:[],c:[],f:[]});
  const gear=batch(),glow=batch(),contact=batch(),scratch=new T.Color(),q=new T.Quaternion();
  const corner=V(),axis=V(0,1,0);
  let target=gear;
  function luminous(fn){target=glow;fn();target=gear;}
  function paint(c,light=1){
    scratch.set(c).multiplyScalar(light);
    if(target===glow)scratch.multiplyScalar(2.9);
  }
  function vertex(x,y,z){
    const b=target;
    b.p.push(x,y+grade(x,z),z);
    b.c.push(scratch.r,scratch.g,scratch.b);
  }
  function span(a,b,n){
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      target.f.push(a+j,b+j,b+k,a+j,b+k,a+k);
    }
  }
  function caps(a,b,n){
    for(let i=1;i<n-1;i++)target.f.push(a,a+i,a+i+1,b,b+i+1,b+i);
  }
  // Square extrusions have clipped corners, rolled edges and a darker
  // contact seam on the underside. w,h,d are the outside dimensions.
  function box(c,x,y,z,w,h,d,r=.014,tilt=0){
    const a=target.p.length/3,u=w/2,v=d/2;
    const b=min(.48*u,.48*v,r),e=min(.53*b,.2*h);
    const points=[[u,v-b],[u-b,v],[-u+b,v],[-u,v-b],[-u,-v+b],[-u+b,-v],[u-b,-v],[u,-v+b]];
    for(let i=0;i<4;i++){
      paint(c,[.5,.85,1,1.17][i]);
      const f=[-h/2,-h/2+e,h/2-e,h/2][i],s=i===0||i===3?e:0;
      for(const [j,k] of points){
        const dx=j-s*Math.sign(j),dz=k-s*Math.sign(k);
        vertex(x+dx*cos(tilt)-f*sin(tilt),y+dx*sin(tilt)+f*cos(tilt),z+dz);
      }
      if(i)span(a+8*(i-1),a+8*i,8);
    }
    caps(a,a+24,8);
  }
  function tube(c,x,y,z,X,Y,Z,r,R=r,n=8){
    const a=target.p.length/3;
    q.setFromUnitVectors(axis,corner.set(X-x,Y-y,Z-z).normalize());
    for(let k=0;k<2;k++){
      paint(c,k?1.04:.84);
      for(let i=0;i<n;i++){
        const t=i*2*PI/n,w=k?R:r;
        const p=corner.set(w*cos(t),0,w*sin(t)).applyQuaternion(q);
        vertex(p.x+(k?X:x),p.y+(k?Y:y),p.z+(k?Z:z));
      }
    }
    span(a,a+n,n);caps(a,a+n,n);
  }
  function cable(c,r,...points){
    const path=new T.CatmullRomCurve3(points.map(v=>V(...v)));
    const buf=new T.TubeGeometry(path,points.length*3,r,6,false);
    const start=target.p.length/3;
    paint(c);
    for(let i=0;i<buf.attributes.position.count;i++){
      const v=corner.fromBufferAttribute(buf.attributes.position,i);
      vertex(v.x,v.y,v.z);
    }
    for(const i of buf.index.array)target.f.push(start+i);
    buf.dispose();
  }
  function shade(x,z,w,d,strength=.8){
    const a=contact.p.length/3;
    for(let i=0;i<4;i++){
      const u=i%2?1:-1,v=i<2?-1:1,X=x+u*w,Z=z+v*d;
      contact.p.push(X,.012+grade(X,Z),Z);
      contact.c.push(u,v,strength);
    }
    contact.f.push(a,a+2,a+1,a+1,a+2,a+3);
  }
  function can(c,x,y,z,r,h){
    solid(x,y+h*.5+.03,z,2*r+.02,h+.07,2*r+.02);
    tube(c,x,y,z,x,y+h,z,r,r,16);
    for(const H of [y,y+h-.017])tube(metal,x,H,z,x,H+.017,z,r+.004,r+.004,16);
    tube(steel,x,y+h,z,x,y+h+.038,z,.045,.029);
    tube(seal,x,y+h+.038,z,x,y+h+.059,z,.031);
  }
  function caseOf(x,y,z,w,h,d,c){
    const lid=y+h*.81;
    solid(x,y+h*.5,z,w+.08,h+.04,d+.086);
    box(c,x,y+h*.49,z,w,h*.98,d,.038);
    box(seal,x,lid,z,w+.008,.025,d+.009,.031);
    box(c,x,lid+.18*h*.5,z,w+.018,.16*h,d+.014,.036);
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        const X=x+s*(w*.5-.048),Z=z+k*(d*.5-.048);
        box(metal,X,y+.04,Z,.105,.084,.105);
        box(steel,X,y+h-.036,Z,.105,.069,.105);
        box(shell,x+s*w*.5,lid-.023,z+k*d*.27,.035,.102,.069);
        box(steel,x+s*(w*.5+.019),lid-.024,z+k*d*.27,.019,.071,.042);
      }
      box(shell,x,y+h*.48,z+s*d*.5,.234,.11,.025);
      tube(metal,x-.087,y+h*.5,z+s*(d*.5+.024),x+.087,y+h*.5,z+s*(d*.5+.024),.013);
      box(web,x+s*w*.285,y+h+.003,z,.045,.011,d);
      box(trim,x-w*.5-.005,y+h*.47,z+s*.061,.011,.078,.11);
    }
    for(let i=0;i<6;i++)box(i===3?tape:metal,x-w*.5-.013,y+h*.47,z-.094+.025*i,.009,.052,.013);
    // Narrow inventory plates and a painted Alpha on the carrying side.
    const Z=z-Math.sign(z)*(d*.5+.005),X=x-w*.291,H=y+h*.46;
    box(shell,X,H,Z,.136,.106,.013);
    const out=Z-.009*Math.sign(z);
    for(const k of [-1,1]){
      tube(wax,X+k*.029,H-.036,out,X,H+.037,out,.006);
      box(k===1?tape:brass,x+w*.283,H+.025*k,Z,.115,.017,.015);
    }
    tube(wax,X-.017,H-.011,out,X+.017,H-.011,out,.005);
    if(!y)shade(x,z,w*.92,d*.9);
  }
  function lamp(i,base=0){
    const [x,y,z]=lights[i];
    solid(x,(base+y+.21)*.5,z,.215,y+.22-base,.215);
    if(!base)solid(x,.23,z,.667,.47,.66);
    tube(metal,x,base,z,x,y-.09,z,.014);
    if(!base)for(let j=0;j<3;j++){
      const X=x+.35*cos(j*2*PI/3),Z=z+.35*sin(j*2*PI/3);
      tube(steel,X,.018,Z,x,.55,z,.013);
      box(seal,X,.018,Z,.085,.036,.05);
      shade(X,Z,.08,.055);
    }
    tube(shell,x,y-.127,z,x,y-.081,z,.045,.089,12);
    luminous(()=>tube(i===2?cool:warm,x,y-.085,z,x,y+.084,z,.066,.066,16));
    for(let j=0;j<5;j++){
      const X=x+.076*cos(j*2*PI/5),Z=z+.076*sin(j*2*PI/5);
      tube(shell,X,y-.085,Z,X,y+.09,Z,.003);
    }
    tube(shell,x,y+.082,z,x,y+.119,z,.10,.054,16);
    cable(steel,.004,[x,y+.105,z-.048],[x,y+.205,z-.033],[x,y+.205,z+.033],[x,y+.105,z+.048]);
    for(let j=0;j<3;j++)tube(j===1?orange:shell,x,base+.08+j*.045,z,x,base+.125+j*.045,z,.023);
  }
  function chair(x,z,back=true){
    shade(x,z,.46,.46,.63);
    solid(x,.227,z,.52,.465,.55);
    if(back)solid(x-.29,.672,z,.179,.515,.535);
    for(const side of [-1,1]){
      const Z=z+side*.23;
      for(const k of [-1,1]){
        const X=x+k*.207;
        tube(steel,X,.019,Z,x-k*.202,.441,Z,.012);
        box(seal,X,.024,Z,.086,.048,.058);
        shade(X,Z,.122,.075);
      }
      tube(brass,x,.234,Z,x,.234,Z+.024*side,.019);
      tube(metal,x-.235,.424,Z,x+.235,.424,Z,.016);
      if(back)tube(metal,x-.228,.425,Z,x-.356,.915,Z,.013);
    }
    box(moss,x,.419,z,.437,.029,.465);
    for(const k of [-1,1])box(web,x+k*.185,.436,z,.056,.012,.45);
    if(back)box(canvas,x-.31,.758,z,.034,.245,.48,.01,.255);
  }
  // Portable power supply. The flanking bars protect the stack,
  // pressure bottles and cable reel during transport down the slope.
  function dynamo(x,z){
    shade(x,z,.94,.65);
    solid(x,.377,z,1.255,.771,.79);
    box(seal,x,.102,z,1.16,.165,.658);
    box(ocean,x,.339,z,1.08,.405,.62,.055);
    box(shell,x,.574,z,1.098,.11,.637);
    for(const s of [-1,1]){
      const X=x+s*.55;
      for(const k of [-1,1]){
        const Z=z+k*.326;
        tube(metal,X,.024,Z,X,.732,Z,.026);
        tube(metal,x-.55,.732,Z,x+.55,.732,Z,.023);
        box(seal,X,.037,Z,.113,.071,.116);
        shade(X,Z,.126,.101);
      }
      tube(trim,X,.732,z-.326,X,.732,z+.326,.024);
      box(seal,x-.196,.338,z+s*.313,.52,.312,.034);
      for(let i=0;i<10;i++)box(metal,x-.413+i*.048,.338,z+s*.333,.015,.287,.035);
      box(metal,x+.251,.338,z+s*.318,.331,.303,.032);
      for(let i=0;i<3;i++){
        const X=x+.17+i*.076;
        tube(seal,X,.285,z+s*.327,X,.285,z+s*.37,.033);
        luminous(()=>tube(i?tape:signal,X,.421,z+s*.335,X,.421,z+s*.339,.011));
      }
      tube(shell,X,.339,z,X+.041*s,.339,z,.182,.182,16);
      tube(metal,X+.042*s,.339,z,X+.054*s,.339,z,.164,.164,16);
      tube(seal,X+.055*s,.339,z,X+.059*s,.339,z,.144,.144,16);
      for(let k=-3;k<=3;k++){
        const d=sqrt(.144**2-(k*.038)**2);
        tube(steel,X+s*.061,.339+.038*k,z-d,X+s*.061,.339+.038*k,z+d,.006);
      }
    }
    box(orange,x,.649,z,.74,.051,.39);
    for(let i=0;i<9;i++)box(web,x-.25+.062*i,.677,z,.022,.009,.237);
    cable(seal,.013,[x+.17,.285,z-.38],[x+.26,.055,z-.52],[x+.61,.018,z-.509],
      [x+.78,.018,z-.349],[x+.94,.018,z-.33],[x+1.42,.014,z+.086]);
  }
  // Curved runners and a strapped load, including the small brake
  // parachute in its orange deployment bag.
  function sled(x,z){
    shade(x,z,1.85,.69);
    solid(x-.052,.413,z,2.07,.831,.791);
    solid(x+1.18,.233,z,.48,.471,.78);
    for(const side of [-1,1]){
      const Z=z+.35*side;
      box(metal,x,.039,Z,2.07,.057,.063);
      cable(steel,.027,[x+1,.04,Z],[x+1.26,.089,Z],[x+1.38,.273,Z],[x+1.26,.421,Z],[x+.99,.282,Z]);
      for(let i=-1;i<=1;i++)tube(brass,x+i*.85,.062,Z,x+i*.85-.08,.254,Z,.025);
      box(shell,x,.255,Z,2.14,.099,.084);
      shade(x,Z,1.38,.09);
    }
    for(let j=-5;j<=5;j++)box(j%2?wood:canvas,x+.179*j,.243,z,.127,.041,.696);
    caseOf(x+.39,.29,z,.896,.41,.614,moss);
    box(orange,x-.55,.535,z,.825,.51,.67,.112);
    box(tape,x-.55,.75,z,.836,.079,.68,.03);
    for(const k of [-1,1]){
      const X=x-.55+k*.234;
      box(seal,X,.792,z,.042,.018,.522);
      for(const s of [-1,1]){
        box(web,X,.494,z+.339*s,.04,.386,.012);
        cable(web,.019,[X,.688,z+.333*s],[X,.775,z+.313*s],[X,.792,z+.252*s]);
        box(steel,X,.59,z+.341*s,.069,.055,.024);
      }
    }
    cable(trim,.014,[x+1,.279,z-.3],[x+1.27,.426,z-.087],[x+1.27,.426,z+.087],[x+1,.279,z+.3]);
  }
  // Quilt baffles narrow towards the foot, with the bag cinched
  // around a hood at the pillow. Raised hems break the silhouette.
  function bed(x,z,c){
    shade(x,z,1.89,.68);
    solid(x,.196,z,2.101,.414,.84);
    box(shell,x,.058,z,2.08,.113,.799,.049);
    box(canvas,x-.762,.165,z,.456,.126,.569,.078);
    for(let i=0;i<13;i++){
      const X=x-.547+i*.118,d=.715-.016*i+.032*cos(i*.61);
      const h=.221+.047*cos(i*.45)-.004*i;
      box(i===0?web:c,X,.10+h/2,z,.159,h,d,.064);
      for(const k of [-1,1])box(web,X,.146,z+k*(d/2),.127,.023,.022);
    }
    for(const k of [-1,1]){
      tube(c,x-.797,.176,z+k*.32,x-.438,.238,z+k*.324,.076,.104);
      tube(web,x-1,.075,z+.389*k,x+1,.075,z+.389*k,.019);
    }
    // Braid at the hood and a woven zipper tape with a metal pull.
    box(c,x-.926,.189,z,.162,.195,.72,.074);
    const knots=[];
    for(let i=0;i<13;i++){
      const d=.715-.016*i+.032*cos(i*.61);
      const h=.221+.047*cos(i*.45)-.004*i;
      knots.push([x-.547+i*.118,.101+h,z-Math.sign(z)*d*.328]);
    }
    cable(web,.008,...knots);
    cable(trim,.003,...knots.map(([a,b,c])=>[a,b+.008,c]));
    const [a,b,d]=knots[0];
    box(brass,a,b+.011,d,.062,.018,.027,.007);
    box(shell,a+.028,b+.02,d,.054,.005,.011);
    box(web,x+.652,.144,z,.125,.041,.571);
    tube(brass,x-.55,.18,z+.377,x-.49,.17,z+.377,.009);
  }
  function desk(x,z){
    shade(x,z,.78,1.32,.62);
    solid(x,.408,z,.703,.823,1.552);
    solid(x-.11,1,z,.771,.46,1.363);
    box(shell,x,.725,z,.67,.077,1.53);
    box(canvas,x,.771,z,.68,.034,1.53);
    for(const k of [-1,1]){
      const Z=z+k*.68;
      for(const s of [-1,1]){
        const X=x+s*.279;
        tube(metal,X,.027,Z,x-s*.251,.709,Z,.021);
        box(seal,X,.026,Z,.126,.052,.08);
        shade(X,Z,.15,.105);
      }
      tube(brass,x,.366,Z,x,.366,Z+.047*k,.035);
      tube(steel,x,.176,Z,x,.715,Z,.008);
    }
    const rx=x+.06;
    // Two trunnions let the operator angle the transceiver. Insulated
    // carry handles project beyond the panel so the dials cannot shear off.
    box(blue,rx,1.003,z,.38,.426,.827,.042);
    for(const k of [-1,1]){
      box(metal,rx,1.218,z+k*.315,.281,.009,.037);
      for(const s of [-1,1]){
        const X=rx+.119*s,Z=z+k*.315;
        tube(steel,X,1.221,Z,X,1.23,Z,.009);
      }
    }
    for(let i=0;i<11;i++)box(shell,rx,1.218,z+(i-5)*.034,.19,.005,.011,.002);
    box(trim,rx-.126,1.218,z-.052,.041,.006,.171);
    for(let i=0;i<7;i++)box(i===2?tape:metal,rx-.126,1.222,z-.105+.019*i,.03,.003,.006,.001);
    box(shell,rx-.192,1.003,z,.036,.397,.803);
    for(const k of [-1,1]){
      const Z=z+.39*k;
      cable(steel,.012,[rx-.19,.84,Z],[rx-.279,.875,Z],[rx-.279,1.127,Z],[rx-.19,1.171,Z]);
      for(let i=0;i<9;i++)box(seal,rx-.128+i*.032,1.014,z+.413*k,.014,.182,.011);
      box(metal,rx,.839,z+.431*k,.325,.056,.035);
    }
    const face=rx-.214;
    for(let j=0;j<3;j++){
      const Z=z-.238+j*.236;
      box(steel,face,1.111,Z,.015,.108,.202);
      box(seal,face-.009,1.111,Z,.01,.094,.191);
      luminous(()=>box(j===0?signal:warm,face-.015,1.109,Z,.006,.082,.177,.001));
      for(let i=0;i<=12;i++){
        const h=i%3?.017:.03;
        box(shell,face-.019,1.148-h/2,Z-.076+.0127*i,.003,h,.003,.0007);
      }
      tube(tape,face-.021,1.066,Z,face-.021,1.138,Z+.044*sin(2-j*.81),.002);
    }
    for(let j=0;j<7;j++){
      const Z=z-.307+j*.102;
      const r=j===3?.06:.031;
      tube(metal,face,.978,Z,face-.015,.978,Z,r+.013,r+.013,16);
      tube(seal,face-.015,.978,Z,face-.059,.978,Z,r,r,16);
      tube(bone,face-.061,.978,Z,face-.061,.978+cos(j)*r,Z+sin(j)*r,.003);
      tube(metal,face,.861,Z,face-.033,.861,Z,.013);
      luminous(()=>tube(j===1?tape:signal,face-.033,.861,Z,face-.039,.861,Z,.008));
    }
    // Recessed speaker, field pad, insulated mug and a hand transmitter.
    box(shell,x-.04,.914,z-.572,.313,.246,.175);
    box(metal,x-.04,.914,z-.669,.295,.226,.025);
    box(seal,x-.04,.937,z-.69,.267,.115,.022);
    luminous(()=>{
      for(let i=0;i<3;i++)for(let j=0;j<9;j++)
        box(j===8?orange:signal,x-.144+j*.026,.913+i*.027,z-.704,.019,.011,.008,.001);
    });
    for(let i=0;i<4;i++){
      const X=x-.162+i*.076;
      tube(seal,X,.852,z-.679,X,.852,z-.718,.021);
      tube(steel,X,.852,z-.709,X,.852,z-.723,.013);
    }
    box(wax,x-.194,.795,z+.51,.27,.011,.195);
    for(let i=0;i<7;i++)box(web,x-.255+.021*i,.802,z+.505,.003,.002,.089+.06*cos(i*1.1),.0004);
    tube(steel,x-.147,.799,z+.579,x-.268,.799,z+.581,.005);
    tube(steel,x+.096,.792,z+.596,x+.096,.91,z+.596,.058,.058,14);
    tube(web,x+.096,.91,z+.596,x+.096,.911,z+.596,.053,.053,14);
    cable(metal,.007,[x+.096,.894,z+.65],[x+.096,.882,z+.70],[x+.096,.835,z+.696],[x+.096,.83,z+.65]);
    tube(shell,x-.253,.793,z+.29,x-.253,.81,z+.29,.045);
    cable(metal,.009,[x-.253,.81,z+.29],[x-.298,.98,z+.29],[x-.4,1.041,z+.244],[x-.484,1.076,z+.212]);
    tube(seal,x-.5,1.083,z+.21,x-.458,1.07,z+.218,.023);
    cable(seal,.009,[x+.19,.921,z+.026],[x+.38,.848,z+.053],[x+.395,.27,z-.018],
      [x+.512,.041,z-.005],[x+.77,.016,z+.19],[x+.816,.015,z+.72],[x-.9,.016,z+1.21],[x-2,.024,z+.86]);
    chair(x-.976,z+.18,false);
  }

  function mast(x,z){
    const h=2.67;
    solid(x,.257,z,1.0,.523,1.08);
    solid(x,1.53,z,.244,2.424,.28);
    solid(x+.443,2.446,z,.438,.293,.399);
    solid(x,2.134,z-.559,.345,1.081,1.133);
    tube(metal,x,0,z,x,h,z,.026,.013);
    tube(metal,x,2.57,z,x,2.57,z-.152,.013);
    tube(brass,x,2.54,z-.152,x,2.60,z-.152,.021);
    for(const k of [-1,1])tube(steel,x,2.57,z,x+k*.106,2.57,z-.151,.005);
    for(const H of [.55,1.21,1.95,h-.1])tube(H===1.21?tape:shell,x,H,z,x,H+.078,z,.034);
    luminous(()=>tube(tape,x,h-.044,z,x,h+.011,z,.019));
    for(let i=0;i<3;i++){
      const X=x+.6*cos(i*PI*2/3),Z=z+.6*sin(i*PI*2/3);
      tube(steel,X,.04,Z,x,.81,z,.016);
      box(seal,X,.036,Z,.145,.072,.139);
      shade(X,Z,.145,.15);
    }
    shade(x,z,.82,.87,.35);
    // Rotating weather vane and three anemometer cups.
    tube(steel,x,2.31,z,x+.44,2.31,z,.01);
    tube(brass,x+.44,2.25,z,x+.44,2.53,z,.015);
  }

  const bone=0xf0e8d5;
  // No equipment projects into the one-metre half-width of the aisle.
  sled(-3.05,-3.38);
  bed(-2.78,-2.115,blue);bed(.037,-3.53,moss);
  chair(-1.19,-2.86);
  dynamo(-2.98,2.68);
  caseOf(-1.68,0,2.475,.867,.56,.862,moss);
  caseOf(-1.68,.56,2.475,.808,.396,.766,canvas);
  caseOf(-.677,0,3.12,.72,.399,.788,blue);
  for(let i=0;i<3;i++){
    const X=-.804+i*.267;
    can(i===0?tape:steel,X,0,2.61,.118,.517);
    shade(X,2.61,.2,.2);
  }
  desk(1.105,2.205);
  lamp(0); lamp(1,.788); lamp(2,.85); lamp(3);
  mast(4.48,-1.78);
  caseOf(1.12,0,-1.991,.932,.447,.826,blue);
  caseOf(1.07,.447,-1.962,.824,.342,.697,moss);
  caseOf(2.21,0,-2.13,.961,.461,.801,canvas);
  can(ocean,2.47,.46,-2.328,.123,.384);
  for(const i of [0,1]){
    bed(3.175,2.172+i*.994,i?ocean:canvas);
    caseOf(4.917,0,2.328+i*.975,.87,.436,.836,i?canvas:moss);
    can(i?tape:metal,1.6+i*.35,0,-3.108,.16,.717);
    shade(1.6+i*.35,-3.108,.292,.282);
  }
  caseOf(3.508,0,-3.528,1.10,.482,.764,moss);
  // Wiring from the radio to its storage cells, routed along the outer
  // edge behind the chairs. A coiled spare is strapped to the sled.
  cable(seal,.014,[-3.94,.16,2.21],[-4.08,.015,2.49],[-3.94,.013,2.946],[-3.531,.114,2.991]);
  cable(web,.009,[-1.18,.115,-2.188],[-1.086,.016,-2.44],[-1.61,.011,-2.79],[-1.76,.025,-3.1]);
  cable(seal,.011,[2.6,.183,-2.18],[3.132,.018,-2.327],[3.673,.025,-2.13],[4.36,.014,-2.073],[4.48,.336,-1.78]);
  for(let j=0;j<3;j++){
    const a=[];
    for(let i=0;i<13;i++){
      const t=i*PI/6;
      a.push([-2.662+.228*cos(t),.726+.019*j,-3.38+.208*sin(t)]);
    }
    cable(trim,.01,...a);
  }
  function batchMesh(data,name,material){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
    geo.setIndex(data.f);
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);
    mesh.name=name;parent.add(mesh);
  }
  batchMesh(gear,'Alpha · salvageable equipment',practical(new T.MeshStandardMaterial({
    vertexColors:true,roughness:.736,metalness:.16
  }),false));
  batchMesh(glow,'Alpha · watch lights',new T.MeshBasicMaterial({vertexColors:true}));
  batchMesh(contact,'Alpha · gear contacts',new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 footprint;
      void main(){
        footprint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 footprint;
      void main(){
        #include <logdepthbuf_fragment>
        float d=length(footprint.xy);
        gl_FragColor=vec4(.002,.004,.006,footprint.z*(1.-smoothstep(.12,.99,d)));
      }`
  }));
}

// One instanced quad per lantern, plus a contact disc under each
// explorer. The colour pass is depth-tested even at the distant wall.
function spill(group){
  const plane=new T.PlaneGeometry(1,1);
  const pools=new T.InstancedMesh(plane,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 radius;
      varying vec3 tint;
      void main(){
        tint=instanceColor;
        radius=uv*2.-1.;
        vec4 p=instanceMatrix*vec4(position,1.);
        p.y+=max(p.z*.01636,-p.z*.002045);
        gl_Position=projectionMatrix*modelViewMatrix*p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 radius;
      varying vec3 tint;
      void main(){
        #include <logdepthbuf_fragment>
        float q=dot(radius,radius);
        gl_FragColor=vec4(tint,.24*(exp(-q*5.)-exp(-5.))*step(q,1.));
      }`
  }),lights.length+2);
  const haloes=new T.InstancedMesh(plane,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 radius;
      varying vec3 tint;
      void main(){
        tint=instanceColor;
        radius=uv*2.-1.;
        vec4 p=modelViewMatrix*instanceMatrix[3];
        p.xyz+=vec3(position.xy,.086)*.001;
        gl_Position=projectionMatrix*p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 radius;
      varying vec3 tint;
      void main(){
        #include <logdepthbuf_fragment>
        float q=dot(radius,radius);
        gl_FragColor=vec4(tint,.23*exp(-q*9.)+.4*exp(-q*62.));
      }`
  }),lights.length);
  for(let i=0;i<lights.length;i++){
    const [x,y,z]=lights[i],c=new T.Color(i===2?cool:warm);
    c.multiplyScalar(i===1?.47:.95);
    pools.setMatrixAt(i,new T.Matrix4().makeRotationX(-PI/2).scale(V(6,4.4,1)).setPosition(x,.011,z));
    haloes.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y+grade(x,z),z));
    pools.setColorAt(i,c);haloes.setColorAt(i,c);
  }
  pools.name='Alpha · light pools';haloes.name='Alpha · diffusers';
  group.add(pools,haloes);
  // The two headlamps remain visible after the observers walk beyond
  // the warm pool of the fixed lights.
  pools.frustumCulled=false;
  const matrix=new T.Matrix4(),scale=V(5.1,1.91,1),c=new T.Color();
  return (index,frame,t)=>{
    const n=lights.length+index;
    const x=frame.position.x-2.31+.135*cos(7.24*t);
    const z=frame.position.z+.148*sin(3.62*t);
    matrix.makeRotationX(-PI/2).scale(scale).setPosition(x,.008,z);
    pools.setMatrixAt(n,matrix);
    pools.setColorAt(n,c.set(0xbeebff).multiplyScalar(.84*smooth(t,4.35,5.28)));
    pools.instanceMatrix.needsUpdate=true;
    pools.instanceColor.needsUpdate=true;
  };
}

// The striped sleeve hangs almost vertically until the wind lifts it.
// Place each successive hoop one fabric length along the curving tube.
function weather(group){
  const root=V(4.48,2.57,-1.93);
  root.y+=grade(root.x,root.z);
  const n=18,m=12;
  const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array((n+1)*m*3),3);
  const colors=[],faces=[];
  for(let i=0;i<=n;i++){
    for(let j=0;j<m;j++){
      const a=i*m+j,b=i*m+(j+1)%m;
      if(i)faces.push(a-m,b-m,a,b-m,b,a);
      new T.Color(i===0?metal:i===1?seal:i%8<4?0xf89b44:0xf3e5c2).toArray(colors,3*a);
    }
  }
  geo.setAttribute('position',positions);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);
  const sleeve=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.89,emissive:0x1d1007
  }));
  sleeve.name='Alpha · wind sleeve';
  sleeve.frustumCulled=false;
  const cups=new T.Group();
  cups.name='Alpha · wind meter';cups.position.set(4.92,2.466,-1.78);
  const arms=new T.InstancedMesh(new T.CylinderGeometry(.006,.006,.14,6).rotateZ(-PI/2).translate(.071,0,0),
    new T.MeshStandardMaterial({color:steel}),3);
  const meter=new T.InstancedMesh(new T.SphereGeometry(.048,10,6,0,PI).translate(.145,0,0),
    new T.MeshStandardMaterial({color:trim,side:T.DoubleSide}),3);
  for(let i=0;i<3;i++){
    const spin=new T.Matrix4().makeRotationY(i*PI*2/3);
    arms.setMatrixAt(i,spin);meter.setMatrixAt(i,spin);
  }
  cups.add(arms,meter);
  group.add(cups,sleeve);
  const axis=V(),dir=V(),lateral=V(),normal=V(),here=V(),pt=V();
  return p=>{
    const {time:t,wind:f}=p;
    axis.copy(root);
    for(let i=0;i<=n;i++){
      const u=i/n,phase=t*8.17-u*7.4;
      const sag=1.52*sqrt(f)+.11*f*sin(phase)-u*(1-f)*.14+.27*(1-u)**5*(1-f);
      dir.set(f*.158*sin(phase*.78),-cos(sag),-sin(sag)).normalize();
      if(i)axis.addScaledVector(dir,.047);
      lateral.set(1,0,0);
      normal.crossVectors(dir,lateral).normalize();
      lateral.crossVectors(normal,dir);
      const r=.11-u*.069;
      for(let j=0;j<m;j++){
        const theta=j*2*PI/m;
        here.copy(axis).addScaledVector(lateral,r*cos(theta)*(1+.088*f*sin(phase*2+j)));
        pt.copy(here).addScaledVector(normal,r*sin(theta)*(.64+.36*f-.15*cos(4*theta+phase)*f));
        positions.setXYZ(i*m+j,pt.x,pt.y,pt.z);
      }
    }
    positions.needsUpdate=true;
    geo.computeVertexNormals();
    // A clock-based integral keeps a rewind on exactly the same frame.
    const turn=(a,b,c,d)=>{
      const ramp=(x,y)=>{
        const u=smoothClamp((t-x)/(y-x));
        return (y-x)*u*u*u*(1-.5*u)+max(0,t-y);
      };
      return ramp(a,b)-ramp(c,d);
    };
    cups.rotation.y=-8*(.16*turn(10,14,17,20)+.21*turn(23,26,29,33)+.09*turn(35,37,38,39)+
      .94*turn(95,103,107,122)+.517*turn(107,122,160,166));
  };
}
const smoothClamp=x=>min(1,max(0,x));

function attendant(group,watch,light){
  const person=outfit(watch);
  const frame=new T.Group();
  const {mesh,trunk,head,limbs,joints}=person;
  mesh.material=practical(mesh.material,true);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.31,1.22).rotateX(-PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 ground;
      void main(){
        ground=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 ground;
      void main(){
        #include <logdepthbuf_fragment>
        gl_FragColor=vec4(.002,.003,.004,.84*(1.-smoothstep(.04,.92,length(ground))));
      }`
  }));
  frame.name=watch?'Alpha · communications watch':'Alpha · packing supplies';
  shadow.position.y=.018;
  frame.add(mesh,shadow);group.add(frame);
  function pose(p){
    const t=p.time,call=watch?101:98.5;
    const u=t-call,start=4.2;
    const stand=smooth(u,0,1.94),rest=1-stand;
    const lean=smooth(u,.22,1)*(1-smooth(u,1,2));
    const pivot=smooth(u,1.6,3.03),turn=smooth(u,3.13,4.56);
    const step=smooth(u,2.53,4.41);
    const gait=smooth(u,2.45,3.16);
    // Walk around the stool, turn into the aisle, leave ahead of Norton.
    const d=max(0,u-start),distance=1.45*(d<1?d*d*.5:d-.5);
    const x=(watch?.129:-.031)+(watch?.32:.16)*stand-distance;
    const z=lerp(watch?2.385:-1.923,(watch?1:-1)*(1.556-.107*smooth(u,4.38,4.95)),step);
    const angle=(watch?1:-1)*(pivot+turn)*PI*.5;
    frame.position.set(x,grade(x,z)+.009,z);
    frame.rotation.y=angle;
    light(watch?0:1,frame,u);
    const stride=distance+.997*step;
    animate(person,{time:t,gait,stride,pair:1},watch);
    const notice=smooth(t,38,39.18)*(1-smooth(t,93,99));
    head.rotation.z+=notice*.4-.15*lean;
    head.rotation.y-=notice*.39;
    if(rest>0){
      const phase=t*1.92+(watch?.63:.14);
      trunk.position.y-=(watch?.368:.327)*rest;
      trunk.rotation.z-=rest*((watch?.065:.18)+.017*sin(phase))+.321*lean;
      head.position.set(.049,.637,0).applyQuaternion(trunk.quaternion).add(trunk.position);
      head.rotation.y+=rest*(watch?-.18*cos(.57*t):.18*sin(.76*t));
      if(watch)head.rotation.y+=1.16*smooth(t,12,15)*(1-smooth(t,19.9,24));
      for(const {side:s,thigh,shin,boot,arm,forearm} of limbs){
        const x=watch?.326+.069*s:s<0?-.424:.395;
        const ankle=boot.position.clone().lerp(V(x,.108,s*.136),rest);
        boot.position.copy(ankle);
        const hip=V(-.002,-.002,s*.098).applyQuaternion(trunk.quaternion).add(trunk.position);
        bend(thigh,shin,hip,ankle,V(1,0,s*.19),.43,.437);
        const shoulder=V(.003,.454,s*.213).applyQuaternion(trunk.quaternion).add(trunk.position);
        const armEnd=forearm.position.clone().add(V(0,-.312,0).applyQuaternion(forearm.quaternion));
        const useRadio=watch&&s<0;
        const button=.028*sin(phase*.7)*(1-notice);
        armEnd.lerp(useRadio?V(.462,.965+button,-.097):watch?V(.515,.832+button,.165):V(.64,.876+button,s*.189),rest);
        bend(arm,forearm,shoulder,armEnd,V(-.3,-1,s*.36),.313,.305);
      }
      shadow.position.x=.24*rest;
      for(const joint of joints)joint.updateMatrixWorld();
    }else shadow.position.x=0;
  }
  // Defer the close-fitting actor bounds until the visitor actually
  // takes over. Both poses can be frozen while a leg or arm is extended.
  pose.bounds=matrix=>{
    const bounds=new T.Box3(),point=V(),size=V(),mid=V();
    const {position,skinIndex}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      const bone=joints[skinIndex.getX(i)];
      point.fromBufferAttribute(position,i).applyMatrix4(bone.matrixWorld)
        .applyQuaternion(frame.quaternion).add(frame.position);
      bounds.expandByPoint(point);
    }
    bounds.expandByScalar(.01).getSize(size);
    matrix.makeScale(size.x,size.y,size.z).setPosition(bounds.getCenter(mid));
  };
  return pose;
}

// Fixed proxies are transformed once by spatialIndex when a visitor
// takes over. The two dynamic boxes follow the last guided pose.
export function alphaCamp(scene,camera){
  const root=new T.Group(),solids=new T.Group(),boxes=[];
  root.name='Camp Alpha';
  root.position.set(-19.960,-8,0);
  root.scale.setScalar(.001);
  solids.position.copy(root.position);
  solids.scale.copy(root.scale);
  solids.visible=root.visible=false;
  scene.add(root);
  let watch,loader,meter,proxy,changed=false;
  function solid(x,y,z,w,h,d){
    boxes.push(new T.Matrix4().makeScale(w,h+.022,d).setPosition(x,y+grade(x,z),z));
  }
  function build(){
    equipment(root,solid);
    const lamps=spill(root);
    watch=attendant(root,true,lamps);
    loader=attendant(root,false,lamps);
    meter=weather(root);
    boxes.push(new T.Matrix4(),new T.Matrix4());
    proxy=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),boxes.length);
    proxy.name='Camp Alpha · barriers';
    boxes.forEach((matrix,i)=>proxy.setMatrixAt(i,matrix));
    solids.add(proxy);
  }
  function update(p){
    root.visible=!!p&&p.time<128;
    if(!root.visible)return;
    if(!proxy)build();
    meter(p);
    watch(p);loader(p);
    changed=true;
  }
  Object.defineProperty(update,'solids',{get(){
    if(changed){
      watch.bounds(boxes.at(-2));
      loader.bounds(boxes.at(-1));
      for(let i=boxes.length-2;i<boxes.length;i++)proxy.setMatrixAt(i,boxes[i]);
      changed=false;
    }
    return solids;
  }});
  return update;
}
