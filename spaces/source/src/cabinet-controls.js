// Moving fronts are selected in the same local drawing frames as the original
// joinery. Keep the baked veneer UVs, beads, hardware and glazing together.
const P=48.775, q=Math.PI/2;
const range=n=>Array.from({length:n},(_,i)=>i);
const sides=[-1,1];
function fittings(edition) {
  // Case: room, origin X/Z, heading, width, rear/front, base/top, solid,
  // face materials, viewing point (drawing x/z, metres), fronts.
  const drawer=(u,h,w,t,depth,level)=>({u,h,w,t,depth,zh:level+'抽屉',en:level==='上层'?'Top drawer':level==='下层'?'Bottom drawer':'Middle drawer'});
  const door=(u,h,w,t,hinge)=>({u,h,w,t,hinge,zh:hinge<0?'左柜门':'右柜门',en:hinge<0?'Left door':'Right door'});
  switch (edition) {
  case 'A':return [
    ['Dining',547,321,0,111.2,-13,12.76,11.5,43.7,null,
      ['wood','woodDark','Brushed bronze','reeded'],[575,372,1.26],
      [...sides.map(s=>({...door(s*35.8,27.58,39.12,31.99,s),view:[547+s*26,380,1.21]})),
       ...[17.26,28.49,38.85].map((h,i)=>drawer(0,h,29.18,[11.35,10.54,9.54][i],19,['下层','中层','上层'][i]))],
      '餐边柜','Sideboard'],
  ];
  case 'B':return [
    ['Dining',522,318.5,0,56.1,-11.8,9.53,4.56,45.14,'woodDark',['woodPanel'],[558,354,1.1],
      sides.map(s=>({...door(s*13.95,24.36,27.69,39.25,s),view:[522+s*7,356,1.13]})),
      '咖啡柜','Coffee bar'],
    ['Dining',577,318.5,0,51.26,-11.8,9.35,4.3,36,'woodPanel',['woodTop'],[599,371,1.31],
      sides.map(s=>drawer(0,19.91+s*7.68,50.91,15.16,15,s<0?'下层':'上层')),
      '备餐柜','Server'],
  ];
  case 'C':return [
    ['Dining',542,319,0,97,-9,8.98,5.5,39.5,'woodPanel',['wood','woodDark'],[542,354,1.04],
      sides.map(s=>({...door(s*35.92,22.5,23.78,33.5,s),slide:-s*22.8,
        zh:s<0?'左移门':'右移门',en:s<0?'Left slider':'Right slider',view:[542+s*19,356,1.11]})),
      '水屋柜','Mizuya'],
    ['Bedroom05',895,548,-q,67,-9.33,8.69,4,23,'woodDark',['cedar','sumi'],[930,566,1.21],
      sides.map(s=>drawer(0,13.5+s*4.75,66.7,9.31,12,s<0?'下层':'上层')),
      '主卧箪笥','Bedroom chest'],
  ];
  case 'D':return [
    ['Kitchen',504.4,583.9,-q,18.74,-14.85,13.19,0,42,'woodDark',['woodPanel','woodDark','wood'],[555,568,1.08],
      [{...door(0,22,18.78,38.53,-1),zh:'柜门',en:'Door'}],
      '茶台','Tea counter'],
    ['Kitchen',606.8,540.8,q,70.6,-14.87,13.10,4.7,41.82,'woodDark',
      ['woodPanel','woodDark','wood','brass','bronze','lacquer'],[541,554,1.23],
      [10.7,23.1,35.5].map((h,i)=>drawer(0,h,25.14,12.34,19,['下层','中层','上层'][i])),
      '灶下','Hob'],
  ];
  case 'E':return [
    ['Kitchen',606.8,557.8,q,36.2,-14.85,12.865,4.3,41.7,'sage-solid',
      ['sage-solid','brass','porcelain','bronze','gilt'],[543,541,1.22],
      sides.flatMap(s=>[door(s*9,18.3,17.94,27.03,s),
        {...drawer(s*9,36.7,17.94,9.53,19,'上层'),zh:s<0?'左抽屉':'右抽屉',en:s<0?'Left drawer':'Right drawer'}]),
      '烘焙柜','Pastry cabinet'],
  ];
  }
}

