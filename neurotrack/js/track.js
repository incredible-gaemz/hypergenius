// ========================================
// Track.js — Grid-based Track Editor and Rendering
// ========================================

const TILE_SIZE = 100;
const TILE_COLOR_GRASS = '#2b303a';
const TILE_COLOR_ROAD = '#1e1e24';
const TILE_COLOR_STRIPE = '#eebc1f';
const TILE_COLOR_WALL = '#ff3366';
const TILE_COLOR_BOOST = '#ff0055';
const TILE_COLOR_START = '#00ffcc';
const TILE_COLOR_ROUGH = '#5c4033'; // Mud brown
const TILE_COLOR_ICE = '#a0e6ff'; // Ice blue

const teleporterImg = new Image();
teleporterImg.src = 'img/teleporter.png';

// Tile types with their connection ports (top, right, bottom, left)
const TILE_TYPES = {
    EMPTY: { id: 0, ports: [0, 0, 0, 0], render: null },
    AUTO_DRAW: { id: 99, ports: [0, 0, 0, 0], render: renderAutoDraw },
    STRAIGHT_V: { id: 1, ports: [1, 0, 1, 0], render: renderStraightV },
    STRAIGHT_H: { id: 2, ports: [0, 1, 0, 1], render: renderStraightH },
    CURVE_TR: { id: 3, ports: [1, 1, 0, 0], render: renderCurveTR }, // Top & Right
    CURVE_BR: { id: 4, ports: [0, 1, 1, 0], render: renderCurveBR }, // Bottom & Right
    CURVE_BL: { id: 5, ports: [0, 0, 1, 1], render: renderCurveBL }, // Bottom & Left
    CURVE_TL: { id: 6, ports: [1, 0, 0, 1], render: renderCurveTL }, // Top & Left
    START_H: { id: 7, ports: [0, 1, 0, 1], render: renderStartH, isStart: true },
    START_V: { id: 8, ports: [1, 0, 1, 0], render: renderStartV, isStart: true },
    CROSSROAD_H_OVER: { id: 9, ports: [1, 1, 1, 1], render: renderCrossroadHOver },
    START_CURVE_TR: { id: 10, ports: [1, 1, 0, 0], render: renderStartCurveTR, isStart: true },
    START_CURVE_BR: { id: 11, ports: [0, 1, 1, 0], render: renderStartCurveBR, isStart: true },
    START_CURVE_BL: { id: 12, ports: [0, 0, 1, 1], render: renderStartCurveBL, isStart: true },
    START_CURVE_TL: { id: 13, ports: [1, 0, 0, 1], render: renderStartCurveTL, isStart: true },
    BOTTLENECK_H: { id: 14, ports: [0, 1, 0, 1], render: renderBottleneckH },
    BOTTLENECK_V: { id: 15, ports: [1, 0, 1, 0], render: renderBottleneckV },
    BOOST_UP: { id: 16, ports: [1, 0, 1, 0], render: renderBoostUp },
    BOOST_RIGHT: { id: 17, ports: [0, 1, 0, 1], render: renderBoostRight },
    BOOST_DOWN: { id: 18, ports: [1, 0, 1, 0], render: renderBoostDown },
    BOOST_LEFT: { id: 19, ports: [0, 1, 0, 1], render: renderBoostLeft },
    BOTTLENECK_CURVE_TR: { id: 20, ports: [1, 1, 0, 0], render: renderBottleneckCurveTR },
    BOTTLENECK_CURVE_BR: { id: 21, ports: [0, 1, 1, 0], render: renderBottleneckCurveBR },
    BOTTLENECK_CURVE_BL: { id: 22, ports: [0, 0, 1, 1], render: renderBottleneckCurveBL },
    BOTTLENECK_CURVE_TL: { id: 23, ports: [1, 0, 0, 1], render: renderBottleneckCurveTL },
    SPLIT_UP: { id: 24, ports: [0, 1, 1, 1], render: renderSplitUp },
    SPLIT_RIGHT: { id: 25, ports: [1, 0, 1, 1], render: renderSplitRight },
    SPLIT_DOWN: { id: 26, ports: [1, 1, 0, 1], render: renderSplitDown },
    SPLIT_LEFT: { id: 27, ports: [1, 1, 1, 0], render: renderSplitLeft },
    RAMP_UP: { id: 28, ports: [1, 0, 1, 0], render: renderRampUp },
    RAMP_RIGHT: { id: 29, ports: [0, 1, 0, 1], render: renderRampRight },
    RAMP_DOWN: { id: 30, ports: [1, 0, 1, 0], render: renderRampDown },
    RAMP_LEFT: { id: 31, ports: [0, 1, 0, 1], render: renderRampLeft },
    TELEPORT_UP: { id: 32, ports: [0, 0, 1, 0], render: renderTeleportUp },
    TELEPORT_RIGHT: { id: 33, ports: [0, 0, 0, 1], render: renderTeleportRight },
    TELEPORT_DOWN: { id: 34, ports: [1, 0, 0, 0], render: renderTeleportDown },
    TELEPORT_LEFT: { id: 35, ports: [0, 1, 0, 0], render: renderTeleportLeft },
    ROUGH_STRAIGHT_V: { id: 36, ports: [1, 0, 1, 0], render: renderRoughStraightV },
    ROUGH_STRAIGHT_H: { id: 37, ports: [0, 1, 0, 1], render: renderRoughStraightH },
    ROUGH_CURVE_TR: { id: 38, ports: [1, 1, 0, 0], render: renderRoughCurveTR },
    ROUGH_CURVE_BR: { id: 39, ports: [0, 1, 1, 0], render: renderRoughCurveBR },
    ROUGH_CURVE_BL: { id: 40, ports: [0, 0, 1, 1], render: renderRoughCurveBL },
    ROUGH_CURVE_TL: { id: 41, ports: [1, 0, 0, 1], render: renderRoughCurveTL },
    ICE_STRAIGHT_V: { id: 42, ports: [1, 0, 1, 0], render: renderIceStraightV },
    ICE_STRAIGHT_H: { id: 43, ports: [0, 1, 0, 1], render: renderIceStraightH },
    ICE_CURVE_TR: { id: 44, ports: [1, 1, 0, 0], render: renderIceCurveTR },
    ICE_CURVE_BR: { id: 45, ports: [0, 1, 1, 0], render: renderIceCurveBR },
    ICE_CURVE_BL: { id: 46, ports: [0, 0, 1, 1], render: renderIceCurveBL },
    ICE_CURVE_TL: { id: 47, ports: [1, 0, 0, 1], render: renderIceCurveTL },
    INTERSECTION: { id: 48, ports: [1, 1, 1, 1], render: renderIntersection },
    BOUNCY_STRAIGHT_V: { id: 49, ports: [1, 0, 1, 0], render: renderBouncyStraightV },
    BOUNCY_STRAIGHT_H: { id: 50, ports: [0, 1, 0, 1], render: renderBouncyStraightH },
    BOUNCY_CURVE_TR: { id: 51, ports: [1, 1, 0, 0], render: renderBouncyCurveTR },
    BOUNCY_CURVE_BR: { id: 52, ports: [0, 1, 1, 0], render: renderBouncyCurveBR },
    BOUNCY_CURVE_BL: { id: 53, ports: [0, 0, 1, 1], render: renderBouncyCurveBL },
    BOUNCY_CURVE_TL: { id: 54, ports: [1, 0, 0, 1], render: renderBouncyCurveTL },
    PUDDLE_STRAIGHT_V: { id: 55, ports: [1, 0, 1, 0], render: renderPuddleStraightV },
    PUDDLE_STRAIGHT_H: { id: 56, ports: [0, 1, 0, 1], render: renderPuddleStraightH },
    PUDDLE_CURVE_TR: { id: 57, ports: [1, 1, 0, 0], render: renderPuddleCurveTR },
    PUDDLE_CURVE_BR: { id: 58, ports: [0, 1, 1, 0], render: renderPuddleCurveBR },
    PUDDLE_CURVE_BL: { id: 59, ports: [0, 0, 1, 1], render: renderPuddleCurveBL },
    PUDDLE_CURVE_TL: { id: 60, ports: [1, 0, 0, 1], render: renderPuddleCurveTL },
    FAST_STRAIGHT_V: { id: 61, ports: [1, 0, 1, 0], render: renderFastStraightV },
    FAST_STRAIGHT_H: { id: 62, ports: [0, 1, 0, 1], render: renderFastStraightH },
    FAST_CURVE_TR: { id: 63, ports: [1, 1, 0, 0], render: renderFastCurveTR },
    FAST_CURVE_BR: { id: 64, ports: [0, 1, 1, 0], render: renderFastCurveBR },
    FAST_CURVE_BL: { id: 65, ports: [0, 0, 1, 1], render: renderFastCurveBL },
    FAST_CURVE_TL: { id: 66, ports: [1, 0, 0, 1], render: renderFastCurveTL },
    CROSSROAD_V_OVER: { id: 67, ports: [1, 1, 1, 1], render: renderCrossroadVOver },
    DEAD_END_UP: { id: 68, ports: [0, 0, 1, 0], render: renderDeadEndUp },
    DEAD_END_RIGHT: { id: 69, ports: [0, 0, 0, 1], render: renderDeadEndRight },
    DEAD_END_DOWN: { id: 70, ports: [1, 0, 0, 0], render: renderDeadEndDown },
    DEAD_END_LEFT: { id: 71, ports: [0, 1, 0, 0], render: renderDeadEndLeft }
};

// ========================================
// Tile Render Functions
// ========================================

function renderIntersection(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    const hw = size * 0.85; 
    const iw = size * 0.80; 
    
    ctx.fillStyle = wallColor;
    ctx.fillRect(x + (size - hw) / 2, y, hw, size);
    ctx.fillRect(x, y + (size - hw) / 2, size, hw);
    
    ctx.fillStyle = roadColor;
    ctx.fillRect(x + (size - iw) / 2, y, iw, size);
    ctx.fillRect(x, y + (size - iw) / 2, size, iw);
}

function renderAutoDraw(ctx, x, y, size) {
    ctx.fillStyle = 'rgba(200, 100, 255, 0.5)';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#c864ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(x + 5, y + 5, size - 10, size - 10);
    ctx.setLineDash([]);
}

function renderStraightV(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, roadColor, wallColor); }
function renderStraightH(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, roadColor, wallColor); }
function renderCurveTR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, roadColor, wallColor); }
function renderCurveBR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, roadColor, wallColor); }
function renderCurveBL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, roadColor, wallColor); }
function renderCurveTL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, roadColor, wallColor); }

function renderRoughStraightV(ctx, x, y, size) { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, TILE_COLOR_ROUGH); }
function renderRoughStraightH(ctx, x, y, size) { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, TILE_COLOR_ROUGH); }
function renderRoughCurveTR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, TILE_COLOR_ROUGH); }
function renderRoughCurveBR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, TILE_COLOR_ROUGH); }
function renderRoughCurveBL(ctx, x, y, size) { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, TILE_COLOR_ROUGH); }
function renderRoughCurveTL(ctx, x, y, size) { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, TILE_COLOR_ROUGH); }

function renderIceStraightV(ctx, x, y, size) { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, TILE_COLOR_ICE, '#ffffff'); }
function renderIceStraightH(ctx, x, y, size) { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, TILE_COLOR_ICE, '#ffffff'); }
function renderIceCurveTR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, TILE_COLOR_ICE, '#ffffff'); }
function renderIceCurveBR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, TILE_COLOR_ICE, '#ffffff'); }
function renderIceCurveBL(ctx, x, y, size) { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, TILE_COLOR_ICE, '#ffffff'); }
function renderIceCurveTL(ctx, x, y, size) { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, TILE_COLOR_ICE, '#ffffff'); }

const TILE_COLOR_BOUNCY = '#800080';
function renderBouncyStraightV(ctx, x, y, size) { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }
function renderBouncyStraightH(ctx, x, y, size) { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }
function renderBouncyCurveTR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }
function renderBouncyCurveBR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }
function renderBouncyCurveBL(ctx, x, y, size) { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }
function renderBouncyCurveTL(ctx, x, y, size) { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, TILE_COLOR_ROAD, TILE_COLOR_BOUNCY); }

const TILE_COLOR_PUDDLE = '#0066aa';
function renderPuddleStraightV(ctx, x, y, size) { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, TILE_COLOR_PUDDLE, '#3399ff'); }
function renderPuddleStraightH(ctx, x, y, size) { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, TILE_COLOR_PUDDLE, '#3399ff'); }
function renderPuddleCurveTR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, TILE_COLOR_PUDDLE, '#3399ff'); }
function renderPuddleCurveBR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, TILE_COLOR_PUDDLE, '#3399ff'); }
function renderPuddleCurveBL(ctx, x, y, size) { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, TILE_COLOR_PUDDLE, '#3399ff'); }
function renderPuddleCurveTL(ctx, x, y, size) { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, TILE_COLOR_PUDDLE, '#3399ff'); }

const TILE_COLOR_FAST = '#ffaa00'; // Orange
function renderFastStraightV(ctx, x, y, size) { drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, TILE_COLOR_FAST, '#ffdd44'); }
function renderFastStraightH(ctx, x, y, size) { drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, TILE_COLOR_FAST, '#ffdd44'); }
function renderFastCurveTR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, TILE_COLOR_FAST, '#ffdd44'); }
function renderFastCurveBR(ctx, x, y, size) { drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, TILE_COLOR_FAST, '#ffdd44'); }
function renderFastCurveBL(ctx, x, y, size) { drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, TILE_COLOR_FAST, '#ffdd44'); }
function renderFastCurveTL(ctx, x, y, size) { drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, TILE_COLOR_FAST, '#ffdd44'); }

