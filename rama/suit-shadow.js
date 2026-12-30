import * as T from './vendor/three.module.min.js';

// A local shadow map in metres. The global map spans kilometres and
// cannot resolve boot prints. Rasterise rounded segments into a small
// light-space mask, with the caster height in a second channel.
const V=()=>new T.Vector3(),N=128,span=2.5,px=N/span;
const {min,max}=Math;
function silhouette(u,v){
  const data=new Uint8Array(N*N*2);
  const map=new T.DataTexture(data,N,N,T.RGFormat);
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const x=p=>N/2+px*u.dot(p),y=p=>N/2+px*(v.dot(p)-.9*v.y);
  function bone(a,b,r){
    const ax=x(a),ay=y(a),bx=x(b),by=y(b),dx=bx-ax,dy=by-ay;
    const inv=1/max(.0001,dx*dx+dy*dy);
    const soft=px*(.014+.012*(a.y+b.y)),outer=r*px+soft;
    const lo=max(0,Math.floor(min(ax,bx)-outer)),hi=min(N,max(ax,bx)+outer);
    const end=min(N,max(ay,by)+outer);
    for(let j=max(0,Math.floor(min(ay,by)-outer));j<end;j++){
      for(let i=lo;i<hi;i++){
        const m=i+.5-ax,n=j+.5-ay,t=max(0,min(1,(m*dx+n*dy)*inv));
        const p=m-dx*t,q=n-dy*t,d=p*p+q*q;
        if(d>=outer*outer)continue;
        const k=2*(N*j+i),w=min(1,(outer-Math.sqrt(d))/(2*soft));
        data[k]=max(data[k],255*w*w*(3-2*w));
        data[k+1]=max(data[k+1],120*(a.y+t*(b.y-a.y)+r));
      }
    }
  }
  // Keep the uploaded mask through changes of gaze or weather. Measure
  // drift against the last raster, so slower joint movements accumulate.
  const a=V(),b=V(),prior=Array.from({length:19},V);
  const joints=[u,v];
  return {map,draw({waist,chest,head,limbs}){
    joints.length=2;
    joints.push(waist,chest,head);
    for(const {hip,knee,ankle,shoulder,elbow,wrist,tip} of limbs)
      joints.push(hip,knee,ankle,shoulder,elbow,wrist,tip);
    if(!joints.some((p,i)=>prior[i].distanceToSquared(p)>1e-6))return;
    for(let i=0;i<joints.length;i++)prior[i].copy(joints[i]);
    data.fill(0);
    bone(waist,chest,.197);
    a.copy(waist);a.x-=.162;
    b.copy(chest);b.x-=.162;
    bone(a,b,.139);
    bone(chest,head,.105);
    bone(head,head,.168);
    for(const {hip,knee,ankle,shoulder,elbow,wrist,tip} of limbs){
      bone(chest,shoulder,.105);
      bone(shoulder,elbow,.09);
      bone(elbow,wrist,.077);
      bone(wrist,tip,.056);
      bone(hip,knee,.113);
      bone(knee,ankle,.093);
      a.copy(ankle);a.x-=.018;a.y-=.055;
      b.copy(a);b.x+=.14;
      bone(a,b,.081);
    }
    map.needsUpdate=true;
  }};
}

