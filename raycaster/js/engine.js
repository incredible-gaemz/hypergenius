// engine.js
// Upgraded 2.5D Raycasting Engine: Skybox, Split Sliding Doors, Dynamic Lighting, Multi-Pellet Weapons, 3D Particles, & Minimap

const SCREEN_WIDTH = 640;
const SCREEN_HEIGHT = 400;
const gameCtx = gameCanvas.getContext('2d', { willReadFrequently: true });

const imageData = gameCtx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
const buffer = new Uint32Array(imageData.data.buffer);
const ZBuffer = new Float64Array(SCREEN_WIDTH);

let dynamicLightBoost = 0;

function hexToABGR(hex) {
    const r = parseInt(hex.substring(1, 3), 16) || 0;
    const g = parseInt(hex.substring(3, 5), 16) || 0;
    const b = parseInt(hex.substring(5, 7), 16) || 0;
    return (255 << 24) | (b << 16) | (g << 8) | r;
}

function shadeABGR(color, mult) {
    if (mult >= 0.995) return color;
    const r = Math.min(255, ((color & 0xFF) * mult) | 0);
    const g = Math.min(255, (((color >> 8) & 0xFF) * mult) | 0);
    const b = Math.min(255, (((color >> 16) & 0xFF) * mult) | 0);
    return (255 << 24) | (b << 16) | (g << 8) | r;
}

// Precompute colorful retro sunset / hellscape sky strip (256x200)
const SKY_W = 512;
const SKY_H = SCREEN_HEIGHT / 2;
const skyStrip = new Uint32Array(SKY_W * SKY_H);
(function buildSkyStrip() {
    for (let y = 0; y < SKY_H; y++) {
        const t = y / SKY_H;
        const rBase = Math.floor(18 + t * t * 145);
        const gBase = Math.floor(10 + t * t * 48);
        const bBase = Math.floor(38 + (1 - t) * 28 + t * 20);
        for (let x = 0; x < SKY_W; x++) {
            let r = rBase, g = gBase, b = bBase;
            // Distant pixel mountain silhouettes near horizon
            const ridge = 148 + Math.sin(x * 0.035) * 18 + Math.cos(x * 0.09) * 10 + Math.sin(x * 0.21) * 5;
            if (y > ridge) {
                r = Math.floor(rBase * 0.35);
                g = Math.floor(gBase * 0.35);
                b = Math.floor(bBase * 0.45);
            } else if (y < 120) {
                // Stars
                const star = ((x * 73856093) ^ (y * 19349663)) >>> 0;
                if (star % 197 === 0) { r = 240; g = 235; b = 220; }
                else if (star % 313 === 0) { r = 175; g = 190; b = 230; }
            }
            skyStrip[y * SKY_W + x] = (255 << 24) | (b << 16) | (g << 8) | r;
        }
    }
})();

