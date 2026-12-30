import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js';

// Correlated relief, rolled grain and scuff masks. This sheet follows
// each drum when it turns, even as the head lamp moves independently.
function alloy(){
  const n=512,rnd=randomStream(7213),values=new Uint8ClampedArray(n*n*4);
  const field=new Float32Array(n*n);
  for(const [w,h,gain] of [[64,64,96],[32,32,50],[8,32,35],[4,4,21],[1,8,18]]){
    const cols=n/w,rows=n/h,knots=Float32Array.from({length:cols*rows},()=>rnd()-.5);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=x/w|0,j=y/h|0,k=(i+1)%cols,m=(j+1)%rows;
      let a=x/w-i,b=y/h-j;
      a*=a*(3-2*a);b*=b*(3-2*b);
      field[n*y+x]+=gain*((1-b)*((1-a)*knots[i+j*cols]+a*knots[k+j*cols])+
        b*((1-a)*knots[i+m*cols]+a*knots[k+m*cols]));
    }
  }
  for(let y=0;y<n;y++){
    const line=40*(rnd()-.5);
    for(let x=0;x<n;x++){
      const i=y*n+x,g=(rnd()+rnd()-1)*64;
      values[i*4]=128+field[i]+g*.3;
      values[i*4+1]=128+g+line;
      values[i*4+2]=128+28*(rnd()-.5);
      values[i*4+3]=255;
    }
  }
  for(let i=0;i<860;i++){
    const x=n*rnd(),y=n*rnd(),angle=6.283*rnd(),len=1+53*rnd()**4;
    for(let j=0;j<len;j++){
      const u=(n+x+j*Math.cos(angle))&511,v=(n+y+j*Math.sin(angle))&511;
      const p=(u+v*n)*4;
      values[p]-=21;values[p+1]+=38;values[p+2]-=91;
    }
  }
  const map=new T.DataTexture(new Uint8Array(values.buffer),n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  return map;
}

const vertexShader=`
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 local, pos, normalW, tint, beam;
void main(){
  vec4 v=instanceMatrix*vec4(position,1.);
  local=v.xyz;
  vec4 world=modelMatrix*v;
  normalW=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
  pos=world.xyz;
  beam=(viewMatrix*world).xyz;
  tint=instanceColor;
  gl_Position=projectionMatrix*vec4(beam,1.);
  #include <logdepthbuf_vertex>
}`;
const fragmentShader=`
#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D steel;
uniform float humidity;
uniform vec4 signal;
varying vec3 local, pos, normalW, tint, beam;
void main(){
  #include <logdepthbuf_fragment>
  vec3 n=normalize(normalW)*(gl_FrontFacing?1.:-1.);
  vec3 rel=(cameraPosition-pos)*1000.;
  float d=max(.03,length(rel));
  vec3 viewDir=rel/d;
  vec3 m=vec3((pos.x+25.)*1000.,pos.y*1000.+58.,pos.z*1000.);
  // The profile of the lamplight is fixed to the viewer's helmet.
  float cone=-beam.z/length(beam);
  float torch=(.07+.21*smoothstep(.64,.935,cone)+.74*smoothstep(.87,.994,cone));
  vec3 w=abs(normalize(cross(dFdx(local),dFdy(local))));
  vec2 uv=w.x>w.y&&w.x>w.z?local.zy:(w.y>w.z?local.xz:local.xy);
  vec3 broad=texture2D(steel,uv*.153).rgb-.50;
  vec3 fine=texture2D(steel,uv*1.38).rgb-.50;
  float textureTone=1.+broad.r*.86+fine.r*.56+fine.g*.6;
  // Flush, honed plates catch a narrow highlight on the edge of a join.
  vec2 seam=abs(fract(uv/vec2(2.5,1.82)+.5)-.5)*vec2(2.5,1.82);
  float edge=min(seam.x,seam.y);
  float width=max(.0002,.00059*d);
  float joint=1.-smoothstep(.001,.005+width,edge);
  textureTone*=1.-.8*joint*.006/(.006+width);
  vec3 base=tint*textureTone;
  float rough=clamp(.52+.27*broad.r+.48*fine.g+.28*fine.b,.18,.84);
  float side=dot(n,viewDir);
  float front=max(side,.0);
  float fade=1./(1.+d*d*.034);
  float helmet=torch*fade*(.12+.88*front);
  // Bounce from warm seal lights. The row of recesses on the long
  // passage has no active fixtures. Its only nearby source is the lamp.
  float locks=max(1.-smoothstep(18.,24.,m.x),smoothstep(512.,518.,m.x));
  float exitLight=smoothstep(535.,545.,m.x);
  float cycle=mod(m.x-(m.x>260.?518.:0.)+3.,6.)-3.;
  float nearby=1./(1.+cycle*cycle*1.6);
  float floorMask=max(.0,n.y);
  vec3 rim=vec3(.83,.51,.245)*(nearby+.08)*locks*(.24+.85*floorMask);
  vec3 ambient=mix(vec3(.052,.071,.083),vec3(.104,.14,.16),locks);
  ambient*=.65+.32*n.y;
  vec3 cold=vec3(.84,.94,1.);
  vec3 reflected=reflect(-viewDir,n);
  float streak=pow(max(.0,reflected.y),12.);
  vec3 reflectedGlow=vec3(1.,.71,.43)*locks*streak*(.04+.34*nearby);
  vec3 sunDir=normalize(vec3(21.,14.,-14.));
  if(signal.w>0.)sunDir=normalize(signal.xyz-pos);
  float diffuse=max(0.,dot(sunDir,n));
  vec3 sun=vec3(1.,.79,.56)*exitLight*(.23+1.22*diffuse);
  if(signal.w>=0.)sun=vec3(.72,.85,1.)*exitLight*signal.w*(.13+3.2*diffuse);
  float brushed=pow(front,max(2.,6./rough));
  float rimEdge=pow(1.-front,4.);
  vec3 col=base*(ambient+rim+sun+2.35*helmet*cold);
  col+=reflectedGlow*(1.-rough)+cold*helmet*(.26*brushed+.026)*(1.-rough);
  col+=vec3(.05,.061,.07)*rimEdge*(.23+.62*locks);
  float glare=pow(max(.0,dot(reflected,sunDir)),12./rough);
  col+=glare*sun*(1.-rough);
  if(humidity>0.&&m.x>526.){
    // The damp seal reveals the moving slot in the drum. Beads share
    // local UVs with the metal and catch the reflected window on turn.
    vec2 grid=uv*51.;
    vec3 seed=fract(floor(grid).xyx*vec3(.1031,.1137,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    vec3 drops=fract((seed.xxy+seed.yzz)*seed.zyx);
    vec2 q=(fract(grid)-.27-.46*drops.xy)/(.045+.18*drops.z*drops.z);
    q.y*=.83;
    float wet=humidity*(1.-smoothstep(2.,7.,d));
    float bead=(1.-smoothstep(.7,1.23,dot(q,q)))*wet;
    float catchLight=exp(-7.*dot(q-vec2(.32,.46),q-vec2(.32,.46)));
    col*=1.-.14*wet-.30*bead;
    col+=bead*(1.36*catchLight+.08*pow(max(0.,-q.y),2.))*cold;
    col+=humidity*(.09+.83*exitLight)*vec3(1.,.88,.68)*pow(max(0.,reflected.x),6.);
  }
  if(tint.r>1.)col=tint*(.95+.05*textureTone);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function finish(){
  return new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
    uniforms:{humidity:{value:0},steel:{value:alloy()},signal:{value:new T.Vector4(0,0,0,-1)}}});
}
