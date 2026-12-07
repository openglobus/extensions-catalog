// The catalog page, dist/index.html
const REPO = "https://github.com/openglobus/extensions-catalog";
const HOWTO = "https://github.com/openglobus/openglobus/wiki/HOWTO:-Create-your-extension";

const escape = (s) =>
    String(s ?? "").replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );

function row(ext) {
    const npm = `https://www.npmjs.com/package/${ext.npm}`;
    const search = [ext.name, ext.id, ext.description, ext.author, ext.npm, ...ext.tags].join(" ").toLowerCase();
    return `
            <tr data-official="${ext.official}" data-search="${escape(search)}">
                <td class="name">
                    <a href="${escape(ext.repo)}">${escape(ext.name)}</a>
                    ${ext.official ? `<span class="badge">official</span>` : ""}
                    <code>${escape(ext.id)}</code>
                </td>
                <td>${escape(ext.description)}</td>
                <td class="nowrap">${escape(ext.author)}</td>
                <td class="tags">${ext.tags.map((t) => `<button class="tag" data-tag="${escape(t)}">${escape(t)}</button>`).join(" ")}</td>
                <td class="nowrap">
                    <a href="${escape(npm)}">${escape(ext.version)}</a>
                    <small>og ${escape(ext.og)}<br>${escape(ext.license)}</small>
                </td>
                <td class="nowrap">${escape(ext.updated?.slice(0, 10))}</td>
                <td class="nowrap">
                    <button class="copy" data-copy="npm install ${escape(ext.npm)}" title="npm install ${escape(ext.npm)}">npm</button>
                    <button class="copy" data-copy="${escape(ext.url)}" title="${escape(ext.url)}">url</button>
                </td>
            </tr>`;
}

/**
 * @param {object[]} catalog - Cards with the npm data, sorted.
 * @returns {string} - Page html.
 */
