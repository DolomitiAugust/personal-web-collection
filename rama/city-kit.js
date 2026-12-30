// Ch. 23 · a search for a seam, then an empty hand. The plane of the
// masonry, not the viewing direction, defines the frame of the gesture.
import * as T from './vendor/three.module.min.js';
import {receiverArm} from './survey-kit.js?v=17';
import {voyageKit} from './voyage-kit.js?v=20';

const V=(...v)=>new T.Vector3(...v),Y=V(0,1,0);
const {sin,cos,PI,min,max,sqrt}=Math,{smoothstep:E,lerp}=T.MathUtils;
const hide=0x966b45,tan=0xc79a64,welt=0xe2bc83,leather=0x584333,
  gum=0x342e2b,brass=0xbb8648,steel=0xa19984;
const lengths=[184,197,183,161];

// Hand in millimetres, fingertips along X. The compressed face sits on
// Y=0. Sweep soft sections along each digit, including the inset gussets
// and reinforced pads. All five fingers share one animated mesh.
function glove(material){
  const pos=[],ink=[],indices=[],uv=[],loose=[],color=new T.Color();
  function strip(rows,round=.8,n=16,finger=-1){
    const first=pos.length/3;
    function vertex(x,y,z,c){
      pos.push(x*.001,y*.001,z*.001);
      uv.push((x+y*.35)*.006,(z-y*.57)*.006);
      color.set(c);ink.push(color.r,color.g,color.b);
      // Bend each finger about its own pair of knuckles as it leaves
      // the surface. Fold the little finger first and the index least.
      if(finger>=0){
        const a=.25+.073*finger;
        for(const [pivot,angle] of [[132-finger*3,a*1.41],[92,a]]){
          if(x<=pivot)continue;
          const u=x-pivot,v=y-14;
          x=pivot+u*cos(angle)+v*sin(angle);
          y=14+v*cos(angle)-u*sin(angle);
        }
        z*=1-.19*E(x,80,170);
      }
      loose.push(x*.001,y*.001,z*.001);
    }
    const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),round);
    for(let i=0;i<rows.length;i++){
      const [x,y,z,h,w,c]=rows[i],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
      const yaw=Math.atan2(b[2]-a[2],b[0]-a[0]);
      const base=first+n*i;
      for(let j=0;j<n;j++){
        const theta=2*PI*j/n,r=w*curve(sin(theta));
        vertex(x-sin(yaw)*r,y+h*curve(cos(theta)),z+cos(yaw)*r,c);
        if(i){
          const k=(j+1)%n;
          indices.push(base+j-n,base+k-n,base+j,base+j,base+k-n,base+k);
        }
      }
    }
    for(const i of [0,rows.length-1]){
      const k=pos.length/3,[x,y,z,,,c]=rows[i];
      vertex(x,y,z,c);
      for(let j=0;j<n;j++){
        const a=first+n*i+j,b=first+n*i+(j+1)%n;
        if(i)indices.push(k,a,b);else indices.push(k,b,a);
      }
    }
  }
  strip([[-28,55,0,31,31,leather],[-6,47,0,32,37,hide],[8,36,0,29,39,tan],
    [24,27,0,26,43,hide],[47,23,0,22,47,tan],[62,21,0,20,48,hide],
    [78,19,0,18,48,tan],[90,17,0,16,44,hide],[99,16,0,12,39,leather]],.76,28);
  // Under-thumb panel and the dipped leather cap on the thumb.
  strip([[4,33,-18,22,18,leather],[21,26,-30,24,23,hide],[39,21,-47,19,19,tan],
    [54,19,-61,17,16,hide],[58,18,-65,17,16,tan],[61,16,-68,14,15,leather],
    [65,16,-72,15,15,hide],[78,15,-82,14,14,tan],[86,14,-86,13,13,leather],
    [92,13,-88,11,11,gum],[96,13,-89,6,7,gum],[97,13,-89,3,4,gum]]);
  lengths.forEach((end,i)=>{
    const z=(i-1.5)*23,r=12.6-i*.59;
    const rows=[[55,27,z,r*.92,r*.95,hide],[72,26,z,r,r,tan],[86,20,z,r+1,r,hide],
      [94,17,z,r,r,tan]];
    for(const [u,h,c] of [[.15,1,tan],[.32,1,hide],[.34,.94,leather],[.37,1,hide],
      [.4,.9,leather],[.44,1,tan],[.59,.97,hide],[.63,.91,leather],[.68,.98,tan],
      [.76,.99,tan],[.8,.97,hide],[.84,.98,leather],[.91,.96,leather],[.96,.79,gum],
      [.99,.49,gum],[1,.22,gum]]){
      rows.push([lerp(94,end,u),r+1+3*(1-u),z*(1+u*.41),r*h,r*h,c]);
    }
    strip(rows,.84,16,i);
    const h=i===0||i===3?3:0;
    // Raised ribs on the back of the glove with a narrow welt.
    for(const [dy,w,c] of [[0,3.7,hide],[3,.82,welt]]){
      strip([[14,58+dy-h,z*.65,w,w,c],[26,51+dy-h,z*.74,w,w,c],[48,44+dy-h,z*.83,w,w,c],
        [75,39+dy-h,z,w,w,c],[91,32+dy-h,z,w*.7,w*.7,c]],1,8);
    }
  });
  // Buckled wrist strap, with a sewn hem either side of the keeper.
  strip([[-11,51,0,33,39,leather],[-9,50,0,34,40,tan],[-8,49,0,34,40,leather],
    [6,37,0,31,42,leather],[8,36,0,31,42,tan],[10,35,0,30,41,leather]],.73,20);
  strip([[-11,83,-8,2,10,steel],[-9,82,-8,2,10,steel],[-8,81,-8,2,9,hide],
    [4,71,-8,2,9,leather],[5,70,-8,2,10,brass],[7,69,-8,2,10,steel]],.35,12);
  const geo=new T.BufferGeometry(),attr=(values,n=3)=>new T.Float32BufferAttribute(values,n);
  geo.setIndex(indices);
  geo.setAttribute('color',attr(ink));geo.setAttribute('uv',attr(uv,2));
  geo.setAttribute('position',attr(loose));geo.computeVertexNormals();
  geo.morphAttributes.position=[geo.attributes.position];
  geo.morphAttributes.normal=[geo.attributes.normal.clone()];
  geo.setAttribute('position',attr(pos));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);
  mesh.name='Norton · open glove';
  return mesh;
}

