'use strict';
const { t } = ArchiveLang;
const $ = id => document.getElementById(id);
const audio = $('audio'), sheet = $('sheet'), head = $('head'), seek = $('seek');
const duration = 240 / 130; // seconds per bar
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
const noteName = m => (selected >= 92 ? sharpNames : chromaticNames)[m % 12] + (Math.floor(m / 12) - 1);

// A0 through C8. Accidentals are applied before the octave is resolved
// so that, for instance, B♯4 and C5 use the same physical key.
const keyboard = $('keyboard');
const pianoKeys = new Map();
const pitchSteps = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
function keyNumber(name) {
    const [, letter, accidental, octave] = /^([A-G])([♯♭]?)(\d)$/.exec(name);
    const shift = accidental === '♯' ? 1 : accidental === '♭' ? -1 : 0;
    return 12 * (Number(octave) + 1) + pitchSteps[letter] + shift;
}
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

// Six complete octaves keep the key widths stable. Shift by just one octave
// for the high passage, with no half black keys at the window edges.
const compact = matchMedia('(max-width: 520px) and (orientation: portrait)');
function fitKeyboard() {
    const high = selected >= 88 && selected <= 90;
    const first = compact.matches ? (high ? 9 : 2) : 0; // C2 or C1, otherwise A0
    const count = compact.matches ? 42 : 52;
    keyboard.style.width = (52 * 100 / count) + '%';
    keyboard.style.transform = 'translateX(' + (-first * 100 / 52) + '%)';
}
compact.addEventListener('change', fitKeyboard);

