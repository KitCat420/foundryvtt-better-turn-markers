import {MODULE_ID} from "./_id.mjs";
import {
    animate as TokenTurnMarker_animate,
    draw as TokenTurnMarker_draw
} from "./Canvas/Placeables/Tokens/TokenTurnMarker.mjs";
import {updateNextTurnMarker} from "./Canvas/Placeables/Tokens/NextTurnMarker.mjs";
import {
    _initializeApplicationOptions as CombatTrackerConfig_initializeApplicationOptions,
    _onChangeForm as CombatTrackerConfig_onChangeForm,
    onRender as CombatTrackerConfig_onRender
} from "./Applications/Apps/CombatTrackerConfig.mjs";
import {registerSettings} from "./util/settings.mjs";
import {loadTemplates} from "./util/templates.mjs";
import {
    _onChangeForm as TokenConfig_onChangeForm,
    onRender as TokenConfig_onRender
} from "./Applications/Sheets/TokenConfig.mjs";

Hooks.once("init", () => {
    registerSettings();
    loadTemplates();

    const {WRAPPER, LISTENER} = libWrapper;
    const overrides = [
        ["foundry.applications.apps.CombatTrackerConfig.prototype._initializeApplicationOptions", CombatTrackerConfig_initializeApplicationOptions, WRAPPER],
        ["foundry.applications.apps.CombatTrackerConfig.prototype._onChangeForm", CombatTrackerConfig_onChangeForm, LISTENER],
        ["foundry.applications.sheets.PrototypeTokenConfig.prototype._onChangeForm", TokenConfig_onChangeForm, LISTENER],
        ["foundry.applications.sheets.TokenConfig.prototype._onChangeForm", TokenConfig_onChangeForm, LISTENER],
        ["foundry.canvas.placeables.tokens.TokenTurnMarker.prototype.animate", TokenTurnMarker_animate, WRAPPER],
        ["foundry.canvas.placeables.tokens.TokenTurnMarker.prototype.draw", TokenTurnMarker_draw, WRAPPER]
    ];

    overrides.forEach(([target, wrapper, type]) => libWrapper.register(MODULE_ID, target, wrapper, type));
});

Hooks.once("canvasReady", () => canvas.app.ticker.add(updateNextTurnMarker));

Hooks.on("renderApplicationV2", CombatTrackerConfig_onRender);
Hooks.on("renderApplicationV2", TokenConfig_onRender);
