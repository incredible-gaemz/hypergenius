// textures.js
// Crisp 64x64 procedural retro textures & pixel-art sprites (ABGR Uint32Array)

const TEX_WIDTH = 64;
const TEX_HEIGHT = 64;
const MAGENTA = 0xFFFF00FF;
const textures = [];
const animatedTextureIds = new Set([5, 23, 24, 25, 26, 27, 28, 29, 30, 34]);

function createTexture() {
    return new Uint32Array(TEX_WIDTH * TEX_HEIGHT);
}

function abgr(r, g, b, a = 255) {
    return ((a & 0xFF) << 24) | ((b & 0xFF) << 16) | ((g & 0xFF) << 8) | (r & 0xFF);
}

function clampByte(v) {
    return v < 0 ? 0 : (v > 255 ? 255 : (v | 0));
}

function hash2d(x, y, seed = 0) {
    let n = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ seed;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fillTex(tex, color) {
    tex.fill(color);
}

function setPx(tex, x, y, color) {
    if (x >= 0 && x < TEX_WIDTH && y >= 0 && y < TEX_HEIGHT) {
        tex[y * TEX_WIDTH + x] = color;
    }
}

function rectPx(tex, x, y, w, h, color) {
    for (let py = y; py < y + h; py++) {
        for (let px = x; px < x + w; px++) {
            setPx(tex, px, py, color);
        }
    }
}

// Renders a 32x32 pixel grid cleanly scaled 2x into a 64x64 texture with zero AA fringing
function blitSprite32(tex, rows, palette, offsetX = 0, offsetY = 0) {
    fillTex(tex, MAGENTA);
    for (let gy = 0; gy < rows.length; gy++) {
        const row = rows[gy];
        for (let gx = 0; gx < row.length; gx++) {
            const ch = row[gx];
            const col = palette[ch];
            if (col === undefined) continue;
            const px = (gx + offsetX) * 2;
            const py = (gy + offsetY) * 2;
            setPx(tex, px, py, col);
            setPx(tex, px + 1, py, col);
            setPx(tex, px, py + 1, col);
            setPx(tex, px + 1, py + 1, col);
        }
    }
}

function makeSpriteFromDraw32(drawFn) {
    const tex = createTexture();
    fillTex(tex, MAGENTA);
    const grid = new Uint32Array(32 * 32);
    grid.fill(MAGENTA);
    const px = (x, y, c) => {
        if (x >= 0 && x < 32 && y >= 0 && y < 32) grid[y * 32 + x] = c;
    };
    const box = (x, y, w, h, c) => {
        for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
    };
    const circ = (cx, cy, r, c) => {
        const r2 = r * r;
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
            for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
                if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) px(x, y, c);
            }
        }
    };
    drawFn(px, box, circ, grid);
    for (let gy = 0; gy < 32; gy++) {
        for (let gx = 0; gx < 32; gx++) {
            const c = grid[gy * 32 + gx];
            if (c === MAGENTA) continue;
            const sx = gx * 2, sy = gy * 2;
            tex[sy * 64 + sx] = c;
            tex[sy * 64 + sx + 1] = c;
            tex[(sy + 1) * 64 + sx] = c;
            tex[(sy + 1) * 64 + sx + 1] = c;
        }
    }
    return tex;
}

