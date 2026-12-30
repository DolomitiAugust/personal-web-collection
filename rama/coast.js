import {swellShader} from './swell.js?v=25';
import * as T from './vendor/three.module.min.js';

const tau=2*Math.PI, sector=tau/192, m=.001;
let cliffTile;

// Periodic mottling, brushed grain and a few thin runoff streaks. All
// length scales in the shader below are measured on the cliff, in metres.
function grain(){
  let seed=407;
  const n=512, bytes=new Uint8ClampedArray(4*n*n);
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  const cloud=new Float32Array(n*n);
  for(const [w,h,amount] of [[64,64,119],[32,32,76],[8,16,52],[2,32,19],[4,4,26]]){
    const cols=n/w,rows=n/h,knots=Float32Array.from({length:cols*rows},()=>rand()-.5);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=x/w|0,j=y/h|0,k=(i+1)%cols,l=(j+1)%rows;
      let a=x/w-i,b=y/h-j;
      a*=a*(3-2*a);b*=b*(3-2*b);
      cloud[y*n+x]+=amount*((1-b)*((1-a)*knots[i+j*cols]+a*knots[k+j*cols])+
        b*((1-a)*knots[i+l*cols]+a*knots[k+l*cols]));
    }
  }
  for(let x=0;x<n;x++){
    const streak=Math.pow(rand(),13)*.8;
    for(let y=0;y<n;y++){
      const i=n*y+x;
      bytes[4*i]=128+cloud[i];
      bytes[4*i+1]=128+cloud[i]*.46-streak*(cloud[i]*.8+81);
      bytes[4*i+2]=128+(rand()+rand()-1)*94;
      bytes[4*i+3]=255;
    }
  }
  const tile=new T.DataTexture(new Uint8Array(bytes.buffer),n,n);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true;
  tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter;
  tile.needsUpdate=true;
  return tile;
}

