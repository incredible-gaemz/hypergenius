// entities.js
// Entity AI, Line-of-Sight, Barrel Explosions, Pickups, Projectiles, and 3D Particles

const EntityTypes = {
    SKULL: 9,
    BARREL: 10,
    EYE: 11,
    SLIME: 12,
    MEDKIT: 20,
    AMMOBOX: 21,
    PROJECTILE: 22,
    TROOPER: 35,
    ARMOR: 38,
    CELLS: 39,
    CHAINGUN: 40,
    PLASMA: 41,
    PLAYER_PLASMA: 42,
    EXPLOSION: 43
};

const SPRITE_TOOL_IDS = [9, 10, 11, 12, 35, 20, 21, 38, 39, 40, 41];

let particles = [];

function spawnParticles(x, y, z, colorABGR, count = 10, speed = 2.5, life = 0.45) {
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.9) * speed;
        particles.push({
            x,
            y,
            z: z + (Math.random() - 0.5) * 0.18,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            vz: (Math.random() - 0.15) * speed * 0.7,
            color: colorABGR,
            size: 2 + Math.floor(Math.random() * 3),
            life: life * (0.7 + Math.random() * 0.6),
            maxLife: life
        });
    }
}

function isTilePassableForRay(tx, ty) {
    if (tx < 0 || tx >= MAP_SIZE || ty < 0 || ty >= MAP_SIZE) return false;
    const tile = mapGrid[ty * MAP_SIZE + tx];
    if (tile === 0) return true;
    if (tile === 19 && typeof getDoorOpenAmount === 'function' && getDoorOpenAmount(tx, ty) > 0.7) {
        return true;
    }
    return false;
}

function isTilePassableForWalk(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y);
    return isTilePassableForRay(tx, ty);
}

function hasLineOfSight(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.1) return true;
    const steps = Math.ceil(dist * 4);
    const sx = dx / steps;
    const sy = dy / steps;
    for (let i = 1; i < steps; i++) {
        if (!isTilePassableForWalk(x0 + sx * i, y0 + sy * i)) return false;
    }
    return true;
}

class PathNode {
    constructor(x, y, g, h, parent = null) {
        this.x = x;
        this.y = y;
        this.g = g;
        this.h = h;
        this.f = g + h;
        this.parent = parent;
    }
}

function findPath(startX, startY, endX, endY) {
    const sx = Math.floor(startX), sy = Math.floor(startY);
    const ex = Math.floor(endX), ey = Math.floor(endY);
    if (!isTilePassableForRay(ex, ey)) return [];

    const startNode = new PathNode(sx, sy, 0, Math.abs(sx - ex) + Math.abs(sy - ey));
    const openList = [startNode];
    const closedList = new Set();
    let iterations = 0;
    const MAX_ITERATIONS = 180;

    const dirs = [
        [0, -1], [0, 1], [-1, 0], [1, 0],
        [-1, -1], [1, -1], [-1, 1], [1, 1]
    ];

    while (openList.length > 0 && iterations < MAX_ITERATIONS) {
        iterations++;
        let bestIdx = 0;
        for (let i = 1; i < openList.length; i++) {
            if (openList[i].f < openList[bestIdx].f) bestIdx = i;
        }
        const cur = openList[bestIdx];
        if (cur.x === ex && cur.y === ey) {
            const path = [];
            let node = cur;
            while (node) {
                path.push({ x: node.x + 0.5, y: node.y + 0.5 });
                node = node.parent;
            }
            return path.reverse();
        }
        openList.splice(bestIdx, 1);
        closedList.add(`${cur.x},${cur.y}`);

        for (const [ox, oy] of dirs) {
            const nx = cur.x + ox, ny = cur.y + oy;
            if (!isTilePassableForRay(nx, ny)) continue;
            if (Math.abs(ox) === 1 && Math.abs(oy) === 1) {
                if (!isTilePassableForRay(nx, cur.y) || !isTilePassableForRay(cur.x, ny)) continue;
            }
            const key = `${nx},${ny}`;
            if (closedList.has(key)) continue;

            const g = cur.g + (ox !== 0 && oy !== 0 ? 1.414 : 1);
            const h = Math.abs(nx - ex) + Math.abs(ny - ey);
            const existing = openList.find(n => n.x === nx && n.y === ny);
            if (existing && g >= existing.g) continue;
            openList.push(new PathNode(nx, ny, g, h, cur));
        }
    }
    return [];
}

class Entity {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.state = 'idle'; // idle, chase, dead
        this.animTimer = Math.random() * 0.5;
        this.path = [];
        this.pathRecalcTimer = 0;
        this.hitFlashTimer = 0;
        this.vx = 0;
        this.vy = 0;
        this.attackTimer = 0.6 + Math.random() * 0.6;
        this.exploded = false;
        this.isStatic = false;
        this.isItem = false;
        this.isProjectile = false;
        this.isExplosion = false;
        this.scoreValue = 0;
        this.bobPhase = Math.random() * Math.PI * 2;