// The main shadow map covers kilometres. A soft silhouette at the scale
// of the finger pads reveals when they actually meet the stone.
function contactShade(){
  const n=128,pixels=new Uint8Array(n*n*4);
  const pads=[[0,0,83,0,37],[24,-28,85,-88,15],
    ...lengths.map((len,i)=>[78,(i-1.5)*23,len-10,(i-1.5)*32,11])];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=76+320*((i+.5)/n-.5),z=320*(.5-(j+.5)/n)-20;
    let distance=10;
    for(const [a,b,c,d,r] of pads){
      const u=c-a,v=d-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);
      const dx=x-a-t*u,dz=z-b-t*v;
      distance=min(distance,sqrt(dx*dx+dz*dz)/r);
    }
    pixels[4*(i+j*n)+3]=Math.round(255*Math.exp(-.77*distance*distance));
  }
  const map=new T.DataTexture(pixels,n,n);
  map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const shade=new T.Mesh(new T.PlaneGeometry(.32,.32).rotateX(-PI/2).translate(.076,0,-.02),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,
      polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  shade.name='Norton · pad contact';
  return shade;
}

function segment(mesh,a,b){
  const d=b.clone().sub(a);
  mesh.position.copy(a);
  mesh.scale.y=d.length();mesh.quaternion.setFromUnitVectors(Y,d.normalize());
}

