import * as T from './vendor/three.module.min.js';

// Two blue searchlights on brass trunnions (17-13). The mounting points on
// the Alpha balcony and dimensions are inferred. Work in the hub's metres.
const V=(...values)=>new T.Vector3(...values);
const navy=0x143654, blue=0x386894, black=0x111a20, steel=0x49515a;
const brass=0xe0ae64, bronze=0x9d6638, nickel=0x9dabb5;
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);

// Merge the fixed components before indexing them for the collision tree.
// Both render and sweep use the same two sets of triangles.
function batch(){
  const vertices=[],normals=[],colours=[],faces=[];
  function put(g,frame,tint,x,y,z){
    g.translate(x,y,z).applyMatrix4(frame);
    const start=vertices.length/3,c=new T.Color(tint);
    const {position,normal}=g.attributes;
    vertices.push(...position.array);
    normals.push(...normal.array);
    for(let j=0;j<position.count;j++)colours.push(c.r,c.g,c.b);
    for(const i of g.index.array)faces.push(start+i);
    g.dispose();
  }
  function build(hub,name,material){
    const g=new T.BufferGeometry();
    for(const [id,values] of [['position',vertices],['normal',normals],['color',colours]])
      g.setAttribute(id,new T.Float32BufferAttribute(values,3));
    g.setIndex(faces);
    const mesh=new T.InstancedMesh(g,material,1);
    mesh.name=name;
    hub.add(mesh);
    return mesh;
  }
  return {put,build};
}

