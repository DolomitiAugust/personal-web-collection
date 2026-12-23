// Interior-only cameras use the same room ids as the map and gallery.
// Resetting a detail view never actuates the door or changes the lighting.
// Stand beside the bench, low table or winter-garden chair.
const windowEyes={B:[684,616,1.48],C:[740,648,1.44],D:[699,634,1.44],E:[720,649,1.44]};
const kitchens={
 A:[[539,534,.86],[517.5,544,.66]],
 B:[[544,534,.89],[517.5,552,.6]],
 C:[[544,542,.87],[517,536,.6]],
 D:[[565,555,.84],[592,541,.61]],
 E:[[540,534,.81],[518,517,.56]]
};
export function addDetailViews(rooms,edition){
 const start=rooms.length;
 rooms.push(
  [8,[454,184,1.16],[436,167,1.01],30,['门锁与执手','Door lock & lever']],
  [4,windowEyes[edition]??[711,634,1.44],[680.5,677.5,1.23],edition==='B'?37:32,['窗扇与锁点','Casement & latch']],
  [8,[443,244,.49],[467,209,.165],28,['门套与踢脚线','Casing & skirting']],
  [8,[402,228,1.34],[416.6,210.5,1.23],39,['墙面开关','Wall switch']],
  [6,...kitchens[edition],28,['橱柜拉手','Cabinet pulls']],
  [9,[82,378,1.41],[104,378,1.20],18,['淋浴五金','Shower fittings']]
 );
 const firstItem=rooms.length;
 const px=([x,y,z])=>[24+x*48.775,23.5+z*48.775,y];
 return {
  start,
  install(items,roomAt){
   rooms.length=firstItem;
   for(const item of items){
    const [from,to,lens]=item.view;
    const id=roomAt(item.point)??roomAt({x:from[0],z:from[2]})??2;
    item.seat=rooms.length;
    rooms.push([id,px(from),px(to),lens,[item.zh,item.en],item]);
   }
  },
  fixture(index){return rooms[index]?.[5]},
  append(picker,t){
   const group=document.createElement('optgroup');
   group.label=t('构造与五金','Construction & hardware');
   for(let i=start;i<firstItem;i++)group.append(new Option(t(...rooms[i][4]),i));
   picker.append(group);
   if(rooms.length>firstItem){
    const objects=document.createElement('optgroup');
    objects.label=t('家具与设备','Furniture & appliances');
    for(let i=firstItem;i<rooms.length;i++)objects.append(new Option(t(...rooms[i][4]),i));
    picker.append(objects);
   }
  },
  camera(index,doors,plan){
   if(index===start){
    const item=doors.items[plan.doors.findIndex(d=>d.id==='90B')];
    if(item&&!item.on)return [8,[448,234,1.16],[461,205,1.02],30];
   }
   return rooms[index];
  }
 };
}