function renderFrame() {
    const dt = window.currentDt || 0.016;
    updateDynamicTextures(performance.now(), false);

    if (dynamicLightBoost > 0) dynamicLightBoost = Math.max(0, dynamicLightBoost - dt * 4.5);

    const floorColorHex = document.getElementById('color-floor').value;
    const ceilColorHex = document.getElementById('color-ceiling').value;
    const maxDist = parseFloat(document.getElementById('render-dist').value) || 20;
    const fogIntensity = parseFloat(document.getElementById('fog-intensity').value) || 1.0;

    const useTexFloor = document.getElementById('use-tex-floor').checked;
    const useTexCeil = document.getElementById('use-tex-ceil').checked;
    const skyMode = !!document.getElementById('sky-toggle')?.checked;
    const texFloorId = parseInt(document.getElementById('tex-floor-select').value, 10) || 8;
    const texCeilId = parseInt(document.getElementById('tex-ceil-select').value, 10) || 7;
    const ceilHeight = parseFloat(document.getElementById('ceil-height').value) || 1.0;

    const ceilColor = hexToABGR(ceilColorHex);
    const floorColor = hexToABGR(floorColorHex);
    const texFloor = textures[texFloorId] || textures[1];
    const texCeil = textures[texCeilId] || textures[1];

    const halfH = SCREEN_HEIGHT >> 1;
    const rayDirX0 = player.dirX - player.planeX;
    const rayDirY0 = player.dirY - player.planeY;
    const rayDirX1 = player.dirX + player.planeX;
    const rayDirY1 = player.dirY + player.planeY;

    // 1. Floor & Ceiling (or Skybox top half)
    if (skyMode) {
        const playerAngle = Math.atan2(player.dirY, player.dirX);
        for (let x = 0; x < SCREEN_WIDTH; x++) {
            const camX = (2 * x / SCREEN_WIDTH) - 1;
            const colAng = playerAngle + Math.atan2(camX * Math.hypot(player.planeX, player.planeY), 1);
            let skyU = Math.floor(((colAng / (Math.PI * 2)) % 1 + 1) * SKY_W) % SKY_W;
            for (let y = 0; y < halfH + 1; y++) {
                buffer[y * SCREEN_WIDTH + x] = skyStrip[y * SKY_W + skyU];
            }
        }
    }

    for (let y = halfH + 1; y < SCREEN_HEIGHT; y++) {
        const p = y - halfH;
        const posZ = 0.5 * SCREEN_HEIGHT * ceilHeight;
        const rowDistance = posZ / p;

        const floorStepX = rowDistance * (rayDirX1 - rayDirX0) / SCREEN_WIDTH;
        const floorStepY = rowDistance * (rayDirY1 - rayDirY0) / SCREEN_WIDTH;
        let floorX = player.x + rowDistance * rayDirX0;
        let floorY = player.y + rowDistance * rayDirY0;

        const distRatio = Math.max(0, 1.0 - (rowDistance / maxDist) * fogIntensity);
        let shade = distRatio * distRatio;
        if (dynamicLightBoost > 0 && rowDistance < 7) {
            shade = Math.min(1.15, shade + dynamicLightBoost * (1 - rowDistance / 7) * 0.45);
        }

        const ceilY = SCREEN_HEIGHT - y - 1;
        for (let x = 0; x < SCREEN_WIDTH; x++) {
            const tx = Math.floor(TEX_WIDTH * (floorX - Math.floor(floorX))) & 63;
            const ty = Math.floor(TEX_HEIGHT * (floorY - Math.floor(floorY))) & 63;
            floorX += floorStepX;
            floorY += floorStepY;

            const texIdx = (ty << 6) + tx;
            const cFloor = useTexFloor ? texFloor[texIdx] : floorColor;
            buffer[y * SCREEN_WIDTH + x] = shadeABGR(cFloor, shade);

            if (!skyMode) {
                const cCeil = useTexCeil ? texCeil[texIdx] : ceilColor;
                buffer[ceilY * SCREEN_WIDTH + x] = shadeABGR(cCeil, shade);
            }
        }
    }
    // Horizon seam line
    if (!skyMode) {
        const horizonColor = 0xFF0A0A0D;
        for (let x = 0; x < SCREEN_WIDTH; x++) buffer[halfH * SCREEN_WIDTH + x] = horizonColor;
    }

    // 2. Raycasting Walls & Split Sliding Doors
    for (let x = 0; x < SCREEN_WIDTH; x++) {
        const cameraX = 2 * x / SCREEN_WIDTH - 1;
        const rayDirX = player.dirX + player.planeX * cameraX;
        const rayDirY = player.dirY + player.planeY * cameraX;

        let mapX = Math.floor(player.x);
        let mapY = Math.floor(player.y);

        const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
        const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

        let stepX, sideDistX;
        let stepY, sideDistY;

        if (rayDirX < 0) {
            stepX = -1;
            sideDistX = (player.x - mapX) * deltaDistX;
        } else {
            stepX = 1;
            sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
        }
        if (rayDirY < 0) {
            stepY = -1;
            sideDistY = (player.y - mapY) * deltaDistY;
        } else {
            stepY = 1;
            sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
        }

        let hit = 0;
        let side = 0;
        let hitType = 0;
        let perpWallDist = maxDist;
        let hitWallX = 0;
        let doorOpenOffset = 0;
        let distTraveled = 0;

        while (hit === 0 && distTraveled < maxDist) {
            if (sideDistX < sideDistY) {
                sideDistX += deltaDistX;
                mapX += stepX;
                side = 0;
                distTraveled = sideDistX;
            } else {
                sideDistY += deltaDistY;
                mapY += stepY;
                side = 1;
                distTraveled = sideDistY;
            }

            if (mapX < 0 || mapX >= MAP_SIZE || mapY < 0 || mapY >= MAP_SIZE) {
                hit = 1;
                hitType = 1;
                break;
            }

            hitType = mapGrid[mapY * MAP_SIZE + mapX];
            if (hitType > 0) {
                const dist = side === 0
                    ? (mapX - player.x + (1 - stepX) / 2) / rayDirX
                    : (mapY - player.y + (1 - stepY) / 2) / rayDirY;

                if (hitType === 19) {
                    const openAmt = typeof getDoorOpenAmount === 'function' ? getDoorOpenAmount(mapX, mapY) : 0;
                    if (openAmt > 0.01) {
                        let wx = side === 0 ? player.y + dist * rayDirY : player.x + dist * rayDirX;
                        wx -= Math.floor(wx);
                        // Center gap opens smoothly outward from middle!
                        if (Math.abs(wx - 0.5) * 2 < openAmt) {
                            continue; // Ray passes through open doorway!
                        }
                        doorOpenOffset = openAmt;
                        hitWallX = wx;
                        perpWallDist = dist;
                        hit = 1;
                    } else {
                        perpWallDist = dist;
                        hit = 1;
                    }
                } else {
                    perpWallDist = dist;
                    hit = 1;
                }
            }
        }

        if (hit === 1 && perpWallDist > 0.01) {
            ZBuffer[x] = perpWallDist;

            const lineHeight = Math.floor(SCREEN_HEIGHT / perpWallDist);
            const heightOffset = Math.floor((ceilHeight - 1.0) * (SCREEN_HEIGHT / perpWallDist) * 0.5);

            const drawStart = -lineHeight / 2 + halfH - heightOffset;
            const drawEnd = lineHeight / 2 + halfH + heightOffset;
            const renderStart = Math.max(0, Math.floor(drawStart));
            const renderEnd = Math.min(SCREEN_HEIGHT - 1, Math.floor(drawEnd));

            const tex = textures[hitType] || textures[1];

            let wallX = hitWallX;
            if (!wallX) {
                wallX = side === 0 ? player.y + perpWallDist * rayDirY : player.x + perpWallDist * rayDirX;
                wallX -= Math.floor(wallX);
            }

            // Shift texture outward as split door parts open
            if (hitType === 19 && doorOpenOffset > 0) {
                if (wallX < 0.5) wallX = wallX + doorOpenOffset * 0.5;
                else wallX = wallX - doorOpenOffset * 0.5;
                wallX = Math.max(0, Math.min(0.999, wallX));
            }

            let texX = Math.floor(wallX * TEX_WIDTH) & 63;
            if (side === 0 && rayDirX > 0) texX = TEX_WIDTH - texX - 1;
            if (side === 1 && rayDirY < 0) texX = TEX_WIDTH - texX - 1;

            const wallSpan = Math.max(1, lineHeight + heightOffset * 2);
            const step = TEX_HEIGHT / wallSpan;
            let texPos = (renderStart - halfH + wallSpan / 2) * step;

            let shade = side === 1 ? 0.72 : 1.0;
            const distRatio = Math.max(0, 1.0 - (perpWallDist / maxDist) * fogIntensity);
            shade *= distRatio * distRatio;

            if (dynamicLightBoost > 0 && perpWallDist < 7) {
                shade = Math.min(1.15, shade + dynamicLightBoost * (1 - perpWallDist / 7) * 0.45);
            }

            // Exit Portal (34) glows brightly in dark areas!
            if (hitType === 34) shade = Math.max(shade, 0.75);

            for (let y = renderStart; y <= renderEnd; y++) {
                const texY = Math.floor(texPos) & 63;
                texPos += step;

                const ao = (texY <= 1 || texY >= 62) ? 0.74 : 1.0;
                const col = tex[(texY << 6) + texX];
                buffer[y * SCREEN_WIDTH + x] = shadeABGR(col, shade * ao);
            }
        } else {
            ZBuffer[x] = maxDist;
        }
    }

    // 3. Z-Buffered Sprites + Contact Shadows + Hit Flash
    const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
    if (typeof entities !== 'undefined' && entities.length > 0) {
        const order = entities
            .map((e, idx) => ({ idx, distSq: (player.x - e.x) ** 2 + (player.y - e.y) ** 2 }))
            .sort((a, b) => b.distSq - a.distSq);

        for (const entry of order) {
            const entity = entities[entry.idx];
            const tex = textures[entity.getTextureId()] || textures[9];

            const sx = entity.x - player.x;
            const sy = entity.y - player.y;
            const transformX = invDet * (player.dirY * sx - player.dirX * sy);
            const transformY = invDet * (-player.planeY * sx + player.planeX * sy);
            if (transformY <= 0.12) continue;

            const screenX = Math.floor((SCREEN_WIDTH / 2) * (1 + transformX / transformY));
            const baseScale = entity.isExplosion ? (0.85 + entity.animTimer * 1.4) : (entity.isProjectile ? 0.55 : 1.0);
            const spriteHeight = Math.abs(Math.floor((SCREEN_HEIGHT / transformY) * baseScale));
            const spriteWidth = spriteHeight;

            // Gentle hover/bob offset for floating eyes & pickups
            let vOffset = 0;
            if (entity.type === EntityTypes.EYE && entity.state !== 'dead') {
                vOffset = Math.floor(Math.sin(entity.animTimer * 4 + entity.bobPhase) * (spriteHeight * 0.08));
            } else if (entity.isItem) {
                vOffset = Math.floor(Math.sin(entity.animTimer * 3.5 + entity.bobPhase) * (spriteHeight * 0.04));
            }

            const drawStartY = Math.max(0, Math.floor(-spriteHeight / 2 + halfH + vOffset));
            const drawEndY = Math.min(SCREEN_HEIGHT - 1, Math.floor(spriteHeight / 2 + halfH + vOffset));
            const drawStartX = Math.max(0, Math.floor(-spriteWidth / 2 + screenX));
            const drawEndX = Math.min(SCREEN_WIDTH - 1, Math.floor(spriteWidth / 2 + screenX));

            const distRatio = Math.max(0, 1.0 - (transformY / maxDist) * fogIntensity);
            let shade = distRatio * distRatio;
            if (entity.isProjectile || entity.isExplosion) shade = Math.max(0.85, shade);

            const isFlashing = entity.hitFlashTimer > 0;

            // Draw floor shadow right below alive entities
            if (!entity.isProjectile && !entity.isExplosion && entity.state !== 'dead') {
                const shadowY = Math.min(SCREEN_HEIGHT - 1, Math.floor(spriteHeight * 0.45 + halfH));
                const shadowSpan = Math.max(2, Math.floor(spriteWidth * 0.34));
                const shStart = Math.max(0, screenX - shadowSpan);
                const shEnd = Math.min(SCREEN_WIDTH - 1, screenX + shadowSpan);
                for (let sxCol = shStart; sxCol <= shEnd; sxCol++) {
                    if (transformY < ZBuffer[sxCol]) {
                        for (let syRow = shadowY - 1; syRow <= Math.min(SCREEN_HEIGHT - 1, shadowY + 1); syRow++) {
                            if (syRow >= 0) buffer[syRow * SCREEN_WIDTH + sxCol] = shadeABGR(buffer[syRow * SCREEN_WIDTH + sxCol], 0.55);
                        }
                    }
                }
            }

            for (let stripe = drawStartX; stripe < drawEndX; stripe++) {
                if (transformY >= ZBuffer[stripe]) continue;
                const texX = Math.floor((stripe - (-spriteWidth / 2 + screenX)) * TEX_WIDTH / spriteWidth) & 63;

                for (let y = drawStartY; y < drawEndY; y++) {
                    const d = (y - vOffset) * 256 - SCREEN_HEIGHT * 128 + spriteHeight * 128;
                    const texY = Math.floor(((d * TEX_HEIGHT) / spriteHeight) / 256) & 63;
                    const color = tex[(texY << 6) + texX];
                    if (color !== MAGENTA) {
                        buffer[y * SCREEN_WIDTH + stripe] = isFlashing ? 0xFFFFFFFF : shadeABGR(color, shade);
                    }
                }
            }
        }
    }

    // 4. Z-Buffered 3D Particles
    if (typeof particles !== 'undefined' && particles.length > 0) {
        for (const p of particles) {
            const sx = p.x - player.x;
            const sy = p.y - player.y;
            const transformX = invDet * (player.dirY * sx - player.dirX * sy);
            const transformY = invDet * (-player.planeY * sx + player.planeX * sy);
            if (transformY <= 0.15) continue;

            const screenX = Math.floor((SCREEN_WIDTH / 2) * (1 + transformX / transformY));
            const screenY = Math.floor(halfH - (p.z * SCREEN_HEIGHT) / transformY);
            const sz = Math.max(1, Math.min(8, Math.floor((p.size * 2.2) / transformY)));

            for (let py = screenY - sz; py <= screenY + sz; py++) {
                if (py < 0 || py >= SCREEN_HEIGHT) continue;
                for (let px = screenX - sz; px <= screenX + sz; px++) {
                    if (px < 0 || px >= SCREEN_WIDTH) continue;
                    if (transformY < ZBuffer[px]) {
                        buffer[py * SCREEN_WIDTH + px] = p.color;
                    }
                }
            }
        }
    }

    // Present 3D buffer (with optional screen shake)
    let shakeX = 0, shakeY = 0;
    if (typeof screenShakeTime !== 'undefined' && screenShakeTime > 0) {
        screenShakeTime = Math.max(0, screenShakeTime - dt);
        const s = screenShakeMag * (screenShakeTime / 0.3);
        shakeX = Math.round((Math.random() - 0.5) * s);
        shakeY = Math.round((Math.random() - 0.5) * s);
    }
    gameCtx.putImageData(imageData, shakeX, shakeY);

    // 5. Weapon & HUD FX Overlay
    if (typeof drawWeapon === 'function') {
        drawWeapon(gameCtx, SCREEN_WIDTH, SCREEN_HEIGHT, dt, isPlayerMoving);
    }

    // 6. Minimap & Context Prompt
    if (minimapVisible) drawMinimap(gameCtx);
    drawContextPrompt(gameCtx);
}