function renderStartH(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, roadColor, wallColor);
    drawStartLine(ctx, x + size / 2, y + size / 2, size, false);
}
function renderStartV(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, roadColor, wallColor);
    drawStartLine(ctx, x + size / 2, y + size / 2, size, true);
}
function drawOverpassBridge(ctx, x, y, size, isHorizontal, roadColor = '#1e1e24', wallColor = '#cccccc') {
    const roadOffset = size * 0.10;
    const roadWidth = size * 0.80;
    const wallOffset = size * 0.075;
    const wallThickness = size * 0.025;
    const bleed = 0.75; // Overlap into neighboring straight tiles to prevent subpixel AA seams

    ctx.save();
    if (isHorizontal) {
        // Drop shadow cast onto the underpass deck (kept inside tile X bounds)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.fillRect(x, y + wallOffset - 5, size, 5);
        ctx.fillRect(x, y + size - wallOffset, size, 5);

        // Side guardrails along top and bottom only (no end-cap border across road seams)
        ctx.fillStyle = wallColor;
        ctx.fillRect(x - bleed, y + wallOffset, size + bleed * 2, wallThickness);
        ctx.fillRect(x - bleed, y + size - wallOffset - wallThickness, size + bleed * 2, wallThickness);

        // Continuous matte asphalt deck
        ctx.fillStyle = roadColor;
        ctx.fillRect(x - bleed, y + roadOffset, size + bleed * 2, roadWidth);

        // Center line dashes
        ctx.beginPath();
        ctx.moveTo(x, y + size / 2);
        ctx.lineTo(x + size, y + size / 2);
        ctx.lineWidth = 2;
        ctx.setLineDash([15, 15]);
        ctx.strokeStyle = '#eebc1f';
        ctx.stroke();
        ctx.setLineDash([]);
    } else {
        // Drop shadow cast onto the underpass deck (kept inside tile Y bounds)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.fillRect(x + wallOffset - 5, y, 5, size);
        ctx.fillRect(x + size - wallOffset, y, 5, size);

        // Side guardrails along left and right only
        ctx.fillStyle = wallColor;
        ctx.fillRect(x + wallOffset, y - bleed, wallThickness, size + bleed * 2);
        ctx.fillRect(x + size - wallOffset - wallThickness, y - bleed, wallThickness, size + bleed * 2);

        // Continuous matte asphalt deck
        ctx.fillStyle = roadColor;
        ctx.fillRect(x + roadOffset, y - bleed, roadWidth, size + bleed * 2);

        // Center line dashes
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y);
        ctx.lineTo(x + size / 2, y + size);
        ctx.lineWidth = 2;
        ctx.setLineDash([15, 15]);
        ctx.strokeStyle = '#eebc1f';
        ctx.stroke();
        ctx.setLineDash([]);
    }
    ctx.restore();
}

function renderCrossroadHOver(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    // Underpass
    drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, roadColor, wallColor);
    // Overpass
    drawOverpassBridge(ctx, x, y, size, true, roadColor, wallColor);
}

function renderCrossroadVOver(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    // Underpass
    drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, roadColor, wallColor);
    // Overpass
    drawOverpassBridge(ctx, x, y, size, false, roadColor, wallColor);
}

function renderStartCurveTR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadCurve(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, roadColor, wallColor);
    const cx = x + size, cy = y, R = size / 2, a = 3 * Math.PI / 4;
    drawStartLineRotated(ctx, cx + Math.cos(a)*R, cy + Math.sin(a)*R, size, a);
}
function renderStartCurveBR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadCurve(ctx, x + size, y + size, size / 2, Math.PI, Math.PI * 1.5, size, roadColor, wallColor);
    const cx = x + size, cy = y + size, R = size / 2, a = 5 * Math.PI / 4;
    drawStartLineRotated(ctx, cx + Math.cos(a)*R, cy + Math.sin(a)*R, size, a);
}
function renderStartCurveBL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadCurve(ctx, x, y + size, size / 2, Math.PI * 1.5, Math.PI * 2, size, roadColor, wallColor);
    const cx = x, cy = y + size, R = size / 2, a = 7 * Math.PI / 4;
    drawStartLineRotated(ctx, cx + Math.cos(a)*R, cy + Math.sin(a)*R, size, a);
}
function renderStartCurveTL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadCurve(ctx, x, y, size / 2, 0, Math.PI / 2, size, roadColor, wallColor);
    const cx = x, cy = y, R = size / 2, a = Math.PI / 4;
    drawStartLineRotated(ctx, cx + Math.cos(a)*R, cy + Math.sin(a)*R, size, a);
}

function drawBottleneckShape(ctx, cx, cy, size, isVertical, isWhiteCollision = false, roadColor = '#1e1e24', wallColor = '#cccccc') {
    ctx.save();
    ctx.translate(cx, cy);
    if (isVertical) ctx.rotate(Math.PI / 2);

    const length = size; // no overlap needed with cache
    const l2 = length / 2;
    
    const drawShape = (wBig, wSmall, color) => {
        const wb = wBig / 2;
        const ws = wSmall / 2;
        ctx.beginPath();
        ctx.moveTo(-l2, -wb);
        ctx.bezierCurveTo(-l2 * 0.4, -wb, -l2 * 0.4, -ws, 0, -ws);
        ctx.bezierCurveTo( l2 * 0.4, -ws,  l2 * 0.4, -wb, l2, -wb);
        
        ctx.lineTo(l2, wb);
        ctx.bezierCurveTo( l2 * 0.4, wb,  l2 * 0.4, ws, 0, ws);
        ctx.bezierCurveTo(-l2 * 0.4, ws, -l2 * 0.4, wb, -l2, wb);
        ctx.closePath();
        
        ctx.fillStyle = color;
        ctx.fill();
    };

    if (isWhiteCollision) {
        drawShape(size * 0.8, size * 0.4, '#ffffff');
    } else {
        drawShape(size * 0.85, size * 0.45, wallColor); // border
        drawShape(size * 0.80, size * 0.40, roadColor); // road
        
        // Center line
        ctx.beginPath(); ctx.moveTo(-l2, 0); ctx.lineTo(l2, 0);
        ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
        ctx.strokeStyle = '#eebc1f';
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    ctx.restore();
}

function renderBottleneckV(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckShape(ctx, x + size / 2, y + size / 2, size, true, false, roadColor, wallColor);
}
function renderBottleneckH(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckShape(ctx, x + size / 2, y + size / 2, size, false, false, roadColor, wallColor);
}

function drawBoostArrows(ctx, cx, cy, angle, size) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 15;
    
    for (let i = -0.5; i <= 0.5; i += 1) {
        ctx.beginPath();
        const ox = i * (size * 0.3);
        ctx.moveTo(ox - size * 0.1, -size * 0.3);
        ctx.lineTo(ox + size * 0.2, 0);
        ctx.lineTo(ox - size * 0.1, size * 0.3);
        ctx.lineTo(ox - size * 0.0, 0);
        ctx.fill();
    }
    ctx.restore();
}

function renderBoostUp(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, roadColor, wallColor);
    drawBoostArrows(ctx, x + size/2, y + size/2, -Math.PI/2, size);
}
function renderBoostRight(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, roadColor, wallColor);
    drawBoostArrows(ctx, x + size/2, y + size/2, 0, size);
}
function renderBoostDown(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x + size / 2, y, x + size / 2, y + size, size, roadColor, wallColor);
    drawBoostArrows(ctx, x + size/2, y + size/2, Math.PI/2, size);
}
function renderBoostLeft(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawRoadPath(ctx, x, y + size / 2, x + size, y + size / 2, size, roadColor, wallColor);
    drawBoostArrows(ctx, x + size/2, y + size/2, Math.PI, size);
}

// ========================================
// Road Drawing Helpers
// ========================================

// Seeded simple hash for deterministic "random" tire marks per position
function _tireHash(a, b, i) {
    let h = (a * 2654435761 + b * 40503 + i * 12345) >>> 0;
    return (h % 1000) / 1000;
}

function drawRoadPath(ctx, x1, y1, x2, y2, size, roadColor = '#1e1e24', borderColor = '#cccccc') {
    // Outer border (clean white/grey)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = size * 0.85; ctx.lineCap = 'butt';
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    // Inner dark road (matte asphalt)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = size * 0.80;
    ctx.strokeStyle = roadColor;
    ctx.stroke();

    // Center line (clean yellow/white dashes)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
    ctx.strokeStyle = '#eebc1f';
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawRoadCurve(ctx, cx, cy, radius, startAngle, endAngle, size, roadColor = '#1e1e24', borderColor = '#cccccc') {
    // Outer border
    ctx.beginPath(); ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.lineWidth = size * 0.85; ctx.lineCap = 'butt';
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    // Inner dark road
    ctx.beginPath(); ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.lineWidth = size * 0.80;
    ctx.strokeStyle = roadColor;
    ctx.stroke();

    // Center line
    ctx.beginPath(); ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
    ctx.strokeStyle = '#eebc1f';
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawBottleneckCurveShape(ctx, cx, cy, radius, startAngle, endAngle, size, isWhiteCollision = false, roadColor = '#1e1e24', wallColor = '#cccccc') {
    const drawArcShape = (wMax, wMin, color) => {
        const steps = 20;
        const angleRange = endAngle - startAngle;
        
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const currentAngle = startAngle + t * angleRange;
            const blend = (1 - Math.cos(t * Math.PI * 2)) / 2;
            const w = wMax - blend * (wMax - wMin);
            const rOuter = radius + w / 2;
            ctx.lineTo(cx + Math.cos(currentAngle) * rOuter, cy + Math.sin(currentAngle) * rOuter);
        }
        for (let i = steps; i >= 0; i--) {
            const t = i / steps;
            const currentAngle = startAngle + t * angleRange;
            const blend = (1 - Math.cos(t * Math.PI * 2)) / 2;
            const w = wMax - blend * (wMax - wMin);
            const rInner = radius - w / 2;
            ctx.lineTo(cx + Math.cos(currentAngle) * rInner, cy + Math.sin(currentAngle) * rInner);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    };

    if (isWhiteCollision) {
        drawArcShape(size * 0.8, size * 0.4, '#ffffff');
    } else {
        drawArcShape(size * 0.85, size * 0.45, wallColor);
        drawArcShape(size * 0.80, size * 0.40, roadColor);
        
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
        ctx.strokeStyle = '#eebc1f';
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

function renderBottleneckCurveTR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckCurveShape(ctx, x + size, y, size / 2, Math.PI / 2, Math.PI, size, false, roadColor, wallColor);
}
function renderBottleneckCurveBR(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckCurveShape(ctx, x + size, y + size, size / 2, Math.PI, 3 * Math.PI / 2, size, false, roadColor, wallColor);
}
function renderBottleneckCurveBL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckCurveShape(ctx, x, y + size, size / 2, 3 * Math.PI / 2, 2 * Math.PI, size, false, roadColor, wallColor);
}
function renderBottleneckCurveTL(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawBottleneckCurveShape(ctx, x, y, size / 2, 0, Math.PI / 2, size, false, roadColor, wallColor);
}

function drawSplitTile(ctx, cx, cy, size, rotAngle, roadColor = '#1e1e24', wallColor = '#cccccc') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotAngle);

    const s2 = size / 2;
    const hw = (size * 0.85) / 2; // 42.5px
    const rw = (size * 0.80) / 2; // 40.0px

    // 1) Fill walls background across full junction width (matching size * 0.85 of all tracks)
    ctx.fillStyle = wallColor;
    ctx.fillRect(-s2, -hw, size, hw * 2);    // Horizontal outer wall bar
    ctx.fillRect(-hw, -hw, hw * 2, s2 + hw); // Down branch outer wall bar

    // 2) Fill road surface on top (leaving exact 2.5px walls matching size * 0.80 of all tracks)
    ctx.fillStyle = roadColor;
    ctx.fillRect(-s2 - 0.5, -rw, size + 1, rw * 2); // Horizontal road
    ctx.fillRect(-rw, -rw, rw * 2, s2 + rw + 0.5);   // Down branch road

    // 3) Centerline dashes
    ctx.beginPath();
    ctx.moveTo(-s2, 0); ctx.lineTo(s2, 0);
    ctx.moveTo(0, 0); ctx.lineTo(0, s2);
    ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
    ctx.strokeStyle = '#eebc1f';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
}

function renderSplitUp(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawSplitTile(ctx, x + size / 2, y + size / 2, size, 0, roadColor, wallColor);
}
function renderSplitRight(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawSplitTile(ctx, x + size / 2, y + size / 2, size, Math.PI / 2, roadColor, wallColor);
}
function renderSplitDown(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawSplitTile(ctx, x + size / 2, y + size / 2, size, Math.PI, roadColor, wallColor);
}
function renderSplitLeft(ctx, x, y, size, pairInfo, roadColor = '#1e1e24', wallColor = '#cccccc') {
    drawSplitTile(ctx, x + size / 2, y + size / 2, size, -Math.PI / 2, roadColor, wallColor);
}

