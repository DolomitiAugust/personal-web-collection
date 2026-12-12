'use strict';
const { t } = ArchiveLang;
const $ = id => document.getElementById(id);
const audio = $('audio'), sheet = $('sheet'), head = $('head'), seek = $('seek');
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
const sharpNames = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const noteName = m => (selected < 40 ? sharpNames : chromaticNames)[m % 12] + (Math.floor(m / 12) - 1);

// A0 through C8.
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

// In portrait, show C2 through B6. The part spans D2 through F♯6.
const compact = matchMedia('(max-width: 520px) and (orientation: portrait)');
function fitKeyboard() {
    const count = compact.matches ? 35 : 52;
    const first = compact.matches ? 9 : 0;
    keyboard.style.width = (52 * 100 / count) + '%';
    keyboard.style.transform = 'translateX(' + (-first * 100 / 52) + '%)';
}
compact.addEventListener('change', fitKeyboard);

const bars = systems.flatMap((system,row) => system.bars.map(bar => ({...bar,row,page:system.page})));
const startOfBar = index => bars[index].t;
const endOfBar = index => bars[index].end;
const barName = n => n === 0 ? t('弱起','Pickup') : String(n);
function atTime(time) {
    const i = bars.findIndex(bar => time < bar.end - .000001);
    return i < 0 ? bars.length - 1 : i;
}

// Include notes tied into the next measure. On pause, show the complete rolled chord.
const keyTrack = bars.map(bar => notes.filter(([start,end]) =>
    start < bar.end - .000001 && end > bar.t + .000001));
let pressed = new Map(), lastState;
function followKeyboard(time) {
    const active = new Map();
    for (const [start,end,midi,h,name,onset] of keyTrack[selected]) {
        if (time < (audio.paused ? onset : start) - .000001 || time >= end - .000001) continue;
        // Both staves can use the same key, as on E4 in bar 1.
        const key = active.get(midi) || {};
        key[h ? 'left' : 'right'] = name;
        active.set(midi,key);
    }
    const state = [...active.values()].map(key => [key.left,key.right].join(':')).join('/');
    if (state === lastState) return;
    lastState = state;
    for (const midi of pressed.keys()) {
        if (!active.has(midi)) pianoKeys.get(midi).classList.remove('pressed','left','right');
    }
    const labels = {left:[], right:[]};
    for (const [midi,hands] of active) {
        const key = pianoKeys.get(midi);
        key.classList.add('pressed');
        for (const hand of ['left','right']) {
            key.classList.toggle(hand,!!hands[hand]);
            if (hands[hand]) labels[hand].push(hands[hand]);
        }
    }
    const left = labels.left.join(' ') || '—';
    const right = labels.right.join(' ') || '—';
    $('leftNotes').textContent = left;
    $('rightNotes').textContent = right;
    keyboard.setAttribute('aria-label',t('钢琴键盘，左手 ' + left + '，右手 ' + right, 'Piano keyboard, left hand ' + left + ', right hand ' + right));
    pressed = active;
}

