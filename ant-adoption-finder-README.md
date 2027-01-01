# ANT Adoption Finder Plus

This README applies only to [`ant-adoption-finder.user.js`](./ant-adoption-finder.user.js), currently version `0.3.4`.

The userscript scans ANT adoption listings, builds a saved multi-page view, filters and sorts the collected rows, and searches enabled trackers using the ANT filename and any tracker-specific metadata they require. It can also send matching torrents to qui, monitor their progress, mark rows as Grabbed or Ignored, and optionally complete the ANT adoption flow.

## Requirements

- A userscript manager with the Greasemonkey/Tampermonkey `GM_*` APIs used by the script.
- An ANT account with two-factor authentication enabled, access to the adoption pages, and an ANT API key with the **Search** use for adoption scans.
- API credentials for any trackers you enable in Settings.
- A reachable qui endpoint and token for qui search, add, monitoring, or automatic-adoption features.
- Popups allowed for `anthelion.me` if you use **Open last scan** or automatic adoption pages.

The script runs on:

- `https://anthelion.me/torrents.php?type=adoption*`
- `https://anthelion.me/torrents.php?id=*`

## Replace the original script without losing settings

Use this method when replacing `ant-adoption-finder.user.js` and you want to retain its existing settings and cache.

1. Open your userscript manager's dashboard.
2. Open the installed script named **ANT - Adoption cross-seed finder** in its editor.
3. Do not delete or uninstall that installed script.
4. Click inside the source editor, select all of the old source, and replace it with the complete contents of [`ant-adoption-finder.user.js`](./ant-adoption-finder.user.js).
5. Save the same installed script entry, normally with `Ctrl+S` or the editor's Save command.
6. Confirm that its metadata header now shows version `0.3.4`.
7. Make sure only one enabled copy of **ANT - Adoption cross-seed finder** is installed.
8. Refresh the ANT adoption page and open **Settings** to verify the retained values.

Overwriting the existing installed entry is important. Installing this file as a second script can give it a separate userscript-storage area and can also make both copies modify the same ANT page.

The replacement is storage-compatible with the original script. It deliberately keeps:

- The same script name and namespace.
- The same GM_config ID: `ANTAdoptionFilenameCrossSeedConfig`.
- The same storage prefix: `ant-adoption-filename-cross-seed`.

Existing tracker credentials, qui settings, and completed adoption actions remain available when the source is replaced in place. Version `0.2.2` rebuilds ANT metadata, tracker match/miss indexes, and row-processing snapshots so earlier filename-only matches cannot bypass folder checks. Folder lookups are cached separately from single-file lookups and other folder layouts sharing the same video filename. A legacy maximum-size value stored in bytes is converted to GiB automatically when the new script starts. Legacy text exclusions and custom exclusion values are cleared automatically; configure the new media dropdowns after upgrading. Valid selections already stored in the new dropdown format are retained.

## Fresh installation

For an installation that does not need to inherit old userscript storage:

1. Create a new userscript in your userscript manager.
2. Replace the generated template with the complete contents of [`ant-adoption-finder.user.js`](./ant-adoption-finder.user.js).
3. Save and enable it.
4. Open an ANT adoption page.
5. Select **Settings**, enter your **ANT API key** (with Search access), enable the trackers you use, and enter their credentials.
6. Configure qui only if you want qui matching, torrent submission, monitoring, or automatic adoption.

Do not keep the original and Plus versions enabled together.

## Page layout

The normal ANT adoption pages intentionally show only:

- **Scan _N_ adoption pages**
- **Scan until bounty < _value_** (disabled until **Minimum bounty** is above `0`)
- **Open last scan**
- **Settings**

All filtering and row-processing controls are shown only on the saved filtered page, whose URL includes:

```text
ant_adoption_filtered=1
```

An example is:

```text
https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1
```

The Settings button works on both the normal listing and the filtered page. On wide screens, Settings has three columns: **Adoption scanning and filters**, **General**, and **Trackers**. General includes separate **Base qui settings** and **ANT qui** sections. The layout stacks on narrow screens.

## Scan and open a filtered page

1. Open `https://anthelion.me/torrents.php?type=adoption` and ensure **ANT API key** is set in **Settings** (requires an ANT key with the **Search** use and two-factor authentication enabled on ANT).
2. Select either **Scan _N_ adoption pages** or **Scan until bounty < _value_**. The second button uses the global **Minimum bounty** setting and is disabled while that setting is `0`.
3. The scan stays on the current listing. Its button displays progress while both scan buttons and **Open last scan** are disabled.
4. Scan requests query ANT's adoption search API (`GET /api.php?action=search&t=adoption&o=json&order=bounty&way=desc&limit=100&offset=...`) using your key in the `X-API-Key` header (never in URLs or saved scans). Each page fetches up to `100` results with offset pagination (`0`, `100`, `200`, ...). A fixed scan fetches up to the configured number of pages and stops early once all matching results are returned. A bounty-limited scan continues until the first row below **Minimum bounty**, then excludes that row and every lower-bounty row from the saved result. Both modes have a hard limit of 30 pages (up to 3,000 results). Requests are spaced by **API request interval in seconds**, including between consecutive scans in the same tab, and the scan button counts down while waiting. ANT's adoption API list can be up to 10 minutes old; row processing still fetches each torrent's fresh ANT detail page for live adoption availability, pending-adoption limit, current seeders, tracker last activity, and verified file-list/folder metadata.
5. Duplicate torrent rows are removed and the completed scan is saved in userscript storage (compatible with existing version 2 saved scans).
6. After the full scan is saved, **Open last scan** is enabled. Select it when you want to open the filtered results page.

