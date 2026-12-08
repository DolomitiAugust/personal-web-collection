import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const directory = process.argv[2] ? path.resolve(process.argv[2]) : fileURLToPath(new URL('../docs/', import.meta.url));
const modulePath = process.env.PLAYWRIGHT_CORE_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(path.resolve(modulePath)).href : 'playwright-core');
const views = ['空间总览', '中央过道', '左侧书桌', '右侧书桌', '黑帘床尾', '面向阳台', '阳台洗漱区', '卫生间', '走廊侧入口', '阳台回望', '洗手台近看', '俯看布局'];
const prefix = '/spaces/';
const plates = [
  {view:'overview', name:'空间总览', file:'preview.webp', zoom:0},
  {view:'left', name:'左侧书桌', file:'study-left.webp', zoom:2},
  {view:'right', name:'右侧书桌', file:'study-right.webp', zoom:3},
  {view:'bed-end', name:'黑帘床尾', file:'study-bed-end.webp', zoom:0},
  {view:'balcony', name:'阳台洗漱区', file:'study-balcony.webp', zoom:0},
  {view:'balcony-return', name:'阳台回望', file:'study-balcony-return.webp', zoom:0, size:[1008,756]},
  {view:'entrance', name:'走廊侧入口', file:'study-entrance.webp', zoom:0, size:[1008,756]},
];
const plateWidth=1152, plateHeight=632;

async function startServer() {
  const types = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html; charset=utf-8',
    '.webp':'image/webp', '.glb':'model/gltf-binary', '.txt':'text/plain'};
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!pathname.startsWith(prefix) || request.method !== 'GET') {
        response.writeHead(404).end(); return;
      }
      const name = pathname.slice(prefix.length);
      const file = path.resolve(directory, name.endsWith('/') || !name ? name+'index.html' : name);
      const relative = path.relative(directory, file);
      if (relative.startsWith('..') || path.isAbsolute(relative)) {
        response.writeHead(403).end(); return;
      }
      const body = await readFile(file);
      response.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'}).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  return {server, origin:'http://127.0.0.1:' + server.address().port};
}

async function nextPaint(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

// Decode the composited WebGL image. Reading the source canvas after its frame
// is presented can return an empty buffer when preserveDrawingBuffer is false.
async function checkFrame(page, saveImage=false) {
  const png = await page.locator('#model').screenshot({
    type:'png', style:'#stage :not(#model):not(:has(#model)) { visibility: hidden !important; }',
  });
  const result = await page.evaluate(async ({data,saveImage}) => {
    const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([raw], {type:'image/png'}));
    const sample = document.createElement('canvas'); sample.width=48; sample.height=36;
    const ctx = sample.getContext('2d');
    ctx.drawImage(bitmap,bitmap.width*.05,bitmap.height*.05,bitmap.width*.9,bitmap.height*.9,0,0,48,36);
    const pixels = ctx.getImageData(0,0,48,36).data;
    const histogram = new Map();
    for(let i=0;i<pixels.length;i+=4) {
      const key=(pixels[i]>>4)*256+(pixels[i+1]>>4)*16+(pixels[i+2]>>4);
      histogram.set(key,(histogram.get(key) || 0)+1);
    }
    let webp;
    if (saveImage) {
      const full = document.createElement('canvas'); full.width=bitmap.width; full.height=bitmap.height;
      full.getContext('2d').drawImage(bitmap,0,0);
      webp=full.toDataURL('image/webp',.91).split(',')[1];
    }
    bitmap.close();
    return {colors:histogram.size, dominant:Math.max(...histogram.values())/(48*36), sample:sample.toDataURL(), webp};
  }, {data:png.toString('base64'),saveImage});
  assert(result.colors>=8 && result.dominant<.97, 'The model canvas contains too little visible geometry');
  return {hash:createHash('sha256').update(result.sample).digest('hex'), webp:result.webp};
}

async function selectView(page, name) {
  const button = page.locator('#views').getByRole('button',{name,exact:true});
  await button.click();
  await nextPaint(page);
  assert.equal(await button.getAttribute('aria-pressed'),'true');
  assert.equal((await page.locator('#view-name').textContent()).trim(),name);
}

