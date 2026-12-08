// weapon.js
// Crisp pixel-art weapons (1: Knife, 2: Pistol, 3: Shotgun, 4: Chaingun, 5: Plasma Rifle) + HUD FX

const weaponCanvas = document.createElement('canvas');
weaponCanvas.width = 96;
weaponCanvas.height = 96;
const weaponCtx = weaponCanvas.getContext('2d');

let weaponBobTimer = 0;
let weaponBobWeight = 0;
let isShooting = false;
let shootAnimTimer = 0;
let shootCooldown = 0;
let chaingunSpinFrame = 0;

// Screen juice & feedback timers
let screenShakeTime = 0;
let screenShakeMag = 0;
let hitmarkerTimer = 0;
let hitmarkerKill = false;
let damageFlashTimer = 0;
let pickupFlashTimer = 0;

function triggerScreenShake(duration, mag) {
    screenShakeTime = Math.max(screenShakeTime, duration);
    screenShakeMag = Math.max(screenShakeMag, mag);
}

function triggerHitmarker(isKill = false) {
    hitmarkerTimer = isKill ? 0.25 : 0.16;
    hitmarkerKill = isKill;
}

function triggerDamageFlash() {
    damageFlashTimer = 0.28;
}

function triggerPickupFlash() {
    pickupFlashTimer = 0.2;
}