function drawMinimap(ctx) {
    const scale = Math.max(3, Math.floor(110 / MAP_SIZE));
    const mw = MAP_SIZE * scale;
    const ox = SCREEN_WIDTH - mw - 10;
    const oy = 10;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(ox - 2, oy - 2, mw + 4, mw + 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox - 2, oy - 2, mw + 4, mw + 4);

    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            const tile = mapGrid[y * MAP_SIZE + x];
            if (tile === 0) continue;
            ctx.fillStyle = tile === 34 ? '#22d3ee' : tile === 19 ? '#facc15' : '#64748b';
            ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
        }
    }

    for (const e of entities) {
        if (e.state === 'dead' || e.isProjectile || e.isExplosion) continue;
        ctx.fillStyle = e.isItem ? '#4ade80' : e.type === EntityTypes.BARREL ? '#a3e635' : '#ef4444';
        ctx.fillRect(ox + e.x * scale - 1, oy + e.y * scale - 1, 3, 3);
    }

    const px = ox + player.x * scale;
    const py = oy + player.y * scale;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (player.dirX - player.planeX * 0.6) * scale * 3.5, py + (player.dirY - player.planeY * 0.6) * scale * 3.5);
    ctx.moveTo(px, py);
    ctx.lineTo(px + (player.dirX + player.planeX * 0.6) * scale * 3.5, py + (player.dirY + player.planeY * 0.6) * scale * 3.5);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(px - 2, py - 2, 4, 4);
    ctx.restore();
}

