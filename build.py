"""Bundle AfiliGo as a portable, offline HTML page using only Python 3."""
from base64 import b64encode
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
SCRIPTS = (
    "state", "motion", "ui", "creator", "developer", "assistant",
    "marketplace", "discovery", "ledger", "campaigns", "agent", "affiliate",
)


def data_uri(path, mime):
    return f"data:{mime};base64," + b64encode(path.read_bytes()).decode("ascii")


def build():
    images = {p.stem: data_uri(p, "image/webp")
              for p in sorted((ASSETS / "images").glob("*.webp"))}
    icons = json.loads((ASSETS / "icons.json").read_text(encoding="utf8"))
    script = [f"const art={json.dumps(images)}, icons={json.dumps(icons)};"]
    script.extend((SRC / f"{name}.js").read_text(encoding="utf8") for name in SCRIPTS)
    script.append("render();")
    css = (SRC / "styles.css").read_text(encoding="utf8")
    for font in ("tight", "inter"):
        uri = data_uri(ASSETS / "fonts" / f"{font}.woff2", "font/woff2")
        css = css.replace(f"__{font}__", uri)
    page = (SRC / "page.html").read_text(encoding="utf8")
    page = page.replace("__CSS__", css).replace("__JS__", "\n;\n".join(script))
    for key,name in [("MARK","mark"),("LOGO","wordmark"),("ICON","app-icon")]:
        page = page.replace("__"+key+"__", data_uri(ROOT / "brand" / (name+".svg"), "image/svg+xml"))
    notices = (ASSETS / "NOTICES.txt").read_text(encoding="utf8")
    (ROOT / "index.html").write_bytes((page + "<!-- " + notices + " -->\n").encode("utf8"))


if __name__ == "__main__":
    build()
