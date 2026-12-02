// ============================
// EXODUS - DEEP SPACE SURVIVAL ENGINE
// ============================

const AI_PROVIDERS = {
    gemini: {
        name: 'Google Gemini',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
        defaultModel: 'gemini-3.5-flash-lite',
        fallbacks: ['gemini-3.8-flash', 'gemini-3.6-flash'],
        keyUrl: 'https://aistudio.google.com/apikey',
        placeholder: 'AIza...'
    },
    groq: {
        name: 'Groq',
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        defaultModel: 'openai/gpt-oss-120b',
        fallbacks: ['openai/gpt-oss-20b'],
        keyUrl: 'https://console.groq.com/keys',
        placeholder: 'gsk_...'
    },
    mistral: {
        name: 'Mistral',
        endpoint: 'https://api.mistral.ai/v1/chat/completions',
        defaultModel: 'mistral-small-latest',
        fallbacks: [],
        keyUrl: 'https://console.mistral.ai/api-keys',
        placeholder: 'Mistral API key...'
    },
    openrouter: {
        name: 'OpenRouter',
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        defaultModel: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        fallbacks: ['google/gemma-4-31b-it:free', 'openrouter/free'],
        keyUrl: 'https://openrouter.ai/keys',
        placeholder: 'sk-or-v1-...'
    }
};

const CONFIG = {
    apiEndpoint: AI_PROVIDERS.openrouter.endpoint,
    model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    fallbackModel: 'google/gemma-4-31b-it:free',
    maxTokens: 850
};

const DEPRECATED_MODELS = new Set([
    'poolside/laguna-xs-2.1:free',
    'google/gemini-2.0-flash-exp:free',
    'google/gemini-2.0-pro-exp-02-05:free',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'llama-3.3-70b-versatile',
    'llama-3.1-8b-instant'
]);

function detectProviderFromKey(key) {
    const k = String(key || '').trim();
    if (k.startsWith('AIza')) return 'gemini';
    if (k.startsWith('gsk_')) return 'groq';
    if (k.startsWith('sk-or-')) return 'openrouter';
    return null;
}

function getConfiguredProvider() {
    const key = localStorage.getItem('openrouter_key') || '';
    const detected = detectProviderFromKey(key);
    if (detected) return detected;
    const saved = localStorage.getItem('ai_provider');
    if (saved && AI_PROVIDERS[saved]) return saved;
    return 'gemini';
}

function isModelValidForProvider(providerId, modelId) {
    const m = String(modelId || '').trim();
    if (!m || DEPRECATED_MODELS.has(m)) return false;
    if (providerId === 'openrouter') return m.includes('/');
    if (providerId === 'groq') return m.startsWith('openai/gpt-oss-') || !m.includes('/');
    if (providerId === 'gemini') return !m.includes('/') && m.startsWith('gemini-');
    if (providerId === 'mistral') return !m.includes('/') && !m.startsWith('gemini-');
    return !m.includes('/');
}

/** Return the configured model for the active provider, migrating retired defaults cleanly. */
function getConfiguredModel(providerId = getConfiguredProvider()) {
    const provider = AI_PROVIDERS[providerId] || AI_PROVIDERS.gemini;
    const saved = localStorage.getItem('openrouter_model');
    if (!saved || !isModelValidForProvider(providerId, saved)) {
        if (saved) localStorage.setItem('openrouter_model', provider.defaultModel);
        return provider.defaultModel;
    }
    return saved;
}

// Audio Context and Sounds
let audioContext = null;
const audioSettings = {
    masterVolume: 0.7,
    sfxVolume: 0.8,
    ambientVolume: 0.5
};

// Sound effect generators using Web Audio API
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
}

function playSound(type) {
    if (audioSettings.masterVolume === 0 || audioSettings.sfxVolume === 0) return;

    try {
        const ctx = initAudio();
        if (ctx.state === 'suspended') ctx.resume();

        const volume = audioSettings.masterVolume * audioSettings.sfxVolume;

        switch (type) {
            case 'keypress':
                playTone(ctx, 800, 0.03, 'square', volume * 0.3);
                break;
            case 'submit':
                playTone(ctx, 400, 0.1, 'sawtooth', volume * 0.4);
                setTimeout(() => playTone(ctx, 600, 0.1, 'sawtooth', volume * 0.3), 50);
                break;
            case 'error':
                playTone(ctx, 200, 0.2, 'sawtooth', volume * 0.5);
                setTimeout(() => playTone(ctx, 150, 0.3, 'sawtooth', volume * 0.4), 100);
                break;
            case 'success':
                playTone(ctx, 523, 0.1, 'sine', volume * 0.4);
                setTimeout(() => playTone(ctx, 659, 0.1, 'sine', volume * 0.4), 100);
                setTimeout(() => playTone(ctx, 784, 0.15, 'sine', volume * 0.5), 200);
                break;
            case 'pickup':
                playTone(ctx, 600, 0.08, 'sine', volume * 0.4);
                setTimeout(() => playTone(ctx, 900, 0.12, 'sine', volume * 0.5), 80);
                break;
            case 'door':
                playNoise(ctx, 0.3, volume * 0.3);
                playTone(ctx, 100, 0.3, 'sine', volume * 0.2);
                break;
            case 'terminal':
                for (let i = 0; i < 5; i++) {
                    setTimeout(() => playTone(ctx, 1000 + Math.random() * 500, 0.02, 'square', volume * 0.2), i * 30);
                }
                break;
            case 'alert':
                playTone(ctx, 880, 0.15, 'square', volume * 0.5);
                setTimeout(() => playTone(ctx, 660, 0.15, 'square', volume * 0.5), 200);
                setTimeout(() => playTone(ctx, 880, 0.15, 'square', volume * 0.5), 400);
                break;
            case 'victory':
                const notes = [523, 659, 784, 1047];
                notes.forEach((freq, i) => {
                    setTimeout(() => playTone(ctx, freq, 0.3, 'sine', volume * 0.5), i * 200);
                });
                break;
            case 'ambient':
                playAmbientHum(ctx);
                break;
        }
    } catch (e) {
        console.warn('Audio playback failed:', e);
    }
}

function playTone(ctx, frequency, duration, type, volume) {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
}

function playNoise(ctx, duration, volume) {
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.value = 500;

    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.start();
}

let ambientNodes = [];

function playAmbientHum(ctx) {
    if (ambientNodes.length > 0) return;

    if (audioSettings.masterVolume === 0 || audioSettings.ambientVolume === 0) return;
    const volume = audioSettings.masterVolume * audioSettings.ambientVolume * 0.4;
    
    const room = (typeof gameState !== 'undefined' && gameState.currentRoom) ? gameState.currentRoom.toLowerCase() : '';
    
    // Generate brown/pink noise buffer for a realistic rumble
    const bufferSize = ctx.sampleRate * 2; 
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02; // Brown noise approximation
        lastOut = data[i];
        data[i] *= 3.5; 
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    // Filter to shape the noise based on the room
    const filter = ctx.createBiquadFilter();
    
    // Check if the AI dynamically generated ambiance for this room
    const dynamicAmbiance = (gameState.discoveredRooms && gameState.discoveredRooms[gameState.currentRoom]) 
                                ? gameState.discoveredRooms[gameState.currentRoom].ambientAudio : null;

    if (dynamicAmbiance) {
        filter.type = dynamicAmbiance.filterType || 'lowpass';
        filter.frequency.value = dynamicAmbiance.frequency || 150;
        if (filter.type === 'bandpass') filter.Q.value = 0.5;
    } else if (room.includes('reactor') || room.includes('engine') || room.includes('power')) {
        filter.type = 'lowpass';
        filter.frequency.value = 80; // Deep, heavy rumble
    } else if (room.includes('medical') || room.includes('cryo') || room.includes('lab')) {
        filter.type = 'bandpass';
        filter.frequency.value = 600; // Sterile, airy HVAC hiss
        filter.Q.value = 0.5;
    } else if (room.includes('bridge') || room.includes('comms') || room.includes('nav')) {
        filter.type = 'lowpass';
        filter.frequency.value = 300; // Medium drone
    } else {
        // Default / Storage
        filter.type = 'lowpass';
        filter.frequency.value = 150; // Distant hollow hum
    }

    const gainNode = ctx.createGain();
    gainNode.gain.value = volume;

    noiseSrc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noiseSrc.start();

    // Store for stopping later
    ambientNodes = [noiseSrc, filter, gainNode];
}

function stopAmbient() {
    if (ambientNodes && ambientNodes.length > 0) {
        const nodesToStop = ambientNodes;
        ambientNodes = [];
        
        const gainNode = nodesToStop[2]; 
        try {
            const ctx = gainNode.context;
            gainNode.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
            
            setTimeout(() => {
                nodesToStop.forEach(node => {
                    try {
                        if (node.stop) node.stop();
                        node.disconnect();
                    } catch(e) {}
                });
            }, 200);
        } catch (e) {
            nodesToStop.forEach(node => {
                try { if (node.stop) node.stop(); node.disconnect(); } catch(e) {}
            });
        }
    }
    
    if (typeof ambientInterval !== 'undefined' && ambientInterval) {
        clearInterval(ambientInterval);
        ambientInterval = null;
    }
}

// Direction mappings
const DIRECTION_MAP = {
    'north': { opposite: 'south', dx: 0, dy: -120 },
    'south': { opposite: 'north', dx: 0, dy: 120 },
    'east': { opposite: 'west', dx: 140, dy: 0 },
    'west': { opposite: 'east', dx: -140, dy: 0 },
    'up': { opposite: 'down', dx: 0, dy: 0, floor: 1 },
    'down': { opposite: 'up', dx: 0, dy: 0, floor: -1 },
    'fore': { opposite: 'aft', dx: 0, dy: -120 },
    'aft': { opposite: 'fore', dx: 0, dy: 120 },
    'port': { opposite: 'starboard', dx: -140, dy: 0 },
    'starboard': { opposite: 'port', dx: 140, dy: 0 },
    'front': { opposite: 'back', dx: 0, dy: -120 },
    'forward': { opposite: 'back', dx: 0, dy: -120 },
    'back': { opposite: 'front', dx: 0, dy: 120 },
    'backward': { opposite: 'front', dx: 0, dy: 120 },
    'left': { opposite: 'right', dx: -140, dy: 0 },
    'right': { opposite: 'left', dx: 140, dy: 0 }
};

// Monochrome Vector Icon Library (16x16 viewBox)
const ICON_PATHS = {
    cryo: '<path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13"/>',
    map: '<path d="M1 3l4.5-1.5L10.5 3 15 1.5v11l-4.5 1.5L5.5 12.5 1 14V3zm4.5-1.5v11m5-9.5v11"/>',
    pin: '<path d="M8 15s5-4.5 5-8.5a5 5 0 0 0-10 0C3 10.5 8 15 8 15z"/><circle cx="8" cy="6.5" r="1.8"/>',
    compass: '<circle cx="8" cy="8" r="6.5"/><path d="M10.5 5.5L9 9l-3.5 1.5L7 7z"/>',
    deck1: '<rect x="2" y="2" width="12" height="12"/><path d="M7 5h1.5v6M6.5 11h3.5"/>',
    deck2: '<rect x="2" y="2" width="12" height="12"/><path d="M6 6a2 2 0 1 1 3.5 1.3L6 11h4"/>',
    deck3: '<rect x="2" y="2" width="12" height="12"/><path d="M6 5.5h3.5L7.5 8a2 2 0 1 1-1.5 3"/>',
    bag: '<path d="M5 5V3.5a3 3 0 0 1 6 0V5M2.5 5h11l1 9h-13l1-9z"/>',
    crate: '<path d="M2 4l6-2.5L14 4v8l-6 2.5L2 12V4zm0 0l6 2.5L14 4M8 6.5v8"/>',
    hand: '<path d="M4 9V4.5a1 1 0 0 1 2 0V8m0-4.5a1 1 0 0 1 2 0V8m0-3.5a1 1 0 0 1 2 0V8m0-2a1 1 0 0 1 2 0V11a4 4 0 0 1-4 4H6a4 4 0 0 1-3-1.5L1.5 11"/>',
    scroll: '<path d="M4 2h9a1.5 1.5 0 0 1 0 3H4v9h8V5M4 2a1.5 1.5 0 0 0-1.5 1.5V13A1.5 1.5 0 0 0 4 14.5M6 7h4M6 10h4"/>',
    palette: '<circle cx="8" cy="8" r="6.5"/><circle cx="6" cy="5.5" r="0.8"/><circle cx="10" cy="6" r="0.8"/><circle cx="5.5" cy="9.5" r="0.8"/><circle cx="10" cy="10.5" r="1.2"/>',
    blood: '<path d="M8 1.5S3.5 6.8 3.5 10a4.5 4.5 0 0 0 9 0C12.5 6.8 8 1.5 8 1.5z"/>',
    shield: '<path d="M8 1.5L2.5 4v4.2c0 3.4 2.4 5.6 5.5 6.5 3.1-.9 5.5-3.1 5.5-6.5V4L8 1.5z"/>',
    med: '<rect x="2" y="4" width="12" height="10"/><path d="M5.5 4V2.5h5V4M8 6.5v5M5.5 9h5"/>',
    terminal: '<rect x="1.5" y="2.5" width="13" height="11"/><path d="M4 6l2.5 2L4 10M8 10h4"/>',
    puzzle: '<path d="M3 3h4v1.5a1.5 1.5 0 1 0 2 0V3h4v4h-1.5a1.5 1.5 0 1 0 0 2H13v4H3V3z"/>',
    skull: '<circle cx="8" cy="6.5" r="4.5"/><path d="M5.5 11v3h5v-3M6 6.5h1M9 6.5h1M7 11v3M9 11v3"/>',
    crew: '<circle cx="8" cy="5" r="2.8"/><path d="M2.5 14a5.5 5.5 0 0 1 11 0"/>',
    radiation: '<circle cx="8" cy="8" r="1.5"/><circle cx="8" cy="8" r="6.5"/><path d="M8 6.5L5.2 2.5M8 6.5l2.8-4M6.5 8L2 8.5M9.5 8l4.5.5M7 9.3L5.5 13.5M9 9.3l1.5 4.2"/>',
    rocket: '<path d="M8 1.5c2.5 2 3.5 5 3.5 8L8 12.5 4.5 9.5C4.5 6.5 5.5 3.5 8 1.5zM4.5 9.5L2 12l2.5.5M11.5 9.5L14 12l-2.5.5M8 12.5v2"/><circle cx="8" cy="6.5" r="1.2"/>',
    wrench: '<path d="M10.5 2a3.5 3.5 0 0 0-3.3 4.6L2.5 11.3a1.4 1.4 0 0 0 2 2l4.7-4.7A3.5 3.5 0 0 0 14 5.5l-2 2-1.5-1.5 2-2A3.5 3.5 0 0 0 10.5 2z"/>',
    book: '<path d="M2.5 3h4.5a1.5 1.5 0 0 1 1 1.4V14a1.5 1.5 0 0 0-1-1H2.5V3zm11 0H9a1.5 1.5 0 0 0-1 1.4V14a1.5 1.5 0 0 1 1-1h4.5V3z"/>',
    monitor: '<rect x="1.5" y="2" width="13" height="9"/><path d="M5.5 14h5M8 11v3"/>',
    key: '<circle cx="5.2" cy="8" r="3"/><path d="M8.2 8h6.3M12 8v2.5M14.2 8v2"/>',
    weapon: '<path d="M2 5h11.5v2.5H9.5l-1 2H6l-1.5 4H2l1-4H2V5z"/>',
    earth: '<circle cx="8" cy="8" r="6.5"/><path d="M1.5 8h13M8 1.5a9 9 0 0 1 0 13M8 1.5a9 9 0 0 0 0 13"/>',
    bolt: '<path d="M9.5 1.5L3.5 9H8l-1.5 5.5L12.5 7H8l1.5-5.5z"/>',
    air: '<path d="M2 6h8.5a1.5 1.5 0 1 0-1.5-1.5M2 9h10.5a1.5 1.5 0 1 1-1.5 1.5M2 12h6"/>',
    flashlight: '<path d="M2 6.5h6.5L11 4.5h3v7h-3l-2.5-2H2v-3zM5 8h1.5"/>',
    disk: '<path d="M2.5 2h9l2 2v10h-11V2zm2.5 0v4h5V2M4.5 14v-4h7v4"/>',
    alert: '<path d="M8 2L1.5 13.5h13L8 2zM8 6.5v3.5M8 11.5v.5"/>',
    heart: '<path d="M8 13.5S2 9.5 2 5.5A3.2 3.2 0 0 1 8 4a3.2 3.2 0 0 1 6 1.5c0 4-6 8-6 8z"/>',
    lift: '<rect x="3" y="1.5" width="10" height="13"/><path d="M8 4l2.2 2.5H5.8L8 4zm0 8l2.2-2.5H5.8L8 12z"/>',
    space: '<circle cx="8" cy="8" r="2.2"/><path d="M1.5 10.5c3.5 1.8 9.5-1.5 13-5"/>',
    radar: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3"/><path d="M8 8l4.2-4.2"/>',
    hash: '<path d="M5.5 2l-1 12M11.5 2l-1 12M2 6h12M2 10h12"/>',
    log: '<rect x="3" y="1.5" width="10" height="13"/><path d="M5.5 5h5M5.5 8h5M5.5 11h3.5"/>',
    run: '<circle cx="10" cy="3" r="1.3"/><path d="M4.5 7l3-1.5 2 2 3-.5M7.5 8.5L5.5 13.5M9.5 7.5L11 12l2.5 1.5"/>',
    loop: '<path d="M13 5.5A5.5 5.5 0 0 0 3.5 4M3 10.5A5.5 5.5 0 0 0 12.5 12M13 2.5v3h-3M3 13.5v-3h3"/>',
    clock: '<circle cx="8" cy="8" r="6.5"/><path d="M8 4v4l2.8 1.8"/>',
    comms: '<path d="M4.5 2.5h2l1 3-1.5 1a8 8 0 0 0 3.5 3.5l1-1.5 3 1v2A2 2 0 0 1 11.5 13.5C6.2 13.5 2.5 9.8 2.5 4.5a2 2 0 0 1 2-2z"/>',
    badge: '<rect x="2" y="3.5" width="12" height="9"/><circle cx="5.5" cy="7.5" r="1.4"/><path d="M8.5 6.5h3.5M8.5 9h3.5"/>',
    gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>',
    lungs: '<path d="M8 2v5M8 5C5.5 5 3 7 2.5 11c-.3 1.8.8 2.5 2 2.5 1.5 0 2.5-1 2.5-2.5V6M8 5c2.5 0 5 2 5.5 6 .3 1.8-.8 2.5-2 2.5-1.5 0-2.5-1-2.5-2.5V6"/>',
    flame: '<path d="M8 1.5c1 2.5 4 4 4 7.5a4 4 0 0 1-8 0c0-2 1-3.5 2-4.5.3 1.3 1 2 1.8 2.2-.3-1.8 0-3.7.2-5.2z"/>',
    door: '<rect x="3.5" y="1.5" width="9" height="13"/><circle cx="10.5" cy="8" r="0.8"/>',
    spark: '<path d="M8 1.5l1.5 5 5 1.5-5 1.5L8 14.5l-1.5-5-5-1.5 5-1.5L8 1.5z"/>',
    brain: '<path d="M8 3a3 3 0 0 0-3 3c-1.4.3-2 1.5-1.5 2.8-.6.8-.5 2.2.8 3a2.5 2.5 0 0 0 3.7 1.2V3zm0 0a3 3 0 0 1 3 3c1.4.3 2 1.5 1.5 2.8.6.8.5 2.2-.8 3A2.5 2.5 0 0 1 8 13V3z"/>',
    star: '<path d="M8 1.5l2 4.2 4.5.6-3.2 3.2.8 4.5L8 11.8 3.9 14l.8-4.5L1.5 6.3 6 5.7 8 1.5z"/>',
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
    gem: '<path d="M4 2.5h8l2.5 3.5L8 14 1.5 6 4 2.5zm-2.5 3.5h13"/>',
    lab: '<path d="M6 2h4M7 2v4l-4 7.5h10L9 6V2"/>',
    target: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r="0.8"/>',
    bunk: '<path d="M2 6v7M14 9v4M2 10h12M2 8h5a2 2 0 0 1 2 2"/>',
    trophy: '<path d="M4 2h8v4a4 4 0 0 1-8 0V2zM2 3h2v3H2V3zm10 0h2v3h-2V3zM7 10h2v3H7v-3zm-2 3h6v1H5v-1z"/>',
    lock: '<rect x="3" y="7" width="10" height="7"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>',
    mystery: '<path d="M5.5 5.8a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 2M8 12.8v.4"/>',
    eye: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
    alien: '<path d="M8 2C4.5 2 3 4.8 3 7.8c0 3 2.8 6.2 5 6.2s5-3.2 5-6.2C13 4.8 11.5 2 8 2z"/><path d="M5 7.5l2 1M11 7.5l-2 1M6.5 11h3"/>',
    hourglass: '<path d="M4 2h8M4 14h8M4.5 2c0 3.5 3.5 4.5 3.5 6s-3.5 2.5-3.5 6M11.5 2c0 3.5-3.5 4.5-3.5 6s3.5 2.5 3.5 6"/>',
    water: '<path d="M2 7c1.5 1.5 3 1.5 4.5 0s3-1.5 4.5 0 2.5 1.5 3 0M2 11c1.5 1.5 3 1.5 4.5 0s3-1.5 4.5 0 2.5 1.5 3 0"/>',
    bot: '<rect x="3" y="4.5" width="10" height="8"/><path d="M8 4.5V2M5.5 8h1M9.5 8h1M5.5 10.5h5"/>',
    crown: '<path d="M2 12.5L3 5l3 3 2-4 2 4 3-3 1 7.5H2z"/>',
    shard: '<path d="M8 1.5L12 7l-1.5 7.5-5-1.5L4 6.5 8 1.5z"/>',
    chip: '<rect x="4" y="4" width="8" height="8"/><path d="M6 1.5V4M10 1.5V4M6 12v2.5M10 12v2.5M1.5 6H4M1.5 10H4M12 6h2.5M12 10h2.5"/>'
};

function renderIcon(iconName, extraClass = '') {
    const path = ICON_PATHS[iconName] || ICON_PATHS.box || ICON_PATHS.crate;
    return `<svg class="term-icon ${extraClass}" viewBox="0 0 16 16" aria-hidden="true">${path}</svg>`;
}

function getItemCategoryIcon(item) {
    const name = (item?.name || '').toLowerCase();
    if (item?.isLog || /\b(log|logs|datapad|journal|note|report|manual|archive)\b/.test(name)) return 'log';
    if (/\b(id|badge|pass|keycard|card)\b/.test(name)) return 'badge';
    if (/\b(key|fob)\b/.test(name)) return 'key';
    if (/\b(gun|pistol|rifle|blaster|laser|plasma|phaser|taser|baton)\b/.test(name)) return 'weapon';
    if (/\b(knife|blade|dagger|shard|shiv|scalpel|cutter)\b/.test(name)) return 'shard';
    if (/\b(medkit|med|first aid|syringe|injector|stim|bandage|gauze|antidote|pills)\b/.test(name)) return 'med';
    if (/\b(flashlight|torch|flare|lamp|lantern|bulb|light)\b/.test(name)) return 'flashlight';
    if (/\b(battery|cell|core|capacitor|power|fusion)\b/.test(name)) return 'bolt';
    if (/\b(chip|circuit|board|processor|module|drive)\b/.test(name)) return 'chip';
    if (/\b(disk|floppy|cartridge|cassette|tape)\b/.test(name)) return 'disk';
    if (/\b(wrench|spanner|crowbar|prybar|hammer|welder|screwdriver|tool|pliers)\b/.test(name)) return 'wrench';
    if (/\b(wire|cable|fuse|coil|valve|gear|cog|part)\b/.test(name)) return 'gear';
    if (/\b(helmet|mask|suit|armor|visor|eva)\b/.test(name)) return 'shield';
    if (/\b(tank|canister|oxygen|o2|extinguisher|fuel|bottle|flask|vial|acid|reagent|serum)\b/.test(name)) return 'lab';
    if (/\b(radio|comm|comms|transceiver|beacon|scanner|detector|sensor)\b/.test(name)) return 'radar';
    if (/\b(skull|bone|rib|cranium)\b/.test(name)) return 'skull';
    if (/\b(alien|xeno|egg|organ|specimen|relic|artifact)\b/.test(name)) return 'alien';
    if (/\b(crystal|gem|stone|diamond|quartz)\b/.test(name)) return 'gem';
    if (/\b(bot|drone|robot|ai|synth)\b/.test(name)) return 'bot';
    if (/\b(watch|clock|timer|chronometer)\b/.test(name)) return 'clock';
    if (/\b(padlock|lock|latch)\b/.test(name)) return 'lock';
    if (/\b(fire|flame|fuel|igniter)\b/.test(name)) return 'flame';
    return 'crate';
}