The **Adoption filters** header reports the number of visible rows, total scanned rows, and visible rows with zero seeders. There is no separate scan-summary line. The separate progress bar reports row-processing progress.

**Open last scan** reopens the most recently saved result without rescanning. The button is disabled until a valid saved scan exists and remains disabled while a scan is running, so a partial scan cannot be opened. Use **Clear saved filtered scan** in Settings to remove it.

Version `0.2.0` uses saved-scan format version 2. Saved-scan keys from any other format version, malformed records, and records whose stored HTML does not match the stored torrent ID are deleted automatically. A stale filtered tab then falls back to the normal adoption listing controls instead of treating ANT page one as saved results. Run a new scan once after upgrading. Settings, Grabbed/Ignored/Broken actions, tracker lookup caches, and processing caches are not removed.

## Filter and sort the saved scan

The in-page **Adoption filters** panel is collapsed by default. Select its header to expand the bounty and size, row visibility, sorting, and media controls.

Changes made on the filtered page take effect immediately. The main release group filter saves automatically. Use **Save page settings globally** to save the other filters and sorting as defaults.

| Page control                          | Behavior                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Min bounty/GiB                        | Sets the bounty-per-GiB threshold. Rows at the minimum qualify when the estimated revival bonus is included.                                                    |
| Include estimated revival bonus       | Applies the bounty/GiB threshold to **Est. Orbs / GiB** and verifies the rate during processing.                                                                |
| Min bounty                            | Sets the minimum total bounty. `0` disables this threshold; otherwise rows below it can be hidden.                                                              |
| Min combined Orbs                     | Requires the saved adoption bounty plus the revival bonus to meet this amount. The script checks the total when it processes the row. `0` disables the minimum. |
| Max GiB                               | Sets the maximum torrent size in GiB. `0` disables the size limit.                                                                                              |
| Media filters                         | Multi-select filters for Source, Extension, Codec, Audio, Subtitles, Resolution, Language, and Release group.                                                   |
| Hide below min bounty/GiB             | Applies the rate threshold to the selected bounty/GiB basis.                                                                                                    |
| Hide below min bounty                 | Hides rows below Min bounty.                                                                                                                                    |
| Hide above maximum                    | Hides rows larger than Max GiB.                                                                                                                                 |
| Apply media filters                   | Applies the active media-category selections. Empty categories do not filter rows.                                                                              |
| Combine media filters                 | Requires every active Ignore category to match before excluding a row. Only-show categories are combined separately and must all match.                         |
| Exclusion groups                      | Add or remove groups of dropdown conditions. Match all categories within a group; a match in any group excludes the row.                                        |
| Hide ignored                          | Hides rows whose saved action is Ignored.                                                                                                                       |
| Hide Not enough Orbs rows             | Hides rows marked Not enough Orbs.                                                                                                                              |
| Hide Already adopted rows             | Hides rows marked Already adopted.                                                                                                                              |
| Grabbed filter                        | Shows all grabbed states, hides Grabbed rows, or shows only Grabbed rows. Show only overrides every other row filter.                                           |
| Skip/hide trumpable                   | Hides Trumpable rows and prevents them from being processed.                                                                                                    |
| Seeding filter                        | Shows all rows, seeding rows only, or non-seeding rows only.                                                                                                    |
| Skip torrents that now have seeders   | Skips rows whose ANT detail page reports at least one seeder during processing. Find this option under **Row visibility**.                                      |
| Stop processing at ANT adoption limit | Stops the run when ANT reports that your pending adoption limit has been reached. Find this option under **Row visibility**.                                    |
| Show per-row processing buttons       | Shows **Process this row** in the Action column. Find this option under **Row visibility**.                                                                     |
| Sort by / direction                   | Sorts by bounty/GiB, total bounty, size, torrent name, listing time, or original scan order in the selected direction. Scan order ignores the direction.        |
| Show all                              | Turns off the hide filters, including Apply media filters, and returns the grabbed and seeding filters to their all-row states. Media selections are retained.  |
| Save page settings globally           | Saves the current page filters and sorting as the defaults used by later scans and Settings.                                                                    |

