// map.js
// Levels, Random Dungeon Generator, Animated Doors, Snapshots, and 2D Map Editor

const MAP_SIZE_MAX = 64;
let MAP_SIZE = 24;
let mapGrid = new Uint8Array(MAP_SIZE * MAP_SIZE);
let entities = [];
let playerSpawn = { x: 2.5, y: 2.5, dirX: 1, dirY: 0 };

let currentTool = 1;
let isDrawing = false;
let currentLevelIndex = 0;
let undoStack = [];
let playSnapshot = null;

// Sliding door states keyed by "x,y": { progress: 0..1, state: 'closed'|'opening'|'open'|'closing', timer: number }
const doorStates = new Map();

const mapCanvas = document.getElementById('map-canvas');
const mapCtx = mapCanvas.getContext('2d', { willReadFrequently: true });
let CELL_SIZE = mapCanvas.width / MAP_SIZE;

const WALL_TOOL_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 19, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34];

const TOOL_LABELS = {
    0: 'Eraser',
    [-1]: 'Player Spawn',
    1: 'Red Brick', 2: 'Blue Steel', 3: 'Oak Wood', 4: 'Hazard Stripes',
    5: 'Tech Server', 6: 'Mossy Stone', 7: 'Sci-Fi Hex', 8: 'Concrete',
    19: 'Blast Door', 23: 'Waterfall', 24: 'Lava Fall', 25: 'Static Noise',
    26: 'Pulsing Flesh', 27: 'Matrix Rain', 28: 'Disco Floor', 29: 'Psychedelic',
    30: 'Conveyor Belt', 31: 'Flesh Wall', 32: 'Gothic Marble', 33: 'Checkered Tile',
    34: 'Exit Portal',
    9: 'Hell Skull', 10: 'Toxic Barrel', 11: 'Floating Eye', 12: 'Acid Slime',
    35: 'Cyber Trooper', 20: 'Medkit', 21: 'Ammo Box', 38: 'Armor Vest',
    39: 'Energy Cell', 40: 'Chaingun', 41: 'Plasma Rifle'
};

