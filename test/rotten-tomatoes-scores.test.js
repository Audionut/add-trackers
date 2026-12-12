const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const TARGETS = [
  {
    name: 'ant-imdb-combined',
    path: resolve(__dirname, '..', 'ant-imdb-combined.user.js'),
    cachePrefix: 'ant_imdb_supplemental_',
    buildTrackerLinks(
      rtHref,
      { extraBeforeRt = '', extraAfterRt = '', tmdbHref = '', tmdbScore = '' } = {}
    ) {
      const links = [];
      if (extraBeforeRt) {
        links.push({ tag: 'a', href: extraBeforeRt, classes: [], ancestors: [] });
      }
      if (rtHref) {
        links.push({
          tag: 'a',
          href: rtHref,
          classes: [],
          ancestors: [['box', 'torrent_ratings']]
        });
      }
      if (extraAfterRt) {
        links.push({ tag: 'a', href: extraAfterRt, classes: [], ancestors: [] });
      }
      if (tmdbHref) {
        links.push({
          tag: 'a',
          href: tmdbHref,
          classes: [],
          ancestors: [['box', 'torrent_ratings']]
        });
      }
      const extras = [];
      if (tmdbScore) {
        extras.push({
          id: 'tmdbrating',
          textContent: tmdbScore,
          parentElement: { textContent: `${tmdbScore} / 100` },
          ancestors: [['box', 'torrent_ratings']]
        });
        extras.push({
          id: 'tmdbratingvotecount',
          textContent: '2,450',
          ancestors: [['box', 'torrent_ratings']]
        });
      }
      return { links, extras };
    }
  },
  {
    name: 'unit3d-imdb-combined',
    path: resolve(__dirname, '..', 'UNIT3D_based', 'unit3d-imdb-combined.user.js'),
    cachePrefix: 'unit3d_imdb_supplemental_',
    buildTrackerLinks(
      rtHref,
      { extraBeforeRt = '', extraAfterRt = '', tmdbHref = '', tmdbScore = '' } = {}
    ) {
      const links = [];
      if (extraBeforeRt) {
        links.push({ tag: 'a', href: extraBeforeRt, classes: [], ancestors: [] });
      }
      if (rtHref) {
        links.push({
          tag: 'a',
          href: rtHref,
          classes: ['meta-id-tag'],
          ancestors: [['meta__rotten'], ['meta__ids']]
        });
      }
      if (extraAfterRt) {
        links.push({ tag: 'a', href: extraAfterRt, classes: [], ancestors: [] });
      }
      if (tmdbHref) {
        links.push({
          tag: 'a',
          href: tmdbHref,
          classes: ['meta-id-tag'],
          ancestors: [['meta__tmdb'], ['meta__ids']]
        });
      }
      const extras = [];
      if (tmdbScore) {
        extras.push({
          classes: ['work__rating-text'],
          textContent: `${tmdbScore}%`,
          attributes: { title: '2,450 votes' },
          ancestors: []
        });
      }
      return { links, extras };
    }
  }
];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function buildScorecardHtml(payload, consensus = '') {
  const script = payload
    ? `<script id="media-scorecard-json" type="application/json">${JSON.stringify(payload)}</script>`
    : '';
  const consensusHtml = consensus ? `<div id="critics-consensus"><p>${consensus}</p></div>` : '';
  return `<!doctype html><html><body>${script}${consensusHtml}</body></html>`;
}

function buildLetterboxdHtml(ratingValue = '3.6', ratingCount = 12000) {
  const ld = JSON.stringify({
    '@type': 'Movie',
    aggregateRating: { ratingValue, ratingCount }
  });
  return `<!doctype html><html><body><a data-track-action="IMDb" href="https://www.imdb.com/title/tt0499556/">IMDb</a><script type="application/ld+json">${ld}</script></body></html>`;
}

function buildMetacriticHtml(type, score, count) {
  const label = type === 'critic' ? 'Metascore' : 'User score';
  const denom = type === 'critic' ? '100' : '10';
  const countLabel = type === 'critic' ? 'Critic Reviews' : 'User Ratings';
  return `<!doctype html><html><head><title>Synthetic Title</title></head><body><div>${label} ${score} out of ${denom} Based on ${count} ${countLabel} 60% Positive 12 Reviews 20% Mixed 4 Reviews 20% Negative 4 Reviews</div></body></html>`;
}

class MinimalElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.className = '';
    this.textContent = '';
    this.href = '';
    this.src = '';
    this.alt = '';
    this.title = '';
    this.target = '';
    this.rel = '';
    this.attributes = new Map();
    this.children = [];
  }

  getAttribute(name) {
    if (name === 'href') return this.href || this.attributes.get('href') || null;
    if (name === 'title') return this.title || this.attributes.get('title') || null;
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (name === 'href') this.href = String(value);
    if (name === 'title') this.title = String(value);
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  append(...nodes) {
    nodes.forEach((node) => this.appendChild(node));
  }

  findAll(predicate, results = []) {
    if (predicate(this)) results.push(this);
    this.children.forEach((child) => {
      if (child instanceof MinimalElement) child.findAll(predicate, results);
    });
    return results;
  }
}

