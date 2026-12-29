import * as T from '../vendor/three.module.min.js';
import {hull} from './body.js?v=7';
import {cities} from './cities.js?v=9';
import {polar} from './polar.js?v=7';

// The same two subassemblies are used in the viewer and editable model.
export function blockout(data){
  const vessel=new T.Group(),base=new T.Group(),lid=new T.Group();
  vessel.name='Rama';
  base.name='01 - Longitudinal section';
  lid.name='02 - Removable half';
  vessel.add(base,lid);
  hull(data,base,lid);
  cities(data,base,lid);
  polar(data,base,lid);
  return {vessel,base,lid};
}
