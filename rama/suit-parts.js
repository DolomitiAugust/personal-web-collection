import * as T from './vendor/three.module.min.js';

// Cut the suit in millimetres. Each bone is one draw in metres with its
// joint at the origin. X points forward, Y up and Z to the wearer's right.
const chalk=0xf0ecdc,linen=0xddd9ca,putty=0xbfbcae,shade=0x928f84,
  web=0x525952,bellows=0x333936,seal=0x1f2525,nickel=0x959f9b,
  edge=0xc1c7bd,oxide=0xdb6025;
const {cos,sin,PI,abs}=Math;

// A small mipmapped twill. Avoid fine repeating geometry on moving cloth.
function fabric(){
  const n=128,data=new Uint8Array(n*n*4);
  let seed=29;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    seed=Math.imul(seed,1664525)+1013904223;
    const v=210+(seed>>>27)+(((i+j*2)&7)<4?12:-12);
    data.set([v,v,v,255],4*(j*n+i));
  }
  const map=new T.DataTexture(data,n,n);
  map.generateMipmaps=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:8e-8,
    roughness:.73,metalness:.07,vertexColors:true});
}

function piece(root,material,name,side,build){
  const pos=[],rgb=[],uv=[],index=[],cache=new Map();
  function vertex(x,y,z,c,shading=1){
    // With the face shield over the breastplate, the upper harness
    // slopes back from the abdomen to clear the downward sightline.
    if(!side){
      x-=Math.max(0,Math.min(58,(y+65)*.16))*T.MathUtils.clamp((x+154)/177,0,1);
      if(x<0)x*=.88;
    }
    if(!cache.has(c))cache.set(c,new T.Color(c));
    const tint=cache.get(c);
    rgb.push(tint.r*shading,tint.g*shading,tint.b*shading);
    pos.push(x*.001,y*.001,z*.001);
    uv.push((x+.73*z)/118,(y+.56*z-.47*x)/118);
    return pos.length/3-1;
  }
  // A run of superellipses. Each row specifies height, radii, dye and
  // section centre. Bend the rows at the knuckles to keep the pads round.
  function loft(rows,power=1,n=16,folds=0,bend=false){
    const f=t=>Math.sign(t)*abs(t)**power;
    const down=rows[0][0]>rows.at(-1)[0];
    for(let i=0;i<rows.length;i++){
      const [y,d,w,c,x=0,z=0]=rows[i];
      const anchor=i===0||i===rows.length-1?vertex(x,y,z,c):-1,first=pos.length/3;
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
      const pitch=bend?Math.atan2((b[5]-a[5])*side,a[0]-b[0]):0;
      const ripple=folds*sin(PI*i/(rows.length-1));
      for(let j=0;j<n;j++){
        const t=2*PI*j/n*(down?-1:1);
        const crimp=sin(3*t+.019*y)+.64*sin(5*t+.15*x+side);
        const width=f(sin(t))*w+ripple*.13*sin(3*t)*crimp;
        const depth=f(cos(t))*d+ripple*.11*cos(2*t)*crimp;
        vertex(x+depth,y+side*width*sin(pitch)+ripple*crimp,z+width*cos(pitch),
          c,1+ripple*.013*crimp);
      }
      for(let j=0;j<n;j++){
        const u=first+j,v=first+(j+1)%n;
        if(!i)index.push(anchor,u,v);
        else {
          const offset=anchor<0?n:n+1;
          index.push(u-offset,u,v,u-offset,v,v-offset);
        }
        if(i===rows.length-1)index.push(anchor,v,u);
      }
    }
  }
  // Reinforced patches have a rolled rather than perfectly sharp edge.
  function block(c,x,y,z,d,h,w,r=2){
    const a=d/2,b=w/2,l=y-h/2,m=y+h/2;
    r=Math.min(r,a*.48,b*.48,h*.38);
    loft([[l,a-r,b-r,c,x,z],[l+r,a,b,c,x,z],
      [m-r,a,b,c,x,z],[m,a-r,b-r,c,x,z]],.29,12);
  }
  function stud(x,y,z,r=4){
    loft([[y-2,r,r,seal,x,z],[y,r,r,nickel,x,z],
      [y+1,r*.81,r*.81,edge,x,z],[y+1,r*.46,r*.46,web,x,z]],1,8);
  }
  // Tension folds between rigid suit closures, modulated independently
  // around each arm and leg so the seams do not line up on both sides.
  function sleeve(top,end,a,b){
    const rows=[[0,.9,shade],[.06,1,linen],[.13,1.02,chalk],[.2,.96,putty],
      [.23,.935,shade],[.28,1.01,linen],[.39,1,linen],[.47,.965,putty],
      [.51,1.02,chalk],[.56,.98,linen],[.67,.94,putty],[.7,.972,linen],
      [.78,1,linen],[.83,.924,shade],[.87,.98,linen],[.935,1,linen],[1,.9,putty]];
    loft(rows.map(([t,k,c])=>{
      const r=k*(a+(b-a)*t);
      return [top+(end-top)*t,r,.939*r,c];
    }),.91,18,Math.min(7,(top-end)/32));
  }
  function joint(y,r,gap){
    const rows=[];
    for(let i=-2;i<=2;i++){
      const h=y+i*gap;
      rows.push([h-.45*gap,.925*r,.89*r,seal],[h-.18*gap,r,.96*r,web],
        [h+.22*gap,r,.96*r,bellows]);
    }
    loft(rows,.92);
  }
  build({loft,block,stud,sleeve,joint},side);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name=name;root.add(mesh);
  return mesh;
}

