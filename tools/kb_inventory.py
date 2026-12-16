"""List every Help Center article and 'coming soon' idea as JSON.

Used to sync the Help Center Article Tracker. Run: python3 tools/kb_inventory.py
"""
import json, re, html, pathlib

SRC = pathlib.Path(__file__).resolve().parent.parent / "help-center" / "index.html"
PORTAL = "https://clients.theluminaadvisory.com/pages/help-center?article="
DIRECT = "https://keegan-orellana.github.io/Lumina-Advisory/help-center/#"

s = SRC.read_text()
cats = dict(re.findall(r'"([a-z-]+)": \{t:"([^"]+)"', s))
out = []
for tag in re.findall(r'<article [^>]*data-id="[^"]+"[^>]*>', s):
    a = dict(re.findall(r'data-([a-z]+)="([^"]*)"', tag))
    out.append({"id": a["id"], "title": html.unescape(a.get("title", "")), "category": cats.get(a.get("cat", ""), a.get("cat", "")),
                "group": html.unescape(a.get("group", "")), "minutes": int(a.get("min", "0") or 0), "updated": a.get("updated", ""),
                "status": "Live", "portalLink": PORTAL + a["id"], "directLink": DIRECT + a["id"]})
soon = re.search(r"const SOON = \[(.*?)\];", s, re.S)
for cat, group, title in re.findall(r'\["([^"]+)","([^"]+)","([^"]+)"\]', soon.group(1) if soon else ""):
    slug = "idea-" + re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:60]
    out.append({"id": slug, "title": title, "category": cats.get(cat, cat), "group": group, "minutes": 0, "updated": "",
                "status": "Idea", "portalLink": "", "directLink": ""})
print(json.dumps(out, indent=1, ensure_ascii=False))
