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
    checked: (value) => value ? "checked" : "",
    selectOptions: (choices, {hash}) => new Handlebars.SafeString(Object.entries(choices).map(([value, label]) =>
        `<option value="${value}"${value === hash.selected ? " selected" : ""}>${localize(label)}</option>`).join("")
    )
});

class Field {
    constructor(options) {
        this.options = options;
    }
}

export const state = {};
export const spinAnimation = {spin: 15};
const hooks = {};

globalThis.Hooks = {
    once: (name, callback) => (hooks[name] ??= []).push(callback),
    on: (name, callback) => (hooks[name] ??= []).push(callback)
};
globalThis.CONST = {
    TOKEN_TURN_MARKER_MODES: {DISABLED: 0, DEFAULT: 1, CUSTOM: 2},
    TOKEN_DISPOSITIONS: {SECRET: -2, HOSTILE: -1, NEUTRAL: 0, FRIENDLY: 1}
};

class Point {
    set(x, y = x) {
        Object.assign(this, {x, y});
    }
}

class Container {
    children = [];
    destroyed = false;
    visible = true;
    position = new Point();
    scale = new Point();
    anchor = new Point();

    addChildAt(child, index) {
        this.children.splice(index, 0, child);
        child.parent = this;
        return child;
    }

    addChild(child) {
        return this.addChildAt(child, this.children.length);
    }

    destroy({children} = {}) {
        this.destroyed = true;
        this.parent?.children.splice(this.parent.children.indexOf(this), 1);
        if (children) [...this.children].forEach((child) => child.destroy({children}));
    }
}

class SpriteMesh extends Container {
    renderable = true;
    shader = {uniforms: {tintLinear: [1, 1, 1]}};

    constructor(texture) {
        super();
        this.texture = texture;
    }

    setShaderClass(shaderClass) {
        this.shaderClass = shaderClass;
    }
}

globalThis.PIXI = {Container};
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
    canvas: {
        containers: {SpriteMesh},
        loadTexture: async (src, options) => {
            state.loaded.push([src, options]);
            await state.loading;
            return {src};
        },
        rendering: {shaders: {ColorizeBrightnessShader: "ColorizeBrightnessShader"}}
    },
    data: {
        fields: {
            BooleanField: Field, ColorField: Field, FilePathField: Field, NumberField: Field, StringField: Field,
            SchemaField: Field
        }
    },
    utils: {
        Color: {from: (color) => ({linear: {applyRGB: (target) => target[0] = color}})},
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
        settings: {
            [`${MODULE_ID}.turnMarkerConfig`]: {},
            [`${MODULE_ID}.nextTurnConfig`]: {},
            [`${MODULE_ID}.dispositionConfig`]: {},
            [`${MODULE_ID}.clientAnimation`]: true,
            [`${MODULE_ID}.clientOpacity`]: 1
        },
        loaded: [],
        loading: null,
        videos: [],
        permissions: new Set(["SETTINGS_MODIFY"])
    });
    globalThis.game = {
        combat: null,
        settings: {
            register: (id, key, data) => state.registered[`${id}.${key}`] = data,
            get: (id, key) => state.settings[`${id}.${key}`],
            set: async (id, key, value) => state.settings[`${id}.${key}`] = value
        },
        user: {can: (permission) => state.permissions.has(permission)},
        video: {
            getVideoSource: ({src}) => src.endsWith(".webm") ? src : null,
            play: (video, options) => state.videos.push([video, options])
        }
    };
    globalThis.CONFIG = {
        Combat: {
            fallbackTurnMarker: "fallback.webp",
            settings: {
                turnMarker: {enabled: true, src: ""},
                turnMarkerAnimations: [{value: "spin", label: "Spin"}, {value: "pulse", label: "Pulse"}],
                getTurnMarkerAnimation: (id) => ({spin: {config: spinAnimation}})[id]
            }
        }
    };
    globalThis.canvas = {
        ready: true,
        grid: {size: 100},
        app: {ticker: {lastTime: 0, callbacks: [], add: (callback) => canvas.app.ticker.callbacks.push(callback)}}
    };
}

export async function callHook(name, ...args) {
    await Promise.all((hooks[name] ?? []).map((callback) => callback(...args)));
}

export const setSetting = (key, value) => state.settings[`${MODULE_ID}.${key}`] = value;
export const setWorldConfig = (options) => setSetting("turnMarkerConfig", options);

export function createToken({mode = 1, disposition = 1, options} = {}) {
    return {
        disposition,
        turnMarker: {mode},
        getFlag: (id, key) => id === MODULE_ID && key === "turnMarkerData" ? options : undefined
    };
}

export {Container, SpriteMesh};

export function createElement(html) {
    const container = document.createElement("div");
    container.innerHTML = html;
    return container.firstElementChild;
}

reset();