Within a media category, any selected value can match. By default, a match in any Ignore category excludes a row, and every Only-show category must match. Enable **Combine media filters** to exclude a row only when every active Ignore category matches. Only-show categories still all have to match, independently of the Ignore group. For example, ignoring WEB and H265 in combined mode excludes WEB/H265 rows while retaining WEB/H264 and BluRay/H265 rows, provided they pass any Only-show categories. This option is off by default and is available in Settings and the in-page panel. **Show all** preserves it alongside the media selections. **Ignore selected** excludes matching rows, while **Only show selected** requires a match. With no selections, a category is Off and its mode selector is disabled. The Language dropdown starts with **Ignore all listed languages**, which selects every listed language and switches to Ignore selected. Unchecking it clears the language selections. These values match row metadata; shared labels such as Other are not restricted to a typed metadata field.

The **Extension** dropdown offers MKV, MP4, AVI, M2TS, MPG, MPEG, TS, VOB, ISO, and **None**. None matches rows without a listed video extension. Leaving Extension empty does not filter these rows; selecting Only show MKV excludes them, while selecting Only show MKV and None retains both. These choices also work in exclusion groups. A missing extension label does not by itself classify a torrent as a folder; processing reads the ANT detail page's file list and root directory.

The **Release group** dropdown lists groups from the entire scan and remembers groups from earlier scans. The scan page saves the main release group filter as you change it. In Settings, use **Save**. Release group choices inside exclusion groups follow the usual **Save page settings globally** workflow. **Reset release group selections** clears the choices and mode in that dropdown while keeping the remembered names available.

Use **Ignore selected**, **Only show selected**, or add release groups to an exclusion group. The filter matches the whole group name regardless of capitalization. It ignores trailing **Trumpable** and **Internal** labels and fields containing **Pollination** or **Double Seed**. Choose **No release group** for listings that end with the file extension or have no group listed. Existing saved scans work without a new scan.

Use **Add exclusion group** in Settings or the in-page panel for rules that mix independent exclusions with combinations. Every selected category within a group must match; matching any group excludes the row. Multiple values within one category are alternatives, and empty groups or categories do not exclude anything. **Remove group** deletes that group. **Apply media filters** controls these groups too, while **Combine media filters** affects only the original category filters. **Show all** preserves the groups while disabling their application; **Save page settings globally** saves them for later scans.

For `VHS OR Xvid OR (SD AND WEB)`, create three groups:

| Group | Selections                  |
| ----- | --------------------------- |
| 1     | Source: VHS                 |
| 2     | Codec: Xvid                 |
| 3     | Resolution: SD; Source: WEB |

Only-show selections remain separate and must all match. Existing Ignore selections also remain active: clear any broad WEB or SD Ignore selections in the original media filters if you want them excluded only by group 3. Existing filter settings are preserved when upgrading; no groups are enabled initially.

Alternatively, select **VHS** under the top-level Source Ignore filter and **Xvid** under the top-level Codec Ignore filter, then add one exclusion group containing **Source: WEB** and **Resolution: SD**. With **Apply media filters** enabled and no other active media categories, the Combine checkbox changes the result as follows:

| Combine media filters | Rows excluded                    |
| --------------------- | -------------------------------- |
| Checked               | `(VHS AND Xvid) OR (WEB AND SD)` |
| Unchecked             | `VHS OR Xvid OR (WEB AND SD)`    |

Leave **Combine media filters unchecked** to exclude all VHS and all Xvid independently. When checked, VHS without Xvid and Xvid without VHS remain visible unless they match the WEB+SD group or another filter. The exclusion group always requires both WEB and SD, regardless of the Combine checkbox.

Selections within a single dropdown are always alternatives. For example, selecting **HDDVD** and **VHS** in the top-level Source Ignore dropdown excludes either source. If Source is the only active top-level Ignore category, Combine makes no difference. Paired with the WEB+SD exclusion group, the rule is `HDDVD OR VHS OR (WEB AND SD)` in either checkbox state.

Filtered scans open sorted by **Bounty / GiB**, descending, unless you change the global defaults. On the saved filtered page, the **Torrent**, **Size**, **Bounty**, **Listing Time**, **Bounty / GiB**, and **Est. Orbs / GiB** headings sort the saved rows locally. Repeated clicks reverse the direction, and the sort controls and heading arrow stay in sync. Torrent uses natural name order. Listing Time sorts by the displayed age, such as `1 year, 3 weeks ago`, using the saved scan time as its reference. Listings without a readable age use the absolute date when available. Rows with missing sort values remain at the end. Normal ANT listing pages retain their native sorting links.

**Est. Orbs / GiB** adds the revival bonus calculated at scan time from the ANT adoption API's `lastactivity` timestamp to the adoption bounty, then divides by size. Seeded rows use a `0` revival bonus. A zero-seed row with `lastactivity: null` has had no seed seen since ANT's tracker records began in July 2025. Its exact last-seen date is unknown, so the bonus uses the minimum inactivity that implies (counted from the end of July 2025), and hovering the row explains this. If `lastactivity` is missing or malformed on a zero-seed row, the script does not fall back to **Listing Time** — the column shows a dash (`—`) and the filter uses the original bounty/GiB rate. Normal unsaved adoption pages and older saved scans that lack a stored bonus still estimate it from **Listing Time**.

