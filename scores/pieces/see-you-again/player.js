'use strict';
const { t } = ArchiveLang;
const $ = id => document.getElementById(id);
const audio = $('audio'), sheet = $('sheet'), head = $('head'), seek = $('seek');
const duration = 240 / 80; // seconds per bar
let total = +seek.max, position = 0, selected = 0, frame = 0, ready = false;
let loop = null, once = false, held = [];
let scrubbing = false, resumeAfterScrub = false, pendingSeek = false;
const clamp = (x, l, h) => Math.max(l, Math.min(h, x));
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t) % 60).padStart(2, '0');
const attrs = (el, data) => {
    for (const [key, value] of Object.entries(data)) el.setAttribute(key, value);
};
let notice = ['', ''];
function notify(zh = '', en = '') {
    notice = [zh, en];
    $('notice').textContent = t(zh, en);
    $('notice').hidden = !zh;
}
const chromaticNames = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const noteName = m => chromaticNames[m % 12] + (Math.floor(m / 12) - 1);
const keyboard = $('keyboard');
const pianoKeys = new Map();
let whiteCount = 0;
for (let midi = 21; midi <= 108; midi++) {
    const black = [1,3,6,8,10].includes(midi % 12);
    const key = document.createElement('div');
    key.className = black ? 'piano-key black' : 'piano-key';
    key.dataset.midi = midi;
    key.title = noteName(midi);
    key.setAttribute('aria-label', key.title);
    key.style.left = (whiteCount - (black ? .315 : 0)) * 100 / 52 + '%';
    key.style.width = (black ? .63 : 1) * 100 / 52 + '%';
    if (midi % 12 === 0) {
        const label = document.createElement('span');
        label.textContent = key.title;
        key.append(label);
    }
    if (!black) whiteCount++;
    pianoKeys.set(midi, key);
    keyboard.append(key);
}