export function renderPage(catalog) {
    const example = catalog.find((e) => e.id === "og.ruler") ?? catalog[0];
    const npmName = example?.npm ?? "@openglobus/ext-ruler";
    const url = example?.url ?? "https://cdn.jsdelivr.net/npm/@openglobus/ext-ruler/dist/index.js";

    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>OpenGlobus extensions</title>
    <style>
        :root {
            color-scheme: light dark;
            --bg: #f6f7f9;
            --card: #fff;
            --text: #1d2125;
            --muted: #5c6670;
            --border: #dde1e6;
            --accent: #1a73e8;
        }

        @media (prefers-color-scheme: dark) {
            :root {
                --bg: #15171a;
                --card: #1f2226;
                --text: #e6e8eb;
                --muted: #9aa3ad;
                --border: #33383e;
                --accent: #6ea8ff;
            }
        }

        body {
            margin: 0;
            background: var(--bg);
            color: var(--text);
            font: 15px/1.5 system-ui, sans-serif;
        }

        main {
            max-width: 1280px;
            margin: 0 auto;
            padding: 32px 20px 48px;
        }

        h1 {
            margin: 0 0 8px;
            font-size: 28px;
        }

        h2 {
            margin: 0 0 6px;
            font-size: 16px;
        }

        a {
            color: var(--accent);
        }

        .intro {
            margin: 0 0 20px;
            color: var(--muted);
        }

        .howto {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 16px;
            margin-bottom: 28px;
        }

        .howto section {
            min-width: 0;
            padding: 14px 16px;
            border: 1px solid var(--border);
            border-radius: 8px;
            background: var(--card);
        }

        .howto p {
            margin: 6px 0 0;
            color: var(--muted);
            font-size: 13px;
        }

        pre {
            margin: 0 0 6px;
            padding: 8px 10px;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            border-radius: 4px;
            background: var(--bg);
            font-size: 12px;
        }

        .toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
        }

        .toolbar input {
            flex: 1 1 240px;
            max-width: 360px;
            padding: 6px 10px;
            border: 1px solid var(--border);
            border-radius: 6px;
            background: var(--card);
            color: var(--text);
            font: inherit;
        }

        .toolbar .count {
            margin-left: auto;
            color: var(--muted);
            font-size: 13px;
        }

        button {
            padding: 2px 8px;
            border: 1px solid var(--border);
            border-radius: 6px;
            background: var(--card);
            color: var(--text);
            font: 12px/1.6 system-ui, sans-serif;
            cursor: pointer;
        }

        button:hover,
        button.active {
            border-color: var(--accent);
            color: var(--accent);
        }

        .filter {
            font-size: 13px;
        }

        .table {
            overflow-x: auto;
            border: 1px solid var(--border);
            border-radius: 8px;
            background: var(--card);
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th,
        td {
            padding: 10px 12px;
            border-bottom: 1px solid var(--border);
            text-align: left;
            vertical-align: top;
        }

        th {
            color: var(--muted);
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
        }

        tbody tr:last-child td {
            border-bottom: 0;
        }

        tr[hidden] {
            display: none;
        }

        .name a {
            font-weight: 600;
        }

        .name code,
        td small {
            display: block;
            color: var(--muted);
            font-size: 12px;
        }

        .nowrap {
            white-space: nowrap;
        }

        .badge {
            padding: 0 7px;
            border-radius: 10px;
            background: var(--accent);
            color: var(--card);
            font-size: 11px;
        }

        .tags {
            min-width: 140px;
        }

        .tag {
            margin: 0 2px 4px 0;
            border-radius: 10px;
            color: var(--muted);
        }

        .empty {
            padding: 24px;
            color: var(--muted);
            text-align: center;
        }
    </style>
</head>
<body>
<main>
    <h1>OpenGlobus extensions</h1>
    <p class="intro">
        Extensions add tools, layers and other features to <a href="https://github.com/openglobus/openglobus">OpenGlobus</a>.
        Official extensions are maintained by the OpenGlobus team.
        Community extensions are made and maintained by their authors, for questions and issues, see the extension's repository.
    </p>

    <div class="howto">
        <section>
            <h2>Install as an npm package</h2>
<pre><code>npm install ${escape(npmName)}</code></pre>
<pre><code>import ext from "${escape(npmName)}";

const globe = new Globe({ target: "earth", extensions: [ext] });</code></pre>
            <p>The <b>npm</b> button in the table copies the install command.</p>
        </section>
        <section>
            <h2>Load at runtime</h2>
<pre><code>import * as og from "@openglobus/og";

await globe.extensions.load("${escape(url)}", { og });</code></pre>
            <p>The <b>url</b> button in the table copies the url. <code>{ og }</code> isn't needed when OpenGlobus is loaded as a file, e.g. from a CDN.</p>
        </section>
        <section>
            <h2>Make your own</h2>
            <p>Start from the template, publish it to npm and add a card to the catalog.</p>
            <p>
                <a href="${HOWTO}">HOWTO: Create your extension</a><br>
                <a href="${REPO}#add-your-extension">Add your extension to the catalog</a><br>
                <a href="catalog.json">catalog.json</a>
            </p>
        </section>
    </div>

    <div class="toolbar">
        <input id="search" type="search" placeholder="Search by name, description, author or tag">
        <button class="filter active" data-filter="all">All</button>
        <button class="filter" data-filter="true">Official</button>
        <button class="filter" data-filter="false">Community</button>
        <span class="count" id="count"></span>
    </div>

    <div class="table">
        <table>
            <thead>
            <tr>
                <th>Extension</th>
                <th>Description</th>
                <th>Author</th>
                <th>Tags</th>
                <th>Version</th>
                <th>Updated</th>
                <th>Copy</th>
            </tr>
            </thead>
            <tbody>${catalog.map(row).join("")}
            </tbody>
        </table>
        <p class="empty" id="empty" hidden>No extensions found.</p>
    </div>
</main>
<script>
    const search = document.getElementById("search");
    const rows = [...document.querySelectorAll("tbody tr")];
    let official = "all";

    function update() {
        const words = search.value.toLowerCase().split(/\\s+/).filter(Boolean);
        let n = 0;
        for (const r of rows) {
            const show = (official === "all" || r.dataset.official === official) &&
                words.every((w) => r.dataset.search.includes(w));
            r.hidden = !show;
            if (show) n++;
        }
        document.getElementById("count").textContent = n + " of " + rows.length;
        document.getElementById("empty").hidden = n > 0;
    }

    search.addEventListener("input", update);

    document.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.filter) {
            official = b.dataset.filter;
            document.querySelectorAll(".filter").forEach((f) => f.classList.toggle("active", f === b));
            update();
        } else if (b.dataset.tag) {
            search.value = b.dataset.tag;
            update();
        } else if (b.dataset.copy) {
            navigator.clipboard.writeText(b.dataset.copy).then(() => {
                const text = b.textContent;
                b.textContent = "copied";
                setTimeout(() => (b.textContent = text), 1200);
            });
        }
    });

    update();
</script>
</body>
</html>
`;
}