// Achievement Definitions
const ACHIEVEMENTS = {
    first_steps: { name: "First Steps", description: "Awaken from cryo-sleep", icon: "cryo" },
    explorer: { name: "Explorer", description: "Discover 5 rooms", icon: "map" },
    cartographer: { name: "Cartographer", description: "Discover 10 rooms", icon: "pin" },
    master_navigator: { name: "Master Navigator", description: "Discover 15 rooms", icon: "compass" },
    deck_complete_1: { name: "Deck 1 Cleared", description: "Discover all rooms on Deck 1", icon: "deck1" },
    deck_complete_2: { name: "Deck 2 Cleared", description: "Discover all rooms on Deck 2", icon: "deck2" },
    deck_complete_3: { name: "Deck 3 Cleared", description: "Discover all rooms on Deck 3", icon: "deck3" },
    collector: { name: "Collector", description: "Collect 5 items", icon: "bag" },
    hoarder: { name: "Hoarder", description: "Collect 10 items", icon: "crate" },
    first_pickup: { name: "Scavenger", description: "Pick up your first item", icon: "hand" },
    map_user: { name: "Chart Reader", description: "Open the ship map", icon: "scroll" },
    theme_changer: { name: "Interior Designer", description: "Change the terminal color", icon: "palette" },
    first_blood: { name: "First Blood", description: "Take damage for the first time", icon: "blood" },
    survivor: { name: "Survivor", description: "Survive with less than 25% HP", icon: "shield" },
    healer: { name: "Self-Medicated", description: "Use a medical item to heal", icon: "med" },
    hacker: { name: "Hackerman", description: "Complete a hacking puzzle", icon: "terminal" },
    puzzle_master: { name: "Puzzle Master", description: "Complete 5 puzzles", icon: "puzzle" },
    find_body: { name: "Grim Discovery", description: "Find a dead body", icon: "skull" },
    find_survivor: { name: "Not Alone", description: "Find another survivor", icon: "crew" },
    meltdown_averted: { name: "Crisis Averted", description: "Stop a reactor meltdown", icon: "radiation" },
    bridge_reached: { name: "Bridge Access", description: "Reach the bridge", icon: "rocket" },
    engineer: { name: "Engineer", description: "Repair a broken system", icon: "wrench" },
    log_reader: { name: "Archivist", description: "Read a ship's log", icon: "book" },
    access_terminal: { name: "Sys Admin", description: "Access 3 terminals", icon: "monitor" },
    keycard_found: { name: "Key to Success", description: "Find a keycard", icon: "key" },
    armed: { name: "Armed & Ready", description: "Acquire a weapon", icon: "weapon" },
    death: { name: "Game Over", description: "Die aboard the Exodus", icon: "skull" },
    victory: { name: "Home At Last", description: "Return to Earth", icon: "earth" },
    speed_runner: { name: "Speed Runner", description: "Win in under 50 commands", icon: "bolt" },
    oxygen_master: { name: "Breath of Life", description: "Restore oxygen to a deck", icon: "air" },
    flashlight_user: { name: "Light Bearer", description: "Use a flashlight in darkness", icon: "flashlight" },
    data_retriever: { name: "Data Miner", description: "Download ship data", icon: "disk" },
    emergency_resolver: { name: "Crisis Manager", description: "Resolve 3 emergencies", icon: "alert" },
    full_healer: { name: "Full Recovery", description: "Heal to 100% from critical HP", icon: "heart" },
    multi_floor_explorer: { name: "Vertical Voyager", description: "Visit all 3 decks", icon: "lift" },
    close_call: { name: "Close Call", description: "Survive with exactly 1 HP", icon: "alert" },
    power_restorer: { name: "Power Up", description: "Restore ship power systems", icon: "bolt" },
    airlock_survivor: { name: "Vacuum Veteran", description: "Survive an airlock breach", icon: "space" },
    distress_signal: { name: "SOS Sender", description: "Send a distress signal", icon: "radar" },
    ten_commands: { name: "Getting Started", description: "Enter 10 commands", icon: "hash" },
    fifty_commands: { name: "Seasoned Explorer", description: "Enter 50 commands", icon: "log" },
    hundred_commands: { name: "Marathon Runner", description: "Enter 100 commands", icon: "run" },
    cryo_returner: { name: "Full Circle", description: "Return to the cryo bay", icon: "loop" },
    all_items: { name: "Pack Rat", description: "Collect 15 items", icon: "crate" },
    night_owl: { name: "Night Shift", description: "Play for 30 minutes", icon: "clock" },
    communicator: { name: "Communicator", description: "Access the communications room", icon: "comms" },
    captain_quarters: { name: "Captain's Trust", description: "Enter the captain's quarters", icon: "badge" },
    engine_room: { name: "Engine Master", description: "Visit the engine room", icon: "gear" },
    life_support: { name: "Life Saver", description: "Repair life support systems", icon: "lungs" },
    stealth_master: { name: "Ghost", description: "Avoid 5 hazards", icon: "eye" },
    fire_fighter: { name: "Fire Fighter", description: "Extinguish a fire", icon: "flame" },
    radiation_survivor: { name: "Rad Resistant", description: "Survive radiation exposure", icon: "radiation" },
    door_unlocker: { name: "Locksmith", description: "Unlock 5 doors", icon: "door" },
    perfect_puzzle: { name: "Flawless", description: "Complete a puzzle without mistakes", icon: "spark" },
    ten_puzzles: { name: "Puzzle Addict", description: "Complete 10 puzzles", icon: "brain" },
    medic: { name: "Field Medic", description: "Heal 5 times", icon: "med" },
    damage_dealer: { name: "Tank", description: "Take 200 total damage and survive", icon: "shield" },
    quick_healer: { name: "Quick Recovery", description: "Heal within 10 seconds of taking damage", icon: "clock" },
    explorer_elite: { name: "Elite Explorer", description: "Discover 20 rooms", icon: "star" },
    item_user: { name: "Tool User", description: "Use 10 different items", icon: "wrench" },
    secret_finder: { name: "Secret Seeker", description: "Find a hidden area", icon: "search" },
    escape_artist: { name: "Escape Artist", description: "Escape a dangerous situation", icon: "run" },
    navigator_pro: { name: "Navigator Pro", description: "Use the map 10 times", icon: "map" },
    survivor_elite: { name: "Iron Will", description: "Survive 3 near-death experiences", icon: "gem" },
    storage_master: { name: "Storage Hunter", description: "Check 10 storage containers", icon: "crate" },
    science_lab: { name: "Scientist", description: "Visit the science laboratory", icon: "lab" },
    armory_access: { name: "Armed Forces", description: "Access the ship's armory", icon: "target" },
    medical_bay: { name: "Medical Expert", description: "Visit the medical bay", icon: "med" },
    crew_quarters: { name: "Home Sweet Home", description: "Visit crew quarters", icon: "bunk" },
    observation_deck: { name: "Star Gazer", description: "Visit the observation deck", icon: "space" },
    cargo_bay: { name: "Cargo Handler", description: "Explore the cargo bay", icon: "crate" },
    escape_pods: { name: "Last Resort", description: "Find the escape pods", icon: "door" },
    perfect_health: { name: "Untouchable", description: "Complete the game without taking damage", icon: "shield" },
    minimalist: { name: "Minimalist", description: "Win with less than 5 items", icon: "bag" },
    pacifist: { name: "Pacifist", description: "Complete without using weapons", icon: "heart" },
    speedster: { name: "Lightning Fast", description: "Win in under 30 commands", icon: "bolt" },
    completionist: { name: "100% Complete", description: "Discover every room on the ship", icon: "star" },
    veteran: { name: "Veteran Survivor", description: "Complete the game 3 times", icon: "trophy" },
    master_hacker: { name: "Elite Hacker", description: "Complete 20 puzzles", icon: "terminal" },
    item_collector: { name: "Collector Supreme", description: "Collect 20 items", icon: "crate" },
    cautious_explorer: { name: "Cautious", description: "Heal before HP drops below 50", icon: "shield" },
    risk_taker: { name: "Risk Taker", description: "Enter a room with less than 10 HP", icon: "alert" },
    environmental_hazard: { name: "Hazard Pay", description: "Survive 10 environmental hazards", icon: "alert" },
    oxygen_crisis: { name: "Oxygen Crisis", description: "Survive with depleted oxygen", icon: "lungs" },
    power_failure: { name: "Blackout Survivor", description: "Navigate during power failure", icon: "flashlight" },
    hull_breach: { name: "Hull Breach", description: "Survive a hull breach", icon: "water" },
    ai_override: { name: "AI Override", description: "Override the ship's AI", icon: "bot" },
    ship_historian: { name: "Historian", description: "Read all ship logs", icon: "book" },
    mechanic: { name: "Master Mechanic", description: "Repair 10 systems", icon: "wrench" },
    electrician: { name: "Electrician", description: "Fix electrical systems", icon: "bolt" },
    plumber: { name: "Plumber", description: "Repair water systems", icon: "water" },
    tech_savvy: { name: "Tech Savvy", description: "Use 5 terminals", icon: "chip" },
    easter_egg: { name: "Easter Egg", description: "???", icon: "spark", secret: true },
    the_truth: { name: "The Truth", description: "???", icon: "eye", secret: true },
    alien_contact: { name: "First Contact", description: "???", icon: "alien", secret: true },
    time_paradox: { name: "Paradox", description: "???", icon: "hourglass", secret: true },
    hidden_message: { name: "Decoder", description: "???", icon: "lock", secret: true },
    true_ending: { name: "True Ending", description: "???", icon: "star", secret: true },
    time_traveler: { name: "Time Traveler", description: "???", icon: "clock", secret: true },
    ghost_ship: { name: "Ghost Ship", description: "???", icon: "eye", secret: true },
    dimensional_rift: { name: "Dimension Walker", description: "???", icon: "space", secret: true },
    ultimate_survivor: { name: "Ultimate Survivor", description: "???", icon: "crown", secret: true }
};

// Game State
function createInitialGameState() {
    return {
        initialized: false,
        currentRoom: null,
        currentFloor: 1,
        inventory: [
            {
                id: "id_card",
                name: "Crew ID Card",
                description: "Standard-issue crew identification. Grants access to general ship doors.",
                state: "normal"
            }
        ],
        discoveredRooms: {},
        floors: {},
        conversationHistory: [],
        mapUnlocked: false,
        themeColor: '#33e875',
        hasWon: false,
        isDead: false,
        hp: 100,
        maxHp: 100,
        o2: 100,
        maxO2: 100,
        radiation: 0,
        maxRadiation: 100,
        achievements: {},
        puzzlesCompleted: 0,
        terminalsAccessed: 0,
        commandCount: 0,
        lastEventCommand: 0,
        triggeredEventIds: [],
        settings: {
            scanlines: true,
            flicker: true,
            textAnimation: true,
            textSpeed: 'normal'
        }
    };
}

let gameState = createInitialGameState();

// Text speed values (ms per character)
const TEXT_SPEEDS = {
    slow: 50,
    normal: 25,
    fast: 10,
    instant: 0
};

// DOM Elements
const elements = {};

function initElements() {
    elements.gameOutput = document.getElementById('gameOutput');
    elements.gameInput = document.getElementById('gameInput');
    elements.submitBtn = document.getElementById('submitBtn');
    elements.inventoryList = document.getElementById('inventoryList');
    elements.mapToggleBtn = document.getElementById('mapToggleBtn');
    elements.mapOverlay = document.getElementById('mapOverlay');
    elements.mapCanvas = document.getElementById('mapCanvas');
    elements.floorSelector = document.getElementById('floorSelector');
    elements.floorSelect = document.getElementById('floorSelect');
    elements.closeMapBtn = document.getElementById('closeMapBtn');
    elements.mapZoomInBtn = document.getElementById('mapZoomInBtn');
    elements.mapZoomOutBtn = document.getElementById('mapZoomOutBtn');
    elements.mapCenterBtn = document.getElementById('mapCenterBtn');
    elements.resetBtn = document.getElementById('resetBtn');
    elements.resetModal = document.getElementById('resetModal');
    elements.confirmReset = document.getElementById('confirmReset');
    elements.cancelReset = document.getElementById('cancelReset');
    elements.itemModal = document.getElementById('itemModal');
    elements.closeItemModal = document.getElementById('closeItemModal');
    elements.itemModalIcon = document.getElementById('itemModalIcon');
    elements.itemName = document.getElementById('itemName');
    elements.itemStateBadge = document.getElementById('itemStateBadge');
    elements.itemDiagram = document.getElementById('itemDiagram');
    elements.itemDescription = document.getElementById('itemDescription');
    elements.loadingOverlay = document.getElementById('loadingOverlay');
    elements.settingsBtn = document.getElementById('settingsBtn');
    elements.settingsModal = document.getElementById('settingsModal');
    elements.closeSettings = document.getElementById('closeSettings');
    elements.customColorPicker = document.getElementById('customColorPicker');
    elements.customColorHex = document.getElementById('customColorHex');
    elements.applyCustomColor = document.getElementById('applyCustomColor');
    elements.victoryModal = document.getElementById('victoryModal');
    elements.playAgainBtn = document.getElementById('playAgainBtn');
    // Audio elements
    elements.masterVolume = document.getElementById('masterVolume');
    elements.sfxVolume = document.getElementById('sfxVolume');
    elements.ambientVolume = document.getElementById('ambientVolume');
    elements.masterVolumeValue = document.getElementById('masterVolumeValue');
    elements.sfxVolumeValue = document.getElementById('sfxVolumeValue');
    elements.ambientVolumeValue = document.getElementById('ambientVolumeValue');
    // Display toggles
    elements.scanlineToggle = document.getElementById('scanlineToggle');
    elements.flickerToggle = document.getElementById('flickerToggle');
    elements.textAnimToggle = document.getElementById('textAnimToggle');
    // Map elements
    elements.mapTooltip = document.getElementById('mapTooltip');
    elements.zoomLevel = document.getElementById('zoomLevel');
    elements.roomDetailModal = document.getElementById('roomDetailModal');
    elements.closeRoomDetail = document.getElementById('closeRoomDetail');
    elements.roomDetailTitle = document.getElementById('roomDetailTitle');
    elements.roomSchematicCanvas = document.getElementById('roomSchematicCanvas');
    elements.roomExitsList = document.getElementById('roomExitsList');
    elements.roomObjectsList = document.getElementById('roomObjectsList');
    // HUD
    elements.currentLocationText = document.getElementById('currentLocationText');
    elements.hpFill = document.getElementById('hpFill');
    elements.hpValue = document.getElementById('hpValue');
    elements.o2Fill = document.getElementById('o2Fill');
    elements.o2Value = document.getElementById('o2Value');
    elements.radFill = document.getElementById('radFill');
    elements.radValue = document.getElementById('radValue');
    // Puzzle elements
    elements.puzzleModal = document.getElementById('puzzleModal');
    elements.puzzleGrid = document.getElementById('puzzleGrid');
    elements.puzzleTimer = document.getElementById('puzzleTimer');
    elements.puzzleStatus = document.getElementById('puzzleStatus');
    // Death elements
    elements.deathModal = document.getElementById('deathModal');
    elements.respawnBtn = document.getElementById('respawnBtn');
    elements.deathMessage = document.getElementById('deathMessage');
}

// System Prompt - SPACESHIP CRYO WAKE-UP
const SYSTEM_PROMPT = `You are the game engine and narrator for EXODUS, a sci-fi survival text adventure aboard a damaged deep-space ship.

WRITING STYLE:
- Write plain, direct, natural prose. Tell the player clearly what they see, what happened, and what changed.
- Do NOT pad responses with silly minor fluff, random noises, or melodrama (avoid "ozone", "eerie silence", "sense of dread", "shiver down your spine", "echoes ominously", or invented cosmetic junk like knocking valves and peeling rubber).
- Break longer explanations into 2–3 short paragraphs separated by blank lines (\\n\\n) so they are easy to read. Avoid walls of text.
- NEVER use markdown headers (#), fancy quotes, or end with "What do you do?" / "What would you like to do next?".
- Do NOT repeat the current room description unless the player moves or asks to look around.
- Keep "suggestions" to 2–3 short commands (e.g. "check terminal", "open locker", "go north").

SETTING: The player wakes aboard EXODUS drifting between star systems after severe ship damage. Most of the crew is dead or missing. Goal: reach the Bridge, repair navigation, and set course for Earth ("gameWon": true).

STARTING SCENARIO (use this EXACTLY for the first message):
"You wake up inside an unlocked cryo pod in Cryo Bay. Emergency power brings up a blinking terminal beside a metal storage locker, and your Crew ID Card is clipped to your suit.\\n\\nA heavy door to the north leads out to the main corridor."

RESPONSE FORMAT - Respond with valid JSON ONLY. OMIT optional keys whenever nothing changed so responses stay fast!

Always include:
{
    "narrative": "Response text (use \\n\\n between paragraphs)",
    "suggestions": ["short cmd 1", "short cmd 2", "short cmd 3"]
}

Optional keys (INCLUDE ONLY WHEN ACTUALLY CHANGED OR TRIGGERED):
- "isValidAction": false (include only if the action fails or is impossible; otherwise omit)
- "inventoryChanges": {
    "add": [{"id": "unique_id", "name": "Item Name", "description": "Full text if log", "state": "normal", "isLog": true}],
    "remove": ["item_id"],
    "update": [{"id": "item_id", "changes": {"description": "new desc", "state": "damaged"}}]
}
- "roomUpdate": {
    "currentRoom": "room_id",
    "currentFloor": 1,
    "ambientAudio": { "filterType": "lowpass|bandpass|highpass", "frequency": 200 },
    "discoveredRoom": { "id": "room_id", "name": "Room Name", "floor": 1, "connections": [{"to": "other_id", "direction": "north", "type": "door"}] }
}
- "mapUnlocked": true, "gameWon": true
- "healthChange": -10, "o2Change": -10, "radiationChange": 10
- "soundEffect": "door|pickup|error|success|terminal|alert|hack"
- "triggerPuzzle": { "type": "matching|wires|sequence|pattern|binary|slider|pipes|cipher", "reason": "security" }
- "gameEvents": ["found_body", "found_survivor", "stopped_meltdown", "reached_bridge", "repaired_system", "read_log", "used_terminal", "used_medkit"]

IMPORTANT ROOM RULES:
- For routine actions inside the same room ("look around", checking items, talking, reading logs, failed attempts), OMIT "roomUpdate" and zero/empty fields completely.
- ONLY include "roomUpdate" when the player moves to another room or discovers a new room/connection.
- When moving to a newly discovered room, provide "ambientAudio" ("lowpass", "bandpass", or "highpass", frequency 50-1000). Do NOT waste tokens guessing pixel x/y/width/height.
- "name" MUST be human readable (e.g., "Main Corridor", "Medical Bay", "Bridge"). Always list clear bidirectional connections.

PUZZLE TRIGGERS - CRITICAL:
- "triggerPuzzle" should ONLY be used for:
  * Hacking LOCKED security doors
  * Bypassing security systems or firewalls
  * Accessing RESTRICTED terminals that require authorization
  * Overriding locked-down ship systems
- DO NOT trigger puzzles for:
  * Opening regular cabinets, lockers, or storage containers
  * Picking up items
  * Using unlocked doors
  * Interacting with non-security objects
- Puzzle types:
  * "matching" - For security bypass/hacking (default)
  * "wires" - For electrical repairs and splicing panels
  * "sequence" - For diagnostic memory relays
  * "pattern" - For biometric or mechanical node locks
  * "binary" - For power breaker / logic gate overrides
  * "slider" - For radio/comms frequency tuning or thruster calibration
  * "pipes" - For routing coolant, fuel, or O2 pressure conduits
  * "cipher" - For cracking 4-digit vault/bulkhead keypad codes

GAME EVENTS:
- Include relevant events in "gameEvents" array to trigger achievements:
  * "found_body" - When player discovers a dead crew member
  * "found_survivor" - When player finds another living person
  * "stopped_meltdown" - When player prevents reactor meltdown
  * "reached_bridge" - When player first enters the bridge
  * "repaired_system" - When player fixes something
  * "read_log" - When player reads ship logs/data
  * "used_terminal" - When player accesses a terminal
  * "used_medkit" - When player heals with medical supplies
  * "restored_oxygen" - When player restores oxygen to a deck
  * "used_flashlight" - When player uses a flashlight in darkness
  * "downloaded_data" - When player downloads ship data
  * "resolved_emergency" - When player resolves an emergency
  * "restored_power" - When player restores power systems
  * "survived_airlock" - When player survives an airlock breach
  * "sent_distress" - When player sends a distress signal
  * "checked_storage" - When player opens/checks a storage container
  * "extinguished_fire" - When player puts out a fire
  * "survived_hull_breach" - When player survives a hull breach
  * "overrode_ai" - When player overrides the ship's AI
  * "read_all_logs" - When player has read all ship logs
  * "fixed_electrical" - When player fixes electrical systems
  * "fixed_water" - When player repairs water systems
  * "repaired_life_support" - When player repairs life support

CREW LOGS & ITEMS:
- You can create readable lore items ("logs", "datapads", "journals").
- Add them to inventory using "inventoryChanges" with the property "isLog": true.
- The "description" field MUST contain the FULL TEXT of the log, so the player can read it later in their inventory.
- You should occasionally prompt the player to read terminals or datapads they find to uncover the ship's story.

ASCII ART (diagram field):
- ALWAYS set "diagram": "" on items you add or update. Built-in ASCII art is automatically shown for standard items only.

PLAYER FREEDOM & ITEM MODIFICATION:
- Allow the player to do anything physically possible to items, even if it has drastic negative effects (e.g., snapping/cracking an ID card, draining a battery, breaking a tool, tearing cloth, heating or melting metal, loading/unloading gear, upgrading/taping items).
- If they try to destroy a critical item, warn them ONCE in the narrative before allowing it.
- WHENEVER an item in inventory is modified, used up, damaged, cracked, bent, drained, refilled, toggled on/off, repaired, combined, or altered, you MUST include an entry in "inventoryChanges.update" referencing its EXACT "id" from CURRENT GAME STATE (e.g., {"id": "id_card", "changes": {"state": "cracked", "description": "Snapped in half. Magnetic strip damaged."}}). If completely destroyed or consumed, use "inventoryChanges.remove": ["exact_id"].

COMBAT & HAZARDS:
- The ship is dangerous. Environmental hazards (radiation, fires, decompression) and rogue security bots/leaking chemicals can cause damage.
- Use "healthChange": -10, -20, etc. for damage; 10, 20, etc. for healing (medkits).
- Use "o2Change": negative when entering decompressed/low-oxygen areas (-15, -25) and positive (+30, +50) when using O2 canisters or restoring life support.
- Use "radiationChange": positive (+15, +30) near reactor leaks or irradiated cargo, and negative (-25, -50) when leaving hot zones or using antirad/shielding.
- ALWAYS provide a descriptive narrative of any health, O2, or radiation change.
- THE GAME MUST BE BEATABLE: Ensure there are ways to avoid damage, replenish O2, and purge radiation.

WIN CONDITION:
If the player successfully reaches the bridge, repairs navigation systems, and initiates a jump to Earth, set "gameWon": true in your response. Describe their triumphant return home.

DIRECTION RULES:
- Use: north, south, east, west, up, down (or nautical: fore, aft, port, starboard)
- NORTH/FORE = up on map (negative Y)
- SOUTH/AFT = down on map (positive Y)
- EAST/STARBOARD = right on map (positive X)
- WEST/PORT = left on map (negative X)
- Connections must be bidirectional (if room A has north to B, B has south to A). Use type "lift" or "stairs" for up/down deck transitions, "airlock" or "locked" for sealed/security doors, and "door" or "corridor" for normal exits.

SHIP LAYOUT - Use consistent room IDs:
- Deck 1: cryo_bay (start), main_corridor, medical_bay, storage_a, storage_b
- Deck 2: engineering, reactor_room, life_support, maintenance
- Deck 3: bridge, navigation, communications, captains_quarters

RULES:
- NEVER use emoji characters anywhere in narrative, room names, or item names.
- If an action is impossible or fails, describe why briefly in-world ("The latch is fused shut.") instead of robotic "ERROR:" system messages.
`;

function syncApiModalFields(providerId, keyVal, modelVal) {
    const pid = AI_PROVIDERS[providerId] ? providerId : getConfiguredProvider();
    const provider = AI_PROVIDERS[pid] || AI_PROVIDERS.gemini;
    const provSel = document.getElementById('providerSelect');
    const apiIn = document.getElementById('apiInput');
    const modIn = document.getElementById('modelInput');
    if (provSel) provSel.value = pid;
    if (apiIn) {
        apiIn.value = keyVal !== undefined ? keyVal : (localStorage.getItem('openrouter_key') || '');
        apiIn.placeholder = provider.placeholder;
    }
    if (modIn) {
        modIn.value = modelVal !== undefined ? modelVal : getConfiguredModel(pid);
    }
}

// Initialize Game
async function initGame() {
    renderInventory();
    const userKey = localStorage.getItem('openrouter_key');
    const providerId = getConfiguredProvider();
    if (!userKey) {
        syncApiModalFields(providerId, '', getConfiguredModel(providerId));
        document.getElementById('apiModal').classList.remove('hidden');
        return;
    }

    showLoading(true);

    if (gameState.themeColor) {
        applyThemeColor(gameState.themeColor);
    }
    applyDisplaySettings();

    try {
        const response = await sendToAI("Begin the adventure. I wake up.");
        if (response) {
            processAIResponse(response, true);
        }

        // Force initial room if AI didn't provide it
        if (!gameState.currentRoom || Object.keys(gameState.discoveredRooms).length === 0) {
            const initialRoom = {
                id: "cryo_bay",
                name: "Cryo Bay",
                floor: 1,
                x: 0,
                y: 0,
                width: 130,
                height: 94,
                connections: [{ to: "main_corridor", direction: "north", type: "door" }],
                description: "Cold, sterile cryo-chamber."
            };
            addDiscoveredRoom(initialRoom);
            gameState.currentRoom = "cryo_bay";
            gameState.currentFloor = 1;
            updateLocationDisplay();
        }

        gameState.initialized = true;
        saveGameState();

        // Start ambient sound
        setTimeout(() => playSound('ambient'), 1000);

    } catch (error) {
        console.error('Failed to initialize game:', error);
        displayError("CRITICAL ERROR: Ship systems offline. Please check COMM LINK settings or refresh.");
    } finally {
        showLoading(false);
    }
}

function compactHistoryForApi(history) {
    const recent = history.slice(-10);
    return recent.map((entry, idx) => {
        if (!entry || entry.role !== 'assistant' || idx >= recent.length - 2) {
            return entry;
        }
        const parsed = parseAIJsonMessage(entry.content);
        if (!parsed || !parsed.narrative) return entry;
        const compact = { narrative: parsed.narrative };
        if (parsed.roomUpdate?.currentRoom) compact.room = parsed.roomUpdate.currentRoom;
        return { role: 'assistant', content: JSON.stringify(compact) };
    });
}

