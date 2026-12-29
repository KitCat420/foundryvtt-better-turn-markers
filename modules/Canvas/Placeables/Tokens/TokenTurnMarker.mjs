import {getEffectiveConfig} from "../../../util/config.mjs";

// "Infinity" for front, "-Infinity" for behind
const Z_INDEX = {above: Infinity, below: -Infinity};

// Position on the token, from 0 (left or top) to 2 (right or bottom)
const ANCHORS = {
    top_left: [0, 0],
    top_center: [1, 0],
    top_right: [2, 0],
    center_left: [0, 1],
    center: [1, 1],
    center_right: [2, 1],
    bottom_left: [0, 2],
    bottom_center: [1, 2],
    bottom_right: [2, 2]
};

function applyAppearance(turnMarker, config) {
    turnMarker.alpha = config.opacity;
    turnMarker.zIndex = Z_INDEX[config.zIndex];
}

export function draw(wrapped, ...args) {
    const result = wrapped(...args);
    applyAppearance(this, getEffectiveConfig(this.token.document));
    return result;
}

export function animate(wrapped, ...args) {
    const result = wrapped(...args);

    // The mesh is destroyed and created again when the turn marker is redrawn
    if (!this.visible || !this.mesh || this.mesh.destroyed) return result;

    const config = getEffectiveConfig(this.token.document);
    applyAppearance(this, config);

    // ANCHOR POSITION
    const {x, y, center, externalRadius} = this.token;
    const [anchorX, anchorY] = ANCHORS[config.position];
    const gridSize = canvas.grid.size;
    this.position.set(
        (center.x - x) * anchorX + gridSize * config.offsetX,
        (center.y - y) * anchorY + gridSize * config.offsetY
    );

    // SIZE; the radius is half the size of the token
    this.mesh.width = this.mesh.height = externalRadius * 2 * config.scale;

    // SPIN DIRECTION
    const {spin, pulse} = this.animation;
    const turns = canvas.app.ticker.lastTime * config.animationSpeed / 60000;
    const direction = config.rotationDirection === "left" ? 1 : -1;
    this.rotation = (turns * 2 * Math.PI * spin) % (2 * Math.PI) * direction;

    // PULSE
    this.scale.set(pulse.min + (pulse.max - pulse.min) * (0.5 + 0.5 * Math.sin(turns * 2 * Math.PI * pulse.speed)));

    return result;
}
