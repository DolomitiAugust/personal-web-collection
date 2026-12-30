// Shared meridian section in metres. The deck and floor blend into a
// 60-degree straight bank with different fillets at the head and toe.
export function profile(width=100,depth=40){
  const half=width/2, slope=Math.PI/3, top=.38, toe=.68;
  const straight=(depth-(top+toe)*(1-Math.cos(slope)))/Math.sin(slope);
  const foot=half-straight*Math.cos(slope)-(top+toe)*Math.sin(slope);
  const distance=(top+toe)*slope+straight;
  function bank(s){
    if(s<0)return [s,0,0];
    if(s>distance)return [half-foot+s-distance,depth,0];
    if(s<top*slope){
      const a=s/top;
      return [top*Math.sin(a),top*(1-Math.cos(a)),a];
    }
    if(s>distance-toe*slope){
      const a=(distance-s)/toe;
      return [half-foot-toe*Math.sin(a),depth-toe*(1-Math.cos(a)),a];
    }
    const d=s-top*slope;
    return [top*Math.sin(slope)+d*Math.cos(slope),top*(1-Math.cos(slope))+d*Math.sin(slope),slope];
  }
  return {foot,distance,bank,slope,top,toe};
}
