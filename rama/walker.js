import * as T from './vendor/three.module.min.js';
import {eye,radius} from './collision.js?v=27';
import {suitParts} from './suit-parts.js?v=33';
import {suitShadow} from './suit-shadow.js?v=33';

const {sin,cos,hypot,min,max,sqrt,PI}=Math;
const {clamp,smoothstep}=T.MathUtils;
const V=()=>new T.Vector3(),down=new T.Vector3(0,-1,0);
const axis=V(),bend=V(),basis=new T.Matrix4();
const footprint=radius*1000-.006;
function bone(mesh,a,b,length){
  axis.subVectors(b,a);
  const h=axis.length();
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(down,axis.multiplyScalar(1/h));
  mesh.scale.y=h/length;
}
// Two-link solution. Knees bend forward, elbows behind the wrist.
// Keep the joint slightly flexed at full extension.
function joint(out,a,b,first,second,pole,side){
  axis.subVectors(b,a);
  const d=axis.length();
  axis.multiplyScalar(1/d);
  const h=.5*(d+(first*first-second*second)/d);
  bend.set(pole,0,side);
  bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  out.copy(a).addScaledVector(axis,h).addScaledVector(bend,sqrt(max(.0002,first*first-h*h)));
}
function limb(){
  return {hip:V(),knee:V(),ankle:V(),shoulder:V(),elbow:V(),wrist:V(),tip:V()};
}

// The sweep rides the highest tread under the whole body. Clip the nearby
// faces against each sole so the rear heel can stay on the lower step.
function tread(each){
  const centre=V(),toe=V(),cross=V(),local=V(),up=V();
  let src=Array.from({length:8},V),dst=Array.from({length:8},V),height;
  function clip(n,key,sign,extent){
    if(!n)return 0;
    let count=0,p=src[n-1],d=extent-sign*p[key];
    for(let i=0;i<n;i++){
      const q=src[i],e=extent-sign*q[key];
      if((d<0)!==(e<0))dst[count++].lerpVectors(p,q,d/(d-e));
      if(e>=0)dst[count++].copy(q);
      p=q;d=e;
    }
    const tmp=src;src=dst;dst=tmp;
    return count;
  }
  function face(p,a,b,c){
    if(height>-.0003)return;
    for(let i=0;i<3;i++){
      local.fromArray(p,i===0?a:i===1?b:c).sub(centre).multiplyScalar(1000);
      src[i].set(local.dot(toe),local.dot(up),local.dot(cross));
    }
    let n=clip(3,'x',1,.204);
    n=clip(n,'x',-1,.103);
    n=clip(n,'z',1,.084);
    n=clip(n,'z',-1,.084);
    for(let i=0;i<n;i++)if(src[i].y<=.002)height=max(height,src[i].y);
  }
  return (frame,ankle,angle)=>{
    up.set(0,1,0).applyQuaternion(frame.quaternion);
    toe.set(cos(angle),0,-sin(angle)).applyQuaternion(frame.quaternion);
    cross.crossVectors(toe,up);
    centre.set(ankle.x,0,ankle.z).applyQuaternion(frame.quaternion)
      .multiplyScalar(.001).add(frame.position);
    const {x,y,z}=centre,d=.00034;
    height=-Infinity;
    each(x-d,y-d,z-d,x+d,y+d,z+d,face);
    return height<-.232?0:min(0,height);
  };
}