// Work in cabinet-local drawing units. The packed position attributes are
// unsigned integers, and the packed normals are signed, normalized values.
function bindFronts(T,room,frame,spec,fronts) {
  const [,,,,width,rear,face,base,top,solid,materials]=spec;
  const inverse=frame.clone().invert(),v=new T.Vector3(),n=new T.Vector3();
  const bindings=fronts.map(()=>[]);
  room.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const name=mesh.material.name;
    if(name!==solid&&name!=='recess'&&!materials.includes(name))return;
    // The two panes use one shared buffer, but pivot independently.
    if(name==='reeded')mesh.geometry=mesh.geometry.clone();
    const geo=mesh.geometry, {position,normal}=geo.attributes;
    const local=inverse.clone().multiply(mesh.matrixWorld);
    const back=local.clone().invert();
    const parts=fronts.map(()=>[]);
    // Adjacent plinths and mitres can touch the selection volume. Retain
    // only complete connected faces, never stretch part of a neighbour.
    const selection=new Int8Array(position.count);
    const candidates=[];
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(local);
      if(Math.abs(v.x)>width/2+.1||v.z<rear-.03||v.z>face+5)continue;
      if(name==='recess'&&!solid&&Math.abs(v.x)<15&&v.z>12.4&&v.y<44){
        selection[i]=-1;
      }else if(name===solid&&v.z<=face+(name==='sage-solid'?0:.32)&&v.y>=base-.03&&v.y<=top+.03){
        selection[i]=-1;
      }else{
        if(v.z<face||!materials.includes(name))continue;
        if(name==='Brushed bronze'&&Math.abs(v.x)>54)continue; // fixed hinges
        selection[i]=1+fronts.findIndex(f=>Math.abs(v.x-f.u)<=f.w/2&&Math.abs(v.y-f.h)<=f.t/2);
      }
      if(selection[i])candidates.push(i);
    }
    if (!candidates.length)return;
    const index=geo.index.array;
    let changed;
    do{
      changed=false;
      for(let i=0;i<index.length;i+=3){
        const a=index[i],b=index[i+1],c=index[i+2];
        if(selection[a]===selection[b]&&selection[a]===selection[c])continue;
        selection[a]=selection[b]=selection[c]=0;changed=true;
      }
    }while(changed);
    for(const i of candidates){
      if(selection[i]>0)parts[selection[i]-1].push(i);
      else if(selection[i]<0){
        // Collapse the placeholder fill into a backboard, leaving room for
        // the fitted trays and shelves. The glass buffet already has sides.
        v.fromBufferAttribute(position,i).applyMatrix4(local);
        v.z=solid?rear+(v.z-rear)*.032:v.z-24;
        v.applyMatrix4(back);
        position.setXYZ(i,Math.round(v.x),Math.round(v.y),Math.round(v.z));
      }
    }
    position.needsUpdate=true;
    parts.forEach((ids,k)=>{
      if(!ids.length)return;
      const source=ids.map(i=>[i,position.getX(i),position.getY(i),position.getZ(i),
        normal.getX(i),normal.getY(i),normal.getZ(i)]);
      const transform=new T.Matrix4(), normals=new T.Matrix3();
      bindings[k].push(pose=>{
        transform.copy(back).multiply(pose).multiply(local);
        normals.getNormalMatrix(transform);
        for(const [i,x,y,z,nx,ny,nz] of source){
          v.set(x,y,z).applyMatrix4(transform);n.set(nx,ny,nz).applyMatrix3(normals).normalize();
          position.setXYZ(i,Math.round(v.x),Math.round(v.y),Math.round(v.z));
          normal.setXYZ(i,n.x,n.y,n.z);
        }
        position.needsUpdate=normal.needsUpdate=true;
      });
      geo.boundingSphere.radius+=2/mesh.matrixWorld.getMaxScaleOnAxis();
    });
  });
  return bindings;
}

// One coloured mesh per case and per tray. This avoids a draw call for each
// spoon, shelf pin and jar, while keeping the extra geometry out of the GLB.
function joinery(T,material,edition) {
  const positions=[],normals=[],colors=[];
  const wood={A:0xa8784e,B:0x967054,C:0xbc9164,D:0x955c37,E:0x8c9b83}[edition];
  const lining={A:0xd5b283,B:0x584638,C:0xd7b790,D:0xc99960,E:0xcbb79a}[edition];
  function add(g,x,h,z,color,angle=0){
    if(angle)g.rotateY(angle);
    g.translate(x,h,z);
    const {position:p,normal:n}=g.attributes, c=new T.Color(color);
    for(const i of g.index.array){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      const shade=.82+.18*n.getY(i);
      colors.push(c.r*shade,c.g*shade,c.b*shade);
    }
  }
  function box(x,h,z,w,t,d,k=wood,a=0){add(new T.BoxGeometry(w,t,d),x,h,z,k,a)}
  function turn(x,h,z,profile,color){
    const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),20);
    add(g,x,h,z,color);
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    for(const [name,array] of Object.entries({position:positions,normal:normals,color:colors})){
      geometry.setAttribute(name,new T.Float32BufferAttribute(array,3));
    }
    const mesh=new T.Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }
  return {box,turn,finish,lining};
}

