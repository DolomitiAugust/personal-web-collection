import plan from '../model/plan.json' with {type:'json'};
import {floorBarriers, navigation} from '../../../src/walk-collision.js';

export function barriers(layout) {
  return floorBarriers(plan,layout.blocks);
}

export const {createNavigation, doorEdge, furnitureEdge, resetDoorEdges} = navigation(barriers);
