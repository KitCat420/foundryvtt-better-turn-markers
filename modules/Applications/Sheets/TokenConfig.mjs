import {MODULE_ID} from "../../_id.mjs";
import {getTokenConfig} from "../../util/config.mjs";
import {extendTurnMarkerSettings, toggleTurnMarkerSettings} from "../../util/templates.mjs";

const MODE_FIELD = "turnMarker.mode";

// The fields are named after the flag they are stored in, so Foundry previews and saves them like its own
const PREFIX = `flags.${MODULE_ID}.turnMarkerData`;

function isCustom(input) {
    return Number(input.value) === CONST.TOKEN_TURN_MARKER_MODES.CUSTOM;
}

export async function onRender(application, element) {
    if (!element.classList.contains("token-config")) return;
    const mode = element.querySelector(`[name="${MODE_FIELD}"]`);
    if (!mode) return;

    await extendTurnMarkerSettings(
        application.id, mode.closest("fieldset"), getTokenConfig(application.token), PREFIX, !isCustom(mode)
    );
}

export function _onChangeForm(formConfig, event) {
    if (event.target.name === MODE_FIELD) toggleTurnMarkerSettings(this.form, PREFIX, !isCustom(event.target));
}
