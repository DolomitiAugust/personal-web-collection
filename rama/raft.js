import * as T from './vendor/three.module.min.js';

// Resolution at the foot of the north stairs. The drums themselves are
// the seats (22-09, 22-22). Work in metres, with the bow pointing south
// and local +Z following the descent. Exact fittings and scale are inferred.
export function raft(parent,data,a,x,underway=false){
  const r=data.projection.referenceRadius+data.sea.northCliff;
  const frame=new T.Group();
  frame.name='Resolution';
  frame.rotation.x=a-Math.PI;
  frame.position.set(x,r*Math.cos(a),r*Math.sin(a));
  frame.scale.setScalar(.001);
  parent.add(frame);
  const milk=0xfff9e6,cream=0xe0dbcd,silver=0xb5b8b2,steel=0x6a7377;
  const orange=0xf6721c,bronze=0xc58848,rubber=0x1c2527,teal=0x206366;
  const wood=0xb06936,cord=0xffb734;
  const batches=new Map(),teeth=[];
  function part(type,colour,p,dims,rotation){
    if(!batches.has(type))batches.set(type,[]);
    const m=new T.Matrix4().compose(p,rotation,new T.Vector3(...dims));
    batches.get(type).push([m,new T.Color(colour)]);
  }
  function box(c,x,y,z,l,h,w,rx=0,ry=0,rz=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
    part(0,c,new T.Vector3(x,y,z),[l,h,w],q);
  }
  const vertical=new T.Vector3(0,1,0);
  function rod(c,start,end,r,n=8){
    const p=new T.Vector3(...start),v=new T.Vector3(...end).sub(p);
    const mid=p.addScaledVector(v,.5),len=v.length();
    part(n,c,mid,[r,len,r],new T.Quaternion().setFromUnitVectors(vertical,v.normalize()));
  }
  function tube(c,coords,r,n=6){
    for(let i=1;i<coords.length;i++)rod(c,coords[i-1],coords[i],r,n);
  }

  // Two groups of three horizontal flotation drums. Crimped ends,
  // running hoops, narrow orange bands and a screw bung on each end.
  for(const s of [-1,1])for(const j of [-1,0,1]){
    const x=j*.942,z=s*.561,y=.117;
    const drum=(colour,offset,len,radius)=>
      rod(colour,[x+offset-len/2,y,z],[x+offset+len/2,y,z],radius,24);
    drum(milk,0,.893,.305);
    for(const sign of [-1,1]){
      drum(orange,sign*.256,.035,.313);
      drum(steel,sign*.429,.023,.309);
      drum(cream,sign*.447,.017,.285);
      drum(milk,sign*.455,.007,.239);
      const plug=(c,t,l,r)=>rod(c,[x+sign*t,y+.147,z],[x+sign*(t+l),y+.147,z],r);
      plug(steel,.458,.008,.042);
      plug(bronze,.466,.004,.028);
    }
  }
  // The diamond mesh has real open cells rather than transparent cards.
  // Clip both diagonal wire families against the seams of the cradle.
  function mesh(span,at){
    for(const d of [-1,1])for(let i=-3;i<span/.133+1;i++){
      const shift=i*.133;
      const lo=Math.max(0,-shift),hi=Math.min(.387,span-shift);
      if(hi-lo<.001)continue;
      const point=t=>at((shift+t-span/2)*d,t-.064);
      rod(d>0?steel:silver,point(lo),point(hi),.0045,5);
    }
  }
  for(const s of [-1,1]){
    const side=(u,y)=>[u,y,s*.878],end=(u,y)=>[s*1.422,y,u];
    mesh(2.844,side);mesh(1.756,end);
    for(const y of [-.064,.323]){
      rod(silver,side(-1.422,y),side(1.422,y),.019);
      rod(silver,end(-.878,y),end(.878,y),.019);
    }
    for(const u of [-1.422,-.471,.471,1.422]){
      rod(steel,side(u,-.101),side(u,.326),.017);
      rod(steel,[u,-.093,0],[u,-.093,s*.88],.027);
      rod(rubber,side(u,.285),side(u,.332),.024);
    }
    rod(steel,[-1.422,.308,s*.240],[1.422,.308,s*.240],.021);

    // Stowed wooden paddles and their retaining clips (22-28).
    for(const j of [1,-1]){
      const h=.204+.066*j,z=s*.911;
      rod(wood,[-1.202*j,h,z],[1.092*j,h,z],.017);
      box(wood,1.01*j,h,z,.46,.110,.025);
      box(s>0?(j>0?teal:orange):(j>0?0x50768b:0x1f3652),1.15*j,h,z,.046,.11,.029);
      rod(wood,[-1.194*j,h-.048,z],[-1.194*j,h+.048,z],.021);
    }
    for(const u of [-.58,.58])box(rubber,u,.20,s*.913,.042,.206,.046);
  }

  // Two dark teal battery boxes lashed between the drums (22-29).
  box(steel,0,.053,0,2.82,.043,.508);
  for(const s of [-1,1]){
    const z=s*.108;
    box(teal,-.12,.195,z,.47,.239,.196);
    box(rubber,-.12,.32,z,.488,.027,.205);
    tube(steel,[[-.209,.33,z],[-.209,.385,z],[-.031,.385,z],[-.031,.33,z]],.009);
    for(const u of [-.302,.062]){
      box(bronze,u,.334,z,.037,.014,.208);
      box(bronze,u,.20,z+s*.103,.037,.257,.014);
    }
  }
  // Stern drive, chain and two unequal sprockets, copper tiller and wood
  // handgrip (22-23, 22-27, 22-58). The submerged shaft stops below water.
  box(steel,-1.451,.189,0,.132,.418,.402);
  box(teal,-1.637,.298,0,.291,.916,.214);
  box(rubber,-1.64,.555,0,.342,.084,.297);
  rod(teal,[-1.645,.704,-.153],[-1.645,.704,.153],.176,24);
  for(const s of [-1,1]){
    const gear=(y,z,r,c,thickness)=>
      rod(c,[-1.645,y,s*z],[-1.645,y,s*(z+thickness)],r,24);
    gear(.704,.152,.150,rubber,.012);
    gear(.704,.11,.180,steel,.019);
    for(const [y,radius] of [[.704,.101],[.37,.057]]){
      gear(y,.11,radius,steel,.07);
      gear(y,.18,radius*.72,rubber,.013);
      gear(y,.193,radius*.34,bronze,.016);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        if(underway)teeth.push([batches.get(0).length,y,radius,a,s]);
        box(bronze,-1.645+Math.sin(a)*radius,y+Math.cos(a)*radius,s*.174,
          .017,.016,.021,0,0,-a);
      }
    }
    for(const d of [-1,1])
      rod(rubber,[-1.645+.104*d,.704,s*.174],[-1.645+.06*d,.37,s*.174],.011);
  }
  // Conduit from the batteries and the vent slots on the cowling.
  tube(rubber,[[-.31,.264,-.091],[-.449,.233,-.103],[-.53,.096,-.135],
    [-.98,.098,-.089],[-1.22,.111,-.077],[-1.445,.36,-.104]],.015);
  for(let i=-2;i<=2;i++)box(rubber,-1.819,.703,.031*i,.018,.035,.016);
  rod(bronze,[-1.581,.677,0],[-1.182,.602,.24],.032);
  rod(wood,[-1.182,.602,.24],[-.92,.553,.396],.039);
  for(let i=0;i<6;i++)box(silver,-1.645,.213+i*.039,0,.318,.011,.245);

  // A low mooring loop links the stern corner to a coil on the lip of
  // the landing. Keep the middle of the step free for a standing visitor.
  if(!underway){
    rod(steel,[-2.525,.191,-.692],[-2.525,.236,-.692],.034);
    rod(steel,[-2.525,.233,-.692],[-2.525,.247,-.692],.051);
    const coil=[];
    for(let i=0;i<=60;i++){
      const t=i*Math.PI/8,r=.053+.00155*i;
      coil.push([-2.525+r*Math.cos(t),.215+.005*i/60,-.692+r*Math.sin(t)]);
    }
    tube(cord,coil,.012);
    tube(cord,[coil.at(-1),[-2.31,.218,-.822],[-2.08,.147,-.835],
      [-1.855,.152,-.84],[-1.64,.219,-.862],[-1.424,.319,-.871]],.013);
  }

  // Shared indexed primitives keep the collision mesh and the visible
  // assembly in the same frame, including the fine wire net.
  const material=new T.MeshStandardMaterial({metalness:.28,roughness:.49});
  for(const [type,rows] of batches){
    const geometry=type?new T.CylinderGeometry(1,1,1,type):new T.BoxGeometry();
    const mesh=new T.InstancedMesh(geometry,material,rows.length);
    rows.forEach(([matrix,colour],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colour);
    });
    mesh.name='Resolution '+(type?'tube '+type:'gear');
    mesh.castShadow=mesh.receiveShadow=true;
    frame.add(mesh);
    // Change only the sprocket teeth in the existing draw. Both driven
    // wheels have the same chain speed. The apparent speed is reduced
    // to keep the small teeth readable during accelerated travel.
    if(!type&&underway){
      const pose=new T.Object3D();
      pose.scale.set(.017,.016,.021);
      frame.userData.chain=travel=>{
        for(const [id,y,r,a,side] of teeth){
          const angle=a+travel/r;
          pose.position.set(-1.645+r*Math.sin(angle),y+r*Math.cos(angle),side*.174);
          pose.rotation.z=-angle;
          pose.updateMatrix();mesh.setMatrixAt(id,pose.matrix);
        }
        mesh.instanceMatrix.needsUpdate=true;
      };
    }
  }
  return frame;
}
