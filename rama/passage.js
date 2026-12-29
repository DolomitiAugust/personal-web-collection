import {arrivalDuration} from './inbound.js?v=13';

// The gallery is the only fast part of the walk. Match the speed of
// the two lock banks at both ends, with continuous acceleration.
export const outer=arrivalDuration;
export const gallery=outer+11.25;
export const inner=gallery+20;
export const balcony=inner+11.25;
export const release=balcony+10;
export const end=release+20;
export const stops={1:0,airlock:outer,gallery,exit:balcony,flare:release};
export const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export function ease(t,from,to){
  const u=clamp((t-from)/(to-from),0,1);
  return u*u*(3-2*u);
}
export function station(at){
  if(at<=outer)return 1;
  if(at<gallery){
    // A 1.25 second start from rest. Reach a 1.6 m/s stride.
    const u=at-outer;
    return u<1.25?1+.64*u*u:1.6*u;
  }
  if(at<inner){
    const t=(at-gallery)/20;
    return 18+32*t+468*t*t*t*(10+t*(6*t-15));
  }
  if(at<balcony)return 518+(at-inner)*1.6;
  const dt=clamp(at-balcony,0,10),brake=Math.max(0,dt-8.125);
  return 536+dt*1.6-brake*brake*.8/1.875;
}

// Angles are relative to the local gravity frame. Look along a groove in
// the gallery, then follow the beam up over the bowl as the flare burns.
export function sight(at,still=false){
  if(still)return [0,at<balcony?.035:.018];
  const bay=ease(at,gallery,gallery+2.5)-ease(at,gallery+3.2,gallery+7.7);
  const drum=ease(at,outer+.3,outer+1.9)-ease(at,outer+2.3,outer+4.5);
  const portal=ease(at,balcony-.5,balcony+4.1);
  const signal=at-release;
  const rise=ease(signal,6.95,11.7)-ease(signal,13,17.35);
  return [
    .22*drum+.31*bay+.055*portal+1.365*rise,
    .055-.13*bay-.035*portal+.50*rise-.14*ease(signal,14.6,17.9)
  ];
}
export function passage(at){
  const metres=station(at);
  if(at<gallery||at>=inner&&at<balcony){
    const n=at<gallery?metres:metres-518;
    return {stage:'lock',metres,count:(at<gallery?1:4)+Math.floor(n/6)};
  }
  if(at<inner)return {stage:'gallery',metres};
  if(at<release)return {stage:'exit',metres};
  if(at===release)return {stage:'ready',metres};
  const signal=at-release;
  return {stage:at===end?'dark':signal<5?'flight':'light',signal,metres};
}

// Bound slow frames, and hold at the dark threshold for a real gesture.
export function advance(at,seconds){
  const limit=at<release?release:end;
  return Math.min(at+clamp(seconds,0,.25),limit);
}
