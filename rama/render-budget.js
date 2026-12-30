// Short windows on overload, long windows for recovery. The two water
// grids and the atmospheric pass share these levels with the WebGL buffer.
const levels=[1,.88,.76,.60];
export function renderBudget(){
  let level,last,count,total,fast;
  function reset(){
    level=0;last=null;count=total=fast=0;
  }
  reset();
  function sample(time,active,delay=0){
    // A background wave, a paused chapter and a long gap between gestures
    // are not evidence of a slow device. Keep the learned level for resume.
    if(!active){
      last=null;count=total=fast=0;
      return 1;
    }
    if(last!==null&&time>last){
      // Discount the deliberate 33 ms timer for rotating the hull.
      const ms=Math.min(120,Math.max(1,time-last-delay));
      total+=ms;count++;
      fast=ms<24?fast+1:0;
      // A single compilation stall cannot change the resolution.
      if(fast>=48&&level>0){
        level--;count=total=fast=0;
      }else if(count>=5&&total/count>54){
        level=Math.min(3,level+2);
        count=total=fast=0;
      }else if(count>=12){
        if(total/count>36){level=Math.min(3,level+1);fast=0;}
        count=total=0;
      }
    }
    last=time;
    return levels[level];
  }
  return {reset,sample};
}

// Preserve CSS-size controls and avoid downscaling already small windows.
export function bufferRatio(width,height,native,quality){
  return Math.min(native,Math.max(native*quality,Math.sqrt(160000/(width*height))));
}
