import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {beforeEach, test} from "node:test";
import {MODULE_ID, callHook, readJson, reset, state} from "./support/foundry.mjs";

await import("../modules/betterTurnMarkers.mjs");
const {CHOICES, DEFAULTS} = await import("../modules/util/config.mjs");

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
    assert.equal(state.templates.length, 1);
    for (const path of state.templates) {
        assert.ok(existsSync(new URL(`../${path.replace(`modules/${MODULE_ID}/`, "")}`, import.meta.url)), path);
    }
});

test("the setting has a field with the default for each option", () => {
    const {scope, config, type} = setting();
    assert.deepEqual({scope, config}, {scope: "world", config: false});
    assert.deepEqual(Object.keys(type.options).sort(), Object.keys(DEFAULTS).sort());
    for (const [key, field] of Object.entries(type.options)) {
        assert.equal(field.options.initial, DEFAULTS[key], key);
        assert.equal(field.options.choices, CHOICES[key], key);
    }
});

test("changing the setting updates the combat", () => {
    setting().onChange();

    const calls = [];
    game.combat = {reset: () => calls.push("reset"), _updateTurnMarkers: () => calls.push("markers")};
    game.combats = {render: () => calls.push("render")};
    setting().onChange();
    assert.deepEqual(calls, ["reset", "markers", "render"]);
});

test("each language translates all options", () => {
    for (const {lang, path} of readJson("module.json").languages) {
        const translations = readJson(path).BetterTurnMarkers;
        assert.deepEqual(Object.keys(translations).sort(), Object.keys(DEFAULTS).sort(), lang);
        for (const [key, texts] of Object.entries(translations)) {
            assert.deepEqual(Object.keys(texts).sort(), ["label", "desc", ...CHOICES[key] ?? []].sort(), `${lang} ${key}`);
        }
    }
});
