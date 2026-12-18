// Drawing coordinates, including the height of the finished rugs and tabletops.
export function craft({box,cyl,ball,rod,ring}) {
  const {PI,cos,sin}=Math;
  const rust='#a45937', rye='#bb965c', fern='#486358', pearl='#eee4cd';

  // A clock to the north of the print. Walnut spindles and alternating
  // brass and coloured beads make a legible silhouette from the doorway.
  const dial=(x,r,a)=>[x,302+r*sin(a),81+r*cos(a)];
  const hub=(x,X,r,m)=>rod('Regulator hub',dial(x,0,0),dial(X,0,0),r,m);
  hub(265.45,267.4,4.4,'woodDark');
  hub(267.4,268.2,5.8,'brass');
  hub(268.2,268.5,5.42,pearl);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    rod('Walnut clock spoke',dial(267.79,5.5,a),dial(267.79,13.35,a),.24,'woodDark');
    rod('Turned brass sleeve',dial(267.79,11.6,a),dial(267.79,13.3,a),.42,'brass');
    const d=i%3?2.4:3;
    ball('Lacquer clock bead',...dial(267.79,14.15,a),d,d,d,[rust,rye,'ink',fern][i%4]);
    rod('Printed index',dial(268.57,4.23,a),dial(268.57,4.96,a),.12,'ink');
  }
  for(const [a,r,d,m] of [[-1,7.3,.38,'ink'],[1.05,10.7,.24,'ink'],[2.6,8,.11,rust]]){
    rod('Clock hand',dial(269+d,-1,a),dial(269+d,r,a),d,m);
  }
  hub(268.52,269.71,.67,'brass');

  // Wall brackets support a spun picture light over the print, dining
  // gouache and bedroom pinboard. The diffuser does not emit a new light.
  function pictureLight(x,z,h,w){
    for(const s of [-1,1]){
      const u=z+s*w*.31;
      rod('Bronze rosette',[x,u,h-2],[x+.77,u,h-2],1.17,'brass');
      rod('Gallery bracket',[x+.77,u,h-2],[x+7,u,h+1],.28,'brass');
      rod('Shade hinge',[x+7,u,h+1],[x+7,u,h-.6],.32,'ink');
      rod('Spun end cap',[x+7,z+s*w*.5,h-.6],[x+7,z+s*(w*.5+.55),h-.6],1.01,'woodDark');
    }
    rod('Rolled gallery shade',[x+7,z-w*.5,h-.6],[x+7,z+w*.5,h-.6],.97,'brass');
    box('Opal inset',x+6.31,z,h-1.3,.57,w-1,.51,'enamel',.21);
  }
  pictureLight(265.42,354,108,34);
  pictureLight(482.85,414,108,32);
  pictureLight(264,123.6,98,29);

  // An offset medallion woven into the area in front of the sofa.
  // Keep all of the extra pile below the top of the original border.
  const disc=(x,z,r,m)=>cyl('Wool roundel',x,z,.738,r,.064,m);
  disc(379,406,15.3,'sage');
  disc(397,424,5.4,rye);
  for(let i=0;i<6;i++){
    const x=361+i*3.9;
    box('Rug comb',x,417,.785,1.12,33-i*2.2,.044,i===0?fern:'linen');
  }
  for(const [r,m] of [[18,'linen'],[20,'seam'],[22,'linen']]){
    ring('Raised silk rug outline',379,406,.57,r,.24,m);
  }
  box('Tobacco wool accent',396,386,.743,12,3.2,.07,rust);
  for(let i=0;i<4;i++)box('Flatweave check',329+i*3.6,314,.745,2.5,16,.08,i===3?rye:'seam');

  // Chrome rangefinder resting on the clear north end of the kidney table.
  // The optical axis faces the approach from the corridor.
  const x=361,z=330,y=19.7;
  const body=(name,u,v,h,w,d,t,m,r=.08)=>box(name,x+u,z+v,y+h,w,d,t,m,r);
  body('Rangefinder base',0,0,.19,2.68,7.03,.38,'chrome',.14);
  body('Pebbled camera wrap',0,0,1.88,2.67,7,3.04,'ink',.34);
  body('Satin top plate',0,0,3.7,2.76,7.05,.75,'steel',.18);
  body('Cold shoe',0,-.19,4.16,1.37,1.02,.17,'black');
  for(const dz of [-2.42,2.37]){
    cyl('Wind dial',x,z+dz,y+4.29,.78,.46,'aluminium');
    ring('Dial edging',x,z+dz,y+4.52,.66,.065,'steel');
    cyl('Rewind spindle',x,z+dz,y+4.56,.24,.12,'ink');
    body('Finder window',1.393,dz,3.69,.09,1.05,.5,'screen');
    body('Finder glint',1.45,dz+.25,3.76,.03,.26,.22,'gray',.01);
  }
  body('Enamel mark',1.336,-2.17,2.77,.085,.48,.39,rust);
  const optics=(s,e,r,m)=>rod('Rangefinder barrel',[x+s,z,y+1.91],[x+e,z,y+1.91],r,m);
  for(const spec of [[1.19,1.55,1.52,'chrome'],[1.55,1.8,1.44,'black'],
    [1.8,2.32,1.35,'aluminium'],[2.32,2.43,1.41,'steel'],[2.43,2.94,1.29,'ink'],
    [2.94,3.02,1.3,'chrome'],[3.02,3.09,1.16,'black'],[3.09,3.12,.83,'screen']])optics(...spec);
  for(let i=0;i<16;i++){
    const a=i*PI/8,v=z+1.344*cos(a),h=y+1.91+1.344*sin(a);
    rod('Focus knurl',[x+1.83,v,h],[x+2.29,v,h],.065,'black');
  }
  ball('Coated lens',x+3.1,z,y+1.91,.24,1.49,1.49,'teal');
  ball('Lens catchlight',x+3.186,z-.23,y+2.17,.07,.31,.17,'sage');

  // A walnut table radio between the books and the low footed dish.
  for(const u of [-7,7])for(const v of [-2.2,2.2]){
    cyl('Receiver foot',554+u,321+v,46.6,.72,.7,'ink');
  }
  box('Receiver veneer',554,321,51.93,18.7,7.52,10,'woodTop',.79);
  box('Brass escutcheon',554,324.76,51.93,17.72,.2,8.71,'brass',.09);
  box('Radio linen grille',554,324.91,51.93,17.27,.14,8.23,'oat',.052);
  for(let i=0;i<27;i++){
    box('Speaker louvre',546.21+i*.36,325.038,51.9,.113,.12,7.17,'woodDark',.051);
  }
  box('FM panel',559.35,325.04,53.07,5.14,.23,3.66,'screen',.082);
  for(let i=0;i<11;i++){
    box('Frequency tick',557.21+i*.43,325.19,53.8,.077,.07,i%5?.59:1.16,pearl);
  }
  box('Vermilion needle',560.04,325.23,53.08,.115,.064,3.21,rust);
  for(const u of [-1.47,1.47]){
    rod('Tuning key',[559.35+u,325,49.49],[559.35+u,325.89,49.49],.99,'brass');
    rod('Dial face',[559.35+u,325.88,49.49],[559.35+u,325.99,49.49],.82,'ink');
    box('Calibration index',559.35+u,326.01,49.92,.12,.09,.55,pearl);
  }
  // Lidded enamel carafe and a bent handle on the spare dining setting.
  const carafe=(h,r,t,m,rt=r)=>cyl('Teal carafe',535,439,38+h,r,t,m,rt);
  carafe(.3,3.2,.6,'woodTop');
  carafe(.75,2.48,.3,'steel');
  carafe(4.02,2.85,6.24,'teal',2.19);
  carafe(7.43,2.18,.6,'cream',2.05);
  carafe(7.93,2.18,.4,'woodTop',1.82);
  carafe(8.42,.56,.6,'brass');
  ring('Rolled enamel seam',535,439,39.37,2.79,.14,'steel');
  const handle=[[439+2.15,44.53],[443.59,44.7],[444.22,44.08],[444.01,40.8],[441.58,40.57]];
  for(let i=1;i<handle.length;i++){
    rod('Bent carafe handle',[535,...handle[i-1]],[535,...handle[i]],.35,'woodDark');
  }
  rod('Pouring spout',[535,437,42.15],[535,434.73,45.32],.83,'teal');
  rod('Spout lip',[535,434.73,45.32],[535,434.59,45.52],.84,'cream');

  // The right lounge has a subdued motif echoing the turntable grooves.
  for(const r of [10,11.9,13.8,16,22,23.5,25,28,33,34.5]){
    ring('Sound wave',717,508,.5,r,.3,r===16?'pine':'seam');
  }
  disc(717,508,6,'taupe');
  cyl('Needle hole',717,508,.786,1.1,.032,'cream');
  for(let i=0;i<9;i++){
    box('Woven coda',717+i*2.6,548.5,.741,1.2,5+8*Math.abs(sin(i*.8)),.072,i===2?rye:'seam');
  }

  // An amber perfume bottle and two nested bronze rings at the bay.
  const px=1078.35,pz=577.22;
  cyl('Valet dish',px,pz,26.21,4.47,.42,'ceramic',4.85);
  ring('Porcelain tray rim',px,pz,26.54,4.72,.18,'brass');
  cyl('Amber flacon',px,pz,28.65,2.16,4.48,'ochre',2.1);
  ball('Bottle shoulder',px,pz,30.89,4.2,4.2,1.47,'ochre');
  cyl('Perfume neck',px,pz,31.85,.77,.83,'brass');
  cyl('Carved ebony stopper',px,pz,32.95,1.18,1.44,'ink');
  for(const d of [-1,1])ring('Gilt label rule',px,pz,28.66+d*1.27,2.12,.079,'brass');
  box('Perfume paper label',px-2.12,pz,28.61,.09,1.84,1.66,pearl,.035);
  for(const j of [-1,1])ring('Wedding band',px-3.34,pz+j*.83,26.52,.57,.1,'brass');

  // Two woven borders follow the rug beyond the foot of each bed.
  for(const [cx,cz,span,run] of [[316.9,116.9,94.5,114],[1036.5,521.1,107.5,114]]){
    const sign=cx<500?1:-1;
    for(const j of [0,1])for(const s of [-1,1]){
      box('Twill border',cx+sign*7,cz+s*(span*.5-2-j*1.3),.829,run-6,.51,.063,j?'linen':'seam');
      box('Twill border',cx+sign*7+s*(run*.5-3-j*1.3),cz,.829,.51,span-4,.063,j?'linen':'seam');
    }
  }
}
