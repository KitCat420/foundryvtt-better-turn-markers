import {MODULE_ID} from "../_id.mjs";
import {CHOICES, DEFAULTS} from "./config.mjs";

const CONFIG_TEMPLATE_NAME = `modules/${MODULE_ID}/templates/config/turnMarkerConfig.hbs`;

export function loadTemplates() {
    return foundry.applications.handlebars.loadTemplates([CONFIG_TEMPLATE_NAME]);
}

/**
 * Add the fields for our turn marker options to a form.
 */
export async function extendTurnMarkerSettings(appId, element, config, prefix, disabled = false) {
    const choices = Object.fromEntries(Object.entries(CHOICES).map(([key, values]) => [
        key,
        Object.fromEntries(values.map((value) => [value, `BetterTurnMarkers.${key}.${value}`]))
    ]));
    const content = await foundry.applications.handlebars.renderTemplate(CONFIG_TEMPLATE_NAME, {
        appId,
        prefix: `${prefix}.`,
        config,
        disabled,
        choices
    });

    // Foundry can render parts of a form again, in which case the fields are still there
    if (element.querySelector(`[name^="${prefix}."]`)) return;
    element.insertAdjacentHTML("beforeend", content);
}

/**
 * Enable or disable the fields for our turn marker options.
 */
export function toggleTurnMarkerSettings(form, prefix, disabled) {
    for (const key of Object.keys(DEFAULTS)) {
        const input = form.querySelector(`[name="${prefix}.${key}"]`);
        if (input) input.disabled = disabled;
    }
}