        switch (type) {
            case EntityTypes.SKULL:
                this.health = 3;
                this.maxHealth = 3;
                this.speed = 2.0;
                this.scoreValue = 100;
                break;
            case EntityTypes.EYE:
                this.health = 4;
                this.maxHealth = 4;
                this.speed = 2.2;
                this.scoreValue = 150;
                break;
            case EntityTypes.SLIME:
                this.health = 5;
                this.maxHealth = 5;
                this.speed = 1.25;
                this.scoreValue = 120;
                break;
            case EntityTypes.TROOPER:
                this.health = 4;
                this.maxHealth = 4;
                this.speed = 1.65;
                this.scoreValue = 200;
                break;
            case EntityTypes.BARREL:
                this.health = 1;
                this.maxHealth = 1;
                this.speed = 0;
                this.isStatic = true;
                this.scoreValue = 50;
                break;
            case EntityTypes.MEDKIT:
            case EntityTypes.AMMOBOX:
            case EntityTypes.ARMOR:
            case EntityTypes.CELLS:
            case EntityTypes.CHAINGUN:
            case EntityTypes.PLASMA:
                this.health = 1;
                this.speed = 0;
                this.isStatic = true;
                this.isItem = true;
                break;
            case EntityTypes.PROJECTILE:
                this.health = 1;
                this.speed = 7.8;
                this.isProjectile = true;
                this.dirX = 0;
                this.dirY = 0;
                break;
            case EntityTypes.PLAYER_PLASMA:
                this.health = 1;
                this.speed = 14.0;
                this.isProjectile = true;
                this.fromPlayer = true;
                this.dirX = 0;
                this.dirY = 0;
                break;
            case EntityTypes.EXPLOSION:
                this.health = 1;
                this.speed = 0;
                this.isStatic = true;
                this.isExplosion = true;
                this.animTimer = 0;
                break;
            default:
                this.health = 1;
                this.speed = 0;
                this.isStatic = true;
        }
    }

    damage(amount, knockX = 0, knockY = 0) {
        if (this.state === 'dead') return;
        this.health -= amount;
        this.hitFlashTimer = 0.12;
        this.vx += knockX;
        this.vy += knockY;

        if (this.type === EntityTypes.BARREL) {
            this.state = 'dead';
            explodeBarrel(this);
            return;
        }

        // Blood / slime hit particles
        const bloodCol = this.type === EntityTypes.SLIME ? 0xFFF0A028 : 0xFF1A1AE0;
        spawnParticles(this.x, this.y, 0.1, bloodCol, 7, 2.2, 0.35);

        if (this.health <= 0) {
            this.state = 'dead';
            this.animTimer = 0;
            if (!this.isStatic && !this.isProjectile && !this.isItem) {
                if (typeof playKillSFX === 'function') playKillSFX();
                if (typeof registerKill === 'function') registerKill(this.scoreValue);
                spawnParticles(this.x, this.y, 0.0, bloodCol, 14, 3.0, 0.5);

                // Cyber Troopers drop ammo on death
                if (this.type === EntityTypes.TROOPER) {
                    entities.push(new Entity(this.x, this.y, Math.random() < 0.65 ? EntityTypes.AMMOBOX : EntityTypes.CELLS));
                }
            }
        } else {
            if (this.state === 'idle' && !this.isStatic) {
                this.state = 'chase';
            }
        }
    }

    update(dt) {
        this.animTimer += dt;
        if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

        if (this.isExplosion) {
            if (this.animTimer > 0.38) this.state = 'dead';
            return;
        }

        if (this.state === 'dead' || this.isStatic) return;

        // Apply knockback velocity with damping
        if (Math.abs(this.vx) > 0.01 || Math.abs(this.vy) > 0.01) {
            const nx = this.x + this.vx * dt;
            const ny = this.y + this.vy * dt;
            if (isTilePassableForWalk(nx, this.y)) this.x = nx;
            if (isTilePassableForWalk(this.x, ny)) this.y = ny;
            const decay = Math.exp(-8 * dt);
            this.vx *= decay;
            this.vy *= decay;
        }

        const dxP = player.x - this.x;
        const dyP = player.y - this.y;
        const distToPlayerSq = dxP * dxP + dyP * dyP;

        if (this.state === 'idle') {
            if (distToPlayerSq < 110 && hasLineOfSight(this.x, this.y, player.x, player.y)) {
                this.state = 'chase';
            }
        } else if (this.state === 'chase') {
            if (distToPlayerSq > 450) {
                this.state = 'idle';
                this.path = [];
                return;
            }

            this.pathRecalcTimer -= dt;
            if (this.pathRecalcTimer <= 0) {
                this.path = findPath(this.x, this.y, player.x, player.y);
                this.pathRecalcTimer = 0.45;
            }

            const keepRange = (this.type === EntityTypes.EYE || this.type === EntityTypes.TROOPER) ? 5.5 : 0.65;
            if (distToPlayerSq > keepRange * keepRange) {
                let target = null;
                if (this.path && this.path.length > 1) {
                    target = this.path[1];
                    const dSq = (target.x - this.x) ** 2 + (target.y - this.y) ** 2;
                    if (dSq < 0.08 && this.path.length > 2) target = this.path[2];
                } else if (hasLineOfSight(this.x, this.y, player.x, player.y)) {
                    target = { x: player.x, y: player.y };
                }

                if (target) {
                    const dx = target.x - this.x;
                    const dy = target.y - this.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 0.01) {
                        const moveX = (dx / dist) * this.speed * dt;
                        const moveY = (dy / dist) * this.speed * dt;
                        const pad = 0.28;
                        if (isTilePassableForWalk(this.x + moveX + (moveX > 0 ? pad : -pad), this.y)) this.x += moveX;
                        if (isTilePassableForWalk(this.x, this.y + moveY + (moveY > 0 ? pad : -pad))) this.y += moveY;
                    }
                }
            }

            // Ranged attacks for EYE (Fireball) and TROOPER (Fast bolt) when LOS is clear
            if ((this.type === EntityTypes.EYE || this.type === EntityTypes.TROOPER) && distToPlayerSq < 130 && distToPlayerSq > 1.8) {
                this.attackTimer -= dt;
                if (this.attackTimer <= 0 && hasLineOfSight(this.x, this.y, player.x, player.y)) {
                    const proj = new Entity(this.x, this.y, EntityTypes.PROJECTILE);
                    const dist = Math.sqrt(distToPlayerSq);
                    proj.dirX = dxP / dist;
                    proj.dirY = dyP / dist;
                    proj.speed = this.type === EntityTypes.TROOPER ? 10.5 : 7.5;
                    entities.push(proj);
                    this.attackTimer = this.type === EntityTypes.TROOPER ? 1.55 : 2.1;
                }
            }
        }
    }

    getTextureId() {
        if (this.type === EntityTypes.BARREL) return 10;
        if (this.type === EntityTypes.EXPLOSION) return 43;

        let frameOffset = 0;
        if (this.state === 'dead') {
            frameOffset = 2;
        } else if (this.state === 'chase' || this.type === EntityTypes.EYE) {
            if (Math.floor(this.animTimer / 0.26) % 2 === 1) frameOffset = 1;
        }

        if (this.type === EntityTypes.SKULL) return frameOffset === 0 ? 9 : frameOffset === 1 ? 13 : 14;
        if (this.type === EntityTypes.EYE) return frameOffset === 0 ? 11 : frameOffset === 1 ? 15 : 16;
        if (this.type === EntityTypes.SLIME) return frameOffset === 0 ? 12 : frameOffset === 1 ? 17 : 18;
        if (this.type === EntityTypes.TROOPER) return frameOffset === 0 ? 35 : frameOffset === 1 ? 36 : 37;
        return this.type;
    }
}

