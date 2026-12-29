import assert from "node:assert/strict";
import {existsSync, readFileSync} from "node:fs";
import {beforeEach, test} from "node:test";
import {MODULE_ID, callHook, readJson, reset, state} from "./support/foundry.mjs";

await import("../modules/betterTurnMarkers.mjs");
const {CHOICES, DEFAULTS, DISPOSITIONS, NEXT_TURN_DEFAULTS} = await import("../modules/util/config.mjs");

beforeEach(async () => {
    reset();
    await callHook("init");
});

const setting = () => state.registered[`${MODULE_ID}.turnMarkerConfig`];

test("all methods are wrapped in the name of the module", () => {
    assert.equal(state.wrappers.size, 6);
    for (const [target, {id, wrapper, type}] of state.wrappers) {
        assert.equal(id, MODULE_ID);
        assert.equal(typeof wrapper, "function", target);
        assert.equal(type, target.endsWith("_onChangeForm") ? "LISTENER" : "WRAPPER", target);
    }
});

test("templates exist", () => {
    assert.equal(state.templates.length, 2);
    for (const path of state.templates) {
        assert.ok(existsSync(new URL(`../${path.replace(`modules/${MODULE_ID}/`, "")}`, import.meta.url)), path);
    }
});

test("the settings have a field with the default for each option", () => {
    for (const [name, defaults] of [["turnMarkerConfig", DEFAULTS], ["nextTurnConfig", NEXT_TURN_DEFAULTS]]) {
        const {scope, config, type} = state.registered[`${MODULE_ID}.${name}`];
        assert.deepEqual({scope, config}, {scope: "world", config: false});
        assert.deepEqual(Object.keys(type.options).sort(), Object.keys(defaults).sort());
        for (const [key, field] of Object.entries(type.options)) {
            assert.equal(field.options.initial, defaults[key], key);
            assert.equal(field.options.choices, CHOICES[key], key);
        }
    }
});

test("each disposition has optional fields", () => {
    const {options} = state.registered[`${MODULE_ID}.dispositionConfig`].type;
    assert.deepEqual(Object.keys(options), DISPOSITIONS);
    for (const {options: fields} of Object.values(options)) {
        assert.deepEqual(Object.keys(fields), ["src", "tint", "scale"]);
        for (const field of Object.values(fields)) assert.equal(field.options.initial, null);
    }
});

test("users can change their own options in the module settings", () => {
    for (const [key, initial] of [["clientAnimation", true], ["clientOpacity", 1]]) {
        const {scope, config, type, name, hint} = state.registered[`${MODULE_ID}.${key}`];
        assert.deepEqual({scope, config, initial: type.options.initial}, {scope: "client", config: true, initial});
        assert.deepEqual([name, hint], ["label", "desc"].map((text) => `BetterTurnMarkers.settings.${key}.${text}`));
    }
});

test("the marker for the next turn is updated on every frame", async () => {
    await callHook("canvasReady");
    assert.equal(canvas.app.ticker.callbacks.length, 1);
    canvas.app.ticker.callbacks[0]();
});

test("changing the setting updates the combat", () => {
    setting().onChange();

    const calls = [];
    game.combat = {reset: () => calls.push("reset"), _updateTurnMarkers: () => calls.push("markers")};
    game.combats = {render: () => calls.push("render")};
    setting().onChange();
    assert.deepEqual(calls, ["reset", "markers", "render"]);
});

test("the texts of all options exist", () => {
    const translations = readJson("lang/en.json").BetterTurnMarkers;
    for (const key of Object.keys(DEFAULTS)) {
        assert.deepEqual(Object.keys(translations[key]).sort(), ["label", "desc", ...CHOICES[key] ?? []].sort(), key);
    }
    for (const file of ["turnMarkerConfig", "worldConfig"]) {
        const template = readFileSync(new URL(`../templates/config/${file}.hbs`, import.meta.url), "utf8");
        for (const [, path] of template.matchAll(/localize "BetterTurnMarkers\.([^"]+)"/g)) {
            assert.equal(typeof path.split(".").reduce((value, key) => value?.[key], translations), "string", path);
        }
    }
});

test("each language has the same texts", () => {
    const getKeys = (value, path = "") => typeof value === "string" ? [path]
        : Object.entries(value).flatMap(([key, child]) => getKeys(child, `${path}.${key}`)).sort();
    for (const {lang, path} of readJson("module.json").languages) {
        assert.deepEqual(getKeys(readJson(path)), getKeys(readJson("lang/en.json")), lang);
    }
});
