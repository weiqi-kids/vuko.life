// First screen: the drawing behind the play button, the frequency readout and
// the drawers. Presentation only; sound and breathing logic stay in app.js.
(function () {
    const field = document.getElementById('field');
    const canvas = document.getElementById('beatField');
    if (!field || !canvas) return;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const $ = id => document.getElementById(id);

    const playing = () => isRecording || isDemoMode;
    const beatNow = () => (isRecording ? currentBeatFreq : getPresetTargetBeat());

    // Two sets of rings, one per ear. The further apart the two tones, the
    // further apart the centres, so the crossing pattern gets denser with the
    // beat frequency. It drifts slowly; it never flickers at the beat rate.
    let spread = null, drift = 0, level = 0, last = 0, frame = 0;

    function targetSpread() {
        const t = Math.log(beatNow() / 3) / Math.log(40 / 3);
        return 0.09 + 0.25 * Math.max(0, Math.min(1, t));
    }

    function draw() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const R = Math.min(w / (2 + 2 * 0.34), h / 2) - 1;
        const gap = Math.max(7, R / 38);
        const hole = parseFloat(getComputedStyle(field).getPropertyValue('--hole')) || 56;
        ctx.strokeStyle = getComputedStyle(canvas).color;
        ctx.lineWidth = 1 + level * 1.4;
        for (const side of [-1, 1]) {
            const x = w / 2 + side * spread * R, y = h / 2;
            for (let r = gap * (drift % 1); r < R; r += gap) {
                if (r < 2) continue;
                // fade in at the centre and out at the rim, so the drift has no visible seam
                ctx.globalAlpha = 0.62 * Math.min(1, r / (gap * 3), (R - r) / (gap * 3));
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
        // keep the play button on clear ground
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, hole, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    function micLevel() {
        if (!isRecording || noMicMode || !dataArray) return 0;
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 8) {
            const v = (dataArray[i] - 128) / 128;
            sum += v * v;
        }
        return Math.min(1, Math.sqrt(sum / (dataArray.length / 8)) * 8);
    }

    function tick(now) {
        frame = 0;
        const dt = Math.min(0.1, (now - last) / 1000);
        if (dt >= 0.03) {
            last = now;
            const goal = targetSpread();
            spread += (goal - spread) * Math.min(1, dt * 5);
            level += (micLevel() - level) * 0.15;
            if (playing()) drift += dt * 0.35;
            draw();
            if (!playing() && Math.abs(goal - spread) < 0.0005) return;
        }
        frame = requestAnimationFrame(tick);
    }

    function wake() {
        if (spread === null || still.matches) {
            spread = targetSpread();
            level = 0;
            draw();
            return;
        }
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }

    function text(id, value) {
        const el = $(id);
        if (el && el.textContent !== value) el.textContent = value;
    }

    function readout() {
        const beat = beatNow();
        text('beatValue', String(+beat.toFixed(2)));
        text('earLeft', String(CONFIG.BASE_FREQUENCY));
        text('earRight', String(+(CONFIG.BASE_FREQUENCY + beat).toFixed(2)));
        const clock = $('sessionClock');
        if (clock) {
            clock.hidden = !isRecording;
            if (isRecording) clock.textContent = formatTime(currentSessionDuration);
        }
        document.body.classList.toggle('is-playing', playing());
    }

    document.addEventListener('DOMContentLoaded', () => {
        wake();
        readout();
        setInterval(readout, 500);
        new ResizeObserver(() => { if (spread !== null) draw(); }).observe(canvas);
        new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        const btn = $('heroPlayBtn');
        if (btn) new MutationObserver(() => { readout(); wake(); }).observe(btn, { attributes: true, attributeFilter: ['class'] });
        document.addEventListener('change', e => {
            if (e.target && e.target.name === 'binauralPreset') { readout(); wake(); }
        });

        // Drawers: one open at a time. On wide screens the four tabs share a row
        // and the open panel sits under the whole row.
        const tabs = Array.from(document.querySelectorAll('.drawer-tab button'));
        tabs.forEach(tab => tab.addEventListener('click', () => {
            const open = tab.getAttribute('aria-expanded') !== 'true';
            tabs.forEach(t => {
                const on = t === tab && open;
                t.setAttribute('aria-expanded', on ? 'true' : 'false');
                $(t.getAttribute('aria-controls')).hidden = !on;
            });
            if (open && tab.getAttribute('aria-controls') === 'panelMusic' &&
                !$('musicSearchInput').value.trim() && allMusicItems.length) {
                renderSearchResults(allMusicItems);
            }
            if (open) {
                $(tab.getAttribute('aria-controls')).scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
            }
        }));
    });
})();
