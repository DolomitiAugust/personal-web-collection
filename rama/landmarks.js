import {Vector3} from './vendor/three.module.min.js';

// The map measures distance around the inner cylinder from its seam.
// The scene runs along +X. Keep points in model space until each draw.
export function landmarks(data){
  const {projection,sea,stairs,lights,island,landing,cities}=data;
  const R=projection.referenceRadius,half=projection.length/2;
  const water=R+sea.northCliff,south=water-sea.southCliff;
  const point=(x,a,r)=>new Vector3(x,r*Math.cos(a),r*Math.sin(a));
  const mapped=(id,record,anchor,side,start=id)=>({
    id,anchor,side,start,map:id,title:record.name,note:record.notes,shot:record.shots[0]
  });
  const city=c=>mapped(c.id,c,point(c.z-half,c.x/R,(c.z<half?R:south)-.035),
    ['rome','moscow','london','tokyo'].includes(c.id)?-1:1);
  const lamp=sea.width/2+lights.shoreGap+lights.length/2;
  return [
    {id:'north',title:['北极','North Pole'],start:'north',shot:'04-13',anchor:new Vector3(-25,0,0),side:1,
      note:['北端轴盘旁有三座气闸。从阿尔法穿过五百米长廊，就能俯瞰五圈平台和三道大扶梯。',
        'Three airlocks surround the axial disc. A 500 m corridor leads from Alpha to a view over five terraces and three stairways.']},
    mapped('stairs',stairs,point(-20,Math.PI,R),-1,'descent'),
    mapped('lights',lights,point(lamp,Math.PI+lights.relativeToStairsX/R,south),1,'valley'),
    ...cities.filter(c=>c.z<half).map(city),
    mapped('landing',landing,point(landing.z-half,landing.x/R,R),1,'steps'),
    mapped('sea',sea,point(0,(island.x+7.5)/R,water),-1),
    mapped(island.id,island,point(island.z-half,island.x/R,water-.13),1),
    ...cities.filter(c=>c.z>=half).map(city),
    {id:'south',title:['南极大角','Great Horn'],start:'south',shot:'18-35',anchor:new Vector3(19.5,0,0),side:-1,
      note:['从南极沿中轴伸出的大角长约五公里，周围六根小角向外倾斜。试着沿大角从基座望向针尖。',
        'The Great Horn projects about 5 km along the axis. Six smaller horns lean outwards around it. Trace the central spire from its base to its tip.']}
  ];
}

// Trace the sight line from the landmark outwards through both edges of
// the cut. A ray entering through the barrel or the end casing is blocked.
export function exposed(site,eye){
  if(site.id==='north')return eye.x < -25;
  const {x,y,z}=site.anchor;
  const dx=eye.x-x,dy=eye.y-y,dz=eye.z-z;
  const d=dy*dy+dz*dz, b=y*dy+z*dz;
  if(d<1e-8)return false;
  const inArc=(y,z)=>{
    const angle=Math.atan2(z,y);
    return angle>-Math.PI/96&&angle<53*Math.PI/96;
  };
  if(inArc(y,z)&&y*y+z*z>56)return false; // Removed with the lid.
  for(const radius of [7.55,10]){
    const t=(-b+Math.sqrt(b*b+d*(radius*radius-y*y-z*z)))/d;
    if(!Number.isFinite(t)||t<0||Math.abs(x+t*dx)>20||!inArc(y+t*dy,z+t*dz))return false;
  }
  return true;
}

const priority=['new-york','sea','north','south','lights','paris','rome','moscow','tokyo','stairs','landing'];
const clamp=(x,lo,hi)=>Math.min(Math.max(x,lo),hi);
export function labels(sites,layer,inspect){
  const marks=priority.map(id=>{
    const site=sites.find(s=>s.id===id);
    const button=document.createElement('button');
    button.className='pin';
    button.dataset.site=id;
    button.onclick=()=>inspect(site);
    const name=document.createElement('span'),line=document.createElement('i');
    button.append(name,line);
    layer.append(button);
    return {site,button,name,line};
  });
  const v=new Vector3();
  function translate(){
    for(const m of marks)m.name.textContent=ArchiveLang.t(...m.site.title);
  }
  translate();
  function draw(camera,w,h){
    if(layer.hidden)return;
    const tall=w<h*.94,small=Math.min(w,h)<540;
    const limit=tall||small?6:8;
    const occupied=[];
    const top=h<540?54:Math.max(68,.032*h+52);
    const bottom=h-(h<540?89:Math.max(108,.045*h+85));
    const size=Math.min(w,h);
    for(const {site,button,line} of marks){
      button.hidden=true;
      if(occupied.length>=limit||!exposed(site,camera.position))continue;
      v.copy(site.anchor).project(camera);
      const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
      if(Math.abs(v.z)>1||x<10||x>w-10||y<top||y>bottom)continue;
      const side=site.side;
      const width=Math.max(50,ArchiveLang.current==='zh'?site.title[0].length*16+18:site.title[1].length*8+24);
      // Place text outside the opening. Try a small sideways adjustment
      // before dropping a label on a crowded screen.
      const offset=clamp(size*.21,48,210);
      const destX=tall?x+side*offset:x+side*offset*.22;
      const destY=tall?y+side*offset*.15:y+side*offset;
      for(const shift of [0,-1,1]){
        const cx=clamp(destX+(tall?0:shift*width*.8),width/2+5,w-width/2-5);
        const cy=clamp(destY+(tall?shift*40:0),top+18,bottom-18);
        if((tall?(cx-x)*side-width/2:(cy-y)*side-18)<13)continue;
        if(occupied.some(o=>Math.abs(o.x-cx)<(width+o.width)/2+6&&Math.abs(o.y-cy)<41))continue;
        occupied.push({x:cx,y:cy,width});
        button.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%)';
        line.style.width=Math.hypot(x-cx,y-cy)+'px';
        line.style.transform='rotate('+Math.atan2(y-cy,x-cx)+'rad)';
        button.hidden=false;
        break;
      }
    }
  }
  return {draw,translate};
}