// Fractions of a bar use the same audio clock as the score cursor.
const graceNotes = {
    11: [[0, 'F♯4', 13.65, 14]],
    12: [[0, 'C4', 9.65, 10]],
    52: [[0, 'D♯4', 6.65, 7]],
    83: [[0, 'F♯4', -.38, 0]],
    92: [[1, 'B♭1', -.76, -.38], [1, 'F2', -.38, 0]]
};
function keyEvents(bar) {
    const strokes = [];
    const n = bar.number;
    const rolled = [45,47,49,89,90,91,118].includes(n);
    const rollStart = n === 118 ? .25 : 0;
    function add(name, hand, start, end, tied = false) {
        strokes.push({name, midi: keyNumber(name), hand, start, end, tied, groupStart:start});
    }
    bar.notes.forEach((voice, part) => {
        voice.forEach(([label, , start], index) => {
            if (label === '休') return;
            if (n === 116 && part === 1) {
                add('G♯2', 'left', 0, 1/32);
                for (let i = 0; i < 32; i++) {
                    add(i % 2 ? 'G♯2' : 'G♯1', 'left', i/32, (i+1)/32);
                }
                return;
            }
            let end = voice[index + 1]?.[2] ?? 1;
            const short = part === 0 && (n <= 7 || (n === 8 && start < .5)
                || (n === 44 && start >= .375) || ([45,46,48,49].includes(n) && start === .8125)
                || (n === 50 && start < .5));
            if (short || (part === 1 && (n <= 4 || n === 117))) {
                end = start + (end - start) * .62;
            }
            const tied = label.startsWith('续 ');
            for (const name of label.replace(/^续 /, '').split(' + ')) {
                let hand = part === 1 ? 'left' : 'right';
                if (n === 89 || n === 91) hand = name === 'G7' ? 'left' : 'right';
                add(name, hand, start, end, tied);
            }
        });
    });
    for (const [part, name, from, to] of graceNotes[n] || []) {
        const hand = part === 1 ? 'left' : 'right';
        for (const note of strokes) {
            if (note.hand === hand && note.end === to / 16) note.end = from / 16;
        }
        add(name, hand, from / 16, to / 16);
    }
    if (rolled) {
        const roll = strokes.filter(s => s.start === rollStart && (s.hand === 'right' || n === 91));
        roll.sort((a,b) => a.midi - b.midi);
        roll.forEach((note,i) => note.start += i * .023 / duration);
    }
    return strokes.sort((a,b) => a.midi - b.midi);
}
const keyTrack = bars.map(keyEvents);
// Show the brief release before a repeated strike. Tied notes stay down.
keyTrack.forEach((events, index) => {
    for (const note of events) {
        const next = note.end === 1 ? keyTrack[index + 1] : events;
        const repeated = next?.some(s => s.midi === note.midi && !s.tied &&
            Math.abs(s.start - (note.end === 1 ? 0 : note.end)) < 1e-7);
        if (repeated) note.end -= Math.min(.028 / duration, (note.end - note.start) * .25);
    }
});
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
const signs = {
    tempo: ['♩ = 130','以四分音符为一拍，每分钟 130 拍。','music'],
    meter: ['4/4','每小节四拍，四分音符占一拍。','music'],
    flats: ['♭♭♭','三个降号，B、E、A 默认降半音。','music'],
    sharps: ['♯♯♯♯','四个升号，F、C、G、D 默认升半音。','music'],
    sharp: ['♯','升号，把这个音升高半音。','music'],
    flat: ['♭','降号，把这个音降低半音。','music'],
    natural: ['♮','还原号，取消这个音原有的升降。','music'],
    p: ['p','弱，轻柔地弹。'],
    mp: ['mp','中弱，声音稍轻。'],
    mf: ['mf','中强，力度稍强。'],
    f: ['f','强，弹得有力。'],
    ff: ['ff','很强，比 f 更有力度。'],
    sf: ['sf','突强，突出标记处的音或和弦。'],
    subito: ['subito p','突然转弱，进入这一拍就放轻。'],
    cresc: ['cresc.','渐强，逐渐增加力度。'],
    louder: ['<','渐强，沿着逐渐张开的两条线弹得更响。','hairpin'],
    softer: ['>','渐弱，沿着逐渐收拢的两条线放轻。','hairpin'],
    accent: ['>','重音，短尖角标出的这个音要突出。','music'],
    short: ['•','跳音，音符上方或下方有小圆点，弹后迅速离键。','music'],
    tenuto: ['–','保持音，短横线标出的音要弹足时值。','music'],
    dot: ['♩.','附点在音符右侧，增加原时值的一半。','music'],
    rest: ['𝄿','十六分休止符，这个声部停四分之一拍。','music'],
    rest8: ['𝄾','八分休止符，这个声部停半拍。','music'],
    rest4: ['𝄽','四分休止符，这个声部停一拍。','music'],
    tie: ['','延音线连接同音，合并时值，只按一次。','arc'],
    slur: ['','连奏线下的不同音要连贯地弹。','arc'],
    grace: ['𝆔','短倚音，带斜杠的小音符快速带出主音。','music'],
    roll: ['𝆃','琶奏，沿竖波浪线从低到高依次按键。','music'],
    octave: ['8va','虚线范围内的音升高一个八度。'],
    six: ['6','六连音，这里的六个音均分一拍。','music'],
    cross: ['l. h. ≫ r. h.','左手跨过右手，弹最上方的 G7。'],
    hold: ['𝄐','延长记号，演奏时可适当延长这个音。','music'],
    tremolo: ['𝅬','震音，三条斜线表示两个音快速交替。','music'],
    divide: ['𝄁','双细线表示分段，继续往下弹。','music'],
    final: ['𝄂','终止线，一细一粗，乐曲在这里结束。','music']
};
const inMeasure = {
    1:'tempo mp short', 2:'flats short', 3:'short rest4', 4:'short rest',
    5:'mf accent', 6:'short accent', 7:'short rest', 8:'slur softer divide',
    9:'p dot natural', 11:'grace tie', 12:'grace flat', 13:'flat', 14:'dot tie', 15:'tie flat',
    17:'flat', 20:'natural', 22:'dot tie', 23:'tie', 25:'mp accent', 26:'accent', 27:'accent',
    31:'cresc', 32:'louder divide', 33:'f', 34:'dot', 35:'tie', 37:'tie', 39:'tie',
    41:'tie', 42:'tie', 43:'louder tie', 44:'sf p short', 45:'p roll', 46:'tenuto natural',
    47:'roll tenuto', 48:'natural tie', 49:'mp roll', 50:'flat short', 51:'tenuto natural',
    52:'grace sharp', 53:'p rest', 56:'natural rest', 57:'mp rest', 59:'cresc tie',
    60:'louder natural divide', 61:'f tie', 62:'tie dot', 63:'tie', 65:'tie',
    66:'mp slur tie', 67:'tie', 68:'mp slur tie', 69:'tie', 70:'tie', 71:'louder tie',
    72:'ff tenuto divide', 73:'mf dot tie', 81:'f tie', 83:'grace sharp', 88:'louder ff slur',
    89:'subito octave roll', 90:'octave six roll', 91:'cross roll', 92:'grace sf accent',
    93:'sharps f slur', 94:'rest4 rest8', 95:'slur', 96:'rest4', 97:'slur', 98:'tie',
    99:'slur', 100:'tie', 101:'slur', 102:'rest4 rest8', 103:'slur', 104:'rest4 rest8',
    105:'sharps', 106:'hold tie', 107:'louder tie', 108:'f accent rest', 115:'sharp louder tie',
    116:'ff tremolo', 117:'p natural short', 118:'sf roll final'
};
const briefSigns = {
    tempo:'每分钟 130 拍', flats:'B、E、A 降半音', sharps:'F、C、G、D 升半音',
    sharp:'升半音', flat:'降半音', natural:'取消升降', p:'弱', mp:'中弱', mf:'中强', f:'强',
    ff:'很强', sf:'突强', subito:'突然转弱', cresc:'渐强', louder:'渐强', softer:'渐弱',
    accent:'重音', short:'跳音，弹后迅速离键', tenuto:'保持音，弹足时值', dot:'附点，时值增加一半',
    rest:'休止 ¼ 拍', rest8:'休止 ½ 拍', rest4:'休止一拍',
    tie:'延音线，同音只弹一次', slur:'连奏线，音与音连贯',
    grace:'短倚音，迅速带出主音', roll:'琶奏，从低到高依次弹', octave:'升高一个八度',
    six:'六连音，六个音均分一拍', cross:'左手跨过右手弹 G7', hold:'可适当延长',
    tremolo:'震音，两音快速交替', divide:'分段，继续弹奏', final:'全曲结束'
};
// The score data uses the original Chinese notation. Only display strings are localized.
const englishSigns = {
    tempo: ['130 BPM', 'Count one beat per quarter note, at 130 beats per minute.'],
    meter: ['Four beats per bar', 'Four beats in each bar. A quarter note gets one beat.'],
    flats: ['B, E and A flat', 'Three flats in the key signature lower B, E and A by a semitone.'],
    sharps: ['F, C, G and D sharp', 'Four sharps in the key signature raise F, C, G and D by a semitone.'],
    sharp: ['Up a semitone', 'A sharp raises the note by a semitone.'],
    flat: ['Down a semitone', 'A flat lowers the note by a semitone.'],
    natural: ['Cancel a sharp or flat', 'A natural cancels a previous sharp or flat on this note.'],
    p: ['Soft', 'Piano. Play softly.'],
    mp: ['Moderately soft', 'Mezzo piano. Play moderately softly.'],
    mf: ['Moderately loud', 'Mezzo forte. Play with a moderately strong tone.'],
    f: ['Loud', 'Forte. Play with a strong, full sound.'],
    ff: ['Very loud', 'Fortissimo. Play even louder than forte.'],
    sf: ['Sudden emphasis', 'Sforzando. Give the marked note or chord a sudden emphasis.'],
    subito: ['Suddenly soft', 'Drop to a soft dynamic as soon as you reach this beat.'],
    cresc: ['Get louder', 'Crescendo. Gradually increase the volume.'],
    louder: ['Get louder', 'Play louder as the two lines open out.'],
    softer: ['Get softer', 'Play more softly as the two lines come together.'],
    accent: ['Accent', 'Emphasize the note marked by the short wedge.'],
    short: ['Short and detached', 'Staccato. The dot above or below a note tells you to release the key quickly.'],
    tenuto: ['Hold the full value', 'Tenuto. Hold the note marked with a dash for its full value.'],
    dot: ['Add half the note value', 'A dot after a note adds half its original length.'],
    rest: ['Rest for ¼ beat', 'Sixteenth rest. Leave a quarter of a beat silent in this voice.'],
    rest8: ['Rest for ½ beat', 'Eighth rest. Leave half a beat silent in this voice.'],
    rest4: ['Rest for one beat', 'Quarter rest. Leave one beat silent in this voice.'],
    tie: ['Hold across the tie', 'A tie connects notes of the same pitch. Strike the key only once and hold for both values.'],
    slur: ['Play smoothly', 'Connect the different notes under a slur smoothly.'],
    grace: ['Quick grace note', 'Play the small slashed note quickly into the main note.'],
    roll: ['Roll from low to high', 'The wavy line marks a rolled chord. Play the notes in quick succession from low to high.'],
    octave: ['One octave higher', 'Play one octave higher for the length of the dashed line.'],
    six: ['Six notes in one beat', 'For this sextuplet, fit six evenly spaced notes into one beat.'],
    cross: ['Cross the left hand over to G7', 'Cross your left hand over your right to play the top G7.'],
    hold: ['Hold a little longer', 'A fermata lets you hold a note beyond its written length.'],
    tremolo: ['Alternate rapidly', 'Tremolo. Three slashes tell you to alternate the two notes rapidly.'],
    divide: ['Continue to the next section', 'A double bar line marks a new section. Keep playing.'],
    final: ['End of the piece', 'A thin bar line followed by a thick one marks the end of the piece.']
};
const englishTips = {
    1: 'Keep the right hand short and detached. Give the left-hand chord on beat 1 a little extra weight.',
    5: 'Move to mezzo forte. Accent both low octaves in the left hand, at the start and end of the bar.',
    8: 'Connect the right-hand notes and get softer in the second half of the bar.',
    11: 'On the second half of beat 4, play a quick F♯4 in the right hand before B♭3 and G4.',
    12: 'Hold the chord from the previous bar. On the second half of beat 3, lead into D♭4 with a quick C4.',
    15: 'Hold G4 in the upper voice of the right hand. Lower D4 by a semitone in the lower voice on beat 3.',
    23: 'The dotted half-note chord in the upper right-hand voice is tied from the previous bar.',
    31: 'Start getting louder here and reach forte in bar 33.',
    36: 'Hold the whole note tied from the previous bar in the upper right-hand voice. Bring in the lower voice on beat 2.',
    44: 'Accent beat 1 and then play softly. Keep the upper chords short and detached.',
    45: 'Roll the right-hand chord from bottom to top on beat 1.',
    47: 'Roll the first right-hand chord. Play the next one on the second half of beat 3.',
    49: 'After rolling the right-hand chord, hold for two and a half beats before changing chords.',
    52: 'At the end of beat 2, lead into E4 and G4 with a quick D♯4 in the right hand.',
    59: 'Hold B♭3 across the beat in the right hand and gradually get louder with both hands.',
    72: 'Play fortissimo. Strike once per beat in the right hand and sustain the tied notes in the left.',
    81: 'Give the left-hand octaves more weight. Listen for the syncopation between beats 3 and 4.',
    83: 'On beat 1, lead into G4 and C5 with a quick F♯4 in the right hand.',
    89: 'Drop suddenly to piano. The 8va mark means play an octave higher. The note labels show the actual keys.',
    90: 'Fit six evenly spaced notes into beat 4. Keep playing an octave higher.',
    91: 'Roll the chord on beat 1. The octave marking continues through beat 1 of the next bar.',
    92: 'Lead into B♭2 with two quick grace notes, B♭1 and F2, in the left hand. The right hand returns to the written octave after beat 1.',
    93: 'The key signature changes to four sharps. Hold the lower right-hand voice for all four beats.',
    106: 'The score shows a fermata on beat 1. The practice recording keeps a steady 130 BPM.',
    107: 'Hold the previous chord for two beats. The right hand moves to the low register for the last two beats.',
    115: 'B♯4 and C5 are the same key. Hold the final chord into the next bar.',
    116: 'Alternate rapidly between G♯1 and G♯2 with the left hand while the right holds the previous chord.',
    118: 'On beat 2, roll the right-hand chord from low to high and play the low octave with the left hand.'
};
function signEntry(id, brief = false) {
    const [symbol, explanation, style] = signs[id];
    const row = document.createElement('div');
    row.className = 'sign';
    const glyph = document.createElement('i');
    glyph.className = style || '';
    glyph.textContent = symbol;
    glyph.setAttribute('aria-hidden','true');
    const text = document.createElement('span');
    text.textContent = t(brief ? briefSigns[id] : explanation, englishSigns[id][brief ? 0 : 1]);
    if (brief) row.title = t(explanation, englishSigns[id][1]);
    row.append(glyph, text);
    return row;
}

