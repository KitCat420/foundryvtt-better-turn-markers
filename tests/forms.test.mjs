import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {MODULE_ID, callHook, createElement, createToken, reset, setSetting, setWorldConfig, state} from "./support/foundry.mjs";

await import("../modules/betterTurnMarkers.mjs");

const KEYS = [
    "opacity", "scale", "tint", "zIndex", "position", "offsetX", "offsetY", "rotationDirection", "animationSpeed",
    "pulseStrength"
];
const TRACKER = "foundry.applications.apps.CombatTrackerConfig.prototype.";
const WORLD_PREFIX = `${MODULE_ID}.turnMarkerConfig`;
const NEXT_PREFIX = `${MODULE_ID}.nextTurnConfig`;
const DISPOSITION_PREFIX = `${MODULE_ID}.dispositionConfig`;
const TOKEN_PREFIX = `flags.${MODULE_ID}.turnMarkerData`;

beforeEach(async () => {
    reset();
    await callHook("init");
});

const fields = (form, prefix) => [...form.querySelectorAll(`[name^="${prefix}."]`)];
const names = (form, prefix) => fields(form, prefix).map((field) => field.getAttribute("name"));
const field = (form, prefix, key) => form.querySelector(`[name="${prefix}.${key}"]`);
const selected = (form, prefix, key) => field(form, prefix, key).querySelector("[selected]").getAttribute("value");
const isDisabled = (element) => element.disabled ?? element.hasAttribute("disabled");
const wrapper = (target) => state.wrappers.get(target).wrapper;

function createTrackerForm(enabled = true) {
    return createElement(`<form id="combat-tracker-config"><fieldset>
        <input type="checkbox" name="core.combatTrackerConfig.turnMarker.enabled" ${enabled ? "checked" : ""}>
    </fieldset></form>`);
}

function createTokenForm(mode) {
    const form = createElement(`<form class="token-config"><fieldset><select name="turnMarker.mode">
        <option value="0"></option><option value="1"></option><option value="2"></option>
    </select></fieldset></form>`);
    form.querySelector("select").value = String(mode);
    return form;
}

const render = (form, token) => callHook("renderApplicationV2", {id: "app", token}, form);

test("the combat tracker settings show the options of the world", async () => {
    setWorldConfig({scale: 3, position: "top_left", offsetX: -1});
    const form = createTrackerForm();
    await render(form);
    assert.deepEqual(names(form, WORLD_PREFIX), KEYS.map((key) => `${WORLD_PREFIX}.${key}`));
    assert.equal(field(form, WORLD_PREFIX, "scale").getAttribute("value"), "3");
    assert.equal(field(form, WORLD_PREFIX, "offsetX").getAttribute("value"), "-1");
    assert.equal(selected(form, WORLD_PREFIX, "position"), "top_left");
    assert.ok(!fields(form, WORLD_PREFIX).some(isDisabled));
});

test("the fields are only added once", async () => {
    const tracker = createTrackerForm();
    await Promise.all([render(tracker), render(tracker)]);
    await render(tracker);
    assert.equal(fields(tracker, WORLD_PREFIX).length, KEYS.length);
    assert.equal(fields(tracker, NEXT_PREFIX).length, KEYS.length + 3);
    assert.equal(fields(tracker, DISPOSITION_PREFIX).length, 12);

    const token = createTokenForm(2);
    await Promise.all([render(token, createToken()), render(token, createToken())]);
    assert.equal(fields(token, TOKEN_PREFIX).length, KEYS.length);
});

test("other forms are left alone", async () => {
    for (const html of [
        `<form id="other"></form>`,
        `<form id="combat-tracker-config"></form>`,
        `<form class="token-config"></form>`
    ]) {
        const form = createElement(html);
        await render(form);
        assert.equal(form.innerHTML, "", html);
    }
});

test("turning turn markers off disables all options of the world", async () => {
    const form = createTrackerForm(false);
    await render(form);
    assert.ok(fields(form, MODULE_ID).every(isDisabled));

    const onChangeForm = wrapper(`${TRACKER}_onChangeForm`);
    const name = "core.combatTrackerConfig.turnMarker.enabled";
    onChangeForm.call({form}, {}, {target: {name, checked: true}});
    assert.ok(fields(form, MODULE_ID).every((element) => element.disabled === false));
    onChangeForm.call({form}, {}, {target: {name, checked: false}});
    assert.ok(fields(form, MODULE_ID).every((element) => element.disabled === true));
    onChangeForm.call({form}, {}, {target: {name: "other", checked: true}});
    assert.ok(fields(form, MODULE_ID).every((element) => element.disabled === true));
});

test("changes before the fields are added cause no error", () => {
    const target = {name: "core.combatTrackerConfig.turnMarker.enabled", checked: true};
    wrapper(`${TRACKER}_onChangeForm`).call({form: createTrackerForm()}, {}, {target});
});

