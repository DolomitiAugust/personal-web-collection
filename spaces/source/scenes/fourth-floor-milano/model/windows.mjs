// Local u follows the CAD centre line. Positive depth is always outdoors.
// Dimensions in metres. Widths are daylight openings between mullions.
export function casements({THREE:T,group,rod,P},w,len,sill,top,wet,out,point,b) {
  const root=group('WindowsUpper'), bay=w.id.startsWith('bay_');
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
    b('Exterior weep slot',s*clear*.33,bottom+.011,.025,.002,.005,'recess',.091);
  }
  b('Weather drip',0,bottom+.004,clear,.026,.008,'aluminium',.103);

  // Each pane has one optical surface to avoid stacked transparency, with
  // physical glazing beads on the room side and exterior compression seals.
  function glazing(put,x,y,width,height) {
    put('Insulated glazing',x,y,width-.012,.016,height-.012,wet?'frost':'glass',.055);
    for(const sign of [-1,1]) {
      const u=x+sign*(width-.009)/2, h=y+sign*(height-.009)/2;
      put('Glazing bead',u,y,.009,.02,height,'aluminium',.038);
      put('Glazing bead',x,h,width-.018,.02,.009,'aluminium',.038);
      put('EPDM gasket',u-sign*.006,y,.005,.018,height-.018,'recess',.056);
      put('EPDM gasket',x,h-sign*.006,width-.017,.018,.005,'recess',.056);
    }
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
    glazing(put,x,y,width-2*stile,h-2*stile);

    // Separate fixed and moving leaves around each pin.
    for(const level of [base+.131,high-.131,...(h>1.2?[y]:[])]) {
      const back=hinge-hand*.015;
      b('Hinge frame leaf',back,level,.03,.011,.087,'oxide',.096);
      line('Hinge pin',hinge,level-.046,pin,hinge,level+.046,pin,.005,'steel');
      for(const s of [-1,1]) {
        line('Hinge knuckle',hinge,level+s*.023,pin,hinge,level+s*.043,pin,.009,'oxide');
      }
      put('Hinge sash leaf',hinge+hand*.017,level,.034,.015,.041,'oxide',.0935);
      bar('Rotating knuckle',hinge,level-.021,pin,hinge,level+.021,pin,.009,'aluminium');
    }
    const grip=x+hand*(width/2-.031), lock=wet?1.61:1.29;
    put('Espagnolette backplate',grip,lock,.029,.009,.086,'aluminium',.0235,.003);
    for(const s of [-1,1]) {
      const z=lock+s*.032;
      bar('Handle fixing',grip,z,.02,grip,z,.017,.0025,'ink');
    }
    bar('Lever boss',grip,lock,.019,grip,lock,.008,.014,'ink');
    bar('Spindle collar',grip,lock,.009,grip,lock,-.001,.0115,'brass');
    bar('Handle stem',grip,lock,0,grip,lock,-.024,.009,'oxide');
    put('Downturned handle',grip,lock-.054,.018,.019,.126,'oxide',-.024,.008);
    put('Handle end cap',grip,lock-.115,.017,.018,.006,'aluminium',-.024,.002);
  }
}
