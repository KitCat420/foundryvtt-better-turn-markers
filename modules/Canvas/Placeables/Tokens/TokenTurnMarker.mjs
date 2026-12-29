import {getEffectiveConfig} from "../../../util/config.mjs";
import {animateMarker, applyAppearance, loadMarkerTexture} from "./appearance.mjs";

export async function draw(wrapped, ...args) {
    const config = getEffectiveConfig(this.token.document);
    applyAppearance(this, config);
    await wrapped(...args);

    // Foundry has no image for dispositions, so replace the one it uses
    const {mesh} = this;
    if (!config.src || !mesh || mesh.destroyed) return;
    mesh.renderable = false;
    const texture = await loadMarkerTexture(config.src);
    if (mesh.destroyed) return;
    mesh.texture = texture;
    mesh.renderable = true;
}

export function animate(wrapped, ...args) {
    const result = wrapped(...args);
    animateMarker(this, this.token, getEffectiveConfig(this.token.document));
    return result;
}
