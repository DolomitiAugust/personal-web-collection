'use strict';
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), data=daoxiangScore;
document.body.insertAdjacentHTML('beforeend',data.symbols);
const {song,lines,grid}=data, total=217.106576, score=$('score'), piano=$('piano');
function bytes(s){const bin=atob(s), b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b}
const recordings=data.tracks.map((s,i)=>{
 const a=i?new Audio():$('music');a.preload='metadata';a.dataset.file=s;a.volume=.86;a.preservesPitch=true;return a;
});
data.tracks=null;
let audio=recordings[0],mode=0,rate=1,loop=null,once=null,zoom=false,bar=0,clock=0,view='',frame=0,toastTimer,level=.86;
// Stream only the chosen recording. Keep a full-file fallback for servers
// that cannot seek within an MP3 using HTTP range requests.
let pendingPlay=false;
function isPlaying(){return pendingPlay||(!audio.paused&&!audio.ended)}
function prepare(a){
 if(!a.src&&!a.dataset.loading)a.src=a.dataset.file;
}
async function checkStream(a){
 if(!a.src.startsWith('http')||a.dataset.loading)return;
 if(a.seekable.length&&a.seekable.end(0)>0)return;
 if(!a.seekable.length&&a.readyState<2)return;
 a.dataset.loading='1';
 if(a===audio)pendingPlay=isPlaying();
 a.pause();a.removeAttribute('src');a.load();
 try{
  const response=await fetch(a.dataset.file+'?full=1');
  if(response.status!==200)throw Error('Audio unavailable');
  a.src=URL.createObjectURL(await response.blob());
  delete a.dataset.loading;
  if(a===audio){
   a.currentTime=clock;
   if(pendingPlay)play();
  }
 }catch{
  delete a.dataset.loading;
  if(a===audio){
   pendingPlay=false;syncPlay();
   notify(ArchiveLang.t('暂时无法加载录音，请再点一次播放。','Recording unavailable. Press play to try again.'));
  }
 }
}
const steps=song.flatMap((b,i)=>b.xs.map(([t])=>16*i+t));
const keyNames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nameOf=m=>keyNames[m%12]+(Math.floor(m/12)-1);
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const begin=i=>grid[16*i], finish=i=>i===71?total:begin(i+1);
const match=h=>mode===0||mode===h+1;
const setIcon=(button,n)=>button.querySelector('use').setAttribute('href','#i-'+n);
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
function search(a,v){let l=0,r=a.length;while(l<r){const m=(l+r)>>1;if(a[m]<=v)l=m+1;else r=m}return Math.max(0,l-1)}
function toTick(s){
 if(s<=grid[0])return 0;
 const k=Math.min(search(grid,s+.0002),1151);
 return k+clamp((s-grid[k])/(grid[k+1]-grid[k]),0,.99999);
}
function fraction(el,p){el.style.setProperty('--pct',clamp(p*100,0,100)+'%')}
function rolled(i,t){return (i===7||i===31)&&t===0||i===71&&t===8}
const keys=new Map();
// The note-preview bank is larger than the score. It is not needed for playback.
let bankRequest;
function loadBank(){
 if(data.bank)return Promise.resolve(data.bank);
 if(!bankRequest)bankRequest=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='./key-samples.js';
  script.onload=()=>resolve(data.bank);
  script.onerror=()=>{bankRequest=null;script.remove();reject(Error('Missing samples'))};
  document.head.append(script);
 });
 return bankRequest;
}
let ctx=null,cache=new Map(),auditions=[],serial=0;
function silence(){
 serial++;
 if(!ctx)return;
 for(const [source,gain] of auditions){const now=ctx.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.012);source.stop(now+.055)}
 auditions=[];
}
async function hear(pitches){
 silence();const version=serial;
 if(!pitches.length||level<=0||audio.muted)return;
 try{
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state!=='running')await ctx.resume();
  const bank=await loadBank();
  if(version!==serial)return;
  const sounds=await Promise.all(pitches.map(async m=>{
   const root=Math.round(m/3)*3;
   if(!cache.has(root))cache.set(root,ctx.decodeAudioData(bytes(bank[root]).buffer));
   return [await cache.get(root),2**((m-root)/12)];
  }));
  if(version!==serial)return;
  const t=ctx.currentTime+.005;
  for(const [buffer,pitch] of sounds){
   const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;src.playbackRate.value=pitch;
   gain.gain.setValueAtTime(.87*level/Math.sqrt(pitches.length),t);
   gain.gain.setTargetAtTime(0,t+.67,.14);
   src.connect(gain).connect(ctx.destination);src.start(t);src.stop(t+1.5);auditions.push([src,gain]);
  }
 }catch(e){notify(ArchiveLang.t('当前浏览器无法试听琴键，请用 Edge 或 Chrome 打开。','Audio preview is unavailable. Try Edge or Chrome.'))}
}
function layoutKeys(){
 const narrow=innerWidth<700&&innerHeight>innerWidth;
 const low=narrow?36:21,high=narrow?91:108;
 const white=m=>!keyNames[m%12].includes('♯');
 let n=0;for(let i=low;i<=high;i++)n+=Number(white(i));
 let j=0;keys.clear();piano.replaceChildren();
 for(let m=low;m<=high;m++){
  const el=document.createElement('div'),w=white(m);
  el.className='key '+(w?'white':'black');
  el.dataset.key=m;el.title=nameOf(m);el.style.left=((j-(w?0:.3075))/n*100)+'%';
  el.style.width=((w?1:.615)/n*100)+'%';if(w)j++;
  if(m%12===0)el.textContent=nameOf(m);
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('pressed');hear([m])});
  el.addEventListener('lostpointercapture',()=>el.classList.remove('pressed'));
  piano.append(el);keys.set(m,el);
 }
}
let locationKey='',shift=0,lit=[],heads=[],layoutInfo;
function dimensions(){
 const short=innerHeight<=530&&innerWidth>innerHeight;
 const compact=innerWidth<=690&&!short;
 const count=zoom?1:compact?2:4;
 const width=score.clientWidth-2*parseFloat(getComputedStyle(score).paddingLeft);
 const header=document.querySelector('header').offsetHeight, nav=document.querySelector('nav').offsetHeight;
 const bottom=document.querySelector('.transport').offsetHeight;
 const pianoH=document.querySelector('.paper').offsetHeight-score.offsetHeight-nav;
 const free=innerHeight-header-nav-pianoH-bottom-2*parseFloat(getComputedStyle(score).paddingTop)-20;
 const height=width*({4:.192,2:.347,1:.554})[count];
 const rows=short?1:zoom?(compact&&free>height*2?2:1):compact?(free>=190?2:1):(free>=height*1.55?2:1);
 return {count,rows,width,maxH:Math.max(short?38:50,free/rows),short};
}
function makeRow(start,count,live,past){
 const sys=lines[Math.floor(start/4)], stop=start+count-1;
 const h=104, y=(sys.top+sys.btm-h)/2-1.05, prefix=start%4!==0;
 const x=27, cut=song[start].start+.55, dx=prefix?71.65-cut:0;
 const right=song[stop].end+dx+(stop===71?10:7), w=right-x;
 const uid='cut'+start;
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox',[x,y,w,h].join(' '));el.setAttribute('role','img');
 el.setAttribute('aria-label',ArchiveLang.t('钢琴谱，第 '+(start+1)+' 至 '+(stop+1)+' 小节','Piano score, bars '+(start+1)+' to '+(stop+1)));
 el.classList.add(live?'live':past?'played':'coming');
 const maxHeight=Math.min(layoutInfo.maxH,layoutInfo.count===1?Math.min(360,innerHeight*.43):Infinity);
 el.style.maxWidth=Math.max(160,maxHeight*w/h)+'px';
 el.style.aspectRatio=w+'/'+h;
 let fragment=sys.art;

 if(mode)fragment=fragment.replace(/<use id="n(\d+)-(\d+)"/g,(s,i,k)=>match(song[i].ev[k][3])?s:s+' class="silent"');
 if(!live)fragment=fragment.replace(/ id="n[^"]*"/g,'');
 const shoulder=start>=28&&start<=31?17:11;
 const outer=live?'<rect id="glow" class="following" y="'+(sys.top-shoulder)+'" height="'+(sys.btm-sys.top+shoulder+14)+'" rx="3"/>':'';
 const clipped='<clipPath id="'+uid+'"><rect x="'+(prefix?cut:x)+'" y="'+y+'" width="'+(song[stop].end-(prefix?cut:x)+(stop%4===3?6:.5))+'" height="'+h+'"/></clipPath>';
 let keyPart='';
 if(prefix){
  const unmarked=sys.art.split('\n').filter(str=>{
   if(str.startsWith('<path'))return str.includes('H5598.93');
   const a=str.match(/matrix\(([^)]+)/);
   if(!a)return false;
   const [, , , ,tx,ty]=a[1].split(',').map(Number);
   return tx<70&&ty>=sys.top-2.2;
  }).join('');
  keyPart='<clipPath id="hdr'+start+'"><rect x="26" y="'+(sys.top-13)+'" width="46" height="'+(sys.btm-sys.top+28)+'"/></clipPath><g clip-path="url(#hdr'+start+')" class="notation">'+unmarked+'</g><text x="37" y="'+(sys.top-8)+'" font-size="7.3" font-family="Georgia,serif" fill="#192231">'+(start+1)+'</text>';
 }
 const graphic='<g transform="translate('+dx+' 0)"><g class="notation" clip-path="url(#'+uid+')">'+fragment+'</g></g>';
 const cursor=live?'<g id="needle"><line class="cursor" y1="'+(sys.top-shoulder+2)+'" y2="'+(sys.btm+12)+'"/><path class="pointer" d="M-2.5 '+(sys.top-shoulder)+'h5l-2.5 4Z"/></g>':'';
 el.innerHTML=clipped+outer+keyPart+graphic+cursor;
 el.addEventListener('click',e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());
  const loc=pt.x-dx;let i=start;
  while(i<stop&&loc>song[i].end)i++;
  const [t]=song[i].xs.reduce((a,b)=>Math.abs(loc-a[1])<=Math.abs(loc-b[1])?a:b);
  setStep(16*i+t,!isPlaying());
 });
 if(live)shift=dx;
 score.append(el);
}
function display(i){
 const {count,rows}=layoutInfo, first=Math.floor(i/count)*count;
 const id=first+'-'+count+'-'+rows+'-'+mode;
 if(view===id)return;
 view=id;locationKey='';score.replaceChildren();
 const low=Math.min(first,72-count*rows);
 for(let j=low;j<low+rows*count;j+=count)makeRow(j,count,j===first,j<first);
}
function light(i,t,s,hasEnded){
 const key=i+':'+Math.floor(t)+':'+mode+':'+hasEnded+':'+(rolled(i,Math.floor(t))?Math.floor(s*100):'');
 if(locationKey===key)return;
 locationKey=key;
 for(const k of lit)k.classList.remove('lh','rh');
 for(const el of heads)el.classList.remove('lh','rh');
 lit=[];heads=[];const notes=[[],[]],arpeggio={};
 if(!hasEnded)song[i].ev.forEach(([on,d,m,h],n)=>{
  if(!match(h)||t<on||t>=on+d)return;
  if(h&&rolled(i,on)){
   let idx=arpeggio[on]||0;arpeggio[on]=idx+1;
   if(s<grid[i*16+on]+idx*(i===71?.06:.046)-.001)return;
  }
  const c=h?'rh':'lh',k=keys.get(m),head=$('n'+i+'-'+n);
  notes[h].push(nameOf(m));
  if(k){k.classList.add(c);lit.push(k)}
  if(head){head.classList.add(c);heads.push(head)}
 });
 $('leftNotes').textContent=notes[0].join('  ')||'—';$('rightNotes').textContent=notes[1].join('  ')||'—';
 Array.from($('beat').children).forEach((b,n)=>b.classList.toggle('on',Math.floor(t/4)===n&&!hasEnded));
 $('bar').textContent=i+1;$('prevBar').disabled=i===0;$('nextBar').disabled=i===71;
 $('before').disabled=i===0&&t<.01;$('after').disabled=i===71&&t>=8;
 const idx=i*16+Math.floor(t/2)*2;
 const tempo=i<70?81:30/(grid[idx+2]-grid[idx]);
 $('tempo').textContent=Math.round(tempo*rate);
}
function draw(s){
 clock=clamp(s,0,total);
 const k=toTick(clock),i=Math.min(71,Math.floor(k/16)),t=k-i*16;
 bar=i;display(i);
 const b=song[i],slots=b.xs;
 let j=0;while(j+1<slots.length&&slots[j+1][0]<=t)j++;
 const [a,x]=slots[j],[next,nx]=slots[j+1]||[16,b.end-1.25];
 const end=clock>=grid[1152];
 light(i,t,clock,end);
 const loc=x+(nx-x)*(t-a)/(next-a);
 $('glow').setAttribute('x',b.start+shift);
 $('glow').setAttribute('width',b.end-b.start);
 $('needle').setAttribute('transform','translate('+(loc+shift).toFixed(3)+' 0)');
 $('seek').value=clock;fraction($('seek'),clock/total);$('now').textContent=fmt(clock);
 $('seek').setAttribute('aria-valuetext',fmt(clock)+ArchiveLang.t('，第 '+(i+1)+' 小节',', bar '+(i+1)));
}
function layout(){
 layoutKeys();view='';locationKey='';
 layoutInfo=dimensions();draw(clock);
}