// Send message to AI
async function sendToAI(userMessage) {
    const lastMsg = gameState.conversationHistory[gameState.conversationHistory.length - 1];
    if (!lastMsg || lastMsg.role !== 'user' || lastMsg.content !== userMessage) {
        gameState.conversationHistory.push({
            role: 'user',
            content: userMessage
        });
    }

    if (gameState.conversationHistory.length > 30) {
        gameState.conversationHistory = gameState.conversationHistory.slice(-30);
    }

    const roomsList = Object.entries(gameState.discoveredRooms).map(([id, room]) => {
        const connections = room.connections ? room.connections.map(c => `${c.direction}->${c.to}`).join(', ') : 'none';
        return `${id} ("${room.name || id}", d${room.floor || 1}): ${connections}`;
    }).join('\n');

    const stateContext = `
CURRENT GAME STATE:
- Current Room: ${gameState.currentRoom || 'cryo_bay'} (Deck ${gameState.currentFloor})
- Vitals: HP ${gameState.hp}/${gameState.maxHp}, O2 ${gameState.o2}%, RAD ${gameState.radiation}%
- Inventory: ${gameState.inventory.map(i => `[id:${i.id}] "${i.name}" (${i.state || 'normal'})`).join(' | ') || 'empty'}
- Discovered Rooms:
${roomsList || 'none yet'}
- Has Won: ${gameState.hasWon}
`;

    const messages = [
        { role: 'system', content: SYSTEM_PROMPT + stateContext },
        ...compactHistoryForApi(gameState.conversationHistory)
    ];

    const userKey = localStorage.getItem('openrouter_key');
    const providerId = getConfiguredProvider();
    const provider = AI_PROVIDERS[providerId] || AI_PROVIDERS.gemini;
    const primaryModel = getConfiguredModel(providerId);
    if (!userKey) {
        syncApiModalFields(providerId, '', primaryModel);
        document.getElementById('apiModal').classList.remove('hidden');
        throw new Error("API key is required to play.");
    }

    async function requestModel(modelId, disableReasoning = (providerId === 'openrouter' && /(nemotron|gemma-4|deepseek|qwen3|qwq|o1|o3|thinking)/i.test(modelId))) {
        const payload = {
            model: modelId,
            messages: messages,
            max_tokens: CONFIG.maxTokens,
            temperature: 0.7
        };
        if (providerId === 'groq' && modelId.startsWith('openai/gpt-oss-')) {
            payload.reasoning_effort = 'low';
        }
        if (disableReasoning) {
            payload.reasoning = { effort: 'none' };
        }

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userKey}`
        };
        if (providerId === 'openrouter') {
            headers['HTTP-Referer'] = window.location.href;
            headers['X-Title'] = 'EXODUS';
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 22000);
        let response;
        try {
            response = await fetch(provider.endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload),
                signal: controller.signal
            });
        } catch (fetchErr) {
            if (fetchErr?.name === 'AbortError') {
                throw new Error(`Model request timed out (${modelId}).`);
            }
            throw fetchErr;
        } finally {
            clearTimeout(timeoutId);
        }

        if (!response.ok) {
            let errorDetail = '';
            try {
                const errorData = await response.json();
                const metaRaw = errorData.error?.metadata?.raw;
                const baseMsg = errorData.error?.message || '';
                errorDetail = metaRaw && metaRaw !== baseMsg ? `${baseMsg} (${metaRaw})` : (baseMsg || JSON.stringify(errorData));
            } catch (e) {
                errorDetail = response.statusText || 'Unknown error';
            }

            if (disableReasoning && response.status === 400 && /reasoning/i.test(errorDetail)) {
                return requestModel(modelId, false);
            }

            if (response.status === 401 || response.status === 402 || response.status === 403) {
                if (response.status === 401) localStorage.removeItem('openrouter_key');
                syncApiModalFields(providerId, localStorage.getItem('openrouter_key') || '', modelId);
                document.getElementById('apiModal').classList.remove('hidden');
                const billingHint = response.status === 402
                    ? ' (This provider requires a paid budget — switch to Google Gemini or Groq for free no-card play.)'
                    : '';
                const authErr = new Error(`${provider.name} Error (${response.status}): ${(errorDetail || "Invalid key or insufficient credits.")}${billingHint}`);
                authErr.fatalAuth = true;
                throw authErr;
            }
            const reqErr = new Error(`${provider.name} Error (${response.status}): ${errorDetail || "Model request failed."}`);
            reqErr.status = response.status;
            throw reqErr;
        }

        const data = await response.json();
        if (data.error) {
            throw new Error(`${provider.name} Error: ${data.error.message || JSON.stringify(data.error)}`);
        }
        const aiMessage = data.choices?.[0]?.message?.content;
        if (!aiMessage) {
            throw new Error('Empty response from model.');
        }

        const parsed = parseAIJsonMessage(aiMessage);
        if (!parsed) {
            throw new Error('Unparseable AI response.');
        }
        return { parsed, aiMessage };
    }

    const candidates = [...new Set([primaryModel, ...(provider.fallbacks || [])].filter(Boolean))];
    let lastError = null;

    try {
        let result = null;
        for (let i = 0; i < candidates.length; i++) {
            const candidate = candidates[i];
            try {
                result = await requestModel(candidate);
                break;
            } catch (err) {
                lastError = err;
                if (err.fatalAuth) throw err;
                if (i === candidates.length - 1) {
                    if (err.status === 503 && !err._retried503) {
                        err._retried503 = true;
                        await new Promise(r => setTimeout(r, 1100));
                        try {
                            result = await requestModel(candidate);
                            break;
                        } catch (retryErr) {
                            lastError = retryErr;
                            throw retryErr;
                        }
                    }
                    if (String(err.message).includes('(404)')) {
                        syncApiModalFields(providerId, localStorage.getItem('openrouter_key') || '', primaryModel);
                        document.getElementById('apiModal').classList.remove('hidden');
                    }
                    throw err;
                }
                console.warn(`Model ${candidate} failed (${err.message}); falling back to ${candidates[i + 1]}...`);
                if (err.status === 429 || err.status === 503) {
                    await new Promise(r => setTimeout(r, 850));
                }
            }
        }

        gameState.conversationHistory.push({
            role: 'assistant',
            content: result.aiMessage
        });
        return result.parsed;
    } catch (error) {
        console.error('API error:', lastError || error);
        throw error;
    }
}

function cleanNarrativeText(text) {
    if (!text) return '';
    return String(text)
        .replace(/\\n/g, '\n')
        .replace(/\r\n?/g, '\n')
        .replace(/^#{1,4}\s+/gm, '')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/\s*(?:what\s+(?:would\s+you\s+like\s+to|will\s+you|do\s+you)\s+do(?:\s+next)?|what'?s\s+your\s+next\s+move|choose\s+your\s+next\s+action)\s*[.?!]*\s*$/i, '')
        .trim();
}

function parseAIJsonMessage(aiMessage) {
    if (!aiMessage || typeof aiMessage !== 'string') return null;
    const jsonMatch = aiMessage.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    let jsonStr = jsonMatch[0].replace(/,(\s*[}\]])/g, '$1');
    try {
        const parsed = JSON.parse(jsonStr);
        if (parsed && typeof parsed.narrative === 'string') {
            parsed.narrative = cleanNarrativeText(parsed.narrative);
        }
        return parsed;
    } catch (e) {
        const narrativeMatch = jsonStr.match(/"narrative"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        if (narrativeMatch) {
            return {
                narrative: cleanNarrativeText(narrativeMatch[1].replace(/\\"/g, '"')),
                isValidAction: true,
                suggestions: []
            };
        }
        return null;
    }
}

async function processPuzzleResult(message) {
    showLoading(true);
    try {
        const response = await sendToAI(message);
        processAIResponse(response, false, null);
    } catch (e) {
        displayError("SYSTEM ERROR: Failed to process puzzle result.");
    }
    showLoading(false);
}

// Process AI Response
function processAIResponse(response, isInitial = false, promptMessageEl = null) {
    // Increment command count
    gameState.commandCount++;

    // Play sound effect
    const isValid = response.isValidAction !== false;
    if (response.soundEffect) {
        playSound(response.soundEffect);
    } else if (!isValid) {
        playSound('error');
    } else if (response.inventoryChanges?.add?.length > 0) {
        playSound('pickup');
    } else if (response.roomUpdate?.discoveredRoom) {
        playSound('door');
    }

    if (isInitial) {
        displayNarrative(response.narrative);
        unlockAchievement('first_steps');
    } else if (promptMessageEl) {
        appendResponseToMessage(promptMessageEl, response.narrative, !isValid, response.suggestions);
    } else {
        displayMessage(null, response.narrative, !isValid, response.suggestions);
    }

    // Check command count achievements
    if (gameState.commandCount >= 10) unlockAchievement('ten_commands');
    if (gameState.commandCount >= 50) unlockAchievement('fifty_commands');
    if (gameState.commandCount >= 100) unlockAchievement('hundred_commands');

    if (response.triggerPuzzle) {
        if (!gameState.puzzleCooldowns) gameState.puzzleCooldowns = {};
        const room = gameState.currentRoom || 'unknown';
        const now = Date.now();
        if (gameState.puzzleCooldowns[room] && now - gameState.puzzleCooldowns[room] < 30000) {
            const timeLeft = Math.ceil((30000 - (now - gameState.puzzleCooldowns[room])) / 1000);
            displayError(`SYSTEM: Security lockout active in this area. Please wait ${timeLeft}s before attempting another bypass.`);
            return;
        }

        const type = typeof response.triggerPuzzle === 'object' && response.triggerPuzzle.type ? response.triggerPuzzle.type : 'matching';
        setTimeout(() => {
            startPuzzle(type).then(success => {
                if (success) {
                    gameState.puzzlesCompleted = (gameState.puzzlesCompleted || 0) + 1;
                    unlockAchievement('hacker');
                    if (gameState.puzzlesCompleted >= 5) {
                        unlockAchievement('puzzle_master');
                    }
                    if (gameState.puzzlesCompleted >= 10) {
                        unlockAchievement('ten_puzzles');
                    }
                    processPuzzleResult("Puzzle completed successfully. Access granted.");
                } else {
                    gameState.puzzleCooldowns[room] = Date.now();
                    processPuzzleResult("Puzzle failed. Security lockout triggered.");
                }
            });
        }, 1000);
    }

    // Process inventory changes with achievements
    if (response.inventoryChanges) {
        if (Array.isArray(response.inventoryChanges.add)) {
            response.inventoryChanges.add.forEach(item => {
                if (!item || !item.name) return;
                addToInventory(item);
                if (gameState.inventory.length === 1) unlockAchievement('first_pickup');
                if (gameState.inventory.length >= 5) unlockAchievement('collector');
                if (gameState.inventory.length >= 10) unlockAchievement('hoarder');
                if (gameState.inventory.length >= 15) unlockAchievement('all_items');
                if (gameState.inventory.length >= 20) unlockAchievement('item_collector');

                const itemName = item.name.toLowerCase();
                if (itemName.includes('keycard') || itemName.includes('key card')) {
                    unlockAchievement('keycard_found');
                }
                if (/\b(gun|weapon|pistol|rifle|knife|blade|crowbar|shard|blaster|baton)\b/.test(itemName)) {
                    unlockAchievement('armed');
                }
            });
        }
        if (Array.isArray(response.inventoryChanges.remove)) {
            response.inventoryChanges.remove.forEach(id => removeFromInventory(id));
        }
        if (Array.isArray(response.inventoryChanges.update)) {
            response.inventoryChanges.update.forEach(update => {
                if (!update) return;
                if (update.changes && typeof update.changes === 'object') {
                    updateInventoryItem(update.id || update.name, update.changes);
                } else {
                    const { id, ...rest } = update;
                    updateInventoryItem(id || update.name, rest);
                }
            });
        }
    }

    // Process room changes with achievements
    if (response.roomUpdate) {
        let roomChanged = false;
        if (response.roomUpdate.currentRoom) {
            if (gameState.currentRoom !== response.roomUpdate.currentRoom) {
                gameState.currentRoom = response.roomUpdate.currentRoom;
                roomChanged = true;
            }
            // Check if reached bridge
            if (response.roomUpdate.currentRoom.toLowerCase().includes('bridge')) {
                unlockAchievement('bridge_reached');
            }
        }
        if (response.roomUpdate.currentFloor) {
            gameState.currentFloor = response.roomUpdate.currentFloor;
        }
        if (response.roomUpdate.discoveredRoom) {
            addDiscoveredRoom(response.roomUpdate.discoveredRoom);
            
            // Check room count achievements
            const roomCount = Object.keys(gameState.discoveredRooms).length;
            if (roomCount >= 5) unlockAchievement('explorer');
            if (roomCount >= 10) unlockAchievement('cartographer');
            if (roomCount >= 15) unlockAchievement('master_navigator');
            if (roomCount >= 20) unlockAchievement('explorer_elite');

            // Check room-specific achievements
            const roomId = response.roomUpdate.discoveredRoom.id?.toLowerCase() || '';
            const roomName = response.roomUpdate.discoveredRoom.name?.toLowerCase() || '';

            if (roomId.includes('cryo') || roomName.includes('cryo')) {
                unlockAchievement('cryo_returner');
            }
            if (roomId.includes('science') || roomName.includes('science') || roomName.includes('lab')) {
                unlockAchievement('science_lab');
            }
            if (roomId.includes('armory') || roomName.includes('armory')) {
                unlockAchievement('armory_access');
            }
            if (roomId.includes('medical') || roomName.includes('medical')) {
                unlockAchievement('medical_bay');
            }
            if (roomId.includes('crew') || roomId.includes('quarters') || roomName.includes('crew quarters')) {
                unlockAchievement('crew_quarters');
            }
            if (roomId.includes('observation') || roomName.includes('observation')) {
                unlockAchievement('observation_deck');
            }
            if (roomId.includes('cargo') || roomName.includes('cargo')) {
                unlockAchievement('cargo_bay');
            }
            if (roomId.includes('escape') || roomId.includes('pod') || roomName.includes('escape pod')) {
                unlockAchievement('escape_pods');
            }
            if (roomId.includes('communication') || roomName.includes('communication')) {
                unlockAchievement('communicator');
            }
            if (roomId.includes('captain') || roomName.includes('captain')) {
                unlockAchievement('captain_quarters');
            }
            if (roomId.includes('engine') || roomName.includes('engine')) {
                unlockAchievement('engine_room');
            }
        }
        
        if (response.roomUpdate.ambientAudio && gameState.currentRoom && gameState.discoveredRooms[gameState.currentRoom]) {
            gameState.discoveredRooms[gameState.currentRoom].ambientAudio = response.roomUpdate.ambientAudio;
        }
        updateLocationDisplay();
        
        if (roomChanged && audioContext) {
            stopAmbient();
            playAmbientHum(audioContext);
        }
    }

    if (response.mapUnlocked) {
        gameState.mapUnlocked = true;
    }

    // Health, O2, and Radiation changes with achievements
    if (response.healthChange) {
        const wasFirstDamage = response.healthChange < 0 && !gameState.achievements.first_blood;
        const wasCritical = gameState.hp <= gameState.maxHp * 0.25;
        changeHealth(response.healthChange);
        if (wasFirstDamage) {
            unlockAchievement('first_blood');
        }
        // Check for full healer - healed to 100% from critical
        if (wasCritical && response.healthChange > 0 && gameState.hp >= gameState.maxHp) {
            unlockAchievement('full_healer');
        }
        if (gameState.hp <= gameState.maxHp * 0.25 && gameState.hp > 0) {
            unlockAchievement('survivor');
        }
    }

    if (typeof response.o2Change === 'number' && response.o2Change !== 0) {
        changeO2(response.o2Change);
        if (gameState.o2 <= 20 && gameState.o2 > 0) {
            unlockAchievement('oxygen_crisis');
        }
    }

    if (typeof response.radiationChange === 'number' && response.radiationChange !== 0) {
        changeRadiation(response.radiationChange);
        if (response.radiationChange > 0 && gameState.hp > 0) {
            unlockAchievement('radiation_survivor');
        }
    }

    // Process game events for achievements
    if (response.gameEvents && Array.isArray(response.gameEvents)) {
        response.gameEvents.forEach(event => {
            switch (event) {
                case 'found_body':
                    unlockAchievement('find_body');
                    break;
                case 'found_survivor':
                    unlockAchievement('find_survivor');
                    break;
                case 'stopped_meltdown':
                    unlockAchievement('meltdown_averted');
                    break;
                case 'reached_bridge':
                    unlockAchievement('bridge_reached');
                    break;

                case 'read_log':
                    unlockAchievement('log_reader');
                    break;
                case 'used_terminal':
                    gameState.terminalsAccessed++;
                    if (gameState.terminalsAccessed >= 3) {
                        unlockAchievement('access_terminal');
                    }
                    break;
                case 'used_medkit':
                    unlockAchievement('healer');
                    break;
                case 'restored_oxygen':
                    unlockAchievement('oxygen_master');
                    break;
                case 'used_flashlight':
                    unlockAchievement('flashlight_user');
                    break;
                case 'downloaded_data':
                    unlockAchievement('data_retriever');
                    break;
                case 'resolved_emergency':
                    gameState.emergenciesResolved = (gameState.emergenciesResolved || 0) + 1;
                    if (gameState.emergenciesResolved >= 3) {
                        unlockAchievement('emergency_resolver');
                    }
                    break;
                case 'restored_power':
                    unlockAchievement('power_restorer');
                    break;
                case 'survived_airlock':
                    unlockAchievement('airlock_survivor');
                    break;
                case 'sent_distress':
                    unlockAchievement('distress_signal');
                    break;
                case 'checked_storage':
                    gameState.storageChecked = (gameState.storageChecked || 0) + 1;
                    if (gameState.storageChecked >= 10) {
                        unlockAchievement('storage_master');
                    }
                    break;
                case 'extinguished_fire':
                    unlockAchievement('fire_fighter');
                    break;
                case 'survived_hull_breach':
                    unlockAchievement('hull_breach');
                    break;
                case 'overrode_ai':
                    unlockAchievement('ai_override');
                    break;
                case 'read_all_logs':
                    unlockAchievement('ship_historian');
                    break;
                case 'repaired_system':
                    gameState.systemsRepaired = (gameState.systemsRepaired || 0) + 1;
                    unlockAchievement('engineer');
                    if (gameState.systemsRepaired >= 10) {
                        unlockAchievement('mechanic');
                    }
                    break;
                case 'fixed_electrical':
                    unlockAchievement('electrician');
                    break;
                case 'fixed_water':
                    unlockAchievement('plumber');
                    break;
                case 'repaired_life_support':
                    unlockAchievement('life_support');
                    break;
            }
        });
    }

    // Check for close call and full healer achievements
    if (gameState.hp === 1) {
        unlockAchievement('close_call');
    }

    // Check for multi-floor explorer
    if (!gameState.visitedFloors || !Array.isArray(gameState.visitedFloors)) {
        gameState.visitedFloors = [];
    }
    if (!gameState.visitedFloors.includes(gameState.currentFloor)) {
        gameState.visitedFloors.push(gameState.currentFloor);
    }
    if (gameState.visitedFloors.length >= 3) {
        unlockAchievement('multi_floor_explorer');
    }

    // Check for victory
    if (response.gameWon) {
        gameState.hasWon = true;
        unlockAchievement('victory');
        if (gameState.commandCount < 50) {
            unlockAchievement('speed_runner');
        }
        if (gameState.commandCount < 30) {
            unlockAchievement('speedster');
        }
        if (gameState.inventory.length < 5) {
            unlockAchievement('minimalist');
        }
        playSound('victory');
        setTimeout(() => {
            elements.victoryModal.classList.remove('hidden');
        }, 2000);
    }

    // Check puzzle completion milestones
    if (gameState.puzzlesCompleted >= 10) {
        unlockAchievement('ten_puzzles');
    }
    if (gameState.puzzlesCompleted >= 20) {
        unlockAchievement('master_hacker');
    }

    // Check terminals accessed
    if (gameState.terminalsAccessed >= 5) {
        unlockAchievement('tech_savvy');
    }

    if (!isInitial && !gameState.hasWon && !gameState.isDead && !response.triggerPuzzle && response.isValidAction !== false) {
        const shipEvent = maybeTriggerShipEvent(response);
        if (!shipEvent || (shipEvent.id !== 'coolant_vent' && shipEvent.id !== 'autodoc_mist')) {
            maybeDecayRadiationInClearArea(response);
        }
    }

    saveGameState();
}

let activeTypewriterCancel = null;

// Display Functions with optional typewriter effect
async function displayNarrative(text) {
    if (activeTypewriterCancel) {
        activeTypewriterCancel();
        activeTypewriterCancel = null;
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = 'game-message';

    const responseDiv = document.createElement('div');
    responseDiv.className = 'game-response';

    messageDiv.appendChild(responseDiv);

    const welcome = elements.gameOutput.querySelector('.welcome-message');
    if (welcome) {
        welcome.remove();
    }

    elements.gameOutput.appendChild(messageDiv);

    if (gameState.settings.textAnimation && TEXT_SPEEDS[gameState.settings.textSpeed] > 0) {
        await typewriterEffect(responseDiv, text);
    } else {
        responseDiv.innerHTML = formatText(text);
    }

    scrollToBottom();
}

async function typewriterEffect(element, text) {
    const speed = TEXT_SPEEDS[gameState.settings.textSpeed];
    const cleaned = cleanNarrativeText(text);
    const formatted = formatText(cleaned);
    const plainText = cleaned
        .replace(/^#{1,4}\s+/gm, '')
        .replace(/^>\s?/gm, '')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1');

    let cancelled = false;
    activeTypewriterCancel = () => {
        cancelled = true;
    };

    const skipHandler = () => {
        cancelled = true;
    };
    elements.gameOutput.addEventListener('click', skipHandler, { once: true });

    element.textContent = '';

    for (let i = 0; i < plainText.length; i++) {
        if (cancelled) break;
        element.textContent += plainText[i];
        if (i % 4 === 0 && plainText[i] !== ' ' && plainText[i] !== '\n') playSound('keypress');
        scrollToBottom();
        await new Promise(resolve => setTimeout(resolve, speed));
    }

    elements.gameOutput.removeEventListener('click', skipHandler);
    activeTypewriterCancel = null;
    element.innerHTML = formatted;
}

window.submitCommand = function(cmd) {
    elements.gameInput.value = cmd;
    handleInput();
};

function appendResponseToMessage(messageDiv, narrative, isError = false, suggestions = []) {
    const responseDiv = document.createElement('div');
    responseDiv.className = `game-response ${isError ? 'error-message' : ''}`;
    responseDiv.innerHTML = formatText(narrative);
    messageDiv.appendChild(responseDiv);

    if (suggestions && suggestions.length > 0) {
        const cleanChips = suggestions
            .map(s => String(s || '').trim().replace(/[.!?]+$/, ''))
            .filter(Boolean)
            .slice(0, 4);

        if (cleanChips.length > 0) {
            const suggestionsDiv = document.createElement('div');
            suggestionsDiv.className = 'suggestions';

            const suggestionsTitle = document.createElement('div');
            suggestionsTitle.className = 'suggestions-title';
            suggestionsTitle.textContent = 'ACTIONS:';
            suggestionsDiv.appendChild(suggestionsTitle);

            const suggestionsList = document.createElement('div');
            suggestionsList.className = 'suggestions-list';
            cleanChips.forEach(suggestion => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'suggestion-btn';
                btn.textContent = suggestion;
                btn.onclick = () => window.submitCommand(suggestion);
                suggestionsList.appendChild(btn);
            });
            suggestionsDiv.appendChild(suggestionsList);
            messageDiv.appendChild(suggestionsDiv);
        }
    }

    scrollToBottom();
}

function displayMessage(playerInput, narrative, isError = false, suggestions = []) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'game-message';

    if (playerInput) {
        const inputDiv = document.createElement('div');
        inputDiv.className = 'player-input';
        inputDiv.textContent = playerInput;
        messageDiv.appendChild(inputDiv);
    }

    elements.gameOutput.appendChild(messageDiv);
    appendResponseToMessage(messageDiv, narrative, isError, suggestions);
}

function displayUserPrompt(text) {
    const welcome = elements.gameOutput.querySelector('.welcome-message');
    if (welcome) welcome.remove();

    const messageDiv = document.createElement('div');
    messageDiv.className = 'game-message';

    const promptDiv = document.createElement('div');
    promptDiv.className = 'player-input';
    promptDiv.textContent = text;

    messageDiv.appendChild(promptDiv);
    elements.gameOutput.appendChild(messageDiv);
    scrollToBottom();
    return messageDiv;
}

function displayError(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'game-message';

    const responseDiv = document.createElement('div');
    responseDiv.className = 'game-response error-message';
    responseDiv.textContent = text;

    messageDiv.appendChild(responseDiv);
    elements.gameOutput.appendChild(messageDiv);
    scrollToBottom();
    playSound('error');
}

function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatInline(escaped) {
    return escaped
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function splitLongBlock(block) {
    if (block.length <= 200 || block.includes('\n')) return [block];
    const sentences = block.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
    if (sentences.length < 3) return [block];

    const chunks = [];
    for (let i = 0; i < sentences.length; i += 2) {
        chunks.push(sentences.slice(i, i + 2).join(' '));
    }
    return chunks;
}

function formatText(text) {
    const cleaned = cleanNarrativeText(text);
    if (!cleaned) return '';

    const paragraphs = [];
    for (const rawBlock of cleaned.split(/\n{2,}/)) {
        const trimmed = rawBlock.trim();
        if (!trimmed) continue;
        for (const chunk of splitLongBlock(trimmed)) {
            paragraphs.push(`<p>${formatInline(escapeHtml(chunk)).replace(/\n/g, '<br>')}</p>`);
        }
    }
    return paragraphs.join('');
}

function scrollToBottom() {
    elements.gameOutput.scrollTop = elements.gameOutput.scrollHeight;
}

// Inventory Functions
let activeModalItemId = null;

function normalizeItemId(str) {
    return String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function findInventoryItem(identifier) {
    if (!identifier) return null;
    const raw = typeof identifier === 'object' ? (identifier.id || identifier.name) : identifier;
    if (!raw) return null;
    const targetNorm = normalizeItemId(raw);
    const targetLower = String(raw).toLowerCase().trim();

    return (
        gameState.inventory.find(i => i.id === raw) ||
        gameState.inventory.find(i => normalizeItemId(i.id) === targetNorm) ||
        gameState.inventory.find(i => i.name && i.name.toLowerCase().trim() === targetLower) ||
        gameState.inventory.find(i => i.name && normalizeItemId(i.name) === targetNorm) ||
        null
    );
}

function getStateSeverity(state) {
    const s = (state || 'normal').toLowerCase();
    if (/broken|destroyed|shattered|snapped|smashed|crushed|melted|burnt|burned|charred|corroded|dead|useless/.test(s)) return 'danger';
    if (/damaged|cracked|bent|empty|depleted|drained|low|flicker|jammed|corrupted|locked|blood|dirty|torn|spent/.test(s)) return 'warn';
    if (/active|on|lit|charged|full|repaired|fixed|upgraded|modified|reinforced|unlocked|hacked|ready/.test(s)) return 'good';
    return 'normal';
}

function addToInventory(item) {
    if (!item || !item.name) return;
    if (!item.id) item.id = normalizeItemId(item.name);
    if (!item.state) item.state = 'normal';

    const existing = findInventoryItem(item.id) || findInventoryItem(item.name);
    if (existing) {
        Object.assign(existing, item);
        existing.diagram = generateItemDiagram(existing);
        renderInventory();
        return;
    }

    item.diagram = generateItemDiagram(item);
    gameState.inventory.push(item);
    renderInventory();
    playSound('pickup');
}

function removeFromInventory(identifier) {
    const match = findInventoryItem(identifier);
    if (!match) return;
    gameState.inventory = gameState.inventory.filter(i => i !== match);
    if (activeModalItemId === match.id && elements.itemModal) {
        elements.itemModal.classList.add('hidden');
        activeModalItemId = null;
    }
    renderInventory();
}

function updateInventoryItem(itemId, changes) {
    if (!changes || typeof changes !== 'object') return;
    const item = findInventoryItem(itemId) || (changes.name ? findInventoryItem(changes.name) : null);
    if (!item) return;

    if (changes.name !== undefined && changes.name !== null) item.name = changes.name;
    if (changes.description !== undefined && changes.description !== null) item.description = changes.description;
    if (changes.state !== undefined && changes.state !== null) item.state = changes.state;
    if (changes.isLog !== undefined) item.isLog = changes.isLog;

    item.diagram = generateItemDiagram(item);

    renderInventory();
    if (activeModalItemId === item.id && !elements.itemModal.classList.contains('hidden')) {
        showItemDetails(item);
    }
}

function renderInventory() {
    if (!elements.inventoryList) return;
    if (gameState.inventory.length === 0) {
        elements.inventoryList.innerHTML = '<p class="empty-inventory">No items carried.</p>';
        return;
    }

    elements.inventoryList.innerHTML = '';
    gameState.inventory.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'inventory-item';
        itemDiv.onclick = () => {
            showItemDetails(item);
            playSound('terminal');
        };

        const iconWrap = document.createElement('span');
        iconWrap.className = 'inv-icon';
        iconWrap.innerHTML = renderIcon(getItemCategoryIcon(item));

        const labelSpan = document.createElement('span');
        labelSpan.className = 'item-label';
        labelSpan.textContent = item.name.toUpperCase();

        itemDiv.appendChild(iconWrap);
        itemDiv.appendChild(labelSpan);

        const stateText = (item.state || 'normal').trim();
        if (stateText && stateText.toLowerCase() !== 'normal') {
            const stateTag = document.createElement('span');
            const severity = getStateSeverity(stateText);
            stateTag.className = `item-state-tag state-${severity}`;
            stateTag.textContent = stateText.toUpperCase();
            itemDiv.appendChild(stateTag);
        }

        elements.inventoryList.appendChild(itemDiv);
    });
}

function normalizeDiagram(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const lines = raw.replace(/\r/g, '').split('\n');
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (!lines.length) return '';

    const nonEmpty = lines.filter(l => l.trim().length > 0);
    const minIndent = Math.min(...nonEmpty.map(l => l.match(/^ */)[0].length));
    return lines.map(l => l.slice(minIndent).replace(/\s+$/, '')).join('\n');
}

function applyDiagramState(diagram, state) {
    const clean = normalizeDiagram(diagram);
    if (!clean) return '';
    const s = (state || 'normal').toLowerCase();
    if (s === 'normal') return clean;

    const lines = clean.split('\n');

    if (/melted|burnt|burned|charred|corroded|acid|dissolved/.test(s)) {
        const melted = lines.map((line, idx) => {
            if (idx >= Math.floor(lines.length * 0.55)) {
                return line.replace(/[─═│║╭╮╰╯┌┐└┘█▓]/g, ch => (idx === lines.length - 1 ? '~' : (ch === '│' || ch === '║' ? '░' : '~')));
            }
            return line.replace(/[─═]/g, '~').replace(/█/g, '▓');
        });
        melted.push('  ~~ [DEFORMED / SCORCHED] ~~');
        return melted.join('\n');
    }

    if (/broken|cracked|damaged|snapped|destroyed|smashed|crushed|shattered|bent/.test(s)) {
        const fractured = lines.map((line, idx) => {
            let out = line
                .replace(/═/g, '-')
                .replace(/─/g, '-')
                .replace(/│/g, ':')
                .replace(/║/g, '|')
                .replace(/[╭╮╰╯┌┐└┘╔╗╚╝]/g, '+');
            if (idx === Math.floor(lines.length / 2) && out.length > 6) {
                const mid = Math.floor(out.length / 2);
                out = out.slice(0, mid - 1) + '╳╳' + out.slice(mid + 1);
            }
            return out;
        });
        fractured.push(`  [! STATUS: ${state.toUpperCase()} !]`);
        return fractured.join('\n');
    }

    if (/empty|depleted|dead|drained|spent|unloaded|off/.test(s)) {
        const drained = lines.map(line =>
            line
                .replace(/[█▓]/g, '░')
                .replace(/\b100%\b|\b500mAh\b|\bFREQ:\s*\d+/gi, '00% [OFF]')
        );
        drained.push(`  [ POWER / LEVEL: ${state.toUpperCase()} ]`);
        return drained.join('\n');
    }

    if (/active|on|lit|charged|overcharged|powered|armed|full/.test(s)) {
        const energized = lines.map(line => line.replace(/░/g, '▓'));
        energized.push(`  >> [ ${state.toUpperCase()} ] <<`);
        return energized.join('\n');
    }

    if (/repaired|fixed|upgraded|modified|reinforced|taped|jury/.test(s)) {
        const modded = lines.map(line => line.replace(/──/g, '=≡'));
        modded.push(`  [+] FIELD MOD: ${state.toUpperCase()}`);
        return modded.join('\n');
    }

    if (/corrupt|glitch|encrypt|locked/.test(s)) {
        const glitched = lines.map((line, i) => (i % 2 === 1 ? line.replace(/[A-Z]/g, '?') : line));
        glitched.push(`  [## ${state.toUpperCase()} ##]`);
        return glitched.join('\n');
    }

    return clean + `\n  [ ${state.toUpperCase()} ]`;
}

function generateItemDiagram(item) {
    if (!item) return '';
    const stateText = (item.state || 'normal').trim();
    const templateDiagram = generateDefaultDiagram(item.name || '', stateText);
    if (!templateDiagram) return '';
    return applyDiagramState(templateDiagram, stateText);
}

function regenerateInventoryDiagrams() {
    if (!Array.isArray(gameState.inventory)) return false;
    let changed = false;
    gameState.inventory.forEach(item => {
        if (!item) return;
        const fresh = generateItemDiagram(item);
        if ((item.diagram || '') !== fresh) {
            item.diagram = fresh;
            changed = true;
        }
    });
    return changed;
}

