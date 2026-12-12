// Twin-track horizontal sliders. Displacement vectors are in metres in the plan frame.
export function sliders({THREE:T,group},w,len,angle,sill,top,wet,b){
 const root=group('WindowsUpper');
 const narrow=w.id==='bay_right'||w.id==='bay_left';
 const facing=/^(upper|left)/.test(w.id)?1:-1;
 const side=w.id==='upper_bed2'||w.id==='upper_bed3'||w.id==='left_bed2'||w.id==='bay_center'||w.id==='south_living'?-facing:facing;
 const toward=/^east_/.test(w.id)?1:side;
 const bottom=sill+.021,wall=.031,h=top-bottom;
 for(const j of [-1,1]){
  b('Outer jamb',j*(len/2-.016),(top+bottom)/2,.032,.114,h,'oxide');
  b('Frame head and sill',0,j<0?bottom+.013:top-.013,len-.064,.113,.026,'oxide');
  for(const k of [-1,1])b('Guide channel',0,j<0?bottom+.031:top-.031,len-.064,.007,.011,'aluminium',k*.026);
  b('Drainage upstand',0,bottom+.031,len-.064,.009,.022,'oxide',j*.051);
 }
 const n=narrow?1:len>3?4:2, opening=len-2*wall,span=opening/n,overlap=.033;
 for(let i=0;i<n;i++){
   const travel=n===1?0:i===0?1:i===n-1&&n===4?-1:0;
   const x0=-opening/2+span*i-(i&&i!==2?overlap/2:0),x1=-opening/2+span*(i+1)+(i===0||i===2?overlap/2:0);
   const width=x1-x0,mid=(x1+x0)/2,z=bottom+.033,hh=h-.066,offset=(narrow?0:travel?.026:-.026)*toward;
   const sash=new T.Group();sash.name=(travel?'SlidingSash_':'ReturnPane_')+w.id+'_'+i;
   root.add(sash);
   if(travel){const delta=travel*(span-.081);sash.userData={travelX:Math.cos(angle)*delta,travelZ:Math.sin(angle)*delta,opening:w.id};}
   const part=(name,x,y,w,d,h,m,dz=0)=>{const p=b(name,x,y,w,d,h,m,offset+dz*toward);sash.add(p);return p};
   for(const j of [-1,1]){
    part('Stile',mid+j*(width/2-.018),z+hh/2,.036,.043,hh,'oxide');
    part('Sash rail',mid,j<0?z+.023:z+hh-.018,width-.072,.043,j<0?.046:.036,'oxide');
    part('Inner glazing bead',mid+j*(width/2-.038),z+hh/2,.006,.02,hh-.081,'aluminium');
    part('Rubber seal',mid,j<0?z+.048:z+hh-.038,width-.073,.022,.005,'recess');
   }
   part('Insulated glazing',mid,z+hh/2+.005,width-.077,.013,hh-.085,wet?'frost':'glass');
   if(travel){
    const grip=mid-travel*(width/2-.019),y=Math.max(sill+.35,1.23);
    part('Flush lock escutcheon',grip,y,.026,.007,.18,'aluminium',.023);
    part('Recessed pull',grip,y,.018,.005,.13,'recess',.027);
    part('Thumb latch',grip,y+.031,.014,.011,.039,'brass',.031);
    part('Meeting hook',mid+travel*(width/2-.005),z+hh/2,.009,.008,hh-.027,'ink',-.024);
    for(const j of [-1,1])part('Cap screw',grip,y+.08*j,.004,.002,.004,'ink',.027);
   }
 }
}
