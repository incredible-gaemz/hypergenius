// player.js
// Movement, Turning, Door/Exit Interaction, Armor, Score, Weapon Switching, and DOOM Face HUD

const player = {
    x: 2.5,
    y: 2.5,
    dirX: 1,
    dirY: 0,
    planeX: 0,
    planeY: 1.0,
    health: 100,
    maxHealth: 100,
    armor: 25,
    maxArmor: 100,
    ammo: 24,       // Shotgun shells
    maxAmmo: 100,
    bullets: 60,    // Pistol / Chaingun bullets
    maxBullets: 250,
    cells: 40,      // Plasma cells
    maxCells: 200,
    currentWeapon: 2, // 1: Knife, 2: Pistol, 3: Shotgun, 4: Chaingun, 5: Plasma
    unlockedWeapons: { 1: true, 2: true, 3: true, 4: false, 5: false },
    kills: 0,
    score: 0,
    state: 'alive' // 'alive', 'dead', 'won'
};

const keys = {
    w: false, a: false, s: false, d: false,
    q: false, e: false,
    arrowup: false, arrowdown: false, arrowleft: false, arrowright: false,
    shift: false, ' ': false
};

let isMouseDown = false;
let faceGrinTimer = 0;
let faceHurtTimer = 0;
let minimapVisible = true;
let isPointerLocked = false;
let isPlayerMoving = false;
const gameCanvas = document.getElementById('game-canvas');

function rotatePlayer(angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const oldDirX = player.dirX;
    player.dirX = player.dirX * cos - player.dirY * sin;
    player.dirY = oldDirX * sin + player.dirY * cos;

    const oldPlaneX = player.planeX;
    player.planeX = player.planeX * cos - player.planeY * sin;
    player.planeY = oldPlaneX * sin + player.planeY * cos;
}

function setPlayerFacing(dx, dy) {
    const len = Math.hypot(dx, dy) || 1;
    player.dirX = dx / len;
    player.dirY = dy / len;
    updateFOV();
}

function selectWeapon(num) {
    if (!player.unlockedWeapons[num]) return;
    player.currentWeapon = num;
    if (typeof initWeapon === 'function') initWeapon();
    updateHUD();
}

function registerKill(pts = 100) {
    player.kills++;
    player.score += pts;
    faceGrinTimer = 0.7;
    updateHUD();
}

function showOverlayBanner(title, subtitle, showNextBtn = false) {
    const ov = document.getElementById('game-overlay');
    const tEl = document.getElementById('overlay-title');
    const sEl = document.getElementById('overlay-sub');
    const nextBtn = document.getElementById('btn-next-level');
    if (!ov || !tEl || !sEl) return;
    tEl.textContent = title;
    sEl.textContent = subtitle;
    if (nextBtn) nextBtn.style.display = showNextBtn ? 'inline-block' : 'none';
    ov.classList.add('visible');
}

function hideOverlayBanner() {
    const ov = document.getElementById('game-overlay');
    if (ov) ov.classList.remove('visible');
}

window.addEventListener('keydown', (e) => {
    if (!isPlaying) return;
    const raw = e.key.toLowerCase();
    const k = raw === ' ' ? ' ' : raw;
    if (k === 'shift') keys.shift = true;
    else if (Object.prototype.hasOwnProperty.call(keys, k)) keys[k] = true;

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
    }

    if (player.state === 'dead' && k === 'r') {
        resetGame();
        return;
    }

    if (player.state === 'alive') {
        if (k === '1') selectWeapon(1);
        if (k === '2') selectWeapon(2);
        if (k === '3') selectWeapon(3);
        if (k === '4') selectWeapon(4);
        if (k === '5') selectWeapon(5);
        if (k === 'm') minimapVisible = !minimapVisible;
        if (k === ' ' || k === 'e' || k === 'f') {
            interact();
        }
    }
});

window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'shift') keys.shift = false;
    else if (Object.prototype.hasOwnProperty.call(keys, k)) keys[k] = false;
});

