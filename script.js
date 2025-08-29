(function () {
    const hoursEl = document.querySelector('.hours');
    const minutesEl = document.querySelector('.minutes');
    const secondsEl = document.querySelector('.seconds');
    const msEl = document.querySelector('.ms');
    const startPauseBtn = document.getElementById('startPauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const lapBtn = document.getElementById('lapBtn');
    const clearLapsBtn = document.getElementById('clearLapsBtn');
    const lapsOl = document.getElementById('laps');

    let isRunning = false;
    let startTimestamp = 0; // epoch ms when started (minus elapsed)
    let elapsedMs = 0;      // accumulated elapsed when paused
    let rafId = 0;
    let lastLapElapsed = 0;
    let lapIndex = 0;

    function pad2(n) { return String(n).padStart(2, '0'); }
    function pad3(n) { return String(n).padStart(3, '0'); }

    function formatTime(ms) {
        const totalMs = Math.floor(ms);
        const hours = Math.floor(totalMs / 3600000);
        const minutes = Math.floor((totalMs % 3600000) / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);
        const millis = totalMs % 1000;
        return { hours, minutes, seconds, millis };
    }

    function render(ms) {
        const t = formatTime(ms);
        if (hoursEl) hoursEl.textContent = pad2(t.hours);
        if (minutesEl) minutesEl.textContent = pad2(t.minutes);
        if (secondsEl) secondsEl.textContent = pad2(t.seconds);
        if (msEl) msEl.textContent = '.' + pad3(t.millis);
    }

    function tick() {
        const now = performance.now();
        const current = now - startTimestamp;
        render(elapsedMs + current);
        rafId = requestAnimationFrame(tick);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        startTimestamp = performance.now();
        startPauseBtn.textContent = 'Pause';
        lapBtn.disabled = false;
        resetBtn.disabled = false;
        clearLapsBtn.disabled = lapsOl.children.length === 0;
        rafId = requestAnimationFrame(tick);
    }

    function pause() {
        if (!isRunning) return;
        isRunning = false;
        cancelAnimationFrame(rafId);
        const now = performance.now();
        elapsedMs += now - startTimestamp;
        startPauseBtn.textContent = 'Start';
    }

    function reset() {
        isRunning = false;
        cancelAnimationFrame(rafId);
        elapsedMs = 0;
        startTimestamp = 0;
        lastLapElapsed = 0;
        lapIndex = 0;
        render(0);
        startPauseBtn.textContent = 'Start';
        lapBtn.disabled = true;
        resetBtn.disabled = true;
        clearLapsBtn.disabled = true;
        lapsOl.innerHTML = '';
    }

    function lap() {
        const nowElapsed = isRunning ? elapsedMs + (performance.now() - startTimestamp) : elapsedMs;
        const diff = nowElapsed - lastLapElapsed;
        lastLapElapsed = nowElapsed;
        lapIndex += 1;

        const { hours, minutes, seconds, millis } = formatTime(nowElapsed);
        const total = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${pad3(millis)}`;
        const d = formatTime(diff);
        const delta = `${pad2(d.hours)}:${pad2(d.minutes)}:${pad2(d.seconds)}.${pad3(d.millis)}`;

        const li = document.createElement('li');
        const idx = document.createElement('span'); idx.className = 'lap-index'; idx.textContent = `#${pad2(lapIndex)}`;
        const time = document.createElement('span'); time.className = 'lap-time'; time.textContent = total;
        const deltaEl = document.createElement('span'); deltaEl.className = 'lap-diff'; deltaEl.textContent = `+${delta}`;
        li.appendChild(idx); li.appendChild(time); li.appendChild(deltaEl);
        lapsOl.appendChild(li);
        clearLapsBtn.disabled = false;
    }

    function toggleStartPause() { isRunning ? pause() : start(); }

    startPauseBtn.addEventListener('click', toggleStartPause);
    resetBtn.addEventListener('click', reset);
    lapBtn.addEventListener('click', lap);
    clearLapsBtn.addEventListener('click', () => { lapsOl.innerHTML = ''; clearLapsBtn.disabled = true; });

    // Initialize view
    render(0);
})();


