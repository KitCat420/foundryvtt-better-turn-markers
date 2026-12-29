import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {SpriteMesh, createToken, reset, setSetting, setWorldConfig, state} from "./support/foundry.mjs";

const {animate, draw} = await import("../modules/Canvas/Placeables/Tokens/TokenTurnMarker.mjs");

beforeEach(reset);

function createPoint() {
    return {
        set(x, y = x) {
            Object.assign(this, {x, y});
        }
    };
}

/** The turn marker of a token of 200 x 100 pixels. */
function createTurnMarker(options, changes) {
    return {
        token: {x: 300, y: 500, center: {x: 400, y: 550}, externalRadius: 50, document: createToken(options)},
        visible: true,
        mesh: new SpriteMesh(),
        animation: {spin: 15, pulse: {speed: 0, min: 1, max: 1}},
        position: createPoint(),
        scale: createPoint(),
        ...changes
    };
}

function run(options, changes) {
    const turnMarker = createTurnMarker(options, changes);
    assert.equal(animate.call(turnMarker, (delta) => `animated ${delta}`, 1), "animated 1");
    return turnMarker;
}

const position = ({position: {x, y}}) => [x, y];
const isClose = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test("the defaults look like Foundry's own turn marker", () => {
    const turnMarker = run();
    assert.equal(turnMarker.alpha, 1);
    assert.equal(turnMarker.zIndex, -Infinity);
    assert.deepEqual(position(turnMarker), [100, 50]);
    assert.deepEqual([turnMarker.mesh.width, turnMarker.mesh.height], [150, 150]);
    assert.equal(turnMarker.scale.x, 1);
});

test("anchors are the corners, edges and center of the token", () => {
    const expected = {
        top_left: [0, 0], top_center: [100, 0], top_right: [200, 0],
        center_left: [0, 50], center: [100, 50], center_right: [200, 50],
        bottom_left: [0, 100], bottom_center: [100, 100], bottom_right: [200, 100]
    };
    for (const [anchor, point] of Object.entries(expected)) {
        setWorldConfig({position: anchor});
        assert.deepEqual(position(run()), point, anchor);
    }
});

test("offsets are grid spaces", () => {
    canvas.grid.size = 70;
    setWorldConfig({offsetX: 1, offsetY: -0.5});
    assert.deepEqual(position(run()), [170, 15]);
});

test("opacity, elevation and scale are applied", () => {
    setWorldConfig({opacity: 0.25, zIndex: "above", scale: 3});
    const turnMarker = run();
    assert.equal(turnMarker.alpha, 0.25);
    assert.equal(turnMarker.zIndex, Infinity);
    assert.equal(turnMarker.mesh.width, 300);
});

test("spin follows direction and speed", () => {
    // 15 turns a minute are a quarter turn a second
    canvas.app.ticker.lastTime = 1000;
    isClose(run().rotation, Math.PI / 2);
    setWorldConfig({rotationDirection: "right"});
    isClose(run().rotation, -Math.PI / 2);
    setWorldConfig({animationSpeed: 2});
    isClose(run().rotation, Math.PI);
});

test("pulse follows speed", () => {
    const animation = {spin: 0, pulse: {speed: 15, min: 0.8, max: 1.2}};
    canvas.app.ticker.lastTime = 1000;
    isClose(run({}, {animation}).scale.x, 1.2);
    setWorldConfig({animationSpeed: 3});
    isClose(run({}, {animation}).scale.x, 0.8);
});

test("a token with a custom turn marker uses its own options", () => {
    setWorldConfig({scale: 3});
    assert.equal(run({mode: 2, options: {scale: 1}}).mesh.width, 100);
});

test("turn markers which are hidden or being redrawn are left alone", () => {
    for (const changes of [{visible: false}, {mesh: undefined}, {mesh: Object.assign(new SpriteMesh(), {destroyed: true})}]) {
        const turnMarker = run({}, changes);
        assert.equal(turnMarker.alpha, undefined);
        assert.equal(turnMarker.mesh?.width, undefined);
    }
});