function initTextures() {
    textures.length = 0;

    // 0: Air
    textures.push(createTexture());

    // 1: Red Brick (weathered DOOM-style masonry with mortar & bevels)
    const texBrick = createTexture();
    for (let y = 0; y < TEX_HEIGHT; y++) {
        const row = Math.floor(y / 16);
        const yInBrick = y % 16;
        for (let x = 0; x < TEX_WIDTH; x++) {
            const shift = (row % 2 === 1) ? 16 : 0;
            const bx = (x + shift) % 32;
            const brickId = row * 4 + Math.floor((x + shift) / 32);

            if (yInBrick <= 1 || bx <= 1) {
                const mNoise = (hash2d(x, y, 11) - 0.5) * 18;
                const v = clampByte(58 + mNoise);
                texBrick[y * 64 + x] = abgr(v, v - 2, v - 4);
            } else {
                const brickTint = (hash2d(brickId, row, 29) - 0.5) * 28;
                const grain = (hash2d(x, y, 71) - 0.5) * 22;
                let shade = 0;
                if (yInBrick === 2 || bx === 2) shade = 26; // Top-left bevel highlight
                if (yInBrick === 15 || bx === 31) shade = -32; // Bottom-right bevel shadow
                const r = clampByte(142 + brickTint + grain + shade);
                const g = clampByte(38 + brickTint * 0.25 + grain * 0.4 + shade * 0.5);
                const b = clampByte(30 + grain * 0.3 + shade * 0.4);
                texBrick[y * 64 + x] = abgr(r, g, b);
            }
        }
    }
    textures.push(texBrick); // 1

    // 2: Blue Steel (Armored tech panels, bevels, center conduit, rivets)
    const texMetal = createTexture();
    for (let y = 0; y < 64; y++) {
        const py = y % 32;
        for (let x = 0; x < 64; x++) {
            const px = x % 32;
            const noise = (hash2d(x, y, 102) - 0.5) * 12;
            const streak = Math.sin(y * 0.45) * 4;
            let r = 34 + noise + streak;
            let g = 68 + noise + streak;
            let b = 132 + noise + streak;

            if (px === 0 || py === 0) { r = 14; g = 24; b = 46; }
            else if (px === 1 || py === 1) { r = 82; g = 128; b = 205; }
            else if (px === 31 || py === 31) { r = 20; g = 38; b = 76; }
            else if ((px === 4 || px === 27) && (py === 4 || py === 27)) {
                r = 160; g = 185; b = 220;
            } else if ((px === 5 || px === 28) && (py === 5 || py === 28)) {
                r = 15; g = 25; b = 45;
            } else if (py === 16 && px > 6 && px < 25) {
                r = 22; g = 42; b = 82;
            }
            texMetal[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texMetal); // 2

    // 3: Oak Wood Paneling (beveled planks, rich grain, brass nails)
    const texWood = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const px = x % 16;
            const plank = Math.floor(x / 16);
            const plankTone = (hash2d(plank, 3, 55) - 0.5) * 18;
            const grain = Math.sin(x * 0.75 + Math.sin(y * 0.16 + plank) * 3.2) * 14 + (hash2d(x, y, 89) - 0.5) * 8;
            let r = 112 + plankTone + grain;
            let g = 68 + plankTone * 0.6 + grain * 0.6;
            let b = 34 + grain * 0.3;

            if (px === 0) { r *= 0.42; g *= 0.42; b *= 0.42; }
            else if (px === 1) { r += 16; g += 10; b += 6; }
            if (y === 12 || y === 50) { r *= 0.68; g *= 0.68; b *= 0.68; }
            if ((y === 13 || y === 51) && (px === 4 || px === 11)) { r = 40; g = 32; b = 28; }

            texWood[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texWood); // 3

    // 4: Warning Stripes (Steel hazard trim + weathered yellow/black diagonal stripes)
    const texWarn = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const scuff = (hash2d(x, y, 44) - 0.5) * 20;
            if (y < 6 || y > 57) {
                const edge = (y === 0 || y === 63) ? 28 : (y === 5 || y === 58) ? 95 : 58;
                texWarn[y * 64 + x] = abgr(clampByte(edge + scuff), clampByte(edge + scuff), clampByte(edge + scuff));
            } else if ((x + y) % 24 < 12) {
                texWarn[y * 64 + x] = abgr(clampByte(235 + scuff), clampByte(192 + scuff), 18);
            } else {
                texWarn[y * 64 + x] = abgr(clampByte(28 + scuff * 0.5), clampByte(28 + scuff * 0.5), clampByte(32 + scuff * 0.5));
            }
        }
    }
    textures.push(texWarn); // 4

    // 5: Tech Panel (Animated mainframe console + vents)
    const texTech = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const n = (hash2d(x, y, 501) - 0.5) * 10;
            let r = 42 + n, g = 46 + n, b = 54 + n;
            if (x <= 1 || y <= 1 || x >= 62 || y >= 62) { r = 82; g = 88; b = 98; }
            else if (x > 8 && x < 56 && y > 36 && y < 56 && y % 4 < 2) { r = 18; g = 20; b = 24; }
            else if (x > 10 && x < 54 && y > 10 && y < 28) { r = 20; g = 26; b = 30; }
            texTech[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texTech); // 5

    // 6: Mossy Stone (Carved dungeon blocks with cracks and emerald moss)
    const texMoss = createTexture();
    for (let y = 0; y < 64; y++) {
        const row = Math.floor(y / 16);
        const by = y % 16;
        for (let x = 0; x < 64; x++) {
            const bx = (x + (row % 2) * 16) % 32;
            const n = (hash2d(x, y, 601) - 0.5) * 26;
            let r = 88 + n, g = 90 + n, b = 94 + n;
            if (by === 0 || bx === 0) { r = 34; g = 36; b = 38; }
            else if (by === 1 || bx === 1) { r += 20; g += 20; b += 20; }

            const mossMask = Math.sin(x * 0.19 + y * 0.08) + Math.cos(y * 0.24 - x * 0.11);
            if (mossMask > 0.65) {
                r = 34 + n * 0.4;
                g = 112 + n * 0.6;
                b = 36 + n * 0.4;
            }
            texMoss[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texMoss); // 6

    // 7: Sci-Fi Hex (Clean metallic hex tiles + cyan core)
    const texHex = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const cx = x % 16, cy = y % 16;
            const dx = Math.abs(cx - 8), dy = Math.abs(cy - 8);
            const dist = dx + dy;
            if (dist >= 10) texHex[y * 64 + x] = abgr(16, 20, 28);
            else if (dist === 9) texHex[y * 64 + x] = abgr(48, 72, 92);
            else if (dx <= 1 && dy <= 1) texHex[y * 64 + x] = abgr(0, 215, 245);
            else texHex[y * 64 + x] = abgr(34, 40, 52);
        }
    }
    textures.push(texHex); // 7

    // 8: Dirty Concrete (Fixed to match label! Cracked brutalist concrete slabs)
    const texConcrete = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const px = x % 32, py = y % 32;
            const n = (hash2d(x, y, 801) - 0.5) * 28;
            let r = 86 + n, g = 86 + n, b = 82 + n;
            if (px === 0 || py === 0) { r = 46; g = 46; b = 44; }
            else if (px === 1 || py === 1) { r += 14; g += 14; b += 12; }
            if (Math.abs((x * 0.4 + Math.sin(y * 0.25) * 5) - 24) < 0.7 && y > 10 && y < 52) {
                r = 38; g = 38; b = 36;
            }
            texConcrete[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texConcrete); // 8

    // 9: Hell Skull (Frame 1 - Horned demon skull with fiery eyes)
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        const bone = abgr(230, 224, 206);
        const boneHi = abgr(252, 248, 236);
        const boneDark = abgr(156, 146, 132);
        const outline = abgr(40, 22, 24);
        const horn = abgr(122, 54, 42);
        const hornTip = abgr(200, 150, 95);
        const socket = abgr(22, 10, 12);
        const glow = abgr(255, 70, 20);
        const spark = abgr(255, 220, 90);

        // Curved horns
        box(4, 5, 3, 5, horn); box(3, 3, 2, 3, hornTip);
        box(25, 5, 3, 5, horn); box(27, 3, 2, 3, hornTip);
        // Cranium
        circ(16, 14, 9, outline);
        circ(16, 14, 8, bone);
        circ(14, 10, 4, boneHi);
        box(9, 17, 14, 5, boneDark);
        // Cheekbones & Jaw
        box(10, 16, 12, 8, bone);
        box(11, 22, 10, 5, boneDark);
        // Eye sockets + glowing cores
        box(10, 12, 5, 4, socket);
        box(17, 12, 5, 4, socket);
        box(11, 13, 3, 2, glow); px(12, 13, spark);
        box(18, 13, 3, 2, glow); px(19, 13, spark);
        // Nose
        px(15, 17, socket); px(16, 17, socket); px(15, 18, socket); px(16, 18, socket);
        // Teeth
        box(11, 21, 10, 4, socket);
        for (let tx = 11; tx <= 19; tx += 2) {
            px(tx, 21, boneHi);
            px(tx, 24, bone);
        }
    })); // 9

    // 10: Explosive Toxic Barrel
    textures.push(makeSpriteFromDraw32((px, box) => {
        const dark = abgr(22, 34, 22);
        const rim = abgr(72, 82, 78);
        const rimHi = abgr(128, 138, 132);
        const goo = abgr(90, 248, 80);
        const gooHi = abgr(200, 255, 140);
        for (let y = 10; y < 30; y++) {
            for (let x = 9; x <= 22; x++) {
                const edge = x === 9 || x === 22 || y === 10 || y === 29;
                if (edge) { px(x, y, dark); continue; }
                const light = 1 - Math.abs(x - 14.5) / 8;
                let c = abgr(clampByte(26 * light + 16), clampByte(130 * light + 36), clampByte(30 * light + 18));
                if (y === 12 || y === 19 || y === 27) c = x < 16 ? rimHi : rim;
                if (y >= 14 && y <= 17) c = ((x + y) % 4 < 2) ? abgr(230, 195, 30) : abgr(32, 32, 30);
                px(x, y, c);
            }
        }
        // Glowing toxic pool on top lid
        box(11, 9, 10, 2, goo);
        box(13, 8, 5, 2, gooHi);
    })); // 10

    // 11: Cacodemon / Floating Eye (Frame 1)
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        const darkRed = abgr(95, 16, 22);
        const midRed = abgr(178, 34, 38);
        const hiRed = abgr(228, 72, 58);
        const horn = abgr(205, 190, 155);
        // Spikes
        px(7, 7, horn); px(8, 8, horn); px(24, 7, horn); px(23, 8, horn);
        px(15, 4, horn); px(16, 4, horn); px(15, 5, horn);
        circ(16, 16, 10, darkRed);
        circ(16, 15, 9, midRed);
        circ(14, 11, 5, hiRed);
        // Big glowing green eye
        circ(16, 14, 4, abgr(240, 250, 220));
        circ(16, 14, 2.4, abgr(30, 210, 75));
        px(16, 14, abgr(10, 20, 10));
        // Grinning mouth with fangs
        box(11, 20, 10, 3, abgr(26, 8, 12));
        for (let tx = 12; tx <= 20; tx += 2) px(tx, 20, abgr(242, 236, 218));
    })); // 11

    // 12: Acid Slime (Frame 1)
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        const border = abgr(14, 52, 110);
        const body = abgr(30, 130, 235);
        const glow = abgr(105, 210, 255);
        const hi = abgr(220, 250, 255);
        for (let y = 14; y <= 29; y++) {
            for (let x = 6; x <= 25; x++) {
                const dx = (x - 15.5) / 9.5;
                const dy = (y - 23.5) / 7.5;
                const d = dx * dx + dy * dy;
                if (d <= 1.0 && y >= 15) {
                    px(x, y, d > 0.78 ? border : body);
                }
            }
        }
        box(10, 18, 4, 2, glow); box(11, 17, 2, 1, hi);
        box(19, 22, 2, 2, glow);
        // Cute menacing glowing eyes inside slime
        box(12, 22, 2, 2, abgr(255, 245, 110));
        box(18, 22, 2, 2, abgr(255, 245, 110));
    })); // 12

    // 13: Hell Skull (Frame 2 - Jaw snapped wide open!)
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        const bone = abgr(234, 226, 208);
        const boneHi = abgr(255, 250, 240);
        const boneDark = abgr(156, 146, 132);
        const outline = abgr(40, 22, 24);
        const horn = abgr(122, 54, 42);
        const hornTip = abgr(215, 165, 100);
        const socket = abgr(22, 10, 12);
        const glow = abgr(255, 120, 20);
        const spark = abgr(255, 245, 130);

        box(4, 4, 3, 5, horn); box(3, 2, 2, 3, hornTip);
        box(25, 4, 3, 5, horn); box(27, 2, 2, 3, hornTip);
        circ(16, 13, 9, outline);
        circ(16, 13, 8, bone);
        circ(14, 9, 4, boneHi);
        box(10, 15, 12, 5, bone);
        box(10, 11, 5, 4, socket);
        box(17, 11, 5, 4, socket);
        box(11, 12, 3, 2, glow); px(12, 12, spark);
        box(18, 12, 3, 2, glow); px(19, 12, spark);
        // Wide open jaw
        box(11, 20, 10, 7, socket);
        box(10, 26, 12, 3, boneDark);
        for (let tx = 11; tx <= 19; tx += 2) {
            px(tx, 20, boneHi);
            px(tx, 25, bone);
        }
    })); // 13

    // 14: Hell Skull (Dead - Shattered bone pile)
    textures.push(makeSpriteFromDraw32((px, box) => {
        const bone = abgr(200, 192, 174);
        const dark = abgr(120, 110, 96);
        const blood = abgr(140, 16, 18);
        box(8, 27, 16, 3, blood);
        box(9, 25, 7, 3, bone); box(18, 26, 6, 2, bone);
        box(13, 23, 5, 4, dark); box(14, 23, 3, 3, bone);
        px(11, 25, dark); px(20, 27, dark);
    })); // 14

    // 15: Floating Eye (Frame 2 - Mouth wide open roaring!)
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        const darkRed = abgr(95, 16, 22);
        const midRed = abgr(188, 36, 40);
        const hiRed = abgr(238, 82, 66);
        const horn = abgr(215, 200, 165);
        px(7, 6, horn); px(8, 7, horn); px(24, 6, horn); px(23, 7, horn);
        circ(16, 15, 10, darkRed);
        circ(16, 14, 9, midRed);
        circ(14, 10, 4, hiRed);
        circ(16, 12, 4, abgr(240, 255, 220));
        circ(16, 12, 2.3, abgr(255, 175, 20)); // Glowing orange iris pre-fire!
        px(16, 12, abgr(20, 10, 10));
        // Big glowing maw
        circ(16, 21, 4.5, abgr(30, 8, 12));
        circ(16, 21, 2, abgr(255, 120, 20));
        for (let tx = 12; tx <= 20; tx += 2) px(tx, 18, abgr(245, 240, 225));
    })); // 15

    // 16: Floating Eye (Dead - Gore puddle)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(7, 26, 18, 4, abgr(120, 14, 18));
        box(10, 25, 12, 3, abgr(175, 28, 34));
        box(14, 26, 3, 2, abgr(40, 190, 70));
    })); // 16

    // 17: Acid Slime (Frame 2 - Squashed wide bounce)
    textures.push(makeSpriteFromDraw32((px, box) => {
        const border = abgr(14, 52, 110);
        const body = abgr(40, 148, 245);
        const glow = abgr(130, 225, 255);
        for (let y = 18; y <= 30; y++) {
            for (let x = 4; x <= 27; x++) {
                const dx = (x - 15.5) / 11.5;
                const dy = (y - 25.5) / 5.5;
                const d = dx * dx + dy * dy;
                if (d <= 1.0 && y >= 19) {
                    px(x, y, d > 0.78 ? border : body);
                }
            }
        }
        box(9, 21, 5, 2, glow);
        box(12, 24, 2, 2, abgr(255, 245, 110));
        box(18, 24, 2, 2, abgr(255, 245, 110));
    })); // 17

    // 18: Acid Slime (Dead - Splat puddle)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(5, 27, 22, 3, abgr(22, 72, 160));
        box(9, 26, 14, 2, abgr(55, 165, 240));
        px(12, 27, abgr(180, 245, 255));
    })); // 18

    // 19: Sliding Blast Door (Armored steel double-door + hazard strip + green LED)
    const texDoor = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const n = (hash2d(x, y, 191) - 0.5) * 14;
            let r = 82 + n, g = 88 + n, b = 96 + n;
            // Frame
            if (x < 4 || x > 59 || y < 4 || y > 59) {
                r = 46; g = 50; b = 58;
            } else if (x === 31 || x === 32) {
                r = 16; g = 18; b = 22; // Center door split seam
            } else if (x === 30 || x === 33) {
                r = 132; g = 140; b = 150; // Bevel
            }
            // Caution band
            if (y >= 27 && y <= 37 && x >= 4 && x <= 59 && x !== 31 && x !== 32) {
                if ((x + y) % 10 < 5) { r = 230; g = 190; b = 22; }
                else { r = 24; g = 24; b = 26; }
            }
            // Green access light
            if (x >= 26 && x <= 29 && y >= 14 && y <= 18) {
                r = 40; g = 245; b = 90;
            }
            texDoor[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texDoor); // 19

    // 20: Medkit (Beveled crisp white medical case + bright red cross)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(12, 16, 8, 2, abgr(110, 120, 130)); // Handle
        box(7, 18, 18, 12, abgr(70, 76, 86)); // Outline
        box(8, 19, 16, 10, abgr(236, 240, 244));
        box(8, 19, 16, 2, abgr(255, 255, 255)); // Top highlight
        box(14, 21, 4, 6, abgr(220, 28, 34));
        box(12, 23, 8, 2, abgr(220, 28, 34));
    })); // 20

    // 21: Ammo Box (Olive military crate + brass shell tips)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(8, 18, 16, 12, abgr(24, 38, 24));
        box(9, 19, 14, 10, abgr(48, 106, 48));
        box(9, 19, 14, 2, abgr(76, 145, 76));
        box(9, 23, 14, 2, abgr(195, 160, 40)); // Gold band
        for (let sx = 11; sx <= 20; sx += 3) {
            box(sx, 20, 2, 4, abgr(220, 50, 35)); // Red shell hulls
            box(sx, 24, 2, 2, abgr(240, 205, 65)); // Brass base
        }
    })); // 21

    // 22: Fireball Projectile
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        circ(16, 16, 7, abgr(215, 55, 10));
        circ(16, 16, 5, abgr(255, 145, 20));
        circ(16, 16, 2.5, abgr(255, 245, 160));
    })); // 22

    // 23..30: Animated textures (populated dynamically in updateDynamicTextures)
    for (let i = 23; i <= 30; i++) textures.push(createTexture());

    // 31: Flesh Wall (Crimson organic flesh + pulsing veins)
    const texFlesh = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const wave = Math.sin(x * 0.25 + Math.cos(y * 0.2) * 4) * 26 + (hash2d(x, y, 311) - 0.5) * 20;
            let r = clampByte(146 + wave);
            let g = clampByte(44 + wave * 0.45);
            let b = clampByte(44 + wave * 0.45);
            if (Math.sin(x * 0.12 - y * 0.36) > 0.88) { r = 82; g = 12; b = 14; }
            texFlesh[y * 64 + x] = abgr(r, g, b);
        }
    }
    textures.push(texFlesh); // 31

    // 32: Gothic Marble (Obsidian stone + silver veins + gold frieze)
    const texMarble = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const n = (hash2d(x, y, 321) - 0.5) * 14;
            let r = 28 + n, g = 28 + n, b = 36 + n;
            if (Math.abs(Math.sin(x * 0.14 + Math.cos(y * 0.12) * 3)) < 0.08) {
                r = 105; g = 108; b = 126;
            }
            if (y === 4 || y === 5 || y === 58 || y === 59) { r = 185; g = 148; b = 52; }
            if (x === 0 || y === 0) { r = 12; g = 12; b = 16; }
            texMarble[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
        }
    }
    textures.push(texMarble); // 32

    // 33: Checkered Floor (Crisp dark slate & charcoal stone tiles)
    const texChecker = createTexture();
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const lightTile = ((x >> 4) + (y >> 4)) % 2 === 0;
            const n = (hash2d(x, y, 333) - 0.5) * 14;
            const base = lightTile ? 88 : 42;
            const seam = (x % 16 === 0 || y % 16 === 0) ? -18 : 0;
            texChecker[y * 64 + x] = abgr(clampByte(base + n + seam), clampByte(base + n + seam), clampByte(base + 6 + n + seam));
        }
    }
    textures.push(texChecker); // 33

    // 34: Exit Portal Wall (Animated glowing emerald/cyan portal inside steel frame)
    textures.push(createTexture()); // 34

    // 35: Cyber Trooper (Frame 1 - Idle/Patrol)
    textures.push(makeSpriteFromDraw32((px, box) => {
        const armor = abgr(70, 82, 98);
        const armorHi = abgr(118, 134, 152);
        const dark = abgr(24, 28, 34);
        const visor = abgr(255, 45, 45);
        const gun = abgr(42, 46, 52);
        // Helmet & visor
        box(12, 4, 8, 6, dark); box(13, 5, 6, 4, armorHi);
        box(13, 7, 6, 2, visor);
        // Torso & shoulders
        box(10, 10, 12, 10, dark);
        box(11, 11, 10, 8, armor);
        box(9, 11, 3, 4, armorHi); box(20, 11, 3, 4, armorHi);
        // Belt & rifle
        box(11, 18, 10, 2, abgr(180, 145, 45));
        box(17, 13, 8, 3, gun); box(24, 14, 2, 1, abgr(255, 220, 90));
        // Legs & boots
        box(11, 20, 4, 8, armor); box(17, 20, 4, 8, armor);
        box(10, 27, 5, 3, dark); box(17, 27, 5, 3, dark);
    })); // 35

    // 36: Cyber Trooper (Frame 2 - Firing / Stride)
    textures.push(makeSpriteFromDraw32((px, box) => {
        const armor = abgr(78, 92, 110);
        const armorHi = abgr(126, 144, 165);
        const dark = abgr(24, 28, 34);
        const visor = abgr(255, 185, 40);
        const gun = abgr(42, 46, 52);
        box(12, 5, 8, 6, dark); box(13, 6, 6, 4, armorHi);
        box(13, 8, 6, 2, visor);
        box(10, 11, 12, 9, dark);
        box(11, 12, 10, 7, armor);
        box(17, 13, 9, 3, gun);
        // Bright muzzle spark
        box(26, 12, 3, 4, abgr(255, 165, 35)); px(27, 13, abgr(255, 255, 210));
        box(10, 20, 4, 7, armor); box(18, 20, 4, 8, armor);
        box(9, 26, 5, 3, dark); box(18, 27, 5, 3, dark);
    })); // 36

    // 37: Cyber Trooper (Dead)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(6, 26, 20, 4, abgr(120, 16, 18));
        box(8, 24, 14, 4, abgr(64, 74, 88));
        box(19, 23, 5, 4, abgr(92, 104, 120));
        px(22, 24, abgr(90, 20, 20));
    })); // 37

    // 38: Armor Vest (+50 Armor)
    textures.push(makeSpriteFromDraw32((px, box) => {
        const dark = abgr(16, 36, 95);
        const vest = abgr(42, 112, 245);
        const hi = abgr(125, 190, 255);
        box(10, 15, 12, 14, dark);
        box(11, 16, 10, 12, vest);
        box(12, 14, 3, 3, vest); box(17, 14, 3, 3, vest);
        box(14, 16, 4, 3, MAGENTA); // Neck cutout
        box(12, 18, 8, 3, hi);
        box(14, 22, 4, 3, abgr(230, 245, 255));
    })); // 38

    // 39: Energy Cell (Plasma + Chaingun ammo)
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(10, 16, 12, 14, abgr(24, 34, 46));
        box(11, 17, 10, 2, abgr(130, 145, 160));
        box(11, 27, 10, 2, abgr(130, 145, 160));
        box(11, 19, 10, 8, abgr(20, 195, 245));
        box(13, 20, 6, 6, abgr(145, 250, 255));
    })); // 39

    // 40: Chaingun Weapon Pickup
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(6, 21, 20, 7, abgr(35, 38, 42));
        box(8, 22, 9, 5, abgr(190, 145, 45)); // Brass receiver
        box(17, 22, 9, 2, abgr(140, 150, 160));
        box(17, 25, 9, 2, abgr(110, 120, 130));
    })); // 40

    // 41: Plasma Rifle Pickup
    textures.push(makeSpriteFromDraw32((px, box) => {
        box(6, 20, 20, 7, abgr(28, 34, 48));
        box(8, 21, 16, 5, abgr(80, 96, 125));
        box(12, 22, 10, 3, abgr(40, 225, 255));
        box(14, 23, 6, 1, abgr(210, 255, 255));
    })); // 41

    // 42: Plasma Bolt Projectile
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        circ(16, 16, 6, abgr(15, 165, 245));
        circ(16, 16, 3.8, abgr(95, 235, 255));
        circ(16, 16, 1.8, abgr(240, 255, 255));
    })); // 42

    // 43: Explosion Burst
    textures.push(makeSpriteFromDraw32((px, box, circ) => {
        circ(16, 16, 13, abgr(195, 55, 10));
        circ(15, 15, 9, abgr(255, 145, 20));
        circ(16, 16, 5, abgr(255, 245, 165));
    })); // 43

    initCustomTextureUpload();
}