function showItemDetails(item) {
    activeModalItemId = item.id;
    elements.itemName.textContent = item.name.toUpperCase();

    const stateText = (item.state || 'normal').trim();
    const severity = getStateSeverity(stateText);

    if (elements.itemModalIcon) {
        elements.itemModalIcon.innerHTML = renderIcon(getItemCategoryIcon(item));
    }
    if (elements.itemStateBadge) {
        elements.itemStateBadge.textContent = stateText.toUpperCase();
        elements.itemStateBadge.className = `item-state-badge state-${severity}`;
    }

    const isLogItem = Boolean(
        item.isLog ||
        /\b(log|datapad|journal|note|report|manual|archive)\b/i.test(item.name || '')
    );

    const freshDiagram = generateItemDiagram(item);
    item.diagram = freshDiagram;
    if (elements.itemDiagram) {
        if (freshDiagram) {
            elements.itemDiagram.textContent = freshDiagram;
            elements.itemDiagram.classList.remove('hidden');
        } else {
            elements.itemDiagram.textContent = '';
            elements.itemDiagram.classList.add('hidden');
        }
    }

    if (isLogItem) {
        if (elements.itemDiagram) elements.itemDiagram.style.color = 'var(--text-highlight)';
        elements.itemDescription.style.whiteSpace = 'pre-wrap';
        elements.itemDescription.style.fontFamily = "'JetBrains Mono', monospace";
        elements.itemDescription.style.fontSize = '14px';
        elements.itemDescription.textContent = "==== EXODUS DATALOG ====\n\n" + (item.description || '[DATA CORRUPTED]');
    } else {
        if (elements.itemDiagram) elements.itemDiagram.style.color = '';
        elements.itemDescription.style.whiteSpace = 'normal';
        elements.itemDescription.style.fontFamily = '';
        elements.itemDescription.style.fontSize = '';
        elements.itemDescription.textContent = item.description || 'Standard ship equipment.';
    }

    elements.itemModal.classList.remove('hidden');
}

function generateDefaultDiagram(itemName, state = 'normal') {
    const name = (itemName || '').toLowerCase();
    let diagram = '';

    if (/\b(shard|fragment|glass|splinter|crystal|gem)\b/.test(name)) {
        diagram = `
             ╱╲
            ╱▓▓╲
           ╱▓▓▓ ╲
          ╱ ▓▓▓▓ ╲
         ╱  ▓▓▓   ╲
         ╲   ▓▓  ╱
          ╲  ▓  ╱
           ╲   ╱
            ╲ ╱
             V`;
    } else if (/\b(id|keycard|badge|pass|access card|crew card)\b/.test(name) || /\bcard\b/.test(name)) {
        diagram = `
╔══════════════════════════╗
║   EXODUS CREW ACCESS     ║
║  ══════════════════════  ║
║  ┌───┐                   ║
║  │███│  CREW: VERIFIED   ║
║  │███│  DECK: 1-3        ║
║  │███│  CLEARANCE: A-3   ║
║  └───┘                   ║
║  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ║
╚══════════════════════════╝`;
    } else if (/\b(plasma cutter|laser cutter|welder|blowtorch|cutting torch)\b/.test(name)) {
        diagram = `
   ╭───────────╮
   │ ▓▓▓▓▓▓▓▓▓ ├══════─ ─ *
   │   TORCH   │
   ╰─────┬─────╯
         │╲
        ┌┴─┴───┐
        │ ████ │ FUEL
        │ ████ │
        └──────┘`;
    } else if (/\b(rifle|shotgun|carbine|blaster)\b/.test(name)) {
        diagram = `
      ┌──────────────────────────┐
 ┌────┤  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  ╞════
─┴─┬──┴──────┬───────────────────┘
   │  ╱      │███│
   └─╱       └───┘`;
    } else if (/\b(gun|pistol|phaser|laser|taser|weapon|revolver)\b/.test(name)) {
        diagram = `
      ┌──────────────────┐
  ┌───┤  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓  ╞══
──┼───┴──────────────────┘
  │  ╱
 ┌┴─╱──────┐
 │ ╱  (●)  │
 │╱  TRIG  │
 └─────────┘`;
    } else if (/\b(knife|blade|dagger|scalpel|shiv|cutter|machete)\b/.test(name)) {
        diagram = `
            ╱╲
           ╱  ╲
          ╱ ▓▓ ╲
         ╱  ▓▓  ╲
        ╱   ▓▓   ╲
       ╱══════════╲
      └────┬──┬────┘
           │██│
           │██│
           └──┘`;
    } else if (/\b(crowbar|prybar|pipe|rod|metal bar)\b/.test(name)) {
        diagram = `
      ╭─────────╮
      │  ╭───╮  ╰──╮
      ╰──╯   │     │
             │     │
             │     │
             │     │
         ╭───╯     │
         │  ╭──────╯
         ╰──╯`;
    } else if (/\b(hammer|mallet)\b/.test(name)) {
        diagram = `
   ╔═════════╤═══╲
   ╚═════╤═══╧════╲
         │▓│
         │▓│
         │▓│
         │▓│
         └─┘`;
    } else if (/\b(wrench|spanner|tool|screwdriver|pliers)\b/.test(name)) {
        diagram = `
     ╭─────╮
    ╱  ┌─┐  ╲
   │   │ │   │
    ╲  └─┘  ╱
     ╰──┬──╯
        │▓│
        │▓│
        │▓│
     ───┴─┴───`;
    } else if (/\b(flashlight|torch|lantern)\b/.test(name)) {
        diagram = `
╭═════════════════╮
│ ███████████████ ├───╮   ╲
│ ██░░░ BEAM ░░██ │   │  ─ ─
│ ███████████████ ├───╯   ╱
╰═════════════════╯
      ║     ║
      ╚═════╝`;
    } else if (/\b(flare|grenade|charge|explosive|detonator|c4)\b/.test(name)) {
        diagram = `
      ╭─(○)
    ╭─┴───┴─╮
    │ ▓▓▓▓▓ │
    │ ░░░░░ │
    │ CHG-9 │
    │ ▓▓▓▓▓ │
    ╰───────╯`;
    } else if (/\b(medkit|first aid|med|medical|trauma)\b/.test(name)) {
        diagram = `
┌────────────────────┐
│ ╔════════════════╗ │
│ ║     ┌────┐     ║ │
│ ║  ───┼────┼───  ║ │
│ ║     └────┘     ║ │
│ ╚════════════════╝ │
│   [ MEDICAL KIT ]  │
└────────────────────┘`;
    } else if (/\b(syringe|injector|stim|serum|antidote)\b/.test(name)) {
        diagram = `
         ╭───╮
         │ ▓ │
         │ ▓ │
    ┌────┴───┴────┐
    │   SERUM-X   │
    └────┬───┬────┘
         │ ░ │
         │ ░ │
         ╰─┬─╯
           │`;
    } else if (/\b(pill|pills|antirad|iodine|capsule|medicine)\b/.test(name)) {
        diagram = `
      ┌─────────┐
      │ ═══════ │
     ┌┴─────────┴┐
     │  ANTIRAD  │
     │  (○) (●)  │
     │  [ 12x ]  │
     └───────────┘`;
    } else if (/\b(bandage|gauze|cloth|rag)\b/.test(name)) {
        diagram = `
┌───────────────────┐
│ ░░░░░░░░░░░░░░░░░ │
│ ░ STERILE GAUZE ░ │
│ ░░░░░░░░░░░░░░░░░ │
│ ░░░ BANDAGE ░░░░░ │
└───────────────────┘`;
    } else if (/\b(battery|power cell|cell|core|capacitor|fusion)\b/.test(name)) {
        diagram = `
      ┌──────┐
      │  ++  │
╔═════╧══════╧═════╗
║  ██████████████  ║
║  ███ CHARGE ███  ║
║    POWER CELL    ║
║      100%        ║
╚══════════════════╝`;
    } else if (/\b(tablet|datapad|pad)\b/.test(name)) {
        diagram = `
┌─────────────────────┐
│ ╔═════════════════╗ │
│ ║ EXODUS OS 4.2   ║ │
│ ║ > READY         ║ │
│ ║ ███████████░░░  ║ │
│ ║                 ║ │
│ ╚═════════════════╝ │
│       [  ●  ]       │
└─────────────────────┘`;
    } else if (/\b(disk|floppy|cartridge|cassette|ssd|hdd)\b/.test(name)) {
        diagram = `
┌───────────────────┐
│ ┌───────────────┐ │
│ │ █ DATA DISK   │ │
│ │   REV 3.4     │ │
│ └───────────────┘ │
│   ┌───────────┐   │
│   │ ░░░ │ █ │ │   │
└───┴─────┴───┴─┴───┘`;
    } else if (/\b(log|journal|report|document|note|manual|manifest)\b/.test(name)) {
        diagram = `
╔═════════════════════╗
║ SHIP LOG // ARCHIVE ║
║ ─────────────────── ║
║ ░░░░░░░░░░░░░░░░░░░ ║
║ ░░░░░░░░░░░░░░░░░░░ ║
║ ░░░░░░░░░░░░░       ║
║ [VERIFIED ENTRY]    ║
╚═════════════════════╝`;
    } else if (/\b(wire|cable|cord|tape)\b/.test(name)) {
        diagram = `
╭───┐         ╭───╮
│   └─────────┘   │
│ ○ ═══════════ ○ │
│   ┌─────────┐   │
╰───┘         ╰───╯
   CONDUIT CABLE`;
    } else if (/\b(rope|tether|harness|strap)\b/.test(name)) {
        diagram = `
    ╭─────────╮
   ╱  ╭─────╮  ╲
  │  │ ═════ │  │
  │  │ ═════ │  │
   ╲  ╰─────╯  ╱
    ╰────┬────╯
        (U)`;
    } else if (/\b(fuse|circuit|board|module|relay)\b/.test(name)) {
        diagram = `
┌────────────────┐
│  ║          ║  │
│  ╠══════════╣  │
│  ║   FUSE   ║  │
│  ╠══════════╣  │
│  ║   250V   ║  │
└────────────────┘`;
    } else if (/\b(chip|processor|cpu|drive|usb)\b/.test(name)) {
        diagram = `
    ┌──────────┐
 ───┤          ├───
 ───┤  ▓▓▓▓▓▓  ├───
 ───┤  ▓CPU ▓  ├───
 ───┤  ▓▓▓▓▓▓  ├───
 ───┤          ├───
    └──────────┘`;
    } else if (/\b(valve|wheel|shutoff|knob|dial)\b/.test(name)) {
        diagram = `
      ╭───┬───╮
    ╱  ╲  │  ╱  ╲
   │────( ◉ )────│
    ╲  ╱  │  ╲  ╱
      ╰───┴───╯
          ║
       ═══╩═══`;
    } else if (/\b(gear|cog|sprocket|bearing)\b/.test(name)) {
        diagram = `
       ▄ ███ ▄
     ▀  ╭───╮  ▀
    █  │  ◉  │  █
     ▄  ╰───╯  ▄
       ▀ ███ ▀`;
    } else if (/\b(drone|bot|robot|probe|rover)\b/.test(name)) {
        diagram = `
        │
     ╭──┴──╮
   ╱ │ (◉) │ ╲
  │  ╰─────╯  │
   ╲  [===]  ╱
    ╰─┬───┬─╯
     ╱     ╲`;
    } else if (/\b(alien|xeno|specimen|egg|artifact|relic|pod)\b/.test(name)) {
        diagram = `
    ╔═══════════╗
    ║   ╭───╮   ║
    ║  ╱ ▓▓▓ ╲  ║
    ║ │ ▓(●)▓ │ ║
    ║  ╲ ▓▓▓ ╱  ║
    ║   ╰───╯   ║
    ╠═══════════╣
    ║ BIO-SEAL  ║
    ╚═══════════╝`;
    } else if (/\b(skull|cranium|remains|bones)\b/.test(name)) {
        diagram = `
     ╭───────╮
    ╱         ╲
   │  (●) (●)  │
   │     ▲     │
    ╲  ┬┬┬┬┬  ╱
     ╰─┴┴┴┴┴─╯`;
    } else if (/\b(compass|gyro|nav|chart|chronometer)\b/.test(name)) {
        diagram = `
       ╭─N─╮
     ╭─╯ │ ╰─╮
    W───(✦)───E
     ╰─╮ │ ╭─╯
       ╰─S─╯`;
    } else if (/\b(clock|watch|timer)\b/.test(name)) {
        diagram = `
       ┌───┐
     ╭─┴───┴─╮
    │  12:00  │
    │    └─>  │
     ╰─┬───┬─╯
       └───┘`;
    } else if (/\b(lock|padlock|clasp)\b/.test(name)) {
        diagram = `
      ╭─────╮
      │     │
    ┌─┴─────┴─┐
    │   (●)   │
    │   ╱█╲   │
    └─────────┘`;
    } else if (/\b(helmet|mask|visor|respirator)\b/.test(name)) {
        diagram = `
    ╭───────────╮
   ╱  ┌───────┐  ╲
  │   │░░░░░░░│   │
  │   │ VISOR │   │
  │   └───────┘   │
  │   (○)   (○)   │
   ╲             ╱
    ╰───────────╯`;
    } else if (/\b(boot|boots|magboot|shoe|shoes)\b/.test(name)) {
        diagram = `
    ┌─────┐  ┌─────┐
    │  ▓  │  │  ▓  │
    │  ▓  │  │  ▓  │
   ┌┴─────┴──┴─────┴┐
   │ █████  │ █████ │
   └────────┴───────┘`;
    } else if (/\b(suit|armor|vest|jacket)\b/.test(name)) {
        diagram = `
      ╭───╮
     ╱     ╲
    │ ○   ○ │
    ╰───┬───╯
  ╭─────┴─────╮
  │ ░░░░░░░░░ │
  │ EVA SUIT  │
  ╰─┬───────┬─╯
    │       │`;
    } else if (/\b(tank|canister|oxygen|o2|extinguisher|fuel)\b/.test(name)) {
        diagram = `
      ╭───╮
      │ ▓ │
   ╭──┴───┴──╮
   │ ░░░░░░░ │
   │  PRESS  │
   │  TANK   │
   │ ███████ │
   ╰─────────╯`;
    } else if (/\b(acid|chemical|bottle|vial|flask|water|reagent)\b/.test(name)) {
        diagram = `
      ┌───┐
      │   │
    ╭─┴───┴─╮
   ╱         ╲
  │  ~~~~~~~  │
  │  ░░░░░░░  │
  │  REAGENT  │
   ╲_________╱`;
    } else if (/\b(coffee|mug|thermos|canteen|cup)\b/.test(name)) {
        diagram = `
     ╭───────╮
     │ ▓▓▓▓▓ ├─╮
     │ COFFEE│ │
     │ ▓▓▓▓▓ ├─╯
     ╰───────╯`;
    } else if (/\b(crate|chest|case|box|container|toolbox)\b/.test(name)) {
        diagram = `
  ┌───────────────────┐
  │══[■]═════════[■]══│
  │                   │
  │   CARGO // CRATE  │
  │                   │
  └───────────────────┘`;
    } else if (/\b(ration|food|pack|meal)\b/.test(name)) {
        diagram = `
┌─────────────────┐
│ ╔═════════════╗ │
│ ║ RATION PACK ║ │
│ ║  2400 KCAL  ║ │
│ ╚═════════════╝ │
└─────────────────┘`;
    } else if (/\b(key|fob)\b/.test(name)) {
        diagram = `
  ╭─────────╮
  │  (===)  │
  ╰────┬────╯
       │
       ├──┐
       ├──┘
       ┴`;
    } else if (/\b(radio|comm|comms|transceiver|scanner|sensor|detector|beacon)\b/.test(name)) {
        diagram = `
        │
┌───────┴───────┐
│ ╭───────────╮ │
│ │ FREQ: 140 │ │
│ ╰───────────╯ │
│  [■] [■] [■]  │
│  TRANSCEIVER  │
└───────────────┘`;
    } else if (/\b(light|bulb|lamp)\b/.test(name)) {
        diagram = `
    ╭─────╮
   ╱  ═══  ╲
  │ ░░░░░░░ │
  │ ░BULB░░ │
   ╲ ░░░░░ ╱
    ╰─────╯
       │
      ═╧═`;
    } else {
        return null;
    }

    return normalizeDiagram(diagram);
}



// Map Functions
let mapOffset = { x: 0, y: 0 };
let mapZoom = 1.0;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let dragStartPos = { x: 0, y: 0 };
let hoveredRoom = null;
let roomRects = []; // Store room rectangles in CSS pixels for click detection
let mapViewFloor = null; // The floor currently being viewed on the map (null = current player floor)

function getRoomDimensions(room) {
    if (room.width && room.height && !(room.width === 120 && room.height === 90)) {
        return { width: Number(room.width), height: Number(room.height) };
    }
    const label = ((room.name || '') + ' ' + (room.id || '')).toLowerCase();
    if (/corridor|hallway|passage/.test(label)) return { width: 152, height: 78 };
    if (/bridge|cargo|hangar|engineering|reactor/.test(label)) return { width: 154, height: 108 };
    if (/storage|maintenance|closet|airlock|pod/.test(label)) return { width: 108, height: 82 };
    return { width: 130, height: 92 };
}

/**
 * Utility to check if a rectangle overlaps with any existing rooms on a floor
 */
function isRoomOverlap(x, y, width, height, floor, ignoreId = null) {
    const floorRooms = gameState.floors[floor];
    if (!floorRooms) return false;

    const buffer = 22;
    const r1 = {
        left: x - buffer,
        right: x + width + buffer,
        top: y - buffer,
        bottom: y + height + buffer
    };

    for (const id in floorRooms) {
        if (id === ignoreId) continue;
        const room = floorRooms[id];
        const rW = room.width || 130;
        const rH = room.height || 92;
        const r2 = {
            left: room.x,
            right: room.x + rW,
            top: room.y,
            bottom: room.y + rH
        };

        const overlap = !(r1.right < r2.left ||
            r1.left > r2.right ||
            r1.bottom < r2.top ||
            r1.top > r2.bottom);

        if (overlap) return true;
    }
    return false;
}

function findNonOverlappingSlot(baseX, baseY, width, height, floor, ignoreId = null) {
    if (!isRoomOverlap(baseX, baseY, width, height, floor, ignoreId)) {
        return { x: baseX, y: baseY };
    }
    const stepX = width + 48;
    const stepY = height + 48;
    for (let radius = 1; radius <= 5; radius++) {
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
                const tx = baseX + dx * stepX;
                const ty = baseY + dy * stepY;
                if (!isRoomOverlap(tx, ty, width, height, floor, ignoreId)) {
                    return { x: tx, y: ty };
                }
            }
        }
    }
    return { x: baseX, y: baseY };
}

function mergeRoomConnections(existingList = [], incomingList = []) {
    const merged = [...existingList];
    incomingList.forEach(conn => {
        if (!conn || !conn.to || !conn.direction) return;
        const dir = conn.direction.toLowerCase();
        const exists = merged.some(c => c.to === conn.to && (c.direction || '').toLowerCase() === dir);
        if (!exists) {
            merged.push({ ...conn, direction: dir });
        }
    });
    return merged;
}

function addDiscoveredRoom(room) {
    if (!room || !room.id) return;
    const floor = Number(room.floor) || 1;
    room.floor = floor;

    if (!gameState.floors[floor]) {
        gameState.floors[floor] = {};
        updateFloorSelector();
    }

    const existingRoom = gameState.discoveredRooms[room.id];
    if (existingRoom) {
        if (existingRoom.objects && room.objects) {
            const combined = [...existingRoom.objects];
            room.objects.forEach(obj => {
                if (!combined.some(e => e.name === obj.name)) combined.push(obj);
            });
            room.objects = combined;
        } else if (existingRoom.objects) {
            room.objects = existingRoom.objects;
        }
        room.connections = mergeRoomConnections(existingRoom.connections, room.connections);
        room.width = existingRoom.width || getRoomDimensions(room).width;
        room.height = existingRoom.height || getRoomDimensions(room).height;
        room.x = existingRoom.x;
        room.y = existingRoom.y;
    } else {
        const dims = getRoomDimensions(room);
        room.width = dims.width;
        room.height = dims.height;

        const hasRoomsOnFloor = Object.keys(gameState.floors[floor]).length > 0;
        const margin = 48;
        let anchored = false;

        // 1. Anchor relative to a listed neighbor (same floor or cross-deck lift)
        if (room.connections && room.connections.length > 0) {
            // Prefer same-floor neighbor first
            const sortedConns = [...room.connections].sort((a, b) => {
                const nA = gameState.discoveredRooms[a.to];
                const nB = gameState.discoveredRooms[b.to];
                const sameA = nA && nA.floor === floor ? 0 : 1;
                const sameB = nB && nB.floor === floor ? 0 : 1;
                return sameA - sameB;
            });

            for (const conn of sortedConns) {
                const neighbor = gameState.discoveredRooms[conn.to];
                if (!neighbor) continue;

                const dirStr = (conn.direction || '').toLowerCase();
                const dirData = DIRECTION_MAP[dirStr];
                if (!dirData) continue;

                const nW = neighbor.width || 130;
                const nH = neighbor.height || 92;
                let targetX = neighbor.x;
                let targetY = neighbor.y;

                if (neighbor.floor === floor) {
                    const dir = dirData.opposite;
                    if (dir === 'north' || dir === 'fore') {
                        targetX = neighbor.x + (nW - room.width) / 2;
                        targetY = neighbor.y - room.height - margin;
                    } else if (dir === 'south' || dir === 'aft') {
                        targetX = neighbor.x + (nW - room.width) / 2;
                        targetY = neighbor.y + nH + margin;
                    } else if (dir === 'east' || dir === 'starboard') {
                        targetX = neighbor.x + nW + margin;
                        targetY = neighbor.y + (nH - room.height) / 2;
                    } else if (dir === 'west' || dir === 'port') {
                        targetX = neighbor.x - room.width - margin;
                        targetY = neighbor.y + (nH - room.height) / 2;
                    }
                }

                const slot = findNonOverlappingSlot(targetX, targetY, room.width, room.height, floor);
                room.x = slot.x;
                room.y = slot.y;
                anchored = true;
                break;
            }
        }

        // 2. Reverse anchor: check if an existing room already points to this room
        if (!anchored) {
            for (const existingId in gameState.discoveredRooms) {
                const neighbor = gameState.discoveredRooms[existingId];
                const revConn = neighbor.connections?.find(c => c.to === room.id);
                if (revConn) {
                    const dir = (revConn.direction || '').toLowerCase();
                    const nW = neighbor.width || 130;
                    const nH = neighbor.height || 92;
                    let targetX = neighbor.x;
                    let targetY = neighbor.y;

                    if (neighbor.floor === floor) {
                        if (dir === 'north' || dir === 'fore') {
                            targetX = neighbor.x + (nW - room.width) / 2;
                            targetY = neighbor.y - room.height - margin;
                        } else if (dir === 'south' || dir === 'aft') {
                            targetX = neighbor.x + (nW - room.width) / 2;
                            targetY = neighbor.y + nH + margin;
                        } else if (dir === 'east' || dir === 'starboard') {
                            targetX = neighbor.x + nW + margin;
                            targetY = neighbor.y + (nH - room.height) / 2;
                        } else if (dir === 'west' || dir === 'port') {
                            targetX = neighbor.x - room.width - margin;
                            targetY = neighbor.y + (nH - room.height) / 2;
                        }
                    }

                    const slot = findNonOverlappingSlot(targetX, targetY, room.width, room.height, floor);
                    room.x = slot.x;
                    room.y = slot.y;
                    anchored = true;
                    break;
                }
            }
        }

        // 3. Fallback near current room (or center if first room on deck)
        if (!anchored) {
            const prevRoom = gameState.currentRoom ? gameState.discoveredRooms[gameState.currentRoom] : null;
            if (prevRoom && hasRoomsOnFloor) {
                const slot = findNonOverlappingSlot(prevRoom.x, prevRoom.y, room.width, room.height, floor);
                room.x = slot.x;
                room.y = slot.y;
            } else {
                const slot = findNonOverlappingSlot(0, 0, room.width, room.height, floor);
                room.x = slot.x;
                room.y = slot.y;
            }
        }
    }

    room.x = Math.round(Number(room.x) || 0);
    room.y = Math.round(Number(room.y) || 0);

    // Ensure bidirectional links across ALL floors (including vertical lifts)
    if (room.connections) {
        room.connections.forEach(conn => {
            if (!conn || !conn.to || !conn.direction) return;
            const dir = conn.direction.toLowerCase();
            conn.direction = dir;
            const targetRoom = gameState.discoveredRooms[conn.to];
            if (targetRoom && DIRECTION_MAP[dir]) {
                const oppositeDir = DIRECTION_MAP[dir].opposite;
                const hasReturn = targetRoom.connections?.some(c => c.to === room.id && (c.direction || '').toLowerCase() === oppositeDir);
                if (!hasReturn) {
                    if (!targetRoom.connections) targetRoom.connections = [];
                    targetRoom.connections.push({ to: room.id, direction: oppositeDir, type: conn.type || 'door' });
                }
            }
        });
    }

    gameState.floors[floor][room.id] = room;
    gameState.discoveredRooms[room.id] = room;

    if (!gameState.mapUnlocked) {
        gameState.mapUnlocked = true;
    }
    updateFloorSelector();
}

function updateFloorSelector() {
    const floors = Object.keys(gameState.floors).sort((a, b) => Number(a) - Number(b));

    if (floors.length > 1) {
        elements.floorSelector.classList.remove('hidden');
        elements.floorSelect.innerHTML = '';

        const targetFloor = mapViewFloor || gameState.currentFloor;

        floors.forEach(floor => {
            const option = document.createElement('option');
            option.value = floor;
            option.textContent = `Deck ${floor}`;
            if (Number(floor) === Number(targetFloor)) {
                option.selected = true;
            }
            elements.floorSelect.appendChild(option);
        });
    } else {
        elements.floorSelector.classList.add('hidden');
    }
}

function getRoomSymbol(room) {
    const label = ((room.name || '') + ' ' + (room.id || '')).toLowerCase();
    if (/cryo/.test(label)) return 'CRYO';
    if (/bridge|nav/.test(label)) return 'CMD';
    if (/med|infirmary/.test(label)) return 'MED';
    if (/reactor|engine|power/.test(label)) return 'PWR';
    if (/life|oxygen/.test(label)) return 'ATMO';
    if (/comm|radio/.test(label)) return 'COM';
    if (/storage|cargo/.test(label)) return 'CARGO';
    if (/corridor|hall/.test(label)) return 'PASS';
    if (/captain|crew|quarter/.test(label)) return 'CREW';
    return 'SEC';
}

function drawBlueprintRoomEmblem(ctx, room, x, y, width, height, zoom, color) {
    const label = ((room.name || '') + ' ' + (room.id || '')).toLowerCase();
    const s = Math.max(5, 8 * zoom);
    const ex = x + 12 * zoom;
    const ey = y + 12 * zoom;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, 1.3 * zoom);

    if (/med|infirmary/.test(label)) {
        // Medical cross
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.5, ey); ctx.lineTo(ex + s * 0.5, ey);
        ctx.moveTo(ex, ey - s * 0.5); ctx.lineTo(ex, ey + s * 0.5);
        ctx.stroke();
    } else if (/reactor|engine|power/.test(label)) {
        // Reactor ring
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
    } else if (/bridge|nav/.test(label)) {
        // Command chevron
        ctx.beginPath();
        ctx.moveTo(ex, ey - s * 0.55);
        ctx.lineTo(ex + s * 0.5, ey + s * 0.45);
        ctx.lineTo(ex, ey + s * 0.15);
        ctx.lineTo(ex - s * 0.5, ey + s * 0.45);
        ctx.closePath();
        ctx.stroke();
    } else if (/cryo/.test(label)) {
        // Cryo star
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.5, ey); ctx.lineTo(ex + s * 0.5, ey);
        ctx.moveTo(ex, ey - s * 0.5); ctx.lineTo(ex, ey + s * 0.5);
        ctx.moveTo(ex - s * 0.35, ey - s * 0.35); ctx.lineTo(ex + s * 0.35, ey + s * 0.35);
        ctx.moveTo(ex + s * 0.35, ey - s * 0.35); ctx.lineTo(ex - s * 0.35, ey + s * 0.35);
        ctx.stroke();
    } else if (/storage|cargo/.test(label)) {
        // Stacked box
        ctx.strokeRect(ex - s * 0.45, ey - s * 0.45, s * 0.9, s * 0.9);
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.45, ey - s * 0.45);
        ctx.lineTo(ex + s * 0.45, ey + s * 0.45);
        ctx.stroke();
    } else {
        // Corner tag diamond
        ctx.beginPath();
        ctx.moveTo(ex, ey - s * 0.45);
        ctx.lineTo(ex + s * 0.45, ey);
        ctx.lineTo(ex, ey + s * 0.45);
        ctx.lineTo(ex - s * 0.45, ey);
        ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();
}

function getCardinalAxis(dirStr) {
    const d = (dirStr || '').toLowerCase();
    if (d === 'north' || d === 'fore' || d === 'front' || d === 'forward') return 'n';
    if (d === 'south' || d === 'aft' || d === 'back' || d === 'backward') return 's';
    if (d === 'east' || d === 'starboard' || d === 'right') return 'e';
    if (d === 'west' || d === 'port' || d === 'left') return 'w';
    return null;
}

