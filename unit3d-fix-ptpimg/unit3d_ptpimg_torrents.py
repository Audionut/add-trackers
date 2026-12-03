#!/usr/bin/env python3
r"""Save UNIT3D torrents whose descriptions contain ptpimg.me image BBCode.

Create the ignored shared ``config.unit3d.json`` file:

    {
      "sites": [
        {
          "name": "Aither",
          "url": "https://aither.cc",
          "api_token": "your API token"
        }
      ]
    }

Then run from PowerShell:

  python .\unit3d-fix-ptpimg\unit3d_ptpimg_torrents.py .\config.unit3d.json --uploader UploaderName --output .\results.json

Each JSON result contains the site, torrent ID, name, folder, a filename only for
single-file torrents, the details URL, and the matching
``[url=...][img...]...[/img][/url]`` blocks concatenated in source order.
When Upload Assistant language flags can be replaced, the result also contains
the full description with UNIT3D flag URLs.
Sites with a nonstandard endpoint can set ``api_path`` in their config entry.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from tempfile import mkdtemp
from time import monotonic, sleep
from typing import Any, Iterator
from urllib.parse import parse_qs, urljoin, urlparse

import requests


DEFAULT_API_PATH = "/api/torrents/filter"
REQUEST_INTERVAL_SECONDS = 2.0
PTPIMG_URL = r"https?://(?:www\.)?ptpimg\.me/[^\s<>\"'\[\]]+"
IMAGE_TAG_START = r"\[img(?:[=\s][^\]]*)?\]\s*"
PTPIMG_BBCODE = re.compile(
    rf"\[url=(?P<link>{PTPIMG_URL})\]\s*{IMAGE_TAG_START}"
    rf"(?P<image>{PTPIMG_URL})\s*\[/img\]\s*\[/url\]",
    re.IGNORECASE,
)
PTPIMG_BBCODE_URLS = re.compile(
    rf"(?<=\[url=)(?P<link>{PTPIMG_URL})(?=\])"
    rf"|(?P<opening>{IMAGE_TAG_START})(?P<image>{PTPIMG_URL})(?=\s*\[/img\])",
    re.IGNORECASE,
)
# Upload Assistant LANGUAGE_CODE_MAP (c3ec850) to UNIT3D public/img/flags (0bd49f7).
# Each PTPImg path maps to a UNIT3D flag code and its Upload Assistant names.
UPLOAD_ASSISTANT_FLAGS = {
    "/02e17w.png": ("my", "malay"),
    "/082090.png": ("se", "swedish"),
    "/0p1tli.png": ("kh", "khmer"),
    "/11350x.png": (
        "mx",
        "latin american",
        "spanish (latin america)",
    ),  # UNIT3D's Latin American Spanish flag.
    "/19t9rv.png": ("ba", "bosnian"),
    "/1t11u4.png": ("no", "norwegian"),
    "/2139p2.png": ("rs", "serbian"),
    "/2fw03g.png": ("nz", "maori"),
    "/2g5lva.png": ("mk", "macedonian"),
    "/2tvwgn.png": ("kr", "korean"),
    "/320pa6.png": ("so", "somali"),
    "/336unh.png": ("kg", "kyrgyz"),
    "/38ru43.png": ("th", "thai"),
    "/3x2y1b.png": ("lv", "latvian"),
    "/40o553.png": ("is", "icelandic"),
    "/52x189.png": ("lu", "luxembourgish"),
    "/56e7y5.png": ("bt", "dzongkha"),
    "/5g8i9u.png": ("ae", "arabic"),
    "/5j1a7q.png": ("pt", "portuguese"),
    "/5jw1jp.png": ("il", "hebrew", "yiddish"),
    "/5m75n3.png": ("cz", "czech"),
    "/5yd3sp.png": ("np", "nepali"),
    "/61yp81.png": ("si", "slovenian"),
    "/6nmwpx.png": ("nl", "dutch"),
    "/70994n.png": ("sk", "slovak"),
    "/71x9mk.png": ("ie", "irish"),
    "/7teg09.png": ("za", "xhosa", "zulu"),
    "/89854s.png": ("uz", "uzbek"),
    "/8nt3zq.png": ("ws", "samoan"),
    "/9d3z9w.png": ("ph", "filipino"),
    "/9l34il.png": ("ng", "yoruba"),
    "/a9w539.png": ("gb", "english (gb)", "welsh"),  # Shared by English (GB) and Welsh.
    "/ao762a.png": ("it", "italian"),
    "/b444z8.png": ("lt", "lithuanian"),
    "/d0l479.png": (
        "in",
        "gujarati",
        "hindi",
        "kannada",
        "malayalam",
        "marathi",
        "punjabi",
        "swahili",
        "tamil",
        "telugu",
    ),  # Shared Indian flag.
    "/d8fp6k.png": ("ua", "ukrainian"),
    "/dw8d04.png": ("de", "german"),
    "/ea3yv3.png": ("cn", "chinese"),
    "/ei4s6u.png": ("can-qc", "french (canada)", "french canadian"),
    "/f00c8u.png": ("id", "indonesian"),
    "/f64wlp.png": ("ht", "haitian creole"),
    "/fr4aj7.png": ("hu", "hungarian"),
    "/g290wo.png": ("iq", "kurdish"),  # Regional approximation for Kurdish.
    "/g4jg39.png": ("tr", "turkish"),
    "/h3rbe0.png": ("az", "azerbaijani"),
    "/i0y103.png": ("ir", "persian"),
    "/i9pt6k.png": (
        "af",
        "afrikaans",
        "pashto",
    ),  # Pashto choice for the shared Afrikaans/Pashto URL.
    "/ine2fd.png": ("us", "english"),
    "/iushg1.png": ("by", "belarusian"),
    "/jq996n.png": ("bd", "bengali"),
    "/m35c41.png": ("dk", "danish"),
    "/m73uwa.png": ("pl", "polish"),
    "/m7mfoi.png": ("fr", "french"),
    "/n3nan1.png": ("la", "lao"),
    "/n5120r.png": ("mg", "malagasy"),
    "/o1amm3.png": ("jp", "japanese"),
    "/p4354c.png": ("fi", "finnish"),
    "/p8sgla.png": ("br", "brazilian", "portuguese (brazil)"),
    "/pp412q.png": ("ge", "georgian"),
    "/px1u3e.png": ("gr", "greek"),
    "/qnuya2.png": ("vn", "vietnamese"),
    "/rxi533.png": ("hr", "croatian"),
    "/sfhik8.png": ("al", "albanian"),
    "/tq1h8b.png": ("kz", "kazakh"),
    "/ua46c2.png": ("mt", "maltese"),
    "/un9dc6.png": ("bg", "bulgarian"),
    "/ux94x0.png": ("ro", "romanian"),
    "/v33j64.png": ("ru", "russian"),
    "/v4h5bf.png": ("es-ct", "catalan"),
    "/xj51b9.png": (
        "es",
        "basque",
        "galician",
        "spanish",
    ),  # The original Spanish flag, also used for Basque and Galician.
    "/z23gg5.png": ("pk", "urdu"),
    "/z25pmk.png": ("ee", "estonian"),
    "/z2h682.png": ("mn", "mongolian"),
    "/zm816y.png": (
        "am",
        "amharic",
        "armenian",
    ),  # Armenian choice for the shared Amharic/Armenian URL.
}
UA_FLAG_FILENAMES = {
    language: path.removeprefix("/")
    for path, (_, *languages) in UPLOAD_ASSISTANT_FLAGS.items()
    for language in languages
}
UA_FLAG_SQL_FILTER = (
    r"/(?i)https?:\/\/(?:www\.)?ptpimg\.me\/(?:"
    + "|".join(re.escape(path.removeprefix("/")) for path in UPLOAD_ASSISTANT_FLAGS)
    + r")(?=[\s\[\]?#]|$)/"
)


class Unit3dError(RuntimeError):
    """Raised for invalid configuration or unusable UNIT3D responses."""


@dataclass(frozen=True)
class Site:
    """Connection settings and API credential for one UNIT3D site."""

    name: str
    base_url: str
    api_token: str
    api_path: str = DEFAULT_API_PATH

    @property
    def endpoint(self) -> str:
        """Return the configured torrent-filter API URL."""

        return f"{self.base_url}{self.api_path}"


@dataclass(frozen=True)
class Match:
    """A torrent with PTPImg screenshots or Upload Assistant flags."""

    site: str
    torrent_id: str
    name: str
    details_url: str
    description_bbcode: str
    folder: str | None = None
    file_names: tuple[str, ...] = ()
    description_with_unit3d_flags: str | None = None


def torrent_file_names(attributes: dict[str, Any]) -> tuple[str, ...]:
    """Return the sole filename, or nothing for multi-file torrents."""

    folder = attributes.get("folder")
    if isinstance(folder, str) and folder.strip():
        return ()

    files = attributes.get("files")
    if not isinstance(files, list) or len(files) != 1:
        return ()

    file = files[0]
    if not isinstance(file, dict):
        return ()
    name = file.get("name")
    if not isinstance(name, str) or not name.strip() or "/" in name or "\\" in name:
        return ()
    return (name.strip(),)


def load_sites(path: Path) -> list[Site]:
    """Load validated sites and their API tokens from a JSON file.

    Raises:
        Unit3dError: If the file, JSON, or site settings are invalid.
    """

    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except OSError as error:
        raise Unit3dError(f"Cannot read config {path}: {error}") from error
    except json.JSONDecodeError as error:
        raise Unit3dError(f"Invalid JSON in {path}: {error}") from error

    raw_sites = raw.get("sites") if isinstance(raw, dict) else raw
    if not isinstance(raw_sites, list) or not raw_sites:
        raise Unit3dError("Config must contain a non-empty sites array")

    sites: list[Site] = []
    for index, item in enumerate(raw_sites, start=1):
        if not isinstance(item, dict):
            raise Unit3dError(f"Config entry {index} must be an object")

        name = required_string(item, "name", index)
        base_url = required_string(item, "url", index).rstrip("/")
        api_token = required_string(item, "api_token", index)
        api_path = item.get("api_path", DEFAULT_API_PATH)

        parsed_url = urlparse(base_url)
        if parsed_url.scheme != "https" or not parsed_url.netloc:
            raise Unit3dError(f"Config entry {index} url must be an absolute HTTPS URL")
        if parsed_url.username or parsed_url.password or parsed_url.query or parsed_url.fragment:
            raise Unit3dError(f"Config entry {index} url must not contain credentials, a query, or a fragment")
        if not isinstance(api_path, str) or not api_path.startswith("/"):
            raise Unit3dError(f"Config entry {index} api_path must start with /")

        sites.append(Site(name=name, base_url=base_url, api_token=api_token, api_path=api_path))

    return sites


def required_string(item: dict[str, Any], key: str, index: int) -> str:
    """Return a trimmed, non-empty string from a site configuration entry.

    Raises:
        Unit3dError: If the requested value is absent, empty, or not a string.
    """

    value = item.get(key)
    if not isinstance(value, str) or not value.strip():
        raise Unit3dError(f"Config entry {index} requires a non-empty {key}")
    return value.strip()


def request_page(
    session: requests.Session,
    site: Site,
    params: dict[str, str],
    timeout: float,
) -> dict[str, Any]:
    """Fetch and validate one page from a site's torrent-filter API.

    Raises:
        Unit3dError: If the request fails or the response is not a JSON object.
    """

    try:
        response = session.get(site.endpoint, params=params, timeout=timeout)
        response.raise_for_status()
    except requests.RequestException as error:
        raise Unit3dError(f"{site.name}: request failed: {error}") from error

    try:
        payload = response.json()
    except ValueError as error:
        raise Unit3dError(f"{site.name}: API returned invalid JSON") from error

    if not isinstance(payload, dict):
        raise Unit3dError(f"{site.name}: API response must be a JSON object")
    return payload


def next_page_params(payload: dict[str, Any]) -> dict[str, str] | None:
    """Return the next page or cursor parameters, or ``None`` at the last page.

    ``links.next`` is preferred; older current-page/last-page metadata is used
    when no next link is present.

    Raises:
        Unit3dError: If a next link lacks a supported pagination parameter.
    """

    links = payload.get("links")
    next_url = links.get("next") if isinstance(links, dict) else None

    if isinstance(next_url, str) and next_url:
        query = parse_qs(urlparse(next_url).query)
        paging = {key: values[-1] for key in ("page", "cursor") if (values := query.get(key))}
        if paging:
            return paging
        raise Unit3dError("API supplied a next-page link without a page or cursor parameter")

    meta = payload.get("meta")
    if isinstance(meta, dict):
        try:
            current_page = int(meta["current_page"])
            last_page = int(meta["last_page"])
        except (KeyError, TypeError, ValueError):
            return None
        if current_page < last_page:
            return {"page": str(current_page + 1)}

    return None


def iter_api_records(
    session: requests.Session,
    site: Site,
    uploader: str | None,
    timeout: float,
    *,
    description_filter: str = "ptpimg",
    use_sql: bool = False,
    report_progress: bool = False,
    page_limit: int | None = None,
    wait_for_request: Callable[[], None] | None = None,
) -> Iterator[dict[str, Any]]:
    """Yield torrent records from every API page matching the filters.

    The description filter and any uploader filter are reapplied to each page.

    Raises:
        Unit3dError: If pagination repeats or a response has an invalid shape.
    """

    base_params = {"description": description_filter, "perPage": "100"}
    if use_sql:
        base_params["driver"] = "sql"
    if uploader is not None:
        base_params["uploader"] = uploader
    params = dict(base_params)
    seen_pages: set[tuple[tuple[str, str], ...]] = set()
    page_number = 0
    checked = 0

    while True:
        marker = tuple(sorted(params.items()))
        if marker in seen_pages:
            raise Unit3dError(f"{site.name}: API repeated a pagination link")
        seen_pages.add(marker)

        if wait_for_request is not None:
            wait_for_request()
        payload = request_page(session, site, params, timeout)
        records = payload.get("data")
        if not isinstance(records, list):
            raise Unit3dError(f"{site.name}: API response is missing a data array")

        for record in records:
            if not isinstance(record, dict):
                raise Unit3dError(f"{site.name}: API returned a non-object torrent record")
            yield record

        page_number += 1
        if report_progress:
            checked += len(records)
            print(
                f"{site.name}: page {page_number} complete, "
                f"checked {len(records)} candidates ({checked} total)",
                file=sys.stderr,
                flush=True,
            )

        if page_limit is not None and page_number >= page_limit:
            return
        paging = next_page_params(payload)
        if paging is None:
            return
        params = base_params | paging


def replace_language_flags(
    description: str, *, required_flag_path: str | None = None
) -> str | None:
    """Rewrite flag URLs, requiring the selected flag when given."""
    matched_required_flag = required_flag_path is None

    def replace_url(match: re.Match[str]) -> str:
        nonlocal matched_required_flag
        url = match["link"] or match["image"]
        path = urlparse(url).path
        flag = UPLOAD_ASSISTANT_FLAGS.get(path)
        if flag is None:
            return match[0]
        if path == required_flag_path:
            matched_required_flag = True
        flag_code, *_ = flag
        return f"{match['opening'] or ''}/img/flags/{flag_code}.png"

    updated = PTPIMG_BBCODE_URLS.sub(replace_url, description)
    return updated if matched_required_flag and updated != description else None


def iter_matches(
    session: requests.Session,
    site: Site,
    uploader: str | None,
    timeout: float = 30,
    *,
    flag_filename: str | None = None,
    all_ua_flags: bool = False,
    page_limit: int | None = None,
    wait_for_request: Callable[[], None] | None = None,
) -> Iterator[Match]:
    """Yield unique torrents containing linked PTPImg screenshots or flags.

    Flag searches disable screenshot extraction. The all-flags search uses SQL
    to find descriptions containing any recognized Upload Assistant flag.
    Duplicate records are suppressed by torrent ID within the site scan.

    Raises:
        Unit3dError: If a torrent record lacks required attributes or an ID.
    """

    seen_ids: set[str] = set()
    required_flag_path = f"/{flag_filename}" if flag_filename is not None else None
    flags_only = all_ua_flags or flag_filename is not None
    description_filter = (
        UA_FLAG_SQL_FILTER if all_ua_flags else flag_filename or "ptpimg"
    )

    for record in iter_api_records(
        session,
        site,
        uploader,
        timeout,
        description_filter=description_filter,
        use_sql=all_ua_flags,
        report_progress=flags_only,
        page_limit=page_limit,
        wait_for_request=wait_for_request,
    ):
        attributes = record.get("attributes")
        if not isinstance(attributes, dict):
            raise Unit3dError(f"{site.name}: torrent record is missing attributes")

        description = attributes.get("description")
        if not isinstance(description, str):
            if all_ua_flags:
                raise Unit3dError(
                    f"{site.name}: SQL search returned a torrent without a description. "
                    "Check that the site supports driver=sql and the API token has access."
                )
            continue
        description_bbcode = ""
        if not flags_only:
            description_bbcode = "".join(
                block.group(0)
                for block in PTPIMG_BBCODE.finditer(description)
                if urlparse(block["image"]).path not in UPLOAD_ASSISTANT_FLAGS
                if urlparse(block["link"]).path not in UPLOAD_ASSISTANT_FLAGS
            )
        description_with_unit3d_flags = replace_language_flags(
            description, required_flag_path=required_flag_path
        )
        if not description_bbcode and description_with_unit3d_flags is None:
            continue

        raw_id = record.get("id") or attributes.get("id") or attributes.get("torrent_id")
        if raw_id is None or not str(raw_id).strip():
            raise Unit3dError(f"{site.name}: matching torrent record is missing an id")

        torrent_id = str(raw_id).strip()
        if torrent_id in seen_ids:
            continue
        seen_ids.add(torrent_id)

        name = attributes.get("name")
        if not isinstance(name, str) or not name.strip():
            raise Unit3dError(f"{site.name}: matching torrent record is missing a name")

        raw_folder = attributes.get("folder")
        folder = raw_folder.strip() if isinstance(raw_folder, str) and raw_folder.strip() else None
        details_url = site_details_url(site, torrent_id, attributes.get("details_link"))
        yield Match(
            site=site.name,
            torrent_id=torrent_id,
            name=name.strip(),
            details_url=details_url,
            description_bbcode=description_bbcode,
            folder=folder,
            file_names=torrent_file_names(attributes),
            description_with_unit3d_flags=description_with_unit3d_flags,
        )


def site_details_url(site: Site, torrent_id: str, api_url: Any) -> str:
    """Return a same-site HTTPS details URL or the standard torrent route."""

    fallback = f"{site.base_url}/torrents/{torrent_id}"
    if not isinstance(api_url, str) or not api_url.strip():
        return fallback

    candidate = urljoin(f"{site.base_url}/", api_url.strip())
    configured = urlparse(site.base_url)
    parsed_candidate = urlparse(candidate)
    if parsed_candidate.scheme == "https" and parsed_candidate.netloc == configured.netloc:
        return candidate
    return fallback


def save_matches(path: Path, matches: list[Match]) -> Path | None:
    """Write the results JSON and return the directory of revised BBCode files.

    Raises:
        Unit3dError: If an output file cannot be written.
    """

    payload = []
    bbcode_dir = None
    try:
        for match in matches:
            item = {
                "site": match.site,
                "torrent_id": match.torrent_id,
                "name": match.name,
                "folder": match.folder,
                "file_names": list(match.file_names),
                "details_url": match.details_url,
                "description_bbcode": match.description_bbcode,
            }
            if match.description_with_unit3d_flags is not None:
                if not (match.torrent_id.isascii() and match.torrent_id.isdecimal()):
                    raise Unit3dError(
                        f"{match.site}: invalid torrent ID for BBCode export {match.torrent_id!r}"
                    )
                if bbcode_dir is None:
                    bbcode_dir = Path(
                        mkdtemp(prefix=f"unit3d_bbcode_{path.stem}_", dir=path.parent)
                    )
                description = re.sub(
                    r"\r\n|\n\r|\r", "\n", match.description_with_unit3d_flags
                )
                site_name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "-", match.site)
                site_dir = bbcode_dir / (site_name.rstrip(" .") or "site")
                site_dir.mkdir(exist_ok=True)
                bbcode_path = site_dir / f"{match.torrent_id}.bbcode"
                with bbcode_path.open("x", encoding="utf-8", newline="\n") as stream:
                    stream.write(description)
                item["description_with_unit3d_flags"] = description
                item["updated_description_file"] = bbcode_path.relative_to(
                    bbcode_dir.parent
                ).as_posix()
            payload.append(item)
        path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    except OSError as error:
        raise Unit3dError(f"Cannot write results to {path}: {error}") from error
    return bbcode_dir


def parse_args() -> argparse.Namespace:
    """Parse the site config, search filters, and JSON output arguments."""

    parser = argparse.ArgumentParser(
        description="Save UNIT3D torrents with ptpimg.me image BBCode to JSON."
    )
    parser.add_argument(
        "config", type=Path, help="Shared JSON config containing the sites array"
    )
    parser.add_argument(
        "--uploader", help="Only search torrents uploaded by this username"
    )
    parser.add_argument(
        "--ua",
        metavar="LANGUAGE",
        help="Export fixes for one Upload Assistant language, or use all for SQL search",
    )
    parser.add_argument(
        "--site",
        metavar="NAME",
        help="Scan one configured site by name",
    )
    parser.add_argument(
        "-pages",
        dest="page_limit",
        metavar="COUNT",
        type=int,
        help="Maximum number of API pages to scan per site",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("unit3d_ptpimg_results.json"),
        help="JSON output path (default: unit3d_ptpimg_results.json)",
    )
    args = parser.parse_args()
    if args.page_limit is not None and args.page_limit < 1:
        parser.error("-pages must be at least 1")
    args.flag_filename = None
    args.all_ua_flags = False
    if args.ua is not None:
        language = args.ua.strip().casefold()
        args.all_ua_flags = language == "all"
        args.flag_filename = UA_FLAG_FILENAMES.get(language)
        if args.flag_filename is None and not args.all_ua_flags:
            parser.error(f"--ua: unknown Upload Assistant language {args.ua!r}")
    elif args.uploader is None:
        parser.error("provide --uploader or --ua")
    return args


def main() -> int:
    """Scan configured sites, save collected matches, and return an exit code.

    Returns:
        ``0`` when all sites succeed, ``1`` when partial results are saved after
        a site failure, or ``2`` when configuration or output handling fails.
    """

    args = parse_args()
    try:
        sites = load_sites(args.config)
        if args.site is not None:
            site_name = args.site.strip().casefold()
            sites = [site for site in sites if site.name.casefold() == site_name]
            if len(sites) != 1:
                raise Unit3dError(
                    f"--site {args.site!r} must match one configured site name (found {len(sites)})"
                )
    except Unit3dError as error:
        print(f"Error: {error}", file=sys.stderr)
        return 2

    failed = False
    matches: list[Match] = []
    flag_search = (
        "any Upload Assistant flag (SQL)" if args.all_ua_flags else args.flag_filename
    )
    next_request_at = monotonic()

    def wait_for_request() -> None:
        nonlocal next_request_at
        delay = next_request_at - monotonic()
        if delay > 0:
            sleep(delay)
        next_request_at = monotonic() + REQUEST_INTERVAL_SECONDS

    for index, site in enumerate(sites, start=1):
        previous_matches = len(matches)
        if flag_search is not None:
            print(
                f"[{index}/{len(sites)}] {site.name}: searching descriptions for {flag_search}",
                file=sys.stderr,
                flush=True,
            )
        try:
            with requests.Session() as session:
                session.headers.update(
                    {
                        "Accept": "application/json",
                        "Authorization": f"Bearer {site.api_token}",
                        "User-Agent": "unit3d-ptpimg-torrents/1.0",
                    }
                )
                matches.extend(
                    iter_matches(
                        session,
                        site,
                        args.uploader,
                        flag_filename=args.flag_filename,
                        all_ua_flags=args.all_ua_flags,
                        page_limit=args.page_limit,
                        wait_for_request=wait_for_request,
                    )
                )
        except Unit3dError as error:
            failed = True
            print(f"Error: {error}", file=sys.stderr)
        if flag_search is not None:
            print(
                f"{site.name}: prepared {len(matches) - previous_matches} description updates",
                file=sys.stderr,
                flush=True,
            )

    try:
        bbcode_dir = save_matches(args.output, matches)
    except Unit3dError as error:
        print(f"Error: {error}", file=sys.stderr)
        return 2

    print(f"Saved {len(matches)} matching torrents to {args.output}")
    if bbcode_dir is not None:
        print(f"Saved paste-ready descriptions to {bbcode_dir}")

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
