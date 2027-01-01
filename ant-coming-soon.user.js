// ==UserScript==
// @name         ANT - Coming Soon
// @namespace    https://github.com/Audionut/add-trackers
// @version      1.0.0
// @description  Upcoming theatrical and digital movie releases on Anthelion, with optional ANT availability checks and Radarr integration.
// @author       Audionut
// @match        https://anthelion.me/*
// @icon         https://anthelion.me/favicon.ico
// @downloadURL  https://github.com/Audionut/add-trackers/raw/main/ant-coming-soon.user.js
// @updateURL    https://github.com/Audionut/add-trackers/raw/main/ant-coming-soon.user.js
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_listValues
// @grant        GM_deleteValue
// @run-at       document-start
// @connect      caching.graphql.imdb.com
// @connect      www.dvdsreleasedates.com
// @connect      *
// ==/UserScript==

(function () {
  'use strict';

  const isUpcomingPage =
    location.pathname === '/torrents.php' &&
    new URLSearchParams(location.search).get('upcoming') === '1';
  const initialStyle = isUpcomingPage ? document.createElement('style') : null;
  const initialLoading = isUpcomingPage ? document.createElement('div') : null;
  if (initialStyle) {
    initialStyle.textContent = `
      #content { visibility: hidden !important; }
      #ant-upcoming-loading {
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        z-index: 1000; display: flex; align-items: center; gap: 12px;
        box-sizing: border-box; max-width: calc(100vw - 32px); padding: 18px 24px;
        border-radius: 8px; background: #222; color: #eee; border: 1px solid #444;
        font: 14px/1.5 system-ui, sans-serif;
      }
      #ant-upcoming-loading::before {
        content: ''; width: 20px; height: 20px; flex-shrink: 0;
        border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%;
        animation: ant-upcoming-loading-spin 0.8s linear infinite;
      }
      @keyframes ant-upcoming-loading-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) {
        #ant-upcoming-loading::before { animation: none; }
      }
    `;
    (document.head || document.documentElement).append(initialStyle);
    initialLoading.id = 'ant-upcoming-loading';
    initialLoading.setAttribute('role', 'status');
    initialLoading.setAttribute('aria-live', 'polite');
    initialLoading.textContent = 'Loading upcoming releases…';
    document.documentElement.append(initialLoading);
  }

  const ROOT_ID = 'ant-upcoming';
  const CACHE_KEY = 'ant-upcoming-cache-v1';
  const SETTINGS_KEY = 'ant-upcoming-settings';
  const CACHE_TTL = 24 * 60 * 60 * 1000;
  const RELEASE_CACHE_RETENTION = 30 * 24 * 60 * 60 * 1000;
  const releaseRequests = new Map();
  const CARD_PAGE_SIZE = 24;
  const API_KEY_STORAGE = 'ant-upcoming-api-key';
  const TORRENT_CACHE_KEY = 'ant-upcoming-torrents-v1';
  const TORRENT_REQUEST_KEY = 'ant-upcoming-last-api-request';
  const TORRENT_CACHE_TTL = 2 * 60 * 1000;
  const TORRENT_CHECK_LIMIT = 5;
  const TORRENT_STOPPED_NOTICE =
    'Site updates have stopped after 5 checks. Use Refresh to check again.';
  let torrentChecks = 0;
  const TORRENT_HISTORY_TTL = 14 * 24 * 60 * 60 * 1000;
  const TORRENT_REQUEST_INTERVAL = 2500;
  const ANT_API_LIMIT = 100;
  const ARR_SETTINGS_KEY = 'ant-upcoming-arr-servers-v1';
  const ARR_CACHE_PREFIX = 'ant-upcoming-arr-cache-v1:';
  const ARR_LIBRARY_TTL = 10 * 60 * 1000;
  const ARR_OPTIONS_TTL = 24 * 60 * 60 * 1000;
  const arrRequests = new Map();
  const arrAdds = new Map();
  const DVD_ORIGIN = 'https://www.dvdsreleasedates.com';
  const POSTER_PLACEHOLDER =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="147" height="220" viewBox="0 0 147 220">' +
        '<rect width="147" height="220" fill="#1c1f24"/>' +
        '<text x="73.5" y="114" fill="#6f7785" font-family="sans-serif" font-size="13" text-anchor="middle">No Poster</text>' +
        '</svg>'
    );
  const RELEASE_VIEWS = {
    theatrical: { label: 'Theatrical', modes: ['theatrical'] },
    digital: { label: 'Digital (US)', modes: ['digital'] },
    movies: { label: 'Theatrical + digital (US)', modes: ['theatrical', 'digital'] }
  };
  const COUNTRIES = (
    'AF AL AS AI AR AM AU AT BD BB BY BE BJ BM BR KH CM CA CF CL CN CC CO CR HR CU CW CY CZ ' +
    'DK DM DO EC EG GQ EE FI FR GF GA GM GE DE GH GR GN GW HK HU IS IN ID IR IE IL IT JP ' +
    'KZ KW LV LB LR LY LT LU MO MY MV MH MX ME MM NP NL NZ NI NG NO PK PY PE PH PL PT ' +
    'PR QA RO RU SA RS SG SK SI ZA KR ES LK SE CH TW TH TR UA AE GB US UY VE VN'
  ).split(' ');
  const IMDB_LANGUAGES = {
    'en-US': 'English',
    'fr-CA': 'Français (Canada)',
    'fr-FR': 'Français (France)',
    'de-DE': 'Deutsch',
    'hi-IN': 'हिन्दी',
    'it-IT': 'Italiano',
    'pt-BR': 'Português (Brasil)',
    'es-MX': 'Español (México)',
    'es-ES': 'Español (España)'
  };

  const TITLE_FIELDS = `
    id
    titleText { text }
    primaryImage { url }
    plot { plotText { plainText } }
    genres { genres { text } }
    principalCredits {
      category { id }
      credits { name { id nameText { text } } }
    }
    ratingsSummary { aggregateRating voteCount }
  `;
  const RELEASE_FIELDS = `
    edges { node { year month day country { id } isWideRelease attributes { id text } } }
    pageInfo { endCursor hasNextPage }
  `;
  const COMING_SOON_QUERY = `
    query Unit3dUpcoming($type: ComingSoonType!, $after: ID, $region: String!, $countries: [ID!]!, $from: Date!, $to: Date!, $includeSeries: Boolean! = false) {
      comingSoon(
        comingSoonType: $type, first: 100, after: $after, regionOverride: $region,
        disablePopularityFilter: true, releasingOnOrAfter: $from, releasingOnOrBefore: $to,
        sort: [{ sortBy: RELEASE_DATE, sortOrder: ASC }]
      ) {
        edges { node {
          ${TITLE_FIELDS}
          series @include(if: $includeSeries) {
            displayableEpisodeNumber { displayableSeason { season } episodeNumber { episodeNumber } }
            series { id titleText { text } primaryImage { url } }
          }
          releaseDates(first: 100, filter: { countries: $countries }) { ${RELEASE_FIELDS} }
        } }
        pageInfo { endCursor hasNextPage }
      }
    }
  `;
  const RELEASE_DATES_QUERY = `
    query Unit3dUpcomingReleaseDates($id: ID!, $after: ID, $countries: [ID!]!) {
      title(id: $id) {
        releaseDates(first: 100, after: $after, filter: { countries: $countries }) { ${RELEASE_FIELDS} }
      }
    }
  `;
  const TITLES_QUERY = `
    query Unit3dUpcomingTitles($ids: [ID!]!) { titles(ids: $ids) { ${TITLE_FIELDS} } }
  `;

  function withLock(name, callback) {
    if (typeof navigator?.locks?.request === 'function') {
      return navigator.locks.request(name, callback);
    }
    return Promise.resolve().then(callback);
  }

  function requestText(url, { method = 'GET', headers = {}, data, anonymous, redirect } = {}) {
    let request;
    let deadline;
    return new Promise((resolve, reject) => {
      if (anonymous || redirect)
        deadline = setTimeout(() => {
          reject(new Error('Request timed out.'));
          request?.abort();
        }, 30000);
      request = GM_xmlhttpRequest({
        url,
        method,
        headers,
        data,
        ...(anonymous ? { anonymous } : {}),
        ...(redirect ? { redirect } : {}),
        timeout: 30000,
        onerror: () =>
          reject(
            new Error('Request failed. Check your connection and userscript host permissions.')
          ),
        ontimeout: () => reject(new Error('Request timed out.')),
        onabort: () => reject(new Error('Request was cancelled.')),
        onload(response) {
          if (response.status < 200 || response.status >= 300) {
            reject(
              Object.assign(new Error(`HTTP ${response.status}`), { status: response.status })
            );
          } else if (new Blob([response.responseText || '']).size > 32 * 1024 * 1024) {
            reject(new Error('Response exceeds 32 MiB.'));
          } else {
            resolve(response.responseText);
          }
        }
      });
    }).finally(() => clearTimeout(deadline));
  }

  async function sha256(value) {
    return [
      ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
    ]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  async function imdbGraphqlRequest(query, variables = {}, country = 'US', language = 'en-US') {
    const endpoint = 'https://caching.graphql.imdb.com/';
    const operationName = query.match(/\bquery\s+([_A-Za-z][_0-9A-Za-z]*)\s*(?:\(|\{)/)?.[1];
    if (!operationName) throw new Error('IMDb GraphQL query requires a named operation');
    const hash = await sha256(query);
    const extensions = { persistedQuery: { sha256Hash: hash, version: 1 } };
    const headers = {
      Accept: 'application/graphql+json, application/json',
      'Content-Type': 'application/json',
      Origin: 'https://www.imdb.com',
      'X-Imdb-Client-Name': 'imdb-web-next-localized',
      'X-Imdb-User-Country': country,
      'X-Imdb-User-Language': language
    };
    const params = new URLSearchParams({
      extensions: JSON.stringify(extensions),
      operationName,
      variables: JSON.stringify(variables)
    });
    let response = JSON.parse(await requestText(`${endpoint}?${params}`, { headers }));
    if (
      response.errors?.some(
        (error) =>
          error.extensions?.code === 'PERSISTED_QUERY_NOT_FOUND' ||
          error.message === 'PersistedQueryNotFound'
      )
    ) {
      response = JSON.parse(
        await requestText(endpoint, {
          method: 'POST',
          headers,
          data: JSON.stringify({ extensions, operationName, query, variables })
        })
      );
    }
    if (response.errors?.length) {
      throw new Error(`IMDb: ${response.errors.map((error) => error.message).join('; ')}`);
    }
    if (!response.data) throw new Error('IMDb returned no release data.');
    return response.data;
  }

  function dateValue({ year, month, day } = {}) {
    if (![year, month, day].every(Number.isInteger)) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
      return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function monthRange(month) {
    const year = month.getFullYear();
    const number = month.getMonth() + 1;
    return {
      from: dateValue({ year, month: number, day: 1 }),
      to: dateValue({ year, month: number, day: new Date(year, number, 0).getDate() })
    };
  }

  function shiftMonth(month, offset) {
    const [year, number] = month.split('-').map(Number);
    return monthRange(new Date(year, number - 1 + offset, 1)).from.slice(0, 7);
  }

  function calendarMonths(selected, today = new Date()) {
    const current = monthRange(today).from.slice(0, 7);
    const first = [shiftMonth(current, -1), selected].sort()[0];
    const last = [shiftMonth(current, 6), selected].sort()[1];
    const months = [];
    for (let month = first; month <= last; month = shiftMonth(month, 1)) months.push(month);
    return months;
  }

  function releaseKind(release) {
    const attributes = (release.attributes || [])
      .map((attribute) => attribute.text || '')
      .join(' ');
    // A Digital Film Festival is not a consumer digital release.
    if (/\bfestival\b/i.test(attributes)) return null;
    if (/\b(internet|digital|streaming|vod)\b|video.on.demand/i.test(attributes)) return 'digital';
    if (/\b(video|dvd|blu[ -]?ray|tv|television)\b/i.test(attributes)) return null;
    return release.isWideRelease ? 'theatrical' : null;
  }

  function normalizeTitle(node) {
    const credits = (category) =>
      (node.principalCredits || [])
        .filter((credit) => category.test(credit.category?.id || ''))
        .flatMap((credit) => credit.credits || [])
        .map((credit) => ({ id: credit.name?.id, name: credit.name?.nameText?.text }))
        .filter((credit) => credit.name);
    return {
      imdbId: node.id,
      title: node.titleText?.text || node.id,
      image: node.primaryImage?.url || '',
      plot: node.plot?.plotText?.plainText || '',
      genres: (node.genres?.genres || []).map((genre) => genre.text),
      cast: credits(/^cast$/),
      directors: credits(/^directors?$/),
      rating: node.ratingsSummary?.aggregateRating,
      votes: node.ratingsSummary?.voteCount
    };
  }

  function collectReleases(node, dates, { mode, country, from, to }) {
    if (!/^tt\d+$/.test(node.id)) return [];
    const releases = dates.flatMap((release) => {
      const date = dateValue(release);
      const kind = releaseKind(release);
      if (!date || release.country?.id !== country || !RELEASE_VIEWS[mode].modes.includes(kind))
        return [];
      return [{ ...normalizeTitle(node), date, mode: kind, country, source: 'IMDb' }];
    });
    return sortReleases(releases).filter((release) => release.date >= from && release.date <= to);
  }

  function nextCursor(connection, seen) {
    if (
      !Array.isArray(connection?.edges) ||
      typeof connection.pageInfo?.hasNextPage !== 'boolean'
    ) {
      throw new Error('IMDb returned an incomplete release page. Try Refresh.');
    }
    if (!connection.pageInfo.hasNextPage) return null;
    const cursor = connection.pageInfo.endCursor;
    if (!cursor || seen.has(cursor) || seen.size >= 200) {
      throw new Error('IMDb release pagination did not finish. Try Refresh.');
    }
    seen.add(cursor);
    return cursor;
  }

  async function fetchComingSoon(options, onProgress) {
    const releases = [];
    const seenTitles = new Set();
    const cursors = new Set();
    let after = null;
    do {
      const data = await imdbGraphqlRequest(
        COMING_SOON_QUERY,
        {
          type: 'MOVIE',
          includeSeries: false,
          after,
          region: options.country,
          countries: [options.country],
          from: options.from,
          to: options.to
        },
        options.titleCountry || options.country,
        options.language
      );
      const connection = data.comingSoon;
      after = nextCursor(connection, cursors);
      for (const { node } of connection.edges) {
        if (!node || seenTitles.has(node.id)) continue;
        seenTitles.add(node.id);
        let dates = node.releaseDates;
        const titleDates = [];
        const dateCursors = new Set();
        let dateCursor;
        do {
          dateCursor = nextCursor(dates, dateCursors);
          titleDates.push(...dates.edges.map((edge) => edge.node));
          if (dateCursor) {
            const result = await imdbGraphqlRequest(
              RELEASE_DATES_QUERY,
              {
                id: node.id,
                after: dateCursor,
                countries: [options.country]
              },
              options.titleCountry || options.country,
              options.language
            );
            dates = result.title?.releaseDates;
          }
        } while (dateCursor);
        releases.push(...collectReleases(node, titleDates, options));
      }
      onProgress(`Loading IMDb movie releases… ${seenTitles.size} titles checked.`);
    } while (after);
    return { releases, notices: [] };
  }

  function parseDigitalSchedule(html, from, to) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (!doc.querySelector('.fieldtable, .fieldtable-inner'))
      throw new Error('The digital release calendar could not be read.');
    const releases = [];
    for (const cell of doc.querySelectorAll('.dvdcell')) {
      const dateCell = cell.closest('.fieldtable-inner')?.querySelector('.reldate');
      const dateText = dateCell?.textContent.match(/\b([A-Z][a-z]+)\s+(\d{1,2}),\s+(\d{4})\b/);
      if (!dateText) continue;
      const month =
        [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December'
        ].indexOf(dateText[1]) + 1;
      const date = dateValue({ year: Number(dateText[3]), month, day: Number(dateText[2]) });
      const imdbId = cell
        .querySelector('a[href*="imdb.com/title/tt"]')
        ?.getAttribute('href')
        ?.match(/\/title\/(tt\d+)(?:\/|\?|$)/)?.[1];
      const titleLink = [...cell.querySelectorAll('a[href^="/movies/"]')].find((link) =>
        link.textContent.trim()
      );
      if (!date || date < from || date > to || !imdbId || !titleLink) continue;
      releases.push({
        imdbId,
        date,
        title: titleLink.textContent.trim(),
        image: new URL(
          cell.querySelector('img')?.getAttribute('src') || '/images/no-poster.png',
          DVD_ORIGIN
        ).href,
        mode: 'digital',
        country: 'US',
        source: 'DVD Release Dates'
      });
    }
    return releases;
  }

  async function fetchDigitalSchedule(options, onProgress) {
    const [year, month] = options.from.split('-');
    onProgress(`Loading digital releases… ${year}-${month}.`);
    const html = await requestText(`${DVD_ORIGIN}/digital-releases/${year}/${Number(month)}/`);
    const releases = parseDigitalSchedule(html, options.from, options.to);
    const notices = [];
    const ids = [...new Set(releases.map((release) => release.imdbId))];
    const titles = new Map();
    try {
      for (let offset = 0; offset < ids.length; offset += 20) {
        onProgress(`Loading digital release details… ${offset}/${ids.length}.`);
        const data = await imdbGraphqlRequest(
          TITLES_QUERY,
          { ids: ids.slice(offset, offset + 20) },
          options.titleCountry || 'US',
          options.language
        );
        if (!Array.isArray(data.titles)) throw new Error('IMDb returned no title details.');
        data.titles.filter(Boolean).forEach((node) => titles.set(node.id, normalizeTitle(node)));
      }
    } catch (error) {
      notices.push(`Some IMDb details are unavailable: ${error.message}`);
    }
    return {
      releases: releases.map((release) => {
        const title = titles.get(release.imdbId);
        return {
          ...title,
          ...release,
          title: title?.title || release.title,
          image: title?.image || release.image
        };
      }),
      notices
    };
  }

  function sortReleases(releases) {
    const unique = new Map();
    releases.forEach((release) => {
      const key = `${release.imdbId}:${release.date}:${release.mode}`;
      const existing = unique.get(key);
      if (!existing || release.date <= existing.date) unique.set(key, release);
    });
    return [...unique.values()].sort(
      (a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)
    );
  }

  function cleanOldCaches() {
    const version = Number(CACHE_KEY.match(/-v(\d+)$/)[1]);
    for (const key of GM_listValues()) {
      const match = key.match(/^ant-upcoming-cache(?:-v(\d+))?$/);
      if (match && Number(match[1] || 0) < version) GM_deleteValue(key);
    }
  }

  function readReleaseCache(language, titleCountry = '', includeStale = false) {
    const stored = GM_getValue(CACHE_KEY, []);
    return (Array.isArray(stored) ? stored : []).filter(
      (entry) =>
        Date.now() >= entry.savedAt &&
        Date.now() - entry.savedAt < (includeStale ? RELEASE_CACHE_RETENTION : CACHE_TTL) &&
        Array.isArray(entry.releases) &&
        (!language ||
          ((entry.language || 'en-US') === language && (entry.titleCountry || '') === titleCountry))
    );
  }

  function releaseCountry(country = GM_getValue(SETTINGS_KEY, {}).country) {
    if (COUNTRIES.includes(country)) return country;
    const region = new Intl.Locale(navigator.language || 'en-US').maximize().region;
    return COUNTRIES.includes(region) ? region : 'US';
  }

  function searchReleases(releases, filters, options = {}) {
    const terms = Object.fromEntries(
      Object.entries(filters).map(([field, value]) => [
        field,
        value
          .toLowerCase()
          .split(field === 'title' ? /\s+/ : ',')
          .map((term) => term.trim())
          .filter(Boolean)
      ])
    );
    return sortReleases(releases).filter((release) => {
      const fields = {
        title: [release.title || ''],
        name: [...(release.cast || []), ...(release.directors || [])].map((person) => person.name),
        genre: release.genres || []
      };
      return Object.entries(terms).every(([field, words]) => {
        if (!words.length) return true;
        const matches = (word) => fields[field].some((value) => value.toLowerCase().includes(word));
        const matched =
          options[field]?.match === 'any' ? words.some(matches) : words.every(matches);
        return options[field]?.exclude ? !matched : matched;
      });
    });
  }

  async function loadReleaseSource(sourceMode, fetchSource, options, onProgress, force) {
    const language = options.language || 'en-US';
    const titleCountry = options.titleCountry || '';
    const key = `${sourceMode}:${options.country}:${options.from.slice(0, 7)}:${language}:${titleCountry || 'auto'}`;
    while (releaseRequests.has(key)) await releaseRequests.get(key).catch(() => {});
    const pending = (async () => {
      const entry =
        !force && readReleaseCache().find((item) => item.key === key && item.to >= options.to);
      if (entry && entry.from <= options.from)
        return { releases: entry.releases, notices: [], cached: true };
      const request = { ...options, mode: sourceMode };
      if (entry) {
        const previousDay = new Date(`${entry.from}T12:00:00`);
        previousDay.setDate(previousDay.getDate() - 1);
        request.to = dateValue({
          year: previousDay.getFullYear(),
          month: previousDay.getMonth() + 1,
          day: previousDay.getDate()
        });
      }
      let data;
      try {
        data = await fetchSource(request, onProgress);
      } catch (error) {
        if (!entry) throw error;
        return { releases: entry.releases, notices: [error.message] };
      }
      data.releases = sortReleases([...(entry ? entry.releases : []), ...data.releases]);
      if (!data.notices.length) {
        GM_setValue(CACHE_KEY, [
          ...readReleaseCache(undefined, '', true).filter((item) => item.key !== key),
          {
            key,
            language,
            titleCountry,
            from: options.from,
            to: options.to,
            savedAt: entry ? entry.savedAt : Date.now(),
            releases: data.releases
          }
        ]);
      }
      return data;
    })();
    releaseRequests.set(key, pending);
    try {
      return await pending;
    } finally {
      if (releaseRequests.get(key) === pending) releaseRequests.delete(key);
    }
  }

  async function loadReleases(options, onProgress, force = false) {
    const modes = RELEASE_VIEWS[options.mode].modes;
    const sources = [
      [
        options.mode === 'digital' ? 'IMDb digital calendar' : 'IMDb movie calendar',
        'movies',
        fetchComingSoon
      ]
    ];
    if (modes.includes('digital')) {
      sources.push(['US digital schedule', 'digital', fetchDigitalSchedule]);
    }
    const results = await Promise.allSettled(
      sources.map(([, sourceMode, fetchSource]) =>
        loadReleaseSource(sourceMode, fetchSource, options, onProgress, force)
      )
    );
    const releases = [];
    const notices = [];
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        notices.push(`${sources[index][0]} unavailable: ${result.reason.message}`);
      } else {
        releases.push(...result.value.releases);
        notices.push(...result.value.notices);
      }
    });
    if (results.every((result) => result.status === 'rejected')) throw new Error(notices.join(' '));
    return {
      releases: sortReleases(releases).filter(
        (release) =>
          release.date >= options.from && release.date <= options.to && modes.includes(release.mode)
      ),
      notices,
      cached: results.every((result) => result.status === 'fulfilled' && result.value.cached)
    };
  }

  function searchUrl(imdbId) {
    const url = new URL('/torrents.php', location.origin);
    url.searchParams.set('searchstr', imdbId);
    return url.href;
  }

  // Obfuscation for userscript storage, not encryption. Never put the saved key back in the DOM.
  function encodeStored(value) {
    let binary = '';
    for (const byte of new TextEncoder().encode(JSON.stringify(value)))
      binary += String.fromCharCode(byte);
    return btoa(binary);
  }

  function decodeStored(value, fallback) {
    try {
      return JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(value), (char) => char.charCodeAt(0)))
      );
    } catch {
      return fallback;
    }
  }

  function savedApiKey() {
    const value = decodeStored(GM_getValue(API_KEY_STORAGE, ''), '');
    return typeof value === 'string' ? value : '';
  }

  function normalizeArrUrl(value) {
    const url = new URL(value.trim());
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error(
        'Use an HTTP or HTTPS server URL without credentials, query parameters or a fragment.'
      );
    return url.href.replace(/\/+$/, '');
  }

  function readArrServers() {
    const servers = decodeStored(GM_getValue(ARR_SETTINGS_KEY, ''), []);
    return Array.isArray(servers)
      ? servers.filter(
          (server) =>
            server &&
            server.type === 'radarr' &&
            typeof server.id === 'string' &&
            typeof server.revision === 'string' &&
            typeof server.name === 'string' &&
            typeof server.url === 'string' &&
            typeof server.apiKey === 'string'
        )
      : [];
  }

  function saveArrServer(server) {
    const servers = readArrServers();
    const previous = servers.find((item) => item.id === server.id);
    if (previous?.revision !== server.revision) GM_deleteValue(ARR_CACHE_PREFIX + server.id);
    GM_setValue(
      ARR_SETTINGS_KEY,
      encodeStored([...servers.filter((item) => item.id !== server.id), server])
    );
  }

  function removeArrServer(id) {
    GM_setValue(
      ARR_SETTINGS_KEY,
      encodeStored(readArrServers().filter((server) => server.id !== id))
    );
    GM_deleteValue(ARR_CACHE_PREFIX + id);
  }

  function readArrCache(server) {
    const cache = decodeStored(GM_getValue(ARR_CACHE_PREFIX + server.id, ''), null);
    return cache?.revision === server.revision ? cache : {};
  }

  function writeArrCache(server, section, value) {
    if (
      !readArrServers().some((item) => item.id === server.id && item.revision === server.revision)
    )
      return;
    GM_setValue(
      ARR_CACHE_PREFIX + server.id,
      encodeStored({
        ...readArrCache(server),
        revision: server.revision,
        [section]: value
      })
    );
  }

  function arrFresh(entry, ttl) {
    return entry && Date.now() >= entry.savedAt && Date.now() - entry.savedAt < ttl;
  }

  async function arrRequest(server, path, method = 'GET', body) {
    try {
      return JSON.parse(
        await requestText(`${normalizeArrUrl(server.url)}/api/v3/${path}`, {
          method,
          anonymous: true,
          redirect: 'error',
          headers: {
            'X-Api-Key': server.apiKey,
            Accept: 'application/json',
            ...(body ? { 'Content-Type': 'application/json' } : {})
          },
          data: body ? JSON.stringify(body) : undefined
        })
      );
    } catch (error) {
      const message =
        error instanceof SyntaxError
          ? 'Expected JSON. Check the server URL and reverse proxy.'
          : error.status === 401 || error.status === 403
            ? 'Access denied. Check the API key and server permissions.'
            : error.status === 400
              ? 'The server rejected the request. Check the selected profile, root folder and options.'
              : error.message;
      throw Object.assign(new Error(`${server.name}: ${message}`), { status: error.status });
    }
  }

  async function loadArrOptions(server, force = false) {
    const cached = readArrCache(server).options;
    if (!force && arrFresh(cached, ARR_OPTIONS_TTL)) return cached;
    const key = `${server.id}:${server.revision}:options`;
    if (arrRequests.has(key)) return arrRequests.get(key);
    const request = (async () => {
      const status = await arrRequest(server, 'system/status');
      if (status?.appName?.toLowerCase() !== 'radarr')
        throw new Error(`${server.name}: This URL did not identify itself as Radarr.`);
      const [roots, profiles, tags] = await Promise.all(
        ['rootfolder', 'qualityprofile', 'tag'].map((path) => arrRequest(server, path))
      );
      if (
        !Array.isArray(roots) ||
        !Array.isArray(profiles) ||
        !Array.isArray(tags) ||
        roots.some((item) => !item || typeof item.path !== 'string') ||
        profiles.some((item) => !Number.isInteger(item?.id) || typeof item.name !== 'string') ||
        tags.some((item) => !Number.isInteger(item?.id) || typeof item.label !== 'string')
      )
        throw new Error(`${server.name}: Invalid server options response.`);
      const options = {
        savedAt: Date.now(),
        roots: roots.map(({ path }) => ({ path })),
        profiles: profiles.map(({ id, name }) => ({ id, name })),
        tags: tags.map(({ id, label }) => ({ id, label }))
      };
      writeArrCache(server, 'options', options);
      return options;
    })();
    arrRequests.set(key, request);
    try {
      return await request;
    } finally {
      arrRequests.delete(key);
    }
  }

  function arrRecord(server, item) {
    const externalId = item?.tmdbId;
    if (
      !Number.isInteger(item?.id) ||
      item.id <= 0 ||
      !Number.isInteger(externalId) ||
      externalId <= 0
    )
      throw new Error(`${server.name}: Invalid library response.`);
    return {
      id: item.id,
      externalId,
      imdbId: imdbIdKey(item.imdbId),
      slug: typeof item.titleSlug === 'string' ? item.titleSlug : '',
      monitored: item.monitored === true
    };
  }

  function arrLockName(server) {
    return `ant-upcoming-arr:${server.id}:${server.revision}`;
  }

  function assertArrServer(server) {
    if (
      !readArrServers().some(
        (item) => item.id === server.id && item.revision === server.revision && item.enabled
      )
    )
      throw new Error('This server was changed or disabled. Reopen the add controls.');
  }

  async function loadArrLibrary(server, force = false) {
    const cached = readArrCache(server).library;
    if (!force && arrFresh(cached, ARR_LIBRARY_TTL)) return cached;
    const key = `${server.id}:${server.revision}:library`;
    if (arrRequests.has(key)) return arrRequests.get(key);
    const request = withLock(arrLockName(server), async () => {
      assertArrServer(server);
      const current = readArrCache(server).library;
      if (!force && arrFresh(current, ARR_LIBRARY_TTL)) return current;
      const response = await arrRequest(server, 'movie');
      if (!Array.isArray(response)) throw new Error(`${server.name}: Invalid library response.`);
      const library = {
        savedAt: Date.now(),
        records: response.map((item) => arrRecord(server, item))
      };
      writeArrCache(server, 'library', library);
      return library;
    });
    arrRequests.set(key, request);
    try {
      return await request;
    } finally {
      arrRequests.delete(key);
    }
  }

  function arrTarget(release) {
    if (!/^tt\d+$/.test(release.imdbId || '')) return null;
    return { imdbId: release.imdbId, type: 'radarr', title: release.title };
  }

  function arrExisting(server, target) {
    return readArrCache(server).library?.records.find(
      (record) => record.imdbId === imdbIdKey(target.imdbId)
    );
  }

  function arrViewUrl(server, record) {
    return `${server.url}/movie/${encodeURIComponent(record.slug || record.externalId)}`;
  }

  function validateArrDefaults(options, values) {
    if (!options.profiles.some((profile) => profile.id === values.qualityProfileId))
      throw new Error('Choose a quality profile from this server.');
    if (!options.roots.some((root) => root.path === values.rootFolderPath))
      throw new Error('Choose a root folder from this server.');
    if (
      !Array.isArray(values.tags) ||
      values.tags.some((id) => !options.tags.some((tag) => tag.id === id))
    )
      throw new Error('Reload the server options and choose valid tags.');
    if (!['announced', 'inCinemas', 'released'].includes(values.minimumAvailability))
      throw new Error('Choose a minimum availability.');
  }

  function arrImmediate(servers, options) {
    if (servers.length !== 1 || servers[0].showAddDialog === true) return false;
    try {
      validateArrDefaults(options, servers[0].defaults || {});
      return true;
    } catch {
      return false;
    }
  }

  async function addArrTitle(server, target, values) {
    if (!/^tt\d+$/.test(target.imdbId)) throw new Error('Invalid title for this server.');
    const key = `${server.id}:${server.revision}:${target.imdbId}`;
    if (arrAdds.has(key)) return arrAdds.get(key);
    const request = withLock(arrLockName(server), async () => {
      assertArrServer(server);
      const options = await loadArrOptions(server);
      validateArrDefaults(options, values);
      assertArrServer(server);
      const result = await arrRequest(server, `movie/lookup/imdb?imdbId=${target.imdbId}`);
      const matches = [result].filter(
        (item) => item && imdbIdKey(item.imdbId) === imdbIdKey(target.imdbId)
      );
      if (
        matches.length !== 1 ||
        !Number.isInteger(matches[0].tmdbId) ||
        matches[0].tmdbId <= 0 ||
        !matches[0].title
      )
        throw new Error(`No unique IMDb match in Radarr for ${target.title}.`);
      const found = matches[0];
      assertArrServer(server);
      const existing = async () => {
        const response = await arrRequest(server, `movie?tmdbId=${found.tmdbId}`);
        if (!Array.isArray(response)) throw new Error(`${server.name}: Invalid library response.`);
        return response.find((item) => item.tmdbId === found.tmdbId);
      };
      let added = await existing();
      if (!added) {
        const body = {
          title: found.title,
          tmdbId: found.tmdbId,
          qualityProfileId: values.qualityProfileId,
          rootFolderPath: values.rootFolderPath,
          tags: values.tags,
          monitored: values.monitored !== false,
          minimumAvailability: values.minimumAvailability,
          addOptions: { searchForMovie: values.search === true }
        };
        assertArrServer(server);
        try {
          added = await arrRequest(server, 'movie', 'POST', body);
        } catch (error) {
          try {
            added = await existing();
          } catch {
            /* Keep the original add error. */
          }
          if (!added) throw error;
        }
      }
      const record = arrRecord(server, added);
      if (record.externalId !== found.tmdbId)
        throw new Error(`${server.name}: The returned title did not match.`);
      record.imdbId = imdbIdKey(target.imdbId);
      const library = readArrCache(server).library || { savedAt: 0, records: [] };
      writeArrCache(server, 'library', {
        ...library,
        records: [
          ...library.records.filter((item) => item.externalId !== record.externalId),
          record
        ]
      });
      return record;
    });
    arrAdds.set(key, request);
    try {
      return await request;
    } finally {
      arrAdds.delete(key);
    }
  }

  function imdbIdKey(value) {
    const id = String(value ?? '')
      .replace(/^tt/i, '')
      .replace(/^0+/, '');
    return /^[1-9]\d*$/.test(id) ? id : '';
  }

  function extractAntItemId(item) {
    for (const candidate of [item?.torrentId, item?.torrentid, item?.id]) {
      const value = String(candidate ?? '').trim();
      if (/^[1-9]\d*$/.test(value)) return value;
    }
    for (const candidate of [item?.guid, item?.link]) {
      if (!candidate) continue;
      try {
        const params = new URL(String(candidate), location.origin).searchParams;
        const id = params.get('torrentid') || params.get('id') || '';
        if (/^[1-9]\d*$/.test(id)) return id;
      } catch {
        // Ignore malformed URLs.
      }
    }
    return '';
  }

  function mergeTorrentHistory(history, records, now = Date.now()) {
    const matches = new Map();
    for (const record of [...history, ...records.map((record) => ({ ...record, lastSeen: now }))]) {
      if (
        !Number.isFinite(record.lastSeen) ||
        record.lastSeen > now ||
        now - record.lastSeen >= TORRENT_HISTORY_TTL
      )
        continue;
      const previous = matches.get(record.imdbId);
      if (!previous || record.lastSeen > previous.lastSeen) matches.set(record.imdbId, record);
    }
    return [...matches.values()];
  }

  async function loadRecentTorrents(apiKey, force = false, onProgress = () => {}) {
    return withLock('ant-upcoming-torrent-api', async () => {
      if (savedApiKey() !== apiKey) return { cancelled: true };
      if (force) torrentChecks = 0;
      const credential = await sha256(apiKey);
      const stored = decodeStored(GM_getValue(TORRENT_CACHE_KEY, ''), null);
      const now = Date.now();
      const previousEntry =
        stored?.credential === credential &&
        stored.entry &&
        now >= stored.entry.savedAt &&
        now - stored.entry.savedAt < TORRENT_HISTORY_TTL
          ? stored.entry
          : null;
      let history = mergeTorrentHistory(
        stored?.credential === credential && Array.isArray(stored.history) ? stored.history : [],
        [],
        now
      );
      const matchingRecords = () => history.map(({ imdbId }) => ({ imdbId }));
      if (stored?.credential === credential) {
        GM_setValue(TORRENT_CACHE_KEY, encodeStored({ credential, entry: previousEntry, history }));
      }
      if (torrentChecks >= TORRENT_CHECK_LIMIT) {
        return { savedAt: previousEntry?.savedAt, records: matchingRecords(), stopped: true };
      }
      const freshCache = previousEntry && now - previousEntry.savedAt < TORRENT_CACHE_TTL;
      if (freshCache && !force) {
        return { savedAt: previousEntry.savedAt, records: matchingRecords(), cached: true };
      }
      const lastRequest = GM_getValue(TORRENT_REQUEST_KEY, 0);
      const retryAfter = TORRENT_REQUEST_INTERVAL - (now - lastRequest);
      if (retryAfter > 0) {
        return { savedAt: previousEntry?.savedAt, retryAfter, records: matchingRecords() };
      }
      onProgress({ records: matchingRecords(), pages: 0 });
      if (savedApiKey() !== apiKey) return { cancelled: true };

      const knownIds = new Set(previousEntry?.torrentIds || []);
      const torrentIds = [];
      const records = [];
      let pages = 0;
      torrentChecks++;
      try {
        for (let page = 1; page <= 3; page++) {
          const delay =
            TORRENT_REQUEST_INTERVAL - (Date.now() - GM_getValue(TORRENT_REQUEST_KEY, 0));
          if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
          if (savedApiKey() !== apiKey) return { cancelled: true };
          const url = new URL('/api.php', location.origin);
          url.searchParams.set('action', 'search');
          url.searchParams.set('t', 'movie');
          url.searchParams.set('o', 'json');
          url.searchParams.set('limit', String(ANT_API_LIMIT));
          url.searchParams.set('offset', String((page - 1) * ANT_API_LIMIT));
          GM_setValue(TORRENT_REQUEST_KEY, Date.now());
          const response = await fetch(url.href, {
            headers: { Accept: 'application/json', 'X-API-Key': apiKey },
            credentials: 'same-origin',
            redirect: 'error',
            signal: AbortSignal.timeout(30000)
          });
          if (!response.ok) throw new Error(`ANT API returned HTTP ${response.status}.`);
          const data = await response.json();
          if (data?.status === 'failure' || data?.error) {
            throw new Error(String(data.error || 'ANT API returned a failure status.'));
          }
          const rawItems = Array.isArray(data?.item)
            ? data.item
            : data?.item && typeof data.item === 'object'
              ? [data.item]
              : data?.item === undefined || data?.item === null
                ? []
                : null;
          if (!rawItems) throw new Error('ANT API returned an invalid results page.');
          if (savedApiKey() !== apiKey) return { cancelled: true };

          const pageRecords = rawItems.flatMap((item) => {
            const imdbId = imdbIdKey(item?.imdb);
            return imdbId ? [{ imdbId }] : [];
          });
          const pageIds = rawItems.map(extractAntItemId).filter(Boolean);
          const knownPage = pageIds.length > 0 && pageIds.every((id) => knownIds.has(id));
          torrentIds.push(...pageIds);
          records.push(...pageRecords);
          pages = page;
          history = mergeTorrentHistory(history, pageRecords);
          GM_setValue(
            TORRENT_CACHE_KEY,
            encodeStored({ credential, entry: previousEntry, history })
          );
          onProgress({ records: matchingRecords(), pages });
          if (page === 3 || rawItems.length < ANT_API_LIMIT || knownPage) break;
        }
        const entry = {
          savedAt: Date.now(),
          torrentIds: [...new Set(torrentIds)],
          pages
        };
        GM_setValue(TORRENT_CACHE_KEY, encodeStored({ credential, entry, history }));
        return {
          ...entry,
          records: matchingRecords(),
          cached: false,
          stopped: torrentChecks >= TORRENT_CHECK_LIMIT
        };
      } catch (error) {
        if (savedApiKey() !== apiKey) return { cancelled: true };
        history = mergeTorrentHistory(history, [], Date.now());
        error.records = matchingRecords();
        error.stopped = torrentChecks >= TORRENT_CHECK_LIMIT;
        throw error;
      }
    });
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function externalLink(text, href, className) {
    const link = element('a', className, text);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function createArrOptions(options, values = {}) {
    const fields = element('fieldset', 'ant-upcoming__arr-options');
    const controls = {};
    const select = (key, label, choices, fallback = '') => {
      const input = element('select');
      const wrapper = element('label', null, label);
      input.setAttribute('aria-label', label);
      choices.forEach(([value, text]) => input.append(new Option(text, value)));
      input.value = String(values[key] ?? fallback);
      wrapper.append(input);
      fields.append(wrapper);
      controls[key] = input;
      return input;
    };
    const checkbox = (key, label, fallback) => {
      const input = element('input');
      input.type = 'checkbox';
      input.checked = values[key] ?? fallback;
      const wrapper = element('label');
      wrapper.append(input, label);
      fields.append(wrapper);
      controls[key] = input;
    };
    select(
      'qualityProfileId',
      'Quality profile',
      [['', 'Choose a profile'], ...options.profiles.map(({ id, name }) => [id, name])],
      options.profiles.length === 1 ? options.profiles[0].id : ''
    );
    select(
      'rootFolderPath',
      'Root folder',
      [['', 'Choose a root folder'], ...options.roots.map(({ path }) => [path, path])],
      options.roots.length === 1 ? options.roots[0].path : ''
    );
    const tags = select(
      'tags',
      'Tags',
      options.tags.map(({ id, label }) => [id, label])
    );
    tags.multiple = true;
    tags.size = Math.max(1, Math.min(3, options.tags.length));
    [...tags.options].forEach((option) => {
      option.selected = (values.tags || []).includes(Number(option.value));
    });
    if (!options.tags.length) tags.append(new Option('No tags configured', ''));
    tags.disabled = !options.tags.length;
    checkbox('monitored', 'Monitor movie', true);
    select(
      'minimumAvailability',
      'Minimum availability',
      [
        ['announced', 'Announced'],
        ['inCinemas', 'In cinemas'],
        ['released', 'Released']
      ],
      'released'
    );
    checkbox('search', 'Search on add', false);
    return {
      fields,
      read: () =>
        Object.fromEntries(
          Object.entries(controls).map(([key, input]) => [
            key,
            key === 'tags'
              ? [...input.selectedOptions]
                  .filter((option) => option.value)
                  .map((option) => Number(option.value))
              : key === 'qualityProfileId'
                ? Number(input.value)
                : input.type === 'checkbox'
                  ? input.checked
                  : input.value
          ])
        )
    };
  }

  function mountArrIntegration(settings, results) {
    const container = element('div', 'ant-upcoming__arr-settings');
    settings.append(container);
    const attempts = new Map();
    const errors = new Map();
    const messages = new Map();
    const statusNodes = new Map();
    const targetKey = (target) => `${target.type}:${target.imdbId}`;

    function draw() {
      const servers = readArrServers();
      const libraries = new Map(servers.map((server) => [server.id, readArrCache(server).library]));
      const matches = new Map(
        [...libraries].map(([id, library]) => [
          id,
          new Map((library?.records || []).map((record) => [record.imdbId, record]))
        ])
      );
      for (const server of servers) {
        const status = statusNodes.get(server.id);
        if (!status) continue;
        const snapshot = libraries.get(server.id);
        const error = errors.get(`${server.id}:${server.revision}`);
        status.textContent = `${snapshot?.savedAt ? `Library checked ${new Date(snapshot.savedAt).toLocaleString()}. ${snapshot.records.length} titles. ` : 'Library has not been checked. '}${error ? `${error} Saved status may be stale.` : 'Cached for 10 minutes.'}`;
      }
      for (const row of results.querySelectorAll('.ant-upcoming__arr-actions')) {
        const target = {
          type: 'radarr',
          imdbId: row.dataset.arrId,
          title: row.dataset.arrTitle
        };
        const relevant = servers.filter((server) => server.enabled);
        row.replaceChildren();
        row.hidden = !relevant.length;
        if (!relevant.length) continue;
        let missing = false;
        for (const server of relevant) {
          const record = matches.get(server.id).get(imdbIdKey(target.imdbId));
          if (!record) {
            missing = true;
            continue;
          }
          const link = externalLink(
            relevant.length === 1 ? 'View in Radarr' : `View: ${server.name}`,
            arrViewUrl(server, record)
          );
          link.title = `${server.name}${record.monitored ? '' : ' · Unmonitored'}`;
          row.append(link);
        }
        const message = messages.get(targetKey(target));
        if (missing) {
          const button = element('button', 'ant-upcoming__arr-add', 'Add to Radarr');
          button.type = 'button';
          button.disabled = message?.busy === true;
          button.addEventListener('click', () => void startAdd(target));
          row.append(button);
        }
        if (message?.text) {
          const feedback = element('span', 'ant-upcoming__arr-feedback', message.text);
          feedback.setAttribute('role', 'status');
          row.append(feedback);
        }
      }
    }

    async function sync(server, force = false) {
      const key = `${server.id}:${server.revision}`;
      const cached = readArrCache(server);
      if (!force && arrFresh(cached.library, ARR_LIBRARY_TTL)) return;
      if (!force && Date.now() - (attempts.get(key) || 0) < ARR_LIBRARY_TTL) return;
      attempts.set(key, Date.now());
      errors.delete(key);
      try {
        await loadArrLibrary(server, force);
      } catch (error) {
        errors.set(key, error.message);
      }
      draw();
    }

    function update(force = false) {
      draw();
      for (const server of readArrServers().filter((item) => item.enabled))
        void sync(server, force);
    }

    function renderSettings() {
      container.replaceChildren();
      statusNodes.clear();
      const section = element('details');
      section.append(element('summary', null, 'Radarr'));
      const list = element('div');
      const add = element('button', 'ant-upcoming__btn', 'Add Radarr server');
      add.type = 'button';
      add.addEventListener('click', () => {
        const editor = serverEditor(
          {
            id: crypto.randomUUID(),
            revision: crypto.randomUUID(),
            type: 'radarr',
            name: 'Radarr',
            url: '',
            apiKey: '',
            enabled: true,
            defaults: {}
          },
          true
        );
        list.append(editor);
        editor.querySelector('input').focus();
      });
      for (const server of readArrServers()) list.append(serverEditor(server));
      section.append(list, add);
      container.append(section);
      draw();
    }

    function serverEditor(server, isNew = false) {
      let draft = server;
      let options = readArrCache(server).options;
      let optionsRevision = options ? server.revision : null;
      let optionInputs;
      const editor = element('details', 'ant-upcoming__arr-server');
      editor.open = isNew;
      const summary = element('summary', null, server.name);
      const form = element('form');
      const fields = element('fieldset');
      const inputs = {};
      for (const [key, label, type] of [
        ['name', 'Server name', 'text'],
        ['url', 'Server URL', 'url'],
        ['apiKey', 'API key', 'password']
      ]) {
        const input = element('input');
        input.type = type;
        input.autocomplete = 'off';
        input.required = key !== 'apiKey' || !server.apiKey;
        input.value = key === 'apiKey' ? '' : server[key];
        if (key === 'apiKey')
          input.placeholder = server.apiKey ? 'Saved · leave blank to keep' : 'API key';
        if (key === 'url') input.placeholder = 'http://localhost:7878';
        const wrapper = element('label', null, label);
        wrapper.append(input);
        fields.append(wrapper);
        inputs[key] = input;
      }
      const enabled = element('input');
      enabled.type = 'checkbox';
      enabled.checked = server.enabled;
      const enabledLabel = element('label');
      enabledLabel.append(enabled, 'Enabled');
      const showAddDialog = element('input');
      showAddDialog.type = 'checkbox';
      showAddDialog.checked = server.showAddDialog === true;
      const dialogLabel = element('label');
      dialogLabel.append(showAddDialog, 'Always show add dialog');
      dialogLabel.title =
        'When off, a single server adds immediately using its saved settings. Multiple servers still open the dialog.';
      const optionArea = element('div', 'ant-upcoming__arr-option-area');
      const showOptions = (values) => {
        optionInputs = createArrOptions(options, values);
        optionArea.replaceChildren(optionInputs.fields);
      };
      if (options) showOptions(server.defaults);
      const test = element('button', 'ant-upcoming__btn', 'Test & load options');
      test.type = 'button';
      const save = element('button', 'ant-upcoming__btn', 'Save server');
      save.type = 'submit';
      const remove = element('button', 'ant-upcoming__btn', isNew ? 'Cancel' : 'Remove server');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        if (!isNew) removeArrServer(server.id);
        editor.remove();
        attempts.clear();
        messages.clear();
        update();
      });
      const refreshLibrary = element('button', 'ant-upcoming__btn', 'Refresh library');
      refreshLibrary.type = 'button';
      refreshLibrary.disabled = isNew || !server.enabled;
      refreshLibrary.addEventListener('click', () => void sync(server, true));
      const status = element('p');
      status.setAttribute('role', 'status');
      const libraryStatus = element('p');
      statusNodes.set(server.id, libraryStatus);
      fields.append(enabledLabel, dialogLabel, test, optionArea, save, remove, refreshLibrary);
      form.append(fields);
      editor.append(summary, form, status, libraryStatus);

      async function connect(saveServer) {
        if (!form.reportValidity()) return;
        fields.disabled = true;
        status.textContent = 'Connecting…';
        try {
          const url = normalizeArrUrl(inputs.url.value);
          const apiKey = inputs.apiKey.value.trim() || draft.apiKey;
          if (!apiKey || /\s/.test(apiKey)) throw new Error('Enter an API key without spaces.');
          const changed = url !== draft.url || apiKey !== draft.apiKey;
          const values = changed ? {} : optionInputs?.read() || draft.defaults;
          draft = {
            ...draft,
            name: inputs.name.value.trim() || 'Radarr',
            url,
            apiKey,
            enabled: enabled.checked,
            showAddDialog: showAddDialog.checked,
            revision: changed ? crypto.randomUUID() : draft.revision
          };
          if (!saveServer || draft.enabled) {
            if (
              !saveServer ||
              optionsRevision !== draft.revision ||
              !arrFresh(options, ARR_OPTIONS_TTL)
            ) {
              options = await loadArrOptions(draft, !saveServer);
              optionsRevision = draft.revision;
            }
            showOptions(values);
            draft.defaults = optionInputs.read();
          } else {
            draft.defaults = values;
          }
          if (saveServer) {
            saveArrServer(draft);
            if (options && optionsRevision === draft.revision)
              writeArrCache(draft, 'options', options);
            inputs.apiKey.value = '';
            attempts.clear();
            messages.clear();
            const replacement = serverEditor(draft);
            replacement.open = true;
            editor.replaceWith(replacement);
            replacement.querySelector('[role="status"]').textContent =
              'Server saved. API key hidden.';
            update();
          } else status.textContent = 'Connected to Radarr. Choose defaults, then save.';
        } catch (error) {
          status.textContent = error.message;
        } finally {
          fields.disabled = false;
        }
      }
      test.addEventListener('click', () => void connect(false));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        void connect(true);
      });
      return editor;
    }

    async function startAdd(target) {
      const key = targetKey(target);
      if (messages.get(key)?.busy) return;
      messages.set(key, { busy: true, text: 'Checking add options…' });
      draw();
      try {
        const servers = readArrServers().filter((server) => server.enabled);
        if (!servers.length) throw new Error('Configure an enabled Radarr server in Settings.');
        const options = servers.length === 1 ? await loadArrOptions(servers[0]) : null;
        if (servers.length === 1 && arrImmediate(servers, options)) {
          messages.set(key, { busy: true, text: `Adding to ${servers[0].name}…` });
          draw();
          await addArrTitle(servers[0], target, servers[0].defaults);
        } else openAddDialog(target, servers);
        messages.delete(key);
      } catch (error) {
        messages.set(key, { text: error.message });
      }
      draw();
    }

    function openAddDialog(target, servers) {
      const dialog = element('dialog', 'ant-upcoming__arr-dialog');
      const title = element('h2', null, `Add ${target.title} to Radarr`);
      title.id = 'ant-upcoming-arr-dialog-title';
      dialog.setAttribute('aria-labelledby', title.id);
      const form = element('form');
      const serverLabel = element('label', null, 'Server');
      const selection = element('select');
      selection.setAttribute('aria-label', 'Server');
      servers.forEach((server) => selection.append(new Option(server.name, server.id)));
      serverLabel.append(selection);
      const optionArea = element('div');
      const status = element('p');
      status.setAttribute('role', 'status');
      const submit = element('button', 'ant-upcoming__btn', 'Add');
      submit.type = 'submit';
      const reload = element('button', 'ant-upcoming__btn', 'Reload options');
      reload.type = 'button';
      const close = element('button', 'ant-upcoming__btn', 'Close');
      close.type = 'button';
      close.addEventListener('click', () => dialog.close());
      const buttons = element('div', 'ant-upcoming__arr-dialog-buttons');
      buttons.append(submit, reload, close);
      form.append(serverLabel, optionArea, status, buttons);
      dialog.append(title, form);
      let generation = 0;
      let selected;
      let optionInputs;
      let busy = false;

      async function chooseServer(force = false) {
        const token = ++generation;
        selected = servers.find((server) => server.id === selection.value);
        const server = selected;
        submit.disabled = true;
        optionInputs = undefined;
        optionArea.replaceChildren();
        status.textContent = 'Loading server options…';
        try {
          const options = await loadArrOptions(server, force);
          if (token !== generation || !dialog.open) return;
          optionInputs = createArrOptions(options, server.defaults);
          optionArea.append(optionInputs.fields);
          const record = arrExisting(server, target);
          status.replaceChildren();
          if (record)
            status.append(externalLink(`View in ${server.name}`, arrViewUrl(server, record)));
          else {
            status.textContent = !options.roots.length
              ? 'Configure a root folder in this server, then reload options.'
              : '';
            submit.disabled = !options.roots.length || !options.profiles.length;
          }
        } catch (error) {
          if (token === generation) status.textContent = error.message;
        }
      }
      selection.addEventListener('change', () => void chooseServer());
      reload.addEventListener('click', () => void chooseServer(true));
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy || !optionInputs || submit.disabled) return;
        busy = true;
        submit.disabled = selection.disabled = reload.disabled = true;
        optionInputs.fields.disabled = true;
        status.textContent = `Adding to ${selected.name}…`;
        try {
          const record = await addArrTitle(selected, target, optionInputs.read());
          status.replaceChildren(
            externalLink(`View in ${selected.name}`, arrViewUrl(selected, record))
          );
          draw();
        } catch (error) {
          status.textContent = error.message;
          submit.disabled = false;
        } finally {
          busy = false;
          selection.disabled = reload.disabled = optionInputs.fields.disabled = false;
        }
      });
      dialog.addEventListener(
        'close',
        () => {
          ++generation;
          dialog.remove();
        },
        { once: true }
      );
      document.body.append(dialog);
      dialog.showModal();
      void chooseServer();
    }

    renderSettings();
    return { update, refresh: () => update(true) };
  }

  function createCredits(className, people = []) {
    const credits = element('div', className);
    credits.title = people.map((person) => person.name).join(', ');
    people.forEach((person, index) => {
      if (index) credits.append(', ');
      credits.append(
        /^nm\d+$/.test(person.id)
          ? externalLink(person.name, `https://www.imdb.com/name/${person.id}/`)
          : person.name
      );
    });
    return credits;
  }

  function displayDate(value) {
    return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function createPosterImage(src, title, height) {
    const image = element('img');
    image.alt = title;
    image.referrerPolicy = 'no-referrer';
    const original = /^https?:\/\//i.test(src || '') ? src : POSTER_PLACEHOLDER;
    const resized = original.startsWith('https://m.media-amazon.com/images/M/')
      ? original.replace(/\._V1_[^/?#]*\.(jpe?g|png|webp)$/i, `._V1_QL75_UY${height}_.$1`)
      : original;
    let triedOriginal = resized === original;
    image.onerror = () => {
      if (!triedOriginal) {
        triedOriginal = true;
        image.src = original;
      } else {
        image.onerror = null;
        image.src = POSTER_PLACEHOLDER;
      }
    };
    image.src = resized;
    return image;
  }

  function openPosterLightbox(src, title) {
    const dialog = element('dialog', 'ant-upcoming__lightbox');
    dialog.setAttribute('aria-label', `${title} poster`);
    const image = createPosterImage(src, title, 1080);
    const close = element('button', 'ant-upcoming__lightbox-close', '×');
    close.type = 'button';
    close.autofocus = true;
    close.setAttribute('aria-label', 'Close poster');
    close.addEventListener('click', () => dialog.close());
    dialog.append(close, image);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }

  function createCard(release) {
    const card = element('article', 'ant-upcoming__card');
    card.dataset.imdbId = imdbIdKey(release.imdbId);
    const imdbUrl = `https://www.imdb.com/title/${release.imdbId}/`;
    const header = element('header', 'ant-upcoming__card-header');
    const type = element('div', 'ant-upcoming__card-left-header');
    type.append(
      element(
        'span',
        `ant-upcoming__type ant-upcoming__type--${release.mode}`,
        release.mode === 'digital' ? 'Digital' : 'Theatrical'
      ),
      ` · ${release.country}`
    );
    header.append(type);
    if (release.rating != null) {
      const count = release.votes != null ? ` (${release.votes.toLocaleString()})` : '';
      const rating = element('span', 'ant-upcoming__card-rating', `★ ${release.rating}${count}`);
      rating.title = `${release.rating}/10${release.votes != null ? ` (${release.votes.toLocaleString()} votes)` : ''}`;
      header.append(rating);
    }
    header.append(createCredits('ant-upcoming__card-right-header', release.directors));

    const aside = element('aside', 'ant-upcoming__card-aside');
    const poster = element('button', 'ant-upcoming__poster');
    poster.type = 'button';
    poster.setAttribute('aria-label', `View poster for ${release.title}`);
    poster.setAttribute('aria-haspopup', 'dialog');
    const figure = element('figure', 'ant-upcoming__card-figure');
    const image = createPosterImage(release.image, release.title, 440);
    image.className = 'ant-upcoming__card-image';
    image.loading = 'lazy';
    image.width = 147;
    image.height = 220;
    poster.addEventListener('click', () => openPosterLightbox(release.image, release.title));
    poster.append(image);
    figure.append(poster);
    aside.append(figure);

    const body = element('div', 'ant-upcoming__card-body');
    const heading = element('h3', 'ant-upcoming__card-title');
    heading.append(externalLink(release.title, imdbUrl, 'ant-upcoming__card-link'));
    const genres = element('ul', 'ant-upcoming__genres');
    (release.genres || []).forEach((genre) => {
      const item = element('li', 'ant-upcoming__genre-item');
      item.append(element('span', 'ant-upcoming__genre', genre));
      genres.append(item);
    });
    const plot = element('p', 'ant-upcoming__card-plot', release.plot || 'No synopsis available.');
    body.append(heading, genres, plot);
    const target = arrTarget(release);
    if (target) {
      const actions = element('div', 'ant-upcoming__arr-actions');
      actions.dataset.arrId = target.imdbId;
      actions.dataset.arrTitle = target.title;
      actions.hidden = true;
      body.append(actions);
    }

    const footer = element('footer', 'ant-upcoming__card-footer');
    const credits = createCredits('ant-upcoming__card-left-footer', release.cast);
    const search = externalLink(
      'Search torrents',
      searchUrl(release.imdbId),
      'ant-upcoming__card-right-footer'
    );
    search.setAttribute('aria-label', `Search torrents for ${release.title}`);
    footer.append(credits, search);
    card.append(header, aside, body, footer);
    return card;
  }

  function renderReleases(container, releases, append = false, lastDate) {
    const fragment = document.createDocumentFragment();
    for (const release of releases) {
      if (release.date !== lastDate) {
        const heading = element('h2', 'ant-upcoming__date');
        const time = element('time', null, displayDate(release.date));
        time.dateTime = release.date;
        heading.append(time);
        fragment.append(heading);
        lastDate = release.date;
      }
      fragment.append(createCard(release));
    }
    if (append) container.append(fragment);
    else container.replaceChildren(fragment);
  }

  function addNavigation() {
    if (document.getElementById('ant-upcoming-nav')) return;
    const menu = document.querySelector('#nav_links #links_menu, #links_menu');
    if (!menu) return;
    const link = element('a', null, 'Upcoming');
    link.id = 'ant-upcoming-nav';
    link.href = '/torrents.php?upcoming=1';
    menu.append(link);
  }

  function mountPage() {
    const content = document.querySelector('#content');
    if (!content || document.getElementById(ROOT_ID)) {
      initialStyle?.remove();
      initialLoading?.remove();
      return;
    }
    const style = element('style');
    style.textContent = `
      #${ROOT_ID} { margin: 12px auto; box-sizing: border-box; }
      #${ROOT_ID}.ant-upcoming--full { width: 100%; max-width: none; padding-inline: 16px; }
      #${ROOT_ID} .ant-upcoming__panel { overflow: visible; }
      #${ROOT_ID} .ant-upcoming__head { display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 700; }
      #${ROOT_ID} .ant-upcoming__section { padding: 8px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
      #${ROOT_ID} .ant-upcoming__section:last-child { border-bottom: 0; }
      #${ROOT_ID} p.ant-upcoming__section:empty { display: none; }
      #${ROOT_ID} [hidden] { display: none !important; }
      #${ROOT_ID} .ant-upcoming__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
      #${ROOT_ID} .ant-upcoming__controls label { display: flex; align-items: center; gap: 6px; }
      #${ROOT_ID} .ant-upcoming__month { width: auto; min-width: 0; }
      #${ROOT_ID} .ant-upcoming__btn,
      .ant-upcoming__arr-dialog .ant-upcoming__btn {
        background: rgba(255, 255, 255, 0.08); color: inherit; border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 4px; padding: 5px 10px; cursor: pointer; font: inherit; line-height: 1.3;
      }
      #${ROOT_ID} .ant-upcoming__btn:hover:not(:disabled),
      .ant-upcoming__arr-dialog .ant-upcoming__btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.16); }
      #${ROOT_ID} .ant-upcoming__btn:disabled,
      .ant-upcoming__arr-dialog .ant-upcoming__btn:disabled { opacity: 0.5; cursor: default; }
      #${ROOT_ID} select,
      #${ROOT_ID} input[type="search"],
      #${ROOT_ID} input[type="text"],
      #${ROOT_ID} input[type="url"],
      #${ROOT_ID} input[type="password"],
      .ant-upcoming__arr-dialog select,
      .ant-upcoming__arr-dialog input {
        background: rgba(0, 0, 0, 0.35); color: inherit; border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 4px; padding: 4px 8px; font: inherit; box-sizing: border-box;
      }
      #${ROOT_ID} :is(.ant-upcoming__settings, .ant-upcoming__search) summary { cursor: pointer; width: fit-content; font-weight: 600; }
      #${ROOT_ID} :is(.ant-upcoming__settings, .ant-upcoming__search) form { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 8px; }
      #${ROOT_ID} :is(.ant-upcoming__settings, .ant-upcoming__search) label { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
      #${ROOT_ID} :is(.ant-upcoming__settings, .ant-upcoming__search) > p { margin: 6px 0; opacity: 0.85; font-size: 12px; }
      #${ROOT_ID} .ant-upcoming__search input[type="search"] { width: 200px; max-width: 100%; }
      #${ROOT_ID} .ant-upcoming__search select { width: auto; }
      #${ROOT_ID} .ant-upcoming__search-field { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
      #${ROOT_ID} .ant-upcoming__settings input[type="password"] { width: 300px; max-width: 100%; }
      #${ROOT_ID} .ant-upcoming__width { margin-top: 8px; width: fit-content; }
      #${ROOT_ID} .ant-upcoming__more { text-align: center; }
      #${ROOT_ID} .ant-upcoming__results {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
        gap: 14px; padding: 14px;
      }
      #${ROOT_ID} .ant-upcoming__date {
        grid-column: 1 / -1; margin: 8px 0 0; padding-bottom: 4px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14); font-size: 1.25em;
      }
      #${ROOT_ID} .ant-upcoming__date:first-child { margin-top: 0; }
      #${ROOT_ID} .ant-upcoming__card {
        display: grid; grid-template-columns: 147px minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr) auto;
        min-width: 0; height: 280px; overflow: hidden;
        background: rgba(0, 0, 0, 0.24); border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 6px;
      }
      #${ROOT_ID} .ant-upcoming__card[data-recent="true"] { outline: 1px solid #49b78c; }
      #${ROOT_ID} .ant-upcoming__card-header {
        grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center; gap: 8px; padding: 6px 10px;
        background: rgba(0, 0, 0, 0.28); border-bottom: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px;
      }
      #${ROOT_ID} .ant-upcoming__card-left-header { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #${ROOT_ID} .ant-upcoming__card-rating { grid-column: 2; text-align: center; white-space: nowrap; color: #f2db83; }
      #${ROOT_ID} .ant-upcoming__card-right-header {
        grid-column: 3; justify-self: end; min-width: 0; max-width: 100%;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      #${ROOT_ID}[data-combined="true"] .ant-upcoming__type--theatrical { color: #e6a825; font-weight: 600; }
      #${ROOT_ID}[data-combined="true"] .ant-upcoming__type--digital { color: #36c997; font-weight: 600; }
      #${ROOT_ID} .ant-upcoming__card-aside { grid-column: 1; grid-row: 2 / 4; overflow: hidden; background: #14171b; }
      #${ROOT_ID} .ant-upcoming__card-figure { margin: 0; height: 100%; }
      #${ROOT_ID} .ant-upcoming__poster { display: block; width: 100%; height: 100%; border: 0; padding: 0; background: none; cursor: zoom-in; }
      #${ROOT_ID} .ant-upcoming__card-image { display: block; width: 147px; height: 100%; object-fit: cover; }
      #${ROOT_ID} .ant-upcoming__card-body {
        grid-column: 2; grid-row: 2; display: flex; flex-direction: column;
        min-width: 0; min-height: 0; gap: 6px; padding: 8px 10px;
      }
      #${ROOT_ID} .ant-upcoming__card-title { margin: 0; font-size: 14px; line-height: 1.3; max-height: 3.9em; overflow: auto; flex-shrink: 0; }
      #${ROOT_ID} .ant-upcoming__genres { display: flex; flex-wrap: wrap; gap: 4px; list-style: none; margin: 0; padding: 0; flex-shrink: 0; }
      #${ROOT_ID} .ant-upcoming__genre {
        display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 11px;
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12);
      }
      #${ROOT_ID} .ant-upcoming__card-plot { margin: 0; font-size: 12px; line-height: 1.4; overflow: auto; flex: 1; min-height: 0; opacity: 0.9; }
      #${ROOT_ID} .ant-upcoming__card-footer {
        grid-column: 2; grid-row: 3; display: flex; align-items: center; gap: 8px;
        padding: 6px 10px; border-top: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px;
      }
      #${ROOT_ID} .ant-upcoming__card-left-footer { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #${ROOT_ID} .ant-upcoming__card-left-footer a,
      #${ROOT_ID} .ant-upcoming__card-right-header a { color: inherit; }
      #${ROOT_ID} .ant-upcoming__card-right-footer { margin-left: auto; flex-shrink: 0; white-space: nowrap; }
      #${ROOT_ID} .ant-upcoming__recent { color: #49b78c; margin-right: 5px; }
      #${ROOT_ID} .ant-upcoming__arr-actions { display: flex; flex-wrap: wrap; gap: 4px 10px; flex-shrink: 0; max-height: 52px; overflow: auto; font-size: 11px; }
      #${ROOT_ID} .ant-upcoming__arr-actions a { color: #49b78c; }
      #${ROOT_ID} .ant-upcoming__arr-add { padding: 0; border: 0; background: none; color: #f1c40f; font: inherit; cursor: pointer; }
      #${ROOT_ID} .ant-upcoming__arr-feedback { flex-basis: 100%; overflow-wrap: anywhere; }
      #${ROOT_ID} .ant-upcoming__arr-settings { margin-top: 8px; }
      #${ROOT_ID} .ant-upcoming__arr-server { margin: 8px 0 8px 12px; }
      #${ROOT_ID} .ant-upcoming__arr-server p { margin: 6px 0; overflow-wrap: anywhere; }
      :is(#${ROOT_ID} .ant-upcoming__arr-server, .ant-upcoming__arr-dialog) fieldset { display: flex; flex-wrap: wrap; gap: 10px; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; }
      :is(#${ROOT_ID} .ant-upcoming__arr-server, .ant-upcoming__arr-dialog) label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
      :is(#${ROOT_ID} .ant-upcoming__arr-server, .ant-upcoming__arr-dialog) :is(input:not([type="checkbox"]), select) { width: auto; min-width: 0; max-width: min(320px, 100%); }
      :is(#${ROOT_ID} .ant-upcoming__arr-server, .ant-upcoming__arr-dialog) input[type="checkbox"] { width: auto; }
      #${ROOT_ID} .ant-upcoming__arr-option-area { flex-basis: 100%; min-width: 0; }
      .ant-upcoming__arr-dialog { width: min(680px, calc(100vw - 32px)); box-sizing: border-box; max-height: 90vh; overflow: auto; padding: 20px; border: 1px solid #777; border-radius: 5px; background: #222; color: #eee; }
      .ant-upcoming__arr-dialog::backdrop { background: rgba(0, 0, 0, 0.65); }
      .ant-upcoming__arr-dialog h2 { margin: 0 0 15px; font-size: 18px; overflow-wrap: anywhere; }
      .ant-upcoming__arr-dialog form { display: flex; flex-direction: column; gap: 14px; }
      .ant-upcoming__arr-dialog p { margin: 0; overflow-wrap: anywhere; }
      .ant-upcoming__arr-dialog-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
      #${ROOT_ID} :is(.ant-upcoming__status, .ant-upcoming__message) { white-space: pre-line; }
      .ant-upcoming__lightbox { background: transparent; border: 0; box-sizing: border-box; height: 100vh; width: 100vw; margin: 0; max-height: none; max-width: none; padding: 4vh 4vw; }
      .ant-upcoming__lightbox::backdrop { background: rgba(0, 0, 0, 0.88); }
      .ant-upcoming__lightbox > img { display: block; height: 92vh; max-width: 92vw; width: auto; margin: 0 auto; object-fit: contain; }
      .ant-upcoming__lightbox-close { position: fixed; top: 18px; right: 18px; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: rgba(0, 0, 0, 0.65); color: #fff; cursor: pointer; font-size: 36px; line-height: 1; }
    `;
    document.head.append(style);

    const saved = GM_getValue(SETTINGS_KEY, {});
    const wrapper = element('div', 'thin');
    wrapper.id = ROOT_ID;
    const panel = element('section', 'box ant-upcoming__panel');
    const header = element('div', 'head ant-upcoming__head');
    header.append(element('span', null, 'Upcoming Releases'));

    const controls = element('div', 'ant-upcoming__section ant-upcoming__controls');
    const mode = element('select');
    Object.entries(RELEASE_VIEWS).forEach(([value, view]) =>
      mode.append(new Option(view.label, value))
    );
    mode.value = Object.hasOwn(RELEASE_VIEWS, saved?.mode) ? saved.mode : 'theatrical';

    const country = element('select');
    const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
    COUNTRIES.map((code) => [code, countryNames.of(code)])
      .sort((a, b) => a[1].localeCompare(b[1]))
      .forEach(([code, name]) => country.append(new Option(name, code)));
    country.append(new Option(`Browser (${countryNames.of(releaseCountry(''))})`, ''));
    country.value = COUNTRIES.includes(saved?.country) ? saved.country : '';

    const countryLabel = element('label', null, 'Country');
    const modeLabel = element('label', null, 'Releases');
    countryLabel.append(country);
    modeLabel.append(mode);
    controls.append(modeLabel, countryLabel);

    const bottomControls = element('div', 'ant-upcoming__section ant-upcoming__controls');
    const monthNavigation = [controls, bottomControls].map((container) => {
      const previous = element('button', 'ant-upcoming__btn', '← Previous month');
      previous.type = 'button';
      const monthSelect = element('select', 'ant-upcoming__month');
      monthSelect.setAttribute('aria-label', 'Month');
      const next = element('button', 'ant-upcoming__btn', 'Next month →');
      next.type = 'button';
      const current = element('button', 'ant-upcoming__btn', 'This month');
      current.type = 'button';
      container.append(previous, monthSelect, next, current);
      return { previous, monthSelect, next, current };
    });
    const monthControls = monthNavigation.flatMap((navigation) => Object.values(navigation));
    const refresh = element('button', 'ant-upcoming__btn', 'Refresh');
    refresh.type = 'button';
    let month = monthRange(new Date()).from.slice(0, 7);
    let fromToday = true;
    controls.append(refresh);

    const settings = element('details', 'ant-upcoming__section ant-upcoming__settings');
    settings.append(element('summary', null, 'Settings'));
    const widthLabel = element('label', 'ant-upcoming__width');
    const fullWidth = element('input');
    fullWidth.type = 'checkbox';
    fullWidth.checked = saved?.fullWidth !== false;
    widthLabel.append(fullWidth, 'Full page width');
    settings.append(widthLabel);

    const languageLabel = element('label', null, 'IMDb language');
    const language = element('select');
    Object.entries(IMDB_LANGUAGES).forEach(([code, name]) =>
      language.append(new Option(name, code))
    );
    language.value = Object.hasOwn(IMDB_LANGUAGES, saved?.language) ? saved.language : 'en-US';
    languageLabel.append(language);
    const languageHint = element(
      'p',
      null,
      'IMDb plots, genres and other details use this language where available, with English fallback.'
    );
    languageHint.id = `${ROOT_ID}-language-hint`;
    language.setAttribute('aria-describedby', languageHint.id);
    settings.append(languageLabel, languageHint);

    const titleCountryLabel = element('label', null, 'Title country / region (AKA)');
    const titleCountry = element('select');
    titleCountry.append(new Option('Use release country', ''));
    for (const option of country.options)
      if (option.value) titleCountry.append(new Option(option.text, option.value));
    titleCountry.value = COUNTRIES.includes(saved?.titleCountry) ? saved.titleCountry : '';
    titleCountryLabel.append(titleCountry);
    const titleCountryHint = element(
      'p',
      null,
      'Regional titles (AKAs) are available for more countries than translated plots and details. This title preference does not change the release-country filter or IMDb language setting.'
    );
    titleCountryHint.id = `${ROOT_ID}-title-country-hint`;
    titleCountry.setAttribute('aria-describedby', titleCountryHint.id);
    settings.append(titleCountryLabel, titleCountryHint);

    const settingsForm = element('form');
    const apiLabel = element('label', null, 'ANT API Key');
    const apiInput = element('input');
    apiInput.type = 'password';
    apiInput.autocomplete = 'off';
    apiInput.required = true;
    apiInput.setAttribute('aria-label', 'ANT API Key');
    apiLabel.append(apiInput);
    const saveKey = element('button', 'ant-upcoming__btn', 'Save');
    saveKey.type = 'submit';
    const removeKey = element('button', 'ant-upcoming__btn', 'Remove key');
    removeKey.type = 'button';
    const settingsStatus = element('span');
    settingsStatus.setAttribute('role', 'status');
    settingsForm.append(apiLabel, saveKey, removeKey, settingsStatus);
    settings.append(settingsForm);

    const searchPanel = element('details', 'ant-upcoming__section ant-upcoming__search');
    searchPanel.append(element('summary', null, 'Search'));
    const searchForm = element('form');
    const searchInputs = {};
    const searchOptions = {};
    const searchHint = element(
      'p',
      null,
      'Separate names or genres with commas. All requires every entry; Any requires at least one. Exclude removes matching releases.'
    );
    searchHint.id = `${ROOT_ID}-search-hint`;
    for (const [field, label] of Object.entries({
      title: 'Title',
      name: 'Cast or director',
      genre: 'Genre'
    })) {
      const input = element('input');
      input.type = 'search';
      input.autocomplete = 'off';
      const fieldLabel = element('label', null, label);
      fieldLabel.append(input);
      const fieldGroup = element('div', 'ant-upcoming__search-field');
      fieldGroup.append(fieldLabel);
      if (field !== 'title') {
        input.setAttribute('aria-describedby', searchHint.id);
        const match = element('select');
        match.setAttribute('aria-label', `${label} matching`);
        match.append(new Option('All', 'all'), new Option('Any', 'any'));
        const exclude = element('input');
        exclude.type = 'checkbox';
        exclude.setAttribute('aria-label', `Exclude matching ${label.toLowerCase()}`);
        const excludeLabel = element('label');
        excludeLabel.append(exclude, 'Exclude');
        fieldGroup.append(match, excludeLabel);
        searchOptions[field] = { match, exclude };
      }
      searchForm.append(fieldGroup);
      searchInputs[field] = input;
    }
    const clearSearch = element('button', 'ant-upcoming__btn', 'Clear');
    clearSearch.type = 'button';
    searchForm.append(clearSearch);
    const searchStatus = element('p');
    searchStatus.setAttribute('role', 'status');
    searchPanel.append(searchForm, searchHint, searchStatus);

    function updateKeyField() {
      apiInput.value = '';
      apiInput.placeholder = savedApiKey() ? '•••••••• (saved)' : 'Enter your ANT Search API key';
      removeKey.disabled = !savedApiKey();
    }
    updateKeyField();

    const source = element('p', 'ant-upcoming__section');
    const status = element('p', 'ant-upcoming__status');
    status.setAttribute('role', 'status');
    const apiStatus = element('p', 'ant-upcoming__api-status');
    apiStatus.setAttribute('role', 'status');
    const backgroundStatus = element('p', 'ant-upcoming__background-status');
    settings.append(status, apiStatus, backgroundStatus);
    const message = element('p', 'ant-upcoming__section ant-upcoming__message');
    message.setAttribute('role', 'status');
    const results = element('div', 'ant-upcoming__results');
    const moreRow = element('div', 'ant-upcoming__section ant-upcoming__more');
    const more = element('button', 'ant-upcoming__btn', 'Load more releases');
    more.type = 'button';
    moreRow.append(more);
    moreRow.hidden = true;

    panel.append(
      header,
      controls,
      settings,
      searchPanel,
      source,
      message,
      results,
      moreRow,
      bottomControls
    );
    wrapper.classList.toggle('ant-upcoming--full', fullWidth.checked);
    wrapper.append(panel);
    content.replaceChildren(wrapper);
    document.title = `Upcoming — ${location.hostname}`;

    let generation = 0;
    let calendar;
    let torrentGeneration = 0;
    let torrentRetry;
    let forceTorrentCheck = false;
    let torrentMatches = [];
    let searching = false;
    let searchTimer;
    let visibleReleases = [];
    let renderedCount = 0;
    let backgroundGeneration = 0;
    let backgroundTimer;
    const arr = mountArrIntegration(settings, results);

    function searchFilters() {
      return Object.fromEntries(
        Object.entries(searchInputs).map(([field, input]) => [field, input.value.trim()])
      );
    }

    function appendReleases(count = CARD_PAGE_SIZE) {
      const next = visibleReleases.slice(renderedCount, renderedCount + count);
      renderReleases(results, next, true, visibleReleases[renderedCount - 1]?.date);
      renderedCount += next.length;
      moreRow.hidden = renderedCount >= visibleReleases.length;
      markRecentTorrents(torrentMatches);
      arr.update();
    }

    function updateVisibleReleases(keepCount = false) {
      const previousCount = renderedCount;
      const region = RELEASE_VIEWS[mode.value].modes.includes('digital')
        ? 'US'
        : releaseCountry(country.value);
      const releases = searching
        ? searchReleases(
            [
              ...readReleaseCache(language.value, titleCountry.value).flatMap(
                (entry) => entry.releases
              ),
              ...(calendar?.releases || [])
            ].filter((release) => release.country === region),
            searchFilters(),
            Object.fromEntries(
              Object.entries(searchOptions).map(([field, optionControls]) => [
                field,
                { match: optionControls.match.value, exclude: optionControls.exclude.checked }
              ])
            )
          )
        : calendar?.releases || [];
      visibleReleases = sortReleases(releases);
      wrapper.dataset.combined = String(searching || RELEASE_VIEWS[mode.value].modes.length > 1);
      results.replaceChildren();
      renderedCount = 0;
      appendReleases(keepCount ? Math.max(CARD_PAGE_SIZE, previousCount) : CARD_PAGE_SIZE);
      searchStatus.textContent = `${searching ? `${visibleReleases.length} matching releases. ` : ''}Search all cached months for the selected country and language. Results update as background months load.`;
      if (calendar) {
        status.textContent = `${visibleReleases.length ? `${visibleReleases.length} releases` : 'No releases found'} for ${searching ? 'the current search' : `this month${fromToday ? ' from today' : ''}`}.${!searching && calendar.cached ? ' Cached for up to 24 hours; Refresh checks for updates.' : ''}${!searching && calendar.notices.length ? `\n${calendar.notices.join('\n')}` : ''}`;
        const notices = searching ? [] : [...calendar.notices];
        if (!notices.length && !searching && !visibleReleases.length)
          notices.push('No releases found for this month.');
        message.textContent = notices.join('\n');
      }
    }

    function updateSearch() {
      clearTimeout(searchTimer);
      const wasSearching = searching;
      searching = Object.values(searchFilters()).some(Boolean);
      updateVisibleReleases();
      if (searching !== wasSearching) void refreshTorrentMatches();
    }
    searchForm.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(updateSearch, 200);
    });
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      updateSearch();
    });
    clearSearch.addEventListener('click', () => {
      Object.values(searchInputs).forEach((input) => {
        input.value = '';
      });
      Object.values(searchOptions).forEach(({ match, exclude }) => {
        match.value = 'all';
        exclude.checked = false;
      });
      updateSearch();
    });
    more.addEventListener('click', () => appendReleases());
    if (typeof IntersectionObserver === 'function') {
      const scrollObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting) && !moreRow.hidden) appendReleases();
        },
        { rootMargin: '400px' }
      );
      scrollObserver.observe(moreRow);
    }

    async function prefetchMonths(region, token) {
      const selectedLanguage = language.value;
      const selectedTitleCountry = titleCountry.value;
      const currentMonth = monthRange(new Date()).from.slice(0, 7);
      const months = [...new Set([month, ...calendarMonths(currentMonth)])];
      const notices = [];
      for (const value of months) {
        if (token !== backgroundGeneration) return;
        backgroundStatus.textContent = `Caching releases for ${value}…`;
        try {
          const data = await loadReleases(
            {
              ...monthRange(new Date(`${value}-01T12:00:00`)),
              mode: region === 'US' ? 'movies' : 'theatrical',
              country: region,
              language: selectedLanguage,
              titleCountry: selectedTitleCountry
            },
            () => {}
          );
          if (token !== backgroundGeneration) return;
          notices.push(...data.notices);
          if (searching && !data.cached) updateVisibleReleases(true);
        } catch (error) {
          notices.push(error.message);
        }
      }
      if (token !== backgroundGeneration) return;
      backgroundStatus.textContent = `Background caching finished for ${months.length} months.${notices.length ? ` Some sources could not be cached: ${[...new Set(notices)].join(' ')}` : ''}`;
    }

    function saveSettings() {
      GM_setValue(SETTINGS_KEY, {
        mode: mode.value,
        country: country.value,
        language: language.value,
        titleCountry: titleCountry.value,
        fullWidth: fullWidth.checked
      });
    }

    fullWidth.addEventListener('change', () => {
      wrapper.classList.toggle('ant-upcoming--full', fullWidth.checked);
      saveSettings();
    });

    function markRecentTorrents(records = []) {
      torrentMatches = records;
      for (const card of results.querySelectorAll('.ant-upcoming__card')) {
        const found = records.some((record) => record.imdbId === card.dataset.imdbId);
        card.dataset.recent = String(found);
        const link = card.querySelector('.ant-upcoming__card-right-footer');
        const title = card.querySelector('.ant-upcoming__card-title').textContent;
        link.replaceChildren();
        if (found) {
          const marker = element('span', 'ant-upcoming__recent', '●');
          marker.setAttribute('aria-hidden', 'true');
          link.append(marker);
        }
        link.append(found ? 'View torrents' : 'Search torrents');
        link.title = found
          ? 'Matching IMDb ID in ANT torrent results saved during the past 14 days.'
          : '';
        link.setAttribute(
          'aria-label',
          `${found ? 'View' : 'Search'} torrents for ${title}${found ? ' (saved match)' : ''}`
        );
      }
    }

    async function refreshTorrentMatches(force = false) {
      forceTorrentCheck ||= force;
      const requestGeneration = ++torrentGeneration;
      clearTimeout(torrentRetry);
      const apiKey = savedApiKey();
      if (!apiKey) {
        forceTorrentCheck = false;
        apiStatus.textContent = '';
        markRecentTorrents();
        return;
      }
      apiStatus.textContent = 'Checking recent ANT torrents…';
      const forceCheck = forceTorrentCheck;
      forceTorrentCheck = false;
      try {
        const data = await loadRecentTorrents(apiKey, forceCheck, (progress) => {
          if (requestGeneration !== torrentGeneration || savedApiKey() !== apiKey) return;
          markRecentTorrents(progress.records);
          apiStatus.textContent = `Checking recent ANT torrents… ${progress.pages} of up to 3 pages checked.`;
        });
        if (forceCheck && data.retryAfter) forceTorrentCheck = true;
        if (requestGeneration !== torrentGeneration || savedApiKey() !== apiKey || data.cancelled)
          return;
        if (forceTorrentCheck && !data.retryAfter) return refreshTorrentMatches();
        markRecentTorrents(data.records);
        if (data.stopped) {
          apiStatus.textContent = TORRENT_STOPPED_NOTICE;
        } else if (data.retryAfter) {
          apiStatus.textContent = `Checking recent ANT torrents in ${Math.ceil(data.retryAfter / 1000)} seconds…`;
          torrentRetry = setTimeout(() => void refreshTorrentMatches(), data.retryAfter);
        } else {
          const marker = element('span', 'ant-upcoming__recent', '●');
          marker.setAttribute('aria-hidden', 'true');
          apiStatus.replaceChildren(
            marker,
            `Saved torrent match · Latest ANT movie results checked at ${new Date(data.savedAt).toLocaleTimeString()}.${data.cached ? ' Cached for up to 2 minutes.' : ''} Matches retained for 14 days.`
          );
        }
      } catch (error) {
        if (requestGeneration !== torrentGeneration) return;
        markRecentTorrents(error.records);
        apiStatus.textContent = error.stopped
          ? TORRENT_STOPPED_NOTICE
          : `Recent ANT torrents could not be checked.${error.records?.length ? ' Matches saved during the past 14 days are still shown.' : ''} Check the API key in Settings (Search access required), then use Refresh to retry.`;
      }
    }

    settingsForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const apiKey = apiInput.value.trim();
      if (!apiKey || /\s/.test(apiKey)) {
        settingsStatus.textContent = 'Enter an API key without spaces.';
        return;
      }
      if (apiKey !== savedApiKey()) GM_setValue(TORRENT_CACHE_KEY, encodeStored(null));
      GM_setValue(API_KEY_STORAGE, encodeStored(apiKey));
      updateKeyField();
      settingsStatus.textContent = `API key saved for ${location.hostname}.`;
      void refreshTorrentMatches();
    });
    removeKey.addEventListener('click', () => {
      GM_setValue(API_KEY_STORAGE, encodeStored(''));
      GM_setValue(TORRENT_CACHE_KEY, encodeStored(null));
      updateKeyField();
      settingsStatus.textContent = 'API key removed.';
      void refreshTorrentMatches();
    });

    function renderCalendar() {
      updateVisibleReleases();

      const selectedModes = RELEASE_VIEWS[mode.value].modes;
      const includesDigital = selectedModes.includes('digital');
      const region = includesDigital ? 'US' : releaseCountry(country.value);
      source.replaceChildren(
        externalLink('IMDb movies', `https://www.imdb.com/calendar/?region=${region}&type=MOVIE`)
      );
      if (includesDigital) {
        source.append(
          ' + ',
          externalLink(
            'DVD Release Dates (US)',
            `${DVD_ORIGIN}/digital-releases/${month.slice(0, 4)}/${Number(month.slice(5))}/`
          )
        );
      }
      source.append(' · Only releases with a confirmed day are shown.');
    }

    async function refreshPage(force = false) {
      const requestGeneration = ++generation;
      calendar = undefined;
      const backgroundToken = ++backgroundGeneration;
      clearTimeout(backgroundTimer);
      ++torrentGeneration;
      clearTimeout(torrentRetry);
      apiStatus.textContent = '';
      if (force) void refreshTorrentMatches(true);
      const today = new Date();
      monthNavigation.forEach(({ monthSelect }) => {
        monthSelect.replaceChildren(
          ...calendarMonths(month, today).map(
            (value) =>
              new Option(
                new Date(`${value}-01T12:00:00`).toLocaleDateString(undefined, {
                  month: 'long',
                  year: 'numeric'
                }),
                value
              )
          )
        );
        monthSelect.value = month;
      });
      const selectedModes = RELEASE_VIEWS[mode.value].modes;
      const includesDigital = selectedModes.includes('digital');
      const options = {
        ...monthRange(new Date(`${month}-01T12:00:00`)),
        mode: mode.value,
        country: includesDigital ? 'US' : releaseCountry(country.value),
        language: language.value,
        titleCountry: titleCountry.value
      };
      if (fromToday && month === monthRange(today).from.slice(0, 7)) {
        options.from = dateValue({
          year: today.getFullYear(),
          month: today.getMonth() + 1,
          day: today.getDate()
        });
      }
      countryLabel.hidden = includesDigital;
      wrapper.dataset.combined = String(selectedModes.length > 1);
      status.textContent = 'Loading releases…';
      message.textContent = 'Loading releases…';
      source.replaceChildren();
      results.replaceChildren();
      moreRow.hidden = true;
      results.setAttribute('aria-busy', 'true');
      [mode, country, language, titleCountry, ...monthControls, refresh].forEach((control) => {
        control.disabled = true;
      });
      const onProgress = (text) => {
        if (requestGeneration === generation) {
          status.textContent = text;
          message.textContent = text;
          if (initialLoading) initialLoading.textContent = text;
        }
      };
      try {
        saveSettings();
        const data = await loadReleases(options, onProgress, force);
        if (requestGeneration !== generation) return;
        calendar = data;
        renderCalendar();
        if (!force) void refreshTorrentMatches();
      } catch (error) {
        if (requestGeneration === generation) {
          status.textContent = `Could not load releases: ${error.message} Use Refresh to retry.`;
          message.textContent = status.textContent;
          if (searching) updateVisibleReleases();
        }
      } finally {
        if (requestGeneration === generation) {
          results.setAttribute('aria-busy', 'false');
          [mode, country, language, titleCountry, ...monthControls, refresh].forEach((control) => {
            control.disabled = false;
          });
          requestAnimationFrame(() => {
            initialStyle?.remove();
            initialLoading?.remove();
          });
          backgroundTimer = setTimeout(
            () => void prefetchMonths(options.country, backgroundToken),
            100
          );
        }
      }
    }

    function selectMonth(value) {
      month = value;
      fromToday = false;
      void refreshPage();
    }

    monthNavigation.forEach(({ previous, monthSelect, next, current }) => {
      previous.addEventListener('click', () => selectMonth(shiftMonth(month, -1)));
      next.addEventListener('click', () => selectMonth(shiftMonth(month, 1)));
      current.addEventListener('click', () => selectMonth(monthRange(new Date()).from.slice(0, 7)));
      monthSelect.addEventListener('change', () => selectMonth(monthSelect.value));
    });
    mode.addEventListener('change', () => {
      void refreshPage();
    });
    country.addEventListener('change', () => {
      void refreshPage();
    });
    language.addEventListener('change', () => {
      void refreshPage();
    });
    titleCountry.addEventListener('change', () => {
      void refreshPage();
    });
    refresh.addEventListener('click', () => {
      arr.refresh();
      void refreshPage(true);
    });
    void refreshPage();
  }

  function init() {
    cleanOldCaches();
    addNavigation();
    if (isUpcomingPage) mountPage();
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
