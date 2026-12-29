import assert from "node:assert/strict";
import {beforeEach, test} from "node:test";
import {Container, createToken, reset, setSetting, state} from "./support/foundry.mjs";

const {getNextCombatant, updateNextTurnMarker} = await import("../modules/Canvas/Placeables/Tokens/NextTurnMarker.mjs");

beforeEach(() => {
    reset();
    updateNextTurnMarker();
    setSetting("nextTurnConfig", {enabled: true});
});

function createPlaceable(options) {
    return Object.assign(new Container(), {
        x: 0, y: 0, center: {x: 50, y: 50}, externalRadius: 50, document: createToken(options)
    });
}

function createCombat(count = 3, changes = {}) {
    const turns = Array.from({length: count}, (_, index) => ({
        tokenId: `token${index}`, visible: true, isDefeated: false, token: {object: createPlaceable()}
    }));
    return {started: true, turn: 0, turns, settings: {skipDefeated: false}, combatant: turns[0], ...changes};
}

/** Update the marker, wait for its image and return the index of the marked tokens. */
async function update() {
    updateNextTurnMarker();
    await new Promise((resolve) => setTimeout(resolve));
    updateNextTurnMarker();
    return game.combat.turns.flatMap(({token}, index) => token?.object?.children.length ? [index] : []);
}

const marker = (index) => game.combat.turns[index].token.object.children[0];

test("the next combatant follows the current one and wraps around", () => {
    const combat = createCombat();
    assert.equal(getNextCombatant(combat), combat.turns[1]);
    assert.equal(getNextCombatant({...combat, turn: 2}), combat.turns[0]);
    assert.equal(getNextCombatant({...combat, turn: null}), combat.turns[0]);
});

test("there is no next combatant without a started combat or others", () => {
    assert.equal(getNextCombatant(null), null);
    assert.equal(getNextCombatant(createCombat(3, {started: false})), null);
    assert.equal(getNextCombatant(createCombat(1)), null);
});

test("defeated combatants are skipped if the combat does so", () => {
    const combat = createCombat();
    combat.turns[1].isDefeated = true;
    assert.equal(getNextCombatant(combat), combat.turns[1]);
    combat.settings.skipDefeated = true;
    assert.equal(getNextCombatant(combat), combat.turns[2]);
    combat.turns[2].isDefeated = true;
    assert.equal(getNextCombatant(combat), null);
});

test("the marker moves along with the turns", async () => {
    game.combat = createCombat();
    assert.deepEqual(await update(), [1]);
    assert.equal(marker(1).alpha, 0.5);
    assert.equal(marker(1).mesh.width, 150);
    Object.assign(game.combat, {turn: 1, combatant: game.combat.turns[1]});
    assert.deepEqual(await update(), [2]);
    game.combat.started = false;
    assert.deepEqual(await update(), []);
});

test("nothing happens before the canvas is ready", async () => {
    game.combat = createCombat();
    canvas.ready = false;
    assert.deepEqual(await update(), []);
});

test("the marker is only shown if it and turn markers are turned on", async () => {
    game.combat = createCombat();
    setSetting("nextTurnConfig", {});
    assert.deepEqual(await update(), []);
    setSetting("nextTurnConfig", {enabled: true});
    CONFIG.Combat.settings.turnMarker.enabled = false;
    assert.deepEqual(await update(), []);
});

test("nobody is marked if the next token can't be", async () => {
    for (const change of [
        (combatant) => combatant.visible = false,
        (combatant) => combatant.tokenId = "token0",
        (combatant) => combatant.token = null,
        (combatant) => combatant.token.object.destroyed = true,
        (combatant) => combatant.token.object = createPlaceable({mode: 0})
    ]) {
        game.combat = createCombat();
        change(game.combat.turns[1]);
        assert.deepEqual(await update(), [], change);
    }
});

test("the image is that of the options, the turn marker or Foundry", async () => {
    game.combat = createCombat();
    await update();
    assert.equal(marker(1).mesh.texture.src, "fallback.webp");
    CONFIG.Combat.settings.turnMarker.src = "world.webp";
    await update();
    assert.equal(marker(1).mesh.texture.src, "world.webp");
    setSetting("nextTurnConfig", {enabled: true, src: "next.webp"});
    await update();
    assert.equal(marker(1).mesh.texture.src, "next.webp");
    assert.equal(game.combat.turns[1].token.object.children.length, 1);
});

test("the animation is that of the options", async () => {
    canvas.app.ticker.lastTime = 1000;
    game.combat = createCombat();
    await update();
    assert.equal(marker(1).rotation, 0);
    setSetting("nextTurnConfig", {enabled: true, animation: "spin"});
    await update();
    assert.ok(Math.abs(marker(1).rotation - Math.PI / 2) < 1e-9);
});

test("the marker is created again after its token was redrawn", async () => {
    game.combat = createCombat();
    await update();
    marker(1).destroy({children: true});
    assert.deepEqual(await update(), [1]);
});

test("removing the tint loads the image again", async () => {
    game.combat = createCombat();
    setSetting("nextTurnConfig", {enabled: true, tint: "#ff0000"});
    await update();
    const {mesh} = marker(1);
    assert.equal(mesh.shaderClass, "ColorizeBrightnessShader");
    setSetting("nextTurnConfig", {enabled: true});
    await update();
    assert.equal(mesh.destroyed, true);
    assert.equal(marker(1).mesh.shaderClass, undefined);
    assert.equal(marker(1).children.length, 1);
});

test("a marker which is gone before its image is loaded stays empty", async () => {
    game.combat = createCombat();
    updateNextTurnMarker();
    const gone = marker(1);
    gone.destroy({children: true});
    await new Promise((resolve) => setTimeout(resolve));
    assert.equal(gone.children.length, 0);
    assert.equal(state.loaded.length, 1);
});