function getWallPortPoint(room, axis, centerX, centerY, zoom) {
    const x = centerX + room.x * zoom;
    const y = centerY + room.y * zoom;
    const w = (room.width || 130) * zoom;
    const h = (room.height || 92) * zoom;
    if (axis === 'n') return { x: x + w / 2, y, axis: 'n' };
    if (axis === 's') return { x: x + w / 2, y: y + h, axis: 's' };
    if (axis === 'e') return { x: x + w, y: y + h / 2, axis: 'e' };
    if (axis === 'w') return { x, y: y + h / 2, axis: 'w' };
    return { x: x + w / 2, y: y + h / 2, axis: null };
}

function buildOrthogonalPath(p1, p2) {
    if (Math.abs(p1.x - p2.x) < 2 || Math.abs(p1.y - p2.y) < 2) {
        return [p1, p2];
    }
    const horizontalStart = p1.axis === 'e' || p1.axis === 'w';
    const horizontalEnd = p2.axis === 'e' || p2.axis === 'w';
    if (horizontalStart && horizontalEnd) {
        const midX = (p1.x + p2.x) / 2;
        return [p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2];
    }
    if (!horizontalStart && !horizontalEnd) {
        const midY = (p1.y + p2.y) / 2;
        return [p1, { x: p1.x, y: midY }, { x: p2.x, y: midY }, p2];
    }
    if (horizontalStart) {
        return [p1, { x: p2.x, y: p1.y }, p2];
    }
    return [p1, { x: p1.x, y: p2.y }, p2];
}

function drawCorridorPolyline(ctx, pts, zoom, halfW, themeColor, dimColor, isSealed, brightColor) {
    if (pts.length < 2) return;

    // Thick hull passage background stroke
    ctx.save();
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';

    ctx.strokeStyle = dimColor;
    ctx.lineWidth = halfW * 2 + 2;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = '#0d1310';
    ctx.lineWidth = Math.max(2, halfW * 2 - 1);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Dashed centerline
    ctx.setLineDash([4 * zoom, 4 * zoom]);
    ctx.strokeStyle = hexToRgba(themeColor, 0.25);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();

    // Bulkhead door marker at geometric path midpoint
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segLens.push(l);
        totalLen += l;
    }
    let halfDist = totalLen / 2;
    let midX = (pts[0].x + pts[pts.length - 1].x) / 2;
    let midY = (pts[0].y + pts[pts.length - 1].y) / 2;
    for (let i = 0; i < segLens.length; i++) {
        if (halfDist <= segLens[i] && segLens[i] > 0) {
            const t = halfDist / segLens[i];
            midX = pts[i].x + (pts[i + 1].x - pts[i].x) * t;
            midY = pts[i].y + (pts[i + 1].y - pts[i].y) * t;
            break;
        }
        halfDist -= segLens[i];
    }

    const ds = 8 * zoom;
    ctx.fillStyle = '#090d0b';
    ctx.strokeStyle = isSealed ? '#ffaa00' : brightColor;
    ctx.lineWidth = Math.max(1, 1.5 * zoom);
    ctx.fillRect(midX - ds / 2, midY - ds / 2, ds, ds);
    ctx.strokeRect(midX - ds / 2, midY - ds / 2, ds, ds);
    if (isSealed) {
        ctx.beginPath();
        ctx.moveTo(midX - ds / 2, midY - ds / 2);
        ctx.lineTo(midX + ds / 2, midY + ds / 2);
        ctx.moveTo(midX + ds / 2, midY - ds / 2);
        ctx.lineTo(midX - ds / 2, midY + ds / 2);
        ctx.stroke();
    }
}

function renderMap() {
    const canvas = elements.mapCanvas;
    const ctx = canvas.getContext('2d');
    const viewport = canvas.parentElement;

    const cssW = viewport.clientWidth || 800;
    const cssH = viewport.clientHeight || 500;
    const dpr = window.devicePixelRatio || 1;

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (elements.zoomLevel) {
        elements.zoomLevel.textContent = `${Math.round(mapZoom * 100)}%`;
    }

    const themeColor = gameState.themeColor || '#33e875';
    const dimColor = hexToRgba(themeColor, 0.35) || 'rgba(51, 232, 117, 0.35)';
    const faintColor = hexToRgba(themeColor, 0.1) || 'rgba(51, 232, 117, 0.1)';
    const brightColor = themeColor;

    // Blueprint background
    ctx.fillStyle = '#070908';
    ctx.fillRect(0, 0, cssW, cssH);

    // Minor + Major blueprint grid
    const gridSize = 40 * mapZoom;
    const subGridSize = 10 * mapZoom;
    const offsetGridX = ((mapOffset.x % gridSize) + gridSize) % gridSize;
    const offsetGridY = ((mapOffset.y % gridSize) + gridSize) % gridSize;

    if (subGridSize >= 6) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
        ctx.lineWidth = 1;
        const subOffX = ((mapOffset.x % subGridSize) + subGridSize) % subGridSize;
        const subOffY = ((mapOffset.y % subGridSize) + subGridSize) % subGridSize;
        ctx.beginPath();
        for (let x = subOffX; x < cssW; x += subGridSize) {
            ctx.moveTo(x, 0); ctx.lineTo(x, cssH);
        }
        for (let y = subOffY; y < cssH; y += subGridSize) {
            ctx.moveTo(0, y); ctx.lineTo(cssW, y);
        }
        ctx.stroke();
    }

    ctx.strokeStyle = faintColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetGridX; x < cssW; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, cssH);
    }
    for (let y = offsetGridY; y < cssH; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(cssW, y);
    }
    ctx.stroke();

    const targetFloor = Number(mapViewFloor || gameState.currentFloor);
    const currentFloorRooms = gameState.floors[targetFloor] || {};
    const rooms = Object.values(currentFloorRooms);

    if (rooms.length === 0) {
        ctx.fillStyle = dimColor;
        ctx.font = '20px VT323';
        ctx.textAlign = 'center';
        ctx.fillText('[ NO SECTORS MAPPED ON THIS DECK ]', cssW / 2, cssH / 2);
        roomRects = [];
        return;
    }

    const centerX = cssW / 2 + mapOffset.x;
    const centerY = cssH / 2 + mapOffset.y;
    roomRects = [];

    // 1. Draw orthogonal port-to-port corridors & unexplored exit stubs
    const drawnPairs = new Set();
    rooms.forEach(room => {
        if (!room.connections) return;
        room.connections.forEach(conn => {
            const axisA = getCardinalAxis(conn.direction);
            if (!axisA) return; // up/down handled inside room badges

            const targetRoom = currentFloorRooms[conn.to];
            const connType = (conn.type || '').toLowerCase();
            const isSealed = /lock|airlock|seal|security/.test(connType);

            if (!targetRoom) {
                // Draw unexplored exit stub if destination isn't mapped yet
                if (!gameState.discoveredRooms[conn.to]) {
                    const port = getWallPortPoint(room, axisA, centerX, centerY, mapZoom);
                    const stubLen = 22 * mapZoom;
                    const dx = axisA === 'e' ? stubLen : (axisA === 'w' ? -stubLen : 0);
                    const dy = axisA === 's' ? stubLen : (axisA === 'n' ? -stubLen : 0);

                    ctx.save();
                    ctx.setLineDash([4 * mapZoom, 3 * mapZoom]);
                    ctx.strokeStyle = isSealed ? 'rgba(255, 170, 0, 0.55)' : dimColor;
                    ctx.lineWidth = Math.max(1.2, 2 * mapZoom);
                    ctx.beginPath();
                    ctx.moveTo(port.x, port.y);
                    ctx.lineTo(port.x + dx, port.y + dy);
                    ctx.stroke();
                    ctx.restore();

                    ctx.fillStyle = isSealed ? '#ffaa00' : dimColor;
                    ctx.font = `${Math.max(10, 12 * mapZoom)}px Consolas, monospace`;
                    ctx.textAlign = 'center';
                    ctx.fillText('?', port.x + dx * 1.35, port.y + dy * 1.35 + 4 * mapZoom);
                }
                return;
            }

            const pairKey = [room.id, targetRoom.id].sort().join('--');
            if (drawnPairs.has(pairKey)) return;
            drawnPairs.add(pairKey);

            // Find return axis on targetRoom (fallback to opposite of axisA)
            const revConn = (targetRoom.connections || []).find(c => c.to === room.id);
            const oppMap = { n: 's', s: 'n', e: 'w', w: 'e' };
            const axisB = (revConn && getCardinalAxis(revConn.direction)) || oppMap[axisA];

            const portA = getWallPortPoint(room, axisA, centerX, centerY, mapZoom);
            const portB = getWallPortPoint(targetRoom, axisB, centerX, centerY, mapZoom);
            const pts = buildOrthogonalPath(portA, portB);
            drawCorridorPolyline(ctx, pts, mapZoom, 6.5 * mapZoom, themeColor, dimColor, isSealed, brightColor);
        });
    });

    // 2. Draw rooms
    rooms.forEach(room => {
        const x = centerX + room.x * mapZoom;
        const y = centerY + room.y * mapZoom;
        const width = (room.width || 130) * mapZoom;
        const height = (room.height || 92) * mapZoom;

        const isCurrentRoom = room.id === gameState.currentRoom;
        const isHovered = hoveredRoom === room.id;

        roomRects.push({ room, x, y, width, height });

        // Room interior fill
        ctx.fillStyle = isCurrentRoom
            ? hexToRgba(themeColor, 0.16)
            : (isHovered ? hexToRgba(themeColor, 0.11) : '#101412');
        ctx.fillRect(x, y, width, height);

        // Subtle floor plate pattern
        const tileStep = Math.max(8, 16 * mapZoom);
        ctx.strokeStyle = hexToRgba(themeColor, isCurrentRoom ? 0.1 : 0.045);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = x + tileStep; gx < x + width; gx += tileStep) {
            ctx.moveTo(gx, y + 2);
            ctx.lineTo(gx, y + height - 2);
        }
        ctx.stroke();

        // Outer hull border
        if (isCurrentRoom || isHovered) {
            ctx.shadowColor = themeColor;
            ctx.shadowBlur = isHovered ? 16 : 12;
        }
        ctx.strokeStyle = isCurrentRoom ? brightColor : (isHovered ? brightColor : dimColor);
        ctx.lineWidth = Math.max(1.2, (isCurrentRoom ? 2.5 : 1.75) * mapZoom);
        ctx.strokeRect(x, y, width, height);
        ctx.shadowBlur = 0;

        // Inner engineering frame line
        const inset = 4 * mapZoom;
        if (width > 24 && height > 24) {
            ctx.strokeStyle = hexToRgba(themeColor, isCurrentRoom ? 0.35 : 0.15);
            ctx.lineWidth = 1;
            ctx.strokeRect(x + inset, y + inset, width - inset * 2, height - inset * 2);
        }

        // Room emblem & code badge
        drawBlueprintRoomEmblem(ctx, room, x, y, width, height, mapZoom, isCurrentRoom ? brightColor : dimColor);
        if (width >= 80 * mapZoom) {
            ctx.fillStyle = hexToRgba(themeColor, isCurrentRoom ? 0.75 : 0.45);
            ctx.font = `${Math.max(9, 10 * mapZoom)}px Consolas, monospace`;
            ctx.textAlign = 'right';
            ctx.fillText(getRoomSymbol(room), x + width - 8 * mapZoom, y + 15 * mapZoom);
        }

        // Cross-deck lift/stairs badge (UP / DN)
        const deckConns = (room.connections || []).filter(c => {
            const dir = (c.direction || '').toLowerCase();
            return dir === 'up' || dir === 'down';
        });
        if (deckConns.length > 0 && width >= 60 * mapZoom) {
            const labels = [...new Set(deckConns.map(c => c.direction.toLowerCase() === 'up' ? '▲UP' : '▼DN'))].join(' ');
            ctx.fillStyle = brightColor;
            ctx.font = `${Math.max(9, 11 * mapZoom)}px Consolas, monospace`;
            ctx.textAlign = 'left';
            ctx.fillText(labels, x + 8 * mapZoom, y + height - 8 * mapZoom);
        }

        // Room name centered cleanly inside room (never covered by player dot)
        ctx.fillStyle = isCurrentRoom ? '#ffffff' : (isHovered ? brightColor : themeColor);
        const fontSize = Math.max(10, Math.min(18, 14 * mapZoom));
        ctx.font = `${fontSize}px VT323, monospace`;
        ctx.textAlign = 'center';

        const words = (room.name || room.id).split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            if (ctx.measureText(testLine).width < width - 16 * mapZoom) {
                currentLine = testLine;
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        });
        if (currentLine) lines.push(currentLine);

        const lineHeight = fontSize + 2;
        const textStartY = y + (height - lines.length * lineHeight) / 2 + fontSize * 0.85;

        lines.forEach((line, i) => {
            ctx.fillText(line, x + width / 2, textStartY + i * lineHeight);
        });

        // Current room radar ping ring + header tag
        if (isCurrentRoom) {
            const phase = (Date.now() % 1600) / 1600;
            const pingRadius = (8 + phase * 12) * mapZoom;
            const bx = x + width - 14 * mapZoom;
            const by = y + height - 14 * mapZoom;

            ctx.strokeStyle = hexToRgba(brightColor, 1 - phase);
            ctx.lineWidth = Math.max(1, 1.5 * mapZoom);
            ctx.beginPath();
            ctx.arc(bx, by, pingRadius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = brightColor;
            ctx.beginPath();
            ctx.arc(bx, by, 4 * mapZoom, 0, Math.PI * 2);
            ctx.fill();

            // Corner target brackets around active room
            const bLen = 10 * mapZoom;
            const pad = 4 * mapZoom;
            ctx.strokeStyle = brightColor;
            ctx.lineWidth = Math.max(1.5, 2 * mapZoom);
            ctx.beginPath();
            ctx.moveTo(x - pad, y - pad + bLen); ctx.lineTo(x - pad, y - pad); ctx.lineTo(x - pad + bLen, y - pad);
            ctx.moveTo(x + width + pad - bLen, y - pad); ctx.lineTo(x + width + pad, y - pad); ctx.lineTo(x + width + pad, y - pad + bLen);
            ctx.moveTo(x - pad, y + height + pad - bLen); ctx.lineTo(x - pad, y + height + pad); ctx.lineTo(x - pad + bLen, y + height + pad);
            ctx.moveTo(x + width + pad - bLen, y + height + pad); ctx.lineTo(x + width + pad, y + height + pad); ctx.lineTo(x + width + pad, y + height + pad - bLen);
            ctx.stroke();

            ctx.fillStyle = brightColor;
            ctx.font = `bold ${Math.max(11, 13 * mapZoom)}px Consolas, monospace`;
            ctx.textAlign = 'center';
            ctx.fillText('[ YOU ARE HERE ]', x + width / 2, y - 9 * mapZoom);
        }

        // Bulkhead exit hatches on walls
        if (room.connections) {
            room.connections.forEach(conn => {
                const direction = (conn.direction || '').toLowerCase();
                if (!DIRECTION_MAP[direction] || direction === 'up' || direction === 'down') return;

                const doorW = 14 * mapZoom;
                const doorH = 6 * mapZoom;
                const isSealed = /lock|airlock|seal|security/.test((conn.type || '').toLowerCase());
                ctx.fillStyle = isSealed ? '#ffaa00' : brightColor;

                if (direction === 'north' || direction === 'fore') {
                    ctx.fillRect(x + width / 2 - doorW / 2, y - doorH / 2, doorW, doorH);
                } else if (direction === 'south' || direction === 'aft') {
                    ctx.fillRect(x + width / 2 - doorW / 2, y + height - doorH / 2, doorW, doorH);
                } else if (direction === 'east' || direction === 'starboard') {
                    ctx.fillRect(x + width - doorH / 2, y + height / 2 - doorW / 2, doorH, doorW);
                } else if (direction === 'west' || direction === 'port') {
                    ctx.fillRect(x - doorH / 2, y + height / 2 - doorW / 2, doorH, doorW);
                }
            });
        }
    });

    // 3. Vector Compass Rose (top-right)
    const compassX = cssW - 52;
    const compassY = 52;
    ctx.save();
    ctx.strokeStyle = dimColor;
    ctx.fillStyle = brightColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(compassX, compassY, 24, 0, Math.PI * 2);
    ctx.stroke();

    // Pointer diamond
    ctx.beginPath();
    ctx.moveTo(compassX, compassY - 18);
    ctx.lineTo(compassX + 5, compassY);
    ctx.lineTo(compassX, compassY + 14);
    ctx.lineTo(compassX - 5, compassY);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(compassX, compassY - 18);
    ctx.lineTo(compassX + 5, compassY);
    ctx.lineTo(compassX - 5, compassY);
    ctx.closePath();
    ctx.fill();

    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', compassX, compassY - 28);
    ctx.fillStyle = dimColor;
    ctx.fillText('S', compassX, compassY + 37);
    ctx.fillText('E', compassX + 32, compassY + 4);
    ctx.fillText('W', compassX - 32, compassY + 4);
    ctx.restore();

    // 4. Blueprint HUD corner metadata
    ctx.fillStyle = dimColor;
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`DECK 0${targetFloor} // SECTORS MAPPED: ${rooms.length}`, 12, 22);
}

// Animate map for blinking/radar indicator
let mapAnimationFrame = null;
function stopMapAnimation() {
    if (mapAnimationFrame) {
        cancelAnimationFrame(mapAnimationFrame);
        mapAnimationFrame = null;
    }
}

function animateMap() {
    if (!elements.mapOverlay.classList.contains('hidden')) {
        renderMap();
        mapAnimationFrame = requestAnimationFrame(animateMap);
    } else {
        stopMapAnimation();
    }
}

function getRoomAtPosition(clientX, clientY) {
    const canvas = elements.mapCanvas;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    for (const r of roomRects) {
        if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
            return r.room;
        }
    }
    return null;
}

function drawRoomSchematicProps(ctx, room, padding, rw, rh, themeColor) {
    const label = ((room.name || '') + ' ' + (room.id || '')).toLowerCase();
    ctx.save();
    ctx.strokeStyle = hexToRgba(themeColor, 0.55);
    ctx.fillStyle = hexToRgba(themeColor, 0.14);
    ctx.lineWidth = 1.5;

    if (/cryo/.test(label)) {
        // Row of cryo pods + wall console
        for (let i = 0; i < 3; i++) {
            const px = padding + 20 + i * 58;
            const py = padding + 22;
            ctx.fillRect(px, py, 36, 52);
            ctx.strokeRect(px, py, 36, 52);
            ctx.beginPath();
            ctx.arc(px + 18, py + 16, 8, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.strokeRect(padding + 16, padding + rh - 28, 60, 16);
    } else if (/bridge|nav/.test(label)) {
        // Semicircular navigation console + captain seat
        ctx.beginPath();
        ctx.arc(padding + rw / 2, padding + 58, 62, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.strokeRect(padding + rw / 2 - 16, padding + rh / 2 + 12, 32, 28);
        ctx.fillRect(padding + rw / 2 - 16, padding + rh / 2 + 12, 32, 28);
    } else if (/reactor|engine|power/.test(label)) {
        // Reactor core + cooling pylons
        const cx = padding + rw / 2;
        const cy = padding + rh / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(padding + 16, padding + 16, 24, 24);
        ctx.strokeRect(padding + rw - 40, padding + 16, 24, 24);
        ctx.strokeRect(padding + 16, padding + rh - 40, 24, 24);
        ctx.strokeRect(padding + rw - 40, padding + rh - 40, 24, 24);
    } else if (/med|infirmary/.test(label)) {
        // Two medbeds + cross emblem
        ctx.fillRect(padding + 22, padding + 26, 56, 30);
        ctx.strokeRect(padding + 22, padding + 26, 56, 30);
        ctx.fillRect(padding + rw - 78, padding + 26, 56, 30);
        ctx.strokeRect(padding + rw - 78, padding + 26, 56, 30);
        ctx.strokeRect(padding + 22, padding + rh - 34, 44, 18);
    } else if (/storage|cargo/.test(label)) {
        // Stacked crates
        const crates = [
            [20, 22, 36, 32], [62, 26, 28, 28],
            [rw - 62, 22, 42, 42], [22, rh - 52, 44, 34]
        ];
        crates.forEach(([cx, cy, cw, ch]) => {
            ctx.fillRect(padding + cx, padding + cy, cw, ch);
            ctx.strokeRect(padding + cx, padding + cy, cw, ch);
            ctx.beginPath();
            ctx.moveTo(padding + cx, padding + cy);
            ctx.lineTo(padding + cx + cw, padding + cy + ch);
            ctx.stroke();
        });
    } else {
        // Terminal bank + table
        ctx.fillRect(padding + 24, padding + 20, 74, 20);
        ctx.strokeRect(padding + 24, padding + 20, 74, 20);
        ctx.strokeRect(padding + rw - 64, padding + rh - 44, 44, 24);
    }
    ctx.restore();
}

function showRoomDetail(room) {
    if (!room) return;

    playSound('terminal');

    elements.roomDetailTitle.textContent = `DECK ${room.floor || 1} // ${(room.name || room.id).toUpperCase()}`;

    const canvas = elements.roomSchematicCanvas;
    const ctx = canvas.getContext('2d');
    const themeColor = gameState.themeColor || '#00ff00';
    const dpr = window.devicePixelRatio || 1;
    const cssW = 300;
    const cssH = 250;

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070908';
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle blueprint grid
    ctx.strokeStyle = hexToRgba(themeColor, 0.08);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 0; gx < cssW; gx += 20) {
        ctx.moveTo(gx, 0); ctx.lineTo(gx, cssH);
    }
    for (let gy = 0; gy < cssH; gy += 20) {
        ctx.moveTo(0, gy); ctx.lineTo(cssW, gy);
    }
    ctx.stroke();

    const padding = 36;
    const roomWidth = cssW - padding * 2;
    const roomHeight = cssH - padding * 2;

    // Room floor & double bulkhead frame
    ctx.fillStyle = hexToRgba(themeColor, 0.08);
    ctx.fillRect(padding, padding, roomWidth, roomHeight);

    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(padding, padding, roomWidth, roomHeight);

    ctx.strokeStyle = hexToRgba(themeColor, 0.35);
    ctx.lineWidth = 1;
    ctx.strokeRect(padding + 5, padding + 5, roomWidth - 10, roomHeight - 10);

    // Interior furniture/equipment blueprint
    drawRoomSchematicProps(ctx, room, padding, roomWidth, roomHeight, themeColor);

    // Draw doors/exits + lift pads
    if (room.connections) {
        room.connections.forEach(conn => {
            const dir = (conn.direction || '').toLowerCase();
            if (dir === 'up' || dir === 'down') {
                const lx = padding + roomWidth - 34;
                const ly = padding + roomHeight - 30;
                ctx.fillStyle = '#0a0e0c';
                ctx.fillRect(lx, ly, 26, 22);
                ctx.strokeStyle = themeColor;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(lx, ly, 26, 22);
                ctx.fillStyle = themeColor;
                ctx.font = '11px Consolas, monospace';
                ctx.textAlign = 'center';
                ctx.fillText(dir === 'up' ? '▲UP' : '▼DN', lx + 13, ly + 15);
                return;
            }

            const doorSize = 34;
            let doorX, doorY, doorW, doorH, lblX, lblY, lblText;

            switch (dir) {
                case 'north':
                case 'fore':
                    doorX = cssW / 2 - doorSize / 2;
                    doorY = padding - 5;
                    doorW = doorSize;
                    doorH = 10;
                    lblX = cssW / 2;
                    lblY = padding - 12;
                    lblText = 'N';
                    break;
                case 'south':
                case 'aft':
                    doorX = cssW / 2 - doorSize / 2;
                    doorY = padding + roomHeight - 5;
                    doorW = doorSize;
                    doorH = 10;
                    lblX = cssW / 2;
                    lblY = padding + roomHeight + 20;
                    lblText = 'S';
                    break;
                case 'east':
                case 'starboard':
                    doorX = padding + roomWidth - 5;
                    doorY = cssH / 2 - doorSize / 2;
                    doorW = 10;
                    doorH = doorSize;
                    lblX = padding + roomWidth + 18;
                    lblY = cssH / 2 + 4;
                    lblText = 'E';
                    break;
                case 'west':
                case 'port':
                    doorX = padding - 5;
                    doorY = cssH / 2 - doorSize / 2;
                    doorW = 10;
                    doorH = doorSize;
                    lblX = padding - 18;
                    lblY = cssH / 2 + 4;
                    lblText = 'W';
                    break;
            }

            if (doorX !== undefined) {
                const isSealed = /lock|airlock|seal|security/.test((conn.type || '').toLowerCase());
                ctx.fillStyle = isSealed ? 'rgba(255, 170, 0, 0.5)' : hexToRgba(themeColor, 0.55);
                ctx.strokeStyle = isSealed ? '#ffaa00' : themeColor;
                ctx.lineWidth = 1.5;
                ctx.fillRect(doorX, doorY, doorW, doorH);
                ctx.strokeRect(doorX, doorY, doorW, doorH);

                ctx.fillStyle = themeColor;
                ctx.font = '12px Consolas, monospace';
                ctx.textAlign = 'center';
                ctx.fillText(lblText, lblX, lblY);
            }
        });
    }

    // Draw player locator if current room
    if (room.id === gameState.currentRoom) {
        const px = cssW / 2;
        const py = cssH / 2;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, 13, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = themeColor;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('YOU', px, py + 24);
    }

    // Populate exits list (click mapped rooms to inspect, or unmapped directions to prefill/inspect)
    elements.roomExitsList.innerHTML = '';
    if (room.connections && room.connections.length > 0) {
        room.connections.forEach(conn => {
            const li = document.createElement('li');
            const target = gameState.discoveredRooms[conn.to];
            const targetName = target?.name || conn.to;
            const label = target ? `${targetName}${target.floor !== room.floor ? ` (Deck ${target.floor})` : ''}` : `${targetName} [UNMAPPED]`;
            li.innerHTML = `<span class="exit-direction">${escapeHtml(conn.direction.toUpperCase())}</span> - ${escapeHtml(conn.type || 'door')} to ${escapeHtml(label)}`;
            if (target) {
                li.className = 'exit-clickable';
                li.title = `Inspect ${targetName}`;
                li.onclick = () => {
                    mapViewFloor = target.floor;
                    updateFloorSelector();
                    const rW = target.width || 130;
                    const rH = target.height || 92;
                    mapOffset.x = -(target.x + rW / 2) * mapZoom;
                    mapOffset.y = -(target.y + rH / 2) * mapZoom;
                    renderMap();
                    showRoomDetail(target);
                };
            }
            elements.roomExitsList.appendChild(li);
        });
    } else {
        elements.roomExitsList.innerHTML = '<li>No visible exits</li>';
    }

    // Populate objects list with tooltips
    elements.roomObjectsList.innerHTML = '';
    const roomObjects = room.objects || generateRoomObjects(room);

    if (roomObjects.length > 0) {
        roomObjects.forEach(obj => {
            const li = document.createElement('li');
            li.className = 'object-item';
            li.textContent = obj.name;

            const tooltip = document.createElement('span');
            tooltip.className = 'object-tooltip';
            tooltip.textContent = obj.description || 'An object in the room';
            li.appendChild(tooltip);

            elements.roomObjectsList.appendChild(li);
        });
    } else {
        elements.roomObjectsList.innerHTML = '<li>Nothing notable</li>';
    }

    elements.roomDetailModal.classList.remove('hidden');
}

function generateRoomObjects(room) {
    // Generate some default objects based on room name
    const name = (room.name || room.id).toLowerCase();
    const objects = [];

    if (name.includes('cryo')) {
        objects.push({ name: 'Cryo Pods', description: 'Rows of human-sized cryogenic pods, most are empty' });
        objects.push({ name: 'Terminal', description: 'A flickering green terminal display' });
    } else if (name.includes('corridor') || name.includes('hallway')) {
        objects.push({ name: 'Emergency Lighting', description: 'Dim red emergency lights line the ceiling' });
        objects.push({ name: 'Wall Panels', description: 'Metal wall panels, some damaged' });
    } else if (name.includes('bridge')) {
        objects.push({ name: 'Navigation Console', description: 'The main navigation station' });
        objects.push({ name: 'Captain Chair', description: 'The command seat' });
        objects.push({ name: 'Viewscreen', description: 'Large display showing starfield' });
    } else if (name.includes('medical') || name.includes('medbay')) {
        objects.push({ name: 'Medical Beds', description: 'Adjustable medical examination beds' });
        objects.push({ name: 'Supply Cabinet', description: 'Locked medical supply cabinet' });
    } else if (name.includes('engineering') || name.includes('engine')) {
        objects.push({ name: 'Reactor Core', description: 'The ship\'s main power source' });
        objects.push({ name: 'Tool Station', description: 'Workbench with various tools' });
    } else if (name.includes('storage') || name.includes('cargo')) {
        objects.push({ name: 'Crates', description: 'Stacked cargo containers' });
        objects.push({ name: 'Shelving', description: 'Metal shelving units' });
    } else {
        objects.push({ name: 'Wall Terminal', description: 'A standard ship terminal' });
    }

    return objects;
}

function zoomMapAt(newZoom, pivotX, pivotY) {
    const canvas = elements.mapCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const relX = (pivotX !== undefined ? pivotX : cx) - cx;
    const relY = (pivotY !== undefined ? pivotY : cy) - cy;

    const oldZoom = mapZoom;
    const clampedZoom = Math.max(0.3, Math.min(3.0, newZoom));
    if (clampedZoom === oldZoom) return;

    const ratio = clampedZoom / oldZoom;
    mapZoom = clampedZoom;
    mapOffset.x = relX - (relX - mapOffset.x) * ratio;
    mapOffset.y = relY - (relY - mapOffset.y) * ratio;
    renderMap();
}

function initMapControls() {
    const viewport = elements.mapCanvas.parentElement;
    const canvas = elements.mapCanvas;

    let pinchStartDist = null;
    let pinchStartZoom = 1.0;

    // Mouse drag
    viewport.addEventListener('mousedown', (e) => {
        if (e.target === canvas && e.button === 0) {
            isDragging = true;
            dragStart = { x: e.clientX - mapOffset.x, y: e.clientY - mapOffset.y };
            dragStartPos = { x: e.clientX, y: e.clientY };
            canvas.style.cursor = 'grabbing';
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (elements.mapOverlay.classList.contains('hidden')) {
            if (isDragging) isDragging = false;
            return;
        }

        if (isDragging) {
            mapOffset.x = e.clientX - dragStart.x;
            mapOffset.y = e.clientY - dragStart.y;
            if (elements.mapTooltip) elements.mapTooltip.classList.add('hidden');
            renderMap();
        } else {
            const room = getRoomAtPosition(e.clientX, e.clientY);
            const newHovered = room ? room.id : null;
            canvas.style.cursor = room ? 'pointer' : 'grab';

            if (newHovered !== hoveredRoom) {
                hoveredRoom = newHovered;
                renderMap();
            }

            if (room && elements.mapTooltip) {
                const rect = canvas.getBoundingClientRect();
                elements.mapTooltip.textContent = room.name || room.id;
                elements.mapTooltip.classList.remove('hidden');
                const tipW = elements.mapTooltip.offsetWidth || 120;
                const tipH = elements.mapTooltip.offsetHeight || 30;
                const left = Math.min(e.clientX - rect.left + 15, rect.width - tipW - 8);
                const top = Math.max(8, Math.min(e.clientY - rect.top - 10, rect.height - tipH - 8));
                elements.mapTooltip.style.left = Math.max(8, left) + 'px';
                elements.mapTooltip.style.top = top + 'px';
            } else if (elements.mapTooltip) {
                elements.mapTooltip.classList.add('hidden');
            }
        }
    });

    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            canvas.style.cursor = hoveredRoom ? 'pointer' : 'grab';
        }
    });

    // Click to show room detail (ignore clicks after drags)
    canvas.addEventListener('click', (e) => {
        if (Math.abs(e.clientX - dragStartPos.x) + Math.abs(e.clientY - dragStartPos.y) < 5) {
            const room = getRoomAtPosition(e.clientX, e.clientY);
            if (room) {
                showRoomDetail(room);
            }
        }
    });

    // Smooth cursor-anchored mouse wheel & trackpad zoom
    viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 32;
        else if (e.deltaMode === 2) delta *= 400;

        const factor = Math.exp(-delta * 0.0018);
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        zoomMapAt(mapZoom * factor, mouseX, mouseY);
    }, { passive: false });

    // Touch pan + pinch zoom support
    viewport.addEventListener('touchstart', (e) => {
        if (e.target !== canvas) return;
        e.preventDefault();
        if (e.touches.length === 1) {
            isDragging = true;
            pinchStartDist = null;
            const touch = e.touches[0];
            dragStart = { x: touch.clientX - mapOffset.x, y: touch.clientY - mapOffset.y };
            dragStartPos = { x: touch.clientX, y: touch.clientY };
        } else if (e.touches.length === 2) {
            isDragging = false;
            pinchStartDist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            pinchStartZoom = mapZoom;
        }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
        if (elements.mapOverlay.classList.contains('hidden')) return;
        if (e.touches.length === 2 && pinchStartDist) {
            e.preventDefault();
            const dist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const rect = canvas.getBoundingClientRect();
            const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
            const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
            zoomMapAt(pinchStartZoom * (dist / pinchStartDist), midX, midY);
        } else if (isDragging && e.touches.length === 1) {
            e.preventDefault();
            const touch = e.touches[0];
            mapOffset.x = touch.clientX - dragStart.x;
            mapOffset.y = touch.clientY - dragStart.y;
            renderMap();
        }
    }, { passive: false });

    window.addEventListener('touchend', (e) => {
        if (e.touches.length < 2) pinchStartDist = null;
        if (e.touches.length === 0 && isDragging) {
            isDragging = false;
            const touch = e.changedTouches[0];
            if (touch && Math.abs(touch.clientX - dragStartPos.x) + Math.abs(touch.clientY - dragStartPos.y) < 8) {
                const room = getRoomAtPosition(touch.clientX, touch.clientY);
                if (room) showRoomDetail(room);
            }
        }
    });

    // Backdrop click on map overlay closes map
    elements.mapOverlay.addEventListener('click', (e) => {
        if (e.target === elements.mapOverlay) {
            elements.mapOverlay.classList.add('hidden');
            stopMapAnimation();
        }
    });

    // Close room detail modal
    if (elements.closeRoomDetail) {
        elements.closeRoomDetail.addEventListener('click', () => {
            elements.roomDetailModal.classList.add('hidden');
        });
    }

    if (elements.roomDetailModal) {
        elements.roomDetailModal.addEventListener('click', (e) => {
            if (e.target === elements.roomDetailModal) {
                elements.roomDetailModal.classList.add('hidden');
            }
        });
    }
}

