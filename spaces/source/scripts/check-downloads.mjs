// Check the actual files offered by the built catalog in a browser with no
// internet access. Run after building, with the published spaces directory.
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,dirname,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createServer} from 'node:http';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
const runner=process.env.PLAYWRIGHT_CORE_MODULE;
const {chromium}=await import(runner?pathToFileURL(runner).href:'playwright-core');

const root=resolve(process.argv[2]||'docs');
const host=createServer(async(req,res)=>{
 const path=resolve(dirname(root),'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(!path.startsWith(root+sep)&&path!==join(dirname(root),'assets','language.js')){
  res.writeHead(403);res.end();return;
 }
 try{
  const filename=(await stat(path)).isDirectory()?join(path,'index.html'):path;
  const bytes=await readFile(filename);
  const mime={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp'};
  res.writeHead(200,{'Content-Type':mime[filename.split('.').pop()]||'application/octet-stream','Content-Length':bytes.length});
  res.end(bytes);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(done=>host.listen(0,'127.0.0.1',done));
host.unref();
const browser=await chromium.launch({
 executablePath:process.env.CHROME_EXECUTABLE||undefined,
 headless:true,args:['--enable-unsafe-swiftshader']
});
try{
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:900,height:680}});
 const page=await context.newPage();
 const catalog='http://127.0.0.1:'+host.address().port+'/'+root.split(sep).at(-1)+'/index.html?lang=zh';
 const heavy=[];
 page.on('request',request=>{
   if(/\.(?:glb|webp|zip)(?:\?|$)/.test(request.url())&&!request.url().endsWith('/preview.webp'))heavy.push(request.url());
 });
 await page.goto(catalog);
 assert.deepEqual(heavy,[],'Gallery must not load full-size house assets');
 assert.equal(await page.locator('.archive .entry:visible').count(),2);
 assert.equal(await page.locator('.project:visible').count(),0);
 await page.locator('.archive .entry[href*="#fourth-floor"]').click();
 const home=page.locator('[data-project="fourth-floor"]');
 await home.locator('.version:visible img').evaluate(img=>img.decode());
 assert.equal(heavy.length,1,'Load only the selected room');
 assert.match(heavy[0],/\/fourth-floor-paris\/living\.webp/);
 const editions=await home.locator('.style').evaluateAll(nodes=>nodes.map(el=>el.dataset.edition));
 assert.deepEqual(editions.slice(0,5),['A','B','C','D','E']);
 const compare=new URL(await home.locator('.compare:visible').getAttribute('href'),page.url());
 assert(compare.pathname.endsWith('/fourth-floor-paris/compare.html'));
 const pick=edition=>home.locator('[data-edition="'+edition+'"] .pick');
 const selected=()=>home.locator('.version:visible').getAttribute('data-scene');
 for(const edition of editions){
   await pick(edition).click();
   assert.equal(await pick(edition).getAttribute('aria-pressed'),'true');
   assert.equal(await home.locator('.version:visible').count(),1);
   await home.locator('.version:visible img').evaluate(img=>img.decode());
 }
 assert.equal(await selected(),'fourth-floor-paris');
 await home.locator('.filter-toggle').click();
 await home.locator('[data-filter="room"]').selectOption('east');
 await home.locator('[data-time="evening"]').click();
 assert.match(await home.locator('.version:visible .open').getAttribute('href'),/#listening-3d$/);
 await page.reload();
 assert.equal(await selected(),'fourth-floor-paris');
 assert.equal(await home.locator('[data-time=evening]').getAttribute('aria-pressed'),'true');
 await home.locator('.back').click();
 assert.equal(await page.locator('.archive .entry:visible').count(),2);
 await page.goBack();
 await pick('E').waitFor();
 assert.equal(await selected(),'fourth-floor-paris');
 await page.goto(catalog+'&room=plan');
 assert.equal(await home.locator('[data-filter=room]').inputValue(),'plan');
 assert.equal(await home.locator('[data-time=evening]').isDisabled(),true);
 await page.locator('.download-menu').click();
 const [all]=await Promise.all([page.waitForEvent('download'),page.locator('.save-offline.bundle').click()]);
 assert.equal(all.suggestedFilename(),'Fourth-floor-'+editions.join('')+'.zip');
 const zip=unzipSync(await readFile(await all.path()));
 const index=strFromU8(zip['index.html']);
 assert(zip['Compare.html']&&!index.includes('save-offline bundle'));
 assert(zip['E-Paris.html']&&index.includes('E-Paris.html')&&strFromU8(zip['Compare.html']).includes('E-Paris.html'));
 for(const src of index.matchAll(/<img src="\.\/([^"]+)"/g))assert(zip[src[1]],'Missing '+src[1]);
 const links=page.locator('a.save-offline:not(.bundle)');
 assert.equal(await links.count(),editions.length+1);
 for(const button of await links.all()){
  if(!await button.isVisible())await page.locator('.download-menu').click();
  const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);
  const name=download.suggestedFilename();
  console.log('Testing',name);
  if(!name.startsWith('Dorm'))assert(zip[name]&&index.includes(name));
  const local=await download.path();
  const source=resolve(dirname(root),'.'+new URL(await button.evaluate(a=>a.href)).pathname);
  assert((await readFile(local)).equals(await readFile(source)),name+' download mismatch');
  if(process.argv.includes('--packages-only'))continue;
  const copy=await browser.newContext({offline:true,viewport:{width:860,height:610}});
  const p=await copy.newPage(),problems=[];
  p.on('pageerror',e=>problems.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())});
  p.on('console',e=>{if(e.type()==='error'||e.text().includes('Model preview unavailable'))problems.push(e.text().slice(0,180))});
  const start=Date.now();
  // Playwright's temporary download has no extension. Save a named sibling
  // in the same temporary directory, which the context owns and removes.
  const saved=join(dirname(local),name);
  assert.match(name,/^[a-zA-Z0-9-]+\.html$/);
  await download.saveAs(saved);
  await p.goto(pathToFileURL(saved).href);
  const isDorm=name.startsWith('Dorm');
  try{
   await p.waitForSelector(isDorm?'#stage[data-ready]':'#controlsToggle',{timeout:35000});
   const ready=Date.now()-start;
   await p.selectOption('[data-language]','zh');
   if(!isDorm){
    assert.equal(await p.inputValue('#quality'),'smooth');
    await p.click('#controlsToggle');
    for(const kind of ['door','window','light']){
     await p.click('[data-kind='+kind+']');
     const last=p.locator('#switches button').last(),on=await last.getAttribute('aria-checked');
     await last.click();
     await p.waitForFunction(([before])=>document.querySelector('#switches button:last-child').getAttribute('aria-checked')!==before,[on]);
    }
    await p.click('#dismiss');
    await p.selectOption('#period','evening');
    await p.click('#floorMap');
    const labels=p.locator('.mapNames input');
    await labels.uncheck();
    assert(await p.locator('#roomMap[data-unlabelled]').isVisible());
    await p.click('.mapMeasure');
    const ruler=p.locator('#planMeasure');
    assert.match(await ruler.locator('output').textContent(),/3,459 mm/);
    await ruler.locator('select').selectOption('d21EC');
    assert.match(await ruler.locator('output').textContent(),/1,915 mm/);
    await ruler.locator('button').first().click();
    for(const x of [90,180])await ruler.locator('canvas').click({position:{x,y:90}});
    assert.match(await ruler.locator('output').textContent(),/ m$/);
    await p.keyboard.press('Escape');
    await ruler.waitFor({state:'detached'});
    assert(await p.locator('#roomMap[data-unlabelled]').isVisible());
    await labels.check();
    await p.click('[data-place="15"]');
    assert(await p.locator('#roomMap').isHidden());
    await p.click('#floorMap');
    await p.click('[data-place="4"]');
    await p.click('#mode');
    await p.locator('#plate').evaluate(img=>img.decode());
    await p.click('#mode');
    await p.waitForSelector('#model');
   }
   await p.selectOption('[data-language]','en');
   assert.equal(await p.evaluate(()=>document.documentElement.lang),'en');
   console.log(name,(await stat(local)).size,'bytes,',ready,'ms until controls');
  }finally{
   if(problems.length)console.error(name,problems);
   await copy.close();
  }
  assert.deepEqual(problems,[]);
 }
}finally{
 host.close();
 await browser.close();
}