// Keep six octaves (C1 through B6) in view on a phone in portrait.
const compact = matchMedia('(max-width: 520px) and (orientation: portrait)');
function fitKeyboard() {
    const first = compact.matches ? 2 : 0;
    const count = compact.matches ? 42 : 52;
    keyboard.style.width = (52 * 100 / count) + '%';
    keyboard.style.transform = 'translateX(' + (-first * 100 / 52) + '%)';
}
compact.addEventListener('change',fitKeyboard);
const keyTrack = bars.map((bar,i) => played.filter(n=>n.t<(i+1)*16 && n.t+n.d>16*i).map(n=>{
 const start=n.t/16-i;
 const repeat=played.some(x=>x.t===n.t+n.d&&x.m===n.m);
 return {start,groupStart:start,end:start+n.d/16-(repeat?.024/duration:0),midi:n.m,hand:n.hand===1?'left':'right',name:noteName(n.m)};
}).sort((a,b)=>a.midi-b.midi));
fitKeyboard();
let pressed = new Map();
let lastState;
function followKeyboard(fraction) {
    const active = new Map();
    for (const note of keyTrack[selected]) {
        const start = audio.paused ? note.groupStart : note.start;
        if (fraction >= start && fraction < note.end) active.set(note.midi, note);
    }
    const state = [...active.values()].map(note => note.hand + note.name).join('/');
    if (state === lastState) return;
    lastState = state;
    for (const [midi,note] of pressed) {
        if (active.get(midi)?.hand !== note.hand) {
            pianoKeys.get(midi).classList.remove('pressed', note.hand);
        }
    }
    const labels = {left:[], right:[]};
    for (const [midi,note] of active) {
        pianoKeys.get(midi).classList.add('pressed', note.hand);
        labels[note.hand].push(note.name);
    }
    const left = labels.left.join(' ') || '—';
    const right = labels.right.join(' ') || '—';
    $('leftNotes').textContent = left;
    $('rightNotes').textContent = right;
    keyboard.setAttribute('aria-label', t('钢琴键盘，左手 ' + left + '，右手 ' + right, 'Piano keyboard, left hand ' + left + ', right hand ' + right));
    pressed = active;
}
const dictionary={
 meter:['4/4','每小节四拍，四分音符占一拍。','Four beats per bar. A quarter note lasts one beat.'],
 flats:['♭♭','调号有两个降号。B 和 E 分别弹作 B♭ 和 E♭。','Play B♭ and E♭ throughout. There are two flats in the key signature.'],
 tie:['','相同音高用延音线相连时，只弹第一次，保持到连线结束。','When two notes of the same pitch are tied, play the first and hold through the second.'],
 dot:['·','音符右边的附点延长原时值的一半。','A dot after a note adds half its value.'],
 div:['1 e & a','把每一拍分成四个等长的十六分音符。','Divide a beat into four equal sixteenth notes.'],
 bass:['F','从第 5 小节起，下方改用低音谱号。','The lower staff switches to bass clef at bar 5.'],
 rest:['𝄽','遇到休止符时，这只手停顿，另一只手保持节奏。','Rest the indicated hand while keeping the pulse with the other.'],
 chord:['♩','同一拍上下叠在一起的音要同时按下。','Play vertically stacked notes together.'],
 hold:['𝅝','全音符在这里持续四拍。','A whole note lasts four beats in this piece.']
};
const lessons=[
 [1,4,'flats','两行都是高音谱号。右手的连音先按住，再接快速的十六分音符。','Both staves use treble clef. Hold the tied melody note before the quick run.'],
 [5,7,'bass','左手在第二拍的后半拍换和弦，连到第三拍时不用重弹。','Change chords on the “and” of beat two. Hold the new chord through beat three.'],
 [8,8,'tie','右手的降 B 跨过第三拍，第四拍开始后才重新触键。','Hold B♭ through beat three and the first sixteenth of beat four.'],
 [9,13,'chord','先把左手的和弦弹整齐，再加入右手旋律。','Make the left-hand chords sound together before adding the melody.'],
 [14,20,'dot','右手的附点八分音符占四个十六分音符中的前三个。左手八分音符保持均匀。','Hold each dotted eighth for three sixteenths. Keep the left-hand eighths even.'],
 [21,22,'tie','听左手的均匀节拍。右手相同音高只有在延音线结束后才再弹。','Use the steady left hand as a pulse. Rearticulate a repeated note only after its tie ends.'],
 [23,25,'div','先用半速练右手，每拍数四下。重复音要松开再按，手腕放松。','Try half speed and count four subdivisions per beat. Release between repeated notes.'],
 [26,33,'tie','这段回到开头的主题。第二拍后半拍，双手一起换音。','The theme returns. Change notes together halfway through beat two.'],
 [34,36,'div','右手先唱出旋律，再把第 36 小节末尾的四个快音接到下一行。','Shape the melody, then connect the four fast notes at the end of bar 36 into the next line.'],
 [37,38,'dot','旋律移到高音区。先找准右手位置，再练附点节奏。','The melody moves higher. Find the new hand position before adding the dotted rhythm.'],
 [39,46,'dot','左手分解和弦保持均匀，右手长音不要提前松开。','Keep the broken chords even. Give the longer melody notes their full value.'],
 [47,50,'div','跨过第 47 小节末尾的延音线，下一小节的第一个 D 不再重弹。','Hold D across the bar line from bar 47 into 48 without striking it again.'],
 [51,52,'tie','右手的 C 跨小节延续。左手先把八分音符弹均匀。','Sustain C from bar 51 into 52 over steady left-hand eighths.'],
 [53,54,'rest','右手有短休止，左手继续。可以单独练右手进入的时机。','Keep the left hand moving through the short right-hand rests. Practice the entrances separately.'],
 [55,58,'chord','右手长音保持到位，左手在下方连贯地换和弦。','Let the melody ring while the left hand moves smoothly between chords.'],
 [59,65,'bass','下方仍是低音谱号，左手双音的位置比前半段高。','The lower staff is still in bass clef. The left-hand intervals now sit higher.'],
 [66,67,'tie','准备收尾。第 67 小节的左手双音连到最后一小节，不要再按一次。','Let the left-hand notes in bar 67 continue into the last bar without another attack.'],
 [68,68,'hold','右手降 B 保持四拍，左手延续前一小节的和弦。让最后的声音自然消失。','Hold B♭ for four beats while the left hand sustains the previous chord. Let the sound fade.']
];
function signEntry(key) {
 const [symbol,zh,en]=dictionary[key],el=document.createElement('div');
 el.className='sign';
 const mark=document.createElement('i');
 mark.textContent=symbol;
 if(key==='tie')mark.className='arc';
 if(key==='div')mark.style.fontSize='13px';
 const text=document.createElement('span');
 text.textContent=t(zh,en);
 el.append(mark,text);
 return el;
}
function explain(bar){
 const [, ,key,zh,en]=lessons.find(([a,b])=>bar.number>=a && bar.number<=b);
 $('signs').replaceChildren();
 const label=document.createElement('b');
 label.textContent=t('第 '+bar.number+' 小节','Bar '+bar.number);
 $('signs').append(label);
 $('memo').textContent=t(zh,en);
}
const startOfBar = index => index*duration;
const endOfBar = index => (index+1)*duration;
const atTime = time => Math.min(bars.length-1,Math.floor(time/duration+1e-6));
const steps=bars.flatMap((bar,i)=>bar.attacks.map(t=>(i+t)*duration));
const systemsByRow = systems.map((row, i) => bars.filter(b => b.row === i));
const defaultView = matchMedia('(min-width: 751px), (orientation: landscape) and (max-height: 560px)');
let activeNotation = [], shownTimes = [];
let fullRow = defaultView.matches, userZoom = false, activeRow = -1, currentBar = null;
const origin = 32, width = 531;
const paperX = fraction => origin + width * fraction;
$('glyphs').innerHTML = glyphs;
$('language').onclick = () => ArchiveLang.set(t('en', 'zh'));
function localizePlayer() {
    $('language').lang = t('en', 'zh-CN');
    notify(...notice);
    document.querySelector('.reference-list').replaceChildren(...Object.keys(dictionary).map(id => signEntry(id)));
    $('page').replaceChildren();
    bars.forEach((bar, i) => {
        if (!i || bar.page !== bars[i-1].page) {
            $('page').append(new Option(t('第 ' + bar.page + ' 页', 'Page ' + bar.page), i));
        }
    });
    $('play').setAttribute('aria-label', audio.paused ? t('播放','Play') : t('暂停','Pause'));
    $('to').setCustomValidity('');
    setLoop(loop, once);
    if (currentBar) {
        lastState = undefined;
        explain(currentBar);
        render(position);
    }
}
localizePlayer();
window.addEventListener('archive-language', localizePlayer);