// Capture at a fixed aspect ratio independently of the notebook page layout.
async function renderPlates(page) {
  await page.evaluate(()=>document.body.append(document.querySelector('#stage')));
  await page.addStyleTag({content:`
    #stage { position:fixed!important; inset:0 auto auto 0!important; z-index:9999!important;
      width:${plateWidth}px!important; height:${plateHeight}px!important; min-height:0!important;
      max-width:none!important; max-height:none!important; margin:0!important; padding:0!important;
      border:0!important; border-radius:0!important; box-shadow:none!important; transform:none!important; }
    #stage::before,#stage::after { content:none!important; }
    #model { width:100%!important; height:100%!important; }
  `});
  await nextPaint(page);
  const images=new Map();
  for (const plate of plates) {
    await page.locator('#stage').evaluate((el,[w,h])=>{
      el.style.setProperty('width',w+'px','important');
      el.style.setProperty('height',h+'px','important');
    },plate.size || [plateWidth,plateHeight]);
    await nextPaint(page);
    await page.evaluate(view=>{location.hash=view;},plate.view);
    await page.waitForFunction(name=>document.querySelector('#view-name').textContent===name,plate.name);
    for (let i=0;i<plate.zoom;i++) await page.locator('#zoom-in').evaluate(button=>button.click());
    await nextPaint(page);
    const frame=await checkFrame(page,true);
    const image=Buffer.from(frame.webp,'base64');
    assert(image.toString('ascii',0,4)==='RIFF' && image.toString('ascii',8,12)==='WEBP');
    assert.equal(image.readUInt32LE(4)+8,image.length);
    images.set(plate.file,image);
  }
  return images;
}

async function checkWalking(page) {
  await selectView(page,'中央过道');
  const toggle=page.locator('#walk-toggle');
  await toggle.click(); await nextPaint(page);
  assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  assert(await page.locator('#walk-pad').isVisible());
  const plan=await page.locator('#plan').evaluate(canvas=>canvas.toDataURL());
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(before=>document.querySelector('#plan').toDataURL()!==before,plan,{timeout:12000});
  } finally {
    await page.keyboard.up('w');
  }
  await page.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert(await page.locator('#walk-pad').isHidden());
}

function validateModel(bytes) {
  assert(bytes.length>=28 && bytes.toString('ascii',0,4)==='glTF','Missing GLB header');
  assert.equal(bytes.readUInt32LE(4),2); assert.equal(bytes.readUInt32LE(8),bytes.length);
  const jsonLength = bytes.readUInt32LE(12), binaryAt=20+jsonLength;
  assert.equal(bytes.toString('ascii',16,20),'JSON');
  assert(binaryAt+8<=bytes.length && binaryAt%4===0);
  const data = JSON.parse(bytes.toString('utf8',20,binaryAt));
  const size = bytes.readUInt32LE(binaryAt);
  assert.equal(bytes.readUInt32LE(binaryAt+4),0x004e4942);
  assert.equal(binaryAt+8+size,bytes.length);
  assert.equal(data.asset.version,'2.0');
  assert(data.meshes?.length && data.scenes?.length,'Empty model');
  assert.equal(data.buffers.length,1); assert(!data.buffers[0].uri);
  const logicalSize=data.buffers[0].byteLength;
  assert(logicalSize<=size && size-logicalSize<=3);
  assert(data.materials.some(m=>Number.isInteger(m.pbrMetallicRoughness?.baseColorTexture?.index)),'No textured surface');
  assert(data.images?.length && data.textures?.length,'The exported model has no embedded textures');
  for (const image of data.images) {
    assert(!image.uri && Number.isInteger(image.bufferView),'Texture is external');
    const view=data.bufferViews[image.bufferView], offset=view.byteOffset || 0;
    assert.equal(view.buffer,0);
    assert(view.byteLength>=12 && offset>=0 && offset+view.byteLength<=logicalSize,'Invalid texture bounds');
    const at=binaryAt+8+offset;
    const valid = image.mimeType==='image/png' ? bytes.subarray(at,at+8).equals(Buffer.from('89504e470d0a1a0a','hex'))
      : image.mimeType==='image/jpeg' ? bytes[at]===0xff && bytes[at+1]===0xd8
      : image.mimeType==='image/webp' && bytes.toString('ascii',at,at+4)==='RIFF' && bytes.toString('ascii',at+8,at+12)==='WEBP';
    assert(valid,'Invalid embedded image: '+image.mimeType);
  }
  return data;
}

