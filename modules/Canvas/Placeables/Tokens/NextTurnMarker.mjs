import {getNextTurnConfig} from "../../../util/config.mjs";
import {animateMarker, applyAppearance, loadMarkerTexture} from "./appearance.mjs";

/**
 * The marker currently shown, with the token, image and animation it was created for.
 */
let current = null;

/**
 * Get the combatant whose turn is next. Foundry 13 doesn't skip defeated combatants when asked for it.
 */
export function getNextCombatant(combat) {
    if (!combat?.started) return null;
    const {turns, settings} = combat;
    const turn = combat.turn ?? -1;
    for (let i = 1; i < turns.length; i++) {
        const combatant = turns[(turn + i) % turns.length];
        if (!settings.skipDefeated || !combatant.isDefeated) return combatant;
    }
    return null;
}

/**
 * Get the token to mark. If the user can't see who is next, there is none, just like for Foundry's own turn marker.
 */
function getNextToken() {
    const combatant = getNextCombatant(game.combat);
    if (!combatant?.visible || combatant.tokenId === game.combat.combatant?.tokenId) return null;

    const token = combatant.token?.object;
    if (!token || token.destroyed) return null;
    return token.document.turnMarker.mode === CONST.TOKEN_TURN_MARKER_MODES.DISABLED ? null : token;
}

function createMarker(token, src, animation, config) {
    const marker = new PIXI.Container();
    marker.animation = {spin: 0, pulse: {speed: 0, min: 1, max: 1}, ...animation};
    marker.draw = async () => {
        const previous = marker.mesh;
        marker.mesh = null;
        previous?.destroy();
        const texture = await loadMarkerTexture(src);
        if (marker.destroyed || marker.mesh) return;
        const mesh = new foundry.canvas.containers.SpriteMesh(texture);
        mesh.anchor.set(0.5, 0.5);
        marker.mesh = marker.addChild(mesh);
    };
    applyAppearance(marker, config);
    token.addChildAt(marker, 0);
    marker.draw();
    return marker;
}

/**
 * Show the marker on the token whose turn is next. Runs on every frame, so it notices all changes to the combat, the
 * tokens and the settings.
 */
export function updateNextTurnMarker() {
    if (!canvas.ready) return;

    const config = getNextTurnConfig();
    const settings = CONFIG.Combat.settings;
    const world = settings.turnMarker;
    const token = config.enabled && world.enabled ? getNextToken() : null;
    const src = config.src || world.src || CONFIG.Combat.fallbackTurnMarker;
    const animation = settings.getTurnMarkerAnimation(config.animation)?.config;

    const isCurrent = current && !current.marker.destroyed && current.token === token && current.src === src
        && current.animation === animation;
    if (!isCurrent) {
        if (current && !current.marker.destroyed) current.marker.destroy({children: true});
        current = token ? {token, src, animation, marker: createMarker(token, src, animation, config)} : null;
    }
    if (current) animateMarker(current.marker, token, config);
}