function drawScore() {
    const bar = bars[selected], row = systems[bar.row];
    const line = systemsByRow[bar.row];
    const first = fullRow ? line[0] : bar;
    const last = fullRow ? line[line.length - 1] : bar;
    const x = first === line[0] ? origin : paperX(first.left) - .48;
    const right = last === line[line.length - 1] ? origin + width : paperX(last.right) + .48;
    const span = right - x;
    const labelSize = fullRow ? 7.6 : 5.8;
    const top = row.y - 1;
    const barCount = fullRow ? line.length : 1;
    const title = barCount > 1
        ? t('第 ' + first.number + ' 至 ' + last.number + ' 小节', 'Bars ' + first.number + '–' + last.number)
        : t('第 ' + bar.number + ' 小节', 'Bar ' + bar.number);
    attrs(sheet, {viewBox: [x, top - 10, span, 118].join(' '), 'aria-label': title});
    sheet.classList.toggle('zoomed', !fullRow);
    attrs($('scoreWindow'), {x, y:row.y, width:span, height:row.h, viewBox:[x,row.y,span,row.h].join(' ')});
    if (activeRow !== bar.row) {
        activeRow = bar.row;
        $('staff').innerHTML = row.svg;
    }
    $('bars').innerHTML = (fullRow ? line : [bar]).map(b => {
        const active = b === bar ? 'active' : '';
        const part = loop && !once && b.number-1 >= loop[0] && b.number-1 <= loop[1] ? ' looped' : '';
        return '<text data-bar="' + (b.number-1) + '" x="' + (paperX(b.left)+1.5) +
            '" y="' + (top-2) + '" class="' + active + part +
            '" style="font-size:' + labelSize + 'px">' + b.number + '</text>';
    }).join('');
    attrs($('highlight'), {x:paperX(bar.left), width:width*(bar.right - bar.left),
        y:top+1, height:105, visibility:fullRow?'visible':'hidden'});
    attrs(head, {y1:top+1,y2:top+106});
    $('page').selectedIndex = bar.page-1;
    $('measure').textContent = bar.number;
    $('prev').disabled = selected === 0;
    $('next').disabled = selected === bars.length-1;
    const viewLabel = fullRow ? t('放大本节','Zoom in on this bar') : t('显示整行','Show full line');
    attrs($('view'), {'aria-pressed':String(!fullRow),'aria-label':viewLabel,title:viewLabel});
    $('zoomIcon').setAttribute('d', fullRow ?
        'M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6' :
        'M10 4v6H4m10-6v6h6m-6 10v-6h6M4 14h6v6');
    activeNotation.forEach(n=>n?.classList.remove('sounding'));
    activeNotation=[];
    shownTimes=[...$('staff').querySelectorAll('#m'+bar.number+' [data-start]')];
    paintNotes(position/duration);
    if (bar !== currentBar) {
        currentBar = bar;
        explain(bar);
        fitKeyboard();
    }
}
function paintNotes(time){
    const chosen=[null,null];
    if (time<bars.length) for(const n of shownTimes) {
        if (+n.dataset.start<=time+1e-6)chosen[+n.dataset.side]=n;
    }
    if(chosen[0]===activeNotation[0] && chosen[1]===activeNotation[1])return;
    activeNotation.forEach(n=>n?.classList.remove('sounding'));
    chosen.forEach(n=>n?.classList.add('sounding'));
    activeNotation=chosen;
}
function render(time) {
    position = clamp(time,0,total);
    const nextBar = atTime(position);
    if (!currentBar || selected !== nextBar) {
        selected = nextBar;
        drawScore();
    }
    const phase = position / duration - selected + .000001;
    const pts = currentBar.points;
    let j = 1;
    while (j < pts.length - 1 && pts[j][0] < phase) j++;
    const [t1,x1] = pts[j-1], [t2,x2] = pts[j];
    const x = paperX(x1 + (x2 - x1) * clamp((phase - t1) / (t2 - t1), 0, 1));
    attrs(head, {x1:x, x2:x, visibility:phase>=1?'hidden':'visible'});
    paintNotes(position/duration);
    followKeyboard(phase);
    held = [...pressed.keys()];
    if (!scrubbing) seek.value = position;
    seek.style.setProperty('--pct',position / total * 100 + '%');
    $('time').textContent = clock(position>=total-.01 ? Math.round(total) : position);
    $('back').disabled = position <= steps[0] + .001;
    $('forward').disabled = position >= steps[steps.length-1] - .001;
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
      const next=steps.find(t=>t>position+.001);
      const span=clamp((next||total)-position,.07,.68);
      excerpt.currentTime=position;
      await excerpt.play();
      if(generation===token)excerptTimer=setTimeout(()=>excerpt.pause(),span*1000);
      return;
    }
    if(!SoundContext){notify('此浏览器不支持单键试听。可用 Chrome 或 Edge 打开。', 'This browser cannot preview individual keys. Try Chrome or Edge.');return}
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
  }catch(err){notify('当前浏览器无法试听单音。可用播放键听整曲。', 'Key preview unavailable. Press Play to hear the piece.')}
}

