'use strict';
const {t}=window.ArchiveLang;
const $=id=>document.getElementById(id);
const audio=$('audio'), sheet=$('sheet'), head=$('head'), seek=$('seek');
const TICK=60/95/8, BAR=32*TICK, END=DATA.score.length*32, HIT=76*32+16;
const cluster=[24,26,27,29,30,31,32,33];
const steps=Array.from(new Set([...DATA.steps,HIT])).sort((a,b)=>a-b);
const names=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const noteName=m=>names[m%12]+(Math.floor(m/12)-1);
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const attrs=(el,data)=>{for(const [key,value] of Object.entries(data))el.setAttribute(key,value)};
const black=m=>[1,3,6,8,10].includes(m%12);
const rows=DATA.layouts.map(layout=>{
  const byNumber=[];
  for(const row of layout)for(const bar of row[2].bars)byNumber[bar.num]={row,bar};
  return byNumber;
});
let duration=221.989, position=BAR, number=2, loop=null, ready=false, frame=0;
let scrubbing=false, resumeAfterScrub=false, pendingSeek=false;
let currentRow=null, currentBar=null, priorNotes='', lastRange='', visibleKeys=new Map(), held=[];
function notify(msg){
  $('notice').textContent=msg;
  $('notice').hidden=!msg;
}
function drawKeys(n,layout) {
  let [first,last]=[21,108];
  if(layout!==0){
    // Keep the same section of the keyboard in view throughout each phrase.
    [first,last]=n<=15?[24,72]:n<=28?[36,79]:n<=41?[24,91]:n<=60?[36,79]:[24,96];
  }
  const range=first+'-'+last;
  if(range===lastRange)return;
  lastRange=range;priorNotes='';
  const fragment=document.createDocumentFragment();
  let whites=0,index=0;
  for(let m=first;m<=last;m++)if(!black(m))whites++;
  visibleKeys.clear();
  for(let m=first;m<=last;m++){
    const key=document.createElement('span'), sharp=black(m);
    key.className='key '+(sharp?'black':'white');
    key.dataset.note=m; key.title=noteName(m);
    key.setAttribute('aria-label',key.title);
    key.style.left=100*(index-(sharp ? .315 : 0))/whites+'%';
    key.style.width=100*(sharp ? .63 : 1)/whites+'%';
    if(!sharp)index++;
    if(m%12===0){
      const label=document.createElement('span');
      label.textContent=key.title;
      key.append(label);
    }
    visibleKeys.set(m,key);fragment.append(key);
  }
  $('keys').classList.toggle('compact',whites>32);
  $('keys').replaceChildren(fragment);
}
function drawRow(row){
  currentRow=row;currentBar=null;priorNotes='';
  const [,svg,meta]=row;
  const top=Math.round(meta.y-(5300-meta.h)/2-150);
  sheet.setAttribute('viewBox',[meta.x-90,top,meta.w+180,5300].join(' '));
  sheet.setAttribute('aria-label',t('第 '+row[0]+' 至 '+meta.bars[meta.bars.length-1].num+' 小节','Bars '+row[0]+'–'+meta.bars[meta.bars.length-1].num));
  $('staff').innerHTML=svg;
  attrs($('highlight'),{y:top+400,height:4870});
  attrs(head,{y1:top+415,y2:top+5255});
  $('bars').innerHTML=meta.bars.map(({num,left,right})=>
    '<text id="label'+num+'" x="'+(left+115)+'" y="'+(top+285)+'">'+num+'</text>').join('');
}
function drawBar(bar){
  currentBar=bar;number=bar.num;
  $('measure').textContent=number;
  $('prev').disabled=number===1;
  $('next').disabled=number===DATA.score.length;
  $('extra').textContent=number===1?t('整小节休止','Full bar rest'):'';
  attrs($('highlight'),{x:bar.left,width:bar.right-bar.left});
  for(const b of currentRow[2].bars){
    const label=$('label'+b.num);
    label.classList.toggle('active',b.num===number);
    label.classList.toggle('looped',!!loop&&b.num>=loop[0]&&b.num<=loop[1]);
  }
}
function showNotes(n,phase,done){
  const hands=DATA.score[n-1],hit=n===77&&phase>=16&&phase<18.4;
  const indices=hands.map(seq=>done?-1:seq.findIndex(e=>phase>=e[0]&&phase<e[0]+e[1]));
  const hash=[n,...indices,hit].join('/');
  if(priorNotes===hash)return;
  priorNotes=hash;
  const [right,left]=hands.map((seq,h)=>indices[h]===-1?[]:seq[indices[h]][2]);
  const low=hit?cluster:left;
  $('rightNotes').textContent=right.map(noteName).join('  ')||'—';
  $('leftNotes').textContent=hit?t('低音音簇','Bass cluster'):low.map(noteName).join('  ')||'—';
  for(const e of $('staff').querySelectorAll('.L,.R'))e.classList.remove('R','L');
  for(const [h,pitches] of [right,left].entries()){
    if(!pitches.length)continue;
    const el=$('e'+n+'h'+(h+1)+'i'+indices[h]);
    if(el)el.classList.add(h===0?'R':'L');
  }
  for(const m of held)visibleKeys.get(m)?.classList.remove('L','R','LR');
  held=[...new Set([...low,...right])];
  for(const m of held)visibleKeys.get(m)?.classList.add(low.includes(m)?right.includes(m)?'LR':'L':'R');
}
function render(time){
  position=clamp(time,0,duration);
  const q=(position+.00002)/TICK, bounded=Math.min(q,END-.00001);
  const n=Math.floor(bounded/32)+1, phase=bounded%32;
  const landscape=innerHeight<=560&&innerWidth>innerHeight;
  const layout=landscape?0:innerWidth<=620?2:innerWidth<=900?1:0;
  const {row,bar}=rows[layout][n];
  if(row!==currentRow)drawRow(row);
  if(bar!==currentBar)drawBar(bar);
  drawKeys(n,innerWidth<=900?1:0);
  showNotes(n,phase,q>=END);
  const b=bar.beats, j=b.findIndex(item=>item[0]>phase);
  const [t,x]=b[j-1], [t2,x2]=b[j];
  const cursor=x+(x2-x)*(phase-t)/(t2-t);
  attrs(head,{x1:cursor,x2:cursor,visibility:q>=END?'hidden':'visible'});
  if(!scrubbing)seek.value=position;
  seek.style.setProperty('--pct',position/duration*100+'%');
  $('time').textContent=clock(position>=duration-.01?Math.round(duration):position);
  $('back').disabled=q<=steps[0]+.003;
  $('forward').disabled=q>=steps[steps.length-1]-.003;
}
const SoundContext=window.AudioContext||window.webkitAudioContext;
let sampleRequest;
function getSamples(){
  if(!sampleRequest){
    sampleRequest=fetch('./piano.json').then(response=>{
      if(!response.ok)throw Error('Missing samples');
      return response.json();
    }).catch(error=>{sampleRequest=null;throw error});
  }
  return sampleRequest;
}
let context,previewVoices=[],token=0,excerpt=null,excerptTimer=0;
const cache=new Map();
function quiet(){
  token++;
  if(excerpt){
    clearTimeout(excerptTimer);
    excerpt.pause();
  }
  for(const {gain,source} of previewVoices){
    gain.gain.cancelScheduledValues(context.currentTime);
    gain.gain.setTargetAtTime(0,context.currentTime,.012);
    source.stop(context.currentTime+.06);
  }
  previewVoices=[];
}
async function preview(pitches,atScore=false){
  quiet();
  if(!pitches.length)return;
  const generation=token;
  try{
    if(!SoundContext&&atScore&&ready){
      if(!excerpt)excerpt=new Audio(audio.currentSrc);
      const next=steps.find(t=>t>position/TICK+.01);
      const span=clamp((next||END)*TICK-position,.07,.68);
      excerpt.currentTime=position;
      await excerpt.play();
      if(generation===token)excerptTimer=setTimeout(()=>excerpt.pause(),span*1000);
      return;
    }
    if(!SoundContext){notify(t('此浏览器不支持单键试听。可用 Chrome 或 Edge 打开。','This browser cannot preview individual keys. Try Chrome or Edge.'));return}
    if(!context)context=new SoundContext();
    if(context.state!=='running')await context.resume();
    const BANK=await getSamples();
    if(generation!==token)return;
    const samples=await Promise.all(pitches.map(async m=>{
      const root=3*Math.round(m/3);
      if(!cache.has(root)){
        const bytes=Uint8Array.from(atob(BANK[root]),c=>c.charCodeAt(0));
        cache.set(root,context.decodeAudioData(bytes.buffer));
      }
      return [await cache.get(root),Math.pow(2,(m-root)/12)];
    }));
    if(generation!==token)return;
    const t=context.currentTime+.008;
    for(const [buffer,rate] of samples){
      const source=context.createBufferSource(), gain=context.createGain();
      source.buffer=buffer;source.playbackRate.value=rate;
      gain.gain.setValueAtTime(.54/Math.sqrt(pitches.length),t);
      gain.gain.setTargetAtTime(0,t+.68,.13);
      source.connect(gain).connect(context.destination);
      source.start(t);source.stop(t+1.5);
      previewVoices.push({gain,source});
    }
  }catch(err){notify(t('当前浏览器无法试听单音。可用播放键听整曲。','Key preview is unavailable. Use Play to hear the recording.'))}
}
$('keys').addEventListener('pointerdown',e=>{
  const key=e.target.closest('.key');
  if(!key||e.button!==0)return;
  if(!audio.paused)audio.pause();
  key.classList.add('pressed');
  window.setTimeout(()=>key.classList.remove('pressed'),320);
  preview([+key.dataset.note]);
});
function setLoop(pair){
  loop=pair;
  $('loop').setAttribute('aria-pressed',String(!!pair));
  $('rangeText').textContent=!pair?t('循环','Loop'):pair[0]===pair[1]?t('第 '+pair[0]+' 小节','Bar '+pair[0]):pair.join('–');
  if(currentBar)drawBar(currentBar);
}
function move(time,sound=false){
  quiet();
  const target=clamp(time,0,duration);
  if(loop&&(target<(loop[0]-1)*BAR-.0001||target>=loop[1]*BAR))setLoop(null);
  render(target);
  const playing=!audio.paused;
  if(useLocalTrack()){
    if(playing)play();
  }else if(ready&&(playing||localTrack)){
    pendingSeek=false;
    audio.currentTime=target;
  }else{
    // Paused previews use samples. Defer remote seeks until playback.
    pendingSeek=true;
  }
  if(sound&&!playing)preview(held,true);
}
function sync(){
  if(!ready||scrubbing||pendingSeek||audio.seeking)return;
  const time=audio.currentTime;
  if(loop&&!audio.paused&&time>=loop[1]*BAR){
    audio.currentTime=(loop[0]-1)*BAR;
    render((loop[0]-1)*BAR);
  }else render(time);
}
function animate(){
  frame=0;sync();
  if(!audio.paused)frame=requestAnimationFrame(animate);
}
function play(){
  quiet();
  notify('');
  if(position>=duration-.015)move(loop?(loop[0]-1)*BAR:BAR);
  useLocalTrack();
  if(ready&&pendingSeek){
    pendingSeek=false;
    audio.currentTime=position;
  }
  audio.playbackRate=+$('rate').value;
  audio.play().catch(e=>{if(e.name!=='AbortError')notify(t('录音暂时无法播放，请检查网络后重试。','Playback failed. Check your connection and try again.'))});
}
function toggle(){if(audio.paused)play();else audio.pause()}
function playState(){
  const running=!audio.paused;
  $('play').classList.toggle('playing',running);
  $('play').setAttribute('aria-label',running?t('暂停','Pause'):t('播放','Play'));
  if(frame)cancelAnimationFrame(frame);
  if(running)frame=requestAnimationFrame(animate);
  else sync();
}
// Keep streaming available for early playback. Once the full MP3 is cached,
// jumps can use the local copy without fetching another byte range.
const recording=audio.src;
let localTrack='', downloading=false, needsLocalTrack=false;
function useLocalTrack(){
  if(!localTrack||audio.src===localTrack)return false;
  ready=false;
  audio.src=localTrack;
  audio.preload='auto';
  audio.load();
  return true;
}
async function warmTrack(){
  if(localTrack||downloading)return;
  downloading=true;
  try{
    const url=new URL(recording);
    // Keep a play request from waiting on this in-flight download.
    url.searchParams.set('full','1');
    const response=await fetch(url,{priority:'low'});
    if(response.status!==200)throw Error('Incomplete recording');
    const blob=await response.blob();
    if(!blob.size)throw Error('Empty recording');
    localTrack=URL.createObjectURL(blob);
    // Do not interrupt normal playback. The next jump will switch sources.
    if(audio.paused||needsLocalTrack){
      const resume=!audio.paused;
      useLocalTrack();
      if(resume)play();
    }
  }catch{
    if(needsLocalTrack){
      notify(t('录音未加载完成，请刷新页面重试。','The recording could not load. Refresh the page to try again.'));
    }else if(!ready&&audio.paused){
      audio.preload='metadata';
    }
  }finally{downloading=false}
}
function init(){
  if(ready||audio.readyState<1||!Number.isFinite(audio.duration))return;
  if(audio.src===recording&&recording.startsWith('http')&&audio.seekable.length&&audio.seekable.end(0)===0){
    needsLocalTrack=true;
    warmTrack();
    return;
  }
  ready=true;duration=audio.duration;
  $('total').textContent=clock(Math.round(duration));seek.max=duration;
  if(!scrubbing){
    pendingSeek=false;
    if(position>0)audio.currentTime=position;
    render(position);
  }
}
function step(dir){
  if(!audio.paused)audio.pause();
  const q=position/TICK;
  let dest;
  if(dir>0)dest=steps.find(t=>t>q+.003);
  else for(let j=steps.length-1;j>=0;j--){if(steps[j]<q-.003){dest=steps[j];break}}
  if(dest!==undefined)move(dest*TICK,true);
}
audio.addEventListener('loadedmetadata',init);
audio.addEventListener('canplay',init);
audio.addEventListener('play',playState);
audio.addEventListener('pause',playState);
audio.addEventListener('seeked',sync);
audio.addEventListener('timeupdate',sync);
audio.addEventListener('ended',()=>{
  if(loop){move((loop[0]-1)*BAR);play()}
  else playState();
});
audio.addEventListener('error',()=>notify(t('暂时无法加载钢琴录音，请检查网络后重新打开。','Could not load the recording. Check your connection and try again.')));
audio.preservesPitch=true;
$('play').onclick=toggle;
$('back').onclick=()=>step(-1);
$('forward').onclick=()=>step(1);
$('prev').onclick=()=>move((number-2)*BAR);
$('next').onclick=()=>move(number*BAR);
$('rate').onchange=()=>{
  audio.playbackRate=+$('rate').value;
  $('bpm').textContent=+(95*audio.playbackRate).toFixed(1)+' BPM';
};
// Preview the score and keys while dragging. Seek the recording only on release.
seek.oninput=()=>{
  if(!scrubbing){
    scrubbing=true;
    resumeAfterScrub=!audio.paused;
    audio.pause();
    quiet();
  }
  // The slider rounds to milliseconds; keep exact bar starts on the right side of the barline.
  const time=+seek.value, barStart=Math.round(time/BAR)*BAR;
  render(Math.abs(time-barStart)<=.0005?barStart:time);
};
function finishScrub(){
  if(!scrubbing)return;
  scrubbing=false;
  move(position);
  if(resumeAfterScrub)play();
}
for(const event of ['change','pointerup','pointercancel','blur']){
  seek.addEventListener(event,finishScrub);
}
sheet.addEventListener('click',e=>{
  const target=e.target.closest('[id^="e"]');
  const match=target?.id.match(/^e(\d+)h([12])i(\d+)$/);
  if(match){
    const [,n,h,i]=match;
    const event=DATA.score[n-1][h-1][i];
    move(((n-1)*32+event[0])*TICK,event[2].length>0);
    return;
  }
  const p=sheet.createSVGPoint();
  p.x=e.clientX;p.y=e.clientY;
  const {x,y}=p.matrixTransform(sheet.getScreenCTM().inverse());
  const bars=currentRow[2].bars;
  const bar=bars.find(b=>x<b.right)||bars[bars.length-1];
  if(y>sheet.viewBox.baseVal.y+365&&x>=bar.left){
    const near=bar.beats.slice(0,-1).reduce((a,b)=>Math.abs(x-b[1])<Math.abs(x-a[1])?b:a);
    if(Math.abs(x-near[1])*sheet.getScreenCTM().a<=12){
      move(((bar.num-1)*32+near[0])*TICK,true);
      return;
    }
  }
  move((bar.num-1)*BAR,true);
});
$('lineBar').onclick=()=>{
  $('jumpTo').value=number;
  $('jump').showModal();$('jumpTo').focus();$('jumpTo').select();
};
$('goto').onsubmit=e=>{
  e.preventDefault();
  $('jump').close();
  move((+$('jumpTo').value-1)*BAR);
};
$('loop').onclick=()=>{
  $('from').value=loop?loop[0]:number;
  $('to').value=loop?loop[1]:number;
  $('to').setCustomValidity('');
  $('clear').disabled=!loop;
  $('repeat').showModal();
};
$('from').oninput=$('to').oninput=()=>$('to').setCustomValidity('');
$('setLoop').onsubmit=e=>{
  e.preventDefault();
  const a=+$('from').value,b=+$('to').value;
  if(a>b){
    $('to').setCustomValidity(t('结束小节不能早于起始小节。','The last bar must be at or after the first bar.'));
    $('to').reportValidity();return;
  }
  $('repeat').close();setLoop([a,b]);move((a-1)*BAR);play();
};
$('clear').onclick=()=>{setLoop(null);$('repeat').close()};
$('help').onclick=()=>$('about').showModal();
for(const button of document.querySelectorAll('.close'))button.onclick=()=>button.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.target.matches('input,select')&&e.target.matches(':focus-visible'))return;
  if(e.code==='Space'){
    if(e.target.matches('button:focus-visible')&&e.target!==$('play'))return;
    e.preventDefault();if(!e.repeat)toggle();
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
  }
});
$('language').onclick=()=>ArchiveLang.set(t('en','zh'));
function translatePlayer(){
  $('language').lang=t('en','zh-CN');
  $('play').setAttribute('aria-label',audio.paused?t('播放','Play'):t('暂停','Pause'));
  $('to').setCustomValidity('');
  currentRow=currentBar=null;
  setLoop(loop);
  render(position);
}
window.addEventListener('archive-language',translatePlayer);