function renderRamp(ctx, x, y, size, direction, roadColor = '#1e1e24', wallColor = '#cccccc') {
    ctx.save();
    ctx.translate(x + size/2, y + size/2);
    if (direction === 'RIGHT') ctx.rotate(0);
    else if (direction === 'DOWN') ctx.rotate(Math.PI/2);
    else if (direction === 'LEFT') ctx.rotate(Math.PI);
    else if (direction === 'UP') ctx.rotate(-Math.PI/2);
    
    const lipX = size * 0.3;
    const entryX = -size / 2 - 0.5; // Slight overlap to avoid seams
    
    // Draw Border
    ctx.fillStyle = wallColor;
    ctx.beginPath();
    ctx.moveTo(entryX, -size * 0.425);
    ctx.lineTo(lipX, -size * 0.425);
    ctx.lineTo(lipX, size * 0.425);
    ctx.lineTo(entryX, size * 0.425);
    ctx.fill();
    
    // Draw Road
    ctx.fillStyle = roadColor;
    ctx.beginPath();
    ctx.moveTo(entryX, -size * 0.4);
    ctx.lineTo(lipX - 5, -size * 0.4);
    ctx.lineTo(lipX - 5, size * 0.4);
    ctx.lineTo(entryX, size * 0.4);
    ctx.fill();
    
    // Draw dashed center line
    ctx.beginPath();
    ctx.moveTo(entryX, 0);
    ctx.lineTo(lipX, 0); // Stop at the lip so it doesn't peek out
    ctx.lineWidth = 2; ctx.setLineDash([15, 15]);
    ctx.strokeStyle = '#eebc1f';
    ctx.stroke();
    ctx.setLineDash([]);
    
    const rampWidth = size * 0.7;
    const rampLength = size * 0.6;
    const rampStartX = lipX - rampLength;
    
    const grad = ctx.createLinearGradient(rampStartX, 0, lipX, 0);
    grad.addColorStop(0, roadColor);
    grad.addColorStop(1, '#666666');
    
    ctx.fillStyle = grad;
    ctx.fillRect(rampStartX, -rampWidth/2, rampLength, rampWidth);
    
    ctx.fillStyle = '#ff5500';
    ctx.fillRect(lipX - 5, -rampWidth/2, 5, rampWidth);
    
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(lipX - rampLength/2 - 10, -rampWidth/4, rampLength/2, 2);
    ctx.fillRect(lipX - rampLength/4 - 10, rampWidth/4, rampLength/4, 2);
    
    ctx.restore();
}

function renderRampUp(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderRamp(ctx, x, y, size, 'UP', roadColor, wallColor); }
function renderRampRight(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderRamp(ctx, x, y, size, 'RIGHT', roadColor, wallColor); }
function renderRampDown(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderRamp(ctx, x, y, size, 'DOWN', roadColor, wallColor); }
function renderRampLeft(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderRamp(ctx, x, y, size, 'LEFT', roadColor, wallColor); }



// ========================================
// Teleporters
// ========================================

function renderTeleport(ctx, x, y, size, dir, pairInfo = null, roadColor = '#1e1e24', wallColor = '#cccccc') {
    ctx.save();
    ctx.translate(x + size/2, y + size/2);
    
    if (dir === 'RIGHT') ctx.rotate(Math.PI/2);
    else if (dir === 'DOWN') ctx.rotate(Math.PI);
    else if (dir === 'LEFT') ctx.rotate(-Math.PI/2);
    
    // Draw the road from the bottom edge to the center, ending abruptly.
    ctx.strokeStyle = wallColor;
    ctx.lineCap = 'butt';
    ctx.lineWidth = size * 0.85;
    ctx.beginPath(); ctx.moveTo(0, size/2); ctx.lineTo(0, 0); ctx.stroke();
    
    ctx.strokeStyle = roadColor;
    ctx.lineWidth = size * 0.8;
    ctx.beginPath(); ctx.moveTo(0, size/2); ctx.lineTo(0, 0); ctx.stroke();
    
    ctx.strokeStyle = '#eebc1f';
    ctx.lineWidth = 2;
    ctx.setLineDash([15, 15]);
    ctx.beginPath(); ctx.moveTo(0, size/2); ctx.lineTo(0, 0); ctx.stroke();
    ctx.setLineDash([]);
    
    const themeColor = (pairInfo && pairInfo.color) ? pairInfo.color : '#00e5ff';
    const filter = (pairInfo && pairInfo.filter) ? pairInfo.filter : 'none';

    // Draw the portal image with pair-specific hue shift
    const imgSize = size * 0.7; // size is 100, so 70x70
    if (teleporterImg.complete && teleporterImg.naturalWidth > 0) {
        ctx.save();
        if (filter && filter !== 'none') {
            ctx.filter = filter;
        }
        ctx.drawImage(teleporterImg, -imgSize/2, -imgSize/2, imgSize, imgSize);
        ctx.restore();
    } else {
        // fallback
        ctx.fillStyle = themeColor;
        ctx.beginPath(); ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2); ctx.fill();
    }
    
    // Outer energy glow ring tinted to the portal pair's color
    ctx.save();
    ctx.shadowColor = themeColor;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.33, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
}

function renderTeleportUp(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderTeleport(ctx, x, y, size, 'UP', pairInfo, roadColor, wallColor); }
function renderTeleportRight(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderTeleport(ctx, x, y, size, 'RIGHT', pairInfo, roadColor, wallColor); }
function renderTeleportDown(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderTeleport(ctx, x, y, size, 'DOWN', pairInfo, roadColor, wallColor); }
function renderTeleportLeft(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderTeleport(ctx, x, y, size, 'LEFT', pairInfo, roadColor, wallColor); }

function renderDeadEnd(ctx, x, y, size, dir, roadColor = '#1e1e24', wallColor = '#cccccc') {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    let rot = 0;
    if (dir === 'RIGHT') rot = Math.PI / 2;
    else if (dir === 'DOWN') rot = Math.PI;
    else if (dir === 'LEFT') rot = -Math.PI / 2;
    ctx.rotate(rot);

    // 1. Road border (exact match to drawRoadPath: 85% width #cccccc)
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(0, 0);
    ctx.lineWidth = size * 0.85;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = wallColor;
    ctx.stroke();

    // 2. Road asphalt (exact match to drawRoadPath: 80% width #1e1e24)
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(0, 0);
    ctx.lineWidth = size * 0.80;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = roadColor;
    ctx.stroke();

    // 3. Center line (exact match to drawRoadPath: 2px width, [15, 15] dash, #eebc1f)
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(0, 8);
    ctx.lineWidth = 2;
    ctx.lineCap = 'butt';
    ctx.setLineDash([15, 15]);
    ctx.lineDashOffset = -10;
    ctx.strokeStyle = TILE_COLOR_STRIPE;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // 4. Hazard Barrier across the dead end
    const bw = size * 0.85 + 6;
    const bh = 14;
    ctx.save();
    ctx.translate(-bw / 2, -bh / 2);
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, bw, bh);

    // Diagonal hazard stripes on the barrier (Yellow & Dark)
    ctx.beginPath();
    ctx.rect(0, 0, bw, bh);
    ctx.clip();
    for (let sx = -bh * 2; sx < bw + bh * 2; sx += 14) {
        ctx.fillStyle = (Math.floor(sx / 14) % 2 === 0) ? '#1e1e24' : '#eebc1f';
        ctx.beginPath();
        ctx.moveTo(sx, bh);
        ctx.lineTo(sx + 10, bh);
        ctx.lineTo(sx + 18, 0);
        ctx.lineTo(sx + 8, 0);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();

    // Steel frame around barricade
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

    // Steel support base plates at ends of barricade
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(-bw / 2 + 4, bh / 2, 8, 4);
    ctx.fillRect(bw / 2 - 12, bh / 2, 8, 4);

    ctx.restore();
}

function renderDeadEndUp(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderDeadEnd(ctx, x, y, size, 'UP', roadColor, wallColor); }
function renderDeadEndRight(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderDeadEnd(ctx, x, y, size, 'RIGHT', roadColor, wallColor); }
function renderDeadEndDown(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderDeadEnd(ctx, x, y, size, 'DOWN', roadColor, wallColor); }
function renderDeadEndLeft(ctx, x, y, size, pairInfo, roadColor, wallColor) { renderDeadEnd(ctx, x, y, size, 'LEFT', roadColor, wallColor); }

// ========================================
// Start/Finish Line
// ========================================

function drawStartLine(ctx, cx, cy, size, isVertical) {
    const roadW = size * 0.75;
    const squares = 8;
    const sqSize = roadW / squares;

    if (isVertical) {
        // Checkerboard across horizontal band on a vertical road
        const startX = cx - roadW / 2;
        const startY = cy - sqSize;
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < squares; col++) {
                ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
                ctx.fillRect(startX + col * sqSize, startY + row * sqSize, sqSize, sqSize);
            }
        }
    } else {
        // Checkerboard across vertical band on a horizontal road
        const startX = cx - sqSize;
        const startY = cy - roadW / 2;
        for (let row = 0; row < squares; row++) {
            for (let col = 0; col < 2; col++) {
                ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
                ctx.fillRect(startX + col * sqSize, startY + row * sqSize, sqSize, sqSize);
            }
        }
    }
}

function drawStartLineRotated(ctx, cx, cy, size, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    drawStartLine(ctx, 0, 0, size, true);
    ctx.restore();
}

// ========================================
// Track Class
// ========================================

const PORTAL_PALETTE = [
    { name: 'Cyan',    color: '#00e5ff', glow: 'rgba(0, 229, 255, 0.7)', filter: 'hue-rotate(0deg)' },
    { name: 'Orange',  color: '#ff7700', glow: 'rgba(255, 119, 0, 0.7)', filter: 'hue-rotate(180deg)' },
    { name: 'Purple',  color: '#b026ff', glow: 'rgba(176, 38, 255, 0.7)', filter: 'hue-rotate(75deg)' },
    { name: 'Lime',    color: '#39ff14', glow: 'rgba(57, 255, 20, 0.7)', filter: 'hue-rotate(270deg)' },
    { name: 'Yellow',  color: '#ffe600', glow: 'rgba(255, 230, 0, 0.7)', filter: 'hue-rotate(215deg)' },
    { name: 'Magenta', color: '#ff00aa', glow: 'rgba(255, 0, 170, 0.7)', filter: 'hue-rotate(105deg)' },
    { name: 'Red',     color: '#ff2a2a', glow: 'rgba(255, 42, 42, 0.7)', filter: 'hue-rotate(150deg)' },
    { name: 'Teal',    color: '#00ffcc', glow: 'rgba(0, 255, 204, 0.7)', filter: 'hue-rotate(330deg)' },
    { name: 'Blue',    color: '#3388ff', glow: 'rgba(51, 136, 255, 0.7)', filter: 'hue-rotate(30deg)' },
    { name: 'Coral',   color: '#ff5e7e', glow: 'rgba(255, 94, 126, 0.7)', filter: 'hue-rotate(125deg)' }
];

class Track {
    static getRoadColor(road) {
        switch (road) {
            case 'fast': return '#ffaa00';
            case 'ice': return '#a0e6ff';
            case 'puddle': return '#0066aa';
            case 'rough': return '#5c4033';
            default: return '#1e1e24';
        }
    }

    static getWallColor(wall) {
        switch (wall) {
            case 'bouncy': return '#b026ff';
            case 'slide': return '#00ffcc';
            default: return '#cccccc';
        }
    }

    constructor(cols = 16, rows = 12) {
        this.cols = cols;
        this.rows = rows;
        this.grid = new Uint8Array(cols * rows);
        this.autoGrid = new Uint32Array(cols * rows); // Tracks auto-drawn strokes (0 = manual, >0 = stroke ID)
        this.portals = []; // Array of { c, r, pairId }
        this.checkpoints = [];
        this.startPos = { x: 0, y: 0, angle: 0 };
        this.tileAttrs = {}; // Map "${c},${r}" -> { road: 'default', wall: 'default' }
        this.autoCheckpoints = true;
        this.customCheckpoints = []; // Array of { id, x1, y1, x2, y2 }

        this.cacheCanvas = null;
        this.cacheCtx = null;
        this.isDirty = true;
    }

    getTileAttrs(c, r) {
        if (!this.tileAttrs) this.tileAttrs = {};
        const key = `${c},${r}`;
        return this.tileAttrs[key] || { road: 'default', wall: 'default' };
    }

    setTileAttrs(c, r, road, wall) {
        if (!this.tileAttrs) this.tileAttrs = {};
        const key = `${c},${r}`;
        const current = this.tileAttrs[key] ? { ...this.tileAttrs[key] } : { road: 'default', wall: 'default' };
        if (road !== undefined && road !== null) current.road = road;
        if (wall !== undefined && wall !== null) current.wall = wall;
        if (current.road === 'default' && current.wall === 'default') {
            delete this.tileAttrs[key];
        } else {
            this.tileAttrs[key] = current;
        }
        this.markDirty();
    }

    markDirty() {
        this.isDirty = true;
    }

    addPortal(c, r) {
        if (!Array.isArray(this.portals)) this.portals = [];
        this.portals = this.portals.filter(p => p.c !== c || p.r !== r);
        
        const counts = {};
        for (const p of this.portals) {
            counts[p.pairId] = (counts[p.pairId] || 0) + 1;
        }
        
        let targetPairId = null;
        const sortedPairIds = Object.keys(counts).map(Number).sort((a, b) => a - b);
        for (const pid of sortedPairIds) {
            if (counts[pid] === 1) {
                targetPairId = pid;
                break;
            }
        }
        
        if (targetPairId === null) {
            let candidate = 0;
            while (counts[candidate] !== undefined && counts[candidate] >= 2) {
                candidate++;
            }
            targetPairId = candidate;
        }
        
        this.portals.push({ c, r, pairId: targetPairId });
        return targetPairId;
    }

    removePortal(c, r) {
        if (!Array.isArray(this.portals)) return;
        this.portals = this.portals.filter(p => p.c !== c || p.r !== r);
    }

