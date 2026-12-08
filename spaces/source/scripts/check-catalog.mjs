import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildArchive } from '../build.mjs';

const runner = process.env.PLAYWRIGHT_CORE_MODULE;
const { chromium } = await import(runner ? pathToFileURL(path.resolve(runner)).href : 'playwright-core');
const prefix = '/spaces/';
const cover = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAAFElEQVR4nGM0SpzIgA0wYRWlkwQArIsBMAedNdsAAAAASUVORK5CYII=', 'base64');
const older = {id:'a-first-study', title:'早期测试空间', date:'2026-09-01', type:'glb'};
const newer = {id:'z-second-study', title:'新增测试空间', date:'2026-11-29'};

function triangleGlb() {
  const points = [-1.3,-.75,0, 1.05,-.60,0, -.38,.95,0];
  const positions = Buffer.alloc(4 * points.length);
  points.forEach((value,i) => positions.writeFloatLE(value, i*4));
  const asset = {
    asset:{version:'2.0'}, scene:0, scenes:[{nodes:[0]}], nodes:[{mesh:0}],
    meshes:[{primitives:[{attributes:{POSITION:0},material:0}]}],
    materials:[{doubleSided:true,emissiveFactor:[.82,.025,.04],
      pbrMetallicRoughness:{baseColorFactor:[.64,.025,.04,1],metallicFactor:0,roughnessFactor:1}}],
    accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-1.3,-.75,0],max:[1.05,.95,0]}],
    bufferViews:[{buffer:0,byteLength:positions.length,target:34962}],
    buffers:[{byteLength:positions.length}],
  };
  const json = Buffer.from(JSON.stringify(asset));
  const padded = Math.ceil(json.length / 4) * 4;
  const bytes = Buffer.alloc(28 + padded + positions.length);
  bytes.write('glTF'); bytes.writeUInt32LE(2,4); bytes.writeUInt32LE(bytes.length,8);
  bytes.writeUInt32LE(padded,12); bytes.write('JSON',16);
  bytes.fill(0x20,20,20+padded); json.copy(bytes,20);
  bytes.writeUInt32LE(positions.length,20+padded); bytes.writeUInt32LE(0x004e4942,24+padded);
  positions.copy(bytes,28+padded);
  return bytes;
}

async function addFixture(scenesDir, record, model) {
  const {id,...fields} = record;
  const dir = path.join(scenesDir,id);
  await mkdir(dir,{recursive:true});
  await Promise.all([
    writeFile(path.join(dir,'scene.json'), JSON.stringify({
      ...fields, category:'测试空间', summary:'用于验证临时档案的交互模型。', cover:'cover.png', model:'model.glb',
    })),
    writeFile(path.join(dir,'model.glb'),model),
    writeFile(path.join(dir,'cover.png'),cover),
  ]);
}

