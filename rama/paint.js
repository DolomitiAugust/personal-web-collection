// One short-lived module worker. Transfer the finished sheets to Three
// without a second copy of their pixels or a second copy of the renderer.
import {plain,water,armour} from './surfaces.js?v=35';

self.onmessage=({data:{model,section}})=>{
  self.postMessage('painting');
  const maps={plain:plain().transferToImageBitmap()};
  if(section){
    maps.water=water(model).transferToImageBitmap();
    maps.armour=armour().transferToImageBitmap();
  }
  self.postMessage(maps,Object.values(maps));
};
