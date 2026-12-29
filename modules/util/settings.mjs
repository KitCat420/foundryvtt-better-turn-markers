import {MODULE_ID} from "../_id.mjs";
import {CHOICES, DEFAULTS} from "./config.mjs";

export function registerSettings() {
    const fields = foundry.data.fields;
    const choice = (key) => new fields.StringField({choices: CHOICES[key], initial: DEFAULTS[key]});
    const number = (key, min, max, step) => new fields.NumberField({min, max, step, initial: DEFAULTS[key]});

    game.settings.register(MODULE_ID, "turnMarkerConfig", {
        scope: "world",
        config: false,
        type: new fields.SchemaField({
            opacity: number("opacity", 0.01, 1, 0.01),
            zIndex: choice("zIndex"),
            position: choice("position"),
            rotationDirection: choice("rotationDirection"),
            scale: number("scale", 0.05, 5, 0.05),
            animationSpeed: number("animationSpeed", 0.1, 10, 0.1),
            offsetX: number("offsetX", -2, 2, 0.01),
            offsetY: number("offsetY", -2, 2, 0.01)
        }),
        onChange: () => {
            if (game.combat) {
                game.combat.reset();
                game.combat._updateTurnMarkers();
                game.combats.render();
            }
        }
    });
}
