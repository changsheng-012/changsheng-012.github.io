"""Build a one-response homepage and a downloadable, network-free edition."""
import argparse
import base64
import hashlib
import html
import json
from pathlib import Path
import re
from urllib.request import urlopen
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tools"
PAGES = "https://changsheng-012.github.io/"
GITHUB = "https://github.com/changsheng-012/"
WALK = GITHUB + "satya-netra/blob/main/docs/walkthrough.md"
OFFLINE = "Raj_Patel_Portfolio_Offline.html"
ARCHIVE = "Raj_Patel_Portfolio.zip"
CV = "Raj_Patel_CV.pdf"
MANIFEST = json.loads((TOOLS / "demos.json").read_text(encoding="utf-8"))


def text(path):
    return (ROOT / path).read_text(encoding="utf-8")


def encoded(path):
    return base64.b64encode((ROOT / path).read_bytes()).decode("ascii")


def once(src, before, after):
    if src.count(before) != 1:
        raise ValueError(f"Expected one {before[:65]!r}")
    return src.replace(before, after)


def read_sources(name, directory):
    spec = MANIFEST[name]
    files = {}
    for path, expected in spec["files"].items():
        if directory:
            data = (directory / name / path).read_bytes()
        else:
            url = f"https://raw.githubusercontent.com/changsheng-012/{name}/{spec['commit']}/{path}"
            with urlopen(url, timeout=20) as source:
                data = source.read()
        oid = hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()
        if oid != expected:
            raise ValueError(f"Unexpected Git blob for {name}/{path}")
        files[path] = data.decode("utf-8")
    return files


def walkthrough(files):
    """Render the small, pinned guide without running markup from a repository."""
    doc = html.escape(files["docs/walkthrough.md"])
    data = base64.b64encode(files["examples/walkthrough.csv"].encode()).decode()
    doc = once(doc, "[walkthrough.csv](../examples/walkthrough.csv)",
               f'<a download="walkthrough.csv" href="data:text/csv;base64,{data}">walkthrough.csv</a>')
    doc = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', doc)
    sections = []
    for block in doc.strip().split("\n\n"):
        if block.startswith("#"):
            n = block.index(" ")
            sections.append(f'<h{n}>{block[n+1:]}</h{n}>')
        elif block.startswith("|"):
            rows = []
            for i, row in enumerate(block.splitlines()):
                if i == 1:
                    continue
                tag = "td" if i else "th"
                cells = "".join(f"<{tag}>{cell.strip()}</{tag}>" for cell in row.strip("|").split("|"))
                rows.append("<tr>" + cells + "</tr>")
            sections.append('<div><table>' + "".join(rows) + '</table></div>')
        elif block.startswith("1. "):
            sections.append("<ol>" + "".join(f"<li>{x[3:]}</li>" for x in block.splitlines()) + "</ol>")
        else:
            sections.append("<p>" + block + "</p>")
    return """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
<title>Satya Netra · Walkthrough</title><style>
body{margin:0 auto;max-width:47rem;padding:6vw 5vw;font:1.05rem/1.65 system-ui;color:#19243e;background:#fbfcff}
h1,h2{line-height:1.2;letter-spacing:-.04em}h2{margin-top:2em}header,a{color:#2646cd;font-weight:650}
div{overflow:auto}table{border-collapse:collapse;font-size:.92rem}th,td{text-align:left;vertical-align:top;
padding:.8em;border-bottom:1px solid #dce1f0}th{background:#e9edff}li{margin:.5em 0}
</style><header>Raj Patel &nbsp; / &nbsp; Satya Netra</header><main>""" + "".join(sections) + "</main></html>"


def script(code):
    if "</script" in code.lower():
        raise ValueError("Closing tag in script")
    return "<script>\n" + code + "\n</script>\n"


