import {MODULE_ID} from "../_id.mjs";

export const DEFAULTS = {
    opacity: 1,
    scale: 1.5,
    tint: null,
    zIndex: "below",
    position: "center",
    offsetX: 0,
    offsetY: 0,
    rotationDirection: "left",
    animationSpeed: 1,
    pulseStrength: 1
};

export const NEXT_TURN_DEFAULTS = {
    ...DEFAULTS,
    enabled: false,
    src: null,
    animation: null,
    opacity: 0.5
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

export const DISPOSITIONS = ["friendly", "neutral", "hostile", "secret"];

/**
 * Options which can be left empty.
 */
const OPTIONAL = {
    tint: (value) => /^#[0-9a-f]{6}$/i.test(value),
    src: (value) => typeof value === "string",
    animation: (value) => typeof value === "string"
};

function isValid(key, value, fallback) {
    if (key in CHOICES) return CHOICES[key].includes(value);
    if (key in OPTIONAL) return value === null || OPTIONAL[key](value);
    return typeof fallback === "boolean" ? typeof value === "boolean" : Number.isFinite(value);
}

/**
 * Complete turn marker options, using the fallback for options which are missing or invalid.
 */
function complete(options, fallback) {
    return Object.fromEntries(Object.keys(fallback).map((key) => {
        // Up to version 1.0.1, options could be saved as a list with the same option several times
        let value = Array.isArray(options?.[key]) ? options[key][0] : options?.[key];
        if (value === "") value = null;
        return [key, isValid(key, value, fallback[key]) ? value : fallback[key]];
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
 * Get the options for the marker of the combatant whose turn is next.
 */
export function getNextTurnConfig() {
    return complete(game.settings.get(MODULE_ID, "nextTurnConfig"), NEXT_TURN_DEFAULTS);
}

/**
 * Get the options for each disposition which replace those of the world. Options which aren't used are null.
 */
export function getDispositionConfig() {
    const config = game.settings.get(MODULE_ID, "dispositionConfig");
    return Object.fromEntries(DISPOSITIONS.map((disposition) => [
        disposition, complete(config?.[disposition], {src: null, tint: null, scale: null})
    ]));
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
    if (token.turnMarker.mode === CONST.TOKEN_TURN_MARKER_MODES.CUSTOM) return getTokenConfig(token);

    const disposition = DISPOSITIONS.find((name) => CONST.TOKEN_DISPOSITIONS[name.toUpperCase()] === token.disposition);
    const changes = Object.entries(getDispositionConfig()[disposition] ?? {}).filter(([, value]) => value !== null);
    return {...getWorldConfig(), ...Object.fromEntries(changes)};
}

/**
 * Get the options each user can set for themselves.
 */
export function getClientConfig() {
    return {
        animate: game.settings.get(MODULE_ID, "clientAnimation"),
        opacity: game.settings.get(MODULE_ID, "clientOpacity")
    };
}