// Built-in 24x24 Campaign Levels (ASCII legend parsed cleanly)
// '#' = wall1, '%' = wall2, '=' = door(19), 'X' = exit(34), 'W' = wall3, 'H' = wall4, 'T' = wall5, 'M' = wall6
// 'G' = marble(32), 'F' = flesh(31), 'L' = lava(24)
// 'P' = spawn, 's' = skull(9), 'e' = eye(11), 'm' = slime(12), 't' = trooper(35)
// 'b' = barrel(10), '+' = medkit(20), 'a' = ammo(21), 'v' = armor(38), 'c' = cells(39), '4' = chaingun(40), '5' = plasma(41)
const CAMPAIGN_LEVELS = [
    {
        name: "E1M1: HELL'S GATE",
        floorTex: 8,
        ceilTex: 7,
        useTexFloor: true,
        useTexCeil: true,
        skyMode: false,
        grid: [
            "########################",
            "#P..a..#........#..s..X#",
            "#......=..b..s..=......#",
            "#..b...#........#..m..+#",
            "###=######=#######=#####",
            "#......#.......#.......#",
            "#.m..s.#.b.4.b.#.e..t..#",
            "#......=...v...=.......#",
            "#..+...#.......#..a..b.#",
            "###=#######=######=#####",
            "#......................#",
            "#.s...%...b....%...s...#",
            "#.....%........%.......#",
            "#..a..=..m..t..=..+....#",
            "#.....%........%.......#",
            "###=#######=#######=####",
            "#......#.......#.......#",
            "#.b..s.#.+...a.#.t..e..#",
            "#......=..b.c..=.......#",
            "#..v...#.......#..b..5.#",
            "####=######=#######=####",
            "#......#........#......#",
            "#.m..a.=..e..t..=..b..+#",
            "########################"
        ]
    },
    {
        name: "E1M2: TOXIC FOUNDRY",
        floorTex: 33,
        ceilTex: 2,
        useTexFloor: true,
        useTexCeil: true,
        skyMode: false,
        grid: [
            "%%%%%%%%%%%%%%%%%%%%%%%%",
            "%P..a..%....L..%..+...X%",
            "%......=...b...=..t..t.%",
            "%..v...%..t..a.%.......%",
            "%%%=%%%%%%%=%%%%%%%=%%%%",
            "%......H.......H.......%",
            "%.s.b..=..4.m..=...e...%",
            "%......H.......H..b..a.%",
            "%..+...H..b.v..H.......%",
            "%%%=%%%%%%%=%%%%%%%=%%%%",
            "%......................%",
            "%.T..T...b..t....T..T..%",
            "%.T..+...........a..T..%",
            "%.....s....5....s......%",
            "%.T..b...........v..T..%",
            "%%%=%%%%%%%=%%%%%%%=%%%%",
            "%......%.......%.......%",
            "%.t..m.=..e..b.=..t..c.%",
            "%......%.......%.......%",
            "%..a...%..+..c.%..b..s.%",
            "%%%=%%%%%%%=%%%%%%%=%%%%",
            "%..m.......=.......e...%",
            "%.....b..a.%.+..t......%",
            "%%%%%%%%%%%%%%%%%%%%%%%%"
        ]
    },
    {
        name: "E1M3: OBSIDIAN VAULT",
        floorTex: 32,
        ceilTex: 31,
        useTexFloor: true,
        useTexCeil: true,
        skyMode: true,
        grid: [
            "GGGGGGGGGGGGGGGGGGGGGGGG",
            "GP..a..G..t..b.G..+...XG",
            "G......=.......=..e..t.G",
            "G..v...G..s..c.G.......G",
            "GGG=GGGGGGG=GGGGGGG=GGGG",
            "G......M.......M.......G",
            "G.t..b.=..4.5..=...e...G",
            "G......M.......M..b..a.G",
            "G..+...M..v.c..M.......G",
            "GGG=GGGGGGG=GGGGGGG=GGGG",
            "G......................G",
            "G..F..F..b..t...F..F...G",
            "G..F..+.........a..F...G",
            "G.....e....b....t......G",
            "G..F..s.........v..F...G",
            "GGG=GGGGGGG=GGGGGGG=GGGG",
            "G......G.......G.......G",
            "G.t..e.=..t..b.=..t..c.G",
            "G......G.......G.......G",
            "G..+...G..a..v.G..b..s.G",
            "GGG=GGGGGGG=GGGGGGG=GGGG",
            "G..t.......=.......e...G",
            "G.....b..a.G.+..t......G",
            "GGGGGGGGGGGGGGGGGGGGGGGG"
        ]
    }
];

function getDoorKey(x, y) {
    return `${Math.floor(x)},${Math.floor(y)}`;
}

function getDoorOpenAmount(x, y) {
    const d = doorStates.get(getDoorKey(x, y));
    return d ? d.progress : 0;
}

function toggleDoor(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (getTile(tx, ty) !== 19) return false;
    const key = getDoorKey(tx, ty);
    let d = doorStates.get(key);
    if (!d) {
        d = { progress: 0, state: 'closed', timer: 0 };
        doorStates.set(key, d);
    }
    if (d.state === 'closed' || d.state === 'closing') {
        d.state = 'opening';
        if (typeof playDoorSFX === 'function') playDoorSFX();
        return true;
    } else if (d.state === 'open' || d.state === 'opening') {
        // Only close if player is not inside door cell
        if (Math.floor(player.x) !== tx || Math.floor(player.y) !== ty) {
            d.state = 'closing';
            if (typeof playDoorSFX === 'function') playDoorSFX();
            return true;
        }
    }
    return false;
}

function updateDoors(dt) {
    for (const [key, d] of doorStates.entries()) {
        if (d.state === 'opening') {
            d.progress = Math.min(1, d.progress + dt * 2.2);
            if (d.progress >= 1) {
                d.state = 'open';
                d.timer = 4.5;
            }
        } else if (d.state === 'open') {
            d.timer -= dt;
            if (d.timer <= 0) {
                const [tx, ty] = key.split(',').map(Number);
                const blockedByPlayer = Math.floor(player.x) === tx && Math.floor(player.y) === ty;
                const blockedByEntity = entities.some(e => e.state !== 'dead' && Math.floor(e.x) === tx && Math.floor(e.y) === ty);
                if (!blockedByPlayer && !blockedByEntity) {
                    d.state = 'closing';
                } else {
                    d.timer = 1.0;
                }
            }
        } else if (d.state === 'closing') {
            d.progress = Math.max(0, d.progress - dt * 1.8);
            if (d.progress <= 0) d.state = 'closed';
        }
    }
}

