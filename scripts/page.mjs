// The catalog page, dist/index.html
const REPO = "https://github.com/openglobus/extensions-catalog";

const escape = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function card(ext) {
    const npm = `https://www.npmjs.com/package/${ext.npm}`;
    return `
        <article class="card">
            <header>
                <h2>${escape(ext.name)}</h2>
                ${ext.official ? `<span class="badge">official</span>` : ""}
            </header>
            <p>${escape(ext.description)}</p>
            <dl>
                <dt>id</dt><dd><code>${escape(ext.id)}</code></dd>
                <dt>version</dt><dd>${escape(ext.version)}</dd>
                <dt>openglobus</dt><dd>${escape(ext.og)}</dd>
                <dt>license</dt><dd>${escape(ext.license)}</dd>
            </dl>
            <pre><code>npm install ${escape(ext.npm)}</code></pre>
            <pre><code>await globe.extensions.load("${escape(ext.url)}");</code></pre>
            <footer>
                <a href="${escape(npm)}">npm</a>
                <a href="${escape(ext.repo)}">source</a>
            </footer>
        </article>`;
}

/**
 * @param {object[]} catalog - Cards with the npm data, sorted.
 * @returns {string} - Page html.
 */
export function renderPage(catalog) {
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
            max-width: 1100px;
            margin: 0 auto;
            padding: 32px 20px 48px;
        }

        h1 {
            margin: 0 0 8px;
            font-size: 28px;
        }

        .intro {
            margin: 0 0 24px;
            color: var(--muted);
        }

        a {
            color: var(--accent);
        }

        .list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 16px;
        }

        .card {
            display: flex;
            flex-direction: column;
            min-width: 0;
            padding: 16px;
            border: 1px solid var(--border);
            border-radius: 8px;
            background: var(--card);
        }

        .card header {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .card h2 {
            margin: 0;
            font-size: 18px;
        }

        .badge {
            padding: 1px 8px;
            border-radius: 10px;
            background: var(--accent);
            color: var(--card);
            font-size: 12px;
        }

        .card p {
            margin: 8px 0;
        }

        dl {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 2px 12px;
            margin: 0 0 8px;
            color: var(--muted);
            font-size: 13px;
        }

        dd {
            margin: 0;
        }

        pre {
            margin: 4px 0;
            padding: 6px 8px;
            white-space: pre-wrap;
            word-break: break-all;
            border-radius: 4px;
            background: var(--bg);
            font-size: 12px;
        }

        pre code {
            user-select: all;
        }

        .card footer {
            display: flex;
            gap: 16px;
            margin-top: auto;
            padding-top: 8px;
        }
    </style>
</head>
<body>
<main>
    <h1>OpenGlobus extensions</h1>
    <p class="intro">
        Extensions for <a href="https://github.com/openglobus/openglobus">OpenGlobus</a>.
        Community extensions are not reviewed by the OpenGlobus team, use them at your own risk.
        <a href="${REPO}#add-your-extension">Add your extension</a> ·
        <a href="catalog.json">catalog.json</a>
    </p>
    <section class="list">${catalog.map(card).join("")}
    </section>
</main>
</body>
</html>
`;
}