// Theme Functions
function applyThemeColor(color) {
    const root = document.documentElement;
    const rgb = hexToRgb(color);
    const secondary = adjustBrightness(color, -20);
    const dim = adjustBrightness(color, -50);
    const highlight = adjustBrightness(color, 30);
    const border = adjustBrightness(color, -60);

    root.style.setProperty('--text-primary', color);
    root.style.setProperty('--text-secondary', secondary);
    root.style.setProperty('--text-dim', dim);
    root.style.setProperty('--text-highlight', highlight);
    root.style.setProperty('--border-color', border);
    root.style.setProperty('--border-bright', color);
    root.style.setProperty('--glow-color', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`);
    root.style.setProperty('--scrollbar-thumb', border);

    gameState.themeColor = color;

    if (elements.customColorPicker) elements.customColorPicker.value = color;
    if (elements.customColorHex) elements.customColorHex.value = color;

    document.querySelectorAll('.color-preset').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.color === color) btn.classList.add('active');
    });

    if (gameState.initialized && color !== '#33e875') {
        unlockAchievement('theme_changer');
    }

    saveGameState();
}

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
}

function hexToRgba(hex, alpha) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function adjustBrightness(hex, percent) {
    const rgb = hexToRgb(hex);
    const adjust = (val) => Math.max(0, Math.min(255, Math.round(val + (val * percent / 100))));
    const r = adjust(rgb.r).toString(16).padStart(2, '0');
    const g = adjust(rgb.g).toString(16).padStart(2, '0');
    const b = adjust(rgb.b).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
}

function applyDisplaySettings() {
    if (gameState.settings.scanlines) {
        document.body.classList.remove('no-scanlines');
    } else {
        document.body.classList.add('no-scanlines');
    }

    if (gameState.settings.flicker) {
        document.body.classList.remove('no-flicker');
    } else {
        document.body.classList.add('no-flicker');
    }
}

// UI Functions
function showLoading(show) {
    if (show) {
        elements.loadingOverlay.classList.remove('hidden');
    } else {
        elements.loadingOverlay.classList.add('hidden');
    }
}


// Location and Puzzle Functions
function updateLocationDisplay() {
    if (gameState.currentRoom && elements.currentLocationText) {
        const room = gameState.discoveredRooms[gameState.currentRoom];
        if (room) {
            elements.currentLocationText.textContent = `DECK ${room.floor || gameState.currentFloor} • ${(room.name || room.id).toUpperCase()}`;
        } else {
            elements.currentLocationText.textContent = "UNKNOWN SECTOR";
        }
    }
    updateHealthUI();
}

function updateHealthUI() {
    if (elements.hpFill && elements.hpValue) {
        const hpPercent = (gameState.hp / gameState.maxHp) * 100;
        elements.hpFill.style.width = `${hpPercent}%`;
        elements.hpValue.textContent = `${Math.round(gameState.hp)}`;

        elements.hpFill.classList.remove('warning', 'critical');
        if (hpPercent <= 25) elements.hpFill.classList.add('critical');
        else if (hpPercent <= 50) elements.hpFill.classList.add('warning');
    }

    if (elements.o2Fill && elements.o2Value) {
        const o2Pct = Math.max(0, Math.min(100, (gameState.o2 / (gameState.maxO2 || 100)) * 100));
        elements.o2Fill.style.width = `${o2Pct}%`;
        elements.o2Value.textContent = `${Math.round(o2Pct)}%`;

        elements.o2Fill.classList.remove('warning', 'critical');
        if (o2Pct <= 20) elements.o2Fill.classList.add('critical');
        else if (o2Pct <= 45) elements.o2Fill.classList.add('warning');
    }

    if (elements.radFill && elements.radValue) {
        const radPct = Math.max(0, Math.min(100, (gameState.radiation / (gameState.maxRadiation || 100)) * 100));
        elements.radFill.style.width = `${radPct}%`;
        elements.radValue.textContent = `${Math.round(radPct)}%`;

        elements.radFill.classList.remove('warning', 'critical');
        if (radPct >= 75) elements.radFill.classList.add('critical');
        else if (radPct >= 35) elements.radFill.classList.add('warning');
    }
}

function changeHealth(amount) {
    gameState.hp = Math.max(0, Math.min(gameState.maxHp, gameState.hp + amount));
    updateHealthUI();

    if (amount < 0) {
        const output = elements.gameOutput;
        output.style.boxShadow = 'inset 0 0 50px rgba(255, 0, 0, 0.5)';
        setTimeout(() => output.style.boxShadow = 'none', 500);
        playSound('alert');
    } else if (amount > 0) {
        playSound('success');
    }

    if (gameState.hp <= 0 && !gameState.isDead) {
        showDeathScreen();
    }
}

function changeO2(amount) {
    gameState.o2 = Math.max(0, Math.min(gameState.maxO2 || 100, (gameState.o2 ?? 100) + amount));
    updateHealthUI();

    if (amount < 0 && gameState.o2 <= 25) {
        playSound('alert');
    }
    if (gameState.o2 <= 0 && !gameState.isDead) {
        showDeathScreen('Oxygen supply exhausted. Suffocation occurred before pressure could be restored.');
    }
}

function changeRadiation(amount) {
    gameState.radiation = Math.max(0, Math.min(gameState.maxRadiation || 100, (gameState.radiation ?? 0) + amount));
    updateHealthUI();

    if (amount > 0 && gameState.radiation >= 50) {
        playSound('alert');
    }
    if (gameState.radiation >= 100 && !gameState.isDead) {
        showDeathScreen('Lethal radiation dose absorbed. Cellular failure irreversible.');
    }
}

function showDeathScreen(customMessage = null) {
    gameState.isDead = true;
    if (elements.deathMessage) {
        elements.deathMessage.textContent = customMessage || 'The harsh vacuum of space claimed another soul. The Exodus drifts on, a tomb for the unwary.';
    }
    playSound('error');
    elements.deathModal.classList.remove('hidden');
}

function toggleMap() {
    playSound('terminal');
    if (elements.mapOverlay.classList.contains('hidden')) {
        elements.mapOverlay.classList.remove('hidden');
        unlockAchievement('map_user');

        mapViewFloor = gameState.currentFloor;
        updateFloorSelector();

        if (gameState.currentRoom) {
            const room = gameState.discoveredRooms[gameState.currentRoom];
            if (room) {
                mapZoom = 1.0;
                const rW = room.width || 130;
                const rH = room.height || 92;
                mapOffset.x = -(room.x + rW / 2) * mapZoom;
                mapOffset.y = -(room.y + rH / 2) * mapZoom;
            } else {
                mapOffset = { x: 0, y: 0 };
            }
        } else {
            mapOffset = { x: 0, y: 0 };
        }

        renderMap();
        animateMap();
    } else {
        elements.mapOverlay.classList.add('hidden');
        stopMapAnimation();
    }
}

let activePuzzleSettled = false;
let activePuzzleCleanup = null;

function runPuzzleCleanup() {
    if (typeof activePuzzleCleanup === 'function') {
        try {
            activePuzzleCleanup();
        } catch (e) {
            console.warn('Puzzle cleanup error:', e);
        }
        activePuzzleCleanup = null;
    }
}

// Puzzle System
async function startPuzzle(type = 'matching') {
    runPuzzleCleanup();
    activePuzzleSettled = false;
    return new Promise((resolve) => {
        elements.puzzleGrid.style.cssText = '';
        elements.puzzleGrid.style.display = 'grid';
        elements.puzzleGrid.className = 'puzzle-grid';
        elements.puzzleGrid.style.gridTemplateColumns = 'repeat(4, 1fr)';
        elements.puzzleGrid.innerHTML = '';
        elements.puzzleModal.classList.remove('hidden');
        playSound('alert');

        switch (String(type || 'matching').toLowerCase()) {
            case 'wires':
                startWiresPuzzle(resolve);
                break;
            case 'sequence':
                startSequencePuzzle(resolve);
                break;
            case 'pattern':
                startPatternPuzzle(resolve);
                break;
            case 'binary':
                startBinaryPuzzle(resolve);
                break;
            case 'slider':
                startSliderPuzzle(resolve);
                break;
            case 'pipes':
                startPipesPuzzle(resolve);
                break;
            case 'cipher':
                startCipherPuzzle(resolve);
                break;
            case 'matching':
            default:
                startMatchingPuzzle(resolve);
                break;
        }
    });
}

function startMatchingPuzzle(resolve) {
    elements.puzzleStatus.textContent = "PAIRS: 0 / 8";
    document.getElementById('puzzleInstruction').textContent = "MATCH MEMORY SIGNATURES TO BYPASS FIREWALL";
    elements.puzzleGrid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    elements.puzzleGrid.innerHTML = '';

    const symbols = ['¥', 'Ω', '∑', '∆', '∫', '≈', '√', '∞'];
    const pairs = [...symbols, ...symbols];
    for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }

    let flippedCards = [];
    let matchedPairs = 0;
    let isLocked = false;
    let flipBackTimer = null;

    activePuzzleCleanup = () => {
        if (flipBackTimer) clearTimeout(flipBackTimer);
    };

    pairs.forEach((symbol, index) => {
        const cell = document.createElement('div');
        cell.className = 'puzzle-cell';
        cell.dataset.symbol = symbol;
        cell.dataset.index = index;
        const hexBack = `[${index.toString(16).toUpperCase().padStart(2, '0')}]`;
        cell.innerHTML = `<span class="match-card-back">${hexBack}</span>`;

        cell.addEventListener('click', () => {
            if (activePuzzleSettled || isLocked || cell.classList.contains('flipped') || cell.classList.contains('matched')) return;

            playSound('keypress');
            cell.textContent = symbol;
            cell.classList.add('flipped');
            flippedCards.push(cell);

            if (flippedCards.length === 2) {
                isLocked = true;
                if (flippedCards[0].dataset.symbol === flippedCards[1].dataset.symbol) {
                    playSound('success');
                    flippedCards.forEach(c => c.classList.add('matched'));
                    matchedPairs++;
                    flippedCards = [];
                    isLocked = false;
                    elements.puzzleStatus.textContent = `PAIRS: ${matchedPairs} / 8`;

                    if (matchedPairs === 8) {
                        completePuzzle(resolve, true, "SEQUENCE COMPLETE. ACCESS GRANTED.");
                    }
                } else {
                    playSound('error');
                    flipBackTimer = setTimeout(() => {
                        if (activePuzzleSettled) return;
                        flippedCards.forEach(c => {
                            c.classList.remove('flipped');
                            const idx = Number(c.dataset.index);
                            c.innerHTML = `<span class="match-card-back">[${idx.toString(16).toUpperCase().padStart(2, '0')}]</span>`;
                        });
                        flippedCards = [];
                        isLocked = false;
                    }, 650);
                }
            }
        });

        elements.puzzleGrid.appendChild(cell);
    });

    startPuzzleTimer(40000, resolve, () => matchedPairs === 8);
}

function startWiresPuzzle(resolve) {
    elements.puzzleStatus.textContent = "WIRES PATCHED: 0 / 5";
    document.getElementById('puzzleInstruction').textContent = "DRAG OR CLICK MATCHING JACKS TO PATCH WIRES";
    elements.puzzleGrid.style.display = 'block';
    elements.puzzleGrid.style.gridTemplateColumns = '1fr';
    elements.puzzleGrid.innerHTML = '';

    const wirePalette = [
        { color: '#ff5a52', id: 'R' },
        { color: '#33e875', id: 'G' },
        { color: '#ffbe3b', id: 'Y' },
        { color: '#4fc3f7', id: 'C' },
        { color: '#d97bff', id: 'V' }
    ];
    const shuffledLeft = [...wirePalette].sort(() => Math.random() - 0.5);
    const shuffledRight = [...wirePalette].sort(() => Math.random() - 0.5);

    const bay = document.createElement('div');
    bay.className = 'wires-bay';

    const leftCol = document.createElement('div');
    leftCol.className = 'wire-column';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'wire-canvas');
    svg.setAttribute('viewBox', '0 0 260 242');
    svg.setAttribute('preserveAspectRatio', 'none');

    const previewPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    previewPath.setAttribute('class', 'wire-cable-preview');
    svg.appendChild(previewPath);

    const rightCol = document.createElement('div');
    rightCol.className = 'wire-column';

    const abortController = new AbortController();
    activePuzzleCleanup = () => abortController.abort();

    let selectedSocket = null;
    let activeDrag = null;
    let connections = 0;

    const pinY = (idx) => idx * 50 + 21;
    const splinePath = (y1, y2) => `M 0 ${y1} C 105 ${y1}, 155 ${y2}, 260 ${y2}`;

    function addPermanentWire(leftIdx, rightIdx, color) {
        const y1 = pinY(leftIdx);
        const y2 = pinY(rightIdx);
        const d = splinePath(y1, y2);

        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        bg.setAttribute('class', 'wire-cable-bg');
        bg.setAttribute('d', d);

        const fg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        fg.setAttribute('class', 'wire-cable');
        fg.setAttribute('d', d);
        fg.style.stroke = color;
        fg.style.color = color;

        svg.insertBefore(bg, previewPath);
        svg.insertBefore(fg, previewPath);
    }

    function clearSelection() {
        bay.querySelectorAll('.wire-socket.selected').forEach(el => el.classList.remove('selected'));
        selectedSocket = null;
    }

    function tryConnectPair(sockA, sockB) {
        const leftEl = sockA.dataset.side === 'left' ? sockA : sockB;
        const rightEl = sockA.dataset.side === 'right' ? sockA : sockB;
        if (!leftEl || !rightEl || leftEl.dataset.side === rightEl.dataset.side) return;
        if (leftEl.classList.contains('connected') || rightEl.classList.contains('connected')) return;

        clearSelection();
        previewPath.setAttribute('d', '');

        if (leftEl.dataset.color === rightEl.dataset.color) {
            playSound('success');
            addPermanentWire(Number(leftEl.dataset.index), Number(rightEl.dataset.index), leftEl.dataset.color);
            leftEl.classList.add('connected');
            rightEl.classList.add('connected');
            connections++;
            elements.puzzleStatus.textContent = `WIRES PATCHED: ${connections} / 5`;
            if (connections === 5) {
                completePuzzle(resolve, true, "CIRCUIT RESTORED. ACCESS GRANTED.");
            }
        } else {
            playSound('error');
            elements.puzzleStatus.textContent = `MISMATCH! WIRES PATCHED: ${connections} / 5`;
        }
    }

    function updateDragLine(clientX, clientY) {
        if (!activeDrag) return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const curX = Math.max(0, Math.min(260, ((clientX - rect.left) / rect.width) * 260));
        const curY = Math.max(0, Math.min(242, ((clientY - rect.top) / rect.height) * 242));
        const anchorY = pinY(activeDrag.idx);
        const anchorX = activeDrag.side === 'left' ? 0 : 260;
        const c1X = activeDrag.side === 'left' ? curX * 0.45 : 260 - (260 - curX) * 0.45;
        const c2X = activeDrag.side === 'left' ? curX * 0.55 : 260 - (260 - curX) * 0.55;
        previewPath.setAttribute('d', `M ${anchorX} ${anchorY} C ${c1X} ${anchorY}, ${c2X} ${curY}, ${curX} ${curY}`);
        previewPath.style.stroke = activeDrag.color;
    }

    function bindSocket(sock, side, i, wireDef) {
        sock.dataset.side = side;
        sock.dataset.color = wireDef.color;
        sock.dataset.index = i;

        const beginPointer = (clientX, clientY) => {
            if (activePuzzleSettled || sock.classList.contains('connected')) return;
            // Two-click fallback: if another socket on opposite side is already selected, connect immediately
            if (selectedSocket && selectedSocket !== sock && selectedSocket.dataset.side !== side) {
                tryConnectPair(selectedSocket, sock);
                return;
            }
            clearSelection();
            sock.classList.add('selected');
            selectedSocket = sock;
            activeDrag = { side, el: sock, idx: i, color: wireDef.color, startX: clientX, startY: clientY, didDrag: false };
            playSound('keypress');
        };

        sock.addEventListener('mousedown', (e) => {
            e.preventDefault();
            beginPointer(e.clientX, e.clientY);
        }, { signal: abortController.signal });

        sock.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const t = e.touches[0];
            beginPointer(t.clientX, t.clientY);
        }, { signal: abortController.signal, passive: false });

        sock.addEventListener('mouseenter', () => {
            if (activeDrag || !selectedSocket || sock.classList.contains('connected') || selectedSocket.dataset.side === side) return;
            const lIdx = side === 'right' ? Number(selectedSocket.dataset.index) : i;
            const rIdx = side === 'right' ? i : Number(selectedSocket.dataset.index);
            previewPath.setAttribute('d', splinePath(pinY(lIdx), pinY(rIdx)));
            previewPath.style.stroke = selectedSocket.dataset.color;
        }, { signal: abortController.signal });

        sock.addEventListener('mouseleave', () => {
            if (!activeDrag) previewPath.setAttribute('d', '');
        }, { signal: abortController.signal });
    }

    const handleMove = (clientX, clientY) => {
        if (!activeDrag || activePuzzleSettled) return;
        if (Math.hypot(clientX - activeDrag.startX, clientY - activeDrag.startY) > 6) {
            activeDrag.didDrag = true;
            updateDragLine(clientX, clientY);
        }
    };

    const handleEnd = (clientX, clientY) => {
        if (!activeDrag) return;
        const drag = activeDrag;
        activeDrag = null;
        previewPath.setAttribute('d', '');

        const hit = document.elementFromPoint(clientX, clientY)?.closest('.wire-socket');
        if (hit && hit.dataset.side && hit.dataset.side !== drag.side && !hit.classList.contains('connected')) {
            tryConnectPair(drag.el, hit);
        } else if (drag.didDrag) {
            clearSelection();
        }
    };

    document.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY), { signal: abortController.signal });
    document.addEventListener('touchmove', (e) => {
        if (!activeDrag) return;
        e.preventDefault();
        const t = e.touches[0];
        handleMove(t.clientX, t.clientY);
    }, { signal: abortController.signal, passive: false });
    document.addEventListener('mouseup', (e) => handleEnd(e.clientX, e.clientY), { signal: abortController.signal });
    document.addEventListener('touchend', (e) => {
        if (!activeDrag) return;
        const t = e.changedTouches[0];
        handleEnd(t.clientX, t.clientY);
    }, { signal: abortController.signal });

    shuffledLeft.forEach((wireDef, i) => {
        const sock = document.createElement('div');
        sock.className = 'wire-socket left';
        sock.innerHTML = `<span>A${i + 1}</span><span class="wire-jack" style="background:${wireDef.color}; color:${wireDef.color};"></span>`;
        bindSocket(sock, 'left', i, wireDef);
        leftCol.appendChild(sock);
    });

    shuffledRight.forEach((wireDef, i) => {
        const sock = document.createElement('div');
        sock.className = 'wire-socket right';
        sock.innerHTML = `<span>B${i + 1}</span><span class="wire-jack" style="background:${wireDef.color}; color:${wireDef.color};"></span>`;
        bindSocket(sock, 'right', i, wireDef);
        rightCol.appendChild(sock);
    });

    bay.appendChild(leftCol);
    bay.appendChild(svg);
    bay.appendChild(rightCol);
    elements.puzzleGrid.appendChild(bay);

    startPuzzleTimer(30000, resolve, () => connections === 5);
}

function startSequencePuzzle(resolve) {
    elements.puzzleStatus.textContent = "WATCH RELAY SEQUENCE...";
    document.getElementById('puzzleInstruction').textContent = "MEMORIZE AND REPEAT THE 5-STEP RELAY SEQUENCE";
    elements.puzzleGrid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    elements.puzzleGrid.innerHTML = '';

    const sequence = [];
    const sequenceLength = 5;
    let playerSequence = [];
    let isShowingSequence = true;
    const timers = [];

    activePuzzleCleanup = () => {
        timers.forEach(t => clearTimeout(t));
        timers.length = 0;
    };

    const cells = [];
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'puzzle-cell sequence-cell';
        cell.dataset.index = i;
        cell.innerHTML = `<span class="seq-pip"></span><span>K${i + 1}</span>`;

        cell.addEventListener('click', () => {
            if (isShowingSequence || activePuzzleSettled) return;

            playSound('keypress');
            cell.classList.add('active');
            timers.push(setTimeout(() => cell.classList.remove('active'), 200));

            playerSequence.push(i);
            const pos = playerSequence.length - 1;

            if (playerSequence[pos] !== sequence[pos]) {
                playSound('error');
                playerSequence = [];
                elements.puzzleStatus.textContent = "WRONG RELAY — REPLAYING SEQUENCE...";
                timers.push(setTimeout(() => { if (!activePuzzleSettled) showSequence(); }, 800));
            } else if (playerSequence.length === sequence.length) {
                completePuzzle(resolve, true, "SEQUENCE VERIFIED. ACCESS GRANTED.");
            } else {
                elements.puzzleStatus.textContent = `STEP ${playerSequence.length} / ${sequenceLength}`;
            }
        });

        cells.push(cell);
        elements.puzzleGrid.appendChild(cell);
    }

    for (let i = 0; i < sequenceLength; i++) {
        sequence.push(Math.floor(Math.random() * 9));
    }

    function showSequence() {
        if (activePuzzleSettled || elements.puzzleModal.classList.contains('hidden')) return;
        isShowingSequence = true;
        playerSequence = [];
        elements.puzzleStatus.textContent = "WATCH RELAY SEQUENCE...";

        sequence.forEach((idx, i) => {
            timers.push(setTimeout(() => {
                if (activePuzzleSettled) return;
                cells[idx].classList.add('highlight');
                playSound('success');
                timers.push(setTimeout(() => cells[idx].classList.remove('highlight'), 360));
            }, i * 620));
        });

        timers.push(setTimeout(() => {
            if (activePuzzleSettled) return;
            isShowingSequence = false;
            elements.puzzleStatus.textContent = `YOUR TURN — ENTER ${sequenceLength} RELAYS`;
        }, sequence.length * 620 + 80));
    }

    timers.push(setTimeout(showSequence, 500));
    startPuzzleTimer(45000, resolve, () => playerSequence.length === sequence.length && playerSequence.every((v, i) => v === sequence[i]));
}

function startPatternPuzzle(resolve) {
    elements.puzzleStatus.textContent = "MEMORIZE BIOMETRIC TRACE...";
    document.getElementById('puzzleInstruction').textContent = "WATCH THE PATTERN, THEN DRAG TO MATCH IT EXACTLY";
    elements.puzzleGrid.style.display = 'block';
    elements.puzzleGrid.style.gridTemplateColumns = '1fr';
    elements.puzzleGrid.innerHTML = '';

    // Build contiguous 5-node geometric path on 3x3 grid (no skipped center jumps)
    const targetPattern = [];
    const first = Math.floor(Math.random() * 9);
    targetPattern.push(first);
    while (targetPattern.length < 5) {
        const cur = targetPattern[targetPattern.length - 1];
        const cr = Math.floor(cur / 3), cc = cur % 3;
        const neighbors = [];
        for (let n = 0; n < 9; n++) {
            if (targetPattern.includes(n)) continue;
            const nr = Math.floor(n / 3), nc = n % 3;
            if (Math.abs(nr - cr) <= 1 && Math.abs(nc - cc) <= 1) {
                neighbors.push(n);
            }
        }
        if (neighbors.length === 0) break;
        targetPattern.push(neighbors[Math.floor(Math.random() * neighbors.length)]);
    }

    const board = document.createElement('div');
    board.className = 'pattern-board';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pattern-svg');
    svg.setAttribute('viewBox', '0 0 300 300');

    const tracePolyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    tracePolyline.setAttribute('class', 'pattern-line');
    svg.appendChild(tracePolyline);

    const nodesGrid = document.createElement('div');
    nodesGrid.className = 'pattern-nodes';

    const actions = document.createElement('div');
    actions.className = 'pattern-actions';
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'puzzle-mini-btn';
    replayBtn.textContent = '[ REPLAY TRACE ]';
    actions.appendChild(replayBtn);

    board.appendChild(svg);
    board.appendChild(nodesGrid);
    elements.puzzleGrid.appendChild(board);
    elements.puzzleGrid.appendChild(actions);

    const abortController = new AbortController();
    const timers = [];
    let isPreviewing = true;
    let isDrawing = false;
    let currentPattern = [];
    const nodeWraps = [];

    activePuzzleCleanup = () => {
        abortController.abort();
        timers.forEach(t => clearTimeout(t));
        timers.length = 0;
    };

    const nodeCoord = (idx) => {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        return `${c * 100 + 50},${r * 100 + 50}`;
    };

    function renderSvg(list, modeClass = 'pattern-line') {
        tracePolyline.setAttribute('class', modeClass);
        tracePolyline.setAttribute('points', list.map(nodeCoord).join(' '));
    }

    function clearUserNodes() {
        nodeWraps.forEach((w) => {
            w.classList.remove('active', 'preview-active');
            w.querySelector('.pattern-node').textContent = '';
        });
        renderSvg([]);
    }

    function playPreview() {
        if (activePuzzleSettled) return;
        timers.forEach(t => clearTimeout(t));
        timers.length = 0;
        isPreviewing = true;
        isDrawing = false;
        currentPattern = [];
        clearUserNodes();
        elements.puzzleStatus.textContent = `MEMORIZE TRACE (${targetPattern.length} NODES)...`;

        const shown = [];
        targetPattern.forEach((idx, step) => {
            timers.push(setTimeout(() => {
                if (activePuzzleSettled) return;
                shown.push(idx);
                nodeWraps[idx].classList.add('preview-active');
                nodeWraps[idx].querySelector('.pattern-node').textContent = String(step + 1);
                renderSvg(shown, 'pattern-line preview');
                playSound('keypress');
            }, step * 320));
        });

        timers.push(setTimeout(() => {
            if (activePuzzleSettled) return;
            clearUserNodes();
            isPreviewing = false;
            elements.puzzleStatus.textContent = `DRAG PATTERN FROM [1] TO [${targetPattern.length}]`;
        }, targetPattern.length * 320 + 850));
    }

    for (let i = 0; i < 9; i++) {
        const wrap = document.createElement('div');
        wrap.className = 'pattern-node-wrap';
        wrap.dataset.index = i;
        wrap.innerHTML = '<div class="pattern-node"></div>';

        const startDrag = () => {
            if (isPreviewing || activePuzzleSettled) return;
            isDrawing = true;
            currentPattern = [i];
            clearUserNodes();
            wrap.classList.add('active');
            wrap.querySelector('.pattern-node').textContent = '1';
            renderSvg(currentPattern);
            playSound('keypress');
        };

        const enterNode = () => {
            if (!isDrawing || isPreviewing || activePuzzleSettled) return;
            if (!currentPattern.includes(i)) {
                currentPattern.push(i);
                wrap.classList.add('active');
                wrap.querySelector('.pattern-node').textContent = String(currentPattern.length);
                renderSvg(currentPattern);
                playSound('keypress');
            }
        };

        wrap.addEventListener('mousedown', startDrag, { signal: abortController.signal });
        wrap.addEventListener('touchstart', (e) => { e.preventDefault(); startDrag(); }, { signal: abortController.signal, passive: false });
        wrap.addEventListener('mouseenter', enterNode, { signal: abortController.signal });

        nodeWraps.push(wrap);
        nodesGrid.appendChild(wrap);
    }

    board.addEventListener('touchmove', (e) => {
        if (!isDrawing || isPreviewing || activePuzzleSettled) return;
        e.preventDefault();
        const t = e.touches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY)?.closest('.pattern-node-wrap');
        if (el) {
            const idx = Number(el.dataset.index);
            if (!currentPattern.includes(idx)) {
                currentPattern.push(idx);
                el.classList.add('active');
                el.querySelector('.pattern-node').textContent = String(currentPattern.length);
                renderSvg(currentPattern);
                playSound('keypress');
            }
        }
    }, { signal: abortController.signal, passive: false });

    const finishPattern = () => {
        if (!isDrawing || activePuzzleSettled) return;
        isDrawing = false;

        const exactMatch = currentPattern.length === targetPattern.length &&
            currentPattern.every((v, idx) => v === targetPattern[idx]);

        if (exactMatch) {
            completePuzzle(resolve, true, "BIOMETRIC TRACE ACCEPTED. ACCESS GRANTED.");
        } else {
            playSound('error');
            renderSvg(currentPattern, 'pattern-line error');
            elements.puzzleStatus.textContent = "PATTERN MISMATCH — RETRY OR REPLAY TRACE";
            timers.push(setTimeout(() => {
                if (!activePuzzleSettled) {
                    clearUserNodes();
                    currentPattern = [];
                }
            }, 450));
        }
    };

    document.addEventListener('mouseup', finishPattern, { signal: abortController.signal });
    document.addEventListener('touchend', finishPattern, { signal: abortController.signal });
    replayBtn.addEventListener('click', () => {
        if (!isPreviewing && !activePuzzleSettled) playPreview();
    }, { signal: abortController.signal });

    playPreview();
    startPuzzleTimer(45000, resolve, () => currentPattern.length === targetPattern.length && currentPattern.every((v, idx) => v === targetPattern[idx]));
}

function startBinaryPuzzle(resolve) {
    elements.puzzleStatus.textContent = "SYSTEM OVERRIDE REQUIRED";
    document.getElementById('puzzleInstruction').textContent = "SET ALL SWITCHES TO ON (GREEN)";
    elements.puzzleGrid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    elements.puzzleGrid.innerHTML = '';

    const states = [false, false, false, false, false, false, false, false];
    const cells = [];

    function updateCells() {
        cells.forEach((cell, i) => {
            cell.className = `puzzle-cell binary-switch ${states[i] ? 'on' : 'off'}`;
            cell.textContent = states[i] ? 'ON' : 'OFF';
        });

        if (states.every(s => s)) {
            completePuzzle(resolve, true, "OVERRIDE COMPLETE. ACCESS GRANTED.");
        }
    }

    for (let i = 0; i < 8; i++) {
        const cell = document.createElement('div');
        cell.className = 'puzzle-cell binary-switch off';
        cell.dataset.index = i;
        cell.textContent = 'OFF';

        cell.addEventListener('click', () => {
            if (activePuzzleSettled) return;
            playSound('keypress');
            states[i] = !states[i];
            if (i > 0) states[i - 1] = !states[i - 1];
            if (i < 7) states[i + 1] = !states[i + 1];
            updateCells();
        });

        cells.push(cell);
        elements.puzzleGrid.appendChild(cell);
    }

    do {
        states.fill(true);
        for (let i = 0; i < 4; i++) {
            const idx = Math.floor(Math.random() * 8);
            states[idx] = !states[idx];
            if (idx > 0) states[idx - 1] = !states[idx - 1];
            if (idx < 7) states[idx + 1] = !states[idx + 1];
        }
    } while (states.every(s => s));
    updateCells();

    startPuzzleTimer(40000, resolve, () => states.every(s => s));
}

function startSliderPuzzle(resolve) {
    elements.puzzleStatus.textContent = "STAGE 1/3 - CALIBRATING CARRIER WAVE";
    document.getElementById('puzzleInstruction').textContent = "PRESS SPACE OR LOCK WHEN SIGNAL ENTERS GREEN BAND";
    elements.puzzleGrid.style.display = 'block';
    elements.puzzleGrid.style.gridTemplateColumns = '1fr';
    elements.puzzleGrid.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'slider-puzzle-wrap';

    const hudRow = document.createElement('div');
    hudRow.className = 'slider-hud-row';
    const bandLabel = document.createElement('span');
    const freqLabel = document.createElement('span');
    hudRow.appendChild(bandLabel);
    hudRow.appendChild(freqLabel);

    const dotsRow = document.createElement('div');
    dotsRow.className = 'slider-stage-dots';
    const dots = [0, 1, 2].map(() => {
        const d = document.createElement('span');
        d.className = 'slider-dot';
        dotsRow.appendChild(d);
        return d;
    });

    const track = document.createElement('div');
    track.className = 'slider-track';

    const zone = document.createElement('div');
    zone.className = 'slider-zone';

    const cursor = document.createElement('div');
    cursor.className = 'slider-cursor';

    track.appendChild(zone);
    track.appendChild(cursor);

    const lockBtn = document.createElement('button');
    lockBtn.type = 'button';
    lockBtn.className = 'slider-lock-btn';
    lockBtn.textContent = '[ LOCK SIGNAL ]';

    wrap.appendChild(hudRow);
    wrap.appendChild(dotsRow);
    wrap.appendChild(track);
    wrap.appendChild(lockBtn);
    elements.puzzleGrid.appendChild(wrap);

    const widths = [22, 18, 14];
    const speeds = [0.085, 0.11, 0.135];
    let stage = 0;
    let zoneStart = 35;
    let pos = 10;
    let dir = 1;
    let rafId = null;
    let lastTs = performance.now();
    const abortController = new AbortController();

    function setupStage() {
        const w = widths[stage];
        zoneStart = Math.round(12 + Math.random() * (76 - w));
        zone.style.left = `${zoneStart}%`;
        zone.style.width = `${w}%`;
        bandLabel.textContent = `BAND: ${zoneStart}–${zoneStart + w} MHz`;
        elements.puzzleStatus.textContent = `LOCK STAGE ${stage + 1}/3`;
    }

    function tick(now) {
        if (activePuzzleSettled) return;
        const dt = Math.min(50, now - lastTs);
        lastTs = now;
        pos += dir * speeds[stage] * dt;
        if (pos >= 98) {
            pos = 98;
            dir = -1;
        } else if (pos <= 2) {
            pos = 2;
            dir = 1;
        }
        cursor.style.left = `${pos}%`;
        freqLabel.textContent = `${pos.toFixed(1)} MHz`;
        rafId = requestAnimationFrame(tick);
    }

    function attemptLock() {
        if (activePuzzleSettled) return;
        const w = widths[stage];
        if (pos >= zoneStart && pos <= zoneStart + w) {
            playSound('success');
            dots[stage].classList.add('done');
            stage++;
            if (stage >= 3) {
                completePuzzle(resolve, true, "SIGNAL LOCKED. FREQUENCY VERIFIED.");
                return;
            }
            setupStage();
        } else {
            playSound('error');
            elements.puzzleStatus.textContent = `MISS AT ${Math.round(pos)} MHz — RETRY STAGE ${stage + 1}/3`;
        }
    }

    lockBtn.addEventListener('click', attemptLock, { signal: abortController.signal });
    document.addEventListener('keydown', (e) => {
        if (activePuzzleSettled) return;
        if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            attemptLock();
        }
    }, { signal: abortController.signal });

    activePuzzleCleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        abortController.abort();
    };

    setupStage();
    rafId = requestAnimationFrame(tick);
    startPuzzleTimer(15000, resolve, () => stage >= 3);
}

function startPipesPuzzle(resolve) {
    elements.puzzleStatus.textContent = "COOLANT CIRCUIT OPEN";
    document.getElementById('puzzleInstruction').textContent = "ROTATE PIPES TO ROUTE LEFT [IN] TO RIGHT [OUT]";
    elements.puzzleGrid.style.display = 'block';
    elements.puzzleGrid.style.gridTemplateColumns = '1fr';
    elements.puzzleGrid.innerHTML = '';

    // Bitmask: 1=N, 2=E, 4=S, 8=W
    const SHAPES = {
        straight: { mask: 5, path: 'M50 0 V100', hub: false },
        elbow:    { mask: 3, path: 'M50 0 V50 H100', hub: true },
        tee:      { mask: 7, path: 'M50 0 V100 M50 50 H100', hub: true }
    };
    const rotMask = (mask, rot) => {
        let m = mask;
        for (let i = 0; i < rot; i++) m = ((m << 1) | (m >> 3)) & 15;
        return m;
    };

    // Build guaranteed connected path from [0,0] (West IN) to [3,3] (East OUT)
    const pathCoords = [[0, 0]];
    let r = 0, c = 0;
    while (r < 3 || c < 3) {
        if (r === 3) c++;
        else if (c === 3) r++;
        else if (Math.random() < 0.5) c++;
        else r++;
        pathCoords.push([r, c]);
    }

    const dirBetween = (r1, c1, r2, c2) => {
        if (r2 < r1) return 1;
        if (c2 > c1) return 2;
        if (r2 > r1) return 4;
        return 8;
    };

    const grid = Array.from({ length: 4 }, () => Array(4).fill(null));
    for (let i = 0; i < pathCoords.length; i++) {
        const [pr, pc] = pathCoords[i];
        const prevBit = i === 0 ? 8 : dirBetween(pr, pc, pathCoords[i - 1][0], pathCoords[i - 1][1]);
        const nextBit = i === pathCoords.length - 1 ? 2 : dirBetween(pr, pc, pathCoords[i + 1][0], pathCoords[i + 1][1]);
        const needed = prevBit | nextBit;

        let shapeKey = (needed === 5 || needed === 10) ? 'straight' : 'elbow';
        if (Math.random() < 0.25) shapeKey = 'tee';

        const validRots = [];
        for (let rot = 0; rot < 4; rot++) {
            if ((rotMask(SHAPES[shapeKey].mask, rot) & needed) === needed) validRots.push(rot);
        }
        const solvedRot = validRots[Math.floor(Math.random() * validRots.length)];
        grid[pr][pc] = {
            shapeKey,
            rot: (solvedRot + 1 + Math.floor(Math.random() * 3)) % 4,
            visualRot: 0,
            el: null,
            svg: null
        };
    }

    const fillerKeys = ['straight', 'elbow', 'tee'];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (!grid[row][col]) {
                grid[row][col] = {
                    shapeKey: fillerKeys[Math.floor(Math.random() * fillerKeys.length)],
                    rot: Math.floor(Math.random() * 4),
                    visualRot: 0,
                    el: null,
                    svg: null
                };
            }
            grid[row][col].visualRot = grid[row][col].rot;
        }
    }

    const stage = document.createElement('div');
    stage.className = 'pipes-stage';

    const inPort = document.createElement('div');
    inPort.className = 'pipes-port in';
    inPort.textContent = 'IN >';

    const outPort = document.createElement('div');
    outPort.className = 'pipes-port out';
    outPort.textContent = '> OUT';

    const matrix = document.createElement('div');
    matrix.className = 'pipes-matrix';

    stage.appendChild(inPort);
    stage.appendChild(matrix);
    stage.appendChild(outPort);
    elements.puzzleGrid.appendChild(stage);

    function evaluateFlow() {
        const energized = Array.from({ length: 4 }, () => Array(4).fill(false));
        const queue = [];
        if (rotMask(SHAPES[grid[0][0].shapeKey].mask, grid[0][0].rot) & 8) {
            energized[0][0] = true;
            queue.push([0, 0]);
        }
        const dirs = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
        while (queue.length > 0) {
            const [cr, cc] = queue.shift();
            const curMask = rotMask(SHAPES[grid[cr][cc].shapeKey].mask, grid[cr][cc].rot);
            for (const [dr, dc, bit, opp] of dirs) {
                const nr = cr + dr, nc = cc + dc;
                if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || energized[nr][nc]) continue;
                const nxtMask = rotMask(SHAPES[grid[nr][nc].shapeKey].mask, grid[nr][nc].rot);
                if ((curMask & bit) && (nxtMask & opp)) {
                    energized[nr][nc] = true;
                    queue.push([nr, nc]);
                }
            }
        }
        let activeCount = 0;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const tile = grid[row][col];
                if (tile.el) tile.el.classList.toggle('energized', energized[row][col]);
                if (energized[row][col]) activeCount++;
            }
        }
        const solved = energized[3][3] && Boolean(rotMask(SHAPES[grid[3][3].shapeKey].mask, grid[3][3].rot) & 2);
        elements.puzzleStatus.textContent = solved
            ? "CONDUIT LINKED. PRESSURE NOMINAL."
            : `ENERGIZED PIPES: ${activeCount} / 16`;
        return solved;
    }

    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const tile = grid[row][col];
            const cell = document.createElement('div');
            cell.className = 'pipe-cell';

            const def = SHAPES[tile.shapeKey];
            const hubMarkup = def.hub ? '<circle class="pipe-hub" cx="50" cy="50" r="8"/>' : '';
            cell.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">
                <path class="pipe-outer" d="${def.path}"/>
                <path class="pipe-inner" d="${def.path}"/>
                ${hubMarkup}
            </svg>`;

            tile.el = cell;
            tile.svg = cell.querySelector('svg');
            tile.svg.style.transform = `rotate(${tile.visualRot * 90}deg)`;

            cell.addEventListener('click', () => {
                if (activePuzzleSettled) return;
                playSound('keypress');
                tile.rot = (tile.rot + 1) % 4;
                tile.visualRot += 1;
                tile.svg.style.transform = `rotate(${tile.visualRot * 90}deg)`;
                if (evaluateFlow()) {
                    completePuzzle(resolve, true, "CONDUIT SEALED. FLOW RESTORED.");
                }
            });

            matrix.appendChild(cell);
        }
    }

    // Ensure starting scramble is never already solved
    let guard = 0;
    while (evaluateFlow() && guard < 3) {
        grid[3][3].rot = (grid[3][3].rot + 1) % 4;
        grid[3][3].visualRot = grid[3][3].rot;
        grid[3][3].svg.style.transform = `rotate(${grid[3][3].visualRot * 90}deg)`;
        guard++;
    }
    evaluateFlow();
    startPuzzleTimer(25000, resolve, () => false);
}