function initCustomTextureUpload() {
    const fileInput = document.getElementById('custom-texture-upload');
    if (!fileInput || fileInput.dataset.bound) return;
    fileInput.dataset.bound = '1';
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = TEX_WIDTH;
                canvas.height = TEX_HEIGHT;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                ctx.drawImage(img, 0, 0, TEX_WIDTH, TEX_HEIGHT);

                const imgData = ctx.getImageData(0, 0, TEX_WIDTH, TEX_HEIGHT);
                const data32 = new Uint32Array(imgData.data.buffer);

                const newTex = createTexture();
                for (let i = 0; i < TEX_WIDTH * TEX_HEIGHT; i++) {
                    newTex[i] = data32[i];
                }
                const newId = textures.length;
                textures.push(newTex);

                if (window.addCustomTextureToUI) {
                    window.addCustomTextureToUI(newId, "Custom " + newId);
                }
                fileInput.value = '';
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

// Compute active texture IDs so we don't waste CPU updating unused animated textures
function getActiveAnimatedIds(updateAll) {
    if (updateAll) return animatedTextureIds;
    const needed = new Set();
    const floorSel = document.getElementById('tex-floor-select');
    const ceilSel = document.getElementById('tex-ceil-select');
    if (floorSel) {
        const fId = parseInt(floorSel.value, 10);
        if (animatedTextureIds.has(fId)) needed.add(fId);
    }
    if (ceilSel) {
        const cId = parseInt(ceilSel.value, 10);
        if (animatedTextureIds.has(cId)) needed.add(cId);
    }
    if (typeof mapGrid !== 'undefined') {
        for (let i = 0; i < mapGrid.length; i++) {
            const t = mapGrid[i];
            if (animatedTextureIds.has(t)) needed.add(t);
        }
    }
    return needed;
}

function updateDynamicTextures(time, updateAll = false) {
    if (textures.length < 35) return;
    const active = getActiveAnimatedIds(updateAll);
    if (active.size === 0) return;

    // 5: Tech Panel blinking LEDs
    if (active.has(5)) {
        const texTech = textures[5];
        for (let y = 12; y <= 26; y += 4) {
            for (let x = 14; x <= 50; x += 6) {
                const seed = x * 13 + y * 7;
                const phase = Math.floor(time * 0.004 + seed) % 3;
                const col = phase === 0 ? abgr(255, 50, 50) : phase === 1 ? abgr(50, 255, 90) : abgr(60, 200, 255);
                texTech[y * 64 + x] = col;
                texTech[y * 64 + x + 1] = col;
            }
        }
    }

    // 23: Waterfall
    if (active.has(23)) {
        const texWater = textures[23];
        const offset = Math.floor(time * 0.05) % 64;
        for (let y = 0; y < 64; y++) {
            const ay = (y - offset + 64) & 63;
            for (let x = 0; x < 64; x++) {
                const ripple = Math.sin(x * 0.7 + ay * 0.25) * 22 + (hash2d(x, ay, 23) - 0.5) * 18;
                let r = 24, g = 115 + ripple, b = 210 + ripple;
                if (x % 8 < 2) { r += 65; g += 65; b += 40; }
                texWater[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
            }
        }
    }

    // 24: Lava Fall
    if (active.has(24)) {
        const texLava = textures[24];
        const offset = Math.floor(time * 0.025) % 64;
        for (let y = 0; y < 64; y++) {
            const ay = (y - offset + 64) & 63;
            for (let x = 0; x < 64; x++) {
                const wave = Math.sin(x * 0.35 + ay * 0.22) * 35 + Math.cos(x * 0.15 - ay * 0.3) * 25;
                let r = 210 + wave, g = 68 + wave * 0.7, b = 12;
                if (wave > 36) { r = 255; g = 215; b = 60; }
                texLava[y * 64 + x] = abgr(clampByte(r), clampByte(g), clampByte(b));
            }
        }
    }

    // 25: Static Noise
    if (active.has(25)) {
        const texStatic = textures[25];
        for (let i = 0; i < 4096; i++) {
            const v = Math.random() > 0.5 ? 210 : 28;
            texStatic[i] = abgr(v, v, v);
        }
    }

    // 26: Pulsing Flesh
    if (active.has(26)) {
        const texPulseFlesh = textures[26];
        const pulse = Math.sin(time * 0.004) * 26;
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                const wave = Math.sin(x * 0.3 + Math.cos(y * 0.2) * 5) * 26 + pulse;
                let r = clampByte(150 + wave), g = clampByte(48 + wave * 0.4), b = clampByte(48 + wave * 0.4);
                if (Math.sin(x * 0.1 - y * 0.4 + time * 0.003) > 0.9) { r = 110; g = 10; b = 10; }
                texPulseFlesh[y * 64 + x] = abgr(r, g, b);
            }
        }
    }

    // 27: Matrix Code Rain
    if (active.has(27)) {
        const texMatrix = textures[27];
        const offset = Math.floor(time * 0.05) % 64;
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                const seed = (x * 17) & 63;
                const ay = (y + offset + seed) & 63;
                let g = 0, r = 0;
                if (ay > 54) { g = 255; r = ay > 60 ? 180 : 40; }
                else if (ay > 24 && (x % 2 === 0)) { g = Math.floor((ay / 64) * 145); }
                texMatrix[y * 64 + x] = abgr(r, g, 0);
            }
        }
    }

    // 28: Disco Floor
    if (active.has(28)) {
        const texDisco = textures[28];
        const beat = Math.floor(time * 0.003);
        for (let y = 0; y < 64; y++) {
            const gy = y >> 4;
            for (let x = 0; x < 64; x++) {
                if ((x & 15) === 0 || (y & 15) === 0) {
                    texDisco[y * 64 + x] = abgr(24, 24, 24);
                    continue;
                }
                const gx = x >> 4;
                const seed = (gx * 7 + gy * 13 + beat * 17) % 4;
                let r = 45, g = 45, b = 45;
                if (seed === 0) { r = 240; g = 45; b = 60; }
                else if (seed === 1) { r = 45; g = 240; b = 95; }
                else if (seed === 2) { r = 55; g = 115; b = 250; }
                else { r = 225; g = 185; b = 40; }
                if ((x & 15) > 4 && (x & 15) < 12 && (y & 15) > 4 && (y & 15) < 12) {
                    r = Math.min(255, r + 65); g = Math.min(255, g + 65); b = Math.min(255, b + 65);
                }
                texDisco[y * 64 + x] = abgr(r, g, b);
            }
        }
    }

    // 29: Psychedelic Warp
    if (active.has(29)) {
        const texWarp = textures[29];
        const t = time * 0.002;
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                const v = (Math.sin(x * 0.1 + t) + Math.cos(y * 0.1 + t) + Math.sin((x + y) * 0.05 - t) + 3) / 6;
                const r = Math.floor(Math.sin(v * Math.PI * 2) * 127 + 128);
                const g = Math.floor(Math.sin(v * Math.PI * 2 + 2) * 127 + 128);
                const b = Math.floor(Math.sin(v * Math.PI * 2 + 4) * 127 + 128);
                texWarp[y * 64 + x] = abgr(r, g, b);
            }
        }
    }

    // 30: Conveyor Belt
    if (active.has(30)) {
        const texConveyor = textures[30];
        const offset = Math.floor(time * 0.04) % 64;
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                const ax = (x + offset) & 63;
                let col = abgr(72, 74, 78);
                if (y < 4 || y > 59) col = abgr(38, 40, 44);
                else if ((ax & 15) < 4) col = abgr(32, 34, 38);
                else if ((ax & 15) === 4) col = abgr(118, 122, 130);
                if (y > 28 && y < 36) {
                    col = ((ax + y) & 15) < 8 ? abgr(235, 195, 25) : abgr(30, 30, 32);
                }
                texConveyor[y * 64 + x] = col;
            }
        }
    }

    // 34: Exit Portal Wall (Swirling emerald/cyan vortex inside dark steel gate)
    if (active.has(34)) {
        const texExit = textures[34];
        const t = time * 0.005;
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                if (x < 7 || x > 56 || y < 7 || y > 56) {
                    const edge = (x === 7 || x === 56 || y === 7 || y === 56) ? 130 : 48;
                    texExit[y * 64 + x] = abgr(edge, edge + 6, edge + 14);
                } else {
                    const dx = x - 32, dy = y - 32;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const ang = Math.atan2(dy, dx);
                    const swirl = Math.sin(dist * 0.45 - t * 2.2 + ang * 3);
                    const r = clampByte(15 + (swirl > 0.4 ? 85 : 0));
                    const g = clampByte(145 + swirl * 95);
                    const b = clampByte(185 + swirl * 65);
                    texExit[y * 64 + x] = abgr(r, g, b);
                }
            }
        }
    }
}

function getTextureAvgColor(texId) {
    if (texId === 0 || texId >= textures.length) return '#000000';
    const tex = textures[texId];
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < tex.length; i++) {
        const color = tex[i];
        r += color & 0xFF;
        g += (color >> 8) & 0xFF;
        b += (color >> 16) & 0xFF;
    }
    return `rgb(${Math.floor(r / tex.length)},${Math.floor(g / tex.length)},${Math.floor(b / tex.length)})`;
}