Each row also has an Action selector:

- **Grabbed** records that the torrent has been obtained.
- **Ignored** records that it should not be acted on.
- **Broken** records that ANT metadata could not be resolved. Normal processing skips these rows, including when refreshing tracker caches. Each Broken row has a **Rescan metadata** button that performs a fresh ANT lookup without using cached metadata. A successful lookup clears Broken and makes the row available for normal processing; another failure leaves it Broken. Rescanning does not itself search trackers or submit torrents.
- **Not enough Orbs** records that the saved bounty plus the revival bonus fell below the processing minimum.
- **Already adopted** records that the torrent's ANT detail page no longer offers the adoption button and gives no pending-adoption limit notice.
- **—** clears the saved action.

Grabbed rows retain green tinting and Ignored rows retain gray tinting. The general highlighting option has been removed.

Actions are saved per ANT torrent and survive page refreshes and later scans. Select **Clear saved adoption actions** in Settings to clear every marker. Clear a row's **Not enough Orbs** or **Already adopted** action to check it again, including after lowering the Orbs minimum.

## Process adoption rows

On the filtered page, select **Search adoption rows** or **Process next _N_ adoption rows** to run a batch. To check a single torrent, enable **Show per-row processing buttons** under **Adoption filters → Row visibility**, then click **Process this row** in its **Action** column. The toggle starts off. Use **Save page settings globally** to keep your choice for future scans. The button uses the same tracker scope, cache rules, and current ANT checks as batch processing. You can also select a row that had seeders when the scan was saved. On Broken rows, use **Rescan metadata** first.

Batches start with visible rows that had zero seeders in the adoption scan. Cached completed rows and rows marked **Broken**, **Not enough Orbs**, or **Already adopted** are skipped before applying the batch limit. Trumpable rows are skipped when that option is enabled. M2TS rows are also skipped. ANT file metadata failures mark a row Broken. Failed or unreadable adoption checks can be retried.

**Stop processing at ANT adoption limit** is on by default. When ANT reports that your pending adoption limit has been reached, the run stops before processing that row. The row keeps its existing action and can be retried after a slot opens. Turn off the option under **Adoption filters → Row visibility** to keep running tracker and qui lookups while at the limit. The seeder and Orbs checks still apply.

For each eligible row, the script:

1. Fetches the current ANT detail page to verify the adoption button and seeder count, then checks the combined Orbs minimum and the combined rate filter when enabled. Rows that pass use cached matching metadata or read it from the same page.
2. Searches qui for strict filename matches and shows matching save paths when qui is configured.
3. Searches the enabled tracker scope using each tracker's supported fields. BHD receives only the exact ANT filename as `file_name`; HDB receives only the exact ANT filename as `file_in_torrent`.
4. Keeps the exact filename/file-list matches returned by those searches.
5. Displays matching tracker links, tracker icons, and seeder counts in the ANT row.
6. Applies automatic site-torrent selection and safe auto-ignore rules when enabled.
7. Caches the row result and processing status when caching is enabled.

For torrents with zero current seeders, the script estimates the revival bonus using **Tracker last activity**. It adds the highest qualifying tier to the saved adoption bounty.

| Time without a seeder | Revival bonus |
| --------------------- | ------------: |
| 30 days               |   62,500 Orbs |
| 90 days               |  125,000 Orbs |
| 180 days              |  250,000 Orbs |
| 1 year                |  500,000 Orbs |

If a torrent has seeders, its revival bonus is zero. Turn on **Skip torrents that now have seeders** to exclude it from processing even when its bounty meets the minimum. A row skipped for having seeders stays out of later batches in that tab. Turn off the option or reopen the scan to check it again.

When **Hide below minimum bounty/GiB** and **Include estimated revival bonus in minimum bounty/GiB** are both enabled, processing verifies the combined rate using current seeders and tracker last activity. A verified rate at or above the configured minimum qualifies, even when it differs from the estimate. A verified rate below the minimum saves **Not enough Orbs** for rows outside the **Grabbed** group. For Grabbed rows, the skip applies to the current tab.

For an ANT folder torrent, the candidate must contain the video files under the same root directory and relative paths. A standalone file with the same video filename is rejected. Candidates without enough file-path information to verify the folder are also rejected, including filename-only BHD/HDB results. Single-file ANT adoptions can still match videos inside source folders. When an ANT folder is submitted during the qui follow-up, its save path is the parent of the verified source root directory.

The progress display remains separate from the filter-panel header. **Cancel row processing** lets the current lookup finish, then stops before the next processing stage or row. A torrent already submitted to qui continues to be monitored.

The delay after a row skipped by ANT's availability, seeder, or Orbs check is 5 seconds. The normal row delay defaults to 60 seconds with a 30-second minimum. A Rows per button press value of `0` processes every uncached eligible visible row.

