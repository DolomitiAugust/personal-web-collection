// Start the same image the viewer will select, even if the language script or
// viewer module is still in flight. Offline tours embed their own images.
export function firstPlate(scene,pack) {
  if (scene.offlineViewer || scene.project?.id !== 'fourth-floor' || !scene.rooms?.length) return '';
  const walnut = scene.id === 'walnut-house';
  const key = walnut ? 'walnut' : scene.id.replace(/^fourth-floor-/, '');
  const plates = scene.rooms.flatMap(({day, evening}) => evening ? [day, evening] : [day]);
  const names = plates.map(file => file.replace(/\.webp$/, ''));
  const fallback = walnut ? 'evening' : names[0];
  const aliases = {overview:'cover', family:'living', music:'east', bedrooms:walnut ? 'sw' : 'bay'};
  const initial = pack?.parts.slice(0, 3).map(p=>p.url) ?? [];
  const data = JSON.stringify([names, aliases, fallback, '?v=' + key + '-' + scene.version, initial]).replace(/</g, '\\u003c');
  return `<script>(()=>{
    if(window.HOUSE_FILES)return;
    const [names,aliases,fallback,revision,initial]=${data};
    const key=location.hash.slice(1).replace(/-3d$/,'');
    const name=Object.prototype.hasOwnProperty.call(aliases,key)?aliases[key]:key;
    const src='./'+(names.includes(name)?name:fallback)+'.webp'+revision;
    const link=document.createElement('link');
    link.rel='preload';link.as='image';link.fetchPriority='high';link.href=src;
    document.head.appendChild(link);
    // Leave space for the engine, CSS and plate on HTTP/1.1. Only prefetch
    // on explicit room links, and skip it when the decoded GLB is cached.
    if(initial.length&&location.hash.endsWith('-3d')&&names.includes(name)&&
        typeof DecompressionStream==='function'&&'caches' in window){
      caches.match('./walk.glb'+revision).then(hit=>{
        if(hit||document.readyState!=='loading')return;
        for(const url of initial){
          const part=document.createElement('link');
          part.rel='preload';part.as='fetch';part.crossOrigin='anonymous';part.href=url;
          document.head.appendChild(part);
        }
      }).catch(()=>{});
    }
    // Interactive precedes deferred modules. Keep the img's normal no-CORS mode.
    document.addEventListener('readystatechange',()=>{
      const plate=document.getElementById('plate');
      if(plate&&!plate.hasAttribute('src'))plate.src=src;
    },{once:true});
  })()</script>`;
}
