from __future__ import annotations

import json
import re
import sys
import tempfile
import unittest
from contextlib import nullcontext, redirect_stderr
from io import StringIO
from pathlib import Path
from typing import Any
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from qui_match_torrents import load_source_groups
from unit3d_ptpimg_torrents import (
    Match,
    Site,
    Unit3dError,
    iter_matches,
    load_sites,
    main,
    next_page_params,
    save_matches,
    torrent_file_names,
)


class FakeResponse:
    def __init__(self, payload: dict[str, Any]) -> None:
        self.payload = payload

    def raise_for_status(self) -> None:
        return None

    def json(self) -> dict[str, Any]:
        return self.payload


class FakeSession:
    def __init__(self, payloads: list[dict[str, Any]]) -> None:
        self.payloads = iter(payloads)
        self.calls: list[tuple[str, dict[str, str], float]] = []
        self.headers: dict[str, str] = {}

    def get(self, url: str, params: dict[str, str], timeout: float) -> FakeResponse:
        self.calls.append((url, dict(params), timeout))
        return FakeResponse(next(self.payloads))


class Unit3dPtpimgTorrentsTest(unittest.TestCase):
    def test_only_keeps_a_root_level_single_filename(self) -> None:
        self.assertEqual(
            torrent_file_names({"folder": None, "files": [{"name": "Movie.mkv"}]}),
            ("Movie.mkv",),
        )
        self.assertEqual(
            torrent_file_names(
                {"folder": "Release.Root", "files": [{"name": "Release.Root/movie.mkv"}]}
            ),
            (),
        )
        self.assertEqual(
            torrent_file_names({"folder": None, "files": [{"name": "Folder/movie.mkv"}]}),
            (),
        )

    def test_loads_api_token_directly_from_config(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / "config.unit3d.json"
            config.write_text(
                json.dumps(
                    [
                        {
                            "name": "Aither",
                            "url": "https://aither.cc",
                            "api_token": "secret-token",
                        }
                    ]
                ),
                encoding="utf-8",
            )

            self.assertEqual(
                load_sites(config),
                [Site("Aither", "https://aither.cc", "secret-token")],
            )

    def test_filters_descriptions_and_preserves_filter_across_pages(self) -> None:
        first_image = (
            "[url=https://ptpimg.me/abc123.png]"
            "[img=350]https://ptpimg.me/abc123.png[/img][/url]"
        )
        second_image = (
            "[url=https://ptpimg.me/abc123-large.png]"
            "[img=350]https://ptpimg.me/abc123-large.png[/img][/url]"
        )
        session = FakeSession(
            [
                {
                    "data": [
                        {
                            "id": "12",
                            "attributes": {
                                "name": "Example Movie 2024 1080p BluRay",
                                "folder": None,
                                "files": [
                                    {
                                        "name": "Example.Movie.2024.1080p.BluRay-GROUP.mkv",
                                        "size": 123,
                                    }
                                ],
                                "description": first_image + second_image,
                                "details_link": "https://aither.cc/torrents/12",
                            },
                        },
                        {"id": "13", "attributes": {"description": "https://example.com/image.png"}},
                    ],
                    "links": {
                        "next": "https://untrusted.invalid/api/torrents/filter?page=2&api_token=secret"
                    },
                },
                {
                    "data": [
                        {
                            "id": "14",
                            "attributes": {
                                "name": "Another Movie 2023 2160p BluRay",
                                "folder": "Another.Movie.2023.2160p.BluRay-GROUP",
                                "files": [
                                    {
                                        "name": "Another.Movie.2023.2160p.BluRay-GROUP/movie.mkv",
                                        "size": 456,
                                    },
                                    {
                                        "name": "Another.Movie.2023.2160p.BluRay-GROUP/sample.mkv",
                                        "size": 78,
                                    },
                                ],
                                "description": (
                                    "[URL=HTTPS://PTPIMG.ME/def456.jpg]"
                                    "[IMG width=1920]HTTPS://PTPIMG.ME/def456.jpg[/IMG][/URL]"
                                ),
                                "details_link": "https://elsewhere.invalid/torrents/14",
                            },
                        },
                        {
                            "id": "12",
                            "attributes": {"description": "https://ptpimg.me/duplicate.webp"},
                        },
                    ],
                    "links": {"next": None},
                },
            ]
        )
        site = Site("Aither", "https://aither.cc", "token")

        matches = list(iter_matches(session, site, "UploaderName"))

        self.assertEqual(
            matches,
            [
                Match(
                    "Aither",
                    "12",
                    "Example Movie 2024 1080p BluRay",
                    "https://aither.cc/torrents/12",
                    first_image + second_image,
                    None,
                    ("Example.Movie.2024.1080p.BluRay-GROUP.mkv",),
                ),
                Match(
                    "Aither",
                    "14",
                    "Another Movie 2023 2160p BluRay",
                    "https://aither.cc/torrents/14",
                    (
                        "[URL=HTTPS://PTPIMG.ME/def456.jpg]"
                        "[IMG width=1920]HTTPS://PTPIMG.ME/def456.jpg[/IMG][/URL]"
                    ),
                    "Another.Movie.2023.2160p.BluRay-GROUP",
                    (),
                ),
            ],
        )
        self.assertEqual(
            session.calls[0][1],
            {"description": "ptpimg", "uploader": "UploaderName", "perPage": "100"},
        )
        self.assertEqual(
            session.calls[1][1],
            {
                "description": "ptpimg",
                "uploader": "UploaderName",
                "perPage": "100",
                "page": "2",
            },
        )
        self.assertEqual({call[0] for call in session.calls}, {"https://aither.cc/api/torrents/filter"})

    def test_replaces_flags_and_only_queues_torrents_with_screenshots(self) -> None:
        bulgarian = "[img=20]https://ptpimg.me/un9dc6.png[/img]"
        linked_arabic = (
            "[url=https://ptpimg.me/5g8i9u.png#flag]"
            "[img=26x10]http://www.ptpimg.me/5g8i9u.png?version=1[/img][/url]"
        )
        best_effort_flags = (
            "[img=20]https://ptpimg.me/a9w539.png[/img] "
            "[img=20]https://ptpimg.me/g290wo.png[/img] "
            "[img=20]https://ptpimg.me/i9pt6k.png[/img] "
            "[img=20]https://ptpimg.me/zm816y.png[/img]"
        )
        screenshot = (
            "[url=https://ptpimg.me/shot.png]"
            "[img=350]https://ptpimg.me/shot.png[/img][/url]"
        )
        records = [
            {
                "id": torrent_id,
                "attributes": {"name": name, "description": description},
            }
            for torrent_id, name, description in [
                (
                    "15",
                    "Flags Only",
                    f"[b]Subtitles[/b]\n{bulgarian} {best_effort_flags}",
                ),
                (
                    "16",
                    "Mixed",
                    f"{linked_arabic}\n{bulgarian}\n{bulgarian}\n{screenshot}",
                ),
            ]
        ]
        session = FakeSession([{"data": records}])
        site = Site("Aither", "https://aither.cc", "token")

        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "results.json"
            save_matches(path, list(iter_matches(session, site, "UploaderName")))
            flags_only, mixed = json.loads(path.read_text(encoding="utf-8"))
            [group] = load_source_groups(path)

        self.assertEqual(flags_only["description_bbcode"], "")
        self.assertEqual(
            flags_only["description_with_unit3d_flags"],
            "[b]Subtitles[/b]\n[img=20]/img/flags/bg.png[/img] "
            "[img=20]/img/flags/gb.png[/img] "
            "[img=20]/img/flags/iq.png[/img] "
            "[img=20]/img/flags/af.png[/img] "
            "[img=20]/img/flags/am.png[/img]",
        )
        self.assertEqual(
            mixed["description_with_unit3d_flags"],
            "[url=/img/flags/ae.png][img=26x10]/img/flags/ae.png[/img][/url]\n"
            "[img=20]/img/flags/bg.png[/img]\n"
            f"[img=20]/img/flags/bg.png[/img]\n{screenshot}",
        )
        [source] = group["source_torrents"]
        self.assertEqual(source["torrent_id"], "16")
        self.assertEqual(source["description_bbcode"], screenshot)

    def test_ua_searches_one_flag_and_exports_all_replacements_only(self) -> None:
        english = "[img=25x10]http://www.ptpimg.me/ine2fd.png?version=1[/img]"
        bulgarian = "[img=20]https://ptpimg.me/un9dc6.png[/img]"
        screenshot = (
            "[url=https://ptpimg.me/shot.png]"
            "[img=350]https://ptpimg.me/shot.png[/img][/url]"
        )
        session = FakeSession(
            [
                {
                    "data": [
                        {
                            "id": "1",
                            "attributes": {
                                "name": "Mixed",
                                "description": f"{english}\r\n{bulgarian}\n\r{screenshot}",
                            },
                        },
                    ],
                    "links": {
                        "next": "https://aither.cc/api/torrents/filter?page=2&description=ptpimg"
                    },
                },
                {
                    "data": [
                        {
                            "id": "2",
                            "attributes": {
                                "name": "Other Flags",
                                "description": (
                                    f"[img]https://example.com/ine2fd.png[/img]\n{bulgarian}"
                                ),
                            },
                        },
                    ],
                },
            ]
        )

        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / "config.json"
            output = Path(directory) / "results.json"
            config.write_text(
                json.dumps(
                    [
                        {
                            "name": "Aither",
                            "url": "https://aither.cc",
                            "api_token": "test",
                        },
                        {
                            "name": "Second",
                            "url": "https://second.example",
                            "api_token": "second-test",
                        },
                    ]
                ),
                encoding="utf-8",
            )
            argv = [
                "unit3d_ptpimg_torrents.py",
                str(config),
                "--ua=English",
                "--site=aither",
                "-pages",
                "2",
                "--output",
                str(output),
            ]
            progress = StringIO()
            with (
                patch.object(sys, "argv", argv),
                patch("unit3d_ptpimg_torrents.requests.Session") as session_factory,
                patch("unit3d_ptpimg_torrents.sleep"),
                redirect_stderr(progress),
            ):
                session_factory.return_value.__enter__.return_value = session
                self.assertEqual(main(), 0)
                session_factory.assert_called_once()

            [result] = json.loads(output.read_text(encoding="utf-8"))
            bbcode_path = output.parent / result["updated_description_file"]
            self.assertEqual(bbcode_path.parent.name, "Aither")
            self.assertEqual(bbcode_path.name, "1.bbcode")
            bbcode_content = bbcode_path.read_bytes().decode("utf-8")
            self.assertEqual(load_source_groups(output), [])

        self.assertRegex(
            progress.getvalue(),
            r"(?s)\[1/1\] Aither.*ine2fd\.png.*page 1.*page 2.*2 total.*1 description",
        )
        self.assertEqual(
            [params for _, params, _ in session.calls],
            [
                {"description": "ine2fd.png", "perPage": "100"},
                {"description": "ine2fd.png", "perPage": "100", "page": "2"},
            ],
        )
        self.assertEqual(result["torrent_id"], "1")
        self.assertEqual(result["description_bbcode"], "")
        expected_description = (
            "[img=25x10]/img/flags/us.png[/img]\n"
            f"[img=20]/img/flags/bg.png[/img]\n{screenshot}"
        )
        self.assertEqual(result["description_with_unit3d_flags"], expected_description)
        self.assertEqual(bbcode_content, expected_description)

    def test_ua_all_uses_sql_and_exports_only_flag_fixes(self) -> None:
        english = "https://ptpimg.me/ine2fd.png"
        bulgarian = "https://ptpimg.me/un9dc6.png"
        screenshot = "[url=https://ptpimg.me/shot.png][img]https://ptpimg.me/shot.png[/img][/url]"
        entries = [
            {
                "id": torrent_id,
                "attributes": {
                    "name": f"Torrent {torrent_id}",
                    "description": description,
                },
            }
            for torrent_id, description in [
                ("1", f"[img]{english}[/img]\n{screenshot}"),
                ("2", screenshot),
                ("3", f"[img]{bulgarian}[/img]"),
            ]
        ]
        session = FakeSession(
            [
                {
                    "data": entries[:2],
                    "links": {
                        "next": "https://aither.cc/api/torrents/filter?cursor=next"
                    },
                },
                {"data": entries[2:]},
            ]
        )

        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "results.json"
            argv = ["collector", "config.json", "--ua=all", "--output", str(output)]
            with (
                patch.object(sys, "argv", argv),
                patch(
                    "unit3d_ptpimg_torrents.load_sites",
                    return_value=[Site("Aither", "https://aither.cc", "test")],
                ),
                patch(
                    "unit3d_ptpimg_torrents.requests.Session",
                    return_value=nullcontext(session),
                ),
                patch("unit3d_ptpimg_torrents.sleep"),
                redirect_stderr(StringIO()),
            ):
                self.assertEqual(main(), 0)
            first, second = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(load_source_groups(output), [])

        description_filter = session.calls[0][1]["description"]
        self.assertTrue(
            description_filter.startswith("/") and description_filter.endswith("/")
        )
        pattern = re.compile(description_filter[1:-1])
        self.assertIsNotNone(pattern.search(f"[img]{english}[/img]"))
        self.assertIsNotNone(pattern.search(f"[url={bulgarian}]Flag[/url]"))
        self.assertIsNone(pattern.search(screenshot))
        self.assertEqual(
            [params for _, params, _ in session.calls],
            [
                {"description": description_filter, "driver": "sql", "perPage": "100"},
                {
                    "description": description_filter,
                    "driver": "sql",
                    "perPage": "100",
                    "cursor": "next",
                },
            ],
        )
        self.assertEqual(
            first["description_with_unit3d_flags"],
            f"[img]/img/flags/us.png[/img]\n{screenshot}",
        )
        self.assertEqual(
            second["description_with_unit3d_flags"], "[img]/img/flags/bg.png[/img]"
        )

    def test_caps_pages_per_site_and_paces_requests_across_sites(self) -> None:
        now = 0.0
        request_times: list[float] = []

        def advance(seconds: float) -> None:
            nonlocal now
            now += seconds

        class TimedSession(FakeSession):
            def get(
                self, url: str, params: dict[str, str], timeout: float
            ) -> FakeResponse:
                request_times.append(now)
                response = super().get(url, params, timeout)
                advance(3.0 if len(request_times) == 1 else 0.5)
                return response

        pages = [
            {"data": [], "links": {"next": f"/api/torrents/filter?page={page}"}}
            for page in (2, 3)
        ]
        sites = [
            Site("First", "https://first.example", "test"),
            Site("Second", "https://second.example", "test"),
        ]
        sessions = [TimedSession(pages) for _ in sites]
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "results.json"
            argv = [
                "collector",
                "config.json",
                "--uploader=UploaderName",
                "-pages",
                "2",
                "--output",
                str(output),
            ]
            with (
                patch.object(sys, "argv", argv),
                patch("unit3d_ptpimg_torrents.load_sites", return_value=sites),
                patch("unit3d_ptpimg_torrents.monotonic", side_effect=lambda: now),
                patch("unit3d_ptpimg_torrents.sleep", side_effect=advance),
                patch(
                    "unit3d_ptpimg_torrents.requests.Session",
                    side_effect=[nullcontext(session) for session in sessions],
                ),
            ):
                self.assertEqual(main(), 0)

        self.assertEqual(request_times, [0.0, 3.0, 5.0, 7.0])
        for session in sessions:
            self.assertEqual(
                [params.get("page", "1") for _, params, _ in session.calls], ["1", "2"]
            )

    def test_uses_last_page_metadata_when_next_link_is_absent(self) -> None:
        self.assertEqual(
            next_page_params({"meta": {"current_page": 2, "last_page": 3}}),
            {"page": "3"},
        )
        self.assertIsNone(next_page_params({"meta": {"current_page": 3, "last_page": 3}}))

    def test_rejects_next_link_without_supported_pagination(self) -> None:
        with self.assertRaises(Unit3dError):
            next_page_params({"links": {"next": "https://aither.cc/api/torrents/filter?offset=100"}})

    def test_saves_json_with_full_image_bbcode(self) -> None:
        match = Match(
            "Aither",
            "12",
            "Example Movie 2024 1080p BluRay",
            "https://aither.cc/torrents/12",
            (
                "[url=https://ptpimg.me/abc123.png]"
                "[img=350]https://ptpimg.me/abc123.png[/img][/url]"
            ),
            None,
            ("Example.Movie.2024.1080p.BluRay-GROUP.mkv",),
        )
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "results.json"
            save_matches(output, [match])

            self.assertEqual(
                json.loads(output.read_text(encoding="utf-8")),
                [
                    {
                        "site": "Aither",
                        "torrent_id": "12",
                        "name": "Example Movie 2024 1080p BluRay",
                        "folder": None,
                        "file_names": ["Example.Movie.2024.1080p.BluRay-GROUP.mkv"],
                        "details_url": "https://aither.cc/torrents/12",
                        "description_bbcode": (
                            "[url=https://ptpimg.me/abc123.png]"
                            "[img=350]https://ptpimg.me/abc123.png[/img][/url]"
                        ),
                    }
                ],
            )


if __name__ == "__main__":
    unittest.main()