function torso({loft,block,stud}){
  loft([[-65,78,148,web,-21],[-15,103,169,bellows,-20],[33,115,177,shade,-18],
    [80,119,169,putty,-14],[117,121,165,linen,-13],[185,132,157,putty,-11],
    [218,137,171,linen,-14],[238,131,173,shade,-15],[260,135,176,linen,-15],
    [328,137,184,chalk,-20],[406,136,192,linen,-28],[454,125,187,putty,-30],
    [487,114,167,linen,-32],[523,100,125,putty,-39]],.7,24,6);
  // Waist restraint and central over-centre catch.
  loft([[90,126,174,bellows,-12],[103,131,177,web,-12],
    [149,131,177,web,-12],[154,129,176,seal,-12]],.73,22);
  block(seal,121,124,0,19,72,104,5);
  block(nickel,131,127,0,13,66,96,4);
  block(web,139,125,0,7,52,68);
  block(oxide,144,133,0,7,18,58);
  for(const z of [-37,37])stud(129,160,z,5);
  // Chest bib, bevelled top shelf, and recessed harness latches.
  block(web,92,363,0,58,190,224,13);
  block(putty,102,369,0,49,169,211,11);
  block(linen,108,369,0,42,151,197,10);
  for(const s of [-1,1]){
    block(bellows,88,405,s*131,35,148,39,5);
    block(nickel,96,432,s*131,28,50,48,4);
    block(seal,99,433,s*131,28,29,40);
    block(oxide,103,440,s*131,28,6,32);
    block(web,87,478,s*131,29,9,25);
    block(nickel,87,482,s*131,17,5,18);
    stud(107,457,s*131,5);
    block(seal,109,451,s*76,31,10,32);
    stud(109,457,s*76,8);
  }
  block(bellows,107,454,0,34,11,102);
  block(nickel,107,460,0,24,7,86);
  for(let i=-3;i<=3;i++)block(web,107,464,i*10,16,2,4);
  loft([[483,113,139,putty,-28],[492,121,144,bellows,-28],
    [507,121,144,web,-28],[511,124,145,nickel,-28],
    [521,124,145,edge,-28],[529,115,135,web,-28]],.83,24);
}

function thigh({loft,block,stud,sleeve,joint},s){
  sleeve(12,-344,105,94);
  // Strap, piping and the folded flap of the outer pocket.
  loft([[-184,101,95,shade],[-181,105,100,web],[-148,105,100,web],
    [-144,102,97,putty]],.91);
  block(putty,9,-189,s*93,134,158,44,8);
  block(linen,9,-156,s*107,137,71,29,7);
  block(web,18,-134,s*116,36,29,15);
  block(nickel,18,-129,s*120,30,14,13);
  stud(19,-121,s*119);
  joint(-391,95,22);
  loft([[-327,92,87,putty],[-336,97,90,web],[-347,97,90,web],
    [-353,95,89,seal]],.9);
  // Floating shield over the accordion joint.
  loft([[-477,10,43,web,77],[-462,27,65,putty,80],[-440,29,72,linen,89],
    [-387,33,73,chalk,91],[-363,32,66,linen,86],[-349,25,51,putty,83]],.63);
  block(web,120,-374,0,14,13,84);
  block(nickel,126,-374,0,6,7,69);
}

function shin({loft,block,sleeve},s){
  sleeve(0,-346,88,74);
  loft([[-91,88,84,linen],[-95,92,87,putty],[-110,92,87,shade],
    [-114,88,84,putty]],.89);
  block(putty,80,-181,0,29,169,103,11);
  block(linen,85,-178,s*3,26,158,87,8);
  loft([[-286,76,72,web],[-292,81,77,bellows],[-301,81,77,web],
    [-307,79,76,oxide],[-327,79,76,oxide],[-330,80,77,nickel],
    [-347,80,77,bellows],[-393,71,68,seal]]);
}