// Keep space for Safari's expanded controls even when the visual viewport
// momentarily reports the full screen during a rotation.
function fitViewport(){
  const viewport=window.visualViewport;
  if(document.querySelector('dialog[open]') || (viewport && viewport.scale>1.05))return;
  const root=document.documentElement;
  const height=Math.floor(Math.min(innerHeight,viewport?.height || innerHeight));
  root.style.setProperty('--visible',height+'px');
  const short=Math.min(screen.width,screen.height);
  const long=Math.max(screen.width,screen.height);
  const landscape=innerWidth>innerHeight;
  if(/iPhone|iPod/.test(navigator.userAgent) && short<=500 && long>=560){
    const usable=landscape?short-86:long-144;
    root.style.setProperty('--safe-screen',Math.max(210,usable)+'px');
  }else root.style.removeProperty('--safe-screen');
  render(position);
}
let viewportFrame;
function scheduleFit(){
  cancelAnimationFrame(viewportFrame);
  viewportFrame=requestAnimationFrame(fitViewport);
}
window.addEventListener('resize',scheduleFit);
window.visualViewport?.addEventListener('resize',scheduleFit);
window.addEventListener('pageshow',scheduleFit);
window.addEventListener('orientationchange',()=>{
  scheduleFit();
  setTimeout(scheduleFit,350);
});
document.addEventListener('close',scheduleFit,true);
translatePlayer();
fitViewport();
if(recording.startsWith('http')&&!navigator.connection?.saveData){
  warmTrack();
  getSamples().catch(()=>{}); // A failed prefetch is retried on the next preview.
}else{
  audio.preload='metadata';
}
if(audio.readyState>=1)init();