function syncPlay(){
 const active=isPlaying(), desc=active?ArchiveLang.t('暂停','Pause'):ArchiveLang.t('播放','Play');
 setIcon($('play'),active?'pause':'play');$('play').title=desc+ArchiveLang.t(' (空格)',' (Space)');$('play').setAttribute('aria-label',desc);
 cancelAnimationFrame(frame);
 if(active)frame=requestAnimationFrame(tick);
}
function updateLoop(){
 const active=!!loop;
 $('repeat').setAttribute('aria-pressed',active);
 $('repeat').querySelector('span').textContent=active?(loop[0]===loop[1]?ArchiveLang.t('第 '+(loop[0]+1)+' 节','Bar '+(loop[0]+1)):(loop[0]+1)+'–'+(loop[1]+1)):ArchiveLang.t('循环','Loop');
 $('range').style.display=active?'block':'none';
 if(active){
  $('range').style.left=100*begin(loop[0])/total+'%';
  $('range').style.width=100*(finish(loop[1])-begin(loop[0]))/total+'%';
 }
 $('one').setAttribute('aria-pressed',once!==null);
}
function tick(){
 if(audio.paused)return;
 if(audio.seeking||audio.readyState<2){frame=requestAnimationFrame(tick);return}
 const end=once!==null?once:loop?.[1];
 if(end!==undefined&&audio.currentTime>=finish(end)-.007){boundary();return}
 draw(audio.currentTime);frame=requestAnimationFrame(tick);
}
function boundary(){
 if(once!==null){
  const first=once;once=null;pause();updateLoop();seek(begin(first));return;
 }
 if(loop){seek(begin(loop[0]));if(audio.paused)play();else syncPlay();return}
 draw(total);syncPlay();
}
function seek(s){
 s=clamp(s,0,total);silence();
 if(loop&&(s<begin(loop[0])-.001||s>=finish(loop[1]))){loop=null;updateLoop()}
 if(once!==null&&(s<begin(once)-.001||s>=finish(once))){once=null;updateLoop()}
 if(audio.src)audio.currentTime=s;draw(s);
}
function pause(){pendingPlay=false;audio.pause();syncPlay()}
function play(){
 silence();if(audio.ended||clock>=total-.015)seek(loop?begin(loop[0]):0);
 if(audio.dataset.loading){pendingPlay=true;syncPlay();return}
 if(!audio.src){prepare(audio);audio.currentTime=clock}
 pendingPlay=false;audio.playbackRate=rate;
 const a=audio;const result=a.play();
 if(result)result.catch(e=>{if(a===audio&&e.name!=='AbortError'){notify(ArchiveLang.t('音频未能播放，请用 Edge 或 Chrome 重新打开。','Unable to start playback. Try Edge or Chrome.'));syncPlay()}});
 syncPlay();
}
function toggle(){isPlaying()?pause():play()}
recordings.forEach(a=>{
 for(const event of ['loadedmetadata','canplay'])a.addEventListener(event,()=>checkStream(a));
 a.addEventListener('play',()=>{if(a===audio)syncPlay()});
 a.addEventListener('pause',()=>{if(a===audio)syncPlay()});
 a.addEventListener('timeupdate',()=>{
  if(a!==audio||!document.hidden||a.paused)return;
  const last=once??loop?.[1];
  if(last!==undefined&&a.currentTime>=finish(last))boundary();
 });
 a.addEventListener('ended',()=>{if(a===audio)boundary()});
 a.addEventListener('error',()=>{if(a===audio)notify(ArchiveLang.t('录音加载失败，请用 Edge 或 Chrome 打开。','Could not load the recording. Please reload the page.'))});
});
function setStep(abs,preview){
 if(preview)pause();
 const i=Math.floor(abs/16),t=abs%16;
 seek(grid[abs]);
 if(preview){
  const e=song[i].ev.filter(([on,len,m,h,tie])=>on===t&&match(h)&&!tie);
  hear(e.map(v=>v[2]));
 }
}
function step(direction){
 const k=toTick(clock);let n=direction===1?search(steps,k+.006)+1:search(steps,k-.006);
 while(n>=0&&n<steps.length){
  const abs=steps[n],i=Math.floor(abs/16),t=abs%16;
  if(song[i].ev.some(e=>e[0]===t&&match(e[3])&&!e[4])){setStep(abs,true);return}
  n+=direction;
 }
}
function move(offset){seek(begin(clamp(bar+offset,0,71)))}
function startOver(){loop=null;once=null;updateLoop();seek(0)}
$('play').onclick=toggle;
$('reset').onclick=startOver;
$('prevBar').onclick=()=>move(-1);$('nextBar').onclick=()=>move(1);
$('before').onclick=()=>step(-1);$('after').onclick=()=>step(1);
$('one').onclick=()=>{
 if(once!==null){once=null;updateLoop();pause();return}
 loop=null;once=bar;updateLoop();seek(begin(bar));play();
};
let scrubbing=false,restore=false;
$('seek').onpointerdown=()=>{scrubbing=true;restore=isPlaying();if(restore)pause()};
function endScrub(){if(scrubbing){scrubbing=false;$('seek').blur();if(restore&&clock<total-.01)play()}}
$('seek').oninput=e=>seek(Number(e.target.value));
$('seek').onchange=endScrub;$('seek').onlostpointercapture=endScrub;
window.addEventListener('pointerup',endScrub);window.addEventListener('pointercancel',endScrub);
for(const f of [.35,.5,.6,.7,.75,.8,.9,1,1.1,1.25,1.5,1.75,2]){
 const text=f.toFixed(2).replace(/(\.\d)0$/,'$1')+'×';
 $('speed').add(new Option(text+(f===1?ArchiveLang.t(' 原速',' Original speed'):''),f,false,f===1));
}
$('speed').onchange=e=>{
 rate=Number(e.target.value);recordings.forEach(a=>a.playbackRate=rate);
 $('rateLabel').textContent=e.target.selectedOptions[0].textContent.split(' ')[0];
 $('speed').parentElement.classList.toggle('active',rate!==1);locationKey='';draw(clock);e.target.blur();
};
$('mode').onchange=e=>{
 const running=isPlaying(),s=audio.readyState&&!audio.seeking?audio.currentTime:clock;
 pause();mode=Number(e.target.value);audio=recordings[mode];audio.playbackRate=rate;
 $('modeLabel').textContent=e.target.selectedOptions[0].textContent;
 prepare(audio);e.target.parentElement.classList.toggle('active',mode>0);seek(s);
 if(running)play();e.target.blur();
};
function volume(v,muted){
 level=v;recordings.forEach(a=>{a.volume=v;a.muted=muted});
 if(muted||!v)silence();
 const off=muted||!v;
 $('volume').value=off?0:v;fraction($('volume'),off?0:v);
 setIcon($('mute'),off?'mute':'vol');
 $('mute').setAttribute('aria-label',off?ArchiveLang.t('取消静音','Unmute'):ArchiveLang.t('静音','Mute'));
 $('mute').title=(off?ArchiveLang.t('取消静音','Unmute'):ArchiveLang.t('静音','Mute'))+' (M)';
}
$('mute').onclick=()=>volume(level||.86,!!level&&!audio.muted);
$('volume').oninput=e=>volume(Number(e.target.value),false);
volume(.86,false);
function show(id){const d=$(id);if(!d.open)d.showModal()}
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target!==d)return;const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()});
});
$('guide').onclick=()=>show('help');
$('jump').onclick=()=>{
 $('bars').replaceChildren();
 for(let i=0;i<72;i++){
  const b=document.createElement('button');b.textContent=i+1;
  b.classList.toggle('selected',i===bar);b.setAttribute('aria-label',ArchiveLang.t('第 '+(i+1)+' 小节','Bar '+(i+1)));
  b.onclick=()=>{$('measures').close();seek(begin(i))};$('bars').append(b);
 }
 show('measures');$('bars').querySelector('.selected').focus({preventScroll:false});
};
$('repeat').onclick=()=>{
 $('from').value=loop?loop[0]+1:bar+1;$('to').value=loop?loop[1]+1:bar+1;
 $('clear').disabled=!loop;$('validation').textContent=ArchiveLang.t('起止填同一小节，就能反复练习这一节。','Use the same number to loop a single bar.');show('cycle');
};
$('loopForm').onsubmit=e=>{
 e.preventDefault();
 const a=Number($('from').value)-1,b=Number($('to').value)-1;
 if(a>b){$('validation').textContent=ArchiveLang.t('结束小节不能早于起始小节。','The last bar must follow or match the first bar.');$('to').focus();return}
 loop=[a,b];once=null;updateLoop();$('cycle').close();seek(begin(a));play();
};
$('clear').onclick=()=>{loop=null;updateLoop();$('cycle').close()};
$('keysToggle').onclick=()=>{
 const p=document.querySelector('.piano');p.hidden=!p.hidden;
 $('keysToggle').setAttribute('aria-pressed',!p.hidden);layout();
};
$('zoom').onclick=()=>{
 zoom=!zoom;const z=$('zoom');z.setAttribute('aria-pressed',zoom);
 z.querySelector('span').textContent=zoom?ArchiveLang.t('整行','Full line'):ArchiveLang.t('放大','Zoom');z.title=zoom?ArchiveLang.t('恢复整行','Show the full line'):ArchiveLang.t('放大当前小节','Zoom in on this bar');z.setAttribute('aria-label',z.title);setIcon(z,zoom?'out':'zoom');layout();
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify(ArchiveLang.t('可按 F11 切换全屏。','Press F11 to toggle full screen.'))}};
document.addEventListener('fullscreenchange',()=>{
 const on=!!document.fullscreenElement;setIcon($('full'),on?'small':'full');
 $('full').title=on?ArchiveLang.t('退出全屏','Exit full screen'):ArchiveLang.t('全屏','Full screen');$('full').setAttribute('aria-label',$('full').title);layout();
});
$('pdf').onclick=()=>{
 const a=document.createElement('a');a.href='./score.pdf';a.download='稻香-钢琴独奏五线谱.pdf';document.body.append(a);a.click();a.remove();
};
window.addEventListener('keydown',e=>{
 if(e.target.closest('.score-examples')||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;
 if(e.target.tagName==='INPUT'&&e.code!=='Space'&&e.code!=='Home')return;
 switch(e.code){
 case 'Space':if(!e.repeat)toggle();break;
 case 'ArrowLeft':e.shiftKey?move(-1):step(-1);break;
 case 'ArrowRight':e.shiftKey?move(1):step(1);break;
 case 'Home':startOver();break;
 case 'KeyL':$('repeat').click();break;
 case 'KeyM':$('mute').click();break;
 default:return;
 }
 e.preventDefault();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!audio.paused)syncPlay()});
