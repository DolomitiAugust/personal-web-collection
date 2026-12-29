import * as T from './vendor/three.module.min.js';
import {coast} from './mechanics.js?v=11';

const ramp=T.MathUtils.smoothstep;
// Chapter 8. The hand releases the canister half a second into the shot.
// Compress the long, invisible wait in the middle. The throw and burn
// still run at natural speed, with no velocity jump at either join.
export function fuseAge(t){
  const flight=Math.max(0,t-.5),u=Math.min(1,flight/4.5);
  return flight+115.5*u**4*(5-4*u);
}

export function yieldAt(t){
  if(t<5||t>=19.8)return 0;
  const ignition=ramp(t,5,5.22);
  const burn=1-.35*ramp(t,5.28,7)-.16*ramp(t,7,12);
  const last=.116*ramp(t,18.4,18.82)*(1-ramp(t,18.85,19.8));
  return ignition*burn*(1-ramp(t,12.4,18.75))+last;
}

// Kilometres, in the rotating frame of the Alpha balcony. Use the same
// integration as a drifting visitor. Sampling from release keeps the arc
// reversible when the clock pauses, skips, or restarts.
function windup(t,p){
  const recoil=ramp(t,.05,.26);
  const thrust=Math.max(0,(Math.min(.5,t)-.26)/.24)**3;
  return p.set(-24.44892-.000085*recoil+.000176*thrust,
    -.059105-.000055*recoil+.000157*thrust,.000157-.000071*thrust);
}
export function launch(t,p){
  windup(t,p);
  const v=new T.Vector3(.02,.00054,.00025);
  coast(p,v,fuseAge(t));
  return p;
}

function canister(){
  const body=new T.Group();
  body.name='Survey flare · 08-16';
  const white=new T.MeshStandardMaterial({color:0xe6e0ca,roughness:.47,metalness:.19});
  const red=new T.MeshStandardMaterial({color:0xf0440c,roughness:.39,metalness:.08});
  const cap=new T.MeshStandardMaterial({color:0x767570,roughness:.38,metalness:.65});
  const barrel=(a,b,r,m,end=r)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(end,r,b-a,28),m);
    mesh.position.y=(a+b)*.5;
    body.add(mesh);
  };
  barrel(-62,-57,19,white,22);
  barrel(-57,-10,22,white);
  barrel(-10,10,22,red);
  barrel(10,55,22,white);
  barrel(55,57,22,cap);
  barrel(57,61,22,white,19);
  barrel(61,63,11,cap);
  body.scale.setScalar(1e-6);
  return body;
}