function loadCampaignLevel(idx) {
    const level = CAMPAIGN_LEVELS[((idx % CAMPAIGN_LEVELS.length) + CAMPAIGN_LEVELS.length) % CAMPAIGN_LEVELS.length];
    currentLevelIndex = ((idx % CAMPAIGN_LEVELS.length) + CAMPAIGN_LEVELS.length) % CAMPAIGN_LEVELS.length;

    MAP_SIZE = 24;
    const sizeSelect = document.getElementById('map-size');
    if (sizeSelect) sizeSelect.value = '24';
    CELL_SIZE = mapCanvas.width / MAP_SIZE;
    mapGrid = new Uint8Array(MAP_SIZE * MAP_SIZE);
    entities = [];
    doorStates.clear();

    const wallLegend = {
        '#': 1, '%': 2, 'W': 3, 'H': 4, 'T': 5, 'M': 6, '=': 19, 'L': 24, 'F': 31, 'G': 32, 'X': 34
    };
    const entLegend = {
        's': EntityTypes.SKULL,
        'b': EntityTypes.BARREL,
        'e': EntityTypes.EYE,
        'm': EntityTypes.SLIME,
        't': EntityTypes.TROOPER,
        '+': EntityTypes.MEDKIT,
        'a': EntityTypes.AMMOBOX,
        'v': EntityTypes.ARMOR,
        'c': EntityTypes.CELLS,
        '4': EntityTypes.CHAINGUN,
        '5': EntityTypes.PLASMA
    };

    for (let y = 0; y < MAP_SIZE; y++) {
        const row = level.grid[y] || '';
        for (let x = 0; x < MAP_SIZE; x++) {
            const ch = row[x] || '.';
            if (wallLegend[ch]) {
                mapGrid[y * MAP_SIZE + x] = wallLegend[ch];
            } else {
                mapGrid[y * MAP_SIZE + x] = 0;
                if (ch === 'P') {
                    playerSpawn = { x: x + 0.5, y: y + 0.5, dirX: 1, dirY: 0 };
                } else if (entLegend[ch]) {
                    entities.push(new Entity(x + 0.5, y + 0.5, entLegend[ch]));
                }
            }
        }
    }

    const floorSel = document.getElementById('tex-floor-select');
    const ceilSel = document.getElementById('tex-ceil-select');
    const useFloor = document.getElementById('use-tex-floor');
    const useCeil = document.getElementById('use-tex-ceil');
    const skyToggle = document.getElementById('sky-toggle');
    if (floorSel) floorSel.value = String(level.floorTex);
    if (ceilSel) ceilSel.value = String(level.ceilTex);
    if (useFloor) useFloor.checked = level.useTexFloor;
    if (useCeil) useCeil.checked = level.useTexCeil;
    if (skyToggle) skyToggle.checked = !!level.skyMode;

    const lvlLabel = document.getElementById('level-indicator');
    if (lvlLabel) lvlLabel.textContent = level.name;

    drawMapEditor();
}