function pxFill(x, y, w, h, color) {
    weaponCtx.fillStyle = color;
    weaponCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function initWeapon() {
    weaponCtx.clearRect(0, 0, 96, 96);
    const wId = typeof player !== 'undefined' ? player.currentWeapon : 2;

    if (wId === 1) {
        // 1: Serrated Combat Knife
        // Blade
        for (let i = 0; i < 42; i++) {
            const x = 68 - i * 0.52;
            const y = 26 + i * 0.85;
            const width = i < 10 ? 3 + i * 0.7 : 10;
            pxFill(x, y, width, 2, '#9ca3af');
            pxFill(x, y, 2, 2, '#f3f4f6'); // Sharp edge glint
            if (i > 4 && i < 14) pxFill(x + 2, y, 2, 2, '#b91c1c'); // Crimson tip stain
            if (i % 4 === 0 && i > 14 && i < 36) pxFill(x + width - 1, y, 2, 1, '#374151'); // Serration
        }
        // Crossguard
        pxFill(34, 62, 24, 5, '#4b5563');
        pxFill(34, 62, 24, 1, '#9ca3af');
        // Leather grip & gloved hand
        pxFill(39, 67, 13, 18, '#5c3a21');
        pxFill(41, 69, 9, 14, '#7c5333');
        pxFill(35, 73, 22, 23, '#365314');
        pxFill(38, 75, 16, 18, '#4d7c0f');
        pxFill(40, 77, 12, 4, '#65a30d');
    } else if (wId === 2) {
        // 2: 9mm Combat Pistol (centered/angled FPS stance)
        // Slide top & body
        pxFill(40, 42, 16, 28, '#1f2937');
        pxFill(41, 42, 14, 24, '#374151');
        pxFill(42, 42, 4, 24, '#9ca3af'); // Brushed steel edge
        pxFill(46, 40, 4, 3, '#111827'); // Rear/front sight
        pxFill(44, 44, 8, 4, '#030712'); // Barrel bore
        pxFill(47, 45, 2, 2, '#4b5563');
        // Receiver & slide grooves
        pxFill(39, 54, 18, 12, '#27272a');
        for (let y = 56; y < 65; y += 2) pxFill(40, y, 16, 1, '#52525b');
        // Double-handed glove grip
        pxFill(34, 66, 28, 30, '#365314');
        pxFill(37, 67, 22, 26, '#4d7c0f');
        pxFill(40, 68, 16, 6, '#65a30d'); // Knuckles
        pxFill(38, 77, 20, 3, '#27272a');
    } else if (wId === 3) {
        // 3: Heavy Pump / Double-Barrel Shotgun
        // Twin blued steel barrels converging toward center
        for (let i = 0; i < 48; i++) {
            const prog = i / 48;
            const y = 38 + i * 1.15;
            const xLeft = 36 + prog * 14;
            const xRight = 47 + prog * 17;
            const wBar = 9 + prog * 5;
            pxFill(xLeft, y, wBar, 2, '#1f2937');
            pxFill(xLeft + 1, y, 3, 2, '#6b7280');
            pxFill(xRight, y, wBar, 2, '#1f2937');
            pxFill(xRight + 1, y, 3, 2, '#6b7280');
        }
        // Center rib + iron bead
        pxFill(45, 36, 3, 2, '#e5e7eb');
        pxFill(38, 38, 6, 3, '#030712');
        pxFill(49, 38, 6, 3, '#030712');
        // Walnut pump forend & grip
        pxFill(44, 64, 24, 16, '#78350f');
        pxFill(46, 66, 18, 12, '#92400e');
        for (let ry = 67; ry < 77; ry += 3) pxFill(46, ry, 18, 1, '#451a03');
        // Glove
        pxFill(48, 74, 28, 22, '#365314');
        pxFill(51, 76, 20, 18, '#4d7c0f');
        pxFill(53, 78, 14, 5, '#65a30d');
    } else if (wId === 4) {
        // 4: Rotary Chaingun (6-barrel minigun)
        pxFill(28, 46, 40, 50, '#18181b');
        pxFill(30, 48, 36, 46, '#27272a');
        const shift = (chaingunSpinFrame % 2) * 3;
        // Rotary barrels
        for (let b = 0; b < 5; b++) {
            const bx = 31 + b * 7 + (shift % 3);
            pxFill(bx, 32, 5, 34, '#52525b');
            pxFill(bx + 1, 32, 2, 34, '#a1a1aa');
            pxFill(bx, 32, 5, 2, '#09090b');
        }
        // Cooling collar & brass receiver trim
        pxFill(27, 45, 42, 6, '#3f3f46');
        pxFill(27, 46, 42, 2, '#d4d4d8');
        pxFill(28, 64, 40, 10, '#a16207');
        pxFill(32, 66, 32, 6, '#eab308');
        // Ammo feed belt hint
        pxFill(20, 74, 12, 16, '#854d0e');
        pxFill(22, 76, 8, 3, '#facc15');
        pxFill(22, 81, 8, 3, '#facc15');
        pxFill(22, 86, 8, 3, '#facc15');
    } else if (wId === 5) {
        // 5: Plasma Rifle (Glowing cyan energy core + cooling fins)
        pxFill(30, 44, 36, 52, '#0f172a');
        pxFill(32, 46, 32, 48, '#1e293b');
        // Glowing plasma coil chamber
        pxFill(38, 38, 20, 26, '#0284c7');
        for (let cy = 40; cy < 62; cy += 4) {
            pxFill(39, cy, 18, 2, '#38bdf8');
            pxFill(42, cy, 12, 1, '#e0f2fe');
        }
        // Cooling side fins
        pxFill(26, 50, 7, 28, '#475569');
        pxFill(63, 50, 7, 28, '#475569');
        pxFill(27, 52, 4, 24, '#94a3b8');
        pxFill(65, 52, 4, 24, '#94a3b8');
        // Emitter barrel
        pxFill(42, 30, 12, 10, '#334155');
        pxFill(44, 30, 8, 6, '#06b6d4');
        pxFill(46, 31, 4, 3, '#cffafe');
    }
}

initWeapon();

function drawMuzzleStar(ctx, cx, cy, outerR, innerR, colorOuter, colorInner) {
    ctx.save();
    ctx.fillStyle = colorOuter;
    ctx.beginPath();
    const spikes = 7;
    const rot = Math.random() * Math.PI;
    for (let i = 0; i < spikes * 2; i++) {
        const r = (i % 2 === 0 ? outerR : innerR) * (0.85 + Math.random() * 0.3);
        const a = rot + (i * Math.PI) / spikes;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colorInner;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawWeapon(ctx, screenWidth, screenHeight, dt, isMoving) {
    if (shootCooldown > 0) shootCooldown = Math.max(0, shootCooldown - dt);

    // Smooth walking bob
    if (isMoving && !isShooting) {
        weaponBobTimer += dt * (keys && keys.shift ? 13 : 9);
        weaponBobWeight = Math.min(1, weaponBobWeight + dt * 8);
    } else {
        weaponBobWeight = Math.max(0, weaponBobWeight - dt * 8);
    }

    const bobX = Math.cos(weaponBobTimer * 0.5) * 9 * weaponBobWeight;
    const bobY = Math.abs(Math.sin(weaponBobTimer)) * 10 * weaponBobWeight;

    let recoilY = 0;
    let recoilX = 0;
    const wId = typeof player !== 'undefined' ? player.currentWeapon : 2;
    const animDur = wId === 3 ? 0.38 : wId === 4 ? 0.1 : wId === 5 ? 0.16 : wId === 1 ? 0.24 : 0.2;

    if (isShooting) {
        shootAnimTimer += dt;
        const t = shootAnimTimer / animDur;

        // Muzzle flash during first 0.08s (not for knife)
        if (shootAnimTimer < 0.08 && wId !== 1) {
            const fx = wId === 3 ? screenWidth * 0.53 : screenWidth * 0.5;
            const fy = screenHeight - 175 + bobY;
            if (wId === 5) {
                drawMuzzleStar(ctx, fx, fy - 12, 54, 22, 'rgba(34, 211, 238, 0.85)', 'rgba(236, 254, 255, 0.95)');
            } else {
                const sz = wId === 3 ? 72 : wId === 4 ? 52 : 44;
                drawMuzzleStar(ctx, fx, fy, sz, sz * 0.42, 'rgba(255, 165, 20, 0.9)', 'rgba(255, 255, 210, 0.95)');
            }
        }

        if (t < 0.3) {
            const p = t / 0.3;
            if (wId === 1) {
                recoilX = -p * 42;
                recoilY = -p * 26;
            } else {
                const kick = wId === 3 ? 48 : wId === 4 ? 14 : 26;
                recoilY = p * kick;
                recoilX = p * (kick * 0.22);
            }
        } else if (t < 1.0) {
            const p = (t - 0.3) / 0.7;
            if (wId === 1) {
                recoilX = -42 * (1 - p);
                recoilY = -26 * (1 - p);
            } else {
                const kick = wId === 3 ? 48 : wId === 4 ? 14 : 26;
                recoilY = kick * (1 - p);
                recoilX = (kick * 0.22) * (1 - p);
            }
        } else {
            isShooting = false;
            shootAnimTimer = 0;
        }
    }

    const size = Math.floor(screenHeight * 0.68);
    const baseAnchorX = wId === 3 ? (screenWidth * 0.5 - size * 0.44) : (screenWidth * 0.5 - size * 0.5);
    const drawX = Math.round(baseAnchorX + bobX + recoilX);
    const drawY = Math.round(screenHeight - size + 6 + bobY + recoilY);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(weaponCanvas, drawX, drawY, size, size);

    // Hitmarker overlay
    if (hitmarkerTimer > 0) {
        hitmarkerTimer = Math.max(0, hitmarkerTimer - dt);
        const cx = screenWidth / 2;
        const cy = screenHeight / 2;
        ctx.save();
        ctx.strokeStyle = hitmarkerKill ? '#ff2a2a' : '#ffffff';
        ctx.lineWidth = hitmarkerKill ? 3 : 2;
        const g = 5, l = hitmarkerKill ? 14 : 10;
        ctx.beginPath();
        ctx.moveTo(cx - g - l, cy - g - l); ctx.lineTo(cx - g, cy - g);
        ctx.moveTo(cx + g + l, cy - g - l); ctx.lineTo(cx + g, cy - g);
        ctx.moveTo(cx - g - l, cy + g + l); ctx.lineTo(cx - g, cy + g);
        ctx.moveTo(cx + g + l, cy + g + l); ctx.lineTo(cx + g, cy + g);
        ctx.stroke();
        ctx.restore();
    }

    // Damage / pickup screen flash
    if (damageFlashTimer > 0) {
        damageFlashTimer = Math.max(0, damageFlashTimer - dt);
        ctx.fillStyle = `rgba(220, 15, 15, ${(damageFlashTimer / 0.28) * 0.42})`;
        ctx.fillRect(0, 0, screenWidth, screenHeight);
    }
    if (pickupFlashTimer > 0) {
        pickupFlashTimer = Math.max(0, pickupFlashTimer - dt);
        ctx.fillStyle = `rgba(255, 220, 80, ${(pickupFlashTimer / 0.2) * 0.22})`;
        ctx.fillRect(0, 0, screenWidth, screenHeight);
    }
}
