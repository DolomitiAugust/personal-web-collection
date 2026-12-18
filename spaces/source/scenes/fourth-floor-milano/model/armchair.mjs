// A continuous curved shell with raised piping, a turned seat cushion and
 // a recessed swivel. The back drops in height as it wraps around the arms.
 export function sculptureChair(api,frame,soft,x,z,a){
   const {THREE:T,mesh,P}=api,{sin,cos,PI:pi}=Math;
   const fabric=api.mat('fabric').clone();fabric.name='Soot wool';fabric.color.set('#453d39');
   const trim=api.mat('sofa').clone();trim.name='Umber welt';trim.color.set('#6a574d');
   const f=frame(x,z,a),pos=[],uv=[],faces=[],hem=[];
   const put=(name,g,m)=>mesh(name,g,m,x,z,0,a);
   const steps=70;
   let count;
   for(let i=0;i<=steps;i++){
     const t=2*i/steps-1,angle=t*2.237,fall=t*t*(2-t*t),end=t**24;
     const low=8.6+1.26*end,high=40.37-15.91*fall-1.28*end,R=18.6;
     const arc=(r,h)=>[r*sin(angle)/P,h/P,-r*cos(angle)/P];
     const profile=[
       [-.83,low],[.92,low],[1.91,low+.48],[2.39,low+1.57],
       [2.62,low+(high-low)*.49],[2.78,high-2.81],[2.56,high-1.45],
       [1.81,high-.47],[.52,high],[-.78,high-.22],[-1.7,high-1.1],
       [-2.14,high-2.7],[-2.59,low+(high-low)*.51],[-2.69,low+1.8],
       [-2.13,low+.5]
     ];
     count=profile.length;
     for(const [k,[offset,h]] of profile.entries()){
       const r=R+offset*(1-.43*end);
       pos.push(...arc(r,h));uv.push((angle+2.068)*R/28,(h+offset*.55)/28);
       if(i){
         const prev=(i-1)*count,l=prev+k,b=prev+(k+1)%count;
         faces.push(l,b,l+count,b,b+count,l+count);
       }
     }
     hem.push(new T.Vector3(...arc(R+.52*(1-.43*end),high+.015)));
   }
   for(let k=1;k<count-1;k++){
     const end=count*steps;
     faces.push(0,k+1,k,end,end+k,end+k+1);
   }
   const shell=new T.BufferGeometry();
   shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   shell.setIndex(faces);shell.computeVertexNormals();
   put('Continuous upholstered surround',shell,fabric);
   put('Back piping',new T.TubeGeometry(new T.CatmullRomCurve3(hem),78,.125/P,6),trim);
   f.c('Recessed base',0,0,2.44,12.41,3.45,'ink',12.05);
   f.c('Swivel slip ring',0,0,4.34,12.44,.38,'oxide');
   f.c('Sculpted seat shell',0,0,7.12,13.45,5.25,fabric,18.75);
   const profile=[[0,9.74],[13.1,9.74],[15.44,9.88],[16.31,10.7],[16.46,12.39],
     [16.48,15.9],[16.14,17.61],[15.54,18.6],[14.66,19.34],[13.5,19.7],[12.23,19.92],
     [10.6,20.09],[8.16,20.24],[6,20.34],[3.4,20.4],[1.6,20.4],[0,20.39]];
   const cushion=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),68);
   const {position,uv:map}=cushion.attributes;
   for(let i=0;i<position.count;i++){
     // Settle the wool just behind centre, leaving a full rolled front edge.
     const x=position.getX(i)*P,z=position.getZ(i)*P,h=position.getY(i)*P;
     const dip=Math.exp(-((x*x+(z+1.6)**2)/76));
     const gathers=sin(13*Math.atan2(x,z)+.26*z)*Math.exp(-(((Math.hypot(x,z)-13.4)/2.3)**2));
     if(h>17)position.setY(i,(h-1.21*dip+.13*gathers)/P);
     map.setXY(i,position.getX(i)*P/28,(position.getZ(i)+position.getY(i)*.31)*P/28);
   }
   cushion.computeVertexNormals();
   mesh('Circular upholstered seat',cushion,fabric,...f.p(0,1.04,0),a);
   const welt=new T.TorusGeometry(16.46/P,.122/P,6,76);welt.rotateX(pi/2);
   mesh('Seat piping',welt,trim,...f.p(0,1.04,15.12),a);
   soft(f,a,'Crescent lumbar',0,-8.56,24.96,20.8,7.23,11,'cushion',2.77,-.248,0,-.066,1.27);
 }