function generateRandomDungeon() {
    pushUndoState();
    doorStates.clear();
    entities = [];

    const wallStyle = [1, 2, 6, 32][Math.floor(Math.random() * 4)];
    const accentWall = wallStyle === 1 ? 5 : wallStyle === 2 ? 4 : wallStyle === 6 ? 3 : 31;
    mapGrid.fill(wallStyle);

    // Carve connected grid of rooms
    const rooms = [];
    const roomAttempts = 18;
    for (let i = 0; i < roomAttempts; i++) {
        const w = 3 + Math.floor(Math.random() * 4);
        const h = 3 + Math.floor(Math.random() * 4);
        const rx = 1 + Math.floor(Math.random() * (MAP_SIZE - w - 2));
        const ry = 1 + Math.floor(Math.random() * (MAP_SIZE - h - 2));

        let overlaps = false;
        for (const r of rooms) {
            if (rx < r.x + r.w + 1 && rx + w + 1 > r.x && ry < r.y + r.h + 1 && ry + h + 1 > r.y) {
                overlaps = true;
                break;
            }
        }
        if (overlaps) continue;

        const texFill = Math.random() < 0.25 ? accentWall : wallStyle;
        for (let y = ry; y < ry + h; y++) {
            for (let x = rx; x < rx + w; x++) {
                mapGrid[y * MAP_SIZE + x] = 0;
            }
        }
        // Optional pillars in big rooms
        if (w >= 5 && h >= 5 && Math.random() < 0.6) {
            mapGrid[(ry + 2) * MAP_SIZE + (rx + 2)] = texFill;
        }
        rooms.push({
            x: rx, y: ry, w, h,
            cx: Math.floor(rx + w / 2),
            cy: Math.floor(ry + h / 2)
        });
    }

    if (rooms.length < 2) {
        initEmptyMap();
        return;
    }

    // Connect consecutive rooms with corridors & occasional doors
    for (let i = 1; i < rooms.length; i++) {
        const a = rooms[i - 1];
        const b = rooms[i];
        let x = a.cx, y = a.cy;
        while (x !== b.cx) {
            mapGrid[y * MAP_SIZE + x] = 0;
            x += x < b.cx ? 1 : -1;
        }
        while (y !== b.cy) {
            mapGrid[y * MAP_SIZE + x] = 0;
            y += y < b.cy ? 1 : -1;
        }
    }

    // Spawn in room 0
    playerSpawn = { x: rooms[0].cx + 0.5, y: rooms[0].cy + 0.5, dirX: 1, dirY: 0 };

    // Exit portal in a wall bordering the last room
    const last = rooms[rooms.length - 1];
    mapGrid[(last.y - 1) * MAP_SIZE + last.cx] = 34;

    // Populate rooms with enemies, barrels, and pickups
    const enemyPool = [EntityTypes.SKULL, EntityTypes.SLIME, EntityTypes.EYE, EntityTypes.TROOPER];
    for (let i = 0; i < rooms.length; i++) {
        const r = rooms[i];
        if (i === 0) {
            // Starter ammo & armor nearby
            entities.push(new Entity(r.x + 0.5, r.y + 0.5, EntityTypes.AMMOBOX));
            entities.push(new Entity(r.x + r.w - 0.5, r.y + 0.5, EntityTypes.ARMOR));
            continue;
        }

        const numEnemies = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < numEnemies; k++) {
            const ex = r.x + Math.floor(Math.random() * r.w) + 0.5;
            const ey = r.y + Math.floor(Math.random() * r.h) + 0.5;
            if (mapGrid[Math.floor(ey) * MAP_SIZE + Math.floor(ex)] === 0) {
                const et = enemyPool[Math.floor(Math.random() * enemyPool.length)];
                entities.push(new Entity(ex, ey, et));
            }
        }
        if (Math.random() < 0.7) {
            const bx = r.x + Math.floor(Math.random() * r.w) + 0.5;
            const by = r.y + Math.floor(Math.random() * r.h) + 0.5;
            if (mapGrid[Math.floor(by) * MAP_SIZE + Math.floor(bx)] === 0) {
                entities.push(new Entity(bx, by, EntityTypes.BARREL));
            }
        }
        if (i === Math.floor(rooms.length / 2)) {
            entities.push(new Entity(r.cx + 0.5, r.cy + 0.5, EntityTypes.CHAINGUN));
        } else if (i === rooms.length - 1) {
            entities.push(new Entity(r.cx + 0.5, r.cy + 0.5, EntityTypes.PLASMA));
        } else if (Math.random() < 0.5) {
            entities.push(new Entity(r.cx + 0.5, r.cy + 0.5, Math.random() < 0.5 ? EntityTypes.MEDKIT : EntityTypes.AMMOBOX));
        }
    }

    const lvlLabel = document.getElementById('level-indicator');
    if (lvlLabel) lvlLabel.textContent = "RANDOM DUNGEON";
    drawMapEditor();
}