$('keys').addEventListener('pointerdown', e => {
    const key = e.target.closest('.piano-key');
    if (!key || e.button !== 0) return;
    audio.pause();
    key.classList.add('preview');
    setTimeout(() => key.classList.remove('preview'), 320);
    preview([+key.dataset.midi]);
});
function setLoop(pair, single = false) {
    loop = pair;
    once = single;
    $('loop').setAttribute('aria-pressed',String(!!pair && !once));
    $('one').setAttribute('aria-pressed',String(once));
    $('rangeText').textContent = !pair || once ? t('循环','Loop') :
        pair[0]===pair[1] ? String(pair[0]+1) : pair.map(v=>v+1).join('–');
    if (currentBar) drawScore();
}
function move(time, sound = false) {
    quiet();
    const target = clamp(time,0,total);
    if (loop && (target < startOfBar(loop[0])-.00001 || target >= endOfBar(loop[1])-.000001)) setLoop(null);
    render(target);
    const playing = !audio.paused;
    if (useLocalTrack()) {
        if (playing) play();
    } else if (ready && (playing || localTrack)) {
        pendingSeek = false;
        audio.currentTime = target;
    } else {
        // A paused note preview uses the piano samples, not the full recording.
        pendingSeek = true;
    }
    if (sound && !playing) preview(held,true);
}
function sync() {
    if (!ready || scrubbing || pendingSeek || audio.seeking) return;
    const time = audio.currentTime;
    if (loop && !audio.paused && time >= endOfBar(loop[1])-.001) {
        const restart = startOfBar(loop[0]);
        if (once) {
            setLoop(null);
            audio.pause();
        }
        audio.currentTime = restart;
        render(restart);
    } else render(time);
}
function animate() {
    frame = 0;
    sync();
    if (!audio.paused) frame = requestAnimationFrame(animate);
}
function play() {
    quiet();
    notify('');
    if (position >= total-.015) move(loop ? startOfBar(loop[0]) : 0);
    useLocalTrack();
    if (ready && pendingSeek) {
        pendingSeek = false;
        audio.currentTime = position;
    }
    audio.playbackRate = +$('rate').value;
    audio.play().catch(e => {
        if (e.name !== 'AbortError') notify('钢琴录音暂时无法播放，请重新加载。', 'Cannot play the recording. Reload to try again.');
    });
}
function toggle() { if (audio.paused) play(); else audio.pause(); }
function playState() {
    const running = !audio.paused;
    $('play').classList.toggle('playing',running);
    $('play').setAttribute('aria-label', running ? t('暂停','Pause') : t('播放','Play'));
    if (frame) cancelAnimationFrame(frame);
    if (running) frame = requestAnimationFrame(animate);
    else sync();
}

