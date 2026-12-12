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
    const prefetch = remote && !navigator.connection?.saveData;

    function start() {
        if (!audio.src) {
            pendingPlay = true;
            playState();
            warmTrack();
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
            audio.preload = 'auto';
        } else {
            audio.removeAttribute('src');
        }
        audio.load();
        audio.playbackRate = +rate.value;
        if (src) audio.currentTime = time();
    }

    function useLocalTrack() {
        if (!track.local || audio.src === track.local) return false;
        load(track.local);
        return true;
    }

    // Keep the original stream available during prefetch. On a hand change,
    // fetch the new file only once and wait for precise seeking before playing.
    async function warmTrack() {
        const current = track;
        if (current.local || current.loading) return;
        current.loading = true;
        try {
            const url = new URL(current.src);
            url.searchParams.set('full', '1');
            const response = await fetch(url, {priority: audio.src ? 'low' : 'high'});
            if (response.status !== 200) throw Error('Incomplete recording');
            const blob = await response.blob();
            if (!blob.size) throw Error('Empty recording');
            current.local = URL.createObjectURL(blob);
            // A slow response must not change the selected hand or interrupt playback.
            if (track === current && audio.paused) {
                useLocalTrack();
                if (pendingPlay) start();
            }
        } catch {
            if (track !== current) return;
            if (!audio.src) {
                pause();
                notify('录音未加载完成，请重新选择声部或重试。', 'Recording unavailable. Select a hand or try again.');
            } else if (audio.paused) {
                audio.preload = 'metadata';
            }
        } finally {
            current.loading = false;
        }
    }

    function canSeek() {
        if (audio.src !== track.src || !remote || !audio.seekable.length || audio.seekable.end(0) > 0) return true;
        // Some servers return a non-seekable stream. Do not let it play from zero.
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
        load(remote ? track.local : track.src);
        if (resume) start();
        else if (remote) warmTrack();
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
        canSeek, useLocalTrack, prefetch, warmTrack, start, pause, showBeat, scrubTime
    };
}
