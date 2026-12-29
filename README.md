# Better Turn Markers

[![Latest version](https://img.shields.io/github/v/release/KitCat420/foundryvtt-better-turn-markers?label=Version)](https://github.com/KitCat420/foundryvtt-better-turn-markers/releases/latest)
[![Supported Foundry versions](https://img.shields.io/endpoint?url=https://foundryshields.com/version?url=https://github.com/KitCat420/foundryvtt-better-turn-markers/releases/latest/download/module.json)](https://foundryvtt.com/packages/better-turn-markers)
[![Forge installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fbetter-turn-markers&colorB=4aa94a)](https://forge-vtt.com/bazaar#package=better-turn-markers)
[![Foundry Hub endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Fbetter-turn-markers%2Fshield%2Fendorsements)](https://www.foundryvtt-hub.com/package/better-turn-markers/)
[![Downloads](https://img.shields.io/github/downloads/KitCat420/foundryvtt-better-turn-markers/module.zip?label=Downloads&displayAssetName=false)](https://github.com/KitCat420/foundryvtt-better-turn-markers/releases)
[![Tests](https://img.shields.io/github/actions/workflow/status/KitCat420/foundryvtt-better-turn-markers/test.yml?branch=main&label=Tests)](https://github.com/KitCat420/foundryvtt-better-turn-markers/actions/workflows/test.yml)
[![Test coverage](https://img.shields.io/badge/dynamic/regex?label=Test%20Coverage&search=coverage-lines%3D%28%5Cd%2B%29&replace=%241%25&color=brightgreen&url=https%3A%2F%2Fraw.githubusercontent.com%2FKitCat420%2Ffoundryvtt-better-turn-markers%2Fmain%2Fpackage.json)](#development)
[![License](https://img.shields.io/github/license/KitCat420/foundryvtt-better-turn-markers?label=License)](LICENSE)

Better Turn Markers adds options for the turn marker of Foundry VTT: its opacity, size, color, position, elevation and
animation. Tokens can have different turn markers depending on their disposition, and a second marker can show who is
next.

## Installation

On Foundry's setup screen, open the Add-on Modules tab, click Install Module and search for "Better Turn Markers".
You need Foundry VTT 13 or 14 and the [libWrapper](https://foundryvtt.com/packages/lib-wrapper) module.

## Where to find the options

The options for all tokens are in the Combat Tracker settings, below Foundry's own turn marker options.

To change them for a single token, open its configuration and set its turn marker to Custom. The same works in the
prototype token of an actor, for all tokens created from it later.

Turn markers by disposition and the marker for the next turn are in the Combat Tracker settings as well. The options each
user can set for themselves are in the module settings.

## Options

### Opacity

How opaque the turn marker is, from 0.01 to 1 (1-100%).

| 100% | 50% |
| ---- | ----- |
| ![100%](https://github.com/user-attachments/assets/e8166b07-7c2b-401e-a145-a42a16484776) | ![50%](https://github.com/user-attachments/assets/511de6f7-92bf-4a60-86bc-12512680340e) |

### Scale

The size of the turn marker, from 0.05 to 5 (5-500%) of the token size.

| 185% | 300% |
| ---- | ----- |
| ![185%](https://github.com/user-attachments/assets/e8166b07-7c2b-401e-a145-a42a16484776) | ![300%](https://github.com/user-attachments/assets/b0114f0b-4ff2-4a7a-8d7c-73452d44d5b2) |

### Tint

The color of the turn marker, regardless of the colors of its image. It replaces the disposition color Foundry can give
to turn markers. Without a tint, the image keeps its own colors.

### Anchor

The point of the token the turn marker is centered on. If the marker spins, it spins around this point.

|  | Left                                                                                            | Center                                                                                     | Right                                                                                            |
| --- |-------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| **Top** | ![Top left](https://github.com/user-attachments/assets/22922cac-d456-4786-be65-17d228dd3c93)    | ![Top](https://github.com/user-attachments/assets/2e1c5596-9cf3-4195-bc73-d4a62182ccb3)    | ![Top right](https://github.com/user-attachments/assets/05854744-b9f8-4a7d-a4a9-6dafccc79f7e)    |
| **Center** | ![Left](https://github.com/user-attachments/assets/e91106d6-cba4-4cd5-a7fe-9e342b991496)        | ![Center](https://github.com/user-attachments/assets/e8166b07-7c2b-401e-a145-a42a16484776) | ![Right](https://github.com/user-attachments/assets/b02870b8-aa0e-4001-a4ae-b0f3bf291d8b)        |
| **Bottom** | ![Bottom left](https://github.com/user-attachments/assets/a52a7a4f-4412-4d76-a5be-80b75b0ff4b8) | ![Bottom](https://github.com/user-attachments/assets/79cf9b0d-dbf8-492f-8940-37b4b44e31c5) | ![Bottom right](https://github.com/user-attachments/assets/36d499c4-80a0-4c89-a350-bc2b36959975) |

### Offset (X-Axis)

Moves the turn marker horizontally, by up to 2 grid spaces. Negative numbers move it to the left.

| 0 | 0.5 | -0.75 |
| ---- | ----- | ---- |
| ![0](https://github.com/user-attachments/assets/ba1ddaa8-f3e7-436d-b938-4116f273d355) | ![0.5](https://github.com/user-attachments/assets/d88af90e-3ca9-414e-ab8b-e4ce56927615) | ![-0.75](https://github.com/user-attachments/assets/f8fabc17-a719-4353-8703-c3aaa8bb47cf) |

### Offset (Y-Axis)

Moves the turn marker vertically, by up to 2 grid spaces. Negative numbers move it up.

| 0 | 0.5 | -0.75 |
| ---- | ----- | ---- |
| ![0](https://github.com/user-attachments/assets/ba1ddaa8-f3e7-436d-b938-4116f273d355) | ![0.5](https://github.com/user-attachments/assets/54fb4b59-f03c-4639-af94-e7e16bb4934d) | ![-0.75](https://github.com/user-attachments/assets/f82fbd71-24fd-4cd9-a4f4-447156a82d38) |

### Elevation

Whether the turn marker is shown above or below the token.

| Below | Above |
| ---- | ----- |
| ![below](https://github.com/user-attachments/assets/e8166b07-7c2b-401e-a145-a42a16484776) | ![above](https://github.com/user-attachments/assets/3ef39d08-5bc6-41e1-b9c4-4e1158e089db) |

### Spin direction

The direction the turn marker spins in, if its animation includes a spin.

| Left | Right |
| ---- | ----- |
| ![left](https://github.com/user-attachments/assets/2b547103-d92e-48b8-a193-0138cc5a5fa1) | ![right](https://github.com/user-attachments/assets/09605e2d-4cdf-45cf-8be4-acdef25063cf) |

### Animation speed

The speed of the animation, such as a spin or pulse, from 0.1 to 10 times the normal speed.

| x0.5 | x1 | x5 | x10 |
| ---- | -- | -- | --- |
| ![x0.5](https://github.com/user-attachments/assets/6af1c1c0-5b5d-47bb-9c6d-6e5b7dc0a235) | ![x1](https://github.com/user-attachments/assets/1bead850-2bb1-4854-9ad1-7fad573c970c) | ![x5](https://github.com/user-attachments/assets/a3a869e5-4897-4733-933e-40c127e84b67) | ![x10](https://github.com/user-attachments/assets/8e4edc88-c88a-4a24-937b-8c50c2ffc2bc) |

### Pulse strength

How much the turn marker grows and shrinks, if its animation includes a pulse. Foundry's pulse goes from 90% to 110% of
the size. A strength of 2 makes that 80% to 120%, and 0 stops the pulse.

## Turn markers by disposition

Friendly, neutral, hostile and secret tokens can each have their own image, tint and scale. Fields left empty use the
options for all tokens. Tokens with a custom turn marker keep their own options.

## Next turn marker

A second marker on the token whose turn is next, so players know when to get ready. It is turned off at first, and has
its own image, animation and options.

- It skips defeated combatants if the combat tracker does so.
- Players don't see it if the next combatant is hidden from them.
- Tokens whose turn marker is disabled don't get it.

## Options for each user

These are in the module settings and only affect the user who changes them.

- Animate turn markers: turn this off to stop turn markers from spinning and pulsing. Videos keep playing.
- Turn marker opacity: makes all turn markers more transparent, down to 10% of their opacity.

## Credits

- The screenshots included in this readme present the following graphics. They are for illustrative purpose only, and not included in this package:
  - [Cowled](https://game-icons.net/1x1/lorc/cowled.html) by [Lorc](https://lorcblog.blogspot.com/) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
  - The [Foundry VTT Logo](https://foundryvtt.com/)

## Development

Run `npm install` once. `npm run build` creates the release package in `dist`, with the scripts bundled and minified.

`npm test` runs the tests, which don't need Foundry. It fails if any code in `modules` isn't covered by a test. Pushes to
`main` and pull requests are tested as well.

To release a version, publish a GitHub release with a tag such as `v1.2.3`. A workflow then runs the tests, builds the package with
that version number, attaches `module.json` and `module.zip` to the release and adds the version to foundryvtt.com.
Pre-releases aren't added there. Running the workflow by hand checks all of this for the version in `module.json` without
publishing anything.

The workflow needs the "Package Release Token" from the package's edit page on foundryvtt.com, stored as the repository
secret `FOUNDRY_RELEASE_TOKEN`.
