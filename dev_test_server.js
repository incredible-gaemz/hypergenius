const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.DEV_TEST_PORT || 8090);
const ROOT_DIR = path.resolve(__dirname);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg'
};

const PUZZLES = [
    { id: 'matching', label: 'Matching' },
    { id: 'wires', label: 'Wires' },
    { id: 'sequence', label: 'Sequence' },
    { id: 'pattern', label: 'Pattern' },
    { id: 'binary', label: 'Binary' },
    { id: 'slider', label: 'Slider' },
    { id: 'pipes', label: 'Pipes' },
    { id: 'cipher', label: 'Cipher' }
];

const EVENTS = [
    { id: 'seal_drop', label: 'O2 Drop' },
    { id: 'coolant_vent', label: 'Rad Spike' },
    { id: 'scrubber_surge', label: 'Scrubber' },
    { id: 'autodoc_mist', label: 'Med Mist' },
    { id: 'power_brownout', label: 'Brownout' },
    { id: 'crew_comms_1', label: 'Blackbox 1' },
    { id: 'crew_comms_2', label: 'Blackbox 2' },
    { id: 'drone_ping', label: 'Rover Ping' }
];

function discoverGames() {
    const entries = fs.readdirSync(ROOT_DIR, { withFileTypes: true });
    return entries
        .filter((d) => d.isDirectory() && !d.name.startsWith('.') && d.name !== 'node_modules' && d.name !== 'js')
        .filter((d) => fs.existsSync(path.join(ROOT_DIR, d.name, 'index.html')))
        .map((d) => ({
            name: d.name,
            href: '/' + d.name.split('/').map(encodeURIComponent).join('/') + '/index.html'
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderDevHubHtml() {
    const games = discoverGames();
    const puzzleLinks = PUZZLES.map(
        (p) => `<a class="btn" href="/Cyber/index.html?puzzle=${p.id}&amp;seed=1">${escapeHtml(p.label)}</a>`
    ).join('');
    const eventLinks = EVENTS.map(
        (e) => `<a class="btn" href="/Cyber/index.html?event=${e.id}&amp;seed=1">${escapeHtml(e.label)}</a>`
    ).join('');
    const gameCards = games.map(
        (g) => `<a class="card" href="${g.href}"><span>${escapeHtml(g.name)}</span><span class="tag">Open</span></a>`
    ).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Dev Test Hub — localhost:${PORT}</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #070b09;
    --panel: #0e1612;
    --border: #1f4d35;
    --accent: #33e875;
    --text: #d7f7e3;
    --muted: #7aa38b;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 28px 24px 48px;
    background: var(--bg);
    color: var(--text);
    font: 14px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  .wrap { max-width: 1100px; margin: 0 auto; }
  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 24px;
  }
  h1 { margin: 0; font-size: 20px; color: var(--accent); letter-spacing: 1px; }
  .meta { color: var(--muted); font-size: 12px; }
  section {
    background: var(--panel);
    border: 1px solid var(--border);
    padding: 16px;
    margin-bottom: 18px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .row { display: flex; flex-wrap: wrap; gap: 8px; }
  .btn {
    display: inline-block;
    padding: 7px 12px;
    border: 1px solid var(--border);
    background: #09110d;
    color: var(--text);
    text-decoration: none;
    font-size: 13px;
  }
  .btn:hover, .card:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .btn.primary {
    border-color: var(--accent);
    color: var(--accent);
    font-weight: 700;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 10px;
  }
  .card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 12px;
    border: 1px solid var(--border);
    background: #09110d;
    color: var(--text);
    text-decoration: none;
  }
  .tag { font-size: 11px; color: var(--muted); }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>DEV TEST SERVER // :${PORT}</h1>
      <div class="meta">${games.length} projects indexed &middot; production server stays on :8000</div>
    </header>

    <section>
      <h2>Exodus Minigames &amp; Events (Dev Panel Enabled)</h2>
      <div class="row" style="margin-bottom: 12px;">
        <a class="btn primary" href="/Cyber/index.html?seed=1">Launch Exodus + Dev Panel</a>
        <a class="btn" href="/Cyber/index.html">Exodus Clean Start</a>
        <a class="btn" href="/ascii-test">ASCII Art Test</a>
      </div>
      <div class="meta" style="margin-bottom: 6px;">Minigames</div>
      <div class="row" style="margin-bottom: 12px;">${puzzleLinks}</div>
      <div class="meta" style="margin-bottom: 6px;">Ship Events</div>
      <div class="row">${eventLinks}</div>
    </section>

    <section>
      <h2>All Games &amp; Tools</h2>
      <div class="grid">${gameCards}</div>
    </section>
  </div>
</body>
</html>`;
}

function getInjectedDevScript() {
    return `(function () {
    const PUZZLES = ${JSON.stringify(PUZZLES)};
    const EVENTS = ${JSON.stringify(EVENTS)};

    function seedDemoWorld() {
        if (typeof gameState === 'undefined') return;
        const apiModal = document.getElementById('apiModal');
        if (apiModal) apiModal.classList.add('hidden');
        gameState.initialized = true;
        gameState.currentRoom = 'bridge_airlock';
        gameState.currentFloor = 1;
        gameState.hp = 78;
        gameState.o2 = 64;
        gameState.radiation = 22;

        const rooms = [
            { id: 'cryo_bay', name: 'Cryo Bay', floor: 1, x: 0, y: 0, width: 130, height: 90, connections: [{ to: 'main_corridor', direction: 'north', type: 'door' }] },
            { id: 'main_corridor', name: 'Main Corridor', floor: 1, x: 0, y: -140, width: 150, height: 80, connections: [{ to: 'cryo_bay', direction: 'south', type: 'door' }, { to: 'medbay', direction: 'east', type: 'door' }, { to: 'bridge_airlock', direction: 'north', type: 'door' }] },
            { id: 'medbay', name: 'Medbay', floor: 1, x: 185, y: -140, width: 130, height: 90, connections: [{ to: 'main_corridor', direction: 'west', type: 'door' }] },
            { id: 'bridge_airlock', name: 'Bridge Airlock', floor: 1, x: 0, y: -280, width: 140, height: 85, connections: [{ to: 'main_corridor', direction: 'south', type: 'door' }] }
        ];
        rooms.forEach((r) => {
            if (typeof addDiscoveredRoom === 'function') addDiscoveredRoom(r);
        });

        const demoItems = [
            { id: 'laser_cutter', name: 'Plasma Cutter', description: 'Industrial torch with half a cell left.', state: 'damaged' },
            { id: 'rad_medkit', name: 'Medkit', description: 'Trauma pack and chelator injectors.', state: 'normal' },
            { id: 'corrosive_vial', name: 'Corrosive Acid Vial', description: 'Pressurized etching reagent.', state: 'unstable' },
            { id: 'sharp_shard', name: 'Sharp Shard', description: 'Broken polymer viewport sliver.', state: 'cracked' },
            { id: 'xeno_core', name: 'Alien Artifact', description: 'Warm humming specimen casing.', state: 'active' },
            { id: 'brass_valve', name: 'Brass Valve', description: 'Heavy manual coolant shutoff wheel.', state: 'normal' }
        ];
        demoItems.forEach((item) => {
            if (!gameState.inventory.some((i) => i.id === item.id) && typeof addToInventory === 'function') {
                addToInventory(item);
            }
        });

        if (typeof updateLocationDisplay === 'function') updateLocationDisplay();
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof renderMap === 'function' && elements?.mapOverlay && !elements.mapOverlay.classList.contains('hidden')) renderMap();
        if (typeof saveGameState === 'function') saveGameState();
    }

    function buildDevPanel() {
        const style = document.createElement('style');
        style.textContent = \`
          #exodusDevDock {
            position: fixed; bottom: 12px; left: 12px; z-index: 9500;
            font: 12px/1.3 var(--font-mono, monospace);
          }
          #exodusDevToggle {
            padding: 6px 10px; background: #0a120d; color: var(--text-primary, #33e875);
            border: 1px solid var(--border-bright, #33e875); cursor: pointer; font-family: inherit; font-weight: bold;
          }
          #exodusDevDrawer {
            margin-top: 6px; padding: 10px; width: 340px; max-width: calc(100vw - 24px);
            background: rgba(6, 10, 8, 0.96); border: 1px solid var(--border-bright, #33e875);
            box-shadow: 0 0 24px rgba(0, 0, 0, 0.85);
          }
          #exodusDevDrawer.hidden { display: none; }
          .dev-group { margin-bottom: 8px; }
          .dev-group:last-child { margin-bottom: 0; }
          .dev-label { color: var(--text-dim, #7aa38b); font-size: 11px; margin-bottom: 4px; text-transform: uppercase; }
          .dev-btns { display: flex; flex-wrap: wrap; gap: 4px; }
          .dev-btn {
            padding: 4px 7px; background: #0d1712; color: var(--text-primary, #33e875);
            border: 1px solid var(--border-color, #1f4d35); font-family: inherit; font-size: 11px; cursor: pointer;
          }
          .dev-btn:hover { border-color: var(--text-highlight, #8affb2); background: #14261c; }
        \`;
        document.head.appendChild(style);

        const dock = document.createElement('div');
        dock.id = 'exodusDevDock';

        const drawer = document.createElement('div');
        drawer.id = 'exodusDevDrawer';
        drawer.className = 'hidden';

        const mkBtn = (text, fn) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'dev-btn';
            b.textContent = text;
            b.addEventListener('click', fn);
            return b;
        };

        const gPuzzles = document.createElement('div');
        gPuzzles.className = 'dev-group';
        gPuzzles.innerHTML = '<div class="dev-label">Minigames</div>';
        const pWrap = document.createElement('div');
        pWrap.className = 'dev-btns';
        PUZZLES.forEach((p) => pWrap.appendChild(mkBtn(p.label, () => {
            const apiModal = document.getElementById('apiModal');
            if (apiModal) apiModal.classList.add('hidden');
            if (typeof startPuzzle === 'function') startPuzzle(p.id);
        })));
        gPuzzles.appendChild(pWrap);

        const gEvents = document.createElement('div');
        gEvents.className = 'dev-group';
        gEvents.innerHTML = '<div class="dev-label">Ship Events</div>';
        const eWrap = document.createElement('div');
        eWrap.className = 'dev-btns';
        EVENTS.forEach((ev) => eWrap.appendChild(mkBtn(ev.label, () => {
            const apiModal = document.getElementById('apiModal');
            if (apiModal) apiModal.classList.add('hidden');
            if (typeof maybeTriggerShipEvent === 'function') maybeTriggerShipEvent({}, ev.id);
        })));
        gEvents.appendChild(eWrap);

        const gState = document.createElement('div');
        gState.className = 'dev-group';
        gState.innerHTML = '<div class="dev-label">Quick State</div>';
        const sWrap = document.createElement('div');
        sWrap.className = 'dev-btns';
        sWrap.appendChild(mkBtn('Seed Map/Items', seedDemoWorld));
        sWrap.appendChild(mkBtn('-25 HP', () => typeof changeHealth === 'function' && changeHealth(-25)));
        sWrap.appendChild(mkBtn('-30 O2', () => typeof changeO2 === 'function' && changeO2(-30)));
        sWrap.appendChild(mkBtn('+30 RAD', () => typeof changeRadiation === 'function' && changeRadiation(30)));
        sWrap.appendChild(mkBtn('Restore Vitals', () => {
            if (typeof gameState === 'undefined') return;
            gameState.hp = 100; gameState.o2 = 100; gameState.radiation = 0; gameState.isDead = false;
            document.getElementById('deathModal')?.classList.add('hidden');
            if (typeof updateHealthUI === 'function') updateHealthUI();
        }));
        sWrap.appendChild(mkBtn('Test Formatting', () => {
            if (typeof displayMessage !== 'function') return;
            const sample = 'You step through the north hatch into the main corridor. Emergency strips light the deck cleanly. Ahead, the medical bay door stands ajar next to a maintenance locker. To the west, a bulkhead seals off the crew quarters. A wall terminal flickers beside the lift.';
            displayMessage('go north', sample, false, ['enter medbay', 'check locker', 'use terminal']);
        }));
        sWrap.appendChild(mkBtn('Bad Art Reload', () => {
            if (typeof gameState === 'undefined') return;
            seedDemoWorld();
            gameState.inventory.forEach((it) => { it.diagram = '[UNKNOWN] OLD BROKEN ART'; });
            if (typeof saveGameState === 'function') saveGameState();
            window.location.href = '/Cyber/index.html';
        }));
        sWrap.appendChild(mkBtn('Back to Hub', () => { window.location.href = '/'; }));
        gState.appendChild(sWrap);

        drawer.appendChild(gPuzzles);
        drawer.appendChild(gEvents);
        drawer.appendChild(gState);

        const toggle = document.createElement('button');
        toggle.id = 'exodusDevToggle';
        toggle.type = 'button';
        toggle.textContent = '[ DEV TEST ]';
        toggle.addEventListener('click', () => drawer.classList.toggle('hidden'));

        dock.appendChild(drawer);
        dock.appendChild(toggle);
        document.body.appendChild(dock);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (window !== window.top) return;
        setTimeout(() => {
            buildDevPanel();
            const params = new URLSearchParams(window.location.search);
            if (params.get('seed') === '1') {
                seedDemoWorld();
            }
            const puzzle = params.get('puzzle');
            const eventId = params.get('event');
            if (puzzle && typeof startPuzzle === 'function') {
                const apiModal = document.getElementById('apiModal');
                if (apiModal) apiModal.classList.add('hidden');
                startPuzzle(puzzle);
            } else if (eventId && typeof maybeTriggerShipEvent === 'function') {
                const apiModal = document.getElementById('apiModal');
                if (apiModal) apiModal.classList.add('hidden');
                maybeTriggerShipEvent({}, eventId);
            }
        }, 120);
    });
})();`;
}

function renderAsciiTestHtml() {
    const samples = [
        'Brass Valve',
        'Alien Artifact',
        'Plasma Cutter',
        'Pulse Rifle',
        'Cryo Skull',
        'Maintenance Drone',
        'Compass',
        'Antirad Pills',
        'Cargo Crate',
        'Mag Boots',
        'Strange Pebble'
    ];
    const sampleButtons = samples.map(
        (s) => `<button type="button" class="chip" data-name="${escapeHtml(s)}">${escapeHtml(s)}</button>`
    ).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ASCII Art Test — localhost:${PORT}</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #070b09;
    --panel: #0e1612;
    --border: #1f4d35;
    --accent: #33e875;
    --text: #d7f7e3;
    --muted: #7aa38b;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 28px 24px 48px;
    background: var(--bg);
    color: var(--text);
    font: 14px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  .wrap { max-width: 780px; margin: 0 auto; }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 20px;
  }
  h1 { margin: 0; font-size: 18px; color: var(--accent); letter-spacing: 1px; }
  a.back {
    color: var(--muted);
    text-decoration: none;
    border: 1px solid var(--border);
    padding: 5px 10px;
  }
  a.back:hover { color: var(--accent); border-color: var(--accent); }
  .panel {
    background: var(--panel);
    border: 1px solid var(--border);
    padding: 18px;
    margin-bottom: 16px;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 12px;
  }
  input, select {
    background: #080e0b;
    color: var(--text);
    border: 1px solid var(--border);
    padding: 9px 12px;
    font: inherit;
    font-size: 14px;
  }
  input { flex: 1; min-width: 200px; }
  input:focus, select:focus { outline: none; border-color: var(--accent); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .chip {
    background: #09110d;
    border: 1px solid var(--border);
    color: var(--muted);
    padding: 4px 9px;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }
  .chip:hover { color: var(--accent); border-color: var(--accent); }
  .meta-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .preview-box {
    background: #060a08;
    border: 1px solid var(--border);
    padding: 20px;
    min-height: 220px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: auto;
  }
  pre {
    margin: 0;
    color: var(--accent);
    font: 15px/1.2 'JetBrains Mono', Consolas, 'Courier New', monospace;
    white-space: pre;
    text-align: left;
  }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>ASCII ART GENERATOR TEST</h1>
      <a class="back" href="/">Back to Hub</a>
    </header>

    <div class="panel">
      <div class="controls">
        <input id="itemNameInput" type="text" value="Brass Valve" placeholder="Type any item name..." autofocus>
        <select id="itemStateSelect">
          <option value="normal">normal</option>
          <option value="cracked">cracked</option>
          <option value="damaged">damaged</option>
          <option value="melted">melted</option>
          <option value="depleted">depleted</option>
          <option value="active">active</option>
          <option value="repaired">repaired</option>
          <option value="corrupted">corrupted</option>
        </select>
      </div>
      <div class="chips">${sampleButtons}</div>
      <div class="meta-row">
        <span id="asciiMode">Loading generator...</span>
        <span id="asciiCat"></span>
      </div>
      <div class="preview-box">
        <pre id="asciiOutput">Loading...</pre>
      </div>
    </div>
  </div>

  <iframe id="engineFrame" src="/Cyber/index.html" style="display:none"></iframe>
  <script>
    const nameInput = document.getElementById('itemNameInput');
    const stateSelect = document.getElementById('itemStateSelect');
    const outputEl = document.getElementById('asciiOutput');
    const modeEl = document.getElementById('asciiMode');
    const catEl = document.getElementById('asciiCat');
    const frame = document.getElementById('engineFrame');
    let ready = false;

    function updatePreview() {
      if (!ready) return;
      const win = frame.contentWindow;
      const name = nameInput.value.trim() || 'Item';
      const state = stateSelect.value;
      const cat = win.getItemCategoryIcon({ name });
      const hasTemplate = Boolean(win.generateDefaultDiagram(name, state));
      const art = win.generateItemDiagram({ name, state });
      modeEl.textContent = hasTemplate ? 'Source: Default ASCII art' : 'Custom item: no ASCII art (hidden in modal)';
      catEl.textContent = 'Category: ' + cat;
      outputEl.textContent = art || '(no default art — diagram box hidden)';
    }

    frame.addEventListener('load', () => {
      ready = true;
      updatePreview();
    });

    nameInput.addEventListener('input', updatePreview);
    stateSelect.addEventListener('change', updatePreview);
    document.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        nameInput.value = btn.dataset.name;
        updatePreview();
      });
    });
  </script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
    req.on('error', () => {});
    res.on('error', () => {});

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    let reqPath;
    try {
        reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
        res.writeHead(400);
        res.end('Bad Request');
        return;
    }

    if (reqPath === '/' || reqPath === '/index.html') {
        const html = renderDevHubHtml();
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(html);
        return;
    }

    if (reqPath === '/ascii-test') {
        const html = renderAsciiTestHtml();
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(html);
        return;
    }

    if (reqPath === '/__devtest.js') {
        const js = getInjectedDevScript();
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(js);
        return;
    }

    if (reqPath.endsWith('/')) reqPath += 'index.html';
    const filePath = path.normalize(path.join(ROOT_DIR, reqPath));
    if (!filePath.startsWith(ROOT_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found: ' + reqPath);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        // Inject dev panel script only on /Cyber/index.html for this test server
        if (filePath.toLowerCase() === path.join(ROOT_DIR, 'cyber', 'index.html').toLowerCase()) {
            fs.readFile(filePath, 'utf8', (readErr, html) => {
                if (readErr) {
                    res.writeHead(500);
                    res.end('Error reading file');
                    return;
                }
                const injected = html.replace('</body>', '<script src="/__devtest.js"></script>\n</body>');
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
                res.end(injected);
            });
            return;
        }

        const totalSize = stats.size;
        const range = req.headers.range;
        if (range) {
            const parts = range.replace(/bytes=/, '').split('-');
            let start = parseInt(parts[0], 10);
            let end = parseInt(parts[1], 10);
            if (isNaN(start)) {
                start = isNaN(end) ? 0 : Math.max(0, totalSize - end);
                end = totalSize - 1;
            } else if (isNaN(end)) {
                end = totalSize - 1;
            }
            if (start >= totalSize || end >= totalSize || start > end || start < 0) {
                res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
                res.end();
                return;
            }
            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${totalSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': (end - start) + 1,
                'Content-Type': contentType
            });
            const stream = fs.createReadStream(filePath, { start, end });
            stream.on('error', () => res.destroy());
            res.on('close', () => stream.destroy());
            stream.pipe(res);
        } else {
            res.writeHead(200, {
                'Content-Length': totalSize,
                'Content-Type': contentType,
                'Accept-Ranges': 'bytes',
                'Cache-Control': 'no-store'
            });
            const stream = fs.createReadStream(filePath);
            stream.on('error', () => res.destroy());
            res.on('close', () => stream.destroy());
            stream.pipe(res);
        }
    });
});

server.listen(PORT, () => {
    console.log(`[DevTest] http://localhost:${PORT}/ ready (${discoverGames().length} games indexed)`);
});

process.on('uncaughtException', (err) => console.error('[DevTest UncaughtException]:', err));
process.on('unhandledRejection', (err) => console.error('[DevTest UnhandledRejection]:', err));
setInterval(() => {}, 1000 * 60 * 60);