function interior(T,material,edition,spec) {
  const [,,,,width,rear,face,base,top,solid,,,[first]]=spec;
  const {box,turn,finish,lining}=joinery(T,material,edition);
  const mid=(base+top)/2, centre=(face+rear)/2, deep=face-rear-1.1;
  if (solid) {
    for(const s of sides) {
      box(s*(width/2-.42),mid,centre,.84,top-base,deep+1);
      box(0,mid+s*((top-base)/2-.38),centre,width-1.68,.76,deep+1);
    }
    box(0,mid,rear+1.02,width-1.68,top-base-1.52,.43,0x5c4130);
  }
  const bay=edition==='A'?29:edition==='D' ? first.w:width;
  if(first.depth || !solid){
    for(const s of sides)box(s*(bay/2-.47),mid,centre,.84,top-base-1.1,deep,lining);
  }
  if(!first.depth && solid) {
    const split=edition==='C'?4:edition==='D'?1:2;
    const w=width/split, upper=first.h+first.t/2;
    for(let i=1;i<split;i++)box(i*w-width/2,mid,centre,.76,top-base-1.52,deep);
    box(0,first.h,centre,width-1.68,.74,deep,lining);
    if(edition==='E')box(0,upper,centre,width-1.68,.39,deep,lining);
    for(let i=0;i<split;i++) {
      const x=(i+.5)*w-width/2;
      const glaze={B:0xd9ccbb,C:0x7f947c,D:0x769a91,E:0xe4e1ce}[edition];
      // Turned stoneware, two rows of lidded jars, small brass shelf pins.
      for(let k=0;k<3;k++){
        const r=Math.min(5.2,w*.32);
        turn(x,base+.8+k*1.12,centre+1,[[0,0],[r*.56,0],[r*.62,.41],[r,.99],
          [r,1.19],[r*.95,1.21],[r*.56,.57],[0,.53]],k===1?0xf0e6d0:glaze);
      }
      for(const s of sides){
        const h=first.h+.38, a=x+w*.216*s;
        const tall=s===1?7.2:5.3;
        turn(a,h,centre+2,[[0,0],[2,0],[2.55,.45],[2.55,tall-.78],[2,tall],[0,tall]],s>0?glaze:0xd8c598);
        turn(a,h+tall,centre+2,[[0,0],[2.22,0],[2.17,.65],[.61,.73],[.55,1.16],[0,1.16]],0x946544);
        box(x+s*(w/2-.98),first.h-.62,face-2,.41,.51,.61,0xb28b54);
      }
    }
  }
  return finish();
}

function tray(T,material,edition,f,face) {
  const {box,turn,finish,lining}=joinery(T,material,edition);
  const w=f.w-3.1, d=f.depth+2.5, h=f.h-f.t/2+.86, z=face-d/2+.32;
  box(f.u,h,z,w,.63,d,lining);
  box(f.u,h+2,z-d/2+.21,w,4,.5);
  for(const s of sides) {
    box(f.u+s*(w/2-.32),h+2,z,.64,4,d);
    box(f.u+s*(w/2+.26),h+.35,z,.54,.62,d-.28,0x666055);
    box(f.u+s*(w/2+.26),h+.72,z,.51,.22,d-.52,0xbdb5a2);
  }
  if(edition==='C' || f.t>13){
    for(const s of sides)for(const i of range(3)){
      const x=f.u+s*w*.236;
      box(x,h+.85+i*1.02,z,w*.417,.99,d*.74,[0x665f52,0xd3bc98,0xada995][i]);
      box(x,h+1.32+i*1.02,z+1.25,w*.417,.09,.38,0x707568);
    }
  }else{
    const metal=edition==='D'?0x694329:0xb2a692;
    const r=Math.min(2.6,w*.148);
    box(f.u,h+1.35,z,.38,2.32,d-.7);
    for(const i of range(3)){
      const x=f.u-w*.36+w*.106*i;
      box(x,h+.54,z,.42,.28,d*.62,metal);
      box(x,h+.54,z+d*.3,.59,.33,1.46,metal);
      box(x,h+.54,z-d*.28,.97,.28,1.69,metal);
    }
    for(const side of sides)turn(f.u+w*.233,h+.34,z+side*d*.215,
      [[0,0],[r*.6,0],[r,1.52],[r,1.94],[r-.18,1.94],[r*.55,.28],[0,.28]],
      side<0?0xece0c4:0x7c968d);
  }
  return finish();
}