// Keep the original MP3 available for immediate streaming. A complete copy
// lets the browser seek anywhere without waiting for another range request.
const recording = audio.src;
let localTrack = '', download = null, needsLocalTrack = false;
function useLocalTrack() {
    if (!localTrack || audio.src === localTrack) return false;
    ready = false;
    audio.src = localTrack;
    audio.preload = 'auto';
    audio.load();
    return true;
}
function warmTrack() {
    if (localTrack || download) return;
    const url = new URL(recording);
    // Keep early playback independent of an in-flight full-file request.
    url.searchParams.set('full', '1');
    download = fetch(url, {priority:'low'}).then(async response => {
        if (response.status !== 200) throw Error('Incomplete recording');
        const blob = await response.blob();
        if (!blob.size) throw Error('Empty recording');
        localTrack = URL.createObjectURL(blob);
        // Never interrupt normal playback. Switch on the next jump instead.
        if (audio.paused || needsLocalTrack) {
            const resume = !audio.paused;
            useLocalTrack();
            if (resume) play();
        }
    }).catch(() => {
        download = null;
        if (needsLocalTrack) {
            notify('录音未加载完成，请刷新页面重试。', 'The recording did not finish loading. Refresh to try again.');
        } else if (!ready && audio.paused) {
            audio.preload = 'metadata';
        }
    });
}
function init() {
    if (ready || audio.readyState < 1 || !Number.isFinite(audio.duration)) return;
    if (audio.src === recording && recording.startsWith('http') &&
        audio.seekable.length && audio.seekable.end(0) === 0) {
        needsLocalTrack = true;
        warmTrack();
        return;
    }
    ready = true;
    total = audio.duration;
    $('total').textContent = clock(Math.round(total));
    seek.max = total;
    if (!scrubbing) {
        pendingSeek = false;
        if (position > 0) audio.currentTime = position;
        render(position);
    }
}