function rightArm(frame){
  // Keep the same stitched sleeves, but let the shoulder move down
  // as Norton lies on his side, or back when he leans into the wall.
  receiverArm(frame);
  const fist=frame.getObjectByName('Receiver grip');
  frame.remove(fist);
  fist.geometry.dispose();
  const upper=frame.getObjectByName('Norton · parka'),lower=frame.getObjectByName('Norton · cuff');
  // Oblique views resolve individual threads. Clamp the handful of
  // bright flecks that wrapped around in the 8-bit fabric tile.
  const weave=lower.material.map,data=weave.image.data;
  for(let i=0;i<data.length;i+=4)if(data[i]<40)data.fill(255,i,i+3);
  weave.anisotropy=4;
  const palm=glove(lower.material),shade=contactShade();
  frame.add(palm,shade);
  return (p,d,compact)=>{
    const floor=p.floor>0,brace=p.brace>0,release=p.release>0;
    // Transfer the weight onto the palm before the head settles.
    // Keep it planted through the first part of standing up again.
    const w=floor?E(p.floor,0,.88):brace?E(p.brace,0,.86):p.touch||p.release;
    const down=1-w;
    const slide=E(p.t,117.4,123.6);
    const breath=p.still?0:.003*sin(2.8*p.t);
    const reach=palm.position;
    let shoulder,pole,yaw,flex;
    if(floor){
      shoulder=V(-.164,max(.146,d-.204),.218);
      pole=V(-.12,.24,.81);
      // As the ear descends the hand stops moving at floor height.
      reach.set(.244-.297*down,max(0,d-.456)+down*.098,.151-.043*compact+.21*down);
      yaw=.237-.11*down;
      flex=.04+.67*down;
    }else if(brace){
      shoulder=V(-.251,max(.165,d-.061),.097);
      pole=V(-.62,.46,.21);
      reach.set(-.161-.466*down,max(0,d-.365)+down*.072,-.279-.045*compact+.22*down);
      yaw=.68-.56*down;
      flex=.035+.63*down;
    }else{
      shoulder=V(-.243,d+.078,.194);
      pole=V(-.7,.26,.71);
      // An oblique search across the blank facade. On the return
      // gesture the palm checks its motion well short of the vault.
      const along=release?.108-.034*compact:.012+slide*(.151-.064*compact);
      const low=release?-.198+breath:-.147-.064*slide;
      const gap=release?max(.22,d-.461)+breath:max(0,d-.538);
      reach.set(low-.46*down,lerp(gap,d-.155,down),along+down*.154);
      yaw=release?.26+.074*w:.36-.22*slide;
      flex=release?.37+.39*down:.04+.69*down;
    }
    // Resolve the wrist behind the knuckles, leaving room for the cuff
    // even when the forearm is almost parallel to the wall.
    const lift=E(reach.y,.018,.19);
    palm.rotation.set(.16*lift,yaw,-lift*(release?.34:.54),'YZX');
    palm.morphTargetInfluences[0]=flex*lift;
    const wrist=V(-.012,.067,0).applyQuaternion(palm.quaternion).add(reach);
    const direction=wrist.clone().sub(shoulder).normalize();
    pole.addScaledVector(direction,-pole.dot(direction)).normalize();
    const elbow=shoulder.clone().lerp(wrist,.5).addScaledVector(pole,
      sqrt(max(.001,.324**2-shoulder.distanceToSquared(wrist)/4)));
    elbow.y=max(elbow.y,.129);
    segment(upper,shoulder,elbow);segment(lower,elbow,wrist);
    shade.visible=reach.y<.104;
    if(shade.visible){
      shade.rotation.y=yaw;
      shade.position.set(reach.x,.001,reach.z);
      shade.material.opacity=.72*(1-E(reach.y,0,.104));
    }
  };
}

// At the ear-level stop the deck chord rises several millimetres above
// the nominal cylinder. Measure the actual facet once before settling.
function deckPlane(scene,p){
  const deck=scene.getObjectByName('new-york-paving');
  if(!deck)return null;
  deck.updateWorldMatrix(true,false);
  const ray=new T.Raycaster(p.eye,p.up.clone().negate(),0,.002);
  const hit=ray.intersectObject(deck,false)[0];
  if(!hit)return null;
  const normal=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(deck.matrixWorld));
  return new T.Plane().setFromNormalAndCoplanarPoint(normal,hit.point);
}

export function cityKit(scene,camera){
  let arm,photo,deck;
  const frame=new T.Group(),basis=new T.Matrix4();
  frame.name='New York · street level';
  frame.scale.setScalar(.001);frame.visible=false;scene.add(frame);
  return p=>{
    const shooting=p?.cameraLift>0;
    if(shooting)photo??=voyageKit(scene,camera);
    photo?.(shooting?p:null);
    frame.visible=!!(p?.contact&&!shooting&&(p.touch||p.floor||p.brace||p.release));
    if(!frame.visible)return;
    arm??=rightArm(frame);
    // The floor follows the scripted bearing. On the wall Z runs
    // along the street and X points straight up. Free look never
    // displaces the glove from the surface or rotates it with the eye.
    const floor=p.floor>0;
    if(p.floor>.5&&deck===undefined)deck=deckPlane(scene,p);
    const plane=floor&&p.floor>.5&&deck;
    const y=plane?plane.normal:floor?p.up:p.normal;
    const x=floor?V(1,0,0).applyAxisAngle(y,-p.bearing):p.up.clone();
    const z=V().crossVectors(x,y).normalize();
    x.crossVectors(y,z);
    if(plane)plane.projectPoint(p.contact,frame.position);
    else frame.position.copy(p.contact);
    frame.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
    const d=p.eye.clone().sub(frame.position).dot(y)*1000;
    const compact=1-E(camera.aspect,.49,1.27);
    arm(p,d,compact);
  };
}