When **Process until adoption count reached** is enabled, the toolbar run button switches from **Process next X adoption rows** to **Process until adoption count reached**. Starting a batch run queries ANT's User API (`GET /api.php?action=user&method=getuserinfo&type=id&user=<ANT user ID>`) using your ANT API key (requiring **User** access) to read your current `Adoptions` count, ignores **Rows per button press**, and stops processing new rows as soon as your current adoptions plus in-progress submissions will reach **Target adoption count**. Failed qui additions, failed ANT follow-ups, failed automatic adoption-ready pages, and skipped rows no longer count toward the target so the run continues until enough live adoptions are in progress.

## qui operation

qui is optional. Without a configured qui endpoint and token, tracker searching and the Action selector still work.

### Manual qui controls

Tracker matches include a **+qui** control. The row's qui section can also submit the ANT torrent at a selected save path when a matching local torrent is found.

The script monitors other-site torrents submitted through these match controls. Before submission it checks recent torrents in qui. If qBittorrent returns a torrent ID, the monitor follows that hash directly. Otherwise it matches the new torrent using metadata, then polls by hash. A matching tracker and a pre-add snapshot allow up to five seconds of clock skew. Folder checks still verify the required files. When a monitored other-site torrent completes, the associated ANT row is marked Grabbed. A manually submitted tracker match is monitored, but the automatic ready-page workflow is reserved for matches selected by **Auto add best site torrent to qui**.

The batch progress panel also shows pending ANT follow-ups, recheck states and failures, even when the Grabbed filter hides the source row. Keep the filtered page open until monitoring finishes. Reloading it clears active monitors.

Other-site monitoring checks immediately, then starts with a 5-second interval. The interval increases by 5 seconds for each elapsed minute, up to once every 60 seconds. Successfully submitting a new other-site torrent resets that schedule; starting a row-processing run, selecting an existing monitored job, or a failed submission does not. Monitoring has no fixed 10-minute cutoff and continues while jobs remain pollable. This schedule is separate from ANT detail-page polling.

### Automatic site-torrent selection

When **Auto add best site torrent to qui** is enabled, row processing selects the matching tracker result with the highest seeder count that meets **Auto qui minimum seeders** and submits it to qui.

When **Auto-ignore rows with no eligible auto-qui match** is also enabled, the script marks a row Ignored only when:

- Auto-add is enabled.
- qui has a configured base URL and token.
- At least one tracker is in scope.
- Every tracker lookup completes successfully.
- No match exists, or no match meets the auto-add requirements.

Tracker or qui failures remain retryable and do not cause automatic ignoring.
Previously cached tracker results are re-evaluated against the current minimum-seeder setting when the row is processed again.

### Manual adoption mode

**Automatically trigger ANT adoption** is disabled by default.

In this mode, completion of an automatically added other-site torrent:

1. Marks the ANT row Grabbed.
2. Opens the matching ANT torrent page immediately.
3. Shows a large **READY FOR ADOPTION** banner.

The opened page does not poll qui, add the ANT torrent, or click the adoption control. Adoption remains manual.

### Automatic adoption mode

Enable **Automatically trigger ANT adoption** only when you want the script to submit the ANT torrent and operate ANT's adoption control automatically.

After an automatically added other-site torrent completes, the script:

1. Marks its ANT row Grabbed.
2. Runs the cross-seed follow-up. It inspects the completed source torrent's qBittorrent content path and file list, then submits the ANT torrent to qui at the matching file's containing directory. For a source folder containing the matching video, this is the folder itself rather than its parent save path, including when the folder also contains companion files such as `.idx` and `.sub`. The configured follow-up delay is the fallback deadline when a usable ANT item has not appeared first. Matching ANT items are found using the ANT tracker identity plus verified filename/file-list data; the torrent comment is not used.
3. Rechecks the ANT torrent before adoption:
   - downloads the ANT `.torrent` once using the signed-in ANT browser session, computes its info hash and sends those same bytes to qui;
   - adds the torrent to qui stopped without `skip_checking` (`paused` and `stopped` are both sent, for qBittorrent 4.x and 5.x) so a new torrent begins at `stoppedDL`/`pausedDL` below 100%;
   - once that hash appears in qui and any initial check finishes, stops it (this also covers a copy that was already in the client) and forces a recheck;
   - starts it (`start`, or `resume` on qBittorrent 4.x) only after observing `checkingUP` or `checkingDL` for that hash after the recheck request followed by a stopped state at 100%, or after a stopped `<100%` pre-recheck state transitions to `stoppedUP`/`pausedUP` at 100% following the recheck request. The initial `checkingResumeData` state does not count as file verification.
   - confirms the same hash is seeding or queued for upload. If it still reports stopped at 100% across three polls, the script retries start once. Automatic adoption still requires seeding.
4. Opens the matching ANT detail page when the follow-up ends, carrying the verified hash. Only one automatic-adoption detail page is handled at a time. Other completed jobs wait for the active page to finish or time out.
5. On the opened ANT page, polls qui every 10 seconds for up to 60 seconds until the torrent with that exact hash is both 100% complete and seeding. Other ANT torrents with the same files are ignored. A missing, downloading, or incomplete torrent keeps polling rather than ending the page workflow.
6. Clicks the matching **Reserve for adoption** control and accepts its confirmation prompt only when the rechecked ANT torrent is 100% complete and seeding.
7. Changes the red **READY FOR ADOPTION** banner to a green **ADOPTED** banner after the click succeeds. The green result requires both the stored terminal marker and a URL-side click-dispatch confirmation, survives ANT's post-adoption refresh, and then removes the temporary ready parameters from the page URL.

