import plan from '../model/plan.json' with {type:'json'};
import {entryBlocks} from '../model/entry.mjs';
import {wetRoomBarriers} from '../model/bath-plan.mjs';
import {floorBarriers, navigation} from '../../../src/walk-collision.js';

function sofa({polygon, X, Z, mm}) {
  // The fan sofa in family.mjs is an annulus sector, measured from (407,388).
  // Keep both arcs and the angled ends, including the backrest overhang.
  const arc = (radius,i) => {
    const a = -.812 + i*(.812+.758)/16;
    return [X(407-radius*Math.cos(a)), Z(388+radius*Math.sin(a))];
  };
  const outer = Array.from({length:17},(_,i)=>arc(127.5,i));
  const inner = Array.from({length:17},(_,i)=>arc(79,16-i));
  polygon([...outer,...inner],(x,z)=>{
    const dx=X(407)-x,dz=z-Z(388),a=Math.atan2(dz,dx),r=Math.hypot(dx,dz)/mm;
    return a>-.812 && a<.758 && r>79 && r<127.5;
  });
}

export function barriers() {
  const furniture = [
    // Kitchen, service bay, dining table, pulled-in chairs and sideboards.
    [504,560,28,68], [503,599,25,14], [551,626,89,28,Math.atan2(38,70)], [606,533,31,42],
    [588,577,34,40.3], [463,562,30,54],[433,534,20,20], ...entryBlocks,
    [499.2,417,32.6,101],[486,417,6,129],[535.5,417,51,98],[570,417,24.6,25.7],
    [565,386,24.6,25.7,-.276],[565,448,24.6,25.7,.276],[522,318,56.3,23.2],[577,318,52.1,23.2],
    // Full-height pots, paired tables and the lounge chair.
    [355,509,18,18],[853,558,21,21],
    [369,390,42,42],[385,366,25,25],[395,450,36,37,2.68],[291,466,10,15,.49],[464,407,21,130],
    // Listening wall, reading desk, tea island and window banquette.
    [639.5,505,23,84],[639,453,17,16],[639,557,17,16],[751.5,482,38,94],
    [791,485,26,27],[868,477,18,116],[747,645.3,170.2,35.4],
    // Follow the rounded ends of the tea table at the seated camera.
    [747,607,82,36],[700.5,607,11,32],[793.5,607,11,32],
    [723,581,22.1,22.1],[771,581,22.1,22.1],
    // Platform, shelves and the angled-window reading ledge.
    [1029.15,521.1,103.3,101.5],[1076,449.4,21.4,40.6],[1077,576.79,14.6,17.7],
    [899.7,534.3,24.2,102.5],[899.7,642.6,24.2,60.5],[976.4,666.7,90.7,33.8],[1026,648.5,31,27],
    // Dressing, painting, writing and guest rooms.
    [1017,183.76,89.8,98.48],[963.5,224,20.16,19.87],[1070.5,224,20.16,19.87],
    [898.1,142.5,24,95],[922,50.6,51,23],[922,77,22,22],
    [121.2,150,76,99.5],[167.95,190.7,20,20],[233.2,94,27,114],[151,47.5,84,21],[151,70,23,22],
    [318.14,116.9,98.48,76.3],[278,70.15,20,20],[278,163.65,20,20],[335,195,87.5,17],
    [399.5,48.5,84,24],[453.95,83.5,24.5,94],[402,75.6,23,22],
    [170.64,362.5,98.48,71.8],[127,320,21,17],[127,405,21,17],[230,293,58.3,26],
    [210.6,434.2,35,33,.18],[243.2,440.2,20.6,20.6],
    // Vanities, toilets, service panels and fixed glass. Keep all entries open.
    [991,338.6,64,22], [73,221.52,69,23], [534.08,174,18,25], [601.35,197,17,23],
    [972.2,310.71,39.6,22], ...wetRoomBarriers
  ];
  return floorBarriers(plan,furniture,sofa);
}

export const {createNavigation, doorEdge, furnitureEdge, resetDoorEdges} = navigation(barriers);
