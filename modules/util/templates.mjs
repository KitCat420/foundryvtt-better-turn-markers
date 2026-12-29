import {MODULE_ID} from "../_id.mjs";
import {CHOICES} from "./config.mjs";

const TEMPLATES = {
    options: `modules/${MODULE_ID}/templates/config/turnMarkerConfig.hbs`,
    world: `modules/${MODULE_ID}/templates/config/worldConfig.hbs`
};

export function loadTemplates() {
    return foundry.applications.handlebars.loadTemplates(Object.values(TEMPLATES));
}

async function render(path, context) {
    const choices = Object.fromEntries(Object.entries(CHOICES).map(([key, values]) => [
        key,
        Object.fromEntries(values.map((value) => [value, `BetterTurnMarkers.${key}.${value}`]))
    ]));
    return foundry.applications.handlebars.renderTemplate(path, {...context, choices});
}

/**
 * Get the fields of a form whose names start with a prefix.
 */
function getFields(element, prefix) {
    return element.querySelectorAll(`[name^="${prefix}."]`);
}

/**
 * Add the fields for our turn marker options to a form.
 */
export async function extendTurnMarkerSettings(appId, element, config, prefix, disabled = false) {
    const content = await render(TEMPLATES.options, {id: `${appId}-turnMarker`, prefix, config, disabled});

    // Foundry can render parts of a form again, in which case the fields are still there
    if (!getFields(element, prefix).length) element.insertAdjacentHTML("beforeend", content);
}

/**
 * Add the fields for options which only exist for the whole world after the ones for all turn markers.
 */
export async function extendWorldSettings(appId, element, {nextTurn, dispositions, animations}, prefixes, disabled) {
    const content = await render(TEMPLATES.world, {
        id: appId,
        prefixes,
        nextTurn,
        nextTurnOptions: await render(TEMPLATES.options, {
            id: `${appId}-nextTurn`, prefix: prefixes.nextTurn, config: nextTurn, disabled
        }),
        animations,
        dispositions: Object.entries(dispositions).map(([key, config]) => ({
            key, config, label: `TOKEN.DISPOSITION.${key.toUpperCase()}`
        })),
        disabled
    });
    if (!getFields(element.parentElement, prefixes.nextTurn).length) element.insertAdjacentHTML("afterend", content);
}

/**
 * Enable or disable the fields for our turn marker options.
 */
export function toggleTurnMarkerSettings(form, prefix, disabled) {
    for (const input of getFields(form, prefix)) input.disabled = disabled;
}