// Both vertical walls are unbroken. The south face is almost black, ten
// times as high as the grey-blue northern drop. Reflected light picks up the
// shallows, with mineral traces just above the wet band.
function cliffFinish(sea,angle,north){
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{runup:{value:new T.Vector2()},stone:{value:cliffTile??=grain()},waterRadius:{value:sea},seaLight:{value:-1},
      origin:{value:angle/tau},circumference:{value:tau*north}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 p;
      varying vec2 coord;
      void main(){
        coord=uv;
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 p;
      varying vec2 coord;
      ${swellShader}
      uniform vec2 runup;
      uniform sampler2D stone;
      uniform float waterRadius,origin,circumference,seaLight;
      void main(){
        #include <logdepthbuf_fragment>
        float north=step(p.x,0.);
        vec2 outside=normalize(p.yz);
        float cycles=coord.x;
        float down=coord.y;
        float height=(waterRadius-length(p.yz))*1000.;
        vec3 look=normalize(cameraPosition-p);
        float edge=pow(1.-min(1.,abs(look.x)),3.);
        float key=clamp(.48+dot(outside,vec2(-.35,.41)),0.,1.);
        vec2 uv=vec2(cycles,down);
        vec3 scale=texture2D(stone,uv*vec2(62.,.0018)).rgb-.5;
        vec3 veil=texture2D(stone,uv*vec2(454.,.0049)).rgb-.5;
        // Distort the small bands with broad washes to avoid a tiled grid.
        vec3 drips=texture2D(stone,uv*vec2(7319.,.033)+vec2(veil.r*.37,scale.r)).rgb-.5;
        vec3 metal=texture2D(stone,uv*vec2(28734.,.51)+vec2(veil.r,scale.r*4.)).rgb-.5;
        float pores=texture2D(stone,uv*vec2(143668.,2.73)+drips.rr).b-.5;
        float wet=1.-smoothstep(1.1,7.5,height+veil.r*4.+drips.r*.86);
        float film=1.-smoothstep(.23,.78,abs(height-.83+drips.r*.53+veil.g*1.25));
        float shade=scale.r*.84+veil.g*.61+drips.g*.49+metal.r*.49+pores*.27;
        vec3 alloy=mix(vec3(.021,.022,.024),vec3(.067,.090,.109),north);
        vec3 light=mix(vec3(.62,.78,.92),vec3(1.54,1.32,1.03),key);
        vec3 c=alloy*light*(.74+.31*key+.43*north)*max(.35,1.+shade);
        // Broad reflected sheen along the polished face, fading into
        // diffuse blue-green light just above the still-water line.
        float sheen=smoothstep(.03,.84,height/(500.-450.*north));
        c*=.72+.34*sheen;
        c+=vec3(.047,.079,.102)*edge*(1.+scale.r+drips.r);
        // Keep the atlas palette for the cutaway. In the chamber the
        // reflected band follows the lamps and the retreat of the ice.
        vec3 bounce=seaLight<0.?vec3(.018,.072,.079):vec3(.027,.093,.065)*seaLight;
        c+=bounce*exp(-max(0.,height)*.049)*(.55+veil.r);
        c+=vec3(.122,.106,.077)*film*max(.05,.35+drips.r+veil.g);
        c*=1.-.44*wet;
        // Leave a dark film and a broken glint above each impact. Use the
        // same wave phase as the adjacent vertices and falling droplets.
        if(runup.y>0.&&height<1.2){
          float dist=length(cameraPosition-p)*1000.;
          if(dist<78.){
            float s=(fract(cycles-origin+.5)-.5)*waterRadius*2000.*PI;
            vec4 sea=sampleSwell(vec2(p.x*1000.,s),runup.x,runup.y);
            float line=height-sea.x-.019-.16*sea.w*(.78+drips.r+metal.g);
            float local=(1.-smoothstep(26.,78.,dist))*min(1.,runup.y);
            c*=1.-.36*local*(1.-smoothstep(-.11,.21,line));
            c+=vec3(.105,.140,.128)*local*sea.w*(1.-smoothstep(0.,.048,abs(line)))
                *clamp(.26+3.*pores+metal.g+drips.r,0.,1.);
          }
        }
        c+=vec3(.24,.18,.126)*(.64+metal.b)*(1.-smoothstep(0.,.13,down));
        // Umbra behind the diagonal stair, fading over the wall below it.
        if(north>.5){
          float s=(origin-cycles)*circumference*1000.;
          float h=down-max(s,0.)*.625;
          if(s> -2.4&&s<84.&&h>0.)c*=.27+.73*smoothstep(.19,2.83,h);
        }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

function add(parent,name,geometry,material){
  const mesh=new T.Mesh(geometry,material);
  mesh.name=name;parent.add(mesh);
}

// Chapter 15, shots 24–27: a narrow diagonal stair attached to the
// wall, without a sign or handrail. Continue several steps below water.
// Local coordinates are distance along the cliff, drop, and projection.
function stair(parent,a,x,rise,drop){
  const surface=new T.BufferGeometry(),xyz=[],rgb=[],idx=[];
  const at=(s,d,w)=>{
    const radius=rise+d*m,theta=a-s*m/rise;
    return [x+w*m,radius*Math.cos(theta),radius*Math.sin(theta)];
  };
  const palette=[0x726f66,0x848177,0x646462,0x3c3b3a,0xb8ae99,0x343a3e,0x4a4a48]
    .map(c=>new T.Color(c));
  function face(p,q,r,s,colour){
    const k=xyz.length/3;
    for(const pt of s?[p,q,r,s]:[p,q,r]){
      xyz.push(...pt);
      rgb.push(colour.r,colour.g,colour.b);
    }
    idx.push(k,k+1,k+2);
    if(s)idx.push(k,k+2,k+3);
  }
  const count=Math.round(drop/(.2*m)),pitch=drop/(count*m),run=.32;
  const width=1.6;
  // The last dry step broadens where the raft can lie alongside.
  const pad=(count-2)*run, extra=1.6;
  const bottom=s=>.84+Math.max(s-Math.max(0,Math.min(s-pad,extra)),0)*pitch/run;
  // In each cross-section the outer edge rolls down over two facets.
  const section=(s,d)=>{
    const edge=(w,h)=>at(s,d+h,w);
    return [edge(0,0),edge(.041,0),edge(width-.076,0),edge(width-.019,0),
      edge(width-.006,.005),edge(width,.018),at(s,bottom(s)-.08,width),
      at(s,bottom(s),width-.09),at(s,bottom(s),0)];
  };
  function close(row,end){
    const mid=at(end?(count+12)*run+extra:-2.4,end?(count+12)*pitch+.37:.4,.7);
    for(let j=0;j<row.length;j++){
      const a=row[j],b=row[(j+1)%row.length];
      face(mid,end?b:a,end?a:b,null,palette[5]);
    }
  }
  let prev=section(-2.4,0);
  close(prev,false);
  function to(s,d,material,riser=false){
    const next=section(s,d);
    const paints=[3,material,material,4,1,6,5,3];
    for(let j=0;j<(riser?5:8);j++)
      face(prev[j],next[j],next[j+1],prev[j+1],palette[paints[j]]);
    prev=next;
  }
  to(0,0,1);
  for(let i=0;i<count+12;i++){
    const s=i*run+(i>count-2?extra:0),d=i*pitch;
    const end=s+run+(i===count-2?extra:0);
    to(s+.009,d+.008,4);
    to(s+.009,d+pitch-.009,6,true);
    to(s+.018,d+pitch,3);
    to(end-.022,d+pitch,i%3===1?1:0);
    to(end,d+pitch,2);
  }
  close(prev,true);
  surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  surface.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  surface.setIndex(idx);surface.computeVertexNormals();
  add(parent,'North shore descent',surface,new T.MeshStandardMaterial({
    side:T.DoubleSide,vertexColors:true,metalness:.24,roughness:.53
  }));
}

export function shoreline(parent,data,lo,hi){
  const {sea,projection,landing}=data;
  const north=projection.referenceRadius,water=north+sea.northCliff;
  const angle=landing.x/north, half=sea.width/2;
  const finish=cliffFinish(water,angle,north);
  for(const sign of [-1,1]){
    const drop=sign<0?sea.northCliff:sea.southCliff;
    const face=new T.BufferGeometry(),xyz=[],uv=[],idx=[];
    // Match the additional light-well corners carried by the plains
    // right up to their rims. Keep the submerged skirt below the sea.
    const angles=Array.from({length:1+(hi-lo)*8},(_,i)=>lo+i/8);
    const halfAngle=data.lights.width/(2*(water-drop));
    for(const deg of data.stairs.angles){
      const a=deg*tau/360+data.lights.relativeToStairsX/north;
      for(const edge of [a-halfAngle,a+halfAngle]){
        const i=edge/sector;
        if(lo<i&&i<hi)angles.push(i);
      }
    }
    for(const i of angles.sort((a,b)=>a-b)){
      const a=sector*i,k=xyz.length/3;
      for(const r of [water-drop,water,water+.003]){
        xyz.push(sign*half,r*Math.cos(a),r*Math.sin(a));
        uv.push(a/tau,(r-water+drop)*1000);
      }
      if(k>0)for(const j of [k,k+1]){
        if(sign<0)idx.push(j-3,j-2,j+1,j-3,j+1,j);
        else idx.push(j-3,j+1,j-2,j-3,j,j+1);
      }
    }
    face.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    face.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    face.setIndex(idx);face.computeVertexNormals();
    add(parent,'Seawall',face,finish);
  }
  if(angle>=lo*sector&&angle<hi*sector)
    stair(parent,angle,-half,north,sea.northCliff);
}
