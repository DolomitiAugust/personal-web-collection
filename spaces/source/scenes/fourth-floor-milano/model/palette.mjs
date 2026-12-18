import {makeSurface} from './surface-kit.mjs';

const saturate=x=>Math.max(0,Math.min(1,x));

export function milanoPalette(add,g){
  // Vein cut rather than cross cut. Pockets open along the softer beds.
  // Most are filled flush; only the dark cores disturb the polished face.
  makeSurface(add,g,{name:'Travertino chiaro · vein cut',targets:['marble'],
    seed:8765,size:512,normal:.67,roughness:.67,
    sample(u,v,noise){
      const cloud=noise(u,v,4,6);
      const w=v+.034*cloud+.009*noise(u,v,10)+.0036*noise(u,v,42);
      const bed=1.31*noise(u,w,8,64)+.67*noise(u,w,16,173)+.28*noise(u,w,46,244);
      const stripe=Math.max(0,.48+bed)*(.5+.5*Math.sin(2*Math.PI*(w*39+cloud*1.24)))**4;
      const nest=saturate(.26+.85*stripe+1.48*noise(u,w,15,47));
      const field=noise(u,w,82,146)+.43*noise(u,w,177,216)+.14*noise(u,v,255);
      const pit=saturate((field-.49+.23*nest)*7);
      const pin=saturate((noise(u+.3,v,217,225)-.399)*11);
      const chalk=noise(u,v,37,118),crystal=noise(u,v,201);
      const value=239+16*bed-15*stripe+7*cloud+6*chalk+8*crystal-41*pit-22*pin;
      return [value+3,value,value-2-pit*3,.65+.045*bed-.47*pit-.24*pin+.034*crystal,
              183+46*pit+27*pin+23*chalk-11*bed];
    }
  });

  // Warm microcement. The broad strokes are a compressed trowel edge,
  // the much smaller aggregate contributes to relief rather than colour.
  makeSurface(add,g,{name:'Gesso · burnished microcement',targets:['wall','plaster'],
    seed:194,size:320,normal:.42,roughness:.88,
    sample(u,v,noise){
      const sweep=v+.17*noise(u,v,3),pass=noise(u,sweep,4,8)+.32*noise(u,v,12,18);
      const rim=Math.exp(-(((pass-.11)/.052)**2));
      const powder=noise(u,v,173),sand=noise(u,v,69);
      const value=247+10*pass+3*rim+7*powder+6*sand;
      return [value+.8,value,value-.85,.51+.087*rim+.12*powder+.075*sand,
              228-21*rim-19*pass+17*powder];
    }
  });

  // Short, combed cashmere. A bent two-over-two twill shows through the
  // brushed pile only on the high spots. Leave the curtains on flax voile.
  makeSurface(add,g,{name:'Cashmere · raised twill',seed:584,size:384,
    targets:['sofa','Soot wool','Umber welt','taupe','cushion','fabric'],normal:.58,roughness:.97,
    sample(u,v,noise){
      const drift=noise(u,v,13,17),fuzz=noise(u,v,248,155),nap=noise(u,v,39,202);
      const bias=Math.cos(2*Math.PI*(48*(u+v)+.56*drift+.24*fuzz));
      const fleck=noise(u,v,100,71),tone=noise(u,v,18,18);
      const pile=.24*bias+.84*nap+fuzz+.52*fleck;
      const value=241+14*pile+9*tone;
      return [value+1,value,value-.5,.5+.26*pile,234+22*nap+19*tone+9*bias];
    }
  });

  // Hairlines continue around cylinders along U. Adjacent strokes have
  // slightly different lengths and their normals stay shallow.
  makeSurface(add,g,{name:'Titanio · hairline finish',seed:900,size:256,color:false,
    targets:['aluminium','oxide','brass','Satin nickel','Champagne satin'],normal:.52,roughness:.49,
    sample(u,v,noise){
      const drag=v+.0018*noise(u,v,5,8);
      const draw=noise(u,drag,4,194)+.6*noise(u,drag,16,151);
      const streak=noise(u,v,3,42),dust=noise(u,v,179);
      return [255,255,255,.5+.23*draw+.049*dust,194+70*draw+22*streak+13*dust,247+14*streak];
    }
  });
}