function initEmptyMap() {
    entities = [];
    doorStates.clear();
    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            mapGrid[y * MAP_SIZE + x] = (x === 0 || x === MAP_SIZE - 1 || y === 0 || y === MAP_SIZE - 1) ? 1 : 0;
        }
    }
    playerSpawn = { x: Math.floor(MAP_SIZE / 2) + 0.5, y: Math.floor(MAP_SIZE / 2) + 0.5, dirX: 1, dirY: 0 };
}

function initMap() {
    loadCampaignLevel(0);
}

function saveMapSnapshot() {
    playSnapshot = {
        size: MAP_SIZE,
        grid: new Uint8Array(mapGrid),
        entities: entities.map(e => ({ x: e.x, y: e.y, type: e.type })),
        spawn: { ...playerSpawn }
    };
}

function restoreMapSnapshot() {
    if (!playSnapshot) return;
    MAP_SIZE = playSnapshot.size;
    CELL_SIZE = mapCanvas.width / MAP_SIZE;
    mapGrid = new Uint8Array(playSnapshot.grid);
    entities = playSnapshot.entities.map(e => new Entity(e.x, e.y, e.type));
    playerSpawn = { ...playSnapshot.spawn };
    doorStates.clear();
    if (typeof particles !== 'undefined') particles.length = 0;
}

function pushUndoState() {
    undoStack.push({
        size: MAP_SIZE,
        grid: new Uint8Array(mapGrid),
        entities: entities.map(e => ({ x: e.x, y: e.y, type: e.type })),
        spawn: { ...playerSpawn }
    });
    if (undoStack.length > 25) undoStack.shift();
}

function undoMapEdit() {
    if (undoStack.length === 0) return;
    const prev = undoStack.pop();
    MAP_SIZE = prev.size;
    CELL_SIZE = mapCanvas.width / MAP_SIZE;
    mapGrid = prev.grid;
    entities = prev.entities.map(e => new Entity(e.x, e.y, e.type));
    playerSpawn = prev.spawn;
    doorStates.clear();
    drawMapEditor();
}

function resizeMap(newSize) {
    pushUndoState();
    const oldSize = MAP_SIZE;
    const oldGrid = new Uint8Array(mapGrid);

    MAP_SIZE = newSize;
    CELL_SIZE = mapCanvas.width / MAP_SIZE;
    mapGrid = new Uint8Array(MAP_SIZE * MAP_SIZE);

    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            if (x === 0 || x === MAP_SIZE - 1 || y === 0 || y === MAP_SIZE - 1) {
                mapGrid[y * MAP_SIZE + x] = 1;
            } else if (x < oldSize - 1 && y < oldSize - 1) {
                mapGrid[y * MAP_SIZE + x] = oldGrid[y * oldSize + x];
            } else {
                mapGrid[y * MAP_SIZE + x] = 0;
            }
        }
    }

    entities = entities.filter(e => e.x < MAP_SIZE - 1 && e.y < MAP_SIZE - 1);
    if (playerSpawn.x >= MAP_SIZE - 1 || playerSpawn.y >= MAP_SIZE - 1) {
        playerSpawn = { x: 2.5, y: 2.5, dirX: 1, dirY: 0 };
    }
    drawMapEditor();
}

function getTile(x, y) {
    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) return 1;
    return mapGrid[Math.floor(y) * MAP_SIZE + Math.floor(x)];
}

function setTile(x, y, value) {
    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) return;
    mapGrid[Math.floor(y) * MAP_SIZE + Math.floor(x)] = value;
}

