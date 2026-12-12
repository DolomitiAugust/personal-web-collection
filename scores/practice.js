'use strict';

// The player owns the score clock, loops and previews. Keep one media element
// with its existing transport listeners for all three recordings.
function createPractice({audio, mode, rate, beat, barDuration, steps, handSteps, time, sync, playState, onLoad, onChange, notify}) {
    const tracks = [
        {src: audio.src, steps},
        {src: new URL('left.mp3', audio.src).href, hand: 'left'},
        {src: new URL('right.mp3', audio.src).href, hand: 'right'}
    ];
    mode.value = '0';
    let track = tracks[0], pendingPlay = false;
    const remote = audio.src.startsWith('http');

    // Load the small score first. Then let the browser buffer the MP3 header.
    const network = navigator.connection;
    if (!network?.saveData) audio.preload = 'metadata';

    // Let the original recording start buffering first. On a range-capable
    // connection the browser can reuse the MP3 headers for quick hand changes.
    if (remote && !network?.saveData && !/2g$/.test(network?.effectiveType)) {
        audio.addEventListener('canplay', () => {
            if (track.needsFile || !audio.seekable.length || !audio.seekable.end(0)) return;
            for (const stem of tracks.slice(1)) {
                if (stem === track || stem.needsFile) continue;
                stem.header = new Audio();
                stem.header.preload = 'metadata';
                stem.warming = true;
                const ready = () => {
                    stem.warming = false;
                    stem.header.onloadedmetadata = stem.header.onsuspend = stem.header.onerror = null;
                    if (track !== stem || audio.src) return;
                    load(stem.src);
                    if (pendingPlay) start();
                };
                stem.header.onloadedmetadata = stem.header.onsuspend = stem.header.onerror = ready;
                stem.header.src = stem.src;
            }
        }, {once: true});
    }

    function start() {
        if (!audio.src) {
            pendingPlay = true;
            playState();
            if (track.needsFile) warmTrack();
            return;
        }
        pendingPlay = false;
        audio.playbackRate = +rate.value;
        const current = track;
        audio.play().catch(error => {
            if (current === track && error.name !== 'AbortError') {
                playState();
                notify('钢琴录音暂时无法播放，请重新加载。', 'Cannot play the recording. Reload to try again.');
            }
        });
    }

    function pause() {
        pendingPlay = false;
        audio.pause();
        playState();
    }

    function load(src) {
        onLoad();
        audio.defaultPlaybackRate = +rate.value;
        if (src) {
            audio.src = src;
            audio.preload = 'metadata';
        } else {
            audio.removeAttribute('src');
        }
        audio.load();
        audio.playbackRate = +rate.value;
        if (src) audio.currentTime = time();
    }

    // Only hosts without range support need a full copy for accurate jumps.
    async function warmTrack() {
        const current = track;
        if (current.local || current.loading) return;
        current.loading = true;
        try {
            const url = new URL(current.src);
            url.searchParams.set('full', '1');
            const response = await fetch(url);
            if (response.status !== 200) throw Error('Incomplete recording');
            const blob = await response.blob();
            if (!blob.size) throw Error('Empty recording');
            current.local = URL.createObjectURL(blob);
            // A slow response must not change the selected hand or interrupt playback.
            if (track === current && audio.paused) {
                load(current.local);
                if (pendingPlay) start();
            }
        } catch {
            if (track !== current) return;
            pause();
            notify('录音未加载完成，请重新选择声部或重试。', 'Recording unavailable. Select a hand or try again.');
        } finally {
            current.loading = false;
        }
    }

    function canSeek() {
        if (!remote || audio.src !== track.src) return true;
        if (audio.seekable.length && audio.seekable.end(0) > 0) return true;
        // Some browsers report empty ranges before they have any media data.
        if (!audio.seekable.length && audio.readyState < 2) return false;
        track.needsFile = true;
        const resume = !audio.paused;
        load(track.local);
        if (resume) start();
        else warmTrack();
        return false;
    }

    mode.addEventListener('change', () => {
        const next = tracks[+mode.value];
        if (!next || next === track) return;
        sync();
        const resume = pendingPlay || !audio.paused;
        track = next;
        // Step through attacks of the selected hand, grouping chords and rolls.
        if (!track.steps) track.steps = [...new Set(handSteps(track.hand))].sort((a,b) => a - b);
        // Opening the same URL twice before its first response can queue
        // a duplicate request. Wait for the in-flight header in that case.
        if (track.warming && track.header.networkState === HTMLMediaElement.NETWORK_LOADING) load();
        else load(track.needsFile ? track.local : track.src);
        if (resume) start();
        else if (track.needsFile) warmTrack();
        onChange();
    });

    // Negative phase means a grace note just before the next downbeat.
    const dots = Array.from({length: +beat.dataset.beats}, () => document.createElement('i'));
    beat.replaceChildren(...dots);
    let previous;
    function showBeat(phase) {
        const index = phase >= 1 ? -1 : Math.floor((phase < 0 ? 1 + phase : phase) * dots.length);
        if (index === previous) return;
        previous = index;
        dots.forEach((dot, i) => dot.classList.toggle('on', i === index));
    }

    // Range inputs round to milliseconds. Snap exact beats to the same side
    // of the boundary for the score, keyboard, dots and audio.
    function scrubTime(value) {
        const step = barDuration / dots.length;
        const nearest = Math.round(value / step) * step;
        return Math.abs(value - nearest) <= .0005 ? nearest : value;
    }

    return {
        includes: hand => !track.hand || track.hand === hand,
        get steps() { return track.steps; },
        get clock() {
            // A paused seek may land a sample before the requested note or beat.
            const actual = audio.currentTime;
            return audio.paused && Math.abs(actual - time()) < .00005 ? time() : actual;
        },
        get cached() { return !!track.local; },
        get playing() { return pendingPlay || !audio.paused; },
        canSeek, start, pause, showBeat, scrubTime
    };
}

// These arrangements use the same preview samples. Share one cached URL and
// only warm it when the user approaches the keyboard or note controls.
let sampleRequest;
function getSamples() {
    if (!sampleRequest) {
        sampleRequest = fetch('../closer/piano.json', {cache: 'force-cache'}).then(response => {
            if (!response.ok) throw Error('Missing samples');
            return response.json();
        }).catch(error => { sampleRequest = null; throw error; });
    }
    return sampleRequest;
}

if (!navigator.connection?.saveData) {
    const prepare = () => getSamples().catch(() => {});
    for (const id of ['keys', 'back', 'forward']) {
        document.getElementById(id).addEventListener('pointerenter', prepare, {once: true});
    }
}

// Use each player's own bar mapping, including pickups and repeated sections.
for (const button of document.querySelectorAll('.score-examples button')) {
    button.onkeydown = e => { if (e.code === 'Space') e.stopPropagation(); };
    button.onclick = () => {
        document.getElementById('jumpTo').value = button.value;
        document.getElementById('goto').requestSubmit();
        document.getElementById('lineBar').focus({preventScroll:true});
        document.querySelector('main').scrollIntoView({block:'start'});
    };
}