function explain(bar) {
    let ids = inMeasure[bar.number];
    if (!ids && bar.number >= 73 && bar.number <= 87) ids = 'dot tie';
    if (!ids && bar.number >= 109 && bar.number <= 114) ids = 'accent rest';
    if (!ids && bar.notes[0][0][0].startsWith('续 ')) ids = 'tie';
    if (!ids && bar.notes[0].some(([pitch,span]) => pitch === '休' && span === '0.25 拍')) ids = 'rest';
    if (!ids && bar.notes[0].some(([pitch,span]) => pitch === '休' && span === '0.5 拍')) ids = 'rest8';
    const marked = ids ? ids.split(' ') : [];
    $('signs').replaceChildren(...marked.map(id => signEntry(id, true)));
    $('memo').textContent = t(bar.tip, englishTips[bar.number] || '');
}

const firstBeat = index => index * duration;
const leadIns = new Map([[82, .38], [91, .76]]);
const startOfBar = index => firstBeat(index) - (leadIns.get(index) || 0) * duration / 16;
const endOfBar = index => startOfBar(index + 1);
function atTime(time) {
    const current = Math.floor(time / duration + 1e-6);
    return Math.min(bars.length - 1, time >= endOfBar(current) - 1e-6 ? current + 1 : current);
}

