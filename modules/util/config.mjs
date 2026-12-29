import {MODULE_ID} from "../_id.mjs";

export const DEFAULTS = {
    opacity: 1,
    scale: 1.5,
    zIndex: "below",
    position: "center",
    offsetX: 0,
    offsetY: 0,
    rotationDirection: "left",
    animationSpeed: 1
};

export const CHOICES = {
    zIndex: ["above", "below"],
    position: [
        "top_center",
        "top_left",
        "top_right",
        "center",
        "center_left",
        "center_right",
        "bottom_center",
        "bottom_left",
        "bottom_right"
    ],
    rotationDirection: ["left", "right"]
};

/**
 * Complete turn marker options, using the fallback for options which are missing or invalid.
 */
function complete(options, fallback) {
    return Object.fromEntries(Object.keys(DEFAULTS).map((key) => {
        // Up to version 1.0.1, options could be saved as a list with the same option several times
        const value = Array.isArray(options?.[key]) ? options[key][0] : options?.[key];
        const valid = CHOICES[key] ? CHOICES[key].includes(value) : Number.isFinite(value);
        return [key, valid ? value : fallback[key]];
    }));
}

/**
 * Get the turn marker options of the world. Foundry creates its own turn marker settings anew on every access, so ours
 * can't be stored in them.
 */
export function getWorldConfig() {
    return complete(game.settings.get(MODULE_ID, "turnMarkerConfig"), DEFAULTS);
}

/**
 * Get the turn marker options stored for a token, regardless of whether it uses them. Options it doesn't have are those
 * of the world.
 */
export function getTokenConfig(token) {
    return complete(token.getFlag(MODULE_ID, "turnMarkerData"), getWorldConfig());
}

/**
 * Get the turn marker options a token uses.
 */
export function getEffectiveConfig(token) {
    return token.turnMarker.mode === CONST.TOKEN_TURN_MARKER_MODES.CUSTOM ? getTokenConfig(token) : getWorldConfig();
}