function explodeBarrel(barrel) {
    if (barrel.exploded) return;
    barrel.exploded = true;

    const ex = barrel.x, ey = barrel.y;
    if (typeof playExplosionSFX === 'function') playExplosionSFX();
    if (typeof triggerScreenShake === 'function') triggerScreenShake(0.32, 12);
    if (typeof registerKill === 'function') registerKill(barrel.scoreValue);

    entities.push(new Entity(ex, ey, EntityTypes.EXPLOSION));
    spawnParticles(ex, ey, 0.05, 0xFF1A98FF, 18, 4.5, 0.55);
    spawnParticles(ex, ey, -0.05, 0xFF28EE60, 12, 3.6, 0.5);

    const blastRadius = 3.2;
    for (let i = 0; i < entities.length; i++) {
        const other = entities[i];
        if (other === barrel || other.state === 'dead' || other.isItem || other.isProjectile || other.isExplosion) continue;
        const dx = other.x - ex;
        const dy = other.y - ey;
        const dist = Math.hypot(dx, dy);
        if (dist < blastRadius) {
            const falloff = 1 - dist / blastRadius;
            const dmg = Math.max(1, Math.round(6 * falloff));
            const nx = dist > 0.05 ? (dx / dist) * 5 * falloff : 0;
            const ny = dist > 0.05 ? (dy / dist) * 5 * falloff : 0;
            other.damage(dmg, nx, ny);
        }
    }

    const pDist = Math.hypot(player.x - ex, player.y - ey);
    if (pDist < blastRadius && typeof damagePlayer === 'function') {
        const falloff = 1 - pDist / blastRadius;
        damagePlayer(Math.max(8, Math.round(36 * falloff)));
    }
}