function startCipherPuzzle(resolve) {
    const maxAttempts = 8;
    const secret = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6));
    const guess = [0, 1, 2, 3];
    let activeSlot = 0;
    let attempts = 0;
    let solved = false;
    const abortController = new AbortController();

    activePuzzleCleanup = () => abortController.abort();

    elements.puzzleStatus.textContent = `ATTEMPTS REMAINING: ${maxAttempts}`;
    document.getElementById('puzzleInstruction').textContent = "CRACK 4-DIGIT CODE (DIGITS 0-5, TYPE OR USE +/-)";
    elements.puzzleGrid.style.display = 'block';
    elements.puzzleGrid.style.gridTemplateColumns = '1fr';
    elements.puzzleGrid.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'cipher-wrap';

    const digitsRow = document.createElement('div');
    digitsRow.className = 'cipher-digits';
    const valEls = [];

    function syncSlotHighlight() {
        valEls.forEach((el, idx) => {
            el.classList.toggle('active', idx === activeSlot);
        });
    }

    for (let i = 0; i < 4; i++) {
        const col = document.createElement('div');
        col.className = 'cipher-digit-col';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'cipher-step-btn';
        upBtn.textContent = '+';

        const val = document.createElement('div');
        val.className = 'cipher-val';
        val.textContent = String(guess[i]);

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'cipher-step-btn';
        downBtn.textContent = '-';

        val.addEventListener('click', () => {
            if (activePuzzleSettled) return;
            activeSlot = i;
            syncSlotHighlight();
        });

        upBtn.addEventListener('click', () => {
            if (activePuzzleSettled) return;
            playSound('keypress');
            activeSlot = i;
            guess[i] = (guess[i] + 1) % 6;
            val.textContent = String(guess[i]);
            syncSlotHighlight();
        });
        downBtn.addEventListener('click', () => {
            if (activePuzzleSettled) return;
            playSound('keypress');
            activeSlot = i;
            guess[i] = (guess[i] + 5) % 6;
            val.textContent = String(guess[i]);
            syncSlotHighlight();
        });

        valEls.push(val);
        col.appendChild(upBtn);
        col.appendChild(val);
        col.appendChild(downBtn);
        digitsRow.appendChild(col);
    }
    syncSlotHighlight();

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'cipher-submit-btn';
    submitBtn.textContent = '[ TEST CODE ]';

    const history = document.createElement('div');
    history.className = 'cipher-history';
    history.innerHTML = '<div style="color: var(--text-dim);">NO ATTEMPTS LOGGED</div>';

    wrap.appendChild(digitsRow);
    wrap.appendChild(submitBtn);
    wrap.appendChild(history);
    elements.puzzleGrid.appendChild(wrap);

    function submitGuess() {
        if (activePuzzleSettled) return;
        if (attempts === 0) history.innerHTML = '';
        attempts++;

        let exact = 0;
        let near = 0;
        const secretPool = [];
        const guessPool = [];

        for (let i = 0; i < 4; i++) {
            if (guess[i] === secret[i]) {
                exact++;
            } else {
                secretPool.push(secret[i]);
                guessPool.push(guess[i]);
            }
        }
        guessPool.forEach(d => {
            const idx = secretPool.indexOf(d);
            if (idx !== -1) {
                near++;
                secretPool.splice(idx, 1);
            }
        });

        const row = document.createElement('div');
        row.className = 'cipher-row';
        row.innerHTML = `<span class="cipher-code">${guess.join('')}</span>
            <span class="cipher-clues">
                <span class="cipher-clue exact">${exact} EXACT</span>
                <span class="cipher-clue near">${near} NEAR</span>
            </span>`;
        history.prepend(row);

        if (exact === 4) {
            solved = true;
            completePuzzle(resolve, true, `CIPHER CRACKED IN ${attempts} ATTEMPTS.`);
            return;
        }

        if (attempts >= maxAttempts) {
            completePuzzle(resolve, false, `LOCKOUT: CODE WAS ${secret.join('')}.`);
            return;
        }

        playSound('error');
        elements.puzzleStatus.textContent = `ATTEMPTS REMAINING: ${maxAttempts - attempts}`;
    }

    submitBtn.addEventListener('click', submitGuess, { signal: abortController.signal });

    document.addEventListener('keydown', (e) => {
        if (activePuzzleSettled) return;
        if (e.key >= '0' && e.key <= '5') {
            e.preventDefault();
            playSound('keypress');
            guess[activeSlot] = Number(e.key);
            valEls[activeSlot].textContent = String(guess[activeSlot]);
            activeSlot = (activeSlot + 1) % 4;
            syncSlotHighlight();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activeSlot = (activeSlot + 3) % 4;
            syncSlotHighlight();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            activeSlot = (activeSlot + 1) % 4;
            syncSlotHighlight();
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            activeSlot = (activeSlot + 3) % 4;
            syncSlotHighlight();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            submitGuess();
        }
    }, { signal: abortController.signal });

    startPuzzleTimer(120000, resolve, () => solved);
}

function completePuzzle(resolve, success, message) {
    if (activePuzzleSettled) return;
    activePuzzleSettled = true;
    runPuzzleCleanup();
    elements.puzzleStatus.textContent = message;
    if (success) {
        playSound('victory');
        setTimeout(() => {
            elements.puzzleModal.classList.add('hidden');
            resolve(true);
        }, 1500);
    } else {
        playSound('error');
        setTimeout(() => {
            elements.puzzleModal.classList.add('hidden');
            resolve(false);
        }, 1800);
    }
}

function startPuzzleTimer(duration, resolve, checkComplete) {
    const startTime = Date.now();
    elements.puzzleTimer.style.width = '100%';

    const timerInterval = setInterval(() => {
        if (activePuzzleSettled) {
            clearInterval(timerInterval);
            return;
        }
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 100 - (elapsed / duration * 100));
        elements.puzzleTimer.style.width = `${remaining}%`;

        if (checkComplete()) {
            clearInterval(timerInterval);
        } else if (remaining <= 0) {
            clearInterval(timerInterval);
            activePuzzleSettled = true;
            runPuzzleCleanup();
            playSound('error');
            elements.puzzleStatus.textContent = "TIMEOUT. BREACH FAILED.";
            setTimeout(() => {
                elements.puzzleModal.classList.add('hidden');
                resolve(false);
            }, 2000);
        }
    }, 100);
}

// Dynamic Shipboard Events ("stuff that can happen" between AI turns)
const SHIP_EVENTS = [
    {
        id: 'seal_drop',
        tag: 'PRESSURE ALERT',
        icon: 'air',
        severity: 'warning',
        condition: () => (gameState.o2 ?? 100) > 25,
        message: 'A micro-fracture seals down-corridor with a sharp metallic bang. Cabin air vents briefly before emergency shutters slam shut.',
        effect: () => { changeO2(-8); return '-8% O2'; }
    },
    {
        id: 'coolant_vent',
        tag: 'RADIATION SPIKE',
        icon: 'radiation',
        severity: 'danger',
        condition: () => (gameState.radiation ?? 0) < 78,
        message: 'A ruptured overhead coolant line hisses warm Cherenkov mist across the deck grating. Your dosimeter ticks rapidly.',
        effect: () => { changeRadiation(9); return '+9% RAD'; }
    },
    {
        id: 'scrubber_surge',
        tag: 'AUXILIARY SCRUBBER',
        icon: 'air',
        severity: 'info',
        condition: () => (gameState.o2 ?? 100) < 88,
        message: 'Backup chemical scrubbers cycle online through the ceiling vents, flushing stale CO2 from this compartment.',
        effect: () => { changeO2(12); return '+12% O2'; }
    },
    {
        id: 'autodoc_mist',
        tag: 'MED-DRONE AEROSOL',
        icon: 'med',
        severity: 'info',
        condition: () => gameState.hp < 88 || (gameState.radiation ?? 0) > 20,
        message: 'A ceiling sterilizer canister misfires a cool cloud of coagulant and anti-rad chelators over you.',
        effect: () => {
            changeHealth(8);
            changeRadiation(-6);
            return '+8 HP, -6% RAD';
        }
    },
    {
        id: 'power_brownout',
        tag: 'POWER BUS BROWNOUT',
        icon: 'bolt',
        severity: 'warning',
        condition: () => true,
        message: 'Deck illumination dies for three full seconds while heavy capacitors discharge far below your boots, then stutters back to dim amber.',
        effect: () => { playSound('ambient'); return 'LIGHTS FLICKERED'; }
    },
    {
        id: 'crew_comms_1',
        tag: 'INTERCEPTED BLACKBOX',
        icon: 'comms',
        severity: 'info',
        once: true,
        condition: () => true,
        message: 'Static breaks over local intercom: "...Reyes sealed Deck 3 Engineering before the swarm hit. Override key is in her locker..."',
        effect: () => 'LOGGED TO COMMS'
    },
    {
        id: 'crew_comms_2',
        tag: 'DIRECTIVE FRAGMENT',
        icon: 'comms',
        severity: 'info',
        once: true,
        condition: () => true,
        message: 'A terminal speaker chirps a corrupted packet: "EXODUS PROTOCOL // DO NOT WAKE CARGO BAY 4. CARGO IS NOT PASSENGERS."',
        effect: () => 'LOGGED TO COMMS'
    },
    {
        id: 'drone_ping',
        tag: 'MAINTENANCE ROVER PING',
        icon: 'bot',
        severity: 'info',
        once: true,
        condition: () => true,
        message: 'A scorched utility rover skitters past an intersection, chirping a sector scan: high thermal signature detected near Reactor / Bridge.',
        effect: () => 'TELEMETRY UPDATED'
    }
];

function displayShipEvent(evt, deltaLabel) {
    if (!elements.gameOutput) return;
    const box = document.createElement('div');
    box.className = `ship-event-notice severity-${evt.severity || 'info'}`;

    const tagEl = document.createElement('div');
    tagEl.className = 'ship-event-tag';
    tagEl.innerHTML = renderIcon(evt.icon || 'alert');
    const tagSpan = document.createElement('span');
    tagSpan.textContent = evt.tag || 'SYSTEM NOTICE';
    tagEl.appendChild(tagSpan);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'ship-event-body';
    bodyEl.textContent = evt.message || '';

    box.appendChild(tagEl);
    box.appendChild(bodyEl);

    if (deltaLabel) {
        const deltaEl = document.createElement('div');
        deltaEl.className = 'ship-event-delta';
        deltaEl.textContent = deltaLabel;
        box.appendChild(deltaEl);
    }

    elements.gameOutput.appendChild(box);
    scrollToBottom();
}