function step(dir) {
    if (!audio.paused) audio.pause();
    let dest;
    if (dir > 0) dest = steps.find(t => t > position+.001);
    else for (let j = steps.length - 1; j >= 0; j--) {
        if (steps[j] < position-.001) {dest = steps[j]; break;}
    }
    if (dest !== undefined) move(dest, true);
}
function skip(dir) {
    const index = selected + dir;
    if (index >= 0 && index < bars.length) move(startOfBar(index));
}
function reset() {
    setLoop(null);
    move(0);
    play();
}
audio.addEventListener('loadedmetadata', init);
audio.addEventListener('canplay', init);
audio.addEventListener('play', playState);
audio.addEventListener('pause', playState);
audio.addEventListener('seeked', sync);
audio.addEventListener('timeupdate', sync);
audio.addEventListener('ended', () => {
    if (loop) {
        move(startOfBar(loop[0]));
        if (once) setLoop(null);
        else play();
    } else playState();
});
audio.addEventListener('error', () => notify('暂时无法加载钢琴录音，请刷新页面重试。', 'Cannot load the recording. Refresh the page to try again.'));
audio.preservesPitch = true;
$('play').onclick = toggle;
$('reset').onclick = reset;
$('back').onclick = () => step(-1);
$('forward').onclick = () => step(1);
$('prev').onclick = () => skip(-1);
$('next').onclick = () => skip(1);
$('one').onclick = () => {
    if (once) {setLoop(null); audio.pause(); return;}
    setLoop([selected,selected], true);
    move(startOfBar(selected));
    play();
};
$('rate').onchange = () => {
    audio.playbackRate = +$('rate').value;
    $('bpm').textContent = +(80 * audio.playbackRate).toFixed(1) + ' BPM';
};
// Draw while dragging, but issue just one audio seek at the final position.
seek.oninput = () => {
    if (!scrubbing) {
        scrubbing = true;
        resumeAfterScrub = !audio.paused;
        audio.pause();
        quiet();
    }
    render(+seek.value);
};
function finishScrub() {
    if (!scrubbing) return;
    scrubbing = false;
    move(+seek.value);
    if (resumeAfterScrub) play();
}
for (const event of ['change','pointerup','pointercancel','blur']) {
    seek.addEventListener(event, finishScrub);
}
$('page').onchange = event => move(startOfBar(+event.target.value));
$('view').onclick = () => {userZoom = true; fullRow = !fullRow; drawScore();};
defaultView.addEventListener('change', () => {
    if (!userZoom) {fullRow = defaultView.matches; drawScore();}
});
sheet.addEventListener('click', e => {
    const item = e.target.closest('[data-start]');
    if (item) return move(+item.dataset.start * duration, true);
    const label = e.target.closest('[data-bar]');
    if (label) return move(startOfBar(+label.dataset.bar), true);
    const matrix = sheet.getScreenCTM();
    const point = new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const fraction = (point.x - origin) / width;
    const line = systemsByRow[currentBar.row];
    const bar = fullRow ? line.find(b=>fraction < b.right) || line[line.length-1] : currentBar;
    const closest = bar.points.slice(0,-1).reduce((a,b) =>
        Math.abs(fraction-b[1]) < Math.abs(fraction-a[1]) ? b : a);
    const onNote = point.y >= systems[bar.row].y && Math.abs(fraction-closest[1])*width*matrix.a <= 16;
    move(onNote ? (bar.number-1 + closest[0])*duration : startOfBar(bar.number-1), true);
});
$('lineBar').onclick = () => {
    $('jumpTo').value = selected+1;
    $('jump').showModal();
    $('jumpTo').focus();
    $('jumpTo').select();
};
$('goto').onsubmit = e => {
    e.preventDefault();
    $('jump').close();
    move(startOfBar(+$('jumpTo').value-1));
};
$('loop').onclick = () => {
    $('from').value = (loop ? loop[0] : selected)+1;
    $('to').value = (loop ? loop[1] : selected)+1;
    $('to').setCustomValidity('');
    $('clear').disabled = !loop || once;
    $('repeat').showModal();
};
$('from').oninput = $('to').oninput = () => $('to').setCustomValidity('');
$('setLoop').onsubmit = e => {
    e.preventDefault();
    const a = +$('from').value-1, b = +$('to').value-1;
    if (a>b) {
        $('to').setCustomValidity(t('结束小节不能早于起始小节。', 'The last bar must come after or match the first.'));
        $('to').reportValidity();
        return;
    }
    $('repeat').close();
    setLoop([a,b]);
    move(startOfBar(a));
    play();
};
$('clear').onclick = () => {setLoop(null); $('repeat').close();};
$('help').onclick = () => $('about').showModal();
$('showGuide').onclick = () => {$('guide').showModal(); $('guide').scrollTop = 0;};
for (const button of document.querySelectorAll('.close')) button.onclick = () => button.closest('dialog').close();
document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target.matches('input,select') && e.target.matches(':focus-visible')) return;
    if (e.code === 'Space') {
        if (e.target.matches('button:focus-visible') && e.target !== $('play')) return;
        e.preventDefault();
        if (!e.repeat) toggle();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        (e.shiftKey ? skip : step)(e.key==='ArrowLeft' ? -1 : 1);
    } else if (e.key === 'Home') {
        e.preventDefault();
        if (!e.repeat) reset();
    }
});
// Keep the score and controls stationary when a bar has a longer explanation.
const mobilePlayer = matchMedia('(max-width: 750px), (orientation: landscape) and (max-height: 560px)');
const tips = document.querySelector('.tips');
const barHints = tips.querySelector('.bar-hints');
function placeTips() {
    if (mobilePlayer.matches) {
        $('help').before($('showGuide'));
        document.querySelector('.reference-list').before(barHints);
    } else {
        tips.append(barHints, $('showGuide'));
    }
}
placeTips();
mobilePlayer.addEventListener('change', placeTips);

// Keep space for Safari's expanded controls even when the visual viewport
// momentarily reports the full screen during a rotation.
const short=Math.min(screen.width,screen.height);
const long=Math.max(screen.width,screen.height);
function fitViewport(){
  const viewport=window.visualViewport;
  if(document.querySelector('dialog[open]') || (viewport && viewport.scale>1.05))return;
  const root=document.documentElement;
  const height=Math.floor(Math.min(innerHeight,viewport?.height || innerHeight));
  root.style.setProperty('--visible',height+'px');
  const landscape=innerWidth>innerHeight;
  if(/iPhone|iPod/.test(navigator.userAgent) && short>=320 && short<=500 && long>=560){
    const usable=landscape?short-86:long-144;
    root.style.setProperty('--safe-screen',Math.max(210,usable)+'px');
  }else root.style.removeProperty('--safe-screen');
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
fitViewport();
render(0);
if (recording.startsWith('http') && !navigator.connection?.saveData) {
    warmTrack();
    getSamples().catch(() => {}); // First key press need not wait for the sample bank.
} else {
    audio.preload = 'metadata';
}
if (audio.readyState>=1) init();