async function submitTracker(object) {
    const calls = [];
    const app = {};
    const options = wrapper(`${TRACKER}_initializeApplicationOptions`).call(app, (value) => value, {
        form: {
            async handler(...args) {
                calls.push([this, ...args]);
            }
        }
    });
    await options.form.handler.call(app, "event", "form", {object});
    assert.deepEqual(calls, [[app, "event", "form", {object}]]);
}

test("submitting the combat tracker settings saves the options of the world", async () => {
    await submitTracker({[`${WORLD_PREFIX}.scale`]: 2, [`${WORLD_PREFIX}.zIndex`]: "above"});
    assert.deepEqual(state.settings[WORLD_PREFIX], {scale: 2, zIndex: "above"});
});

test("the combat tracker settings show the options for dispositions and the next turn", async () => {
    setSetting("dispositionConfig", {hostile: {src: "hostile.webp", tint: "#ff0000", scale: 2}});
    setSetting("nextTurnConfig", {enabled: true, src: "next.webp", animation: "pulse", opacity: 0.3});
    const form = createTrackerForm();
    await render(form);
    const value = (prefix, key) => field(form, prefix, key).getAttribute("value");
    assert.deepEqual(["src", "tint", "scale"].map((key) => value(DISPOSITION_PREFIX, `hostile.${key}`)),
        ["hostile.webp", "#ff0000", "2"]);
    assert.deepEqual(["src", "tint", "scale"].map((key) => value(DISPOSITION_PREFIX, `friendly.${key}`)), ["", "", ""]);
    assert.ok(field(form, NEXT_PREFIX, "enabled").hasAttribute("checked"));
    assert.equal(value(NEXT_PREFIX, "src"), "next.webp");
    assert.equal(value(NEXT_PREFIX, "opacity"), "0.3");
    assert.equal(selected(form, NEXT_PREFIX, "animation"), "pulse");
});

test("submitting the combat tracker settings saves dispositions and the next turn", async () => {
    await submitTracker({[`${NEXT_PREFIX}.enabled`]: true, [`${DISPOSITION_PREFIX}.secret.scale`]: 2});
    assert.deepEqual(state.settings[NEXT_PREFIX], {enabled: true});
    assert.deepEqual(state.settings[DISPOSITION_PREFIX], {secret: {scale: 2}});
    assert.deepEqual(state.settings[WORLD_PREFIX], {});
});

test("the options of the world are kept if they aren't submitted", async () => {
    setWorldConfig({scale: 3});
    await submitTracker({"core.combatTheme": "none"});
    assert.deepEqual(state.settings[WORLD_PREFIX], {scale: 3});
    await submitTracker({[`${MODULE_ID}.other`]: 1});
    assert.deepEqual(state.settings[WORLD_PREFIX], {scale: 3});
});

test("users who can't modify settings don't save the options of the world", async () => {
    setWorldConfig({scale: 3});
    state.permissions.clear();
    await submitTracker({[`${WORLD_PREFIX}.scale`]: 2});
    assert.deepEqual(state.settings[WORLD_PREFIX], {scale: 3});
});

test("the token settings show the options of the token", async () => {
    setWorldConfig({scale: 3, offsetX: 1});
    const form = createTokenForm(2);
    await render(form, createToken({mode: 2, options: {offsetX: 0, zIndex: "above"}}));
    assert.deepEqual(names(form, TOKEN_PREFIX), KEYS.map((key) => `${TOKEN_PREFIX}.${key}`));
    assert.equal(field(form, TOKEN_PREFIX, "scale").getAttribute("value"), "3");
    assert.equal(field(form, TOKEN_PREFIX, "offsetX").getAttribute("value"), "0");
    assert.equal(selected(form, TOKEN_PREFIX, "zIndex"), "above");
    assert.ok(!fields(form, TOKEN_PREFIX).some(isDisabled));
});

test("the options of a token can only be changed for custom turn markers", async () => {
    const form = createTokenForm(1);
    await render(form, createToken());
    assert.ok(fields(form, TOKEN_PREFIX).every(isDisabled));

    for (const sheet of ["TokenConfig", "PrototypeTokenConfig"]) {
        const onChangeForm = wrapper(`foundry.applications.sheets.${sheet}.prototype._onChangeForm`);
        onChangeForm.call({form}, {}, {target: {name: "turnMarker.mode", value: "2"}});
        assert.ok(fields(form, TOKEN_PREFIX).every((element) => element.disabled === false));
        onChangeForm.call({form}, {}, {target: {name: "name", value: "2"}});
        assert.ok(fields(form, TOKEN_PREFIX).every((element) => element.disabled === false));
        onChangeForm.call({form}, {}, {target: {name: "turnMarker.mode", value: "0"}});
        assert.ok(fields(form, TOKEN_PREFIX).every((element) => element.disabled === true));
    }
});