async function serve(directory) {
  const media = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
    '.json':'application/json','.png':'image/png','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
  const server = createServer(async (request,response) => {
    try {
      const name = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
      if (!name.startsWith(prefix)) { response.writeHead(404).end(); return; }
      const full = path.resolve(directory,name.slice(prefix.length));
      const relative = path.relative(directory,full);
      if (relative.startsWith('..') || path.isAbsolute(relative)) { response.writeHead(403).end(); return; }
      const file = (await stat(full)).isDirectory() ? path.join(full,'index.html') : full;
      const data = await readFile(file);
      response.writeHead(200,{'content-type':media[path.extname(file)] || 'application/octet-stream',
        'cache-control':'no-store'}).end(data);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((resolve,reject) => {
    server.once('error',reject); server.listen(0,'127.0.0.1',resolve);
  });
  return {server,base:'http://127.0.0.1:'+server.address().port+prefix};
}

async function entries(page) {
  return page.locator('main a[href]').evaluateAll(links => [...new Set(links.map(link => {
    const path = new URL(link.href).pathname;
    return path.match(/\/scenes\/([^/]+)(?:\/(?:index\.html)?)?$/)?.[1];
  }).filter(Boolean))]);
}

async function fitsScreen(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    'The page extends beyond the viewport');
}

// Sampling the composited frame works with preserveDrawingBuffer disabled.
// Counting only the fixture material also distinguishes the model from the poster.
async function triangleArea(page) {
  const png = await page.locator('#model').screenshot({animations:'disabled'});
  return page.evaluate(async encoded => {
    const bytes = Uint8Array.from(atob(encoded),char => char.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const sample = document.createElement('canvas'); sample.width=144; sample.height=112;
    const ctx = sample.getContext('2d'); ctx.drawImage(image,0,0,144,112); image.close();
    const pixels = ctx.getImageData(0,0,144,112).data;
    let count=0;
    for (let i=0;i<pixels.length;i+=4) {
      if (pixels[i]>95 && pixels[i]-pixels[i+1]>46 && pixels[i]-pixels[i+2]>40) count++;
    }
    return count;
  },png.toString('base64'));
}

async function waitForArea(page,condition,message) {
  const until=Date.now()+8000;
  let count;
  do {
    count=await triangleArea(page);
    if(condition(count)) return count;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  } while(Date.now()<until);
  assert.fail(message+' (last sample: '+count+')');
}

async function checkDetail(page,model) {
  const sheet=page.locator('#model-sheet');
  await sheet.locator('canvas#model').waitFor({state:'visible'});
  await page.locator('#model-sheet[data-state="ready"]').waitFor();
  await fitsScreen(page);
  const initial=await waitForArea(page,count=>count>90,'The WebGL frame does not show the triangle');
  await page.locator('#zoom-in').click();
  await waitForArea(page,count=>count>initial*1.09,'Zoom did not enlarge the rendered triangle');
  await page.locator('#reset-view').click();
  await waitForArea(page,count=>Math.abs(count-initial)<=Math.max(20,initial*.035),'Reset did not restore the initial framing');

  const link=page.locator('a[download]').first();
  const [download]=await Promise.all([page.waitForEvent('download'),link.click()]);
  assert.equal(await download.failure(),null);
  assert.deepEqual(await readFile(await download.path()),model,'Downloaded bytes differ from the source GLB');
  const modelUrl=await link.evaluate(a=>a.href);
  const missing=route=>route.fulfill({status:404,contentType:'text/plain',body:'Missing test model'});
  const sameFile=url=>url.origin===new URL(modelUrl).origin && url.pathname===new URL(modelUrl).pathname;
  await page.route(sameFile,missing);
  await page.reload();
  await page.locator('#model-sheet[data-state="error"]').waitFor();
  assert(await page.locator('#model-poster').isVisible(),'The failure state hides the cover');
  await page.locator('#model-poster').evaluate(async image=>{await image.decode();});
  const status=page.locator('#model-status');
  assert(await status.isVisible() && (await status.textContent()).trim(),'No visible explanation of the load error');
  await page.unroute(sameFile,missing);
}

const scratch=await mkdtemp(path.join(tmpdir(),'spatial-archive-test-'));
const scenesDir=path.join(scratch,'scenes'), outDir=path.join(scratch,'site');
let browser, server;
try {
  const model=triangleGlb();
  await Promise.all([addFixture(scenesDir,older,model),addFixture(scenesDir,newer,model)]);
  await buildArchive({scenesDir,outDir});
  const site=await serve(outDir); server=site.server;
  browser=await chromium.launch({
    ...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{}),
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  });
  const context=await browser.newContext({viewport:{width:1280,height:850},deviceScaleFactor:1,
    reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  const page=await context.newPage(); page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(20000);
  await page.goto(site.base);
  assert.deepEqual(await entries(page),[newer.id,older.id],'The catalog must show both records, newest first');
  await fitsScreen(page);
  const matches=page.locator('main a[href*="/'+newer.id+'/"]');
  await matches.first().click();
  assert.equal(new URL(page.url()).pathname.replace(/index\.html$/,''),prefix+'scenes/'+newer.id+'/');
  await page.getByRole('heading',{name:newer.title,exact:true}).first().waitFor();
  await checkDetail(page,model);
  await page.locator('a.return').click();
  assert.deepEqual(await entries(page),[newer.id,older.id]);

  await page.setViewportSize({width:360,height:780});
  await fitsScreen(page);
  await page.goto(site.base+'scenes/'+older.id+'/');
  await page.locator('#model-sheet[data-state="ready"]').waitFor();
  await fitsScreen(page);
  assert.deepEqual(errors,[]);

  await rm(path.join(scenesDir,older.id),{recursive:true});
  await buildArchive({scenesDir,outDir});
  await page.goto(site.base);
  assert.deepEqual(await entries(page),[newer.id],'Removed record remains in the catalog');
  assert.equal((await context.request.get(site.base+'scenes/'+older.id+'/')).status(),404);
  assert.equal((await context.request.get(site.base+'scenes/'+older.id+'/model.glb')).status(),404);
  await page.goto(site.base+'scenes/'+newer.id+'/');
  await page.locator('#model-sheet[data-state="ready"]').waitFor();
  assert.deepEqual(errors,[]);
  console.log('Verified generic GLB archive: sorting, rendering, framing, download, error poster, narrow layout and stale-record cleanup.');
} finally {
  try {
    if(server) { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
    await browser?.close();
  } finally { await rm(scratch,{recursive:true,force:true}); }
}
