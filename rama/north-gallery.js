// Metres along +X between the outer and inner sets of three locks.
// 07-14 to 07-16 give the length, unlit pockets and groove width.
// The octagonal section and the spacing of the bays are design estimates.
export function gallery(parts){
  const start=18,length=500,middle=start+length/2,pitch=5;
  const run=(mat,y,z,h,w)=>parts.box(mat,middle,y,z,length,h,w);

  // Flush walkway. The metal insets share its top plane, without overlapping
  // faces, raised edges or transverse seams under the visitor's feet.
  run('panel',-2.8,0,.2,3.70);
  run('shell',2.8,0,.2,6.4);
  for(const side of [-1,1]){
    let edge=1.85;
    for(const [mat,width] of [['dark',.036],['alloy',.082],['brass',.014],['shell',1.218]]){
      run(mat,-2.8,side*(edge+width/2),.2,width);
      edge+=width;
    }
    run('dark',2.646,side*.47,.11,.086);
    run('alloy',2.62,side*.547,.16,.068);

    // A solid backing closes the entire side, including all of the
    // recessed machinery. The two tracks are actual cuts in one lining.
    run('dark',0,side*3.25,5.4,.18);
    const wall=(bottom,top)=>run('panel',(bottom+top)/2,side*3.08,top-bottom,.16);
    const slots=side>0?[-1.22,-.61]:[];
    let bottom=-2.7;
    for(const y of slots){
      wall(bottom,y-.005);
      run('dark',y,side*3.054,.010,.032);
      for(const sign of [-1,1])run('alloy',y+sign*.012,side*2.998,.014,.004);
      bottom=y+.005;
    }
    wall(bottom,.13);
    wall(.49,2.7);

    // Three unlit recesses in each bay. Keep an open reveal between the
    // front of the wall at 3 m and the dark inset glass 12 cm behind it.
    for(let i=0;i<length/pitch;i++){
      const x=start+pitch*(i+.5);
      for(const sign of [-1,1]){
        parts.box('panel',x+sign*1.54,.31,side*3.08,1.92,.36,.16);
        parts.box('alloy',x,.31+sign*.161,side*3.076,1.16,.038,.151);
        parts.box('shell',x+sign*.2,.31,side*3.073,.046,.284,.151);
        parts.box('brass',x+sign*.568,.31,side*3.059,.024,.284,.116);
      }
      for(const offset of [-.397,0,.397]){
        parts.box('glass',x+offset,.31,side*3.14,.329,.254,.04);
        parts.box('dark',x+offset,.31,side*3.113,.282,.06,.014);
      }
    }

    // A chamfer's local thickness is measured normal to its face. Positive
    // depth moves towards the void outside the passage, q towards the wall.
    function chamfer(mat,sign,x,span,depth,thickness,q,width){
      const cut=sign>0?1.02:.52;
      const y=2.7-cut/2+(depth-q)*Math.SQRT1_2;
      const z=3-cut/2+(depth+q)*Math.SQRT1_2;
      parts.box(mat,x,sign*y,side*z,span,thickness,width,sign*side*Math.PI/4);
    }
    for(const sign of [-1,1]){
      const width=(sign>0?1.02:.52)*Math.SQRT2;
      chamfer('shell',sign,middle,length,.09,.18,0,width+.08);
      chamfer('dark',sign,middle,length,-.014,.028,0,.118);
      chamfer('alloy',sign,middle,length,-.026,.052,.085,.052);
    }

    // Deep lintels at 25 m intervals, with smaller joints in between.
    // Interrupt the right uprights above and below the continuous tracks.
    for(let i=1;i<length/pitch;i++){
      const x=start+i*pitch,major=i%5===0;
      const span=major?.42:.076,depth=major?.17:.033;
      if(major||side<0){
        const jamb=(low,high)=>parts.box('shell',x,(low+high)/2,side*(3-depth/2),
          span,high-low,depth);
        if(side<0)jamb(-2.19,1.69);
        else {jamb(-2.19,-1.28);jamb(-.55,1.69);}
      }
      chamfer('shell',1,x,span,-depth/2,depth,0,1.46);
      chamfer('shell',-1,x,span,-depth/2,depth,0,.75);
      if(!major)continue;
      parts.box('alloy',x,1.12,side*2.812,.148,.87,.036);
      parts.box('brass',x,.645,side*2.812,.148,.038,.036);
      parts.box('shell',x,2.615,side*1.268,span,.17,1.46);
      chamfer('panel',1,x,.235,-.195,.05,0,1.17);
      chamfer('alloy',1,x,.138,-.232,.024,0,.973);
    }
  }
}