The recheck fails closed. The script does not start the torrent, the row shows **ANT follow-up failed**, and the opened page does not adopt automatically if any of these happen:

- the torrent does not appear in qui or finish its initial check within two minutes;
- a stop, recheck or start request fails, including qui refusing to stop a torrent that a transfer holds;
- the torrent reports `error` or `missingFiles`;
- the recheck finishes below 100%;
- neither `checkingUP` nor `checkingDL` is seen within two minutes of the recheck request;
- the recheck takes longer than two hours.

A rejected or unanswered stop request means the torrent may still be running, for example a copy that was already in the client. Check its state in your client after any failure.

qui serves a snapshot that can be about two seconds old, so a fast recheck on an existing 100% copy (or one that finishes below 100%) may not show a checking state and is treated as a failure. If you switch to manual mode during the follow-up, it sends no further requests and opens the page for manual adoption; check the torrent's state in your client. Keep the listing tab open until the follow-up finishes.

Each automatic page has a maximum handling window of two minutes so a stalled page cannot block later completed jobs indefinitely. A timeout leaves the page open for manual handling and releases the next queued job.

Transient adoption-flow storage reads are retried on the same 10-second cadence without consuming the page's one-time marker or clicking early. A confirmed ownership loss still stops automatic handling immediately.

## Settings reference

### Scan and filter defaults

| Setting                                |        Default | Meaning                                                                                                                                                             |
| -------------------------------------- | -------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ANT API key                            |          Empty | Anthelion API key with Search access for scans and User access for adoption target mode (requires 2FA on ANT). Sent via `X-API-Key` and hidden when Settings opens. |
| ANT user ID                            |          Empty | Numeric Anthelion user ID used with the User API to read your current `Adoptions` count when adoption target mode is enabled.                                       |
| Adoption pages to scan                 |           `10` | Maximum number of 100-result adoption API pages fetched by the fixed scan using offset pagination; maximum `30` (up to 3,000 results).                              |
| API request interval in seconds        |            `3` | Seconds between adoption API requests; minimum `2`. Each key can make up to 5 requests every 10 seconds.                                                            |
| Minimum bounty per GiB                 |       `200000` | Default bounty/GiB threshold.                                                                                                                                       |
| Include estimated revival bonus        |       Disabled | Uses the combined Orbs/GiB rate (from API `lastactivity` on scans) for the minimum filter and verifies live activity during processing.                             |
| Minimum bounty                         |            `0` | Default total-bounty threshold. Values above `0` also enable the bounty-limited scan button.                                                                        |
| Minimum combined Orbs                  |            `0` | Minimum bounty plus revival bonus during processing. Zero disables the minimum.                                                                                     |
| Maximum size in GiB                    |            `0` | Default maximum size; `0` means unlimited.                                                                                                                          |
| Media filters                          |          Empty | Multi-select Source, Extension, Codec, Audio, Subtitles, Resolution, Language and Release group. Supports Ignore selected or Only show selected.                    |
| Hide rows below the bounty/GiB minimum |        Enabled | Applies the minimum bounty/GiB filter by default.                                                                                                                   |
| Hide rows below the minimum bounty     |        Enabled | Applies Min bounty when it is greater than zero.                                                                                                                    |
| Hide rows above the maximum size       |        Enabled | Applies Max GiB when it is greater than zero.                                                                                                                       |
| Apply media filters                    |       Disabled | Applies selected media filters; empty categories remain inactive.                                                                                                   |
| Combine media filters                  |       Disabled | Excludes only when all active Ignore categories match; all Only-show categories must still match.                                                                   |
| Exclusion groups                       |          Empty | Excludes a row matching all selected categories in any group. Independent of Combine media filters.                                                                 |
| Hide Ignored rows                      |       Disabled | Hides saved Ignored actions by default.                                                                                                                             |
| Hide Grabbed rows                      |       Disabled | Hides saved Grabbed actions by default.                                                                                                                             |
| Hide Not enough Orbs rows              |       Disabled | Hides saved Not enough Orbs actions by default.                                                                                                                     |
| Hide Already adopted rows              |       Disabled | Hides saved Already adopted actions by default.                                                                                                                     |
| Show only Grabbed rows                 |       Disabled | Shows Grabbed rows irrespective of all other filters when enabled.                                                                                                  |
| Default sort field                     | `Bounty / GiB` | Initial filtered-page sort. Also supports Est. Orbs / GiB, Bounty, Size, Torrent, Listing Time, and Scan order.                                                     |
| Default sort direction                 |   `Descending` | Initial ascending or descending order.                                                                                                                              |
| Seeding filter                         |       All rows | Default seeding-state filter.                                                                                                                                       |
| Skip Trumpable rows                    |        Enabled | Hides and skips Trumpable rows.                                                                                                                                     |
| Skip torrents that now have seeders    |       Disabled | Skips torrents with one or more seeders on their current detail page.                                                                                               |
| Stop processing at ANT adoption limit  |        Enabled | Stops before processing a row when ANT reports your pending adoption limit.                                                                                         |
| Show per-row processing buttons        |       Disabled | Shows **Process this row** in the Action column on saved scans.                                                                                                     |