gameCanvas.addEventListener('click', () => {
    if (!isPlaying) return;
    if (player.state === 'dead') {
        resetGame();
        return;
    }
    if (!isPointerLocked && gameCanvas.requestPointerLock) {
        try { gameCanvas.requestPointerLock(); } catch (_) {}
    }
});

window.addEventListener('mousedown', (e) => {
    if (!isPlaying || e.button !== 0) return;
    if (e.target !== gameCanvas && !isPointerLocked) return;
    isMouseDown = true;
    if (player.state === 'dead') {
        resetGame();
        return;
    }
    if (player.state === 'alive' && typeof fireWeapon === 'function') {
        fireWeapon();
    }
});

window.addEventListener('mouseup', (e) => {
    if (e.button === 0) isMouseDown = false;
});

window.addEventListener('wheel', (e) => {
    if (!isPlaying || player.state !== 'alive') return;
    const owned = [1, 2, 3, 4, 5].filter(n => player.unlockedWeapons[n]);
    if (owned.length <= 1) return;
    const idx = owned.indexOf(player.currentWeapon);
    const nextIdx = (idx + (e.deltaY > 0 ? 1 : -1) + owned.length) % owned.length;
    selectWeapon(owned[nextIdx]);
}, { passive: true });

document.addEventListener('pointerlockchange', () => {
    isPointerLocked = (document.pointerLockElement === gameCanvas);
});

document.addEventListener('mousemove', (e) => {
    if (!isPlaying || !isPointerLocked || player.state !== 'alive') return;
    const sensMultiplier = parseFloat(document.getElementById('mouse-sens').value) / 10;
    rotatePlayer(e.movementX * 0.0028 * sensMultiplier);
});

function updateFOV() {
    const fovDeg = parseFloat(document.getElementById('fov').value) || 90;
    const radians = (fovDeg / 2) * (Math.PI / 180);
    const planeLen = Math.tan(radians);
    player.planeX = -player.dirY * planeLen;
    player.planeY = player.dirX * planeLen;
}

function updatePlayer(dt) {
    if (faceGrinTimer > 0) faceGrinTimer = Math.max(0, faceGrinTimer - dt);
    if (faceHurtTimer > 0) faceHurtTimer = Math.max(0, faceHurtTimer - dt);
    if (typeof updateDoors === 'function') updateDoors(dt);

    if (player.state !== 'alive') {
        isPlayerMoving = false;
        return;
    }

    // Hold-to-fire for continuous automatic weapons (Chaingun / Plasma) or slow re-fire
    if (isMouseDown && typeof fireWeapon === 'function') {
        if ((player.currentWeapon === 4 || player.currentWeapon === 5) && shootCooldown <= 0) {
            fireWeapon();
        }
    }

    // Keyboard turning (always available even without pointer lock!)
    const turnSpeed = 2.6 * dt;
    if (keys.arrowleft || keys.q) rotatePlayer(-turnSpeed);
    if (keys.arrowright || keys.e) rotatePlayer(turnSpeed);

    const baseSpeed = parseFloat(document.getElementById('move-speed').value) || 5;
    const sprintMult = keys.shift ? 1.55 : 1.0;
    const moveStep = baseSpeed * sprintMult * dt;

    let moveForward = 0;
    let moveStrafe = 0;
    if (keys.w || keys.arrowup) moveForward += 1;
    if (keys.s || keys.arrowdown) moveForward -= 1;
    if (keys.d) moveStrafe += 1;
    if (keys.a) moveStrafe -= 1;

    isPlayerMoving = (moveForward !== 0 || moveStrafe !== 0);
    if (isPlayerMoving) {
        const mag = Math.hypot(moveForward, moveStrafe) || 1;
        const f = moveForward / mag;
        const s = moveStrafe / mag;
        const perpX = -player.dirY;
        const perpY = player.dirX;

        const dx = (player.dirX * f + perpX * s) * moveStep;
        const dy = (player.dirY * f + perpY * s) * moveStep;

        if (typeof playWalkSFX === 'function') playWalkSFX(keys.shift);

        const pad = parseFloat(document.getElementById('hitbox-radius').value) || 0.2;
        if (isTilePassableForWalk(player.x + dx + (dx > 0 ? pad : -pad), player.y)) player.x += dx;
        if (isTilePassableForWalk(player.x, player.y + dy + (dy > 0 ? pad : -pad))) player.y += dy;
    }

    // Check proximity to Exit Portal (tile 34) -> trigger level win!
    const aheadX = Math.floor(player.x + player.dirX * 0.65);
    const aheadY = Math.floor(player.y + player.dirY * 0.65);
    const nearOffsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [ox, oy] of nearOffsets) {
        const tx = Math.floor(player.x) + ox;
        const ty = Math.floor(player.y) + oy;
        if (getTile(tx, ty) === 34) {
            const dist = Math.hypot(player.x - (tx + 0.5), player.y - (ty + 0.5));
            if (dist < 1.05) {
                triggerLevelComplete();
                break;
            }
        }
    }
    if (getTile(aheadX, aheadY) === 34 && Math.hypot(player.x - (aheadX + 0.5), player.y - (aheadY + 0.5)) < 1.15) {
        triggerLevelComplete();
    }
}