function updateEntities(dt) {
    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vz -= 2.4 * dt; // Gravity
        if (p.z < -0.45) {
            p.z = -0.45;
            p.vz *= -0.35;
        }
    }

    for (let i = entities.length - 1; i >= 0; i--) {
        const entity = entities[i];
        entity.update(dt);

        const dxP = player.x - entity.x;
        const dyP = player.y - entity.y;
        const distToPlayerSq = dxP * dxP + dyP * dyP;

        // Pickup items
        if (entity.isItem && entity.state !== 'dead' && distToPlayerSq < 0.65) {
            let picked = false;
            if (entity.type === EntityTypes.MEDKIT && player.health < player.maxHealth) {
                player.health = Math.min(player.maxHealth, player.health + 25);
                picked = true;
            } else if (entity.type === EntityTypes.AMMOBOX && (player.ammo < player.maxAmmo || player.bullets < player.maxBullets)) {
                player.ammo = Math.min(player.maxAmmo, player.ammo + 12);
                player.bullets = Math.min(player.maxBullets, player.bullets + 30);
                picked = true;
            } else if (entity.type === EntityTypes.ARMOR && player.armor < player.maxArmor) {
                player.armor = Math.min(player.maxArmor, player.armor + 50);
                picked = true;
            } else if (entity.type === EntityTypes.CELLS && player.cells < player.maxCells) {
                player.cells = Math.min(player.maxCells, player.cells + 40);
                picked = true;
            } else if (entity.type === EntityTypes.CHAINGUN) {
                player.unlockedWeapons[4] = true;
                player.bullets = Math.min(player.maxBullets, player.bullets + 50);
                player.currentWeapon = 4;
                if (typeof initWeapon === 'function') initWeapon();
                picked = true;
            } else if (entity.type === EntityTypes.PLASMA) {
                player.unlockedWeapons[5] = true;
                player.cells = Math.min(player.maxCells, player.cells + 40);
                player.currentWeapon = 5;
                if (typeof initWeapon === 'function') initWeapon();
                picked = true;
            }

            if (picked) {
                entity.state = 'dead';
                if (typeof playPickupSFX === 'function') playPickupSFX();
                if (typeof triggerPickupFlash === 'function') triggerPickupFlash();
                if (typeof updateHUD === 'function') updateHUD();
            }
        }

        // Melee enemy damage
        if (!entity.isStatic && !entity.isProjectile && entity.state === 'chase' && distToPlayerSq < 0.7) {
            entity.attackTimer -= dt;
            if (entity.attackTimer <= 0) {
                if (typeof damagePlayer === 'function') {
                    damagePlayer(entity.type === EntityTypes.SLIME ? 12 : 9);
                }
                entity.attackTimer = 0.9;
            }
        }

        // Projectiles
        if (entity.isProjectile && entity.state !== 'dead') {
            entity.x += entity.dirX * entity.speed * dt;
            entity.y += entity.dirY * entity.speed * dt;

            if (!isTilePassableForWalk(entity.x, entity.y)) {
                entity.state = 'dead';
                spawnParticles(
                    entity.x - entity.dirX * 0.08,
                    entity.y - entity.dirY * 0.08,
                    0,
                    entity.fromPlayer ? 0xFFFFEE40 : 0xFF2090FF,
                    7,
                    2.6,
                    0.3
                );
            } else if (entity.fromPlayer) {
                // Check hit against monsters or barrels
                for (let j = 0; j < entities.length; j++) {
                    const target = entities[j];
                    if (target === entity || target.state === 'dead' || target.isItem || target.isProjectile || target.isExplosion) continue;
                    const d2 = (target.x - entity.x) ** 2 + (target.y - entity.y) ** 2;
                    if (d2 < 0.35) {
                        target.damage(2, entity.dirX * 2.5, entity.dirY * 2.5);
                        if (typeof playHitSFX === 'function') playHitSFX();
                        if (typeof triggerHitmarker === 'function') triggerHitmarker(target.state === 'dead');
                        entity.state = 'dead';
                        break;
                    }
                }
            } else if (distToPlayerSq < 0.45) {
                if (typeof damagePlayer === 'function') damagePlayer(14);
                entity.state = 'dead';
            }
        }

        // Cleanup dead items/projectiles/explosions immediately; keep dead monsters for 7s
        if (entity.state === 'dead') {
            if (entity.isItem || entity.isProjectile || entity.isExplosion || entity.type === EntityTypes.BARREL) {
                entities.splice(i, 1);
            } else if (entity.animTimer > 7) {
                entities.splice(i, 1);
            }
        }
    }
}