// Feet and hands may leave the traveller's conservative 64 cm footprint.
// Extend that same swept box in the direction of the gesture first.
// The extra room belongs only to the pose, never to the camera.
export function walker(scene,clearance){
  const {root,torso,limbs}=suitParts(),shadow=suitShadow(scene,clearance);
  const pose={limbs:[limb(),limb()],waist:V(),chest:V(),head:V()};
  const up=V(),forward=V(),right=V();
  const supportAt=tread(clearance.each),last=V();
  let x,a,r,c,s,resting=false,direction;
  root.scale.setScalar(.001);
  root.visible=false;
  scene.add(root);
  function hide(){resting=root.visible=false;shadow.hide();}
  function free(dx,dz,slack){
    const d=hypot(dx,dz);
    if(d<=slack)return 1;
    const k=.001*(1-slack/d);
    const hit=clearance.cast(x,a,r,(dx*c-dz*s)*k,(-dx*s-dz*c)*k,0);
    return hit.time===1?1:(slack+(d-slack)*max(0,hit.time-.015))/d;
  }
  function limit(p,margin){
    const k=free(p.x,p.z,footprint-margin);
    p.x*=k;p.z*=k;
  }
  function update(m,state,sun){
    const {anchor,heading,weight,foot,step,along,across,grounded,offset,dip}=m;
    const still=grounded&&!weight&&!offset&&!dip;
    if(still&&resting&&heading===direction&&last.equals(anchor)){
      shadow.update(root,pose,state,sun);
      return pose;
    }
    resting=still;direction=heading;last.copy(anchor);
    x=anchor.x;a=Math.atan2(anchor.z,anchor.y);r=hypot(anchor.y,anchor.z);
    c=cos(heading);s=sin(heading);
    const ca=anchor.y/r,sa=anchor.z/r;
    up.set(0,-ca,-sa);
    forward.set(c,s*sa,-s*ca);
    right.crossVectors(forward,up);
    root.visible=true;
    root.position.copy(anchor).addScaledVector(up,-eye);
    root.quaternion.setFromRotationMatrix(basis.makeBasis(forward,up,right));

    pose.grounded=grounded;
    pose.air=grounded?0:3*clearance.cast(x,a,r,0,0,-.003).time;
    const tuck=m.still?0:smoothstep(pose.air,0,.24)*(m.ballistic?1:.5);
    const phase=step*PI,wave=sin(phase),support=foot*wave*weight;
    const lift=clamp(offset,-.12,.05);
    let hipHeight=.944+lift-.025*weight-.044*weight*(1-wave*wave)-.018*dip;
    const sway=.021*support;
    let drop=0;
    for(let i=0;i<2;i++){
      const k=pose.limbs[i],parts=limbs[i],side=i?1:-1;
      const planted=side===foot;
      // Hold the supporting sole in the world as the hips move past.
      // The other foot clears the ground and eases into the next contact.
      const stride=min(.77,m.stride)*weight;
      const reach=stride*(planted?.5-step:step-.5-.22*sin(2*phase));
      const swing=planted?0:weight*wave*wave;
      const f=reach*along+.084*tuck*side+(.05+side*.017)*(1-weight);
      const z=side*max(-.035,reach*across*side*.76)+side*.015*swing;
      const extent=free(f,z,.03);
      const roll=-.19*sin(2*phase)*swing-.21*tuck;
      const heel=.135*cos(roll)+max(.104*sin(roll),-.203*sin(roll));
      k.ankle.set(-.056+extent*f,
        heel+.097*swing+.079*tuck,side*.135+extent*z);
      const turn=-side*.067;
      if(grounded){
        const level=supportAt(root,k.ankle,turn)*(1-swing);
        k.ankle.y+=level;drop=min(drop,level);
      }
      parts.boot.position.copy(k.ankle);
      parts.boot.rotation.set(0,turn,roll);
    }
    hipHeight+=min(0,drop*.58-min(0,lift));
    pose.waist.set(-.125,hipHeight,sway);
    pose.chest.set(-.13,hipHeight+.352,sway*.75);
    pose.head.set(-.046,1.68+offset,.011*support);
    torso.position.copy(pose.waist);
    torso.rotation.set(-.018*support,-.058*foot*cos(phase)*weight*along,-.035+.07*dip);
    for(let i=0;i<2;i++){
      const k=pose.limbs[i],parts=limbs[i],side=i?1:-1;
      k.hip.set(-.116,hipHeight,sway+side*.104);
      joint(k.knee,k.hip,k.ankle,.41,.4,1,side*.095);
      limit(k.knee,.133);
      bone(parts.thigh,k.hip,k.knee,.41);
      bone(parts.shin,k.knee,k.ankle,.4);

      // Opposite arm leads. Bend the elbow, raise the hands for balance
      // in a jump and absorb the impact with the shoulders on landing.
      const drive=-side*foot*weight*cos(phase)*along;
      k.shoulder.set(-.119+.015*drive,hipHeight+.443-.023*dip,side*.202+sway*.65);
      limit(k.shoulder,.093);
      k.wrist.set(.061-.021*side*(1-weight)+.185*drive+.14*tuck+.05*dip,
        hipHeight-.024+.069*drive+.058*drive*drive+.145*tuck,
        side*(.259+.029*weight+.087*tuck)-.03*across*support);
      limit(k.wrist,.079);
      joint(k.elbow,k.shoulder,k.wrist,.305,.275,-1,side*.17);
      limit(k.elbow,.086);
      k.tip.set(k.wrist.x+.037+.036*drive+.063*tuck,
        k.wrist.y-.178+.03*tuck,k.wrist.z+side*.006);
      limit(k.tip,.077);
      bone(parts.upper,k.shoulder,k.elbow,.305);
      bone(parts.forearm,k.elbow,k.wrist,.275);
      bone(parts.glove,k.wrist,k.tip,.185);
    }
    shadow.update(root,pose,state,sun);
    return pose;
  }
  return {root,update,hide};
}