// Draw on the actual tread, wall and paving triangles. A loose, cached
// neighbourhood avoids a new collision query on every movement or turn.
export function suitShadow(scene,clearance){
  const u=V(),v=V(),light=V(),inv=new T.Quaternion(),mask=silhouette(u,v);
  const bounds=new T.Box3(),centre=V(),origin=V(),key=V(),ray=V(),top=V(),rotation=new T.Matrix3(),matrix=new T.Matrix4();
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(9*1536),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);
  const strength={value:0},left={value:V()},right={value:V()};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{origin:{value:origin},rotateBody:{value:rotation},horizontal:{value:u},
      vertical:{value:v},silhouette:{value:mask.map},strength,left,right},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform vec3 origin;
      uniform mat3 rotateBody;
      varying vec3 local;
      void main(){
        local=rotateBody*((position-origin)*1000.);
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      uniform vec3 horizontal,vertical,left,right;
      uniform sampler2D silhouette;
      uniform float strength;
      varying vec3 local;
      float contact(vec3 ankle){
        vec3 q=(local-ankle-vec3(.049,-.135,0.))/vec3(.228,.146,.133);
        return 1.-smoothstep(.16,1.,dot(q,q));
      }
      void main(){
        float d=dot(local,local);
        if(d>36.||local.y>1.9)discard;
        vec3 rel=local-vec3(0.,.9,0.);
        vec2 uv=vec2(dot(rel,horizontal),dot(rel,vertical))/${span}+.5;
        vec2 s=texture2D(silhouette,uv).rg;
        float a=s.r*strength*(1.-smoothstep(18.,36.,d))
          *smoothstep(0.,.08,s.g*2.125-local.y);
        a+=.46*(1.-a)*max(contact(left),contact(right));
        if(a<.001)discard;
        gl_FragColor=vec4(0.,0.,0.,a);
        #include <logdepthbuf_fragment>
        #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
          gl_FragDepth-=.00000065;
        #endif
      }`
  });
  const mesh=new T.Mesh(geo,material);
  mesh.name='Visitor · contact and cast shadow';
  mesh.visible=mesh.frustumCulled=false;
  scene.add(mesh);
  let count=0,cached=false,ice=false;
  function face(p,a,b,c,name){
    if(count>=pos.count||name==='Cylindrical Sea'&&!ice)return;
    for(let i=0;i<3;i++){
      if(min(p[a+i],p[b+i],p[c+i])>bounds.max.getComponent(i)||
        max(p[a+i],p[b+i],p[c+i])<bounds.min.getComponent(i))return;
    }
    // Ignore rivets and thin hardware below the mask's resolution.
    const x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2];
    const X=p[c]-p[b],Y=p[c+1]-p[b+1],Z=p[c+2]-p[b+2];
    if((x*Y-y*X)**2+(z*X-x*Z)**2+(y*Z-z*Y)**2<4e-18)return;
    pos.setXYZ(count++,p[a],p[a+1],p[a+2]);
    pos.setXYZ(count++,p[b],p[b+1],p[b+2]);
    pos.setXYZ(count++,p[c],p[c+1],p[c+2]);
  }
  function hide(){mesh.visible=cached=false;}
  function update(frame,pose,state,sun){
    const air=pose.grounded?0:pose.air;
    if(!(air<2.5))return hide();
    origin.copy(frame.position);
    inv.copy(frame.quaternion).invert();
    ray.subVectors(sun.position,sun.target.position).normalize();
    light.copy(ray).applyQuaternion(inv);
    if(!cached||ice!==(state.ice>=.4)||origin.distanceToSquared(centre)>.00000025||
      key.distanceToSquared(ray)>.0001){
      centre.copy(origin);key.copy(ray);
      top.copy(pose.head).applyQuaternion(frame.quaternion).multiplyScalar(.001).add(origin);
      bounds.set(origin,origin).expandByPoint(top);
      if(light.y>.12)bounds.expandByPoint(top.addScaledVector(key,-min(.006,(.0024+air*.001)/light.y)));
      bounds.expandByScalar(.00115);
      const {min:lo,max:hi}=bounds;
      count=0;ice=state.ice>=.4;cached=true;
      clearance.each(lo.x,lo.y,lo.z,hi.x,hi.y,hi.z,face);
      geo.setDrawRange(0,count);
      pos.clearUpdateRanges();
      if(count){pos.addUpdateRange(0,count*3);pos.needsUpdate=true;}
    }
    mesh.visible=count>0;
    if(!count)return;
    rotation.setFromMatrix4(matrix.makeRotationFromQuaternion(inv));
    left.value.copy(pose.limbs[0].ankle);
    right.value.copy(pose.limbs[1].ankle);
    const fade=T.MathUtils.smoothstep;
    strength.value=.55*fade(light.y,.12,.43)*(state.power??1)*(1-.56*(state.cloud??0))
      *(1-fade(air,1.1,2.5));
    if(strength.value>0){
      u.set(-light.z,0,light.x);
      if(u.lengthSq()<.000001)u.set(1,0,0);
      u.normalize();
      v.crossVectors(u,light).normalize();
      mask.draw(pose);
    }
  }
  return {update,hide};
}