export function searchlights(hub){
  const targets=[],sources=[],body=batch(),glass=batch();
  const box=(m,c,x,y,z,l,h,w)=>body.put(new T.BoxGeometry(l,h,w),m,c,x,y,z);
  function drum(m,c,axis,x,y,z,r,h,end=r,n=32,out=body){
    const g=new T.CylinderGeometry(end,r,h,n);
    if(axis===X)g.rotateZ(-Math.PI/2);
    if(axis===Z)g.rotateX(Math.PI/2);
    out.put(g,m,c,x,y,z);
  }
  // Targets match the two pools of light in ocean.js.
  for(const [side,x,u] of [[-1,-3.61,.13],[1,-2,4*Math.PI-26.4]]){
    const a=(26.4+u)/8;
    const target=V(x,8.05*Math.cos(a),8.05*Math.sin(a));
    const pivot=V(551.48,-.76,side*2.98);
    const p=pivot.clone().multiplyScalar(.001).add(hub.position);
    const dir=target.clone().sub(p).normalize(),z=V().crossVectors(dir,Y).normalize();
    const head=new T.Matrix4().makeBasis(dir,V().crossVectors(z,dir),z).setPosition(pivot);
    const stand=new T.Matrix4().makeBasis(V().crossVectors(Y,z),Y,z).setPosition(pivot);
    sources.push(p.clone().addScaledVector(dir,.00056));
    targets.push(target);

    // The foot clamps around the rail over its last vertical post.
    const base=new T.Matrix4().makeTranslation(...pivot.toArray());
    box(base,steel,0,-1.16,0,.225,.76,.18);
    box(base,navy,0,-.915,0,.47,.175,.27);
    for(const s of [-1,1])box(base,bronze,.164*s,-.915,0,.041,.19,.282);
    drum(stand,black,Y,0,-.811,0,.197,.059);
    drum(stand,brass,Y,0,-.756,0,.205,.059);
    drum(stand,steel,Y,0,-.664,0,.164,.133,.104);
    box(stand,navy,0,-.551,0,.202,.115,.941);
    for(const s of [-1,1]){
      box(stand,blue,0,-.249,.435*s,.172,.536,.086);
      box(stand,bronze,-.09,-.291,.435*s,.014,.311,.057);
      drum(stand,brass,Z,0,0,.412*s,.125,.194,.125,24);
      drum(stand,black,Z,0,0,.513*s,.095,.026,.095,20);
      drum(stand,bronze,Z,0,0,.532*s,.07,.019,.07,20);
      drum(stand,brass,Z,0,0,.547*s,.037,.014,.037,6);
    }
    // Tapered pressure shell with rolled rim, focusing collar and ribs.
    const axial=(c,x,r,h,r1=r)=>drum(head,c,X,x,0,0,r,h,r1);
    axial(blue,.031,.321,.612,.367);
    axial(navy,-.312,.24,.096,.324);
    axial(brass,-.258,.339,.03);
    axial(steel,-.424,.206,.137,.231);
    for(let i=0;i<5;i++)axial(i===4?nickel:navy,-.464+i*.024,.26,.014);
    axial(black,-.492,.179,.029);
    axial(blue,-.518,.099,.045,.149);
    axial(bronze,-.544,.076,.019);
    drum(head,0xc05b17,X,-.557,0,0,.042,.01,.042,20,glass);
    axial(navy,.253,.382,.11);
    axial(brass,.31,.38,.026);
    axial(black,.357,.365,.07);
    axial(blue,.438,.36,.099,.419);
    axial(bronze,.489,.417,.018);
    axial(steel,.516,.408,.045);
    axial(black,.541,.37,.009);
    drum(head,0xffe7bc,X,.549,0,0,.338,.008,.333,48,glass);
    for(const r of [.116,.23,.326,.384]){
      const g=new T.TorusGeometry(r,r>.34?.012:.004,5,32);
      body.put(g.rotateY(Math.PI/2),head,r>.34?brass:steel,r>.34?.546:.554,0,0);
    }
    for(let j=0;j<12;j++){
      const angle=(j+.5)*Math.PI/6;
      const sector=head.clone().multiply(new T.Matrix4().makeRotationX(angle));
      box(sector,navy,.269,.38,0,.072,.02,.03);
      drum(sector,nickel,X,-.28,.307,0,.014,.018,.014,6);
      if(j%3===1){
        box(sector,bronze,.493,.407,0,.062,.036,.058);
        box(sector,navy,-.027,.34,0,.425,.031,.041);
      }
    }
    // Looped power lead from the plinth to the back of the lamp.
    const lead=[[-.083,-.877,0],[-.34,-.816,.067],[-.58,-.53,.084],
      [-.567,-.234,.053],[-.394,-.084,.023]].map(v=>V(...v));
    body.put(new T.TubeGeometry(new T.CatmullRomCurve3(lead),16,.024,6),stand,black,0,0,0);
  }
  // Store low-frequency bounce from the lit deck and reflector in the
  // housings' own frame. The warm foot and cool upper edge remain legible
  // in silhouette without adding another pair of real-time lights.
  const fill=new T.DataTexture(new Uint8Array([
    0,0,0,255, 255,190,116,255, 0,0,0,255, 158,204,255,255
  ]),2,2);
  fill.magFilter=fill.minFilter=T.LinearFilter;
  fill.needsUpdate=true;
  const rig=body.build(hub,'Searchlight housings',new T.MeshStandardMaterial({
    vertexColors:true,metalness:.39,roughness:.41,lightMap:fill,lightMapIntensity:0
  }));
  const {position,normal}=rig.geometry.attributes,uv=[];
  for(let i=0;i<position.count;i++){
    const inward=-Math.sign(position.getZ(i))*normal.getZ(i);
    const top=normal.getY(i);
    const exposure=.24+.35*Math.max(0,inward)+.32*Math.abs(top);
    uv.push(.25+.5*exposure,.5+.25*top);
  }
  rig.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Keep the lens independent of the automatic material swap on entry.
  const power={value:1};
  glass.build(hub,'Searchlight lenses',new T.ShaderMaterial({
    vertexColors:true,uniforms:{power},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 tint;
      void main(){
        tint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float power;
      varying vec3 tint;
      void main(){
        #include <logdepthbuf_fragment>
        gl_FragColor=vec4(mix(5.8*tint,vec3(.017,.026,.032),power),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  return {sources,targets,setPower(sun){
    power.value=sun;
    rig.material.lightMapIntensity=1.14*(1-sun);
  }};
}
