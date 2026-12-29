import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {createToken, reset, setWorldConfig} from "./support/foundry.mjs";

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
        mesh: {destroyed: false},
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
    for (const changes of [{visible: false}, {mesh: undefined}, {mesh: {destroyed: true}}]) {
        const turnMarker = run({}, changes);
        assert.equal(turnMarker.alpha, undefined);
        assert.equal(turnMarker.mesh?.width, undefined);
    }
});

test("drawing sets opacity and elevation right away", async () => {
    setWorldConfig({opacity: 0.5, zIndex: "above"});
    const turnMarker = createTurnMarker();
    const result = draw.call(turnMarker, async (value) => value, "drawn");
    assert.equal(turnMarker.alpha, 0.5);
    assert.equal(turnMarker.zIndex, Infinity);
    assert.equal(await result, "drawn");
});
