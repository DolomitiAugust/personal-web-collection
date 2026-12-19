import {makeMap} from './floormap.js';
import {createNavigation} from './navigation.js';
import {walkInput} from '../../../src/walk-input.js';

export function setupWalk(options){
  const {eye,canvas,go,layout}=options;
  const move=createNavigation(layout);
  const map=makeMap({eye,canvas,go,labels:layout.mapLabels});
  return walkInput({...options,move,map});
}