function boot({loft,block,stud}){
  loft([[-135,145,76,seal,50],[-128,151,81,seal,51],
    [-110,151,81,bellows,51],[-104,151,81,shade,51],
    [-99,150,80,web,51],[-89,149,80,bellows,51],
    [-74,146,78,putty,50],[-51,144,78,linen,50],
    [-39,136,78,chalk,43],[-28,105,76,shade,17],
    [-4,93,73,putty,7],[18,85,71,linen],[33,80,69,bellows],
    [48,82,72,nickel],[56,80,71,web],[67,76,69,seal]],.51,24);
  // Scuff guard, cut-back toe and two over-foot buckles.
  loft([[-107,38,69,web,164],[-90,38,72,web,164],
    [-59,35,69,putty,163],[-43,34,62,linen,151],
    [-36,22,57,chalk,153]],.52);
  for(const [x,y] of [[117,-22],[85,6]]){
    block(bellows,x,y-16,0,19,39,145,4);
    block(web,x,y,0,19,12,106,3);
    for(const s of [-1,1]){
      block(nickel,x,y,s*57,26,16,21,3);
      stud(x,y+8,s*57);
    }
  }
  for(const s of [-1,1]){
    block(oxide,151,-34,s*44,24,7,9);
    block(web,150,-32,s*54,25,6,4);
  }
}

function upper({loft,sleeve,joint}){
  sleeve(-35,-268,81,70);
  loft([[54,46,46,shade],[39,70,68,putty],[17,81,79,linen],
    [-29,84,82,chalk],[-46,84,81,putty],[-49,84,81,bellows],
    [-61,84,81,web],[-67,82,78,oxide],[-82,82,78,oxide],[-86,80,76,shade]]);
  joint(-295,73,17);
}

function forearm({loft,sleeve,block,stud},s){
  sleeve(0,-218,69,61);
  // Wrist lock, a narrow launch stripe and opposing catches.
  loft([[-177,61,59,shade],[-182,67,64,putty],[-188,68,65,web],
    [-194,68,65,nickel],[-200,66,64,bellows],[-205,66,64,seal],
    [-208,69,65,oxide],[-226,69,65,oxide],[-229,70,66,web],
    [-242,70,66,bellows],[-246,68,64,edge],[-253,68,64,nickel],
    [-257,63,60,seal],[-274,53,48,bellows]],1,22);
  for(const k of [-1,1]){
    block(seal,k*64,-216,0,12,48,41);
    block(nickel,k*69,-213,0,10,41,32);
    block(web,k*74,-212,0,5,31,22);
    stud(k*68,-192,0);
  }
  block(putty,10,-117,-s*56,72,109,21,6);
  block(seal,10,-117,-s*65,58,89,12,4);
  block(nickel,10,-117,-s*70,50,74,8,3);
  for(let j=0;j<3;j++)block(web,9,-132+j*13,-s*74,34,6,3);
}

function glove({loft,block},s){
  loft([[15,40,32,seal],[6,48,36,bellows],[-7,49,36,web],
    [-16,45,31,shade],[-37,52,30,putty],[-63,55,28,linen],
    [-86,53,23,putty],[-97,44,18,bellows]],.73);
  // Finger stations curl towards the palm. Progressively shorter
  // outside digits, independent cap pads and a separate opposed thumb.
  for(let i=0;i<4;i++){
    const x=38-i*25,r=13-i*.56,k=[.94,1,.96,.78][i];
    const digit=[[0,0,.94,web],[12,2,1.05,putty],[22,3,1,linen],
      [33,2,.89,shade],[36,1,.98,web],[42,-1,1,putty],[54,-5,.94,linen],
      [61,-10,.87,bellows],[70,-19,.95,web],[77,-31,.93,bellows],
      [80,-44,.76,seal],[81,-49,.47,seal]];
    loft(digit.map(([t,z,a,c])=>[-77-t*k*1.21,r*a,r*a*1.2,c,x-t*.04,s*z]),.8,10,0,true);
    block(putty,x-1,-71,s*23,r*1.65,52,15,4);
    block(linen,x-1,-72,s*29,r*1.29,42,8);
  }
  loft([[-21,19,17,shade,26,-s*8],[-41,20,19,putty,40,-s*15],
    [-62,19,18,linen,51,-s*31],[-77,17,17,putty,54,-s*45],
    [-84,15,16,web,52,-s*52],[-93,16,16,putty,48,-s*58],
    [-108,16,15,bellows,41,-s*65],[-114,13,13,seal,39,-s*67],
    [-119,7,9,seal,39,-s*68]],.89,12,0,true);
}

export function suitParts(){
  const root=new T.Group(),cloth=fabric();
  root.name='Pressure suit';
  const limbs=[-1,1].map(s=>{
    const part=(name,make)=>piece(root,cloth,(s<0?'Left ':'Right ')+name,s,make);
    return {thigh:part('thigh',thigh),shin:part('shin',shin),boot:part('boot',boot),
      upper:part('upper arm',upper),forearm:part('forearm',forearm),glove:part('glove',glove)};
  });
  return {root,torso:piece(root,cloth,'Harness',0,torso),limbs};
}
