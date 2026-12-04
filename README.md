# OpenGlobus extensions catalog

The list of [OpenGlobus](https://github.com/openglobus/openglobus) extensions: [openglobus.github.io/extensions-catalog](https://openglobus.github.io/extensions-catalog/). The extensions page and OpenGlobus Studio are built from it.

This repository keeps only cards with links. The code of an extension lives in its own repository and on npm.

> **Community extensions are not reviewed by the OpenGlobus team.** The catalog checks that a package exists and is made for OpenGlobus, not what its code does. Use them at your own risk.

## Add your extension

1. Make the extension from [openglobus/extension-template](https://github.com/openglobus/extension-template) and publish it to npm. The package needs:
    - the `openglobus-extension` keyword,
    - `@openglobus/og` in `peerDependencies`,
    - a license.
2. Add a card `extensions/<id>.json`, the file name is the extension id:

```json
{
    "id": "author.ruler",
    "name": "Ruler",
    "description": "Measures distances on the globe.",
    "npm": "openglobus-ext-ruler",
    "repo": "https://github.com/author/openglobus-ext-ruler"
}
```

3. Run `node scripts/build.mjs` and open a pull request.

A card is accepted when the checks pass and the description is clear. Pull requests with extension code are closed.

New versions don't need a pull request: the catalog takes the latest version from npm every day.

## Official extensions

Official extensions are maintained by the OpenGlobus team and published under the `@openglobus/` npm scope. Their cards have `"official": true`. The maintainers decide which extensions are official.

## Use the catalog

[catalog.json](https://openglobus.github.io/extensions-catalog/catalog.json) has the cards with the npm data:

```json
[
    {
        "id": "author.ruler",
        "name": "Ruler",
        "description": "Measures distances on the globe.",
        "npm": "openglobus-ext-ruler",
        "repo": "https://github.com/author/openglobus-ext-ruler",
        "official": false,
        "version": "1.2.0",
        "og": "^1.0.0",
        "license": "MIT",
        "url": "https://cdn.jsdelivr.net/npm/openglobus-ext-ruler@1.2.0/dist/index.js"
    }
]
```

Install it with npm:

```js
import ruler from "openglobus-ext-ruler";

globe.extensions.add(ruler);
```

Or load it at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/openglobus-ext-ruler@1.2.0/dist/index.js");
```
