import {MODULE_ID} from "../_id.mjs";

/**
 * Get the turn marker options of the world. Foundry creates its own turn marker settings anew on every access, so ours
 * can't be stored in them.
 */
export function getWorldConfig() {
    const settings = game.settings.get(MODULE_ID, "turnMarkerConfig");
    return {
        opacity: settings.opacity || 1,
        zIndex: settings.zIndex || "below",
        position: settings.position || "center",
        rotationDirection: settings.rotationDirection || "left",
        scale: settings.scale || 1.5,
        animationSpeed: settings.animationSpeed || 1,
        offsetX: settings.offsetX || 0,
        offsetY: settings.offsetY || 0
    };
}
