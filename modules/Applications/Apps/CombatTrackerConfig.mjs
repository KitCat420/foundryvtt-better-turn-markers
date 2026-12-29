import {MODULE_ID} from "../../_id.mjs";
import {getDispositionConfig, getNextTurnConfig, getWorldConfig} from "../../util/config.mjs";
import {extendTurnMarkerSettings, extendWorldSettings, toggleTurnMarkerSettings} from "../../util/templates.mjs";

const ENABLED_FIELD = "core.combatTrackerConfig.turnMarker.enabled";
const SETTINGS = ["turnMarkerConfig", "nextTurnConfig", "dispositionConfig"];

export function _onChangeForm(formConfig, event) {
    if (event.target.name === ENABLED_FIELD) toggleTurnMarkerSettings(this.form, MODULE_ID, !event.target.checked);
}

export function _initializeApplicationOptions(wrapper, options) {
    const result = wrapper(options);

    const origSubmitFunc = result.form.handler;
    result.form.handler = async function (event, form, submitData) {
        await origSubmitFunc.call(this, event, form, submitData);
        if (!game.user.can("SETTINGS_MODIFY")) return;

        // Disabled fields aren't submitted, so the options stay as they are while turn markers are turned off
        const settings = foundry.utils.expandObject(submitData.object)[MODULE_ID] ?? {};
        for (const key of SETTINGS) {
            if (settings[key]) await game.settings.set(MODULE_ID, key, settings[key]);
        }
    };

    return result;
}

export async function onRender(application, element) {
    if (element.id !== "combat-tracker-config") return;

    // Users who can't modify settings don't get to see the turn marker settings
    const enabled = element.querySelector(`[name="${ENABLED_FIELD}"]`);
    if (!enabled) return;

    const fieldset = enabled.closest("fieldset");
    const disabled = !enabled.checked;
    await extendTurnMarkerSettings(
        application.id, fieldset, getWorldConfig(), `${MODULE_ID}.turnMarkerConfig`, disabled
    );
    await extendWorldSettings(application.id, fieldset, {
        nextTurn: getNextTurnConfig(),
        dispositions: getDispositionConfig(),
        animations: Object.fromEntries(
            CONFIG.Combat.settings.turnMarkerAnimations.map(({value, label}) => [value, label])
        )
    }, {nextTurn: `${MODULE_ID}.nextTurnConfig`, dispositions: `${MODULE_ID}.dispositionConfig`}, disabled);
}