def bundle(name, files):
    if name == "satya-netra":
        return walkthrough(files)
    base = "" if name == "retest-ledger" else "docs/"
    doc = files[base + "index.html"]
    # Already portable. Preserve the CutPath script checksums byte for byte.
    if name in ("switchyard", "cutpath"):
        return doc
    doc = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                 lambda m: "<style>\n" + files[base + m[1]] + "</style>", doc)
    scripts = []
    for tag in re.findall(r'<script [^>]*src="[^"]+"[^>]*></script>', doc):
        path = base + re.search('src="([^"]+)"', tag)[1]
        code = files[path]
        if name == "maillens-spam-filter" and path == "docs/app.js":
            model = files["docs/model.json"].strip().replace("<", r"\u003c")
            json.loads(model)
            code = once(code, """const response = await fetch('model.json');
    if (!response.ok) throw new Error('Model unavailable');
    predict = compileFilter(await response.json());""", f"predict = compileFilter({model});")
        scripts.append(script(code))
        doc = once(doc, tag, "")
    if not scripts or "fetch(" in "".join(scripts):
        raise ValueError(f"Unbundled scripts in {name}")
    return once(doc, "</body>", "".join(scripts) + "</body>")


def render(demos=None, mirror=False):
    doc = text("tools/home.html")
    css = text("style.css")
    for path in sorted((ROOT / "fonts").glob("*.woff")):
        css = once(css, "fonts/" + path.name, "data:font/woff;base64," + encoded(path))
    if "url('fonts/" in css:
        raise ValueError("Unbundled font")
    doc = doc.replace('"mark.svg"', '"data:image/svg+xml;base64,' + encoded("mark.svg") + '"')
    doc = once(doc, "<!-- styles -->", "<style>\n" + css + "</style>")
    licences = "\n".join(text(p) for p in sorted((ROOT / "fonts").glob("*-OFL.txt")))
    assets = '<template id="font-licences"><pre>' + html.escape(re.sub(r" +\n", "\n", licences)) + '</pre></template>\n'
    scripts = script(text("work.js")) + script(text("art.js"))
    # Give the browser a chance to paint the text and activate the controls first.
    scripts += script("requestAnimationFrame(() => setTimeout(() => {\n" + text("surface.js") + "\n}, 0));")
    for name in MANIFEST:
        link = WALK if name == "satya-netra" else PAGES + name + "/"
        target = f"./{name}/" if mirror else link
        doc = once(doc, f'href="{link}"', f'data-demo="{name}" href="{target}"')
    if demos:
        label = '<strong>Offline edition</strong> · Demos and CV included'
        payload = json.dumps({"demos": demos, "pdf": encoded(CV)}, ensure_ascii=False).replace("<", r"\u003c")
        assets += '<script id="portfolio-data" type="application/json">' + payload + '</script>\n'
        scripts += script(text("tools/offline.js"))
    else:
        label = (f'<a href="{ARCHIVE}" download><svg aria-hidden="true"><use href="#cv"/></svg>'
                 'Save offline</a><span>5 demos + CV · ZIP</span>')
        scripts += script(text("tools/online.js"))
    doc = once(doc, "<!-- availability -->", '<div class="availability">' + label + '</div>')
    doc = once(doc, "<!-- scripts -->", assets + scripts)
    return once(doc, "<head>", "<head>\n<!-- Generated by tools/build.py from tools/home.html. -->")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="Directory of local project checkouts at the pinned commits")
    parser.add_argument("--output", type=Path, default=ROOT, help="Public build destination")
    parser.add_argument("--mirror", action="store_true", help="Also generate the six project routes on the same host")
    args = parser.parse_args()
    dest = args.output.resolve()
    if args.mirror and dest == ROOT:
        parser.error("Choose a separate --output for a mirror")
    dest.mkdir(exist_ok=True, parents=True)
    demos = {name: bundle(name, read_sources(name, args.sources)) for name in MANIFEST}
    portable = render(demos).encode("utf-8")
    with ZipFile(dest / ARCHIVE, "w") as archive:
        archive.writestr(ZipInfo(OFFLINE, (2026, 1, 1, 0, 0, 0)), portable, ZIP_DEFLATED, 9)
    (dest / "index.html").write_bytes(render(mirror=args.mirror).encode("utf-8"))
    for name in (CV, "sw.js"):
        if dest != ROOT:
            (dest / name).write_bytes((ROOT / name).read_bytes())
    if args.mirror:
        for name, doc in demos.items():
            (dest / name).mkdir(exist_ok=True)
            (dest / name / "index.html").write_bytes(doc.encode("utf-8"))
    print(f"Home {(dest / 'index.html').stat().st_size:,} bytes · offline {len(portable):,} bytes")


if __name__ == "__main__":
    main()
