// main.js
// Initialization, Play/Editor view switching, Campaign progression, and Game Loop

let lastTime = 0;
let isPlaying = false;
let animationFrameId = null;

const btnEditor = document.getElementById('btn-editor');
const btnPlay = document.getElementById('btn-play');
const btnMute = document.getElementById('btn-mute');
const btnNextLevel = document.getElementById('btn-next-level');
const btnRetry = document.getElementById('btn-retry');
const viewEditor = document.getElementById('view-editor');
const viewGame = document.getElementById('view-game');

function init() {
    initTextures();
    updateDynamicTextures(0, true);
    initMap();
    setupEditorUI();
    updateFOV();
    drawMapEditor();
    startGame(false);
}

btnEditor.addEventListener('click', () => {
    if (!isPlaying) return;
    stopGame();
});

btnPlay.addEventListener('click', () => {
    if (isPlaying) return;
    startGame(true);
});

if (btnMute) {
    btnMute.addEventListener('click', () => {
        if (typeof toggleMuteAudio === 'function') toggleMuteAudio();
    });
}

if (btnNextLevel) {
    btnNextLevel.addEventListener('click', () => {
        const nextIdx = (currentLevelIndex + 1) % CAMPAIGN_LEVELS.length;
        loadCampaignLevel(nextIdx);
        hideOverlayBanner();
        saveMapSnapshot();
        resetGame(true);
        try { gameCanvas.requestPointerLock(); } catch (_) {}
    });
}

if (btnRetry) {
    btnRetry.addEventListener('click', () => {
        resetGame(false);
        try { gameCanvas.requestPointerLock(); } catch (_) {}
    });
}

document.getElementById('fov').addEventListener('input', () => {
    updateFOV();
});

document.getElementById('crt-toggle').addEventListener('change', (e) => {
    document.getElementById('crt-overlay').style.display = e.target.checked ? 'block' : 'none';
});

function startGame(withPointerLock = true) {
    isPlaying = true;
    btnPlay.classList.add('active');
    btnEditor.classList.remove('active');

    viewGame.classList.add('active');
    viewEditor.classList.remove('active');

    saveMapSnapshot();
    resetGame(false);

    if (withPointerLock && gameCanvas.requestPointerLock) {
        try { gameCanvas.requestPointerLock(); } catch (_) {}
    }

    lastTime = performance.now();
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(gameLoop);
}

function stopGame() {
    isPlaying = false;
    isMouseDown = false;
    for (const k of Object.keys(keys)) keys[k] = false;
    hideOverlayBanner();

    btnEditor.classList.add('active');
    btnPlay.classList.remove('active');

    viewEditor.classList.add('active');
    viewGame.classList.remove('active');

    if (document.pointerLockElement === gameCanvas) {
        document.exitPointerLock();
    }
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    restoreMapSnapshot();
    drawMapEditor();
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isPlaying) {
        stopGame();
    } else if (!isPlaying && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (typeof undoMapEdit === 'function') undoMapEdit();
    }
});

function gameLoop(time) {
    if (!isPlaying) return;

    const dt = (time - lastTime) / 1000;
    lastTime = time;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    window.currentDt = safeDt;

    updatePlayer(safeDt);
    if (typeof updateEntities === 'function') {
        updateEntities(safeDt);
    }
    renderFrame();

    animationFrameId = requestAnimationFrame(gameLoop);
}

window.onload = init;
