import {MODULE_ID} from "../_id.mjs";
import {CHOICES, DEFAULTS, DISPOSITIONS, NEXT_TURN_DEFAULTS} from "./config.mjs";

function updateTurnMarkers() {
    if (!game.combat) return;
    game.combat.reset();
    game.combat._updateTurnMarkers();
    game.combats.render();
}

export function registerSettings() {
    const fields = foundry.data.fields;
    const optional = {required: false, nullable: true, initial: null};
    const scale = {min: 0.05, max: 5, step: 0.05};
    const color = () => new fields.ColorField(optional);
    const file = () => new fields.FilePathField({...optional, categories: ["IMAGE", "VIDEO"]});

    const createFields = (defaults) => {
        const choice = (key) => new fields.StringField({choices: CHOICES[key], initial: defaults[key]});
        const number = (key, options) => new fields.NumberField({...options, initial: defaults[key]});
        return {
            opacity: number("opacity", {min: 0.01, max: 1, step: 0.01}),
            scale: number("scale", scale),
            tint: color(),
            zIndex: choice("zIndex"),
            position: choice("position"),
            offsetX: number("offsetX", {min: -2, max: 2, step: 0.01}),
            offsetY: number("offsetY", {min: -2, max: 2, step: 0.01}),
            rotationDirection: choice("rotationDirection"),
            animationSpeed: number("animationSpeed", {min: 0.1, max: 10, step: 0.1}),
            pulseStrength: number("pulseStrength", {min: 0, max: 5, step: 0.1})
        };
    };

    // These are part of the Combat Tracker settings
    const registerWorldSetting = (key, schema) => game.settings.register(MODULE_ID, key, {
        scope: "world",
        config: false,
        type: new fields.SchemaField(schema),
        onChange: updateTurnMarkers
    });
    registerWorldSetting("turnMarkerConfig", createFields(DEFAULTS));
    registerWorldSetting("nextTurnConfig", {
        ...createFields(NEXT_TURN_DEFAULTS),
        enabled: new fields.BooleanField({initial: NEXT_TURN_DEFAULTS.enabled}),
        src: file(),
        animation: new fields.StringField(optional)
    });
    registerWorldSetting("dispositionConfig", Object.fromEntries(DISPOSITIONS.map((disposition) => [
        disposition,
        new fields.SchemaField({src: file(), tint: color(), scale: new fields.NumberField({...optional, ...scale})})
    ])));

    game.settings.register(MODULE_ID, "clientAnimation", {
        name: "BetterTurnMarkers.settings.clientAnimation.label",
        hint: "BetterTurnMarkers.settings.clientAnimation.desc",
        scope: "client",
        config: true,
        type: new fields.BooleanField({initial: true})
    });
    game.settings.register(MODULE_ID, "clientOpacity", {
        name: "BetterTurnMarkers.settings.clientOpacity.label",
        hint: "BetterTurnMarkers.settings.clientOpacity.desc",
        scope: "client",
        config: true,
        type: new fields.NumberField({required: true, nullable: false, min: 0.1, max: 1, step: 0.05, initial: 1})
    });
}