function triggerLevelComplete() {
    if (player.state !== 'alive') return;
    player.state = 'won';
    if (document.pointerLockElement === gameCanvas) document.exitPointerLock();
    if (typeof playLevelClearSFX === 'function') playLevelClearSFX();
    const totalKills = entities.filter(e => !e.isStatic && !e.isProjectile && !e.isItem).length + player.kills;
    const lvlName = typeof CAMPAIGN_LEVELS !== 'undefined' ? CAMPAIGN_LEVELS[currentLevelIndex]?.name : 'STAGE';
    showOverlayBanner(
        `${lvlName} CLEARED!`,
        `SCORE: ${player.score}  |  KILLS: ${player.kills}/${totalKills}`,
        true
    );
}

function interact() {
    for (const dist of [0.9, 1.45]) {
        const tx = Math.floor(player.x + player.dirX * dist);
        const ty = Math.floor(player.y + player.dirY * dist);
        const tile = getTile(tx, ty);
        if (tile === 19) {
            toggleDoor(tx, ty);
            return;
        }
        if (tile === 34) {
            triggerLevelComplete();
            return;
        }
    }
}

function damagePlayer(amount) {
    if (player.state !== 'alive') return;

    let hpDmg = amount;
    if (player.armor > 0) {
        const absorbed = Math.min(player.armor, Math.ceil(amount * 0.5));
        player.armor -= absorbed;
        hpDmg -= absorbed;
    }

    player.health = Math.max(0, player.health - hpDmg);
    faceHurtTimer = 0.45;
    if (typeof playPlayerHurtSFX === 'function') playPlayerHurtSFX();
    if (typeof triggerDamageFlash === 'function') triggerDamageFlash();
    if (typeof triggerScreenShake === 'function') triggerScreenShake(0.22, 8);

    if (player.health <= 0) {
        player.state = 'dead';
        if (document.pointerLockElement === gameCanvas) document.exitPointerLock();
        showOverlayBanner('YOU DIED', `SCORE: ${player.score}  |  PRESS R OR CLICK TO RETRY`, false);
    }
    updateHUD();
}

function resetGame(keepWeapons = false) {
    hideOverlayBanner();
    restoreMapSnapshot();
    player.health = player.maxHealth;
    player.armor = 25;
    player.ammo = 24;
    player.bullets = 60;
    player.cells = 40;
    player.kills = 0;
    if (!keepWeapons) {
        player.score = 0;
        player.unlockedWeapons = { 1: true, 2: true, 3: true, 4: false, 5: false };
        player.currentWeapon = 2;
    }
    player.state = 'alive';
    player.x = playerSpawn.x;
    player.y = playerSpawn.y;
    setPlayerFacing(playerSpawn.dirX ?? 1, playerSpawn.dirY ?? 0);
    if (typeof initWeapon === 'function') initWeapon();
    updateHUD();
}