test("drawing sets opacity and elevation right away", async () => {
    setWorldConfig({opacity: 0.5, zIndex: "above"});
    const turnMarker = createTurnMarker();
    const calls = [];
    const result = draw.call(turnMarker, async (...args) => calls.push(args), "argument");
    assert.equal(turnMarker.alpha, 0.5);
    assert.equal(turnMarker.zIndex, Infinity);
    await result;
    assert.deepEqual(calls, [["argument"]]);
    assert.deepEqual(state.loaded, []);
});

test("pulse strength changes the distance from the normal size", () => {
    const animation = {spin: 0, pulse: {speed: 15, min: 0.8, max: 1.2}};
    canvas.app.ticker.lastTime = 1000;
    for (const [pulseStrength, scale] of [[0, 1], [0.5, 1.1], [3, 1.6]]) {
        setWorldConfig({pulseStrength});
        isClose(run({}, {animation}).scale.x, scale);
    }
    setWorldConfig({pulseStrength: 5, animationSpeed: 3});
    isClose(run({}, {animation: {spin: 0, pulse: {speed: 15, min: 0.5, max: 1}}}).scale.x, 0);
});

test("a tint is applied once and replaced when it changes", () => {
    const turnMarker = createTurnMarker();
    const {mesh} = turnMarker;
    const update = (tint) => {
        setWorldConfig({tint});
        animate.call(turnMarker, () => {});
        const applied = [mesh.shaderClass, mesh.shader.uniforms.tintLinear[0]];
        delete mesh.shaderClass;
        return applied;
    };
    assert.deepEqual(update(null), [undefined, 1]);
    assert.deepEqual(update("#ff0000"), ["ColorizeBrightnessShader", "#ff0000"]);
    assert.deepEqual(update("#ff0000"), [undefined, "#ff0000"]);
    assert.deepEqual(update("#00ff00"), ["ColorizeBrightnessShader", "#00ff00"]);
    assert.equal(mesh.shader.uniforms.grey, true);
});

test("removing the tint draws the turn marker again", () => {
    let draws = 0;
    const turnMarker = createTurnMarker({}, {draw: () => draws++});
    setWorldConfig({tint: "#ff0000"});
    animate.call(turnMarker, () => {});
    assert.equal(draws, 0);
    setWorldConfig({});
    animate.call(turnMarker, () => {});
    assert.equal(draws, 1);
});

test("users can turn off the animation and lower the opacity", () => {
    canvas.app.ticker.lastTime = 1000;
    setSetting("clientAnimation", false);
    setSetting("clientOpacity", 0.5);
    setWorldConfig({opacity: 0.5});
    const turnMarker = run({}, {animation: {spin: 15, pulse: {speed: 15, min: 0.8, max: 1.2}}});
    assert.deepEqual([turnMarker.alpha, turnMarker.rotation, turnMarker.scale.x], [0.25, 0, 1]);
    assert.equal(turnMarker.mesh.width, 150);
});

test("the image of a disposition replaces the one of the world", async () => {
    setSetting("dispositionConfig", {friendly: {src: "friendly.webm"}});
    const turnMarker = createTurnMarker();
    const result = draw.call(turnMarker, async () => {});
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(turnMarker.mesh.renderable, false);
    await result;
    assert.equal(turnMarker.mesh.renderable, true);
    assert.equal(turnMarker.mesh.texture.src, "friendly.webm");
    assert.deepEqual(state.loaded, [["friendly.webm", {fallback: "fallback.webp"}]]);
    assert.deepEqual(state.videos, [["friendly.webm", {volume: 0}]]);
});

test("the image of a disposition isn't used once the turn marker is gone", async () => {
    setSetting("dispositionConfig", {friendly: {src: "friendly.webp"}});
    await draw.call(createTurnMarker({}, {mesh: undefined}), async () => {});
    const gone = createTurnMarker();
    await draw.call(gone, async () => gone.mesh.destroy());
    assert.deepEqual(state.loaded, []);

    const turnMarker = createTurnMarker();
    let finish;
    state.loading = new Promise((resolve) => finish = resolve);
    const result = draw.call(turnMarker, async () => {});
    turnMarker.mesh.destroyed = false;
    setTimeout(() => {
        turnMarker.mesh.destroy();
        finish();
    });
    await result;
    assert.equal(turnMarker.mesh.texture, undefined);
});
