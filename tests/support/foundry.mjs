/**
 * The parts of Foundry the module uses, reduced to what the tests need.
 */
import {readFileSync} from "node:fs";
import Handlebars from "handlebars";
import {Window} from "happy-dom";

export const MODULE_ID = "better-turn-markers";

const root = new URL("../../", import.meta.url);
export const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const translations = readJson("lang/en.json");

const window = new Window();
export const document = window.document;

const localize = (key) => key.split(".").reduce((value, part) => value?.[part], translations) ?? key;
const handlebars = Handlebars.create();
handlebars.registerHelper({
    localize,
    disabled: (value) => value ? "disabled" : "",
    selectOptions: (choices, {hash}) => new Handlebars.SafeString(Object.entries(choices).map(([value, label]) =>
        `<option value="${value}"${value === hash.selected ? " selected" : ""}>${localize(label)}</option>`).join(""))
});

class Field {
    constructor(options) {
        this.options = options;
    }
}

export const state = {};
const hooks = {};

globalThis.Hooks = {
    once: (name, callback) => (hooks[name] ??= []).push(callback),
    on: (name, callback) => (hooks[name] ??= []).push(callback)
};
globalThis.CONST = {TOKEN_TURN_MARKER_MODES: {DISABLED: 0, DEFAULT: 1, CUSTOM: 2}};
globalThis.libWrapper = {
    WRAPPER: "WRAPPER",
    LISTENER: "LISTENER",
    register: (id, target, wrapper, type) => state.wrappers.set(target, {id, wrapper, type})
};
globalThis.foundry = {
    applications: {
        handlebars: {
            loadTemplates: async (paths) => state.templates.push(...paths),
            renderTemplate: async (path, context) => handlebars.compile(
                readFileSync(new URL(path.replace(`modules/${MODULE_ID}/`, ""), root), "utf8")
            )(context)
        }
    },
    data: {fields: {NumberField: Field, StringField: Field, SchemaField: Field}},
    utils: {
        expandObject: (object) => {
            const result = {};
            for (const [path, value] of Object.entries(object)) {
                const keys = path.split(".");
                const last = keys.pop();
                keys.reduce((target, key) => target[key] ??= {}, result)[last] = value;
            }
            return result;
        }
    }
};

/**
 * Forget everything that happened in earlier tests.
 */
export function reset() {
    Object.assign(state, {
        wrappers: new Map(),
        templates: [],
        registered: {},
        settings: {[`${MODULE_ID}.turnMarkerConfig`]: {}},
        permissions: new Set(["SETTINGS_MODIFY"])
    });
    globalThis.game = {
        combat: null,
        settings: {
            register: (id, key, data) => state.registered[`${id}.${key}`] = data,
            get: (id, key) => state.settings[`${id}.${key}`],
            set: async (id, key, value) => state.settings[`${id}.${key}`] = value
        },
        user: {can: (permission) => state.permissions.has(permission)}
    };
    globalThis.canvas = {grid: {size: 100}, app: {ticker: {lastTime: 0}}};
}

export async function callHook(name, ...args) {
    await Promise.all((hooks[name] ?? []).map((callback) => callback(...args)));
}

export const setWorldConfig = (options) => state.settings[`${MODULE_ID}.turnMarkerConfig`] = options;

export function createToken({mode = 1, options} = {}) {
    return {
        turnMarker: {mode},
        getFlag: (id, key) => id === MODULE_ID && key === "turnMarkerData" ? options : undefined
    };
}

export function createElement(html) {
    const container = document.createElement("div");
    container.innerHTML = html;
    return container.firstElementChild;
}

reset();
