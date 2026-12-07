// Checks the cards in extensions/ and writes dist/catalog.json with the npm data of each extension
// and the catalog page dist/index.html.
// Run: node scripts/build.mjs
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { renderPage } from "./page.mjs";

const DIR = new URL("../extensions/", import.meta.url);
const OUT = new URL("../dist/", import.meta.url);

const FIELDS = {
    id: "string",
    name: "string",
    description: "string",
    npm: "string",
    repo: "string",
    official: "boolean",
    author: "string",
    tags: "array"
};
const REQUIRED = ["id", "name", "description", "npm", "repo"];

function checkCard(file, card) {
    const errors = [];

    for (const key of Object.keys(card)) {
        if (!(key in FIELDS)) errors.push(`unknown field "${key}"`);
    }
    for (const key of REQUIRED) {
        if (card[key] === undefined) errors.push(`no "${key}"`);
    }
    for (const [key, type] of Object.entries(FIELDS)) {
        const ok = type === "array" ? Array.isArray(card[key]) : typeof card[key] === type;
        if (card[key] !== undefined && !ok) errors.push(`"${key}" must be a ${type}`);
    }
    if (errors.length) return errors;

    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(card.id)) errors.push(`id "${card.id}" must look like "author.name"`);
    if (file !== `${card.id}.json`) errors.push(`file name must be ${card.id}.json`);
    if (card.description.length > 200) errors.push("description is longer than 200 characters");
    if (!card.repo.startsWith("https://")) errors.push("repo must be an https url");
    if (card.official && !card.npm.startsWith("@openglobus/")) errors.push("only @openglobus packages are official");
    if (card.tags && (card.tags.length > 5 || card.tags.some((t) => !/^[a-z0-9-]{1,20}$/.test(t)))) {
        errors.push("tags must be up to 5 lowercase words");
    }

    return errors;
}

function moduleFile(pkg) {
    const e = pkg.exports?.["."] ?? pkg.exports;
    const file = typeof e === "string" ? e : e?.import || e?.default || pkg.module || pkg.main;
    return file?.replace(/^\.\//, "");
}

function authorOf(card, pkg) {
    if (card.author) return card.author;
    if (card.official) return "OpenGlobus";
    const a = pkg.author;
    return (typeof a === "string" ? a.replace(/s*[<(].*$/, "") : a?.name) || pkg.maintainers?.[0]?.name || "";
}

async function checkPackage(card) {
    const res = await fetch(`https://registry.npmjs.org/${card.npm}`);
    if (!res.ok) return { errors: [`npm package "${card.npm}" is not found`] };

    const doc = await res.json();
    const pkg = doc.versions?.[doc["dist-tags"]?.latest];
    if (!pkg) return { errors: [`npm package "${card.npm}" has no latest version`] };
    const errors = [];
    const og = pkg.peerDependencies?.["@openglobus/og"];
    const file = moduleFile(pkg);

    if (!pkg.keywords?.includes("openglobus-extension")) errors.push(`${card.npm} has no "openglobus-extension" keyword`);
    if (!og) errors.push(`${card.npm} has no "@openglobus/og" in peerDependencies`);
    if (!pkg.license) errors.push(`${card.npm} has no license`);
    if (!file) errors.push(`${card.npm} has no module file in exports, module or main`);

    return {
        errors,
        data: {
            version: pkg.version,
            og,
            license: pkg.license,
            updated: doc.time?.[pkg.version],
            author: authorOf(card, pkg),
            url: `https://cdn.jsdelivr.net/npm/${card.npm}@${pkg.version}/${file}`
        }
    };
}

const files = (await readdir(DIR)).filter((f) => f.endsWith(".json"));
let failed = false;

const catalog = await Promise.all(
    files.map(async (file) => {
        let card;
        try {
            card = JSON.parse(await readFile(new URL(file, DIR), "utf8"));
        } catch (e) {
            console.error(`${file}: ${e.message}`);
            failed = true;
            return;
        }

        const errors = checkCard(file, card);
        let data;
        if (!errors.length) {
            const p = await checkPackage(card);
            errors.push(...p.errors);
            data = p.data;
        }
        if (errors.length) {
            errors.forEach((e) => console.error(`${file}: ${e}`));
            failed = true;
            return;
        }
        return { ...card, official: !!card.official, tags: card.tags ?? [], ...data };
    })
);

if (failed) process.exit(1);

catalog.sort((a, b) => Number(b.official) - Number(a.official) || a.name.localeCompare(b.name));

await mkdir(OUT, { recursive: true });
await writeFile(new URL("catalog.json", OUT), JSON.stringify(catalog, null, 2) + "\n");
await writeFile(new URL("index.html", OUT), renderPage(catalog));
console.log(`${catalog.length} extensions in dist/catalog.json and dist/index.html`);