const {server,origin} = await startServer();
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.CHROME_EXECUTABLE ? {executablePath:process.env.CHROME_EXECUTABLE} : {}),
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  });
  const context=await browser.newContext({
    viewport:{width:1360,height:860}, deviceScaleFactor:1, reducedMotion:'reduce', serviceWorkers:'block',
  });
  const failures=[];
  const pendingImagePaths=new Set(plates.map(p=>prefix+p.file));
  // The page can request gallery art before the first clean build has made it.
  // Only the capture pass gets a placeholder. Verify every published image below.
  let capturing=true;
  const pixel=Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==','base64');
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(capturing && url.origin===origin && pendingImagePaths.has(url.pathname))
      await route.fulfill({status:200,contentType:'image/gif',headers:{'cache-control':'no-store'},body:pixel});
    else if(url.origin===origin || ['data:','blob:'].includes(url.protocol)) await route.continue();
    else { failures.push('External request: '+url.origin); await route.abort(); }
  });
  const page=await context.newPage();
  page.on('pageerror',error=>failures.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error') failures.push(msg.text());});
  page.on('response',r=>{if(r.status()>=400) failures.push(r.status()+' '+r.url());});
  await page.goto(origin+prefix);
  await page.getByRole('heading',{name:'空间建模笔记',exact:true}).waitFor();
  assert.equal(await page.locator('script[src*="viewer.js"]').count(),0,'Catalog should not load a 3D engine');
  await page.getByRole('link',{name:'606 寝室',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,prefix+'scenes/dorm-606/');
  await page.getByRole('link',{name:'返回空间目录',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,prefix);
  for(const [hash,label] of [['#vanity','洗手台近看'],['#left','左侧书桌']]) {
    await page.goto(origin+prefix+hash);
    await page.waitForURL('**/scenes/dorm-606/'+hash);
    await page.waitForFunction(value=>document.querySelector('#view-name')?.textContent===value,label);
  }
  await page.goto(origin+prefix+'?export=1');
  await page.waitForURL('**/scenes/dorm-606/?export=1');
  await page.locator('#stage[data-ready="true"]').waitFor({timeout:60000});
  assert(await page.locator('#fallback').isHidden(),'WebGL fallback is active');
  assert.equal(await page.locator('#views button').count(),views.length);
  const frames=new Set();
  for(const name of views) {
    await selectView(page,name);
    const frame=await checkFrame(page);
    assert(!frames.has(frame.hash),'Two views rendered identically: '+name);
    frames.add(frame.hash);
    console.log('Verified view: '+name);
  }
  for (const [hash,name] of [['bed-end','黑帘床尾'],['left','左侧书桌'],['right','右侧书桌']]) {
    await page.evaluate(h=>{location.hash=h;},hash);
    await page.waitForFunction(label=>document.querySelector('#view-name').textContent===label,name);
  }
  for (const plate of plates.filter(p=>p.view!=='overview')) {
    await selectView(page,'空间总览');
    await page.getByRole('button',{name:'查看'+plate.name,exact:true}).click();
    assert.equal(await page.locator('#view-name').textContent(),plate.name);
    await page.locator('[data-view-link="'+plate.view+'"]').click();
    assert.equal(new URL(page.url()).hash,'#'+plate.view);
    const top=await page.locator('#stage').evaluate(el=>el.getBoundingClientRect().top);
    assert(top>=0 && top<page.viewportSize().height, 'Close-up drawing is outside the viewport');
  }
  await selectView(page,'阳台回望');
  const doorButton=page.locator('#door-toggle');
  assert.equal(await page.locator('#mode-name').textContent(),'阳台视角');
  const closedFrame=await checkFrame(page);
  const closedPlan=await page.locator('#plan').evaluate(c=>c.toDataURL());
  assert.equal(await doorButton.innerText(),'打开玻璃门');
  await doorButton.click(); await nextPaint(page);
  assert.equal(await doorButton.innerText(),'合上玻璃门');
  assert.notEqual((await checkFrame(page)).hash,closedFrame.hash,'Door did not change in the three-dimensional view');
  assert.notEqual(await page.locator('#plan').evaluate(c=>c.toDataURL()),closedPlan,'Plan door did not open');
  await doorButton.click(); await nextPaint(page);
  assert.equal((await checkFrame(page)).hash,closedFrame.hash,'Door failed to return to photographed pose');
  await checkWalking(page);
  const [download]=await Promise.all([
    page.waitForEvent('download',{timeout:90000}), page.evaluate(()=>window.exportDormModel()),
  ]);
  assert.equal(await download.failure(),null);
  assert.equal(download.suggestedFilename(),'dorm-room.glb');
  const model=await readFile(await download.path());
  const gltf=validateModel(model);
  for (const name of ['Grey zippered mesh bed end', 'Ivory zipper piping', 'Upright ribbed grey suitcase', 'Olive coat draped over luggage']) {
    assert(gltf.nodes.some(n=>n.name===name && Number.isInteger(n.mesh)), 'Missing bed-end detail: '+name);
  }
  const chairMesh = gltf.materials.find(m=>m.name==='Left office chair open weave');
  assert(chairMesh?.alphaMode==='BLEND' && chairMesh.doubleSided && chairMesh.pbrMetallicRoughness.baseColorTexture, 'Missing perforated chair back');
  assert(gltf.materials.some(m=>m.name==='Clear reusable bottle' && m.alphaMode==='BLEND'), 'Missing clear bottle on the right desk');
  for(const name of ['Dark horizontal corridor window','Inset stone threshold','Curved corridor door lever',
    'Room plate below corridor window','Undermount oval washbasin']) {
    assert(gltf.nodes.some(n=>n.name===name && Number.isInteger(n.mesh)), 'Missing architectural detail: '+name);
  }
  assert(gltf.nodes.some(n=>n.name==='Slotted aluminium curtain track' && n.children?.length));
  assert(gltf.nodes.some(n=>n.name==='Fixed balcony screen window' && n.children?.length));
  assert(gltf.nodes.some(n=>n.name==='Angled bathroom vent blades' && Number.isInteger(n.mesh)));
  for (const name of ['Upper balcony flyscreen mesh','Central balcony flyscreen mesh','Lower fixed balcony pane',
    'Grey-legged stool supporting wrapped carton','Large cream wash tub with turned lip',
    'Perforated steel tea infuser in screw lid','White toothbrush laid across smoky cup','Corrugated silver hose to floor',
    'Slim mint bottle with rounded cap','Translucent pale green dome cap']) {
    assert(gltf.nodes.some(n=>n.name===name && (Number.isInteger(n.mesh) || n.children?.length)), 'Missing balcony fixture: '+name);
  }
  const curtain=gltf.nodes.find(n=>n.name==='Balcony door curtain');
  assert(curtain && gltf.meshes[curtain.mesh].primitives[0].targets?.length, 'Missing expanding balcony curtain');
  const corridorNodes=['Dark horizontal corridor window','Room plate below corridor window','Curved corridor door lever']
    .map(name=>gltf.nodes.find(n=>n.name===name));
  const position=n=>n.matrix ? n.matrix.slice(12,15) : n.translation;
  const [windowPos,platePos,leverPos]=corridorNodes.map(position);
  assert(windowPos[0]<platePos[0] && platePos[0]<leverPos[0] && platePos[1]<windowPos[1] &&
    platePos[2]<windowPos[2] && windowPos[2]<leverPos[2], 'Exterior window, sign or recess is on the wrong side');
  assert(gltf.materials.some(m=>m.name==='Desk spectacle lenses' && m.alphaMode==='BLEND'));
  const doorNode=gltf.nodes.find(node=>node.name==='Inward-opening bathroom door');
  assert(doorNode?.matrix, 'Missing bathroom door transform');
  const m=doorNode.matrix;
  assert(m[14]>2.65 && m[14]<2.77 && m[12]<-.46, 'Hinge must sit in the outer portion of the balcony');
  assert(m[8]<-.90, 'Bathroom door must swing inward towards negative X');
  const plateImages=await renderPlates(page);
  assert.deepEqual(failures,[],'Frontend or network errors: '+failures.join('; '));
  await Promise.all([
    writeFile(path.join(directory,'dorm-room.glb'),model),
    ...Array.from(plateImages,([file,bytes])=>writeFile(path.join(directory,file),bytes)),
  ]);
  capturing=false;
  for (const {file,size} of plates) {
    const dimensions=await page.evaluate(async src=>{
      const img=new Image();
      img.src=src;
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    },origin+prefix+file+'?check=release');
    assert.deepEqual(dimensions,size || [plateWidth,plateHeight],'Invalid dimensions for '+file);
  }
  assert.deepEqual(failures,[],'Release image request failed: '+failures.join('; '));
  console.log('Verified walking and GLB: '+gltf.meshes.length+' meshes, '+gltf.images.length+' embedded images, '+model.length+' bytes.');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