const signs = {
    tempo: ['♩ = 54','每分钟 54 拍','54 beats per minute','以四分音符为一拍，每分钟 54 拍。开头的弱起占两拍。','Each quarter note lasts one beat. The two-beat pickup precedes bar 1.'],
    sharp: ['♯','升高半音','Raise a semitone','开头调号中的三个升号表示 F、C 和 G 都升高半音。','The opening key signature raises F, C and G by one semitone.'],
    pedal: ['Ped.','踩下延音踏板','Pedal down','踩下右踏板。手指离键后，声音仍会延续。','Press the sustain pedal so notes ring after the keys are released.'],
    release: ['✱','松开延音踏板','Release pedal','星号处松开右踏板。紧接着出现 Ped. 时，松开后再踩下。','Lift the sustain pedal. If Ped. follows, press it again after releasing.'],
    tie: ['','延音线，同音只弹一次','Tie · play once','连线两端的音高相同，按住琴键，时值相加。','A tie joins two notes of the same pitch. Hold the key for their combined length.','arc'],
    trill: ['tr','颤音，与上方相邻音快速交替','Trill with the upper note','第 4、24 小节在 E 与上方的 F♯ 之间快速交替，保持左手节奏平稳。','In bars 4 and 24, alternate E and F♯ rapidly over a steady left hand.'],
    roll: ['∿','琶音，从低到高依次弹','Roll upward','第 20 小节右手和弦旁的竖波线表示琶音。依次弹出 A3、B3 和 E4。','The vertical wavy line in bar 20 indicates a rolled chord. Play A3, B3 and E4 in quick succession.','roll'],
    dot: ['♩.','附点延长一半时值','Dot · add half','音符或休止符右边的附点使原时值增加一半。','A dot after a note or rest adds half its original duration.'],
    natural: ['♮','还原为本位音','Natural','取消该音的升降变化。临时记号通常对本小节内同一八度的同名音有效。','Cancel the sharp or flat. An accidental normally applies to that pitch and octave for the rest of the bar.'],
    flat: ['♭','降低半音','Lower a semitone','第 41 小节起调号变为两个降号，B 和 E 降低半音。','From bar 41, the two flats in the key signature lower B and E.'],
    double: ['‖','双纵线，下一小节转调','Double bar · key change','第 40 小节末的双纵线标出转调。这里没有反复记号，接着弹第 41 小节。','The double bar after bar 40 marks a key change. Continue directly to bar 41.'],
    end: ['𝄂','终止线，乐曲结束','Final barline','第 51 小节末的一细一粗两条线表示全曲结束。','The thin and thick lines at the end of bar 51 mark the end of the piece.']
};
function signEntry(id, brief = false) {
    const [symbol,zh,en,detail,english,style] = signs[id];
    const row = document.createElement('div');
    row.className = 'sign';
    const glyph = document.createElement('i');
    glyph.className = style || 'music';
    if (id === 'end') glyph.className = 'endLine';
    else if (id === 'roll') {
        glyph.innerHTML = '<svg width="16" height="24" viewBox="0 0 16 24" aria-hidden="true"><path d="M8 1q-7 3 0 6t0 6t0 6q4 2 0 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
    } else glyph.textContent = symbol;
    glyph.setAttribute('aria-hidden','true');
    const text = document.createElement('span');
    text.textContent = brief ? t(zh,en) : t(detail,english);
    if (brief) row.title = t(detail,english);
    row.append(glyph, text);
    return row;
}
function explain(bar) {
    $('signs').replaceChildren(...bar.signs.map(id => signEntry(id,true)));
    const tips = {
        0: t('开头是两拍弱起。先休止四分之三拍，再用右手弹出 E5。','The two-beat pickup starts with three quarters of a beat of rest before E5.'),
        3: t('左手第三拍的两个 D 都要升高半音。','In beat three, raise both left-hand D notes by a semitone.'),
        20: t('第三拍右手依次弹 A3、B3、E4。','On beat three, roll A3, B3 and E4 with the right hand.'),
        40: t('注意左手的临时升降记号，下一小节转入降 B 大调。','Watch the accidentals in the left hand before the change to B-flat major.'),
        41: t('从这里开始，调号中的两个降号分别是 B♭ 和 E♭。','From here on, the key signature has B♭ and E♭.')
    };
    $('memo').textContent = tips[bar.n] || '';
}