    sanitizePortals() {
        if (!Array.isArray(this.portals)) this.portals = [];
        this.portals = this.portals.filter(p => {
            if (p.c < 0 || p.c >= this.cols || p.r < 0 || p.r >= this.rows) return false;
            const tid = this.getTile(p.c, p.r);
            return tid >= 32 && tid <= 35;
        });
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const tid = this.getTile(c, r);
                if (tid >= 32 && tid <= 35) {
                    const exists = this.portals.some(p => p.c === c && p.r === r);
                    if (!exists) {
                        this.addPortal(c, r);
                    }
                }
            }
        }
    }

    getPortalPartner(c, r) {
        this.sanitizePortals();
        const entry = this.portals.find(p => p.c === c && p.r === r);
        if (!entry) return null;
        const partner = this.portals.find(p => p.pairId === entry.pairId && (p.c !== c || p.r !== r));
        if (!partner) return null;
        const tid = this.getTile(partner.c, partner.r);
        if (tid < 32 || tid > 35) return null;
        return {
            c: partner.c,
            r: partner.r,
            tid: tid,
            pairId: entry.pairId
        };
    }

    getPortalInfo(c, r) {
        if (!Array.isArray(this.portals)) return null;
        const entry = this.portals.find(p => p.c === c && p.r === r);
        if (!entry) return null;
        const pal = PORTAL_PALETTE[entry.pairId % PORTAL_PALETTE.length];
        return {
            pairId: entry.pairId,
            pairNumber: entry.pairId + 1,
            label: `P${entry.pairId + 1}`,
            name: pal.name,
            color: pal.color,
            glow: pal.glow,
            filter: pal.filter
        };
    }

    setTile(c, r, typeId, strokeId = 0) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return;
        const oldId = this.grid[r * this.cols + c];
        this.grid[r * this.cols + c] = typeId;
        this.autoGrid[r * this.cols + c] = strokeId;

        if (typeId === 0 && this.tileAttrs) {
            delete this.tileAttrs[`${c},${r}`];
        }

        const wasPortal = oldId >= 32 && oldId <= 35;
        const isPortal = typeId >= 32 && typeId <= 35;
        if (wasPortal && !isPortal) {
            this.removePortal(c, r);
        } else if (isPortal && !wasPortal) {
            this.addPortal(c, r);
        }

        this.markDirty();
    }

    getTile(c, r) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return 0;
        return this.grid[r * this.cols + c];
    }

    isAuto(c, r) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return false;
        return this.autoGrid[r * this.cols + c] > 0;
    }

    getStrokeId(c, r) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return 0;
        return this.autoGrid[r * this.cols + c];
    }

    // Validates if the tile connections match up
    isValid() {
        let startCount = 0;
        let firstOpenReason = null;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const id = this.getTile(c, r);
                if (id === 0) continue;

                const type = Object.values(TILE_TYPES).find(t => t.id === id);
                if (!type) {
                    return { valid: false, reason: `Unknown tile ID ${id} at (${c}, ${r}).` };
                }
                if (type.isStart) startCount++;

                const ports = type.ports;
                
                // Helper to check if a missing connection is actually a valid ramp jump
                const isRampJump = (dir) => {
                    // dir: 0=Top, 1=Right, 2=Bottom, 3=Left
                    
                    // 1. Is this tile a ramp launching in this direction? (Exit port of a ramp is always valid)
                    if (dir === 0 && id === TILE_TYPES.RAMP_UP.id) return true;
                    if (dir === 1 && id === TILE_TYPES.RAMP_RIGHT.id) return true;
                    if (dir === 2 && id === TILE_TYPES.RAMP_DOWN.id) return true;
                    if (dir === 3 && id === TILE_TYPES.RAMP_LEFT.id) return true;
                    
                    // 2. Is this tile a landing pad receiving a car from a ramp?
                    // Scan in the direction of the missing connection for an opposing ramp
                    if (dir === 0) { // missing top connection, scan up for RAMP_DOWN
                        for (let y = r - 1; y >= 0; y--) {
                            const scanId = this.getTile(c, y);
                            if (scanId === TILE_TYPES.RAMP_DOWN.id) return true;
                            if (scanId !== 0) break; // blocked by another tile
                        }
                    } else if (dir === 1) { // missing right connection, scan right for RAMP_LEFT
                        for (let x = c + 1; x < this.cols; x++) {
                            const scanId = this.getTile(x, r);
                            if (scanId === TILE_TYPES.RAMP_LEFT.id) return true;
                            if (scanId !== 0) break;
                        }
                    } else if (dir === 2) { // missing bottom connection, scan down for RAMP_UP
                        for (let y = r + 1; y < this.rows; y++) {
                            const scanId = this.getTile(c, y);
                            if (scanId === TILE_TYPES.RAMP_UP.id) return true;
                            if (scanId !== 0) break;
                        }
                    } else if (dir === 3) { // missing left connection, scan left for RAMP_RIGHT
                        for (let x = c - 1; x >= 0; x--) {
                            const scanId = this.getTile(x, r);
                            if (scanId === TILE_TYPES.RAMP_RIGHT.id) return true;
                            if (scanId !== 0) break;
                        }
                    }
                    
                    return false;
                };

                // Check for first broken connection if loop is missing
                if (firstOpenReason === null) {
                    // Top
                    if (ports[0]) {
                        const adj = this.getTileType(c, r - 1);
                        if (!adj || !adj.ports[2]) {
                            if (!isRampJump(0)) firstOpenReason = `Tile at (${c}, ${r}) has an open top connection.`;
                        }
                    }
                    // Right
                    if (ports[1] && !firstOpenReason) {
                        const adj = this.getTileType(c + 1, r);
                        if (!adj || !adj.ports[3]) {
                            if (!isRampJump(1)) firstOpenReason = `Tile at (${c}, ${r}) has an open right connection.`;
                        }
                    }
                    // Bottom
                    if (ports[2] && !firstOpenReason) {
                        const adj = this.getTileType(c, r + 1);
                        if (!adj || !adj.ports[0]) {
                            if (!isRampJump(2)) firstOpenReason = `Tile at (${c}, ${r}) has an open bottom connection.`;
                        }
                    }
                    // Left
                    if (ports[3] && !firstOpenReason) {
                        const adj = this.getTileType(c - 1, r);
                        if (!adj || !adj.ports[1]) {
                            if (!isRampJump(3)) firstOpenReason = `Tile at (${c}, ${r}) has an open left connection.`;
                        }
                    }
                }
            }
        }
        
        if (startCount !== 1) {
            return { valid: false, reason: `Track must have exactly one START tile. Found ${startCount}.` };
        }

        // Validate portal pairs: each placed portal pair must have exactly 2 portals
        this.sanitizePortals();
        const pairCounts = {};
        for (const p of this.portals) {
            pairCounts[p.pairId] = (pairCounts[p.pairId] || 0) + 1;
        }
        for (const pid in pairCounts) {
            if (pairCounts[pid] !== 2) {
                return { valid: false, reason: `Portal pair P${Number(pid) + 1} is incomplete (found ${pairCounts[pid]} of 2 portals).` };
            }
        }

        // Check if there is a drivable closed loop from the Start tile
        this.computeCheckpoints();
        if (this.autoCheckpoints !== false) {
            if (!this.hasClosedLoop || !this.checkpoints || this.checkpoints.length < 3) {
                return { valid: false, reason: firstOpenReason || "Track must form a complete closed loop starting from the Start tile." };
            }
        } else if (!this.checkpoints || this.checkpoints.length < 1) {
            return { valid: false, reason: "Add at least one custom checkpoint gate when Auto Checkpoints is off." };
        }
        
        return { valid: true };
    }

    getTileType(c, r) {
        const id = this.getTile(c, r);
        return Object.values(TILE_TYPES).find(t => t.id === id) || TILE_TYPES.EMPTY;
    }

    static getTileForPorts(p1, p2) {
        if (p1 === undefined || p1 === null || p1 < 0) p1 = (p2 !== undefined && p2 >= 0) ? (p2 + 2) % 4 : 1;
        if (p2 === undefined || p2 === null || p2 < 0) p2 = (p1 !== undefined && p1 >= 0) ? (p1 + 2) % 4 : 3;
        const min = Math.min(p1, p2);
        const max = Math.max(p1, p2);
        if (min === 0 && max === 2) return TILE_TYPES.STRAIGHT_V.id;
        if (min === 1 && max === 3) return TILE_TYPES.STRAIGHT_H.id;
        if (min === 0 && max === 1) return TILE_TYPES.CURVE_TR.id;
        if (min === 1 && max === 2) return TILE_TYPES.CURVE_BR.id;
        if (min === 2 && max === 3) return TILE_TYPES.CURVE_BL.id;
        if (min === 0 && max === 3) return TILE_TYPES.CURVE_TL.id;
        return (min === 0 || min === 2) ? TILE_TYPES.STRAIGHT_V.id : TILE_TYPES.STRAIGHT_H.id;
    }

    getOpenNeighborPorts(c, r, ignoreC = -1, ignoreR = -1) {
        const open = [];
        // Up neighbor (c, r - 1): has ports[2] (pointing DOWN)
        if (r > 0 && !(c === ignoreC && r - 1 === ignoreR)) {
            const t = this.getTileType(c, r - 1);
            if (t.id !== 0 && t.ports && t.ports[2]) open.push(0); // entered from UP
        }
        // Right neighbor (c + 1, r): has ports[3] (pointing LEFT)
        if (c < this.cols - 1 && !(c + 1 === ignoreC && r === ignoreR)) {
            const t = this.getTileType(c + 1, r);
            if (t.id !== 0 && t.ports && t.ports[3]) open.push(1); // entered from RIGHT
        }
        // Down neighbor (c, r + 1): has ports[0] (pointing UP)
        if (r < this.rows - 1 && !(c === ignoreC && r + 1 === ignoreR)) {
            const t = this.getTileType(c, r + 1);
            if (t.id !== 0 && t.ports && t.ports[0]) open.push(2); // entered from DOWN
        }
        // Left neighbor (c - 1, r): has ports[1] (pointing RIGHT)
        if (c > 0 && !(c - 1 === ignoreC && r === ignoreR)) {
            const t = this.getTileType(c - 1, r);
            if (t.id !== 0 && t.ports && t.ports[1]) open.push(3); // entered from LEFT
        }
        return open;
    }

    static isStraightOrIntersection(id) {
        if (!id || id === 0) return false;
        if (id === 1 || id === 2) return true; // Straight V, H
        if (id >= 16 && id <= 19) return true; // Boost
        if (id === 36 || id === 37) return true; // Rough
        if (id === 42 || id === 43) return true; // Ice
        if (id === 49 || id === 50) return true; // Bouncy
        if (id === 55 || id === 56) return true; // Puddle
        if (id === 61 || id === 62) return true; // Fast
        if (id >= 24 && id <= 27) return true; // Splits (3-way)
        if (id === 9 || id === 67 || id === 48) return true; // Crossroads (4-way)
        return false;
    }

    static getIntersectionTile(existingId, incomingPorts = []) {
        if (!existingId || existingId === 0) {
            if (incomingPorts.length >= 2) return Track.getTileForPorts(incomingPorts[0], incomingPorts[1]);
            if (incomingPorts.length === 1) return Track.getTileForPorts(incomingPorts[0], (incomingPorts[0] + 2) % 4);
            return TILE_TYPES.STRAIGHT_H.id;
        }

        const type = Object.values(TILE_TYPES).find(t => t.id === existingId);
        if (!type || type.isStart) return existingId;

        const existingPorts = (type.ports || [0, 0, 0, 0]).map(p => Boolean(p));
        const combined = [...existingPorts];

        for (const p of incomingPorts) {
            if (p >= 0 && p <= 3) combined[p] = true;
        }

        const count = combined.filter(Boolean).length;

        // 4-way intersection / Crossroad
        if (count >= 4) {
            if (existingId === TILE_TYPES.STRAIGHT_V.id || 
                existingId === TILE_TYPES.BOOST_UP.id || 
                existingId === TILE_TYPES.BOOST_DOWN.id || 
                existingId === TILE_TYPES.CROSSROAD_V_OVER.id ||
                existingId === TILE_TYPES.SPLIT_RIGHT.id ||
                existingId === TILE_TYPES.SPLIT_LEFT.id) {
                return TILE_TYPES.CROSSROAD_V_OVER.id;
            }
            return TILE_TYPES.CROSSROAD_H_OVER.id;
        }

        // 3-way intersection (T-split)
        if (count === 3) {
            if (!combined[0]) return TILE_TYPES.SPLIT_UP.id;    // ports [0, 1, 1, 1] (Right, Bottom, Left)
            if (!combined[1]) return TILE_TYPES.SPLIT_RIGHT.id; // ports [1, 0, 1, 1] (Top, Bottom, Left)
            if (!combined[2]) return TILE_TYPES.SPLIT_DOWN.id;  // ports [1, 1, 0, 1] (Top, Right, Left)
            if (!combined[3]) return TILE_TYPES.SPLIT_LEFT.id;  // ports [1, 1, 1, 0] (Top, Right, Bottom)
        }

        // 2-way connection
        if (count === 2) {
            const active = [];
            for (let i = 0; i < 4; i++) {
                if (combined[i]) active.push(i);
            }
            return Track.getTileForPorts(active[0], active[1]);
        }

        // 1-way
        if (count === 1) {
            const p = combined.indexOf(true);
            return Track.getTileForPorts(p, (p + 2) % 4);
        }

        return existingId;
    }

    getCrossingTileId(existingId, p1, p2) {
        if (!existingId || existingId === 0) return null;
        if (Track.isStraightOrIntersection(existingId)) {
            const ports = [];
            if (p1 >= 0 && p1 <= 3) ports.push(p1);
            if (p2 >= 0 && p2 <= 3) ports.push(p2);
            return Track.getIntersectionTile(existingId, ports);
        }
        return null;
    }

    autoResolveTile(c, r, prefDx = 0, prefDy = 0, strokeId = 0) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return;
        if (!this.isAuto(c, r)) return; // Only modify auto-drawn tiles
        
        const currentId = this.getTile(c, r);
        if (currentId === 0) return; // Don't resolve empty grass
        
        const type = this.getTileType(c, r);
        if (type.isStart) return; // Don't overwrite Start tiles

        const openPorts = this.getOpenNeighborPorts(c, r);
        let bestMatch = null;

        if (openPorts.length >= 4) {
            bestMatch = TILE_TYPES.CROSSROAD_H_OVER;
        } else if (openPorts.length === 3) {
            if (!openPorts.includes(0)) bestMatch = TILE_TYPES.SPLIT_UP;
            else if (!openPorts.includes(1)) bestMatch = TILE_TYPES.SPLIT_RIGHT;
            else if (!openPorts.includes(2)) bestMatch = TILE_TYPES.SPLIT_DOWN;
            else if (!openPorts.includes(3)) bestMatch = TILE_TYPES.SPLIT_LEFT;
        } else if (openPorts.length === 2) {
            const tileId = Track.getTileForPorts(openPorts[0], openPorts[1]);
            const match = Object.values(TILE_TYPES).find(t => t.id === tileId);
            if (match) bestMatch = match;
        } else if (openPorts.length === 1) {
            const p = openPorts[0];
            const tileId = Track.getTileForPorts(p, (p + 2) % 4);
            const match = Object.values(TILE_TYPES).find(t => t.id === tileId);
            if (match) bestMatch = match;
        } else {
            if (Math.abs(prefDy) > 0) bestMatch = TILE_TYPES.STRAIGHT_V;
            else bestMatch = TILE_TYPES.STRAIGHT_H;
        }

        if (bestMatch) {
            this.setTile(c, r, bestMatch.id, strokeId || 1);
        }
    }

    computeCheckpoints() {
        this.checkpoints = [];
        let startC = -1, startR = -1, startType = null;

        // 1. Find Start Tile
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const type = this.getTileType(c, r);
                if (type.isStart) {
                    startC = c; startR = r; startType = type;
                    break;
                }
            }
            if (startType) break;
        }

        if (!startType) {
            // Fallback if no start tile
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const type = this.getTileType(c, r);
                    if (type.id !== 0) {
                        this.checkpoints.push({ x: c * TILE_SIZE + TILE_SIZE / 2, y: r * TILE_SIZE + TILE_SIZE / 2, radius: 45 });
                    }
                }
            }
            return;
        }

        // We calculate this later depending on whether it's a straight or a curve

        // 2. Determine initial direction.
        const dirs = [
            { dx: 0, dy: -1 }, // 0: Top
            { dx: 1, dy: 0 },  // 1: Right
            { dx: 0, dy: 1 },  // 2: Bottom
            { dx: -1, dy: 0 }  // 3: Left
        ];

        let currentDir = -1;
        for (let i = 0; i < 4; i++) {
            if (startType.ports[i]) {
                const nc = startC + dirs[i].dx;
                const nr = startR + dirs[i].dy;
                if (nc >= 0 && nc < this.cols && nr >= 0 && nr < this.rows) {
                    const nextType = this.getTileType(nc, nr);
                    const incomingPort = (i + 2) % 4;
                    if (nextType.ports && nextType.ports[incomingPort]) {
                        currentDir = i;
                        break; // Pick the first valid connected path
                    }
                }
            }
        }

        if (currentDir === -1) {
            this.startPos.angle = 0;
            return;
        }

        // Set start angle and exact position
        const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
        let sx = startC * TILE_SIZE + TILE_SIZE / 2;
        let sy = startR * TILE_SIZE + TILE_SIZE / 2;
        let sAngle = angles[currentDir];

        if (startType.id === TILE_TYPES.START_CURVE_TR.id) {
            const cx = startC * TILE_SIZE + TILE_SIZE;
            const cy = startR * TILE_SIZE;
            sx = cx + Math.cos(3*Math.PI/4) * (TILE_SIZE/2);
            sy = cy + Math.sin(3*Math.PI/4) * (TILE_SIZE/2);
            sAngle = (currentDir === 0) ? 5*Math.PI/4 : Math.PI/4;
        } else if (startType.id === TILE_TYPES.START_CURVE_BR.id) {
            const cx = startC * TILE_SIZE + TILE_SIZE;
            const cy = startR * TILE_SIZE + TILE_SIZE;
            sx = cx + Math.cos(5*Math.PI/4) * (TILE_SIZE/2);
            sy = cy + Math.sin(5*Math.PI/4) * (TILE_SIZE/2);
            sAngle = (currentDir === 1) ? 7*Math.PI/4 : 3*Math.PI/4;
        } else if (startType.id === TILE_TYPES.START_CURVE_BL.id) {
            const cx = startC * TILE_SIZE;
            const cy = startR * TILE_SIZE + TILE_SIZE;
            sx = cx + Math.cos(7*Math.PI/4) * (TILE_SIZE/2);
            sy = cy + Math.sin(7*Math.PI/4) * (TILE_SIZE/2);
            sAngle = (currentDir === 2) ? Math.PI/4 : 5*Math.PI/4;
        } else if (startType.id === TILE_TYPES.START_CURVE_TL.id) {
            const cx = startC * TILE_SIZE;
            const cy = startR * TILE_SIZE;
            sx = cx + Math.cos(Math.PI/4) * (TILE_SIZE/2);
            sy = cy + Math.sin(Math.PI/4) * (TILE_SIZE/2);
            sAngle = (currentDir === 3) ? 3*Math.PI/4 : 7*Math.PI/4;
        }

        this.startPos.x = sx;
        this.startPos.y = sy;
        this.startPos.angle = sAngle;

        // If manual checkpoints are enabled, use custom checkpoint lines!
        if (this.autoCheckpoints === false) {
            if (this.customCheckpoints && this.customCheckpoints.length > 0) {
                this.checkpoints = this.customCheckpoints.map((cp, idx) => ({
                    id: cp.id || (idx + 1),
                    isLine: true,
                    x1: cp.x1,
                    y1: cp.y1,
                    x2: cp.x2,
                    y2: cp.y2,
                    x: (cp.x1 + cp.x2) / 2,
                    y: (cp.y1 + cp.y2) / 2,
                    radius: 35
                }));
            } else {
                this.checkpoints = [];
            }
            return;
        }

        // 3. Trace the path (DFS to find a closed loop back to start)
        const stack = [{
            c: startC, r: startR, dir: currentDir,
            phase: 0,
            nc: 0, nr: 0, tryDirs: [], dirIndex: 0,
            other: null
        }];
        
        let currentPath = [];
        let visited = new Set();
        let foundPath = null;
        let longestPath = [];
        this.hasClosedLoop = false;

        while (stack.length > 0) {
            if (foundPath) break;
            const state = stack[stack.length - 1];

            if (state.phase === 0) {
                if (currentPath.length > longestPath.length) {
                    longestPath = [...currentPath];
                }
                
                if (state.c === startC && state.r === startR && currentPath.length > 0) {
                    foundPath = [...currentPath];
                    break;
                }

                const axis = state.dir % 2;
                const key = `${state.c},${state.r},${axis}`;
                if (visited.has(key)) {
                    stack.pop();
                    continue;
                }

                visited.add(key);
                currentPath.push({c: state.c, r: state.r});
                state.key = key;

                state.nc = state.c + dirs[state.dir].dx;
                state.nr = state.r + dirs[state.dir].dy;
                state.phase = 1;
            } 
            else if (state.phase === 1) {
                let pushedNext = false;
                if (state.nc >= 0 && state.nc < this.cols && state.nr >= 0 && state.nr < this.rows) {
                    const type = this.getTileType(state.nc, state.nr);
                    if (type.id !== 0) {
                        const incomingPort = (state.dir + 2) % 4;
                        if (type.ports[incomingPort]) {
                            if (type.id >= TILE_TYPES.TELEPORT_UP.id && type.id <= TILE_TYPES.TELEPORT_LEFT.id) {
                                const other = this.getPortalPartner(state.nc, state.nr);
                                if (other) {
                                    state.other = other;
                                    currentPath.push({c: state.nc, r: state.nr});
                                    visited.add(`${state.nc},${state.nr},0`);
                                    
                                    let outDir = 0;
                                    if (other.tid === TILE_TYPES.TELEPORT_UP.id) outDir = 2; // Exits going DOWN
                                    else if (other.tid === TILE_TYPES.TELEPORT_RIGHT.id) outDir = 3; // Exits going LEFT
                                    else if (other.tid === TILE_TYPES.TELEPORT_DOWN.id) outDir = 0; // Exits going UP
                                    else if (other.tid === TILE_TYPES.TELEPORT_LEFT.id) outDir = 1; // Exits going RIGHT
                                    
                                    stack.push({
                                        c: other.c, r: other.r, dir: outDir, phase: 0
                                    });
                                    state.phase = 3; // Teleport return phase
                                    pushedNext = true;
                                }
                            } else {
                                const straightDir = (incomingPort + 2) % 4;
                                state.tryDirs = [];
                                if (type.ports[straightDir]) state.tryDirs.push(straightDir);
                                for (let i = 0; i < 4; i++) {
                                    if (i !== incomingPort && i !== straightDir && type.ports[i]) {
                                        state.tryDirs.push(i);
                                    }
                                }
                                state.dirIndex = 0;
                                state.phase = 2; // Normal branches
                            }
                        }
                    }
                }
                
                if (!pushedNext && state.phase === 1) {
                    currentPath.pop();
                    visited.delete(state.key);
                    stack.pop();
                }
            } 
            else if (state.phase === 2) { 
                if (state.dirIndex < state.tryDirs.length) {
                    const nextDir = state.tryDirs[state.dirIndex++];
                    stack.push({
                        c: state.nc, r: state.nr, dir: nextDir, phase: 0
                    });
                } else {
                    currentPath.pop();
                    visited.delete(state.key);
                    stack.pop();
                }
            } 
            else if (state.phase === 3) {
                visited.delete(`${state.nc},${state.nr},0`);
                currentPath.pop(); // teleport cleanup
                currentPath.pop(); // main tile cleanup
                visited.delete(state.key);
                stack.pop();
            }
        }

        this.hasClosedLoop = !!foundPath;
        const finalPath = foundPath || longestPath;
        this.backboneCount = finalPath.length;

        const getCpCoords = (c, r) => {
            const type = this.getTileType(c, r);
            let cpX = c * TILE_SIZE + TILE_SIZE / 2;
            let cpY = r * TILE_SIZE + TILE_SIZE / 2;
            if (type && type.ports) {
                const [top, right, bottom, left] = type.ports;
                if (top && right && !bottom && !left) { // TR
                    cpX = c * TILE_SIZE + 65;
                    cpY = r * TILE_SIZE + 35;
                } else if (!top && right && bottom && !left) { // BR
                    cpX = c * TILE_SIZE + 65;
                    cpY = r * TILE_SIZE + 65;
                } else if (!top && !right && bottom && left) { // BL
                    cpX = c * TILE_SIZE + 35;
                    cpY = r * TILE_SIZE + 65;
                } else if (top && !right && !bottom && left) { // TL
                    cpX = c * TILE_SIZE + 35;
                    cpY = r * TILE_SIZE + 35;
                }
            }
            return { x: cpX, y: cpY };
        };

        const cpRadius = (typeof window !== 'undefined' && window.fitnessRewards && window.fitnessRewards.checkpointRadius)
            ? window.fitnessRewards.checkpointRadius
            : 55;

        if (finalPath.length > 0) {
            const N = finalPath.length;
            for (let i = 0; i < N; i++) {
                const pt = finalPath[i];
                const pos = getCpCoords(pt.c, pt.r);
                this.checkpoints.push({
                    x: pos.x,
                    y: pos.y,
                    radius: cpRadius,
                    progress: i / N,
                    isMain: true
                });
            }

            // Expand alternate forward branches (e.g. parallel lanes / shortcuts from SPLIT tiles)
            if (foundPath && N >= 3) {
                const nodeProgress = new Map(); // tileKey -> progress
                const checkpointedTiles = new Set();
                const coveredEdges = new Set();
                const assignedNodes = [];

                for (let i = 0; i < N; i++) {
                    const pt = finalPath[i];
                    const tKey = `${pt.c},${pt.r}`;
                    const p = i / N;
                    if (!nodeProgress.has(tKey)) {
                        nodeProgress.set(tKey, p);
                        assignedNodes.push({ c: pt.c, r: pt.r, progress: p, backboneIdx: i });
                    }
                    checkpointedTiles.add(tKey);
                    const nextPt = finalPath[(i + 1) % N];
                    coveredEdges.add(`${pt.c},${pt.r}->${nextPt.c},${nextPt.r}`);
                    // Also prevent stepping backward immediately onto predecessor along backbone
                    if (i > 0) {
                        const prevPt = finalPath[i - 1];
                        coveredEdges.add(`${pt.c},${pt.r}->${prevPt.c},${prevPt.r}`);
                    }
                }
                // Start's predecessor wraps from finalPath[N-1]
                if (N > 1) {
                    coveredEdges.add(`${finalPath[0].c},${finalPath[0].r}->${finalPath[N - 1].c},${finalPath[N - 1].r}`);
                }

                const getBranchNeighbors = (c, r, inDir) => {
                    const type = this.getTileType(c, r);
                    if (!type || type.id === 0) return [];
                    const results = [];
                    if (type.id >= TILE_TYPES.TELEPORT_UP.id && type.id <= TILE_TYPES.TELEPORT_LEFT.id) {
                        const other = this.getPortalPartner(c, r);
                        if (other) {
                            let outDir = 0;
                            if (other.tid === TILE_TYPES.TELEPORT_UP.id) outDir = 2;
                            else if (other.tid === TILE_TYPES.TELEPORT_RIGHT.id) outDir = 3;
                            else if (other.tid === TILE_TYPES.TELEPORT_DOWN.id) outDir = 0;
                            else if (other.tid === TILE_TYPES.TELEPORT_LEFT.id) outDir = 1;
                            results.push({ c: other.c, r: other.r, dir: outDir });
                        }
                        return results;
                    }

                    const isCrossroad = (type.id === TILE_TYPES.CROSSROAD_H_OVER.id || type.id === TILE_TYPES.CROSSROAD_V_OVER.id);
                    const incomingPort = inDir !== null ? (inDir + 2) % 4 : -1;
                    const candidateDirs = isCrossroad && inDir !== null ? [inDir] : [0, 1, 2, 3];

                    for (const d of candidateDirs) {
                        if (d === incomingPort || !type.ports[d]) continue;
                        const nc = c + dirs[d].dx;
                        const nr = r + dirs[d].dy;
                        if (nc < 0 || nc >= this.cols || nr < 0 || nr >= this.rows) continue;
                        const nType = this.getTileType(nc, nr);
                        if (!nType || nType.id === 0) continue;
                        const nInPort = (d + 2) % 4;
                        if (!nType.ports[nInPort]) continue;
                        results.push({ c: nc, r: nr, dir: d });
                    }
                    return results;
                };

                let addedAny = true;
                let passes = 0;
                while (addedAny && passes < 24) {
                    addedAny = false;
                    passes++;

                    for (let aIdx = 0; aIdx < assignedNodes.length; aIdx++) {
                        const origin = assignedNodes[aIdx];
                        // Do not branch backward out of Start tile other than forward direction already covered
                        if (origin.c === startC && origin.r === startR) continue;

                        const originType = this.getTileType(origin.c, origin.r);
                        if (!originType || originType.id === 0) continue;

                        for (let d = 0; d < 4; d++) {
                            if (!originType.ports[d]) continue;
                            const firstC = origin.c + dirs[d].dx;
                            const firstR = origin.r + dirs[d].dy;
                            if (firstC < 0 || firstC >= this.cols || firstR < 0 || firstR >= this.rows) continue;
                            const firstType = this.getTileType(firstC, firstR);
                            if (!firstType || firstType.id === 0 || !firstType.ports[(d + 2) % 4]) continue;

                            const firstEdge = `${origin.c},${origin.r}->${firstC},${firstR}`;
                            if (coveredEdges.has(firstEdge)) continue;

                            // BFS from (firstC, firstR, d) to find shortest forward path to a node with progress > origin.progress
                            const queue = [{ c: firstC, r: firstR, dir: d, path: [{ c: firstC, r: firstR }] }];
                            const localVisited = new Set([`${firstC},${firstR},${d}`]);
                            let mergePath = null;
                            let targetProgress = 0;

                            // Special case: first step immediately hits an assigned forward node (short 1-edge connector)
                            const firstKey = `${firstC},${firstR}`;
                            if (nodeProgress.has(firstKey)) {
                                const fp = (firstC === startC && firstR === startR) ? 1.0 : nodeProgress.get(firstKey);
                                if (fp > origin.progress + 0.0001) {
                                    coveredEdges.add(firstEdge);
                                    continue;
                                }
                            }

                            while (queue.length > 0 && !mergePath) {
                                const cur = queue.shift();
                                const nexts = getBranchNeighbors(cur.c, cur.r, cur.dir);
                                for (const nxt of nexts) {
                                    const nKey = `${nxt.c},${nxt.r}`;
                                    if (nodeProgress.has(nKey)) {
                                        const tp = (nxt.c === startC && nxt.r === startR) ? 1.0 : nodeProgress.get(nKey);
                                        if (tp > origin.progress + 0.0001) {
                                            mergePath = [...cur.path, { c: nxt.c, r: nxt.r }];
                                            targetProgress = tp;
                                            break;
                                        }
                                        // Avoid looping back onto earlier backbone nodes
                                        if (tp <= origin.progress && checkpointedTiles.has(nKey)) {
                                            continue;
                                        }
                                    }
                                    const stateKey = `${nxt.c},${nxt.r},${nxt.dir}`;
                                    if (localVisited.has(stateKey)) continue;
                                    // Prevent revisiting tiles already in cur.path
                                    if (cur.path.some(p => p.c === nxt.c && p.r === nxt.r)) continue;
                                    localVisited.add(stateKey);
                                    queue.push({ c: nxt.c, r: nxt.r, dir: nxt.dir, path: [...cur.path, { c: nxt.c, r: nxt.r }] });
                                }
                            }

                            if (mergePath && mergePath.length >= 2) {
                                let prevC = origin.c, prevR = origin.r;
                                const m = mergePath.length; // includes target node at m-1
                                for (let k = 0; k < m; k++) {
                                    const step = mergePath[k];
                                    coveredEdges.add(`${prevC},${prevR}->${step.c},${step.r}`);
                                    if (k < m - 1) {
                                        const tKey = `${step.c},${step.r}`;
                                        const p = origin.progress + (targetProgress - origin.progress) * ((k + 1) / m);
                                        if (!checkpointedTiles.has(tKey)) {
                                            checkpointedTiles.add(tKey);
                                            nodeProgress.set(tKey, p);
                                            assignedNodes.push({ c: step.c, r: step.r, progress: p, backboneIdx: -1 });
                                            const pos = getCpCoords(step.c, step.r);
                                            this.checkpoints.push({
                                                x: pos.x,
                                                y: pos.y,
                                                radius: cpRadius,
                                                progress: p,
                                                isMain: false
                                            });
                                            addedAny = true;
                                        }
                                    }
                                    prevC = step.c;
                                    prevR = step.r;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // ========================================
    // Render — rich background with crosshatch, ticks, and grass tint
    // ========================================
    render(ctx, inEditor = false) {
        // Create or resize cache canvas if needed
        if (!this.cacheCanvas) {
            this.cacheCanvas = document.createElement('canvas');
            this.cacheCtx = this.cacheCanvas.getContext('2d', { alpha: false });
            this.isDirty = true;
        }
        
        const expectedWidth = this.cols * TILE_SIZE;
        const expectedHeight = this.rows * TILE_SIZE;
        
        if (this.cacheCanvas.width !== expectedWidth || this.cacheCanvas.height !== expectedHeight) {
            this.cacheCanvas.width = expectedWidth;
            this.cacheCanvas.height = expectedHeight;
            this.isDirty = true;
        }

        if (this.isDirty) {
            // Rebuild the cached track image
            // We use integer coordinates internally, so strokes connect perfectly
            this.cacheCtx.fillStyle = '#050508'; 
            this.cacheCtx.fillRect(0, 0, this.cacheCanvas.width, this.cacheCanvas.height);

            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const type = this.getTileType(c, r);
                    const attrs = this.getTileAttrs(c, r);
                    const roadColor = Track.getRoadColor(attrs.road);
                    const wallColor = Track.getWallColor(attrs.wall);
                    if (type.id === TILE_TYPES.CROSSROAD_H_OVER.id) {
                        // Render ONLY the underpass (Vertical) in the base layer.
                        renderStraightV(this.cacheCtx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, null, roadColor, wallColor);
                    } else if (type.id === TILE_TYPES.CROSSROAD_V_OVER.id) {
                        // Render ONLY the underpass (Horizontal) in the base layer.
                        renderStraightH(this.cacheCtx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, null, roadColor, wallColor);
                    } else if (type.render) {
                        const pairInfo = (type.id >= 32 && type.id <= 35) ? this.getPortalInfo(c, r) : null;
                        type.render(this.cacheCtx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, pairInfo, roadColor, wallColor);
                    }
                }
            }
            this.isDirty = false;
        }

        // Draw the cached track onto the main context (this prevents 1px anti-aliasing gaps between tiles)
        ctx.drawImage(this.cacheCanvas, 0, 0);

        if (inEditor) {
            // 2) Subtle cross-hatch pattern
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, this.cols * TILE_SIZE, this.rows * TILE_SIZE);
            ctx.clip();
            ctx.strokeStyle = 'rgba(255,255,255,0.015)';
            ctx.lineWidth = 0.5;
            const diagSpacing = 20;
            const w = this.cols * TILE_SIZE;
            const h = this.rows * TILE_SIZE;
            // Forward diagonals (\)
            for (let d = -h; d < w; d += diagSpacing) {
                ctx.beginPath();
                ctx.moveTo(d, 0);
                ctx.lineTo(d + h, h);
                ctx.stroke();
            }
            // Backward diagonals (/)
            for (let d = -h; d < w; d += diagSpacing) {
                ctx.beginPath();
                ctx.moveTo(d + h, 0);
                ctx.lineTo(d, h);
                ctx.stroke();
            }
            ctx.restore();

            // 3) Subtle green tint on empty cells
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const type = this.getTileType(c, r);
                    if (type.id === 0) {
                        ctx.fillStyle = 'rgba(20, 60, 20, 0.15)';
                        ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                    }
                }
            }

            // 4) Small corner tick marks at each grid intersection
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            const tickLen = 6;
            for (let r = 0; r <= this.rows; r++) {
                for (let c = 0; c <= this.cols; c++) {
                    const gx = c * TILE_SIZE;
                    const gy = r * TILE_SIZE;
                    // Horizontal tick
                    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + tickLen, gy); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - tickLen, gy); ctx.stroke();
                    // Vertical tick
                    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + tickLen); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy - tickLen); ctx.stroke();
                }
            }

            // 5) Draw portal pair badges in editor
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const tid = this.getTile(c, r);
                    if (tid >= 32 && tid <= 35) {
                        const info = this.getPortalInfo(c, r);
                        if (info) {
                            const bx = c * TILE_SIZE + TILE_SIZE / 2;
                            const by = r * TILE_SIZE + TILE_SIZE / 2;
                            ctx.save();
                            ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
                            ctx.textAlign = 'center';
                            ctx.textBaseline = 'middle';
                            
                            const labelText = info.label;
                            const textMetrics = ctx.measureText(labelText);
                            const padX = 8, padY = 4;
                            const rw = textMetrics.width + padX * 2;
                            const rh = 22;
                            
                            // Glowing pill badge
                            ctx.shadowColor = info.color;
                            ctx.shadowBlur = 10;
                            ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
                            ctx.strokeStyle = info.color;
                            ctx.lineWidth = 2;
                            ctx.beginPath();
                            if (typeof ctx.roundRect === 'function') {
                                ctx.roundRect(bx - rw/2, by - rh/2, rw, rh, 6);
                            } else {
                                ctx.rect(bx - rw/2, by - rh/2, rw, rh);
                            }
                            ctx.fill();
                            ctx.stroke();
                            
                            ctx.shadowBlur = 0;
                            ctx.fillStyle = info.color;
                            ctx.fillText(labelText, bx, by + 1);
                            ctx.restore();
                        }
                    }
                }
            }

            // 6) Faint grid lines (for editor)
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 1;
            for (let r = 0; r <= this.rows; r++) {
                ctx.beginPath(); ctx.moveTo(0, r * TILE_SIZE); ctx.lineTo(this.cols * TILE_SIZE, r * TILE_SIZE); ctx.stroke();
            }
            for (let c = 0; c <= this.cols; c++) {
                ctx.beginPath(); ctx.moveTo(c * TILE_SIZE, 0); ctx.lineTo(c * TILE_SIZE, this.rows * TILE_SIZE); ctx.stroke();
            }
        }
    }

    renderCheckpointOverlay(ctx) {
        if (!this.checkpoints || this.checkpoints.length === 0) return;
        ctx.save();
        for (let i = 0; i < this.checkpoints.length; i++) {
            const cp = this.checkpoints[i];
            if (!cp || cp.isLine) continue;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, cp.radius || 55, 0, Math.PI * 2);
            ctx.fillStyle = i === 0 ? 'rgba(255, 42, 42, 0.12)' : 'rgba(0, 255, 204, 0.08)';
            ctx.strokeStyle = i === 0 ? 'rgba(255, 42, 42, 0.7)' : 'rgba(0, 255, 204, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = i === 0 ? '#ff6b6b' : (cp.isMain === false ? '#38bdf8' : '#00ffcc');
            ctx.font = 'bold 11px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const label = cp.isMain === false ? `${Math.round((cp.progress || 0) * 100)}%` : String(i + 1);
            ctx.fillText(label, cp.x, cp.y);
        }
        ctx.restore();
    }

    renderCustomCheckpoints(ctx) {
        if (this.autoCheckpoints) {
            if (typeof window !== 'undefined' && window.showTrainCheckpoints) {
                this.renderCheckpointOverlay(ctx);
            }
            return;
        }
        if (!this.customCheckpoints || this.customCheckpoints.length === 0) return;
        ctx.save();
        for (let i = 0; i < this.customCheckpoints.length; i++) {
            const cp = this.customCheckpoints[i];
            ctx.save();
            ctx.shadowColor = '#00ffcc';
            ctx.shadowBlur = 8;
            ctx.strokeStyle = '#00ffcc';
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(cp.x1, cp.y1);
            ctx.lineTo(cp.x2, cp.y2);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = '#00ffcc';
            ctx.beginPath(); ctx.arc(cp.x1, cp.y1, 5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cp.x2, cp.y2, 5, 0, Math.PI * 2); ctx.fill();

            const midX = (cp.x1 + cp.x2) / 2;
            const midY = (cp.y1 + cp.y2) / 2;
            ctx.save();
            ctx.font = 'bold 12px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const label = `CP ${i + 1}`;
            const tw = ctx.measureText(label).width;
            ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
            ctx.strokeStyle = '#00ffcc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(midX - tw/2 - 6, midY - 10, tw + 12, 20, 4);
            } else {
                ctx.rect(midX - tw/2 - 6, midY - 10, tw + 12, 20);
            }
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#00ffcc';
            ctx.fillText(label, midX, midY + 1);
            ctx.restore();
        }
        ctx.restore();
    }

    renderOverlays(ctx) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const type = this.getTileType(c, r);
                const attrs = this.getTileAttrs(c, r);
                const roadColor = Track.getRoadColor(attrs.road);
                const wallColor = Track.getWallColor(attrs.wall);
                if (type.id === TILE_TYPES.CROSSROAD_H_OVER.id) {
                    drawOverpassBridge(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, true, roadColor, wallColor);
                } else if (type.id === TILE_TYPES.CROSSROAD_V_OVER.id) {
                    drawOverpassBridge(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, false, roadColor, wallColor);
                }
            }
        }
        this.renderCustomCheckpoints(ctx);
    }

    // ========================================
    // Collision Canvas — white road on black
    // ========================================
    renderCollisionCanvas(collisionCanvas) {
        collisionCanvas.width = this.cols * TILE_SIZE;
        collisionCanvas.height = this.rows * TILE_SIZE;
        const ctx = collisionCanvas.getContext('2d', { willReadFrequently: true });

        // Grass (black/false)
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, collisionCanvas.width, collisionCanvas.height);

        // Road (white/true)
        const drawCollisionPath = (c, x1, y1, x2, y2, size) => {
            c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
            c.lineWidth = size * 0.8; c.lineCap = 'butt'; c.strokeStyle = '#ffffff'; c.stroke();
        };
        const drawCollisionCurve = (c, cx, cy, radius, sA, eA, size) => {
            c.beginPath(); c.arc(cx, cy, radius, sA, eA);
            c.lineWidth = size * 0.8; c.lineCap = 'butt'; c.strokeStyle = '#ffffff'; c.stroke();
        };

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const type = this.getTileType(c, r);
                if (!type.render) continue;

                const px = c * TILE_SIZE;
                const py = r * TILE_SIZE;

                if (
                    type.id === TILE_TYPES.STRAIGHT_V.id || type.id === TILE_TYPES.START_V.id || 
                    type.id === TILE_TYPES.BOOST_UP.id || type.id === TILE_TYPES.BOOST_DOWN.id ||
                    type.id === TILE_TYPES.ROUGH_STRAIGHT_V.id || type.id === TILE_TYPES.ICE_STRAIGHT_V.id ||
                    type.id === TILE_TYPES.BOUNCY_STRAIGHT_V.id || type.id === TILE_TYPES.PUDDLE_STRAIGHT_V.id || type.id === TILE_TYPES.FAST_STRAIGHT_V.id
                ) {
                    drawCollisionPath(ctx, px + TILE_SIZE / 2, py, px + TILE_SIZE / 2, py + TILE_SIZE, TILE_SIZE);
                } else if (
                    type.id === TILE_TYPES.STRAIGHT_H.id || type.id === TILE_TYPES.START_H.id || 
                    type.id === TILE_TYPES.BOOST_LEFT.id || type.id === TILE_TYPES.BOOST_RIGHT.id ||
                    type.id === TILE_TYPES.ROUGH_STRAIGHT_H.id || type.id === TILE_TYPES.ICE_STRAIGHT_H.id ||
                    type.id === TILE_TYPES.BOUNCY_STRAIGHT_H.id || type.id === TILE_TYPES.PUDDLE_STRAIGHT_H.id || type.id === TILE_TYPES.FAST_STRAIGHT_H.id
                ) {
                    drawCollisionPath(ctx, px, py + TILE_SIZE / 2, px + TILE_SIZE, py + TILE_SIZE / 2, TILE_SIZE);
                } else if (type.id === TILE_TYPES.BOTTLENECK_V.id) {
                    drawBottleneckShape(ctx, px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE, true, true);
                } else if (type.id === TILE_TYPES.BOTTLENECK_H.id) {
                    drawBottleneckShape(ctx, px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE, false, true);
                } else if (type.id === TILE_TYPES.BOTTLENECK_CURVE_TR.id) {
                    drawBottleneckCurveShape(ctx, px + TILE_SIZE, py, TILE_SIZE / 2, Math.PI / 2, Math.PI, TILE_SIZE, true);
                } else if (type.id === TILE_TYPES.BOTTLENECK_CURVE_BR.id) {
                    drawBottleneckCurveShape(ctx, px + TILE_SIZE, py + TILE_SIZE, TILE_SIZE / 2, Math.PI, 3 * Math.PI / 2, TILE_SIZE, true);
                } else if (type.id === TILE_TYPES.BOTTLENECK_CURVE_BL.id) {
                    drawBottleneckCurveShape(ctx, px, py + TILE_SIZE, TILE_SIZE / 2, 3 * Math.PI / 2, 2 * Math.PI, TILE_SIZE, true);
                } else if (type.id === TILE_TYPES.BOTTLENECK_CURVE_TL.id) {
                    drawBottleneckCurveShape(ctx, px, py, TILE_SIZE / 2, 0, Math.PI / 2, TILE_SIZE, true);
                } else if (type.id === TILE_TYPES.CROSSROAD_H_OVER.id || type.id === TILE_TYPES.CROSSROAD_V_OVER.id || type.id === TILE_TYPES.INTERSECTION.id) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(px, py + TILE_SIZE * 0.1, TILE_SIZE, TILE_SIZE * 0.8);
                    ctx.fillRect(px + TILE_SIZE * 0.1, py, TILE_SIZE * 0.8, TILE_SIZE);
                } else if (type.id === TILE_TYPES.SPLIT_UP.id) {
                    const cx = px + TILE_SIZE / 2, cy = py + TILE_SIZE / 2;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(px, cy - TILE_SIZE * 0.4, TILE_SIZE, TILE_SIZE * 0.8); // Horizontal
                    ctx.fillRect(cx - TILE_SIZE * 0.4, cy, TILE_SIZE * 0.8, TILE_SIZE * 0.5); // Down branch
                } else if (type.id === TILE_TYPES.SPLIT_RIGHT.id) {
                    const cx = px + TILE_SIZE / 2, cy = py + TILE_SIZE / 2;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(cx - TILE_SIZE * 0.4, py, TILE_SIZE * 0.8, TILE_SIZE); // Vertical
                    ctx.fillRect(px, cy - TILE_SIZE * 0.4, TILE_SIZE * 0.5, TILE_SIZE * 0.8); // Left branch
                } else if (type.id === TILE_TYPES.SPLIT_DOWN.id) {
                    const cx = px + TILE_SIZE / 2, cy = py + TILE_SIZE / 2;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(px, cy - TILE_SIZE * 0.4, TILE_SIZE, TILE_SIZE * 0.8); // Horizontal
                    ctx.fillRect(cx - TILE_SIZE * 0.4, py, TILE_SIZE * 0.8, TILE_SIZE * 0.5); // Up branch
                } else if (type.id === TILE_TYPES.SPLIT_LEFT.id) {
                    const cx = px + TILE_SIZE / 2, cy = py + TILE_SIZE / 2;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(cx - TILE_SIZE * 0.4, py, TILE_SIZE * 0.8, TILE_SIZE); // Vertical
                    ctx.fillRect(cx, cy - TILE_SIZE * 0.4, TILE_SIZE * 0.5, TILE_SIZE * 0.8); // Right branch
                } else if (type.id >= TILE_TYPES.RAMP_UP.id && type.id <= TILE_TYPES.RAMP_LEFT.id) {
                    // Ramps are just normal straights for collision
                    if (type.id === TILE_TYPES.RAMP_UP.id || type.id === TILE_TYPES.RAMP_DOWN.id) {
                        drawCollisionPath(ctx, px + TILE_SIZE / 2, py, px + TILE_SIZE / 2, py + TILE_SIZE, TILE_SIZE);
                    } else {
                        drawCollisionPath(ctx, px, py + TILE_SIZE / 2, px + TILE_SIZE, py + TILE_SIZE / 2, TILE_SIZE);
                    }
                } else if (type.id >= TILE_TYPES.TELEPORT_UP.id && type.id <= TILE_TYPES.TELEPORT_LEFT.id) {
                    if (type.id === TILE_TYPES.TELEPORT_UP.id) {
                        drawCollisionPath(ctx, px + TILE_SIZE / 2, py + TILE_SIZE, px + TILE_SIZE / 2, py + TILE_SIZE * 0.5, TILE_SIZE);
                    } else if (type.id === TILE_TYPES.TELEPORT_RIGHT.id) {
                        drawCollisionPath(ctx, px, py + TILE_SIZE / 2, px + TILE_SIZE * 0.5, py + TILE_SIZE / 2, TILE_SIZE);
                    } else if (type.id === TILE_TYPES.TELEPORT_DOWN.id) {
                        drawCollisionPath(ctx, px + TILE_SIZE / 2, py, px + TILE_SIZE / 2, py + TILE_SIZE * 0.5, TILE_SIZE);
                    } else if (type.id === TILE_TYPES.TELEPORT_LEFT.id) {
                        drawCollisionPath(ctx, px + TILE_SIZE, py + TILE_SIZE / 2, px + TILE_SIZE * 0.5, py + TILE_SIZE / 2, TILE_SIZE);
                    }
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE * 0.35, 0, Math.PI * 2);
                    ctx.fill();
                } else if (type.id === TILE_TYPES.CURVE_TR.id || type.id === TILE_TYPES.START_CURVE_TR.id || type.id === TILE_TYPES.ROUGH_CURVE_TR.id || type.id === TILE_TYPES.ICE_CURVE_TR.id || type.id === TILE_TYPES.BOUNCY_CURVE_TR.id || type.id === TILE_TYPES.PUDDLE_CURVE_TR.id || type.id === TILE_TYPES.FAST_CURVE_TR.id) {
                    drawCollisionCurve(ctx, px + TILE_SIZE, py, TILE_SIZE / 2, Math.PI / 2, Math.PI, TILE_SIZE);
                } else if (type.id === TILE_TYPES.CURVE_BR.id || type.id === TILE_TYPES.START_CURVE_BR.id || type.id === TILE_TYPES.ROUGH_CURVE_BR.id || type.id === TILE_TYPES.ICE_CURVE_BR.id || type.id === TILE_TYPES.BOUNCY_CURVE_BR.id || type.id === TILE_TYPES.PUDDLE_CURVE_BR.id || type.id === TILE_TYPES.FAST_CURVE_BR.id) {
                    drawCollisionCurve(ctx, px + TILE_SIZE, py + TILE_SIZE, TILE_SIZE / 2, Math.PI, Math.PI * 1.5, TILE_SIZE);
                } else if (type.id === TILE_TYPES.CURVE_BL.id || type.id === TILE_TYPES.START_CURVE_BL.id || type.id === TILE_TYPES.ROUGH_CURVE_BL.id || type.id === TILE_TYPES.ICE_CURVE_BL.id || type.id === TILE_TYPES.BOUNCY_CURVE_BL.id || type.id === TILE_TYPES.PUDDLE_CURVE_BL.id || type.id === TILE_TYPES.FAST_CURVE_BL.id) {
                    drawCollisionCurve(ctx, px, py + TILE_SIZE, TILE_SIZE / 2, Math.PI * 1.5, Math.PI * 2, TILE_SIZE);
                } else if (type.id === TILE_TYPES.CURVE_TL.id || type.id === TILE_TYPES.START_CURVE_TL.id || type.id === TILE_TYPES.ROUGH_CURVE_TL.id || type.id === TILE_TYPES.ICE_CURVE_TL.id || type.id === TILE_TYPES.BOUNCY_CURVE_TL.id || type.id === TILE_TYPES.PUDDLE_CURVE_TL.id || type.id === TILE_TYPES.FAST_CURVE_TL.id) {
                    drawCollisionCurve(ctx, px, py, TILE_SIZE / 2, 0, Math.PI / 2, TILE_SIZE);
                } else if (type.id === TILE_TYPES.DEAD_END_UP.id) {
                    drawCollisionPath(ctx, px + TILE_SIZE / 2, py + TILE_SIZE, px + TILE_SIZE / 2, py + TILE_SIZE * 0.5, TILE_SIZE);
                } else if (type.id === TILE_TYPES.DEAD_END_RIGHT.id) {
                    drawCollisionPath(ctx, px, py + TILE_SIZE / 2, px + TILE_SIZE * 0.5, py + TILE_SIZE / 2, TILE_SIZE);
                } else if (type.id === TILE_TYPES.DEAD_END_DOWN.id) {
                    drawCollisionPath(ctx, px + TILE_SIZE / 2, py, px + TILE_SIZE / 2, py + TILE_SIZE * 0.5, TILE_SIZE);
                } else if (type.id === TILE_TYPES.DEAD_END_LEFT.id) {
                    drawCollisionPath(ctx, px + TILE_SIZE, py + TILE_SIZE / 2, px + TILE_SIZE * 0.5, py + TILE_SIZE / 2, TILE_SIZE);
                }
            }
        }
    }

    // ========================================
    // Sensor Canvas — overlays bridges on jumps
    // ========================================
    renderSensorCanvas(sensorCanvas) {
        // Start by rendering the standard collision canvas
        this.renderCollisionCanvas(sensorCanvas);
        const ctx = sensorCanvas.getContext('2d', { willReadFrequently: true });
        
        // Now overlay bridges for jumps
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const type = this.getTileType(c, r);
                if (!type) continue;
                
                // Helper to draw a bridge
                const drawBridge = (x, y, dx, dy, length) => {
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + dx * length * TILE_SIZE, y + dy * length * TILE_SIZE);
                    ctx.lineWidth = TILE_SIZE * 0.8;
                    ctx.lineCap = 'butt';
                    ctx.strokeStyle = '#ffffff';
                    ctx.stroke();
                };

                const px = c * TILE_SIZE;
                const py = r * TILE_SIZE;
                
                // Check if it's a ramp and find how long the jump is
                if (type.id === TILE_TYPES.RAMP_UP.id) {
                    for (let y = r - 1; y >= 0; y--) {
                        if (this.getTile(c, y) !== 0) {
                            drawBridge(px + TILE_SIZE / 2, py, 0, -1, r - y);
                            break;
                        }
                    }
                } else if (type.id === TILE_TYPES.RAMP_DOWN.id) {
                    for (let y = r + 1; y < this.rows; y++) {
                        if (this.getTile(c, y) !== 0) {
                            drawBridge(px + TILE_SIZE / 2, py + TILE_SIZE, 0, 1, y - r);
                            break;
                        }
                    }
                } else if (type.id === TILE_TYPES.RAMP_LEFT.id) {
                    for (let x = c - 1; x >= 0; x--) {
                        if (this.getTile(x, r) !== 0) {
                            drawBridge(px, py + TILE_SIZE / 2, -1, 0, c - x);
                            break;
                        }
                    }
                } else if (type.id === TILE_TYPES.RAMP_RIGHT.id) {
                    for (let x = c + 1; x < this.cols; x++) {
                        if (this.getTile(x, r) !== 0) {
                            drawBridge(px + TILE_SIZE, py + TILE_SIZE / 2, 1, 0, x - c);
                            break;
                        }
                    }
                }
            }
        }
    }

    // ========================================
    // Serialize / Deserialize
    // ========================================
    serialize() {
        this.sanitizePortals();
        return JSON.stringify({
            cols: this.cols,
            rows: this.rows,
            grid: Array.from(this.grid),
            autoGrid: Array.from(this.autoGrid),
            portals: (this.portals || []).map(p => ({ c: p.c, r: p.r, pairId: p.pairId })),
            tileAttrs: this.tileAttrs || {},
            autoCheckpoints: this.autoCheckpoints !== false,
            customCheckpoints: this.customCheckpoints || []
        });
    }

    deserialize(dataStr) {
        try {
            const data = JSON.parse(dataStr);
            this.cols = data.cols;
            this.rows = data.rows;
            this.grid = new Uint8Array(data.grid);
            this.autoGrid = data.autoGrid ? new Uint32Array(data.autoGrid) : new Uint32Array(this.cols * this.rows);
            if (Array.isArray(data.portals)) {
                this.portals = data.portals.map(p => ({ c: Number(p.c), r: Number(p.r), pairId: Number(p.pairId) }));
            } else {
                this.portals = [];
            }
            this.tileAttrs = (data && data.tileAttrs && typeof data.tileAttrs === 'object') ? data.tileAttrs : {};
            this.autoCheckpoints = data.autoCheckpoints !== false;
            this.customCheckpoints = Array.isArray(data.customCheckpoints) ? data.customCheckpoints : [];
            this.sanitizePortals();
            this.computeCheckpoints();
        } catch (e) {
            console.error("Failed to load track data");
        }
    }

    // ========================================
    // Serialization
    // ========================================
    exportJSON(trackName = null) {
        this.sanitizePortals();
        const out = {
            cols: this.cols,
            rows: this.rows,
            grid: Array.from(this.grid),
            autoGrid: Array.from(this.autoGrid),
            portals: (this.portals || []).map(p => ({ c: p.c, r: p.r, pairId: p.pairId })),
            tileAttrs: this.tileAttrs || {},
            autoCheckpoints: this.autoCheckpoints !== false,
            customCheckpoints: this.customCheckpoints || []
        };
        if (trackName) out.name = trackName;
        return JSON.stringify(out);
    }

    static importJSON(jsonStr) {
        try {
            if (!jsonStr) return null;
            let data = jsonStr;
            if (typeof data === 'string') {
                data = data.trim().replace(/^\uFEFF/, '');
                data = JSON.parse(data);
            }
            while (typeof data === 'string') {
                try { data = JSON.parse(data); } catch(e) { break; }
            }
            
            // Extract from wrapper objects if present
            let trackName = data && data.name ? data.name : null;
            if (data && data.trackJSON) {
                let t = data.trackJSON;
                while (typeof t === 'string') { try { t = JSON.parse(t); } catch(e) { break; } }
                if (data.trackName && !trackName) trackName = data.trackName;
                data = t;
            } else if (data && data.track && typeof data.track === 'object') {
                data = data.track;
            } else if (data && data.data && typeof data.data === 'object' && (data.data.grid || Array.isArray(data.data))) {
                data = data.data;
            }
            if (data && data.name && !trackName) trackName = data.name;

            // Extract raw grid and autoGrid
            let rawGrid = null;
            let rawAutoGrid = null;
            if (Array.isArray(data)) {
                rawGrid = data;
            } else if (data && typeof data === 'object') {
                rawGrid = data.grid || data.tiles || null;
                rawAutoGrid = data.autoGrid || null;
            }

            if (!rawGrid) {
                console.error("Failed to import track: no grid array found in JSON", data);
                return null;
            }

            const gridArr = Array.isArray(rawGrid) ? rawGrid : Object.values(rawGrid);
            let cols = (data && data.cols) ? parseInt(data.cols, 10) : 0;
            let rows = (data && data.rows) ? parseInt(data.rows, 10) : 0;

            if (!cols || !rows || isNaN(cols) || isNaN(rows)) {
                if (gridArr.length === 768) {
                    cols = 32; rows = 24;
                } else if (gridArr.length === 192) {
                    cols = 16; rows = 12;
                } else if (cols && !rows) {
                    rows = Math.ceil(gridArr.length / cols);
                } else if (!cols && rows) {
                    cols = Math.ceil(gridArr.length / rows);
                } else {
                    cols = 32; rows = 24;
                }
            }

            const track = new Track(cols, rows);
            if (trackName) track.name = trackName;
            for (let i = 0; i < gridArr.length && i < track.grid.length; i++) {
                track.grid[i] = Number(gridArr[i]) || 0;
            }

            if (rawAutoGrid) {
                const autoArr = Array.isArray(rawAutoGrid) ? rawAutoGrid : Object.values(rawAutoGrid);
                for (let i = 0; i < autoArr.length && i < track.autoGrid.length; i++) {
                    track.autoGrid[i] = Number(autoArr[i]) || 0;
                }
            }

            if (data && Array.isArray(data.portals)) {
                track.portals = data.portals.map(p => ({ c: Number(p.c), r: Number(p.r), pairId: Number(p.pairId) }));
            }
            track.sanitizePortals();

            if (data && data.tileAttrs && typeof data.tileAttrs === 'object') {
                track.tileAttrs = data.tileAttrs;
            } else {
                track.tileAttrs = {};
            }
            track.autoCheckpoints = data.autoCheckpoints !== false;
            if (data && Array.isArray(data.customCheckpoints)) {
                track.customCheckpoints = data.customCheckpoints;
            } else {
                track.customCheckpoints = [];
            }

            try {
                track.computeCheckpoints();
            } catch (cpErr) {
                console.warn("computeCheckpoints failed during import:", cpErr);
            }

            return track;
        } catch(e) {
            console.error("Failed to import track", e);
            return null;
        }
    }

    // ========================================
    // Tile Preview — renders a single tile onto a 60x60 canvas
    // ========================================
    static renderTilePreview(tileId, previewCanvas) {
        previewCanvas.width = 60;
        previewCanvas.height = 60;
        const ctx = previewCanvas.getContext('2d');

        // Dark background
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 60, 60);

        if (tileId === 0) return; // Empty tile — just dark

        const type = Object.values(TILE_TYPES).find(t => t.id === tileId);
        if (!type || !type.render) return;

        // Scale down: tile renders at TILE_SIZE but we want 60px
        const scale = 60 / TILE_SIZE;
        ctx.save();
        ctx.scale(scale, scale);
        type.render(ctx, 0, 0, TILE_SIZE);
        ctx.restore();

        // Subtle border
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, 59, 59);
    }

    // ========================================
    // Built-in Track: Default Oval (32x24 grid)
    // ========================================
    static createDefaultOval() {
        const track = new Track(32, 24);

        // Oval in the centre of the larger grid
        // Top row: r=9, c=11..20
        track.setTile(11, 9, TILE_TYPES.CURVE_BR.id);
        track.setTile(12, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(13, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(14, 9, TILE_TYPES.START_H.id);
        track.setTile(15, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(16, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(17, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(19, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(20, 9, TILE_TYPES.CURVE_BL.id);

        // Right side: r=10..13
        track.setTile(20, 10, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 12, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 13, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 14, TILE_TYPES.CURVE_TL.id);

        // Bottom row: c=12..19
        track.setTile(19, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(17, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(16, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(15, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(14, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(13, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(12, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(11, 14, TILE_TYPES.CURVE_TR.id);

        // Left side: r=10..13
        track.setTile(11, 13, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 12, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 10, TILE_TYPES.STRAIGHT_V.id);

        track.computeCheckpoints();
        return track;
    }

    // ========================================
    // Built-in Track: Figure Eight (32x24 grid)
    // ========================================
    static createFigureEight() {
        const track = new Track(32, 24);
        
        // Center Intersection
        track.setTile(16, 12, TILE_TYPES.CROSSROAD_H_OVER.id);

        // --- Top/Left Loop ---
        track.setTile(16, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(16, 10, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(16, 9, TILE_TYPES.CURVE_BL.id);
        
        track.setTile(15, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(14, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(13, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(12, 9, TILE_TYPES.STRAIGHT_H.id);
        
        track.setTile(11, 9, TILE_TYPES.CURVE_BR.id);
        track.setTile(11, 10, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 12, TILE_TYPES.CURVE_TR.id);
        
        track.setTile(12, 12, TILE_TYPES.START_H.id); // Face Right
        track.setTile(13, 12, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(14, 12, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(15, 12, TILE_TYPES.STRAIGHT_H.id);

        // --- Bottom/Right Loop ---
        track.setTile(17, 12, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 12, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(19, 12, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(20, 12, TILE_TYPES.STRAIGHT_H.id);
        
        track.setTile(21, 12, TILE_TYPES.CURVE_BL.id);
        track.setTile(21, 13, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(21, 14, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(21, 15, TILE_TYPES.CURVE_TL.id);
        
        track.setTile(20, 15, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(19, 15, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 15, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(17, 15, TILE_TYPES.STRAIGHT_H.id);
        
        track.setTile(16, 15, TILE_TYPES.CURVE_TR.id);
        track.setTile(16, 14, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(16, 13, TILE_TYPES.STRAIGHT_V.id);

        track.computeCheckpoints();
        return track;
    }

    // ========================================
    // Built-in Track: Dead End Track (32x24 grid)
    // ========================================
    static createDeadEndTrack() {
        const track = new Track(32, 24);

        // Top main straight: row 9, cols 11..20
        track.setTile(11, 9, TILE_TYPES.CURVE_BR.id);
        track.setTile(12, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(13, 9, TILE_TYPES.START_H.id); // Start Line facing right
        track.setTile(14, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(15, 9, TILE_TYPES.STRAIGHT_H.id);
        
        // At (16, 9), a T-split: SPLIT_UP (ports [0, 1, 1, 1]: left, right, and bottom are open)
        // Main track continues right to (17, 9)
        // Deceptive Dead-End branches DOWN into rows 10, 11, 12!
        track.setTile(16, 9, TILE_TYPES.SPLIT_UP.id);
        
        // --- Dead End Branch (going south into a trap) ---
        track.setTile(16, 10, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(16, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(16, 12, TILE_TYPES.DEAD_END_DOWN.id); // Crash barricade at the end!

        // --- Main Track continues around ---
        track.setTile(17, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(19, 9, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(20, 9, TILE_TYPES.CURVE_BL.id);

        // Right side: col 20, rows 10..14
        track.setTile(20, 10, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 12, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 13, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(20, 14, TILE_TYPES.CURVE_TL.id);

        // Bottom straight: row 14, cols 12..19
        track.setTile(19, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(18, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(17, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(16, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(15, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(14, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(13, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(12, 14, TILE_TYPES.STRAIGHT_H.id);
        track.setTile(11, 14, TILE_TYPES.CURVE_TR.id);

        // Left side: col 11, rows 10..13
        track.setTile(11, 13, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 12, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 11, TILE_TYPES.STRAIGHT_V.id);
        track.setTile(11, 10, TILE_TYPES.STRAIGHT_V.id);

        track.computeCheckpoints();
        return track;
    }
}

// ========================================
// Exports
// ========================================
window.TILE_TYPES = TILE_TYPES;
window.TILE_SIZE = TILE_SIZE;
window.Track = Track;