function drawMapEditor() {
    mapCtx.fillStyle = '#0a0a0e';
    mapCtx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);

    // Draw Grid Lines
    mapCtx.strokeStyle = '#22222c';
    mapCtx.lineWidth = 1;
    for (let i = 0; i <= MAP_SIZE; i++) {
        const p = i * CELL_SIZE;
        mapCtx.beginPath(); mapCtx.moveTo(p, 0); mapCtx.lineTo(p, mapCanvas.height); mapCtx.stroke();
        mapCtx.beginPath(); mapCtx.moveTo(0, p); mapCtx.lineTo(mapCanvas.width, p); mapCtx.stroke();
    }

    // Draw textured wall tiles
    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            const tile = mapGrid[y * MAP_SIZE + x];
            if (tile > 0) {
                const px = x * CELL_SIZE + 1;
                const py = y * CELL_SIZE + 1;
                const sz = CELL_SIZE - 2;
                if (tile === 19) {
                    mapCtx.fillStyle = '#6b7280';
                    mapCtx.fillRect(px, py, sz, sz);
                    mapCtx.fillStyle = '#eab308';
                    mapCtx.fillRect(px, py + sz * 0.38, sz, sz * 0.24);
                } else if (tile === 34) {
                    mapCtx.fillStyle = '#06b6d4';
                    mapCtx.fillRect(px, py, sz, sz);
                } else {
                    mapCtx.fillStyle = getTextureAvgColor(tile);
                    mapCtx.fillRect(px, py, sz, sz);
                }
                mapCtx.strokeStyle = 'rgba(255,255,255,0.22)';
                mapCtx.strokeRect(px, py, sz, sz);

                mapCtx.fillStyle = '#ffffff';
                mapCtx.font = `bold ${Math.max(8, Math.floor(CELL_SIZE * 0.42))}px monospace`;
                mapCtx.textAlign = 'center';
                mapCtx.textBaseline = 'middle';
                const label = tile === 19 ? 'D' : tile === 34 ? 'X' : String(tile);
                mapCtx.fillText(label, x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2);
            }
        }
    }

    // Draw Entities
    const entityStyle = {
        [EntityTypes.SKULL]: ['#f3e8d2', 'S'],
        [EntityTypes.BARREL]: ['#22c55e', 'B'],
        [EntityTypes.EYE]: ['#ef4444', 'E'],
        [EntityTypes.SLIME]: ['#38bdf8', 'M'],
        [EntityTypes.TROOPER]: ['#94a3b8', 'T'],
        [EntityTypes.MEDKIT]: ['#ffffff', '+'],
        [EntityTypes.AMMOBOX]: ['#84cc16', 'A'],
        [EntityTypes.ARMOR]: ['#3b82f6', 'V'],
        [EntityTypes.CELLS]: ['#06b6d4', 'C'],
        [EntityTypes.CHAINGUN]: ['#eab308', '4'],
        [EntityTypes.PLASMA]: ['#22d3ee', '5']
    };

    for (const s of entities) {
        const [color, label] = entityStyle[s.type] || ['#f0f', '?'];
        const pad = CELL_SIZE * 0.16;
        mapCtx.fillStyle = color;
        mapCtx.fillRect(s.x * CELL_SIZE - CELL_SIZE / 2 + pad, s.y * CELL_SIZE - CELL_SIZE / 2 + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2);
        mapCtx.fillStyle = '#000';
        mapCtx.font = `bold ${Math.max(9, Math.floor(CELL_SIZE * 0.48))}px monospace`;
        mapCtx.textAlign = 'center';
        mapCtx.textBaseline = 'middle';
        mapCtx.fillText(label, s.x * CELL_SIZE, s.y * CELL_SIZE);
    }

    // Draw Player Spawn + facing vector
    const spX = playerSpawn.x * CELL_SIZE;
    const spY = playerSpawn.y * CELL_SIZE;
    mapCtx.fillStyle = '#facc15';
    mapCtx.beginPath();
    mapCtx.arc(spX, spY, CELL_SIZE * 0.34, 0, Math.PI * 2);
    mapCtx.fill();
    mapCtx.strokeStyle = '#fef08a';
    mapCtx.lineWidth = 2;
    mapCtx.beginPath();
    mapCtx.moveTo(spX, spY);
    mapCtx.lineTo(spX + (playerSpawn.dirX ?? 1) * CELL_SIZE * 0.7, spY + (playerSpawn.dirY ?? 0) * CELL_SIZE * 0.7);
    mapCtx.stroke();
    mapCtx.fillStyle = '#000';
    mapCtx.font = `bold ${Math.max(9, Math.floor(CELL_SIZE * 0.45))}px monospace`;
    mapCtx.textAlign = 'center';
    mapCtx.textBaseline = 'middle';
    mapCtx.fillText('P', spX, spY);
}

