import {getEffectiveConfig} from "../../../util/config.mjs";
import {animateMarker, applyAppearance} from "./appearance.mjs";

export function draw(wrapped, ...args) {
    const result = wrapped(...args);
    applyAppearance(this, getEffectiveConfig(this.token.document));
    return result;
}

export function animate(wrapped, ...args) {
    const result = wrapped(...args);
    animateMarker(this, this.token, getEffectiveConfig(this.token.document));
    return result;
}