window.addEventListener('resize',layout);
function localize(){
 $('modeLabel').textContent=$('mode').selectedOptions[0].textContent;
 $('speed').querySelector('[value="1"]').textContent='1.0×'+ArchiveLang.t(' 原速',' Original speed');
 const zoomTitle=zoom?ArchiveLang.t('恢复整行','Show the full line'):ArchiveLang.t('放大当前小节','Zoom in on this bar');
 $('zoom').querySelector('span').textContent=zoom?ArchiveLang.t('整行','Full line'):ArchiveLang.t('放大','Zoom');
 $('zoom').title=zoomTitle;$('zoom').setAttribute('aria-label',zoomTitle);
 const fullTitle=document.fullscreenElement?ArchiveLang.t('退出全屏','Exit full screen'):ArchiveLang.t('全屏','Full screen');
 $('full').title=fullTitle;$('full').setAttribute('aria-label',fullTitle);
 volume(level,audio.muted);
 layout();syncPlay();updateLoop();
}
window.addEventListener('archive-language',localize);
localize();
if(!navigator.connection?.saveData){
 prepare(audio);
 const warm=()=>loadBank().catch(()=>{});
 for(const el of [piano,$('before'),$('after')])el.addEventListener('pointerenter',warm,{once:true});
}

for(const button of document.querySelectorAll('.score-examples button')){
 button.onclick=()=>{
  seek(begin(+button.value-1));
  $('jump').focus({preventScroll:true});
  document.querySelector('main').scrollIntoView({block:'start'});
 };
}
