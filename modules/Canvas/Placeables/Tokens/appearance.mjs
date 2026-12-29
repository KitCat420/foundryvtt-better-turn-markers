import {getClientConfig} from "../../../util/config.mjs";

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

// The tint each mesh was given
const tints = new WeakMap();

/**
 * Load the image or video of a turn marker and start the video.
 */
export async function loadMarkerTexture(src) {
    const texture = await foundry.canvas.loadTexture(src, {fallback: CONFIG.Combat.fallbackTurnMarker});
    const video = game.video.getVideoSource(texture);
    if (video) game.video.play(video, {volume: 0});
    return texture;
}

/**
 * Apply the options which don't depend on the image.
 */
export function applyAppearance(marker, config) {
    marker.alpha = config.opacity * getClientConfig().opacity;
    marker.zIndex = Z_INDEX[config.zIndex];
}

/**
 * Color a mesh the way Foundry does it for dispositions, which works regardless of the colors of the image.
 */
function applyTint(mesh, tint) {
    mesh.setShaderClass(foundry.canvas.rendering.shaders.ColorizeBrightnessShader);
    const {uniforms} = mesh.shader;
    foundry.utils.Color.from(tint).linear.applyRGB(uniforms.tintLinear);
    uniforms.grey = true;
    uniforms.intensity = 1;
    tints.set(mesh, tint);
}

/**
 * Apply all options to the marker of a token. This needs to happen on every frame.
 */
export function animateMarker(marker, token, config) {
    const {mesh} = marker;

    // The mesh is destroyed and created again when the marker is redrawn
    if (!marker.visible || !mesh || mesh.destroyed) return;

    applyAppearance(marker, config);

    // TINT; drawing the marker again removes it
    if ((tints.get(mesh) ?? null) !== config.tint) {
        if (!config.tint) {
            marker.draw();
            return;
        }
        applyTint(mesh, config.tint);
    }

    // ANCHOR POSITION
    const {x, y, center, externalRadius} = token;
    const [anchorX, anchorY] = ANCHORS[config.position];
    const gridSize = canvas.grid.size;
    marker.position.set(
        (center.x - x) * anchorX + gridSize * config.offsetX,
        (center.y - y) * anchorY + gridSize * config.offsetY
    );

    // SIZE; the radius is half the size of the token
    mesh.width = mesh.height = externalRadius * 2 * config.scale;

    if (!getClientConfig().animate) {
        marker.rotation = 0;
        marker.scale.set(1);
        return;
    }

    // SPIN DIRECTION
    const {spin, pulse} = marker.animation;
    const turns = canvas.app.ticker.lastTime * config.animationSpeed / 60000;
    const direction = config.rotationDirection === "left" ? 1 : -1;
    marker.rotation = (turns * 2 * Math.PI * spin) % (2 * Math.PI) * direction;

    // PULSE; the strength changes how far the size gets away from the normal one
    const size = pulse.min + (pulse.max - pulse.min) * (0.5 + 0.5 * Math.sin(turns * 2 * Math.PI * pulse.speed));
    marker.scale.set(Math.max(0, 1 + (size - 1) * config.pulseStrength));
}
