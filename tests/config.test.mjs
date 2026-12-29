import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {createToken, reset, setSetting, setWorldConfig} from "./support/foundry.mjs";

const {
    DEFAULTS, NEXT_TURN_DEFAULTS, getClientConfig, getDispositionConfig, getEffectiveConfig, getNextTurnConfig,
    getTokenConfig, getWorldConfig
} = await import("../modules/util/config.mjs");

beforeEach(reset);

test("a world without options uses the defaults", () => {
    assert.deepEqual(getWorldConfig(), DEFAULTS);
    setWorldConfig(undefined);
    assert.deepEqual(getWorldConfig(), DEFAULTS);
});

test("the options of the world replace the defaults", () => {
    setWorldConfig({opacity: 0.5, offsetX: -1, zIndex: "above"});
    assert.deepEqual(getWorldConfig(), {...DEFAULTS, opacity: 0.5, offsetX: -1, zIndex: "above"});
});

test("invalid options are ignored", () => {
    setWorldConfig({opacity: null, zIndex: "", position: "middle", animationSpeed: NaN, tint: "red", scale: true});
    assert.deepEqual(getWorldConfig(), DEFAULTS);
});

test("options a token doesn't have are those of the world", () => {
    setWorldConfig({opacity: 0.5, scale: 3});
    assert.deepEqual(getTokenConfig(createToken()), {...DEFAULTS, opacity: 0.5, scale: 3});
    assert.deepEqual(getTokenConfig(createToken({options: {scale: 2}})), {...DEFAULTS, opacity: 0.5, scale: 2});
});

test("a token can set an offset of 0 while the world has another one", () => {
    setWorldConfig({offsetX: 1, offsetY: 1});
    const {offsetX, offsetY} = getTokenConfig(createToken({options: {offsetX: 0}}));
    assert.deepEqual([offsetX, offsetY], [0, 1]);
});

test("options saved as a list by earlier versions use the first entry", () => {
    const options = {position: ["top_left", "center"], scale: [4, 1.5], opacity: []};
    assert.deepEqual(getTokenConfig(createToken({options})), {...DEFAULTS, position: "top_left", scale: 4});
});

test("only tokens with custom turn markers use their own options", () => {
    const options = {scale: 4};
    assert.equal(getEffectiveConfig(createToken({mode: 0, options})).scale, 1.5);
    assert.equal(getEffectiveConfig(createToken({mode: 1, options})).scale, 1.5);
    assert.equal(getEffectiveConfig(createToken({mode: 2, options})).scale, 4);
});

test("a token can go without the tint of the world", () => {
    setWorldConfig({tint: "#ff0000"});
    assert.equal(getTokenConfig(createToken()).tint, "#ff0000");
    assert.equal(getTokenConfig(createToken({options: {tint: "#00FF00"}})).tint, "#00FF00");
    for (const tint of ["", null]) assert.equal(getTokenConfig(createToken({options: {tint}})).tint, null);
});

test("dispositions replace the options of the world they have set", () => {
    setWorldConfig({scale: 3, tint: "#ff0000"});
    setSetting("dispositionConfig", {hostile: {src: "hostile.webp", tint: null, scale: null}, neutral: {scale: 1}});
    const get = (disposition, mode) => {
        const {src, tint, scale} = getEffectiveConfig(createToken({disposition, mode}));
        return [src, tint, scale];
    };
    assert.deepEqual(get(-1), ["hostile.webp", "#ff0000", 3]);
    assert.deepEqual(get(0), [undefined, "#ff0000", 1]);
    assert.deepEqual(get(1), [undefined, "#ff0000", 3]);
    assert.deepEqual(get(-2), [undefined, "#ff0000", 3]);
    assert.deepEqual(get(5), [undefined, "#ff0000", 3]);
    assert.deepEqual(get(-1, 2), [undefined, "#ff0000", 3]);
});

test("a world without options for dispositions has none", () => {
    setSetting("dispositionConfig", undefined);
    const none = {src: null, tint: null, scale: null};
    assert.deepEqual(getDispositionConfig(), {friendly: none, neutral: none, hostile: none, secret: none});
});

test("the marker for the next turn has its own options", () => {
    setWorldConfig({scale: 3});
    assert.deepEqual(getNextTurnConfig(), NEXT_TURN_DEFAULTS);
    const options = {enabled: true, src: "next.webp", animation: "spin", scale: 2};
    setSetting("nextTurnConfig", options);
    assert.deepEqual(getNextTurnConfig(), {...NEXT_TURN_DEFAULTS, ...options});
    setSetting("nextTurnConfig", {enabled: 1, src: "", animation: 5});
    assert.deepEqual(getNextTurnConfig(), NEXT_TURN_DEFAULTS);
});

test("users have their own options", () => {
    setSetting("clientAnimation", false);
    setSetting("clientOpacity", 0.4);
    assert.deepEqual(getClientConfig(), {animate: false, opacity: 0.4});
});