const steps = bars.flatMap((bar, i) => bar.points.slice(0,-1).map(([t]) => (i + t) * duration));
const systemsByRow = systems.map((row, i) => bars.filter(b => b.row === i));
const defaultView = matchMedia('(min-width: 751px), (orientation: landscape) and (max-height: 560px)');
let fullRow = defaultView.matches, userZoom = false, activeRow = -1, currentBar = null;
const origin = 32, width = 531;
const paperX = fraction => origin + width * fraction;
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
    const line = systemsByRow[bar.row];
    const first = fullRow ? line[0] : bar;
    const last = fullRow ? line[line.length - 1] : bar;
    const x = first === line[0] ? origin : paperX(first.left) - .48;
    const right = last === line[line.length - 1] ? origin + width : paperX(last.right) + .48;
    const span = right - x;
    const labelSize = fullRow ? 6.8 : 5.8;
    const top = row.y - (126 - row.h)/2;
    const barCount = fullRow ? line.length : 1;
    const title = barCount > 1
        ? t('第 ' + first.number + ' 至 ' + last.number + ' 小节', 'Bars ' + first.number + '–' + last.number)
        : t('第 ' + bar.number + ' 小节', 'Bar ' + bar.number);
    attrs(sheet, {viewBox: [x, top - 10, span, 136].join(' '), 'aria-label': title});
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
        y:top+1, height:124, visibility:fullRow?'visible':'hidden'});
    attrs(head, {y1:top+1,y2:top+125});
    $('page').selectedIndex = bar.page-1;
    $('measure').textContent = bar.number;
    $('prev').disabled = selected === 0;
    $('next').disabled = selected === bars.length-1;
    const viewLabel = fullRow ? t('放大本节','Zoom in on this bar') : t('显示整行','Show full line');
    attrs($('view'), {'aria-pressed':String(!fullRow),'aria-label':viewLabel,title:viewLabel});
    $('zoomIcon').setAttribute('d', fullRow ?
        'M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6' :
        'M10 4v6H4m10-6v6h6m-6 10v-6h6M4 14h6v6');
    if (bar !== currentBar) {
        if (currentBar && (bar.number >= 93) !== (currentBar.number >= 93)) {
            for (const [midi,key] of pianoKeys) {
                key.title = noteName(midi);
                key.setAttribute('aria-label', key.title);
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
    const phase = position / duration - selected + .000001;
    const pts = currentBar.points;
    let j = 1;
    while (j < pts.length - 1 && pts[j][0] < phase) j++;
    const [t1,x1] = pts[j-1], [t2,x2] = pts[j];
    const x = paperX(x1 + (x2 - x1) * clamp((phase - t1) / (t2 - t1), 0, 1));
    attrs(head, {x1:x, x2:x, visibility:phase>=1?'hidden':'visible'});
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
    $('bpm').textContent = +(130 * audio.playbackRate).toFixed(1) + ' BPM';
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