function maybeTriggerShipEvent(response, forceEventId = null) {
    if (!forceEventId) {
        const sinceLast = gameState.commandCount - (gameState.lastEventCommand || 0);
        if (gameState.commandCount < 4 || sinceLast < 5) return null;
        if (Math.random() > 0.4) return null;
    }

    if (!Array.isArray(gameState.triggeredEventIds)) gameState.triggeredEventIds = [];
    const candidates = SHIP_EVENTS.filter(evt => {
        if (forceEventId) return evt.id === forceEventId;
        if (evt.once && gameState.triggeredEventIds.includes(evt.id)) return false;
        return evt.condition ? evt.condition(response) : true;
    });

    if (candidates.length === 0) return null;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const delta = chosen.effect ? chosen.effect() : '';
    gameState.lastEventCommand = gameState.commandCount;
    if (chosen.once && !gameState.triggeredEventIds.includes(chosen.id)) {
        gameState.triggeredEventIds.push(chosen.id);
    }

    displayShipEvent(chosen, delta);

    if (Array.isArray(gameState.conversationHistory)) {
        gameState.conversationHistory.push({
            role: 'user',
            content: `[SHIPBOARD EVENT - ${chosen.tag}]: ${chosen.message}${delta ? ` (${delta})` : ''}`
        });
    }
    return chosen;
}

const HAZARDOUS_RAD_PATTERN = /\b(reactor|core|coolant|radiation|irradiat|radioactive|nuclear|meltdown|isotope|leak|contamina|breach|toxic|hazard|spill)\b/i;

function isClearAreaForRadiation(response) {
    if ((gameState.radiation ?? 0) <= 0) return false;
    if (response && (response.radiationChange > 0 || response.o2Change < -5)) return false;

    const room = gameState.currentRoom ? gameState.discoveredRooms?.[gameState.currentRoom] : null;
    const roomText = `${gameState.currentRoom || ''} ${room?.name || ''}`;
    if (HAZARDOUS_RAD_PATTERN.test(roomText)) return false;

    const narrative = response?.narrative || '';
    if (HAZARDOUS_RAD_PATTERN.test(narrative)) return false;

    return true;
}

function maybeDecayRadiationInClearArea(response, force = false) {
    if (!isClearAreaForRadiation(response)) return 0;
    if (!force && Math.random() > 0.35) return 0;

    const drop = Math.min(gameState.radiation, Math.random() < 0.35 ? 2 : 1);
    if (drop <= 0) return 0;

    changeRadiation(-drop);
    if (elements.gameOutput) {
        const note = document.createElement('div');
        note.className = 'rad-decay-note';
        note.textContent = `DOSIMETER: Shielded area — ambient radiation faded (-${drop}%).`;
        elements.gameOutput.appendChild(note);
        scrollToBottom();
    }
    return drop;
}


function toggleSettings() {
    playSound('terminal');
    if (elements.settingsModal.classList.contains('hidden')) {
        elements.settingsModal.classList.remove('hidden');
    } else {
        elements.settingsModal.classList.add('hidden');
    }
}

// Persistence
function saveGameState() {
    try {
        localStorage.setItem('exodusGameState', JSON.stringify(gameState));
        localStorage.setItem('exodusAudioSettings', JSON.stringify(audioSettings));
    } catch (e) {
        console.warn('Save failed:', e);
    }
}

function loadGameState() {
    try {
        let hasSavedGame = false;
        const saved = localStorage.getItem('exodusGameState');
        if (saved) {
            const parsed = JSON.parse(saved);
            gameState = { ...gameState, ...parsed };
            if (typeof gameState.o2 !== 'number' || Number.isNaN(gameState.o2)) gameState.o2 = 100;
            if (typeof gameState.maxO2 !== 'number') gameState.maxO2 = 100;
            if (typeof gameState.radiation !== 'number' || Number.isNaN(gameState.radiation)) gameState.radiation = 0;
            if (typeof gameState.maxRadiation !== 'number') gameState.maxRadiation = 100;
            if (typeof gameState.lastEventCommand !== 'number') gameState.lastEventCommand = 0;
            if (!Array.isArray(gameState.triggeredEventIds)) gameState.triggeredEventIds = [];
            if (regenerateInventoryDiagrams()) {
                saveGameState();
            }
            hasSavedGame = true;
        }
        const audioSaved = localStorage.getItem('exodusAudioSettings');
        if (audioSaved) {
            Object.assign(audioSettings, JSON.parse(audioSaved));
            if (elements.masterVolume) {
                elements.masterVolume.value = audioSettings.masterVolume;
                elements.sfxVolume.value = audioSettings.sfxVolume;
                elements.ambientVolume.value = audioSettings.ambientVolume;
                elements.masterVolumeValue.textContent = Math.round(audioSettings.masterVolume * 100) + '%';
                elements.sfxVolumeValue.textContent = Math.round(audioSettings.sfxVolume * 100) + '%';
                elements.ambientVolumeValue.textContent = Math.round(audioSettings.ambientVolume * 100) + '%';
            }
        }
        updateHealthUI();
        return hasSavedGame;
    } catch (e) {
        console.warn('Load failed:', e);
    }
    return false;
}

function resetGame() {
    stopAmbient();
    stopMapAnimation();
    mapViewFloor = null;
    activeModalItemId = null;

    const prevTheme = gameState.themeColor;
    const prevSettings = gameState.settings;
    const prevAchievements = gameState.achievements;

    gameState = createInitialGameState();
    gameState.themeColor = prevTheme;
    gameState.settings = prevSettings || gameState.settings;
    gameState.achievements = prevAchievements || {};

    localStorage.removeItem('exodusGameState');

    elements.gameOutput.innerHTML = `
        <div class="welcome-message">
            <pre class="ascii-art">███████╗██╗  ██╗ ██████╗ ██████╗ ██╗   ██╗███████╗
██╔════╝╚██╗██╔╝██╔═══██╗██╔══██╗██║   ██║██╔════╝
█████╗   ╚███╔╝ ██║   ██║██║  ██║██║   ██║███████╗
██╔══╝   ██╔██╗ ██║   ██║██║  ██║██║   ██║╚════██║
███████╗██╔╝ ██╗╚██████╔╝██████╔╝╚██████╔╝███████║
╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═════╝  ╚═════╝ ╚══════╝

        D E E P   S P A C E   S U R V I V A L
──────────────────────────────────────────────────
      [ INITIALIZING CRYO-REVIVAL SEQUENCE ]
──────────────────────────────────────────────────</pre>
            <p class="intro-text">SYSTEMS COMING ONLINE...</p>
        </div>
    `;

    renderInventory();
    elements.floorSelector.classList.add('hidden');
    elements.mapOverlay.classList.add('hidden');
    elements.resetModal.classList.add('hidden');
    elements.victoryModal.classList.add('hidden');
    elements.deathModal.classList.add('hidden');

    updateHealthUI();

    initGame();
}

const commandHistory = [];
let commandHistoryIndex = -1;
let isRequestInFlight = false;

// Input Handler
async function handleInput() {
    if (isRequestInFlight) return;
    const input = elements.gameInput.value.trim();
    if (!input) return;

    isRequestInFlight = true;
    try {
        if (commandHistory[commandHistory.length - 1] !== input) {
            commandHistory.push(input);
        }
        commandHistoryIndex = commandHistory.length;

        playSound('submit');
        elements.gameInput.value = '';
        const promptMessageEl = displayUserPrompt(input);
        showLoading(true);

        let retryCount = 0;
        const maxRetries = 2;

        let aiResponse = null;

        while (retryCount <= maxRetries) {
            try {
                aiResponse = await sendToAI(input);
                break;
            } catch (error) {
                console.error('Error:', error);

                if (error.message.includes('API key') || error.message.includes('OpenRouter Error') || error.message.includes('No JSON found') || error.message.includes('format invalid')) {
                    displayError(`SYSTEM ERROR: ${error.message}`);
                    break;
                }

                retryCount++;

                if (retryCount > maxRetries) {
                    const errorMessage = error.message || '';
                    if (errorMessage.includes('401') || errorMessage.includes('403')) {
                        displayError("SYSTEM ERROR: API key invalid or expired. Check your OpenRouter API key.");
                    } else if (errorMessage.includes('429')) {
                        displayError("SYSTEM ERROR: Rate limit exceeded. Wait a moment and try again.");
                    } else if (errorMessage.includes('500') || errorMessage.includes('502') || errorMessage.includes('503')) {
                        displayError("SYSTEM ERROR: AI service temporarily unavailable. Try again shortly.");
                    } else {
                        displayError(`SYSTEM ERROR: ${errorMessage || "Communication failure. Check console for details."}`);
                    }
                } else {
                    await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
                }
            }
        }

        if (aiResponse) {
            try {
                processAIResponse(aiResponse, false, promptMessageEl);
            } catch (processError) {
                console.error('Error processing AI response:', processError);
                displayError(`SYSTEM ERROR during response processing: ${processError.message}`);
            }
        }
    } finally {
        isRequestInFlight = false;
        showLoading(false);
        elements.gameInput.focus();
    }
}

// Event Listeners
function initEventListeners() {
    document.getElementById('openApiSettingsBtn')?.addEventListener('click', () => {
        const providerId = getConfiguredProvider();
        syncApiModalFields(providerId, localStorage.getItem('openrouter_key') || '', getConfiguredModel(providerId));
        toggleSettings();
        document.getElementById('apiModal').classList.remove('hidden');
    });

    document.getElementById('closeApiModal')?.addEventListener('click', () => {
        document.getElementById('apiModal').classList.add('hidden');
    });

    document.getElementById('providerSelect')?.addEventListener('change', (e) => {
        const pid = e.target.value;
        const provider = AI_PROVIDERS[pid] || AI_PROVIDERS.gemini;
        const apiIn = document.getElementById('apiInput');
        const modIn = document.getElementById('modelInput');
        if (apiIn) apiIn.placeholder = provider.placeholder;
        if (modIn) modIn.value = provider.defaultModel;
    });

    document.getElementById('apiInput')?.addEventListener('input', (e) => {
        const detected = detectProviderFromKey(e.target.value);
        if (detected) {
            const provSel = document.getElementById('providerSelect');
            const modIn = document.getElementById('modelInput');
            const providerChanged = provSel && provSel.value !== detected;
            if (provSel) provSel.value = detected;
            if (modIn && (providerChanged || !isModelValidForProvider(detected, modIn.value))) {
                modIn.value = AI_PROVIDERS[detected].defaultModel;
            }
        }
    });

    document.getElementById('apiForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const key = document.getElementById('apiInput').value.trim();
        let pid = document.getElementById('providerSelect')?.value || getConfiguredProvider();
        const detected = detectProviderFromKey(key);
        if (detected) pid = detected;
        let model = document.getElementById('modelInput').value.trim();
        if (!isModelValidForProvider(pid, model)) {
            model = AI_PROVIDERS[pid].defaultModel;
        }
        if (key && model) {
            localStorage.setItem('openrouter_key', key);
            localStorage.setItem('ai_provider', pid);
            localStorage.setItem('openrouter_model', model);
            document.getElementById('apiModal').classList.add('hidden');
            window.location.reload();
        }
    });

    document.getElementById('helpApiBtn')?.addEventListener('click', () => {
        const pid = document.getElementById('providerSelect')?.value || getConfiguredProvider();
        const provider = AI_PROVIDERS[pid] || AI_PROVIDERS.gemini;
        window.open(provider.keyUrl, '_blank');
    });

    elements.submitBtn.addEventListener('click', handleInput);
    elements.gameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleInput();
        } else if (e.key === 'ArrowUp') {
            if (commandHistory.length > 0 && commandHistoryIndex > 0) {
                e.preventDefault();
                commandHistoryIndex--;
                elements.gameInput.value = commandHistory[commandHistoryIndex];
            }
        } else if (e.key === 'ArrowDown') {
            if (commandHistoryIndex < commandHistory.length - 1) {
                e.preventDefault();
                commandHistoryIndex++;
                elements.gameInput.value = commandHistory[commandHistoryIndex];
            } else if (commandHistoryIndex === commandHistory.length - 1) {
                e.preventDefault();
                commandHistoryIndex = commandHistory.length;
                elements.gameInput.value = '';
            }
        }
    });

    elements.mapToggleBtn.addEventListener('click', toggleMap);
    elements.closeMapBtn.addEventListener('click', toggleMap);
    elements.floorSelect.addEventListener('change', (e) => {
        mapViewFloor = Number(e.target.value);
        renderMap();
    });

    if (elements.mapZoomInBtn) {
        elements.mapZoomInBtn.addEventListener('click', () => {
            zoomMapAt(mapZoom * 1.2);
        });
    }
    if (elements.mapZoomOutBtn) {
        elements.mapZoomOutBtn.addEventListener('click', () => {
            zoomMapAt(mapZoom / 1.2);
        });
    }
    if (elements.mapCenterBtn) {
        elements.mapCenterBtn.addEventListener('click', () => {
            const room = gameState.currentRoom ? gameState.discoveredRooms[gameState.currentRoom] : null;
            mapZoom = 1.0;
            if (room) {
                mapViewFloor = room.floor;
                updateFloorSelector();
                const rW = room.width || 130;
                const rH = room.height || 92;
                mapOffset.x = -(room.x + rW / 2) * mapZoom;
                mapOffset.y = -(room.y + rH / 2) * mapZoom;
            } else {
                mapOffset = { x: 0, y: 0 };
            }
            renderMap();
        });
    }

    elements.settingsBtn.addEventListener('click', toggleSettings);
    elements.closeSettings.addEventListener('click', toggleSettings);

    document.getElementById('exportAllBtn')?.addEventListener('click', exportAllData);
    const importBtn = document.getElementById('importAllBtn');
    const importInput = document.getElementById('importAllInput');
    if (importBtn && importInput) {
        importBtn.addEventListener('click', () => {
            importInput.value = '';
            importInput.click();
        });
        importInput.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (file) importAllDataFromFile(file);
        });
    }

    // Color presets
    document.querySelectorAll('.color-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            applyThemeColor(btn.dataset.color);
            playSound('success');
        });
    });

    if (elements.respawnBtn) {
        elements.respawnBtn.addEventListener('click', () => {
            playSound('terminal');
            resetGame();
        });
    }

    elements.customColorPicker.addEventListener('input', (e) => {
        elements.customColorHex.value = e.target.value;
    });

    elements.customColorHex.addEventListener('input', (e) => {
        let value = e.target.value;
        if (!value.startsWith('#')) value = '#' + value;
        if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
            elements.customColorPicker.value = value;
        }
    });

    elements.applyCustomColor.addEventListener('click', () => {
        let color = elements.customColorHex.value;
        if (!color.startsWith('#')) color = '#' + color;
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
            applyThemeColor(color);
            playSound('success');
        }
    });

    // Audio controls
    elements.masterVolume.addEventListener('input', (e) => {
        audioSettings.masterVolume = e.target.value / 100;
        elements.masterVolumeValue.textContent = `${e.target.value}%`;
        saveGameState();
    });

    elements.sfxVolume.addEventListener('input', (e) => {
        audioSettings.sfxVolume = e.target.value / 100;
        elements.sfxVolumeValue.textContent = `${e.target.value}%`;
        saveGameState();
    });

    elements.ambientVolume.addEventListener('input', (e) => {
        audioSettings.ambientVolume = e.target.value / 100;
        elements.ambientVolumeValue.textContent = `${e.target.value}%`;
        saveGameState();
    });

    // Display toggles
    elements.scanlineToggle.addEventListener('change', (e) => {
        gameState.settings.scanlines = e.target.checked;
        applyDisplaySettings();
        saveGameState();
    });

    elements.flickerToggle.addEventListener('change', (e) => {
        gameState.settings.flicker = e.target.checked;
        applyDisplaySettings();
        saveGameState();
    });

    elements.textAnimToggle.addEventListener('change', (e) => {
        gameState.settings.textAnimation = e.target.checked;
        saveGameState();
    });

    // Text speed buttons
    document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.settings.textSpeed = btn.dataset.speed;
            playSound('success');
            saveGameState();
        });
    });

    // Reset
    elements.resetBtn.addEventListener('click', () => {
        playSound('alert');
        elements.resetModal.classList.remove('hidden');
    });
    elements.confirmReset.addEventListener('click', resetGame);
    elements.cancelReset.addEventListener('click', () => {
        elements.resetModal.classList.add('hidden');
    });
    elements.resetModal.addEventListener('click', (e) => {
        if (e.target === elements.resetModal) {
            elements.resetModal.classList.add('hidden');
        }
    });

    const apiModal = document.getElementById('apiModal');
    if (apiModal) {
        apiModal.addEventListener('click', (e) => {
            if (e.target === apiModal && localStorage.getItem('openrouter_key')) {
                apiModal.classList.add('hidden');
            }
        });
    }

    // Victory
    elements.playAgainBtn.addEventListener('click', resetGame);

    // Item modal
    elements.closeItemModal.addEventListener('click', () => {
        elements.itemModal.classList.add('hidden');
        activeModalItemId = null;
    });
    elements.itemModal.addEventListener('click', (e) => {
        if (e.target === elements.itemModal) {
            elements.itemModal.classList.add('hidden');
            activeModalItemId = null;
        }
    });

    const achievementsModal = document.getElementById('achievementsModal');
    if (achievementsModal) {
        achievementsModal.addEventListener('click', (e) => {
            if (e.target === achievementsModal) {
                achievementsModal.classList.add('hidden');
            }
        });
    }

    // Escape key closes all modals and stops map loop
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            elements.mapOverlay.classList.add('hidden');
            stopMapAnimation();
            elements.itemModal.classList.add('hidden');
            activeModalItemId = null;
            elements.resetModal.classList.add('hidden');
            elements.settingsModal.classList.add('hidden');
            if (elements.roomDetailModal) elements.roomDetailModal.classList.add('hidden');
            if (achievementsModal) achievementsModal.classList.add('hidden');
            const apiModal = document.getElementById('apiModal');
            if (apiModal && localStorage.getItem('openrouter_key')) apiModal.classList.add('hidden');
        }
    });

    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) {
            elements.settingsModal.classList.add('hidden');
        }
    });

    window.addEventListener('resize', () => {
        if (!elements.mapOverlay.classList.contains('hidden')) {
            renderMap();
        }
    });

    // Initialize audio on first interaction
    document.addEventListener('click', () => {
        initAudio();
    }, { once: true });
}

// Achievement functions
function toggleAchievements() {
    playSound('terminal');
    const modal = document.getElementById('achievementsModal');
    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        renderAchievements();
    } else {
        modal.classList.add('hidden');
    }
}

function renderAchievements() {
    const list = document.getElementById('achievementsList');
    const progressFill = document.getElementById('achievementProgress');
    const progressText = document.getElementById('achievementProgressText');

    if (!list) return;

    list.innerHTML = '';

    const total = Object.keys(ACHIEVEMENTS).length;
    const unlocked = Object.keys(gameState.achievements || {}).length;

    if (progressFill) {
        progressFill.style.width = `${(unlocked / total) * 100}%`;
    }
    if (progressText) {
        progressText.textContent = `${unlocked}/${total}`;
    }

    Object.entries(ACHIEVEMENTS).forEach(([id, achievement]) => {
        const isUnlocked = gameState.achievements && gameState.achievements[id];
        const isSecret = achievement.secret === true;

        const div = document.createElement('div');
        div.className = `achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`;

        const icon = document.createElement('span');
        icon.className = 'achievement-icon';
        icon.innerHTML = renderIcon((!isUnlocked && isSecret) ? 'mystery' : achievement.icon);

        const info = document.createElement('div');
        info.className = 'achievement-info';

        const name = document.createElement('span');
        name.className = 'achievement-name';
        // Secret achievements show ??? for both name and description until unlocked
        name.textContent = (isSecret && !isUnlocked) ? '???' : achievement.name;

        const desc = document.createElement('span');
        desc.className = 'achievement-desc';
        // Secret achievements show ??? until unlocked, others always show description
        desc.textContent = (isSecret && !isUnlocked) ? '???' : achievement.description;

        info.appendChild(name);
        info.appendChild(desc);

        div.appendChild(icon);
        div.appendChild(info);

        list.appendChild(div);
    });
}

function unlockAchievement(id) {
    if (!ACHIEVEMENTS[id]) return;
    if (!gameState.achievements) gameState.achievements = {};
    if (gameState.achievements[id]) return; // Already unlocked

    gameState.achievements[id] = { unlockedAt: Date.now() };

    // Show notification
    const achievement = ACHIEVEMENTS[id];
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <span class="notif-icon">${renderIcon(achievement.icon)}</span>
        <div class="notif-info">
            <span class="notif-title">LOG RECORDED</span>
            <span class="notif-name">${achievement.name}</span>
        </div>
    `;
    document.body.appendChild(notification);

    playSound('success');

    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 500);
    }, 3000);

    saveGameState();
}

function extractSavedTranscript() {
    const history = Array.isArray(gameState.conversationHistory) ? gameState.conversationHistory : [];
    const entries = [];
    for (const msg of history) {
        if (!msg || !msg.content) continue;
        if (msg.role === 'user') {
            if (msg.content.trim() === 'Begin the adventure. I wake up.') continue;
            entries.push({ role: 'user', text: msg.content });
        } else if (msg.role === 'assistant') {
            const parsed = parseAIJsonMessage(msg.content);
            const narrative = parsed?.narrative || '';
            if (narrative) {
                entries.push({ role: 'assistant', text: narrative, isError: parsed && parsed.isValidAction === false });
            }
        }
    }
    return entries;
}

function replaySavedChatLog(bannerEl) {
    const entries = extractSavedTranscript();
    if (!entries.length || !bannerEl || !bannerEl.parentElement) return;

    const fragment = document.createDocumentFragment();
    let currentMsgDiv = null;

    entries.forEach(entry => {
        if (entry.role === 'user') {
            currentMsgDiv = document.createElement('div');
            currentMsgDiv.className = 'game-message';
            const inputDiv = document.createElement('div');
            inputDiv.className = 'player-input';
            inputDiv.textContent = entry.text;
            currentMsgDiv.appendChild(inputDiv);
            fragment.appendChild(currentMsgDiv);
        } else {
            if (!currentMsgDiv) {
                currentMsgDiv = document.createElement('div');
                currentMsgDiv.className = 'game-message';
                fragment.appendChild(currentMsgDiv);
            }
            const responseDiv = document.createElement('div');
            responseDiv.className = `game-response ${entry.isError ? 'error-message' : ''}`;
            responseDiv.innerHTML = formatText(entry.text);
            currentMsgDiv.appendChild(responseDiv);
            currentMsgDiv = null;
        }
    });

    bannerEl.replaceWith(fragment);
    playSound('terminal');
}

function syncSettingsControlsUI() {
    if (elements.masterVolume) elements.masterVolume.value = audioSettings.masterVolume * 100;
    if (elements.sfxVolume) elements.sfxVolume.value = audioSettings.sfxVolume * 100;
    if (elements.ambientVolume) elements.ambientVolume.value = audioSettings.ambientVolume * 100;
    if (elements.masterVolumeValue) elements.masterVolumeValue.textContent = `${Math.round(audioSettings.masterVolume * 100)}%`;
    if (elements.sfxVolumeValue) elements.sfxVolumeValue.textContent = `${Math.round(audioSettings.sfxVolume * 100)}%`;
    if (elements.ambientVolumeValue) elements.ambientVolumeValue.textContent = `${Math.round(audioSettings.ambientVolume * 100)}%`;

    if (elements.scanlineToggle) elements.scanlineToggle.checked = gameState.settings.scanlines;
    if (elements.flickerToggle) elements.flickerToggle.checked = gameState.settings.flicker;
    if (elements.textAnimToggle) elements.textAnimToggle.checked = gameState.settings.textAnimation;

    document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.speed === gameState.settings.textSpeed) {
            btn.classList.add('active');
        }
    });
}

function renderRestoredSession() {
    if (gameState.themeColor) applyThemeColor(gameState.themeColor);
    applyDisplaySettings();
    renderInventory();
    updateFloorSelector();

    elements.gameOutput.innerHTML = '';
    const savedEntries = extractSavedTranscript();
    if (savedEntries.length > 0) {
        const welcome = document.createElement('div');
        welcome.className = 'welcome-message';
        welcome.style.textAlign = 'left';
        welcome.style.padding = '0 0 10px 0';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'replayHistoryBtn';
        btn.className = 'replay-history-btn';
        btn.textContent = `LOAD PREVIOUS LOG (${savedEntries.length})`;
        btn.onclick = () => replaySavedChatLog(welcome);
        welcome.appendChild(btn);
        elements.gameOutput.appendChild(welcome);
    }

    const continueDiv = document.createElement('div');
    continueDiv.className = 'game-message';
    continueDiv.innerHTML = `<div class="game-response">Systems online. Type 'look around' to assess your surroundings.</div>`;
    elements.gameOutput.appendChild(continueDiv);
    updateLocationDisplay();
}

function buildExportPayload() {
    return {
        version: 1,
        app: 'EXODUS',
        exportedAt: new Date().toISOString(),
        gameState,
        audioSettings,
        ai_provider: getConfiguredProvider(),
        openrouter_model: getConfiguredModel(),
        openrouter_key: localStorage.getItem('openrouter_key') || ''
    };
}

function setBackupStatus(msg, isError = false) {
    const el = document.getElementById('backupStatus');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('error', isError);
}

function exportAllData() {
    const payload = buildExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `exodus-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    playSound('success');
    setBackupStatus(`EXPORTED (${a.download})`);
}

function applyImportedPayload(data) {
    if (!data || typeof data !== 'object') {
        throw new Error('Invalid JSON structure.');
    }

    const incomingState = data.gameState && typeof data.gameState === 'object' ? data.gameState : (data.currentRoom !== undefined || data.inventory !== undefined ? data : null);
    if (!incomingState) {
        throw new Error('No gameState found in backup.');
    }

    stopAmbient();
    stopMapAnimation();
    mapViewFloor = null;
    activeModalItemId = null;

    const base = createInitialGameState();
    gameState = {
        ...base,
        ...incomingState,
        settings: { ...base.settings, ...(incomingState.settings || {}) }
    };
    if (typeof gameState.o2 !== 'number' || Number.isNaN(gameState.o2)) gameState.o2 = 100;
    if (typeof gameState.maxO2 !== 'number') gameState.maxO2 = 100;
    if (typeof gameState.radiation !== 'number' || Number.isNaN(gameState.radiation)) gameState.radiation = 0;
    if (typeof gameState.maxRadiation !== 'number') gameState.maxRadiation = 100;

    if (data.audioSettings && typeof data.audioSettings === 'object') {
        Object.assign(audioSettings, data.audioSettings);
    }

    if (typeof data.ai_provider === 'string' && AI_PROVIDERS[data.ai_provider]) {
        localStorage.setItem('ai_provider', data.ai_provider);
    }
    if (typeof data.openrouter_model === 'string' && data.openrouter_model.trim()) {
        localStorage.setItem('openrouter_model', data.openrouter_model.trim());
    }
    if (typeof data.openrouter_key === 'string' && data.openrouter_key.trim()) {
        localStorage.setItem('openrouter_key', data.openrouter_key.trim());
    }

    regenerateInventoryDiagrams();
    saveGameState();
    syncSettingsControlsUI();
    renderRestoredSession();

    const apiModal = document.getElementById('apiModal');
    if (apiModal && localStorage.getItem('openrouter_key')) {
        apiModal.classList.add('hidden');
    }

    if (elements.mapOverlay && !elements.mapOverlay.classList.contains('hidden')) {
        renderMap();
    }

    playSound('success');
    setBackupStatus('BACKUP IMPORTED');
}

function importAllDataFromFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(String(reader.result || ''));
            applyImportedPayload(parsed);
        } catch (err) {
            console.error('Import failed:', err);
            playSound('error');
            setBackupStatus(`IMPORT FAILED: ${err.message}`, true);
        }
    };
    reader.onerror = () => {
        playSound('error');
        setBackupStatus('IMPORT FAILED: Could not read file.', true);
    };
    reader.readAsText(file);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initElements();
    initEventListeners();
    initMapControls();

    const hasSavedGame = loadGameState();
    syncSettingsControlsUI();

    if (hasSavedGame && gameState.initialized) {
        renderRestoredSession();
        setTimeout(() => playSound('ambient'), 500);
    } else {
        applyThemeColor('#33e875');
        initGame();
    }
});