// The wrist and finger joints are specified in millimetres in the
// canister's release frame. The palm is a right hand, thumb nearest
// the eye. The fingertips uncurl outwards before the canister moves.
function gauntlet(){
  const hand=new T.Group();
  hand.name='Suit glove · 08-17';
  hand.scale.setScalar(1e-6);
  hand.rotation.set(.23,.34,.54);
  const cloth=new T.MeshStandardMaterial({roughness:.8,metalness:.08});
  const batch=(geometry)=>{
    const part=new T.InstancedMesh(geometry,cloth,128);
    part.frustumCulled=false;
    hand.add(part);
    return part;
  };
  const soft=batch(new T.SphereGeometry(1,20,14));
  const ribs=batch(new T.CylinderGeometry(1,1,1,24));
  const suit=0xb1aca0,band=0x333c43,seam=0x121419,plate=0xe2dacc,pad=0x4c5051;
  const shape=new T.Object3D(),up=new T.Vector3(0,1,0);
  const point=(...p)=>new T.Vector3(...p);
  function place(part,c,centre,direction,x,y,z){
    shape.quaternion.setFromUnitVectors(up,direction);
    shape.position.copy(centre);
    shape.scale.set(x,y,z);
    shape.updateMatrix();
    part.setColorAt(part.count,new T.Color(c));
    part.setMatrixAt(part.count++,shape.matrix);
  }
  const ball=(pos,r,c)=>place(soft,c,pos,up,r,r,r);
  function bar(a,b,r,c){
    const axis=b.clone().sub(a);
    const length=axis.length();
    place(ribs,c,a.clone().lerp(b,.5),axis.normalize(),r,length,r);
  }
  function update(t){
    soft.count=ribs.count=0;
    const open=ramp(t,.32,.485),pull=ramp(t,.48,.93);
    // Four padded fingers, graduated in length, three bending joints.
    for(let i=0;i<4;i++){
      const h=-8-28*i, r=13-i*.64;
      const pts=[point(-3,h,52)];
      for(const [angle,end,length] of [[-.455,.05,46],[-1.54,.045,46],[-2.41,.12,37],
        [-3.28,.17,[16,21,18,10][i]]]){
        const turn=angle+(end-angle)*open;
        pts.push(pts[pts.length-1].clone().add(
          point(Math.cos(turn)*length,(1.5-i)*open*3,Math.sin(turn)*length)));
      }
      for(let j=1;j<pts.length;j++){
        const a=pts[j-1],b=pts[j];
        bar(a,b,r*.93,seam);
        ball(a,r*.98,band);
        bar(a.clone().lerp(b,.12),b.clone().lerp(a,.1),r,j===4?pad:suit);
        bar(a.clone().lerp(b,.13),a.clone().lerp(b,.25),r+1,plate);
      }
      ball(pts[4],r,pad);
    }
    const palm=point(-6,-49,60),wrist=point(-49,-95,77);
    place(soft,suit,palm,up,32,60,27);
    bar(palm,wrist,35,suit);
    // Thumb passes across the palm below the red stripe.
    const a=point(-24,-62,64),b=point(-45,-39,33+open*19);
    const c=point(-42-open*29,-28+open*20,-6+open*13);
    ball(a,25,suit);
    bar(a,b,19,plate);
    ball(b,18,band);
    bar(b,c,15,suit);
    bar(c.clone().lerp(b,.06),c.clone().lerp(b,.24),16,plate);
    ball(c,15,pad);
    const sleeve=point(-350,-285,242);
    const at=q=>wrist.clone().lerp(sleeve,q);
    for(const [l,h,r,col] of [[0,.08,42,band],[.08,.16,46,seam],[.16,.26,58,pad],
      [.26,.285,58,band],[.285,.6,61,suit],[.60,1,64,suit],
      [.168,.18,59,plate],[.218,.25,59,band],[.26,.272,59,plate],
      [.37,.42,62,band],[.43,.44,62,seam]]){
      bar(at(l),at(h),r,col);
    }
    for(let i=0;i<4;i++){
      const q=.008+i*.034;
      bar(at(q),at(q+.021),45+i,band);
    }
    for(const mesh of [soft,ribs]){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    }
    windup(t,hand.position);
    hand.position.add(point(0,0,.000052*ramp(t,.418,.5)).applyQuaternion(hand.quaternion));
    hand.position.add(point(.00004*ramp(t,.5,.63)-.00024*pull,-.00058*pull,.00033*pull));
  }
  return {hand,update};
}

export function surveyFlare(vessel){
  const pulse=new T.Vector4(0,0,0,-1),p=new T.Vector3();
  const savedPosition=new T.Vector3(),savedColour=new T.Color();
  let shell,glove;
  return {
    pulse,
    sample(state){
      // w < 0 denotes a normal visit, with the later expedition's lamps.
      const t=state.signal;
      if(shell)shell.visible=false;
      if(glove)glove.hand.visible=false;
      if(!state.landing||!Number.isFinite(t)||t<0){
        pulse.set(0,0,0,state.landing?0:-1);
        return;
      }
      if(t<.93){
        if(!glove){glove=gauntlet();vessel.add(glove.hand);}
        glove.hand.visible=true;
        glove.update(t);
      }
      launch(t,p);
      pulse.set(p.x,p.y,p.z,yieldAt(t));
      if(t<2.6){
        if(!shell){shell=canister();vessel.add(shell);}
        shell.visible=true;
        shell.position.copy(p);
        shell.rotation.set(.23+fuseAge(t)*2.3,.34,.54+fuseAge(t)*3.6);
      }
    },
    // Borrow one axial fill for this pass. A new light at ignition would
    // recompile every lit shader on the very frame that needs to be fast.
    illuminate(light,render){
      if(!(pulse.w>0)||!light)return render();
      const {intensity,distance}=light;
      savedPosition.copy(light.position);
      savedColour.copy(light.color);
      light.position.copy(p);
      light.color.setRGB(.79,.91,1);
      light.intensity=447*pulse.w;
      light.distance=29;
      try{return render();}
      finally{
        light.position.copy(savedPosition);
        light.color.copy(savedColour);
        light.intensity=intensity;
        light.distance=distance;
      }
    }
  };
}
