'use strict';
const { t } = ArchiveLang;
const $ = id => document.getElementById(id);
const audio = $('audio'), sheet = $('sheet'), head = $('head'), seek = $('seek');
const bars=order.map(n=>written[n-1]);
const idx=n=>n-1;
const duration = 240 / 63.4; // seconds per bar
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
 return {start:start+n.roll/duration,groupStart:start,end:start+n.d/16-(repeat?.024/duration:0),midi:n.m,hand:n.hand===1?'left':'right',name:n.name[0].toUpperCase()+n.name.slice(1).replace('b','♭').replace('#','♯')};
}).sort((a,b)=>a.midi-b.midi));
fitKeyboard();
let pressed = new Map();
let lastState;
function followKeyboard(fraction) {
    const active = new Map();
    for (const note of keyTrack[selected]) {
        const start = audio.paused ? note.groupStart : note.start;
        if (fraction >= start && fraction < note.end) {
            const other = active.get(note.midi);
            active.set(note.midi, other && other.hand!==note.hand ? {...note,hand:'both'} : note);
        }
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
        if(note.hand==='both'){labels.left.push(note.name);labels.right.push(note.name)}
        else labels[note.hand].push(note.name);
    }
    const left = labels.left.join(' ') || '—';
    const right = labels.right.join(' ') || '—';
    $('leftNotes').textContent = left;
    $('rightNotes').textContent = right;
    keyboard.setAttribute('aria-label', t('钢琴键盘，左手 ' + left + '，右手 ' + right, 'Piano keyboard, left hand ' + left + ', right hand ' + right));
    pressed = active;
}
const dictionary={
 meter:['4/4','每小节四拍。每拍可以分为四个十六分音符。','Count four quarter-note beats to a bar, with four sixteenths in each beat.'],
 bass:['𝄢','低音谱号的两个点夹着 F3 所在的线。开头两行谱表都用低音谱号。','The dots on the bass clef surround the F3 line. Both hands start in bass clef.'],
 div:['1 e & a','每拍数四下，遇到三十二分音符时再把其中一格平分。','Count four sixteenths per beat. Divide a single subdivision in half for a pair of thirty-seconds.'],
 pedal:['Ped.','在 Ped. 处踩下延音踏板，抬起处见竖线。simile 表示后面沿用相同处理。','Press the sustain pedal at Ped. and release at the end mark. Simile means to continue in the same manner.'],
 dot:['♩.','附点使音符或休止符的时值增加一半。','A dot adds half of the original duration to a note or rest.'],
 tie:['','弧线连起相同音高时，只需按下一次，保持到延音结束。','A tie connects equal pitches. Play once and hold for the combined duration.'],
 slur:['⌒','乐句线下的旋律要连贯，句尾轻轻提腕。','Shape the notes under a slur as one phrase. Lift the wrist gently at the end.'],
 flats:['4♭','降 A 大调的调号是降 B、降 E、降 A 和降 D。','A♭ major has four flats, B♭, E♭, A♭ and D♭.'],
 sharp:['♯','G 大调的调号里有升 F。临时升号把音再提高半音，还原号取消升降。','In G major, F is sharp. A written sharp raises a natural pitch by a semitone. A natural sign cancels the accidental.'],
 octave:['8va','虚线上方的 8va 表示右手旋律高八度演奏。琴键上显示实际弹奏的音。','Play the indicated line one octave higher until the bracket ends. The keys show sounding pitches.'],
 voice:['𝅗𝅥','同一谱表上符干方向相反时，分开看每个声部的节奏。','Read the rhythms of the two voices independently when stems point in opposite directions.'],
 roll:['〰','竖波浪线表示从最低音到最高音依次快速落键。','A vertical wavy line means to roll the chord from the bottom up.']
};
const lessons=[
 [1,4,'pedal','两手都读低音谱号。左手先落低音，右手等一个十六分休止再进入。每小节换一次踏板。','Both hands begin in bass clef. Start with the bass, then enter one sixteenth later with the right hand. Change pedal each bar.'],
 [5,7,'tie','左手低音跳向双音时提前移腕，延音线下的和弦只弹一次。','Move your wrist toward the next left-hand interval while the bass rings. Hold tied chords without striking again.'],
 [8,8,'bass','上方谱表在最后一个音前换成高音谱号。右手从降 B3 跳到降 B4。','The upper staff changes to treble clef just before the final note. Jump from B♭3 to B♭4.'],
 [9,12,'div','右手同音反复时手指靠近琴键，左手每四个十六分音符为一组。','Keep your fingers close to the repeated melody notes. Group the left hand into four sixteenths per beat.'],
 [13,15,'div','先单练右手的短休止和快音，再让左手分解和弦保持均匀。','Practice the brief rests and quick notes in the melody alone, then add the even left-hand pattern.'],
 [16,18,'sharp','第 17 小节第三拍两手都有还原 E。进入第 18 小节时注意左手的降 E。','Watch for E natural in both hands on beat three of bar 17. Return to E♭ in the next bar.'],
 [19,20,'voice','保持右手上方的长音。第 20 小节第三拍，右手下方的降 D 单独进入。','Keep the upper notes ringing while the lower D♭ enters on beat three of bar 20.'],
 [21,24,'dot','副歌从第一拍的最后一个十六分音符进入。右手双音一起落键，让最高音稍突出。','Enter on the last sixteenth of the first beat. Land both notes together and bring out the upper melody.'],
 [25,28,'slur','右手双音先单练最上方的旋律。左手大跳时，目光提前移到下一个低音。','Learn the top line alone before adding the lower note. Look toward each new bass note before the jump.'],
 [29,29,'sharp','第三拍末尾的短休止之后，最后一个音是还原 B，接入 G 大调。','After the short break, play B natural at the end of the bar to lead into G major.'],
 [30,33,'sharp','调号改为一个升号，所有 F 默认升高半音。试着把熟悉的旋律移低半音来听。','The new key signature has one sharp, F♯. Listen for the familiar melody a semitone lower.'],
 [34,35,'sharp','第 34 小节后半段注意升 D。第 35 小节回到还原 D。','Look for D♯ in the second half of bar 34. Return to D natural in bar 35.'],
 [36,37,'tie','听清长音的结束位置。第 37 小节末尾的八度要保持到下一小节。','Follow each tie to its end. Hold the last octave of bar 37 across the barline.'],
 [38,41,'tie','这一遍副歌开始时接着上一小节的长音。右手弹双音，左手保持流动。','Sustain the chord across the barline into this chorus. Keep the broken chords moving under the melody.'],
 [42,45,'slur','右手双音的上声部要连贯，左手换和弦时避免加重每个音。','Connect the top notes of each interval and keep the accompaniment light through the chord changes.'],
 [46,48,'octave','第 46 小节开头两个十六分音符照谱弹，从第一个三音和弦开始高八度。先慢练右手落点。','Play the first two notes of bar 46 as written. Shift up an octave at the first three-note chord. Practice the jumps slowly.'],
 [49,49,'voice','上声部在八度线内继续高八度。下声部按谱面原位弹，第三拍注意两手短音的对齐。','Continue the upper melody one octave higher under the bracket. Play the lower voice at written pitch and align the short attacks on beat three.'],
 [50,53,'flats','调号回到四个降号。右手先听清副歌旋律，再加入下方的和声音。','Return to four flats. Play the chorus melody alone before adding the harmony under it.'],
 [54,56,'octave','右手从第 54 小节第一个和弦开始高八度，外侧两音保持八度，中间音轻一些。','At the first chord of bar 54, play an octave higher. Keep the outside notes aligned and the inner note light.'],
 [57,57,'octave','高八度记号到最后一组降 B 八度为止。小节末尾的降 E4 回到谱面音高。','Finish the octave shift on the B♭ octave. Return to written pitch for the last E♭4.'],
 [58,59,'voice','右手旋律逐渐放松。第 59 小节里，分别数清上方旋律和下方长音。','Ease into the ending. Count the upper melody and the lower sustained notes independently in bar 59.'],
 [60,61,'roll','把延音带到最后一小节。第三拍从低到高依次弹响右手和弦，等余音消失。','Carry the tie into the last bar. On beat three roll the right-hand chord upward and let it ring.']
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
 const symbol=document.createElement('span');
 symbol.textContent=bar.chords.join('   ·   ');
 label.append(symbol);
 $('signs').append(label);
 $('memo').textContent=t(zh,en);
}
const startOfBar = index => index*duration;
const endOfBar = index => (index+1)*duration;
const atTime = time => Math.min(bars.length-1,Math.floor(time/duration+1e-6));
const steps=bars.flatMap((bar,i)=>bar.attacks.map(t=>(i+t)*duration));
const systemsByRow = systems.map((row, i) => written.filter(b => b.row === i));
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
    written.forEach((bar, i) => {
        if (!i || bar.page !== written[i-1].page) {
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

const landscapeTight = matchMedia('(orientation:landscape) and (max-height:560px)');
landscapeTight.addEventListener('change',()=>{if(currentBar)drawScore()});
function drawScore() {
    const bar = bars[selected], row = systems[bar.row];
    const line = systemsByRow[bar.row];
    const first = fullRow ? line[0] : bar;
    const last = fullRow ? line[line.length - 1] : bar;
    const x = first === line[0] ? origin : paperX(first.left) - .48;
    const right = last === line[line.length - 1] ? origin + width : paperX(last.right) + .48;
    const span = right - x;
    const pad = first.pad;
    const clefs = $('barClefs');
    clefs.innerHTML=pad?first.lead:'';
    clefs.setAttribute('transform','translate('+(x-pad)+' 0)');
    const labelSize = fullRow ? 7.6 : 5.8;
    const trim=landscapeTight.matches ? row.trim : 0;
    const top = row.y - 1 + trim;
    const scoreHeight = row.h - 2*trim;
    const barCount = fullRow ? line.length : 1;
    const title = barCount > 1
        ? t('第 ' + first.number + ' 至 ' + last.number + ' 小节', 'Bars ' + first.number + '–' + last.number)
        : t('第 ' + bar.number + ' 小节', 'Bar ' + bar.number);
    attrs(sheet, {viewBox: [x-pad, top - 10, span+pad, scoreHeight+13].join(' '), 'aria-label': title});
    sheet.classList.toggle('zoomed', !fullRow);
    attrs($('scoreWindow'), {x, y:row.y, width:span, height:row.h, viewBox:[x,row.y,span,row.h].join(' ')});
    if (activeRow !== bar.row) {
        activeRow = bar.row;
        $('staff').innerHTML = row.svg;
    }
    $('bars').innerHTML = (fullRow ? line : [bar]).map(b => {
        const active = b === bar ? 'active' : '';
        const part = loop && !once && idx(b.number) >= loop[0] && idx(b.number) <= loop[1] ? ' looped' : '';
        return '<text data-bar="' + (b.number-1) + '" x="' + (paperX(b.left)+1.5-pad) +
            '" y="' + (top-2) + '" class="' + active + part +
            '" style="font-size:' + labelSize + 'px">' + b.number + '</text>';
    }).join('');
    attrs($('highlight'), {x:paperX(bar.left), width:width*(bar.right - bar.left),
        y:top+1, height:scoreHeight, visibility:fullRow?'visible':'hidden'});
    attrs(head, {y1:top+1,y2:top+scoreHeight+1});
    $('page').selectedIndex = bar.page-1;
    $('measure').textContent = bar.number;
    if(!fullRow && [48,56].includes(bar.number)){
        $('bars').insertAdjacentHTML('beforeend','<text class="oct-label" x="'+(x-pad+14)+'" y="'+(top-2)+'">8va</text>');
    }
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
    const chosen=[null,null,null];
    const beat=bars[selected].number-1+time-selected;
    if (time<bars.length) for(const n of shownTimes) {
        if (+n.dataset.start<=beat+1e-6 && +n.dataset.end>beat+1e-6)chosen[+n.dataset.voice]=n;
    }
    if(chosen.every((n,i)=>n===activeNotation[i]))return;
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
        pair[0]===pair[1] ? String(order[pair[0]]) : pair.map(v=>order[v]).join('–');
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
    $('bpm').textContent = +(63.4 * audio.playbackRate).toFixed(1) + ' BPM';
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
$('page').onchange = event => move(startOfBar(idx(1+Number(event.target.value))));
$('view').onclick = () => {userZoom = true; fullRow = !fullRow; drawScore();};
defaultView.addEventListener('change', () => {
    if (!userZoom) {fullRow = defaultView.matches; drawScore();}
});
sheet.addEventListener('click', e => {
    const item = e.target.closest('[data-start]');
    if(item){
        const at=+item.dataset.start;
        return move((idx(Math.floor(at)+1)+at%1)*duration,true);
    }
    const label = e.target.closest('[data-bar]');
    if (label) return move(startOfBar(idx(+label.dataset.bar+1)), true);
    const matrix = sheet.getScreenCTM();
    const point = new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const fraction = (point.x - origin) / width;
    const line = systemsByRow[currentBar.row];
    const bar = fullRow ? line.find(b=>fraction < b.right) || line[line.length-1] : currentBar;
    const closest = bar.points.slice(0,-1).reduce((a,b) =>
        Math.abs(fraction-b[1]) < Math.abs(fraction-a[1]) ? b : a);
    const onNote = point.y >= systems[bar.row].y && Math.abs(fraction-closest[1])*width*matrix.a <= 16;
    move((idx(bar.number)+(onNote?closest[0]:0))*duration, true);
});
$('lineBar').onclick = () => {
    $('jumpTo').value = order[selected];
    $('jump').showModal();
    $('jumpTo').focus();
    $('jumpTo').select();
};
$('goto').onsubmit = e => {
    e.preventDefault();
    $('jump').close();
    move(startOfBar(idx(+$('jumpTo').value)));
};
$('loop').onclick = () => {
    $('from').value = order[loop ? loop[0] : selected];
    $('to').value = order[loop ? loop[1] : selected];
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