function drawContextPrompt(ctx) {
    let promptText = '';
    for (const dist of [0.9, 1.4]) {
        const tx = Math.floor(player.x + player.dirX * dist);
        const ty = Math.floor(player.y + player.dirY * dist);
        const t = getTile(tx, ty);
        if (t === 19) {
            promptText = 'SPACE / E : OPEN DOOR';
            break;
        }
        if (t === 34) {
            promptText = 'APPROACH / SPACE : EXIT LEVEL';
            break;
        }
    }
    if (!promptText && !isPointerLocked && player.state === 'alive') {
        promptText = 'CLICK TO LOCK MOUSE  |  WASD MOVE  |  ARROWS TURN';
    }
    if (!promptText) return;

    ctx.save();
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    const tw = ctx.measureText(promptText).width + 16;
    const px = 12;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(px, 10, tw, 22);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(px, 10, tw, 22);
    ctx.fillStyle = '#fde047';
    ctx.fillText(promptText, px + 8, 25);
    ctx.restore();
}

function castHitscanRay(spreadOffset = 0, maxRange = 22) {
    const camX = spreadOffset;
    const rdx = player.dirX + player.planeX * camX;
    const rdy = player.dirY + player.planeY * camX;
    const len = Math.hypot(rdx, rdy) || 1;
    const ndx = rdx / len, ndy = rdy / len;

    // Check distance to closest solid wall along ray
    let wallDist = maxRange;
    const stepSize = 0.08;
    for (let d = 0.2; d < maxRange; d += stepSize) {
        const rx = player.x + ndx * d;
        const ry = player.y + ndy * d;
        if (!isTilePassableForWalk(rx, ry)) {
            wallDist = d;
            spawnParticles(rx - ndx * 0.1, ry - ndy * 0.1, 0, 0xFF40D0FF, 4, 2.0, 0.22);
            break;
        }
    }

    // Check entity intersection along ray
    let hitEntity = null;
    let bestT = wallDist;
    for (let i = 0; i < entities.length; i++) {
        const e = entities[i];
        if (e.state === 'dead' || e.isItem || e.isProjectile || e.isExplosion) continue;
        const ex = e.x - player.x;
        const ey = e.y - player.y;
        const proj = ex * ndx + ey * ndy;
        if (proj <= 0.1 || proj >= bestT) continue;
        const perpSq = (ex * ex + ey * ey) - proj * proj;
        const hitRad = e.type === EntityTypes.BARREL ? 0.36 : 0.42;
        if (perpSq < hitRad * hitRad) {
            bestT = proj;
            hitEntity = e;
        }
    }
    return { hitEntity, ndx, ndy };
}

