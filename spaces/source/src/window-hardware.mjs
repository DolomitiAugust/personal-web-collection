// Profiles are closed loops of [inset from the opening, depth], in metres.
// Split the four corners and profile faces for crisp mitres at grazing angles.
function extrusion(T,width,height,out,profile) {
  const positions=[],uv=[],indices=[];
  for(let k=0;k<profile.length;k++){
    const [a,z]=profile[k],[b,q]=profile[(k+1)%profile.length];
    for(let j=0;j<4;j++){
      const first=positions.length/3;
      for(const [i,d,v] of [[a,z,0],[b,q,Math.hypot(b-a,q-z)]]) {
        for(const side of [j,(j+1)%4]){
          const x=(side===0||side===3?-1:1)*(width*.5-i),y=(side<2?-1:1)*(height*.5-i);
          positions.push(x,y,d*out);
          uv.push((j%2?y:x)*2,v*2);
        }
      }
      const winding=out>0?[0,2,1,1,2,3]:[1,2,0,3,2,1];
      for(const n of winding)indices.push(first+n);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Backplate, ferrule, grip and exposed glazing bead. Interior fittings vary,
// while the extruded frame, drainage and weather seals remain interchangeable.
const fittings={
  A:['aluminium','chrome','ink','aluminium'],
  B:['oxide','aluminium','aluminium','oxide'],
  C:['oxide','brass','cedar','aluminium'],
  D:['bronze','brass','woodDark','bronze'],
  E:['bronze','gilt','ebony','aluminium'],
};

// Local u follows the CAD centre line. Positive depth is always outdoors.
// Dimensions in metres. Widths are daylight openings between mullions.
export function casements({THREE:T,group,rod,mesh,P,edition},w,len,sill,top,wet,out,point,b) {
  const root=group('WindowsUpper'), bay=w.id.startsWith('bay_');
  const end=point(1,0,0), origin=point(0,0,0);
  const angle=Math.atan2(end[1]-origin[1],end[0]-origin[0]);
  const fixedReturn=bay && w.id!=='bay_center';
  const bottom=sill+.021, jamb=.036, mullion=.046;
  const clear=len-2*jamb, low=bottom+jamb, high=top-jamb;
  const base=bay?1.008:low;
  const line=(name,u,h,d,x,y,z,r,m)=>rod(name,point(u,h,d),point(x,y,z),r*P,m);
  for(const s of [-1,1]) {
    const x=s*(len-jamb)/2, y=s<0?bottom+jamb/2:top-jamb/2;
    b('Thermal break jamb',x,(top+bottom)/2,jamb,.091,top-bottom,'oxide',.045);
    b('Perimeter rail',0,y,clear,.091,jamb,'oxide',.045);
    b('Jamb shadow',x-s*.012,(top+bottom)/2,.004,.004,top-bottom,'ink',-.001);
    const outlet=s*clear*.33;
    b('Exterior weep slot',outlet,bottom+.015,.025,.002,.005,'recess',.091);
    b('Drainage hood',outlet,bottom+.019,.034,.011,.002,'aluminium',.095);
    for(const side of [-1,1])b('Hood cheek',outlet+side*.016,bottom+.015,.002,.009,.006,'aluminium',.094);
    b('Frame stop',x,(top+bottom)/2,.023,.004,top-bottom-.014,'aluminium',-.002);
    b('Frame stop',0,y,clear,.004,.023,'aluminium',-.002);
  }
  b('Weather drip',0,bottom+.004,clear,.026,.008,'aluminium',.103);
  b('Drip edge',0,bottom+.003,clear,.004,.006,'oxide',.117);
  b('Drainage groove',0,bottom+.0083,clear-.018,.003,.0009,'recess',.106);

  // Each pane has one optical surface to avoid stacked transparency, with
  // physical glazing beads on the room side and exterior compression seals.
  function glazing(put,x,y,width,height,move) {
    put('Insulated glazing',x,y,width-.012,.016,height-.012,wet?'frost':'glass',.055);
    function rim(name,finish,profile) {
      const g=extrusion(T,width,height,out,profile);
      const part=mesh(name,g,finish,...point(x,y,0),angle);
      if(move)move(part);
    }
    rim('Glazing bead',fittings[edition][3],
      [[0,.047],[0,.03],[.0025,.027],[.007,.027],[.01,.033],[.01,.047]]);
    rim('Inner seal','ink',[[.01,.047],[.01,.04],[.013,.044],[.013,.047]]);
    rim('EPDM gasket','recess',[[0,.071],[0,.063],[.012,.063],[.012,.066],[.009,.071]]);
    rim('Pressure cap','oxide',[[0,.077],[0,.071],[.009,.071],[.007,.077]]);
  }
  if(bay) {
    const rail=base-mullion;
    b('Bay transom',0,base-mullion/2,clear,.091,mullion,'oxide',.045);
    glazing(b,0,(rail+low)/2,clear,rail-low);
  }
  // Narrow returns are fixed. The largest picture windows have two fixed
  // centre lights, flanked by opposite-handed opening lights.
  const flip=['upper_east','left_bed2','east_bath_2','diagonal_bed1'].includes(w.id);
  const modules=[];
  if(fixedReturn) modules.push([clear,0]);
  else if(len<.82) modules.push([clear,flip?-1:1]);
  else if(len<2) {
    const width=wet?.529:.592;
    modules.push([width,flip?-1:1],[clear-mullion-width,0]);
    if(flip) modules.reverse();
  } else {
    const width=len>3?.64:.565, count=len>3?2:1;
    const span=(clear-2*width-(count+1)*mullion)/count;
    modules.push([width,1]);
    for(let i=0;i<count;i++) modules.push([span,0]);
    modules.push([width,-1]);
  }
  let start=-clear/2;
  for(const [i,[span,hand]] of modules.entries()) {
    const x=start+span/2, y=(base+high)/2, height=high-base;
    start+=span;
    if(i!==modules.length-1) {
      b('Slim mullion',start+mullion/2,y,mullion,.091,height,'oxide',.045);
      start+=mullion;
    }
    if(!hand) {
      glazing(b,x,y,span,height);
      continue;
    }

    // The hinge pin sits just forward of the profile. Reparent the meshes
    // into an unrotated group in world axes, with its origin on the pin.
    const hinge=x-hand*(span/2-.002), pin=.101;
    const [px,pz,ph]=point(hinge,base,pin);
    const sash=new T.Group();
    sash.name='Casement_'+w.id+'_'+i;
    sash.position.set((px-24)/P,ph/P,(pz-23.5)/P);
    // Positive Y rotation turns +X toward -Z in Three.js.
    const openAngle=-hand*out*(wet?45:bay?52:62)*Math.PI/180;
    sash.userData={openAngle,opening:w.id};
    root.add(sash);
    const attach=part=>{
      part.position.sub(sash.position);
      sash.add(part);
    };
    const put=(...args)=>attach(b(...args));
    const bar=(...args)=>attach(line(...args));
    const width=span-.012, h=height-.01, stile=.041;
    for(const s of [-1,1]) {
      const u=x+s*(width-stile)/2, level=y+s*(h-stile)/2;
      put('Sash stile',u,y,stile,.058,h,'oxide',.057);
      put('Sash rail',x,level,width-2*stile,.058,stile,'oxide',.057);
      b('Interior frame rebate',x+s*(span-.012)/2,y,.012,.022,height,'oxide',.011);
      b('Interior frame rebate',x,y+s*(height-.012)/2,span-.024,.022,.012,'oxide',.011);
      b('Perimeter seal',x+s*(span-.018)/2,y,.006,.006,height,'recess',.025);
      b('Perimeter seal',x,y+s*(height-.018)/2,span-.024,.006,.006,'recess',.025);
    }
    glazing(put,x,y,width-2*stile,h-2*stile,attach);

    // Separate fixed and moving leaves around each pin.
    for(const level of [base+.131,high-.131,...(h>1.2?[y]:[])]) {
      const back=hinge-hand*.015;
      b('Hinge frame leaf',back,level,.03,.011,.087,'oxide',.096);
      line('Hinge pin',hinge,level-.046,pin,hinge,level+.046,pin,.005,'steel');
      const fixed=hinge-hand*.020, leaf=hinge+hand*.022;
      line('Frame hinge fixing',fixed,level,.101,fixed,level,.1033,.0034,'steel');
      bar('Sash hinge fixing',leaf,level,.1005,leaf,level,.103,.0034,'steel');
      for(const s of [-1,1]) {
        line('Hinge knuckle',hinge,level+s*.023,pin,hinge,level+s*.043,pin,.009,'oxide');
        line('Pin cap',hinge,level+s*.043,pin,hinge,level+s*.047,pin,.008,'aluminium');
      }
      put('Hinge sash leaf',hinge+hand*.017,level,.034,.015,.041,'oxide',.0935);
      bar('Rotating knuckle',hinge,level-.021,pin,hinge,level+.021,pin,.009,'aluminium');
    }
    const grip=x+hand*(width/2-.031), lock=wet?1.61:1.29;
    const [plate,collar,material]=fittings[edition];
    put('Espagnolette backplate',grip,lock,.029,.009,.086,plate,.0235,.003);
    for(const s of [-1,1]) {
      const z=lock+s*.032;
      bar('Handle fixing',grip,z,.019,grip,z,.017,.0028,collar);
      put('Slotted screw',grip,z,.0039,.0009,.0009,'recess',.01675);
    }
    bar('Lever boss',grip,lock,.019,grip,lock,.008,.014,'ink');
    bar('Spindle collar',grip,lock,.009,grip,lock,-.001,.0115,collar);
    bar('Handle stem',grip,lock,0,grip,lock,-.035,.009,plate);
    // The knuckle throws the usable grip 54 mm clear of the mounting plate.
    if(edition==='B'){
      put('Flat lever',grip,lock-.054,.015,.021,.126,material,-.035,.004);
      put('Inset thumb rest',grip,lock-.026,.008,.0015,.052,plate,-.0455);
      put('Lever heel',grip,lock-.115,.016,.022,.006,plate,-.035,.002);
    }else{
      // Radius and elevation in mm. Close the turned ends at the axis.
      const sections={
        A:[[8,-116],[10,-114],[10,7],[8,9]],
        C:[[6,-118],[9,-115],[11,-91],[10,-36],[9,-15],[10,-6],[10,6],[8,9]],
        D:[[7,-116],[11,-111],[10,-106],[8,-97],[8,-30],[10,-17],[10,6],[7,9]],
        E:[[5,-118],[10,-114],[12,-105],[11,-94],[8,-57],[7,-37],[9,-25],[11,-17],[9,-10],[10,4],[8,9]]
      }[edition];
      const path=sections.map(([r,h])=>new T.Vector2(r/1000,h/1000));
      // Lathe caps use a tiny flat rim under the ferrules to avoid zero-area triangles.
      const body=new T.LatheGeometry(path,edition==='D'?8:16);
      attach(mesh('Turned lever',body,material,...point(grip,lock,-.035)));
      const bottom=lock+path[0].y;
      bar('Lever heel',grip,bottom-.002,-.035,grip,bottom+.003,-.035,
          edition==='E'?.0095:.01,collar);
      bar('Lever crown',grip,lock+.006,-.035,grip,lock+.01,-.035,.0102,collar);
      if(edition!=='A')bar('Lever ferrule',grip,lock-.018,-.035,grip,lock-.013,-.035,.0107,collar);
      if(edition==='E')bar('Porcelain button',grip,lock,-.044,grip,lock,-.047,.006,'porcelain');
    }

    // The closed latch-side reveal is only 6 mm. Flush cams run in the sash
    // edge, with separate recessed keepers on the stationary mullion or jamb.
    const edge=x+hand*width*.5, fixedEdge=x+hand*span*.5;
    put('Lock faceplate',edge,y,.0014,.016,h-.08,'aluminium',.056);
    for(const level of [base+.143,high-.143]){
      b('Strike plate',fixedEdge,level,.0016,.024,.064,'steel',.055);
      b('Keeper pocket',fixedEdge-hand*.00095,level,.0008,.012,.032,'recess',.055);
      bar('Lock roller',edge,level,.056,edge+hand*.00165,level,.056,.005,'steel');
    }
  }
}