class MinimalDOMParser {
  parseFromString(html) {
    const text = String(html || '');
    const jsonMatch = text.match(
      /<script[^>]+id=["']media-scorecard-json["'][^>]*>([\s\S]*?)<\/script>/i
    );
    const consensusMatch = text.match(
      /<div[^>]+id=["']critics-consensus["'][^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i
    );
    const ldMatches = [
      ...text.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
    ];
    const imdbLinkMatch = text.match(
      /<a[^>]+data-track-action=["']IMDb["'][^>]+href=["']([^"']+)["']/i
    );
    const titleMatch = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const plainBody = text.replace(/<[^>]+>/g, ' ');
    return {
      body: { textContent: plainBody },
      getElementById(id) {
        if (id === 'media-scorecard-json' && jsonMatch) return { textContent: jsonMatch[1] };
        return null;
      },
      querySelector(selector) {
        if (selector === '#critics-consensus p' && consensusMatch) {
          return { textContent: consensusMatch[1].replace(/<[^>]+>/g, '') };
        }
        if (selector === '[data-track-action="IMDb"]' && imdbLinkMatch) {
          return { href: imdbLinkMatch[1] };
        }
        if (selector === 'script[type="application/ld+json"]' && ldMatches[0]) {
          return { textContent: ldMatches[0][1] };
        }
        if (selector === 'title' && titleMatch) {
          return { textContent: titleMatch[1] };
        }
        return null;
      },
      querySelectorAll(selector) {
        if (selector === 'script[type="application/ld+json"]') {
          return ldMatches.map((match) => ({ textContent: match[1] }));
        }
        return [];
      }
    };
  }
}

function matchesSimpleNode(node, part) {
  const withoutAttrs = part.replace(/\[[^\]]*\]/g, '');
  const tagMatch = withoutAttrs.match(/^([a-z]+)/i);
  if (tagMatch && (node.tag || '').toLowerCase() !== tagMatch[1].toLowerCase()) return false;
  const idMatch = withoutAttrs.match(/#([a-z0-9_-]+)/i);
  if (idMatch && node.id !== idMatch[1]) return false;
  const classMatches = [...withoutAttrs.matchAll(/\.([a-z0-9_-]+)/gi)].map((m) => m[1]);
  if (classMatches.length) {
    const nodeClasses = new Set(node.classes || []);
    if (!classMatches.every((cls) => nodeClasses.has(cls))) return false;
  }
  const attrMatches = [...part.matchAll(/\[href\*=["']([^"']+)["']\]/gi)];
  for (const attr of attrMatches) {
    if (!String(node.href || '').includes(attr[1])) return false;
  }
  return true;
}

function matchesSelector(node, selector) {
  return selector
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .some((branch) => {
      const tokens = branch.split(/\s+/).filter(Boolean);
      const leaf = tokens[tokens.length - 1];
      if (!matchesSimpleNode(node, leaf)) return false;
      if (tokens.length === 1) return true;
      const ancestorTokens = tokens.slice(0, -1);
      const ancestors = node.ancestors || [];
      return ancestorTokens.every((token) =>
        ancestors.some((ancestorClasses) =>
          matchesSimpleNode({ classes: ancestorClasses, tag: '' }, token)
        )
      );
    });
}

function createFakeDate(startMs) {
  let currentMs = startMs;
  class FakeDate extends Date {
    constructor(...args) {
      if (args.length === 0) super(currentMs);
      else super(...args);
    }

    static now() {
      return currentMs;
    }
  }
  return {
    FakeDate,
    get now() {
      return currentMs;
    },
    set(ms) {
      currentMs = ms;
    },
    advance(ms) {
      currentMs += ms;
    }
  };
}

function loadTarget(
  target,
  {
    rtPageUrl = '',
    extraBeforeRt = '',
    extraAfterRt = '',
    tmdbPageUrl = '',
    tmdbScore = '',
    responses = {},
    initialCache = {},
    onSetValue = null,
    startTime = Date.UTC(2026, 5, 1, 12, 0, 0)
  } = {}
) {
  const source = readFileSync(target.path, 'utf8');
  const clock = createFakeDate(startTime);
  const storage = new Map();
  Object.entries(initialCache).forEach(([imdbId, entry]) => {
    const isRawEnvelope =
      entry &&
      typeof entry === 'object' &&
      Object.prototype.hasOwnProperty.call(entry, '__raw') &&
      Object.prototype.hasOwnProperty.call(entry, '__timestamp');
    const payload = isRawEnvelope ? entry.__raw : entry;
    const timestamp = isRawEnvelope ? entry.__timestamp : clock.now;
    storage.set(
      `${target.cachePrefix}${imdbId}`,
      JSON.stringify({ data: JSON.stringify(payload), timestamp })
    );
  });

  const { links, extras } = target.buildTrackerLinks(rtPageUrl, {
    extraBeforeRt,
    extraAfterRt,
    tmdbHref: tmdbPageUrl,
    tmdbScore
  });
  const domNodes = [
    ...links.map((node) => ({
      ...node,
      getAttribute(name) {
        return name === 'href' ? node.href : null;
      }
    })),
    ...extras.map((node) => ({
      ...node,
      getAttribute(name) {
        return node.attributes?.[name] ?? null;
      }
    }))
  ];

  const requests = [];
  const context = {
    Date: clock.FakeDate,
    URL,
    URLSearchParams,
    DOMParser: MinimalDOMParser,
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    btoa,
    Intl,
    console,
    setTimeout,
    clearTimeout,
    location: {
      href: 'https://example.invalid/torrents/similar/1',
      origin: 'https://example.invalid',
      pathname: '/torrents/similar/1',
      search: ''
    },
    document: {
      readyState: 'loading',
      addEventListener() {},
      dispatchEvent() {},
      createElement(tagName) {
        return new MinimalElement(tagName);
      },
      getElementById() {
        return null;
      },
      querySelector(selector) {
        return domNodes.find((node) => matchesSelector(node, selector)) || null;
      },
      querySelectorAll(selector) {
        return domNodes.filter((node) => matchesSelector(node, selector));
      }
    },
    LZString: {
      compress: (value) => value,
      decompress: (value) => value
    },
    GM_registerMenuCommand() {},
    GM_xmlhttpRequest(options) {
      requests.push(options.url);
      const rawResponse =
        typeof responses === 'function'
          ? responses(options.url, requests.length)
          : responses[options.url];
      const deliver = (response) => {
        if (!response) {
          options.onload({ finalUrl: options.url, status: 404, responseText: '' });
          return;
        }
        if (response.networkError) {
          options.onerror();
          return;
        }
        options.onload({
          finalUrl: response.finalUrl ?? options.url,
          status: response.status ?? 200,
          responseText: response.body ?? ''
        });
      };
      if (rawResponse && Number.isFinite(rawResponse.delayMs)) {
        setTimeout(() => deliver(rawResponse), rawResponse.delayMs);
      } else {
        deliver(rawResponse);
      }
    },
    GM: {
      async getValue(key, fallback) {
        return storage.has(key) ? storage.get(key) : fallback;
      },
      async setValue(key, value) {
        if (onSetValue) await onSetValue(key, value);
        storage.set(key, value);
      }
    }
  };

  const instrumented = source.replace(
    /\}\)\(\);\s*$/,
    `globalThis.__testExports = {
      ROTTEN_TOMATOES_CACHE_VERSION,
      SUPPLEMENTAL_MISS_TTL_MS,
      findRottenTomatoesUrl,
      fetchRottenTomatoesWithCache,
      fetchRottenTomatoesEntryWithCache,
      fetchRottenTomatoesData,
      fetchSupplementalRatings,
      readSupplementalProvidersCache,
      isValidCachedRottenTomatoes,
      formatRtPercent,
      formatRtCount,
      formatRtFreshnessDetail,
      appendSupplementalProviderCards,
      buildRatingsSnapshot,
      calculateAggregateScore,
      setPageContext({ imdbId, titleData, titleUpdatedAt }) {
        currentImdbId = imdbId;
        currentTitleData = titleData;
        currentTitleDataUpdatedAt = titleUpdatedAt ?? null;
        currentSupplementalRatings = createInitialSupplementalState();
      },
      setRottenTomatoesState(state) {
        currentSupplementalRatings.rottenTomatoes = state;
      },
      setSettings(partial) {
        settings = { ...DEFAULT_SETTINGS, ...partial };
      }
    };})();`
  );
  runInNewContext(instrumented, context);
  return { exports: context.__testExports, requests, storage, clock };
}

function wikidataUrlFor(imdbId) {
  const query = `SELECT * WHERE {?s wdt:P345 "${imdbId}". OPTIONAL { ?s wdt:P1258 ?Rotten_Tomatoes_ID. }}`;
  return `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
}

// Public example modeled on https://www.rottentomatoes.com/m/war media-scorecard-json
const WAR_URL = 'https://www.rottentomatoes.com/m/war';
const WAR_SCORECARD = {
  audienceScore: {
    averageRating: '3.2',
    bandedRatingCount: '250,000+ Ratings',
    certified: false,
    reviewsPageUrl: '/m/war/reviews/all-audience',
    scorePercent: '51%',
    sentiment: 'NEGATIVE',
    title: 'Popcornmeter'
  },
  criticsScore: {
    averageRating: '4.10',
    certified: false,
    likedCount: 8,
    notLikedCount: 50,
    ratingCount: 58,
    reviewCount: 58,
    reviewsPageUrl: '/m/war/reviews',
    scorePercent: '14%',
    sentiment: 'NEGATIVE',
    title: 'Tomatometer'
  }
};
const WAR_CONSENSUS = 'Synthetic consensus text for public War scorecard test.';

for (const target of TARGETS) {
  test(`${target.name}: parses current RT payload (m/war shape), renders freshness counts/icons, and feeds aggregate`, async () => {
    const { exports: api, requests } = loadTarget(target, {
      rtPageUrl: WAR_URL,
      responses: {
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });

    const data = await api.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(requests.length, 1);
    assert.equal(data.cacheVersion, api.ROTTEN_TOMATOES_CACHE_VERSION);
    assert.equal(data.consensus, WAR_CONSENSUS);
    assert.equal(data.url, WAR_URL);

    assert.equal(data.critic.percent, 14);
    assert.equal(data.critic.score, 41);
    assert.equal(data.critic.count, 58);
    assert.equal(data.critic.freshCount, 8);
    assert.equal(data.critic.rottenCount, 50);
    assert.equal(data.critic.certified, false);
    assert.equal(data.critic.status, 'rotten');
    assert.equal(data.critic.type, 'negative');
    assert.equal(data.critic.iconLabel, 'Rotten');
    assert.match(data.critic.icon, /^data:image\/png;base64,/);

    assert.equal(data.user.percent, 51);
    assert.equal(data.user.score, 64);
    assert.equal(data.user.count, 250000);
    assert.equal(data.user.countDisplay, '250,000+ Ratings');
    assert.equal(data.user.certified, false);
    assert.equal(data.user.status, 'spilled-popcorn');
    assert.equal(data.user.iconLabel, 'Spilled Popcorn');
    assert.match(data.user.icon, /^data:image\/svg\+xml;base64,/);

    const provider = { data, status: 'ready' };
    assert.equal(api.formatRtPercent(data.critic, provider), '14%');
    assert.equal(api.formatRtCount(data.critic, provider), '58 votes');
    assert.equal(
      api.formatRtFreshnessDetail(data.critic, provider),
      'Rotten · 8 Fresh / 50 Rotten'
    );
    assert.equal(api.formatRtPercent(data.user, provider), '51%');
    assert.equal(api.formatRtCount(data.user, provider), '250,000+');
    assert.equal(api.formatRtFreshnessDetail(data.user, provider), 'Spilled Popcorn');

    // End-to-end RT split card rendering carries icons, tooltips, and fresh/rotten counts.
    api.setSettings({ showRottenTomatoes: true });
    api.setRottenTomatoesState(provider);
    const cards = [];
    api.appendSupplementalProviderCards(cards);
    assert.equal(cards.length, 1);
    const images = cards[0].findAll((el) => el.tagName === 'IMG');
    assert.deepEqual(
      images.map((img) => ({ alt: img.alt, title: img.title })),
      [
        { alt: 'Rotten', title: 'Rotten' },
        { alt: 'Spilled Popcorn', title: 'Spilled Popcorn' }
      ]
    );
    const texts = cards[0].findAll((el) => el.textContent).map((el) => el.textContent);
    assert.ok(texts.includes('Rotten · 8 Fresh / 50 Rotten'));
    assert.ok(texts.includes('Spilled Popcorn'));
    assert.ok(texts.includes('58 votes'));
    assert.ok(texts.includes('250,000+'));

    api.setSettings({
      ratingsAggregateUseVoteCountWeighting: false,
      ratingsAggregateSources: {
        imdb: { enabled: false },
        metacritic: { enabled: false },
        rottenTomatoes: { enabled: true, option: 'critic', weight: 1 },
        tmdb: { enabled: false },
        letterboxd: { enabled: false }
      }
    });
    assert.equal(api.calculateAggregateScore({ ratingsSummary: {} }).score, 1.4);

    api.setSettings({
      ratingsAggregateUseVoteCountWeighting: false,
      ratingsAggregateSources: {
        imdb: { enabled: false },
        metacritic: { enabled: false },
        rottenTomatoes: { enabled: true, option: 'user', weight: 1 },
        tmdb: { enabled: false },
        letterboxd: { enabled: false }
      }
    });
    assert.equal(api.calculateAggregateScore({ ratingsSummary: {} }).score, 5.1);

    // Subsequent read comes from cache without another network request.
    const cached = await api.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(cached.critic.percent, 14);
    assert.equal(cached.critic.freshCount, 8);
    assert.equal(cached.critic.rottenCount, 50);
    assert.equal(requests.length, 1);
  });

  test(`${target.name}: resolves site-specific RT links, rejects search/non-title links, and falls back to multi-binding Wikidata`, async () => {
    // 1) Site-specific tracker link wins over an earlier generic page link and normalizes dereferrer/subpage URLs.
    const prioritized = loadTarget(target, {
      extraBeforeRt: 'https://www.rottentomatoes.com/m/unrelated_comment_link',
      rtPageUrl: 'https://dereferer.me/?https%3A%2F%2Fwww.rottentomatoes.com%2Fm%2Fwar%2Freviews',
      responses: {
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });
    assert.equal(prioritized.exports.findRottenTomatoesUrl(), WAR_URL);
    const prioritizedData = await prioritized.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(prioritizedData.critic.percent, 14);
    assert.deepEqual(prioritized.requests, [WAR_URL]);

    // 2) Tracker link pointing to an RT search page is ignored and falls back to Wikidata (skipping empty binding[0]).
    const wdUrl = wikidataUrlFor('tt0499556');
    const searchFallback = loadTarget(target, {
      rtPageUrl: 'https://www.rottentomatoes.com/search?search=War',
      responses: {
        [wdUrl]: {
          body: JSON.stringify({
            results: {
              bindings: [
                { s: { value: 'http://www.wikidata.org/entity/Q1' } },
                { Rotten_Tomatoes_ID: { value: '/m/war' } }
              ]
            }
          })
        },
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });
    assert.equal(searchFallback.exports.findRottenTomatoesUrl(), '');
    const searchRecovered = await searchFallback.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(searchRecovered.critic.percent, 14);
    assert.equal(searchRecovered.user.percent, 51);
    assert.deepEqual(searchFallback.requests, [wdUrl, WAR_URL]);

    // 3) Stale tracker title slug returning 404 or redirecting to non-title page falls back to Wikidata instead of using an unrelated page link or caching null.
    const staleSlugUrl = 'https://www.rottentomatoes.com/m/war_stale_slug';
    const unrelatedUrl = 'https://www.rottentomatoes.com/m/unrelated_comment_link';
    const brokenFallback = loadTarget(target, {
      rtPageUrl: staleSlugUrl,
      extraAfterRt: unrelatedUrl,
      responses: {
        [staleSlugUrl]: {
          status: 200,
          finalUrl: 'https://www.rottentomatoes.com/',
          body: buildScorecardHtml({ criticsScore: { scorePercent: '99%' } })
        },
        [unrelatedUrl]: {
          body: buildScorecardHtml({ criticsScore: { scorePercent: '99%' } })
        },
        [wdUrl]: {
          body: JSON.stringify({
            results: {
              bindings: [
                { Rotten_Tomatoes_ID: { value: 'm/war_dead_slug' } },
                { Rotten_Tomatoes_ID: { value: 'm/war' } }
              ]
            }
          })
        },
        'https://www.rottentomatoes.com/m/war_dead_slug': { status: 404, body: '' },
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });
    const brokenRecovered = await brokenFallback.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(brokenRecovered.url, WAR_URL);
    assert.equal(brokenRecovered.critic.percent, 14);
    assert.deepEqual(brokenFallback.requests, [
      staleSlugUrl,
      wdUrl,
      'https://www.rottentomatoes.com/m/war_dead_slug',
      WAR_URL
    ]);

    // 4) Transient 5xx errors throw instead of poisoning cache with null, and recover on retry.
    let attempts = 0;
    const transient = loadTarget(target, {
      rtPageUrl: WAR_URL,
      responses: (url) => {
        if (url === WAR_URL) {
          attempts += 1;
          return attempts === 1
            ? { status: 503, body: '' }
            : { status: 200, body: buildScorecardHtml(WAR_SCORECARD) };
        }
        return { status: 503, body: '' };
      }
    });
    await assert.rejects(
      () => transient.exports.fetchRottenTomatoesWithCache('tt0499556'),
      /HTTP 503/
    );
    const afterRetry = await transient.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(afterRetry.critic.percent, 14);
  });

  test(`${target.name}: handles Certified Fresh, Fresh, Rotten, Verified Hot, Upright, Spilled, Unknown icons and 0%/pre-threshold counts`, async () => {
    const certifiedUrl = 'https://www.rottentomatoes.com/m/synthetic_certified';
    const freshUrl = 'https://www.rottentomatoes.com/tv/synthetic_fresh';
    const legacyZeroUrl = 'https://www.rottentomatoes.com/m/synthetic_legacy_zero';
    const unscoredUrl = 'https://www.rottentomatoes.com/m/synthetic_unscored';
    const preThresholdUrl = 'https://www.rottentomatoes.com/m/synthetic_pre_threshold';

    const certifiedEnv = loadTarget(target, {
      rtPageUrl: certifiedUrl,
      responses: {
        [certifiedUrl]: {
          body: buildScorecardHtml({
            criticsScore: {
              averageRating: '8.90',
              certified: true,
              likedCount: 316,
              notLikedCount: 21,
              ratingCount: 337,
              scorePercent: '94%',
              sentiment: 'POSITIVE'
            },
            audienceScore: {
              averageRating: '4.7',
              bandedRatingCount: '5,000+ Verified Ratings',
              certified: true,
              scorePercent: '95%',
              sentiment: 'POSITIVE'
            }
          })
        }
      }
    });
    const certified = await certifiedEnv.exports.fetchRottenTomatoesData('tt9900001');
    assert.equal(certified.critic.percent, 94);
    assert.equal(certified.critic.certified, true);
    assert.equal(certified.critic.freshCount, 316);
    assert.equal(certified.critic.rottenCount, 21);
    assert.equal(certified.critic.iconLabel, 'Certified Fresh');
    assert.equal(
      certifiedEnv.exports.formatRtFreshnessDetail(certified.critic, { status: 'ready' }),
      'Certified Fresh · 316 Fresh / 21 Rotten'
    );
    assert.equal(certified.user.percent, 95);
    assert.equal(certified.user.certified, true);
    assert.equal(certified.user.status, 'verified-hot');
    assert.equal(certified.user.iconLabel, 'Verified Hot');
    assert.equal(
      certifiedEnv.exports.formatRtFreshnessDetail(certified.user, { status: 'ready' }),
      'Verified Hot'
    );

    const freshEnv = loadTarget(target, {
      rtPageUrl: freshUrl,
      responses: {
        [freshUrl]: {
          body: buildScorecardHtml({
            criticsScore: {
              certified: false,
              likedCount: 240,
              notLikedCount: 10,
              ratingCount: 250,
              scorePercent: '96%',
              sentiment: 'POSITIVE'
            },
            audienceScore: {
              bandedRatingCount: '25,000+ Ratings',
              certified: false,
              scorePercent: '97%',
              sentiment: 'POSITIVE'
            }
          })
        }
      }
    });
    const fresh = await freshEnv.exports.fetchRottenTomatoesData('tt9900002');
    assert.equal(fresh.critic.status, 'fresh');
    assert.equal(fresh.critic.iconLabel, 'Fresh');
    assert.equal(
      freshEnv.exports.formatRtFreshnessDetail(fresh.critic, { status: 'ready' }),
      'Fresh · 240 Fresh / 10 Rotten'
    );
    assert.equal(fresh.user.status, 'upright-popcorn');
    assert.equal(fresh.user.iconLabel, 'Upright Popcorn');

    const legacyEnv = loadTarget(target, {
      rtPageUrl: legacyZeroUrl,
      responses: {
        [legacyZeroUrl]: {
          body: buildScorecardHtml({
            criticsScore: { score: 0, reviewCount: 12 },
            audienceScore: { popcornScore: '0%', ratingCount: 25 }
          })
        }
      }
    });
    const zeroData = await legacyEnv.exports.fetchRottenTomatoesData('tt9900003');
    assert.equal(zeroData.critic.percent, 0);
    assert.equal(zeroData.critic.freshCount, null);
    assert.equal(zeroData.critic.rottenCount, null);
    assert.equal(zeroData.critic.iconLabel, 'Rotten');
    assert.equal(zeroData.user.percent, 0);
    assert.equal(zeroData.user.iconLabel, 'Spilled Popcorn');
    assert.equal(legacyEnv.exports.formatRtPercent(zeroData.critic, { status: 'ready' }), '0%');
    assert.equal(
      legacyEnv.exports.formatRtFreshnessDetail(zeroData.critic, { status: 'ready' }),
      'Rotten'
    );

    const unscoredEnv = loadTarget(target, {
      rtPageUrl: unscoredUrl,
      responses: {
        [unscoredUrl]: {
          body: buildScorecardHtml({
            criticsScore: { likedCount: 0, notLikedCount: 0, ratingCount: 0, reviewCount: 0 },
            audienceScore: { bandedRatingCount: '0 Verified Ratings', certified: false }
          })
        }
      }
    });
    const unscored = await unscoredEnv.exports.fetchRottenTomatoesData('tt9900004');
    assert.equal(unscored.critic.percent, null);
    assert.equal(unscored.critic.iconLabel, 'Unknown');
    assert.equal(unscored.user.percent, null);
    assert.equal(unscored.user.iconLabel, 'Unknown');
    assert.equal(
      unscoredEnv.exports.formatRtFreshnessDetail(unscored.critic, { status: 'ready' }),
      ''
    );
    assert.equal(
      unscoredEnv.exports.formatRtFreshnessDetail(unscored.user, { status: 'ready' }),
      ''
    );

    // Every critic and audience freshness state produces a distinct icon.
    assert.equal(
      new Set([
        certified.critic.icon,
        fresh.critic.icon,
        zeroData.critic.icon,
        unscored.critic.icon
      ]).size,
      4
    );
    assert.equal(
      new Set([certified.user.icon, fresh.user.icon, zeroData.user.icon, unscored.user.icon]).size,
      4
    );

    // Pre-threshold title with critic fresh/rotten counts but no published Tomatometer percent.
    const preThresholdEnv = loadTarget(target, {
      rtPageUrl: preThresholdUrl,
      responses: {
        [preThresholdUrl]: {
          body: buildScorecardHtml({
            criticsScore: { likedCount: 3, notLikedCount: 1 },
            audienceScore: {}
          })
        }
      }
    });
    const preThreshold = await preThresholdEnv.exports.fetchRottenTomatoesData('tt9900005');
    assert.equal(preThreshold.critic.percent, null);
    assert.equal(preThreshold.critic.count, 4);
    assert.equal(preThreshold.critic.freshCount, 3);
    assert.equal(preThreshold.critic.rottenCount, 1);
    assert.equal(
      preThresholdEnv.exports.formatRtFreshnessDetail(preThreshold.critic, { status: 'ready' }),
      '3 Fresh / 1 Rotten'
    );
    assert.equal(preThreshold.user.count, null);
    assert.equal(
      preThresholdEnv.exports.formatRtCount(preThreshold.user, { status: 'ready' }),
      'Unknown'
    );
  });

  test(`${target.name}: recovers stale null/v2 caches, enforces independent provider expiry & truthful updatedAt, and preserves concurrent sibling updates`, async () => {
    const startMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    const legacyT0 = startMs - 5 * DAY_MS;
    const imdbT0 = startMs - 2 * DAY_MS;
    const tmdbUrl = 'https://www.themoviedb.org/movie/12345';

    // 1) Legacy flat cache with stale rottenTomatoes: null + valid tmdb at T0.
    const env = loadTarget(target, {
      rtPageUrl: WAR_URL,
      tmdbPageUrl: tmdbUrl,
      tmdbScore: '74',
      startTime: startMs,
      initialCache: {
        tt0499556: {
          __raw: {
            rottenTomatoes: null,
            tmdb: { count: 2450, score: 7.4, title: 'War', url: tmdbUrl }
          },
          __timestamp: legacyT0
        }
      },
      responses: {
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });

    env.exports.setSettings({
      cacheExpiryDays: 7,
      showMetacritic: false,
      showRottenTomatoes: true,
      showTmdb: true,
      showLetterboxd: false
    });
    const titleData = {
      id: 'tt0499556',
      ratingsSummary: { aggregateRating: 6.2, voteCount: 100000 },
      titleText: { text: 'War' }
    };
    env.exports.setPageContext({ imdbId: 'tt0499556', titleData, titleUpdatedAt: imdbT0 });

    await env.exports.fetchSupplementalRatings('tt0499556', titleData);
    assert.deepEqual(env.requests, [WAR_URL]);
    const snap1 = env.exports.buildRatingsSnapshot('tt0499556', titleData);
    assert.equal(snap1.providers.imdb.updatedAt, imdbT0);
    assert.equal(snap1.providers.tmdb.updatedAt, legacyT0);
    assert.equal(snap1.providers.rottenTomatoes.updatedAt, startMs);
    assert.equal(snap1.providers.rottenTomatoes.data.critic.percent, 14);
    assert.equal(snap1.providers.rottenTomatoes.data.critic.freshCount, 8);

    // 2) Advance 3 days (now 8 days past legacyT0, 3 days past startMs):
    //    tmdb expires independently (not extended by RT write!), while RT stays cached with truthful updatedAt === startMs.
    env.clock.advance(3 * DAY_MS);
    const t2 = env.clock.now;
    await env.exports.fetchSupplementalRatings('tt0499556', titleData);
    assert.equal(env.requests.length, 1); // RT did NOT refetch; TMDB refreshed from embedded page score.
    const snap2 = env.exports.buildRatingsSnapshot('tt0499556', titleData);
    assert.equal(snap2.providers.imdb.updatedAt, imdbT0);
    assert.equal(snap2.providers.rottenTomatoes.updatedAt, startMs);
    assert.equal(snap2.providers.tmdb.updatedAt, t2);

    // 3) Versioned null miss caches for short miss TTL, reports truthful cached updatedAt, then recovers after miss TTL expires.
    const emptyPageUrl = 'https://www.rottentomatoes.com/m/synthetic_upcoming';
    let upcomingAvailable = false;
    const missEnv = loadTarget(target, {
      rtPageUrl: emptyPageUrl,
      startTime: startMs,
      responses: (url) => {
        if (url === emptyPageUrl) {
          return {
            status: 200,
            body: upcomingAvailable ? buildScorecardHtml(WAR_SCORECARD) : buildScorecardHtml(null)
          };
        }
        if (url.startsWith('https://query.wikidata.org/')) {
          return { status: 200, body: JSON.stringify({ results: { bindings: [] } }) };
        }
        return { status: 404, body: '' };
      }
    });
    const firstMiss = await missEnv.exports.fetchRottenTomatoesEntryWithCache('tt9900022');
    assert.equal(firstMiss.data, null);
    assert.equal(firstMiss.updatedAt, startMs);
    const reqCountAfterMiss = missEnv.requests.length;

    missEnv.clock.advance(1 * HOUR_MS);
    const cachedMiss = await missEnv.exports.fetchRottenTomatoesEntryWithCache('tt9900022');
    assert.equal(cachedMiss.data, null);
    assert.equal(cachedMiss.updatedAt, startMs);
    assert.equal(missEnv.requests.length, reqCountAfterMiss);

    upcomingAvailable = true;
    missEnv.clock.advance(missEnv.exports.SUPPLEMENTAL_MISS_TTL_MS);
    const recoveredAfterMissTtl =
      await missEnv.exports.fetchRottenTomatoesEntryWithCache('tt9900022');
    assert.equal(recoveredAfterMissTtl.data.critic.percent, 14);
    assert.equal(recoveredAfterMissTtl.updatedAt, missEnv.clock.now);

    // 4) Pre-v3 cached RT entry upgrades once to v3 (picking up freshCount/rottenCount), and invalid icons always invalidate.
    const legacyV2 = {
      cacheVersion: 2,
      consensus: 'Old v2',
      critic: {
        certified: false,
        count: 58,
        countDisplay: 58,
        icon: 'data:image/png;base64,AA==',
        iconLabel: 'Rotten',
        percent: 14,
        score: 41,
        type: 'negative',
        url: `${WAR_URL}/reviews`
      },
      url: WAR_URL,
      user: {
        count: 250000,
        countDisplay: '250,000+ Ratings',
        icon: 'data:image/svg+xml;base64,AA==',
        iconLabel: 'Spilled Popcorn',
        percent: 51,
        score: 64,
        url: `${WAR_URL}/reviews?type=user`
      }
    };
    const upgradeEnv = loadTarget(target, {
      rtPageUrl: WAR_URL,
      initialCache: { tt0499556: { rottenTomatoes: legacyV2 } },
      responses: { [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) } }
    });
    const upgraded = await upgradeEnv.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(upgradeEnv.requests.length, 1);
    assert.equal(upgraded.cacheVersion, upgradeEnv.exports.ROTTEN_TOMATOES_CACHE_VERSION);
    assert.equal(upgraded.critic.freshCount, 8);
    assert.equal(upgraded.critic.rottenCount, 50);
    await upgradeEnv.exports.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(upgradeEnv.requests.length, 1);

    assert.equal(
      upgradeEnv.exports.isValidCachedRottenTomatoes({
        cacheVersion: upgradeEnv.exports.ROTTEN_TOMATOES_CACHE_VERSION,
        critic: { icon: '', percent: 80 },
        user: { icon: 'data:image/svg+xml;base64,AA==', percent: 70 }
      }),
      false
    );
    assert.equal(upgradeEnv.exports.isValidCachedRottenTomatoes(null), false);

    // 5) Concurrent supplemental fetches across all 4 providers preserve every sibling even when the first storage commit is held until another provider resolves.
    const metaUrl = 'https://www.metacritic.com/movie/war/';
    const lbUrl = 'https://letterboxd.com/imdb/tt0499556/';
    let releaseFirstWrite;
    const firstWriteGate = new Promise((resolve) => {
      releaseFirstWrite = resolve;
    });
    let setValueCalls = 0;
    const concurrentResponses = {
      [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS), delayMs: 15 },
      [metaUrl]: { body: buildMetacriticHtml('critic', 36, 20), delayMs: 10 },
      [`${metaUrl}critic-reviews/`]: { body: buildMetacriticHtml('critic', 36, 20), delayMs: 12 },
      [`${metaUrl}user-reviews/`]: { body: buildMetacriticHtml('user', 6.4, 150), delayMs: 14 },
      [lbUrl]: {
        finalUrl: 'https://letterboxd.com/film/war-2007/',
        body: buildLetterboxdHtml('3.2', 14000),
        delayMs: 5
      },
      'https://letterboxd.com/film/war-2007/members': { body: '<html></html>', delayMs: 5 }
    };
    const concurrentEnv = loadTarget(target, {
      rtPageUrl: WAR_URL,
      tmdbPageUrl: tmdbUrl,
      tmdbScore: '74',
      startTime: startMs,
      onSetValue() {
        if (++setValueCalls === 1) return firstWriteGate;
      },
      responses(url) {
        if (url === WAR_URL) {
          setTimeout(() => releaseFirstWrite(), 25);
        }
        return concurrentResponses[url];
      }
    });
    concurrentEnv.exports.setSettings({
      showMetacritic: true,
      showMetacriticUserScore: true,
      showMetacriticBreakdown: true,
      showRottenTomatoes: true,
      showTmdb: true,
      showLetterboxd: true
    });
    const fullTitleData = {
      ...titleData,
      metacritic: { url: metaUrl, metascore: { score: 36, reviewCount: 20 } }
    };
    concurrentEnv.exports.setPageContext({
      imdbId: 'tt0499556',
      titleData: fullTitleData,
      titleUpdatedAt: imdbT0
    });
    await concurrentEnv.exports.fetchSupplementalRatings('tt0499556', fullTitleData);
    assert.equal(setValueCalls, 4);
    const persisted = await concurrentEnv.exports.readSupplementalProvidersCache('tt0499556');
    assert.ok(persisted.metacritic?.data?.user?.score === 6.4);
    assert.ok(persisted.rottenTomatoes?.data?.critic?.percent === 14);
    assert.ok(persisted.tmdb?.data?.score === 7.4);
    assert.ok(persisted.letterboxd?.data?.user?.score === 64);
  });
}