function updateHUD() {
    const healthEl = document.getElementById('hud-health');
    const armorEl = document.getElementById('hud-armor');
    const ammoEl = document.getElementById('hud-ammo');
    const ammoLabel = document.getElementById('hud-ammo-label');
    const scoreEl = document.getElementById('hud-score');

    if (healthEl) healthEl.textContent = `${player.health}%`;
    if (armorEl) armorEl.textContent = `${player.armor}%`;
    if (scoreEl) scoreEl.textContent = `${player.score}`;

    if (ammoEl && ammoLabel) {
        const names = { 1: 'KNIFE', 2: 'BULLETS', 3: 'SHELLS', 4: 'CHAINGUN', 5: 'CELLS' };
        ammoLabel.textContent = names[player.currentWeapon] || 'AMMO';
        if (player.currentWeapon === 1) ammoEl.textContent = 'INF';
        else if (player.currentWeapon === 2 || player.currentWeapon === 4) ammoEl.textContent = String(player.bullets);
        else if (player.currentWeapon === 3) ammoEl.textContent = String(player.ammo);
        else ammoEl.textContent = String(player.cells);
    }

    // Weapon slots highlight
    for (let i = 1; i <= 5; i++) {
        const slot = document.getElementById(`wslot-${i}`);
        if (!slot) continue;
        slot.classList.toggle('active', player.currentWeapon === i);
        slot.classList.toggle('locked', !player.unlockedWeapons[i]);
    }

    drawDoomFace();
}

function drawDoomFace() {
    const faceCanvas = document.getElementById('face-canvas');
    if (!faceCanvas) return;
    const ctx = faceCanvas.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);

    // Steel backing
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(0, 0, 64, 64);

    // Hair & neck
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(14, 10, 36, 12);
    ctx.fillStyle = '#d48d72';
    ctx.fillRect(22, 48, 20, 14);

    // Face skin
    ctx.fillStyle = '#f1b499';
    ctx.fillRect(15, 16, 34, 34);
    ctx.fillStyle = '#e09a7e';
    ctx.fillRect(15, 42, 34, 8);

    // Brows
    ctx.fillStyle = '#3d2514';
    ctx.fillRect(19, 22, 10, 3);
    ctx.fillRect(35, 22, 10, 3);

    if (player.state === 'dead' || player.health <= 0) {
        ctx.fillStyle = '#111';
        ctx.fillRect(20, 26, 8, 7);
        ctx.fillRect(36, 26, 8, 7);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(24, 39, 16, 8);
        return;
    }

    // Eyes & pupils
    ctx.fillStyle = '#fff';
    ctx.fillRect(19, 26, 9, 7);
    ctx.fillRect(36, 26, 9, 7);

    const lookX = (Math.floor(Date.now() / 1100) % 3) - 1;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(22 + lookX * 2, 27, 4, 5);
    ctx.fillRect(39 + lookX * 2, 27, 4, 5);

    // Mouth expression
    if (faceGrinTimer > 0) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(23, 39, 18, 5);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(23, 39, 18, 1);
    } else if (faceHurtTimer > 0) {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(24, 38, 16, 7);
        ctx.fillStyle = '#fff';
        ctx.fillRect(25, 38, 14, 2);
    } else {
        ctx.fillStyle = '#3f2018';
        ctx.fillRect(25, 41, 14, 3);
    }

    // Damage bruises / blood overlays
    if (player.health < 75) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(16, 17, 7, 5);
        ctx.fillRect(42, 34, 6, 4);
    }
    if (player.health < 45) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(39, 25, 8, 8);
        ctx.fillRect(22, 43, 5, 7);
    }
    if (player.health < 25) {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(16, 28, 7, 14);
        ctx.fillRect(28, 16, 6, 8);
    }
}
