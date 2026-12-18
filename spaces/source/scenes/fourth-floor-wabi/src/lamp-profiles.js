// In plan units for horizontal coordinates and metres for elevations.
// Each entry describes a receiver such as a scroll, a score or a worktop.
// Its source is measured from the actual diffuser in the packed mesh.
const editions={
 C:{
  shade:0xffdda5,ambient:0xffcc8c,work:0xffe8c5,ceiling:0xffdfb3,
  focus:{
   '玄关脚灯':[784,280,.01,1.16],
   '壁龛灯':[872.6,494,1.24,.86],
   '灶间灯':[504,560,.91,.93],
   '备餐灯':[589,576,.85,1.03],
   '洗衣台灯':[460,567,.89,1.04]
  },
  pendants:{
   '左厅纸灯':[347,393,.38],
   '餐桌纸灯':[545,407,.76],
   '茶室和纸吊灯':[750,553,.36]
  }
 },
 D:{
  shade:0xffe9c7,ambient:0xffd9a9,work:0xfff0d8,ceiling:0xffe5c5,
  focus:{
   '博古架灯':[875,505,1.23,.96],
   '灶间灯':[607,541,.91,.9],
   '备餐灯':[505,584,.87,.92],
   '洗衣台灯':[468,584,.88,.97]
  },
  pendants:{
   '左厅纱灯':[350,360,.43],
   '餐厅圆灯':[551,407,.78],
   '书茶绢灯':[748,588,.76]
  }
 },
 E:{
  shade:0xffd6a0,ambient:0xffc387,work:0xffe6bc,ceiling:0xffdfba,
  focus:{
   '餐柜壁灯':[485.5,410,1.67,.87],
   '藏书柜灯':[860,501,1.26,.93],
   '烟罩灯':[505,549,.93,.91],
   '烘焙台灯':[607,558,.85,.95]
  },
  pendants:{
   '客厅枝形灯':[355,367,.4],
   '餐桌枝形灯':[555,409,.76],
   '冬园吊灯':[748,618,.71]
  }
 }
};

export function fixtureProfile(edition){
 return editions[edition];
}

export function lightSources(profile,px,item,position,power,reach,sourceHeight){
 const {zh}=item;
 const p=position.clone();
 const point=(strength,color=profile.ambient,distance=reach)=>({
  item,p:p.clone(),power:power*strength,color,reach:distance
 });
 const spot=(target,angle,strength,color,distance=reach,penumbra=.81)=>({
  ...point(strength,color,distance),target,angle,penumbra
 });
 const down=(h,angle,strength,color,distance)=>
  spot(p.clone().setY(h),angle,strength,color,distance);

 // Broad overlapping pools land on the floor, including in the corridors.
 // Lower the virtual emitter just below its opaque ceiling trim.
 if(zh.endsWith('吸顶灯')){
  p.y-=.075;
  const narrow=zh.includes('走廊');
  return [down(.02,narrow?.93:1.13,1.74,profile.ceiling,narrow?3.91:4.56)];
 }
 if(zh.startsWith('淋浴灯')){
  p.y-=.045;
  return [down(.08,.86,1.41,profile.work,Math.max(reach,p.y+.63))];
 }
 if(zh.startsWith('洗漱灯')){
  // Place the source on the room side of the mirror, never inside its case.
  const index=Number(zh.split(' ')[1])-1;
  const normals=[[0,1],[-1,0],[-1,0],[0,-1],[0,1]];
  const [x,z]=normals[index];
  p.x+=x*.11;p.z+=z*.11;
  return [point(1.14,profile.work,reach+.24)];
 }
 const focus=profile.focus[zh];
 if(focus){
  const [x,z,h,angle]=focus;
  p.y-=.048;
  const task=/灶间|烟罩|备餐|烘焙|洗衣/.test(zh);
  return [spot(px([x,z,h]),angle,task?1.33:1.21,task?profile.work:profile.ceiling)];
 }
 if(zh==='餐瓷柜灯'){
  // One continuous 1.4 m strip, two overlapping pools on the narrow shelf.
  p.y-=.025;
  return [-1,1].map(side=>{
   const source=spot(px([546+side*17,320,1.22]),1.11,.52,profile.ceiling,.91);
   source.p.x+=side*.35;
   return source;
  });
 }
 if(zh==='琴谱灯'){
  // The tilted score is at the front of the grand, 1.23 m from the lamp.
  return [point(.48),spot(px([751,479,1.1]),.68,1.62,profile.work,2.23)];
 }
 const receiver=profile.pendants[zh];
 if(receiver){
  // A single circuit switches both the diffuse shade and its downward throw.
  // The chandelier stems and candles share the same central fill.
  const fill=point(.52);
  p.y=sourceHeight??p.y-.16;
  return [fill,spot(px(receiver),1.08,1.01,profile.ceiling,reach+.18)];
 }
 if(sourceHeight!=null)p.y=sourceHeight;
 return [point(1.07,/案灯|书桌|妆台|秘书桌|镜旁|洗衣/.test(zh)?profile.work:profile.ambient)];
}
