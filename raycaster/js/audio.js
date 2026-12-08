// audio.js
// Procedural Web Audio SFX Engine for Crapcaster

const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let noiseBuffers = {};
let isMuted = false;

function initAudio() {
    if (!AudioCtxClass) return;
    if (!audioCtx) {
        audioCtx = new AudioCtxClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
}

window.addEventListener('click', initAudio);
window.addEventListener('keydown', initAudio);

function toggleMuteAudio() {
    isMuted = !isMuted;
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = isMuted ? 'SFX: OFF' : 'SFX: ON';
    return isMuted;
}

function getNoiseBuffer(durationSecs) {
    if (!audioCtx) return null;
    const key = String(durationSecs);
    if (noiseBuffers[key]) return noiseBuffers[key];
    const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * durationSecs));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    noiseBuffers[key] = buffer;
    return buffer;
}

function playShootSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;

    // Punchy low boom + noisy blast for shotgun
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.35);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + 0.32);

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.75, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.33);

    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseSource.start(t);

    // Sub kick thump
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.14);
    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(0.55, t);
    oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
}

function playPistolSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.14);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.12);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.45, t);
    nGain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    noiseSource.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noiseSource.start(t);

    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.28, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.09);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
}

function playChaingunSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.08);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, t);
    filter.frequency.exponentialRampToValueAtTime(280, t + 0.07);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.35, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.07);
    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseSource.start(t);

    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260 + Math.random() * 40, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.06);
    const oGain = audioCtx.createGain();
    oGain.gain.setValueAtTime(0.2, t);
    oGain.gain.exponentialRampToValueAtTime(0.01, t + 0.06);
    osc.connect(oGain);
    oGain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
}

function playPlasmaSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1100, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.16);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.26, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.17);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
}

function playExplosionSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.7);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, t);
    filter.frequency.exponentialRampToValueAtTime(45, t + 0.65);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.95, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.68);
    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseSource.start(t);
}

function playHitSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.18);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, t);
    filter.frequency.linearRampToValueAtTime(180, t + 0.15);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.42, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.16);
    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseSource.start(t);
}

function playKillSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.28);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.32, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.29);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
}

let lastWalkTime = 0;
function playWalkSFX(isSprinting) {
    if (!audioCtx || isMuted) return;
    const now = performance.now();
    const interval = isSprinting ? 260 : 390;
    if (now - lastWalkTime < interval) return;
    lastWalkTime = now;

    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSprinting ? 72 : 58, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.08);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.16, t);
    gainNode.gain.linearRampToValueAtTime(0.01, t + 0.08);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
}

function playPickupSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.setValueAtTime(780, t + 0.06);
    osc.frequency.setValueAtTime(1040, t + 0.12);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.16, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.24);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
}

function playPlayerHurtSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.22);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.4, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.23);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
}

function playEmptyClickSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(850, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.04);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.1, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.045);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
}

function playDoorSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.linearRampToValueAtTime(62, t + 0.28);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, t);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.24, t);
    gainNode.gain.linearRampToValueAtTime(0.01, t + 0.3);
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.31);
}

function playKnifeSFX() {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = getNoiseBuffer(0.1);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, t);
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.24, t);
    gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noiseSource.start(t);
}

function playLevelClearSFX() {
    if (!audioCtx || isMuted) return;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, i) => {
        const t = audioCtx.currentTime + i * 0.09;
        const osc = audioCtx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
    });
}