function handleMapClick(e, forceErase = false) {
    const rect = mapCanvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * MAP_SIZE);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * MAP_SIZE);
    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) return;

    const tool = forceErase ? 0 : currentTool;
    if (tool === -1) {
        playerSpawn = { x: x + 0.5, y: y + 0.5, dirX: playerSpawn.dirX ?? 1, dirY: playerSpawn.dirY ?? 0 };
        setTile(x, y, 0);
    } else if (SPRITE_TOOL_IDS.includes(tool)) {
        entities = entities.filter(s => Math.floor(s.x) !== x || Math.floor(s.y) !== y);
        setTile(x, y, 0);
        entities.push(new Entity(x + 0.5, y + 0.5, tool));
    } else if (tool === 0) {
        setTile(x, y, 0);
        entities = entities.filter(s => Math.floor(s.x) !== x || Math.floor(s.y) !== y);
    } else {
        setTile(x, y, tool);
        entities = entities.filter(s => Math.floor(s.x) !== x || Math.floor(s.y) !== y);
    }
    drawMapEditor();
}

let rightErasing = false;
mapCanvas.addEventListener('contextmenu', e => e.preventDefault());
mapCanvas.addEventListener('mousedown', (e) => {
    pushUndoState();
    isDrawing = true;
    rightErasing = e.button === 2;
    handleMapClick(e, rightErasing);
});
mapCanvas.addEventListener('mousemove', (e) => {
    if (isDrawing && currentTool !== -1) handleMapClick(e, rightErasing);
});
window.addEventListener('mouseup', () => {
    isDrawing = false;
    rightErasing = false;
});

function createTexturePreviewBlock(id, tooltip) {
    const block = document.createElement('div');
    block.className = 'palette-block';
    block.title = tooltip || TOOL_LABELS[id] || `Tile ${id}`;

    const canvas = document.createElement('canvas');
    canvas.width = TEX_WIDTH;
    canvas.height = TEX_HEIGHT;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(TEX_WIDTH, TEX_HEIGHT);
    const tex = textures[id];
    const data32 = new Uint32Array(imgData.data.buffer);
    for (let j = 0; j < tex.length; j++) data32[j] = tex[j];
    ctx.putImageData(imgData, 0, 0);

    block.style.backgroundImage = `url(${canvas.toDataURL()})`;
    block.style.backgroundSize = 'cover';
    return block;
}

function setupEditorUI() {
    const paletteGrid = document.getElementById('palette-grid');
    const spritePaletteGrid = document.getElementById('sprite-palette-grid');
    paletteGrid.innerHTML = '';
    spritePaletteGrid.innerHTML = '';

    const makeEraser = () => {
        const eraser = document.createElement('div');
        eraser.className = 'palette-block';
        eraser.style.background = '#111';
        eraser.title = 'Eraser (or Right-Click)';
        eraser.innerHTML = '<span style="color:#f43f5e;display:flex;justify-content:center;align-items:center;height:100%;font-weight:bold;">X</span>';
        eraser.onclick = () => selectTool(0, eraser);
        return eraser;
    };

    paletteGrid.appendChild(makeEraser());
    spritePaletteGrid.appendChild(makeEraser());

    for (const id of WALL_TOOL_IDS) {
        if (!textures[id]) continue;
        const block = createTexturePreviewBlock(id);
        if (id === 1) block.classList.add('selected');
        block.onclick = () => selectTool(id, block);
        paletteGrid.appendChild(block);
    }

    const uploadBlock = document.createElement('label');
    uploadBlock.setAttribute('for', 'custom-texture-upload');
    uploadBlock.className = 'palette-block';
    uploadBlock.style.cssText = 'display:flex;justify-content:center;align-items:center;font-size:1.8rem;color:#aaa;background:#141418;cursor:pointer;';
    uploadBlock.innerHTML = '+';
    uploadBlock.title = 'Upload Custom Wall Texture';
    paletteGrid.appendChild(uploadBlock);

    for (const id of SPRITE_TOOL_IDS) {
        if (!textures[id]) continue;
        const block = createTexturePreviewBlock(id);
        block.onclick = () => selectTool(id, block);
        spritePaletteGrid.appendChild(block);
    }

    document.getElementById('tool-player').onclick = () => {
        selectTool(-1, null);
        document.getElementById('tool-player').classList.add('selected');
    };

    document.getElementById('map-size').addEventListener('change', (e) => {
        resizeMap(parseInt(e.target.value, 10));
    });

    const presetSel = document.getElementById('level-preset');
    if (presetSel) {
        presetSel.addEventListener('change', (e) => {
            const val = e.target.value;
            pushUndoState();
            if (val === 'e1m1') loadCampaignLevel(0);
            else if (val === 'e1m2') loadCampaignLevel(1);
            else if (val === 'e1m3') loadCampaignLevel(2);
            else if (val === 'random') generateRandomDungeon();
            else if (val === 'empty') { initEmptyMap(); drawMapEditor(); }
        });
    }

    const btnGen = document.getElementById('btn-gen-dungeon');
    if (btnGen) btnGen.addEventListener('click', generateRandomDungeon);

    const btnUndo = document.getElementById('btn-undo');
    if (btnUndo) btnUndo.addEventListener('click', undoMapEdit);
}

