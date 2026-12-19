import {makeMap} from './floormap.js';
import {createNavigation} from './navigation.js';
import {walkInput} from '../../../src/walk-input.js';

export function setupWalk(options){
  const {eye,canvas,go}=options;
  const move=createNavigation();
  const map=makeMap({eye,canvas,go});
  return walkInput({...options,move,map});
}
