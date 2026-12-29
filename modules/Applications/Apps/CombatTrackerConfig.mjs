import {MODULE_ID} from "../../_id.mjs";
import {getWorldConfig} from "../../util/config.mjs";
import {extendTurnMarkerSettings, toggleTurnMarkerSettings} from "../../util/templates.mjs";

const ENABLED_FIELD = "core.combatTrackerConfig.turnMarker.enabled";
const PREFIX = `${MODULE_ID}.turnMarkerConfig`;

export function _onChangeForm(formConfig, event) {
    if (event.target.name === ENABLED_FIELD) toggleTurnMarkerSettings(this.form, PREFIX, !event.target.checked);
}

export function _initializeApplicationOptions(wrapper, options) {
    const result = wrapper(options);

    const origSubmitFunc = result.form.handler;
    result.form.handler = async function (event, form, submitData) {
        await origSubmitFunc.call(this, event, form, submitData);

        // Disabled fields aren't submitted, so the options stay as they are while turn markers are turned off
        const settings = foundry.utils.expandObject(submitData.object)[MODULE_ID]?.turnMarkerConfig;
        if (settings && game.user.can("SETTINGS_MODIFY")) {
            await game.settings.set(MODULE_ID, "turnMarkerConfig", settings);
        }
    };

    return result;
}

export async function onRender(application, element) {
    if (element.id !== "combat-tracker-config") return;

    // Users who can't modify settings don't get to see the turn marker settings
    const enabled = element.querySelector(`[name="${ENABLED_FIELD}"]`);
    if (!enabled) return;

    await extendTurnMarkerSettings(
        application.id, enabled.closest("fieldset"), getWorldConfig(), PREFIX, !enabled.checked
    );
}
