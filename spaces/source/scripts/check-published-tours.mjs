// node scripts/check-published-tours.mjs https://example.org/spaces/ [--direct] [--shared]
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

const {values,positionals}=parseArgs({
 allowPositionals:true,options:{direct:{type:'boolean'},shared:{type:'boolean'}}
});
assert.equal(positionals.length,1,'Pass the archive URL ending in /spaces/');
const base=new URL(positionals[0]);
assert(['http:','https:'].includes(base.protocol));
if(!base.pathname.endsWith('/'))base.pathname+='/';
const runner=process.env.PLAYWRIGHT_CORE_MODULE;
const {chromium}=await import(runner?pathToFileURL(runner).href:'playwright-core');
const browser=await chromium.launch({
 executablePath:process.env.CHROME_EXECUTABLE||undefined,
 args:['--enable-unsafe-swiftshader',...(values.direct?['--no-proxy-server']:[])]
});

async function tour(page,id,count,width,height,touch){
 const url=new URL('scenes/'+id+'/?lang=zh#living-3d',base);
 const errors=[];
 const onError=err=>errors.push(err.message);
 const onConsole=message=>{
  if(/Shader Error|WebGL: INVALID|Model preview unavailable/.test(message.text()))errors.push(message.text());
 };
 page.on('pageerror',onError);
 page.on('console',onConsole);
 const press=locator=>touch?locator.tap():locator.click();
 const action=page.locator('#useItem');
 console.log('Opening',id);
 try{
  await page.setViewportSize({width,height});
  const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  assert(response.ok(),id+' HTTP '+response.status());
  await page.waitForFunction(()=>document.getElementById('plate')?.hidden&&
   !document.getElementById('roam').hidden&&!document.getElementById('model').hidden,null,{timeout:90000});
  // Resource Timing includes module preloads and cache hits, not just transferred bytes.
  const engines=await page.evaluate(()=>performance.getEntriesByType('resource')
   .map(r=>r.name).filter(name=>/\/engine-[^/]+\.js$/.test(new URL(name).pathname)));
  const unique=[...new Set(engines)];
  assert.equal(unique.length,1,id+' expected one engine URL, got '+unique.join(', '));
  await press(page.locator('#controlsToggle'));
  await press(page.locator('[data-kind=home]'));
  assert.equal(await page.locator('.fixture').count(),count);
  assert.equal(await page.locator('#options optgroup:last-child option').count(),count);
  assert(await page.locator('#devices').evaluate(el=>el.scrollWidth<=el.clientWidth));
  const washer=page.locator('.fixture[data-fixture=washer]');
  const power=washer.getByRole('switch');
  await press(power);
  assert.equal(await power.getAttribute('aria-checked'),'true');
  await press(washer.locator('button:first-child'));
  assert.equal(await action.getAttribute('aria-pressed'),'true');
  assert.match(await action.innerText(),/洗衣机/);
  await page.selectOption('select[data-language]','en');
  assert.match(await action.innerText(),/Stop.*Washing machine/);
  await press(action);
  assert.equal(await action.getAttribute('aria-pressed'),'false');
  await press(page.locator('#interior'));
  assert(await action.isHidden());
  await press(page.locator('#mode'));
  assert(await page.locator('#model').isHidden());
  assert.deepEqual(errors,[]);
  console.log(id,width+'x'+height,count,'controls OK',unique[0]);
  return unique[0];
 }catch(error){
  console.error('Failed:',url.href,...errors);
  throw error;
 }finally{
  page.off('pageerror',onError);
  page.off('console',onConsole);
 }
}

try{
 // Software rasterization on the hosted runners can take several seconds
 // per frame. Allow the click to wait for a stable target there, and test
 // the default animation policy on desktop machines with a GPU.
 const options=process.env.GITHUB_ACTIONS?{reducedMotion:'reduce'}:{};
 const desktop=await browser.newPage(options);
 desktop.setDefaultTimeout(90000);
 await tour(desktop,'walnut-house',22,1100,740,false);
 await desktop.close();
 // Keep one browser context through C, D and E so common modules can be reused.
 const mobile=await browser.newPage({...options,isMobile:true,hasTouch:true});
 mobile.setDefaultTimeout(90000);
 await tour(mobile,'fourth-floor-milano',21,393,852,true);
 const wabi=await tour(mobile,'fourth-floor-wabi',21,844,390,true);
 const song=await tour(mobile,'fourth-floor-song',22,393,852,true);
 const paris=await tour(mobile,'fourth-floor-paris',16,768,1024,true);
 if(values.shared)assert.deepEqual([song,paris],[wabi,wabi],'C, D and E must share one engine URL');
}finally{
 await browser.close();
}