window.addCustomTextureToUI = function(id, name) {
    const paletteGrid = document.getElementById('palette-grid');
    const block = createTexturePreviewBlock(id, name);
    block.onclick = () => selectTool(id, block);
    paletteGrid.appendChild(block);

    const floorSelect = document.getElementById('tex-floor-select');
    const ceilSelect = document.getElementById('tex-ceil-select');
    if (floorSelect) floorSelect.insertAdjacentHTML('beforeend', `<option value="${id}">${name}</option>`);
    if (ceilSelect) ceilSelect.insertAdjacentHTML('beforeend', `<option value="${id}">${name}</option>`);
};

function selectTool(toolId, element) {
    currentTool = toolId;
    document.querySelectorAll('.palette-block, .tool-btn').forEach(el => el.classList.remove('selected'));
    if (element) element.classList.add('selected');
    const toolName = document.getElementById('selected-tool-name');
    if (toolName) toolName.textContent = TOOL_LABELS[toolId] || `Tile #${toolId}`;
}

function saveMap() {
    const data = {
        size: MAP_SIZE,
        grid: Array.from(mapGrid),
        entities: entities.map(e => ({ x: e.x, y: e.y, type: e.type })),
        spawn: playerSpawn,
        floor: document.getElementById('color-floor').value,
        ceiling: document.getElementById('color-ceiling').value,
        floorTex: document.getElementById('tex-floor-select').value,
        ceilTex: document.getElementById('tex-ceil-select').value,
        skyMode: !!document.getElementById('sky-toggle')?.checked
    };
    localStorage.setItem('raycaster_map', JSON.stringify(data));
}

function loadMap() {
    const dataStr = localStorage.getItem('raycaster_map');
    if (!dataStr) return;
    const data = JSON.parse(dataStr);
    if (data.size) {
        MAP_SIZE = data.size;
        CELL_SIZE = mapCanvas.width / MAP_SIZE;
        document.getElementById('map-size').value = String(MAP_SIZE);
    }
    mapGrid = new Uint8Array(data.grid);
    entities = data.entities ? data.entities.map(e => new Entity(e.x, e.y, e.type)) : [];
    if (data.spawn) playerSpawn = data.spawn;
    if (data.floor) document.getElementById('color-floor').value = data.floor;
    if (data.ceiling) document.getElementById('color-ceiling').value = data.ceiling;
    if (data.floorTex) document.getElementById('tex-floor-select').value = data.floorTex;
    if (data.ceilTex) document.getElementById('tex-ceil-select').value = data.ceilTex;
    if (document.getElementById('sky-toggle')) document.getElementById('sky-toggle').checked = !!data.skyMode;
    doorStates.clear();
    drawMapEditor();
}

document.getElementById('btn-save').addEventListener('click', saveMap);
document.getElementById('btn-load').addEventListener('click', loadMap);
document.getElementById('btn-clear').addEventListener('click', () => {
    pushUndoState();
    initEmptyMap();
    drawMapEditor();
});
