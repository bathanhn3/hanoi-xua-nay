"""Ghép src/ thành index.html + app.js (bản web) và ha-noi-mot-file.html (bản tải về). Chạy: python3 build.py"""
import base64
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RANGES = {
    "vietnamese": "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
    "latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122,U+2212",
}
SCRIPTS = ["world.js", "build.js", "main_a.js", "main_b.js", "main_c.js", "ui.js"]

fonts = ""
for weight in (400, 700, 800):
    for subset, rng in RANGES.items():
        data = (ROOT.parent / f"vendor/fonts/alegreya-sans-{subset}-{weight}-normal.woff2").read_bytes()
        fonts += (
            f'@font-face{{font-family:"Alegreya Sans";font-weight:{weight};font-display:swap;'
            f'src:url(data:font/woff2;base64,{base64.b64encode(data).decode()}) format("woff2");unicode-range:{rng}}}\n'
        )

app = "\n".join((ROOT / "src" / name).read_text("utf-8") for name in SCRIPTS)
three = (ROOT.parent / "vendor/three.min.js").read_text("utf-8")
assert "</script" not in app.lower() and "</script" not in three.lower()

template = (ROOT / "src/template.html").read_text("utf-8")

# Bản chạy trên web: trang, thư viện 3D, mã và phông chữ nằm riêng
web_fonts = "".join(
    f'@font-face{{font-family:"Alegreya Sans";font-weight:{w};font-display:swap;'
    f'src:url(../vendor/fonts/alegreya-sans-{s}-{w}-normal.woff2) format("woff2");unicode-range:{r}}}\n'
    for w in (400, 700, 800)
    for s, r in RANGES.items()
)
head, tail = template.split("<script>/*THREE*/</script>\n<script>\n")
runner, rest = tail.split("</script>", 1)
code = runner.replace("/*APP*/", app)
stamp = hashlib.sha1(code.encode()).hexdigest()[:8]
(ROOT / "app.js").write_text(code, "utf-8")
web = (
    head.replace("/*FONTS*/", web_fonts)
    + f'<script src="../vendor/three.min.js"></script>\n<script src="app.js?v={stamp}"></script>'
    + rest
)
(ROOT / "index.html").write_text(web, "utf-8")

# Bản một file để tải về xem khi không có mạng
single = template.replace("/*FONTS*/", fonts).replace("/*THREE*/", three).replace("/*APP*/", app)
(ROOT / "ha-noi-mot-file.html").write_text(single, "utf-8")
for name in ("index.html", "app.js", "ha-noi-mot-file.html"):
    print(name, (ROOT / name).stat().st_size // 1024, "KB")