function fireWeapon() {
    if (shootCooldown > 0) return;

    const w = player.currentWeapon;
    if (w === 1) {
        // 1: Knife slash
        if (typeof playKnifeSFX === 'function') playKnifeSFX();
        shootCooldown = 0.26;
        isShooting = true;
        shootAnimTimer = 0;
        const { hitEntity, ndx, ndy } = castHitscanRay(0, 1.75);
        if (hitEntity) {
            if (typeof playHitSFX === 'function') playHitSFX();
            hitEntity.damage(2, ndx * 3.5, ndy * 3.5);
            triggerHitmarker(hitEntity.state === 'dead');
        }
        return;
    }

    if (w === 2) {
        // 2: Pistol
        if (player.bullets <= 0) { if (typeof playEmptyClickSFX === 'function') playEmptyClickSFX(); return; }
        player.bullets--;
        if (typeof playPistolSFX === 'function') playPistolSFX();
        shootCooldown = 0.22;
        dynamicLightBoost = 0.7;
        isShooting = true;
        shootAnimTimer = 0;
        const { hitEntity, ndx, ndy } = castHitscanRay((Math.random() - 0.5) * 0.015, 24);
        if (hitEntity) {
            if (typeof playHitSFX === 'function') playHitSFX();
            hitEntity.damage(1, ndx * 2.2, ndy * 2.2);
            triggerHitmarker(hitEntity.state === 'dead');
        }
    } else if (w === 3) {
        // 3: Shotgun (5 pellets)
        if (player.ammo <= 0) { if (typeof playEmptyClickSFX === 'function') playEmptyClickSFX(); return; }
        player.ammo--;
        if (typeof playShootSFX === 'function') playShootSFX();
        shootCooldown = 0.52;
        dynamicLightBoost = 1.0;
        triggerScreenShake(0.16, 6);
        isShooting = true;
        shootAnimTimer = 0;

        let anyHit = false, anyKill = false;
        const offsets = [-0.11, -0.055, 0, 0.055, 0.11];
        for (const off of offsets) {
            const { hitEntity, ndx, ndy } = castHitscanRay(off + (Math.random() - 0.5) * 0.03, 18);
            if (hitEntity) {
                anyHit = true;
                hitEntity.damage(1, ndx * 1.4, ndy * 1.4);
                if (hitEntity.state === 'dead') anyKill = true;
            }
        }
        if (anyHit) {
            if (typeof playHitSFX === 'function') playHitSFX();
            triggerHitmarker(anyKill);
        }
    } else if (w === 4) {
        // 4: Chaingun (fast auto)
        if (player.bullets <= 0) { if (typeof playEmptyClickSFX === 'function') playEmptyClickSFX(); return; }
        player.bullets--;
        chaingunSpinFrame++;
        initWeapon();
        if (typeof playChaingunSFX === 'function') playChaingunSFX();
        shootCooldown = 0.095;
        dynamicLightBoost = 0.65;
        triggerScreenShake(0.06, 2.5);
        isShooting = true;
        shootAnimTimer = 0;

        const { hitEntity, ndx, ndy } = castHitscanRay((Math.random() - 0.5) * 0.06, 24);
        if (hitEntity) {
            if (typeof playHitSFX === 'function') playHitSFX();
            hitEntity.damage(1, ndx * 1.6, ndy * 1.6);
            triggerHitmarker(hitEntity.state === 'dead');
        }
    } else if (w === 5) {
        // 5: Plasma Rifle
        if (player.cells <= 0) { if (typeof playEmptyClickSFX === 'function') playEmptyClickSFX(); return; }
        player.cells--;
        if (typeof playPlasmaSFX === 'function') playPlasmaSFX();
        shootCooldown = 0.15;
        dynamicLightBoost = 0.85;
        isShooting = true;
        shootAnimTimer = 0;

        const bolt = new Entity(player.x + player.dirX * 0.35, player.y + player.dirY * 0.35, EntityTypes.PLAYER_PLASMA);
        bolt.dirX = player.dirX;
        bolt.dirY = player.dirY;
        entities.push(bolt);
    }

    if (typeof updateHUD === 'function') updateHUD();
}
