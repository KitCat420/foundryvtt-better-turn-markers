import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {createToken, reset, setWorldConfig} from "./support/foundry.mjs";

const {DEFAULTS, getEffectiveConfig, getTokenConfig, getWorldConfig} = await import("../modules/util/config.mjs");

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
    setWorldConfig({opacity: null, scale: "large", zIndex: "", position: "middle", animationSpeed: NaN});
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