const defaultView = matchMedia('(min-width: 751px), (orientation: landscape) and (max-height: 560px)');
let fullRow = defaultView.matches, userZoom = false, activeRow = -1, currentBar = null;
$('glyphs').innerHTML = glyphs;
$('language').onclick = () => ArchiveLang.set(t('en', 'zh'));
function localizePlayer() {
    $('language').lang = t('en', 'zh-CN');
    notify(...notice);
    document.querySelector('.reference-list').replaceChildren(...Object.keys(signs).map(id => signEntry(id)));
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
    const line = row.bars;
    const first = fullRow ? line[0] : bar;
    const last = fullRow ? line[line.length-1] : bar;
    const [left,y,w,h] = row.box;
    const x = first.n === line[0].n ? left : first.x - 12;
    const right = last.n === line[line.length-1].n ? left + w : last.right + 12;
    const span = right - x;
    const size = fullRow ? 265 : 208;
    const title = first.n === 0 ? barName(0) : t('第 ' + first.n + ' 小节', 'Bar ' + first.n);
    const top = y - (4380-h)/2;
    attrs(sheet, {viewBox: [x, top - 420, span, 4800].join(' '),
        'aria-label':fullRow ? title + t(' 至第 ' + last.n + ' 小节',' to bar ' + last.n) : title});
    sheet.classList.toggle('zoomed', !fullRow);
    attrs($('scoreWindow'), {x, y, width:span, height:h, viewBox:[x,y,span,h].join(' ')});
    if (activeRow !== bar.row) {
        activeRow = bar.row;
        $('staff').innerHTML = row.svg;
    }
    $('bars').innerHTML = (fullRow ? line : [bar]).map(b => {
        const active = b.n === bar.n ? 'active' : '';
        const part = loop && !once && b.n >= loop[0] && b.n <= loop[1] ? ' looped' : '';
        return '<text data-bar="' + b.n + '" x="' + (b.x+78) +
            '" y="' + (top-120) + '" class="' + active + part +
            '" style="font-size:' + size + 'px">' + barName(b.n) + '</text>';
    }).join('');
    attrs($('highlight'), {x:bar.x,width:bar.right-bar.x,
        y:top+4, height:4360, visibility:fullRow?'visible':'hidden'});
    attrs(head, {y1:bar.n === 0 ? y+676 : y+4, y2:y+h-525});
    $('page').selectedIndex = bar.page-1;
    $('measure').textContent = barName(bar.n);
    $('prev').disabled = selected === 0;
    $('next').disabled = selected === bars.length-1;
    const viewLabel = fullRow ? t('放大本节','Zoom in on this bar') : t('显示整行','Show full line');
    attrs($('view'), {'aria-pressed':String(!fullRow),'aria-label':viewLabel,title:viewLabel});
    $('zoomIcon').setAttribute('d',fullRow ?
        'M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6' :
        'M10 4v6H4m10-6v6h6m-6 10v-6h6M10 20v-6H4');
    if (bar !== currentBar) {
        if (currentBar && (bar.n >= 40) !== (currentBar.n >= 40)) {
            for (const [midi,key] of pianoKeys) {
                key.title = noteName(midi);
                key.setAttribute('aria-label',key.title);
            }
        }
        currentBar = bar;
        explain(bar);
        fitKeyboard();
    }
}
function render(time) {
    position = clamp(time,0,total);
    const nextBar = atTime(position);
    if (!currentBar || selected !== nextBar) {
        selected = nextBar;
        drawScore();
    }
    const pts = currentBar.points;
    let j = 1;
    while (j < pts.length - 1 && pts[j][0] < position) j++;
    const [t1,x1] = pts[j-1], [t2,x2] = pts[j];
    const x = x1 + (x2 - x1) * clamp((position - t1) / (t2 - t1), 0, 1);
    attrs(head, {x1:x,x2:x,visibility:position >= currentBar.end?'hidden':'visible'});
    followKeyboard(position);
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
    sampleRequest=fetch('../closer/piano.json').then(response=>{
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
        pair[0]===pair[1] ? barName(pair[0]) : pair.map(barName).join('–');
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
audio.addEventListener('error', () => notify('暂时无法加载钢琴录音，请重新加载。', 'Cannot load the recording. Refresh the page to try again.'));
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
    $('bpm').textContent = +(54 * audio.playbackRate).toFixed(1) + ' BPM';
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
    if (item) return move(+item.dataset.start,true);
    const label = e.target.closest('[data-bar]');
    if (label) return move(startOfBar(+label.dataset.bar),true);
    const matrix = sheet.getScreenCTM();
    const point = new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const line = systems[currentBar.row].bars;
    const bar = fullRow ? line.find(b => point.x < b.right) || line[line.length-1] : currentBar;
    const closest = bar.points.slice(0,-1).reduce((a,b) =>
        Math.abs(point.x-b[1]) < Math.abs(point.x-a[1]) ? b : a);
    const onNote = point.y >= systems[currentBar.row].box[1] && Math.abs(point.x-closest[1])*matrix.a <= 16;
    move(onNote ? closest[0] : bar.t,true);
});
$('lineBar').onclick = () => {
    $('jumpTo').value = selected;
    $('jump').showModal();
    $('jumpTo').focus();
    $('jumpTo').select();
};
$('goto').onsubmit = e => {
    e.preventDefault();
    $('jump').close();
    move(startOfBar(+$('jumpTo').value));
};
$('loop').onclick = () => {
    $('from').value = (loop ? loop[0] : selected);
    $('to').value = (loop ? loop[1] : selected);
    $('to').setCustomValidity('');
    $('clear').disabled = !loop || once;
    $('repeat').showModal();
};
$('from').oninput = $('to').oninput = () => $('to').setCustomValidity('');
$('setLoop').onsubmit = e => {
    e.preventDefault();
    const a = +$('from').value, b = +$('to').value;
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
    audio.preload = recording.startsWith('data:') ? 'auto' : 'metadata';
}
if (audio.readyState>=1) init();