### Processing and cache

| Setting                              |              Default | Meaning                                                                                                                                                            |
| ------------------------------------ | -------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Delay between rows in seconds        |                 `60` | Normal row delay with a minimum of 30 seconds. A row skipped after the ANT check uses a five-second delay.                                                         |
| Rows per button press                |                  `0` | `0` means all uncached eligible visible rows. Ignored when Process until adoption count reached is enabled.                                                        |
| Process until adoption count reached |             Disabled | Checks your ANT `Adoptions` count via the User API and stops processing rows once current adoptions plus in-progress submissions will reach Target adoption count. |
| Target adoption count                |                  `0` | Total ANT `Adoptions` count to reach when Process until adoption count reached is enabled.                                                                         |
| Cache all lookup results             |              Enabled | Stores ANT metadata, tracker and qui results, row completion data, and tracker icon data.                                                                          |
| Load cache status on page load       |             Disabled | Restores cached processing detail after the initial render. Rows with saved actions still show their status when this is off.                                      |
| Tracker processing scope             | All enabled trackers | Restricts a run to one tracker when needed.                                                                                                                        |
| Refresh scoped tracker cache         |             Disabled | Rechecks the current tracker scope during this page session.                                                                                                       |
| Debug logging                        |             Disabled | Enables all script console logging: lifecycle timings, warnings, errors, and capped request, matching, cache, and qui details.                                     |

**Clean site lookup cache** removes tracker/qui lookup and row-completion caches. **Clean ANT cache** removes cached ANT detail metadata and legacy filename data. The saved actions and saved multi-page scan have separate controls.

On the first filtered-page load when the row-cache migration has not yet completed, the script performs one verified cache migration. It creates the per-row processing snapshots used by page restoration, recovers a missing Grabbed action when a completed ANT submission proves the row was handled, verifies every written snapshot, and only then removes obsolete cache-format entries. A failed migration keeps its source entries and retries on the next filtered-page load. Later page loads read those snapshots directly. When a snapshot is missing, the script can display validated tracker matches from the lookup indexes without creating a completion marker or marking the row Grabbed or Ignored.

### qui

| Setting                                          |  Default | Meaning                                                                                                                          |
| ------------------------------------------------ | -------: | -------------------------------------------------------------------------------------------------------------------------------- |
| qui Base URL                                     |    Empty | Accepts a direct `/api/v2`, `/proxy/<token>`, or compatible base qui URL.                                                        |
| qui Token                                        |    Empty | Token used by the configured qui endpoint.                                                                                       |
| Default qui save path                            |    Empty | Save path for submitted site torrents and fallback ANT submissions.                                                              |
| Site qui categories/tags                         |    Empty | Metadata applied to other-site submissions.                                                                                      |
| qui instance_id                                  |    Empty | Optional client instance selector.                                                                                               |
| qui search result limit                          |    `300` | Maximum result count inspected during searches.                                                                                  |
| ANT qui categories/tags                          |    Empty | Metadata for ANT submissions; falls back to the site values.                                                                     |
| ANT qui skip checking                            |  Enabled | Sends the skip-recheck option only for manual ANT submissions; automatic follow-ups always verify files without `skip_checking`. |
| qui cross-seed follow-up delay seconds           |     `60` | Maximum wait before the automatic follow-up falls back to submitting the ANT torrent.                                            |
| Auto add best site torrent to qui                | Disabled | Automatically selects and submits the highest-seeded eligible match.                                                             |
| Auto qui minimum seeders                         |      `1` | Minimum seeders required for automatic site-torrent selection.                                                                   |
| Auto-ignore rows with no eligible auto-qui match | Disabled | Saves safe, fully searched no-match/ineligible rows as Ignored.                                                                  |
| Automatically trigger ANT adoption               | Disabled | Enables serialized ANT submission, qui polling, confirmation, and adoption clicking.                                             |

### Trackers

All trackers are disabled by default. Enable only the trackers you use and provide the credentials requested beside each tracker.

Supported tracker scopes are:

```text
PTP, BHD, HDB, A4K, Aither, BLU, CBR, DP, DT, FRIKI, HHD, HUNO,
IHD, ITT, LCD, LDU, LST, LT, LUME, OE, OTW, PT, PTT, RAS, RF, RMC,
SAM, SHRI, SP, STC, TIK, TLZ, TOS, TTR, ULCX, UTP, YOINK, YUS
```

Credential values are stored by the userscript manager. Treat exported userscript data as sensitive.

