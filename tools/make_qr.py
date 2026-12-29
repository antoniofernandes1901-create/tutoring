#!/usr/bin/env python3
"""Generate QR codes for the booking page: one general code plus one per country.

Usage:
    python3 tools/make_qr.py https://YOUR-GITHUB-USERNAME.github.io/tutoring/

Writes PNGs to ./qr/ : booking.png (no country) and booking-<cc>.png for every
country listed in config.js (e.g. booking-ae.png opens the page on Dubai time
and AED prices). Each link also carries ?src=video-<cc> so you can tell which
video a visitor came from if you add analytics later.
"""
import re
import sys
from pathlib import Path

import qrcode
from qrcode.constants import ERROR_CORRECT_Q

NAVY = (27, 51, 88)


def country_codes(config_path: Path) -> list[str]:
    text = config_path.read_text(encoding="utf-8")
    block = text.split("countries:", 1)[1].split("},\n\n", 1)[0]
    return re.findall(r"^\s{4}([a-z]{2}):\s*\{", block, flags=re.M)


def make(url: str, out: Path) -> None:
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_Q, box_size=20, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    qr.make_image(fill_color=NAVY, back_color="white").save(out)


def main() -> None:
    if len(sys.argv) != 2 or not sys.argv[1].startswith("http"):
        sys.exit(__doc__)
    base = sys.argv[1]
    if not base.endswith("/"):
        base += "/"
    root = Path(__file__).resolve().parent.parent
    outdir = root / "qr"
    outdir.mkdir(exist_ok=True)

    make(base, outdir / "booking.png")
    print(f"booking.png        -> {base}")
    for cc in country_codes(root / "config.js"):
        url = f"{base}?c={cc}&src=video-{cc}"
        make(url, outdir / f"booking-{cc}.png")
        print(f"booking-{cc}.png     -> {url}")


if __name__ == "__main__":
    main()