export function makeCabinets({THREE:T,root,scene,eye,edition,furnitureEdge}) {
  const items=[],picks=new Map(), proxy=new T.BoxGeometry(), material=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.64
  });
  root.updateMatrixWorld(true);
  for(const spec of fittings(edition)){
    const [name,x,z,angle,,,face,,,,,view,fronts,zh,en]=spec;
    const frame=new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(1/P,1/P,1/P));
    frame.setPosition((x-24)/P,0,(z-23.5)/P);
    const bindings=bindFronts(T,root.getObjectByName(name),frame,spec,fronts);
    const shell=interior(T,material,edition,spec);
    shell.matrixAutoUpdate=false;shell.matrix.copy(frame);scene.add(shell);
    for(const [i,f] of fronts.entries()){
      const drawer=!!f.depth, pose=new T.Matrix4(), matrix=new T.Matrix4();
      const axis=f.u+(f.hinge||0)*f.w/2;
      const point=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
      const front=new T.Mesh(proxy,material);
      front.matrixAutoUpdate=false;
      const box=new T.Matrix4().makeScale(f.w,f.t,edition==='E'?3.8:3.22);
      box.setPosition(f.u,f.h,face+(edition==='E'?1.9:1.61));
      const contents=drawer?tray(T,material,edition,f,face):null;
      if(contents){contents.matrixAutoUpdate=false;scene.add(contents)}
      const edges=range(drawer?3:1).map(()=>furnitureEdge?.());
      let on=false,progress=0;
      function position(t){
        const s=t*t*(3-2*t);
        if(drawer)pose.makeTranslation(0,0,s*f.depth);
        else if(f.slide){
          const rise=Math.min(1,s*4);
          pose.makeTranslation(Math.max(0,(s-.25)/.75)*f.slide,0,1.51*rise);
        }else{
          const yaw=f.hinge*s*1.42, c=Math.cos(yaw),r=Math.sin(yaw);
          const v=face+1.48;
          pose.makeRotationY(yaw).setPosition(axis*(1-c)-v*r,0,v*(1-c)+axis*r);
        }
        matrix.multiplyMatrices(frame,pose);
        a.set(f.u-f.w/2,f.h,face+1.48).applyMatrix4(matrix);
        b.set(f.u+f.w/2,f.h,face+1.48).applyMatrix4(matrix);
      }
      function apply(t){
        position(t);
        point.lerpVectors(a,b,.5);
        if(contents){
          contents.matrix.copy(matrix);contents.matrixWorldNeedsUpdate=true;contents.visible=t>0;
        }
        front.matrixWorld.multiplyMatrices(matrix,box);
        for(const move of bindings[i])move(pose);
        const edge=(n,p,r)=>edges[n]?.(p.x*1000,p.z*1000,r.x*1000,r.z*1000);
        if(!t||f.slide)for(const update of edges)update?.(0,0,0,0);
        else{
          edge(0,a,b);
          if(drawer){
            edge(1,a,new T.Vector3(f.u-f.w/2,f.h,face).applyMatrix4(frame));
            edge(2,b,new T.Vector3(f.u+f.w/2,f.h,face).applyMatrix4(frame));
          }
        }
      }
      function blocked(t){
        if(f.slide)return false;
        const steps=Math.max(1,Math.ceil(Math.abs(t-progress)*18));
        for(let j=1;j<=steps;j++){
          position(progress+(t-progress)*j/steps);
          const dx=b.x-a.x,dz=b.z-a.z,u=eye.position.x-a.x,v=eye.position.z-a.z;
          const k=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)));
          if(Math.hypot(u-dx*k,v-dz*k)<.08)return true;
        }
        return false;
      }
      const [vx,vz,h]=f.view||view;
      const item={
        zh:zh+' · '+f.zh,en:en+' · '+f.en,kind:drawer?'drawer':'cabinet',point,
        view:[[(vx-24)/P,h,(vz-23.5)/P],new T.Vector3(f.u+(f.slide ? f.slide*.48 : (f.hinge||0)*f.w*.17),f.h,face+(drawer?1.48:f.slide?2:f.w*.17)).applyMatrix4(frame).toArray(),17.5],
        get on(){return on},
        get aperture(){return progress*progress*(3-2*progress)},
        set(value){
          if(value!==on&&blocked(Number(value)))return false;
          on=value;return true;
        },
        update(dt){
          const target=Number(on);
          if(target===progress)return false;
          const step=dt/(drawer ? .53 : .69);
          const next=on?Math.min(1,progress+step):Math.max(0,progress-step);
          if(blocked(next)){on=!on;return true}
          apply(next);progress=next;
          return progress!==target;
        }
      };
      apply(0);
      items.push(item);picks.set(front,item);
    }
  }
  return {items,meshes:[...picks.keys()],hit:h=>picks.get(h.object)};
}