## Saved data and refresh behavior

The script stores several kinds of data independently:

- Main settings and tracker credentials.
- ANT metadata and filename cache.
- Tracker and qui lookup results.
- Per-row processing snapshots, including rendered match information.
- Per-torrent adoption actions.
- The most recent multi-page filtered scan.
- Tracker favicons converted to Base64 data URLs.
- Short-lived automatic-adoption coordination records.

Refreshing the filtered page reconstructs it from the saved scan, reapplies the global filter defaults, and restores saved actions. The scan stores derived filter metadata, and the first render inserts only rows that match the current filters. Rows excluded by those filters stay in memory. When a page setting is loosened, only deferred rows that now pass every filter are inserted; **Show all** inserts all remaining rows. Cached processing UI is restored in one direct snapshot pass, including for rows revealed later, without timer-throttled chunk waits. With caching enabled, the page restores status for rows with saved actions automatically. Enable **Load cache status on page load** to restore processing detail for every visible row that has a snapshot. When a snapshot is missing, available indexed tracker matches can still be displayed under the same page-load restoration rules.

When **Debug logging** is enabled, the script also writes lifecycle timing messages to the browser console. These report saved-scan decoding, stored-row validation, visible-row HTML parsing, row restoration, decoration, sorting, filtering, initial rendering, and deferred cache restoration. Every message includes an ISO timestamp, time since filtered-page initialization, time since the previous lifecycle message, and a sequence number. The `adoption filter update presented` message is emitted after two animation frames, so its duration includes browser layout and paint work that synchronous filtering measurements cannot see.

The main release group filter is saved as you change it. Use **Save page settings globally** to keep other page filter edits for later scans.

## Troubleshooting

### Adoption scanning or ANT metadata lookup returns HTTP 401/403/429

Adoption scans use ANT's JSON API (`/api.php?action=search&t=adoption&o=json`) through the page's same-origin browser session with a 30-second request timeout and your **ANT API key** in the `X-API-Key` header. Fresh torrent detail-page checks and metadata lookups still read ANT torrent pages through the browser session.

- For **HTTP 401/403 on adoption scans**, verify that **ANT API key** is set in Settings, the key is valid and has the **Search** use enabled, and your ANT account has two-factor authentication enabled and is not locked.
- For **HTTP 429 on adoption scans**, ANT's API allows each key 5 requests every 10 seconds. The script waits for the `Retry-After` time (10 seconds if the header is missing or unreadable) and retries up to three times. If ANT asks for more than 60 seconds, the scan stops and reports how long to wait. If limits persist, increase **API request interval in seconds** and check whether another tab or tool is using the same key.
- For **HTTP 401/403 on ANT torrent detail pages**, open ANT in the same browser, sign in or complete any security check, then retry. On Brave, temporarily disabling Shields for `anthelion.me` and reloading can help identify whether site protection settings are involved.

Failed scans preserve the previous saved scan, and the ANT scan API key is never written into saved scans, URLs, or debug logs.

### Only scan and settings controls appear on the normal adoption page

That is expected. The two scan buttons, Open last scan, and Settings are the only controls on normal adoption listings. Open or create a filtered scan to see filter, progress, action, and row-processing controls.

### Open last scan is disabled

No valid saved scan exists, or a scan is still running. Wait for the scan to finish or run a scan first.

### Processing reports fewer rows than are present in the scan

Batch processing starts with visible zero-seed rows. Trumpable rows are skipped when the skip option is enabled. M2TS, cached-complete, and otherwise ineligible rows are also skipped. Hidden rows do not count against Rows per button press.

### Missing credentials or cached results

With caching enabled, an unconfigured qui endpoint or an enabled tracker with missing credentials does not block available cached tracker results or repeatedly queue a row whose available lookups are already cached. Cached tracker matches remain displayable even when that tracker cannot currently be queried. Enable **Load cache status on page load** to restore results for ordinary visible rows without starting processing.

Configured qui lookup failures remain retryable. Correcting a tracker configuration makes its uncached lookup eligible again. Older filename-only caches resolve ANT metadata before a metadata-dependent tracker can be skipped. Unavailable trackers do not authorize automatic Ignored status.

### Cancellation is not immediate

Cancellation lets the current lookup finish, including tracker searches started together. The run then stops before the next stage.

### Max GiB looks like a byte value after upgrading

Refresh the ANT page and reopen Settings. Values large enough to be a legacy byte count are converted to GiB and written back automatically.

### Automatic adoption does not click the button

Check that:

- **Auto add best site torrent to qui** selected the original other-site torrent.
- **Automatically trigger ANT adoption** is enabled.
- The qui base URL and token are valid.
- The row's follow-up status reads **ANT rechecked at 100% and started**. Any other status means the recheck did not verify the torrent; check it in qui, then adopt manually.
- The matching ANT torrent reaches 100% completion and a seeding state during the polling window.
- The opened ANT page contains the expected adoption control for the matching torrent ID.

If automatic handling times out or cannot verify the torrent, the page remains open for manual adoption.
