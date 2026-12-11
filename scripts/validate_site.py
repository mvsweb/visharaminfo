#!/usr/bin/env python3
"""Validate Vtechiee static website assets, metadata, headings and links."""

from __future__ import annotations

import json
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ERRORS: list[str] = []


class SiteHTMLParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.references: list[tuple[str, str]] = []
        self.h1_count = 0
        self.ids: set[str] = set()
        self.empty_src_count = 0
        self.hash_links = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        if tag == "h1":
            self.h1_count += 1
        element_id = attributes.get("id")
        if element_id:
            self.ids.add(element_id)

        if tag == "img" and attributes.get("src", "").strip() == "":
            self.empty_src_count += 1

        if tag == "a" and attributes.get("href") == "#":
            self.hash_links += 1

        for name in ("src", "href"):
            value = attributes.get(name)
            if value:
                self.references.append((tag, value))


def fail(message: str) -> None:
    ERRORS.append(message)


def validate_html(path: Path, expect_single_h1: bool = True) -> None:
    if not path.exists():
        fail(f"Missing HTML file: {path.relative_to(ROOT)}")
        return

    text = path.read_text(encoding="utf-8")
    parser = SiteHTMLParser()
    parser.feed(text)
    parser.close()

    if "<title>" not in text or "</title>" not in text:
        fail(f"{path.name} is missing a <title>")

    if expect_single_h1 and parser.h1_count != 1:
        fail(f"{path.name} has {parser.h1_count} <h1> tags (expected exactly 1)")

    if parser.empty_src_count > 0:
        fail(f"{path.name} has {parser.empty_src_count} <img> tags with empty src")

    if parser.hash_links > 0:
        fail(f"{path.name} has {parser.hash_links} dead href='#' links")

    for tag, reference in parser.references:
        if reference.startswith("#") and len(reference) > 1:
            target_id = reference[1:]
            if path.name == "index.html" and target_id not in parser.ids:
                fail(f"Broken anchor in {path.name}: {reference}")
            continue

        parsed = urlsplit(reference)
        if parsed.scheme or parsed.netloc or reference.startswith(("mailto:", "tel:", "data:")):
            continue

        local_path = unquote(parsed.path)
        if local_path in ("", "/"):
            continue

        candidate = ROOT / local_path.lstrip("/")
        if not candidate.exists():
            fail(f"Broken local {tag} reference in {path.name}: {reference}")


def validate_json(path: Path) -> None:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        fail(f"Invalid JSON in {path.relative_to(ROOT)}: {exc}")
        return

    for key in ("name", "short_name", "start_url", "theme_color"):
        if not data.get(key):
            fail(f"Manifest is missing required field: {key}")


def validate_xml(path: Path) -> None:
    try:
        root = ET.parse(path).getroot()
    except (OSError, ET.ParseError) as exc:
        fail(f"Invalid XML in {path.relative_to(ROOT)}: {exc}")
        return

    locations = [element.text for element in root.iter() if element.tag.endswith("loc")]
    if "https://vtechiee.com/" not in locations:
        fail("sitemap.xml does not include https://vtechiee.com/")


def validate_content() -> None:
    for rel in ("index.html", "404.html", "robots.txt", "sitemap.xml", "js/main.js", "css/vtechiee.css"):
        p = ROOT / rel
        content = p.read_text(encoding="utf-8")
        lowered = content.lower()
        if "visharaminfo.in" in lowered:
            fail(f"Stale domain reference 'visharaminfo.in' found in {rel}")

    main_js = (ROOT / "js" / "main.js").read_text(encoding="utf-8")
    if "PASTE_GOOGLE_WEB_APP_URL_HERE" in main_js:
        fail("js/main.js still has placeholder GOOGLE_ENQUIRY_ENDPOINT")

    index_html = (ROOT / "index.html").read_text(encoding="utf-8")
    if "loading 3d" in index_html.lower():
        fail("index.html contains forbidden 'Loading 3D' placeholder text")

    for required in (
        'rel="canonical" href="https://vtechiee.com/"',
        "info@vtechiee.com",
        "support@vtechiee.com",
        "+91 94874 61246",
        "wa.me/919487461246",
        "No. 212, Appapillai Street, Melvisharam",
        "Sara Iffath S",
        "Mohammed",
        "2027 Vtechiee",
        'id="services"',
        'id="about"',
        'id="portfolio"',
        'id="contact"',
        'id="vt-enquiry-modal"',
        'id="vt-widget-btn"',
        'role="dialog"',
    ):
        if required not in index_html:
            fail(f"index.html is missing required value: {required}")


def main() -> int:
    required_files = (
        "index.html",
        "404.html",
        "robots.txt",
        "sitemap.xml",
        "site.webmanifest",
        ".well-known/security.txt",
        "css/vtechiee.css",
        "js/main.js",
        "js/scene3d.js",
        "images/vtechiee-logo.svg",
        "images/vtechiee-logo-white.svg",
        "images/vtechiee-favicon.svg",
    )
    for relative in required_files:
        if not (ROOT / relative).exists():
            fail(f"Missing required file: {relative}")

    validate_html(ROOT / "index.html")
    validate_html(ROOT / "404.html")
    validate_json(ROOT / "site.webmanifest")
    validate_xml(ROOT / "sitemap.xml")
    validate_content()

    if ERRORS:
        print("Site validation failed:")
        for error in ERRORS:
            print(f" - {error}")
        return 1

    print("Site validation passed: HTML, assets, links, metadata, sitemap and manifest are valid.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
