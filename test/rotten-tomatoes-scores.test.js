const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const TARGETS = [
  {
    name: 'ant-imdb-combined',
    path: resolve(__dirname, '..', 'ant-imdb-combined.user.js'),
    cachePrefix: 'ant_imdb_supplemental_'
  },
  {
    name: 'unit3d-imdb-combined',
    path: resolve(__dirname, '..', 'UNIT3D_based', 'unit3d-imdb-combined.user.js'),
    cachePrefix: 'unit3d_imdb_supplemental_'
  }
];

function buildScorecardHtml(payload, consensus = '') {
  const script = payload
    ? `<script id="media-scorecard-json" type="application/json">${JSON.stringify(payload)}</script>`
    : '';
  const consensusHtml = consensus ? `<div id="critics-consensus"><p>${consensus}</p></div>` : '';
  return `<!doctype html><html><body>${script}${consensusHtml}</body></html>`;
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
    return {
      getElementById(id) {
        if (id === 'media-scorecard-json' && jsonMatch) return { textContent: jsonMatch[1] };
        return null;
      },
      querySelector(selector) {
        if (selector === '#critics-consensus p' && consensusMatch) {
          return { textContent: consensusMatch[1].replace(/<[^>]+>/g, '') };
        }
        return null;
      }
    };
  }
}

function loadTarget(target, { rtPageUrl = '', responses = {}, initialCache = {} } = {}) {
  const source = readFileSync(target.path, 'utf8');
  const storage = new Map();
  Object.entries(initialCache).forEach(([imdbId, value]) => {
    storage.set(
      `${target.cachePrefix}${imdbId}`,
      JSON.stringify({ data: JSON.stringify(value), timestamp: Date.now() })
    );
  });

  const requests = [];
  const context = {
    URL,
    URLSearchParams,
    DOMParser: MinimalDOMParser,
    btoa,
    Intl,
    console,
    setTimeout,
    clearTimeout,
    location: { href: 'https://example.invalid/', origin: 'https://example.invalid' },
    document: {
      readyState: 'loading',
      addEventListener() {},
      querySelector(selector) {
        if (rtPageUrl && selector.includes('rottentomatoes.com/')) return { href: rtPageUrl };
        return null;
      }
    },
    LZString: {
      compress: (value) => value,
      decompress: (value) => value
    },
    GM_registerMenuCommand() {},
    GM_xmlhttpRequest(options) {
      requests.push(options.url);
      const response = responses[options.url];
      if (!response) {
        options.onload({ status: 404, responseText: '' });
        return;
      }
      options.onload({
        finalUrl: options.url,
        status: response.status ?? 200,
        responseText: response.body ?? ''
      });
    },
    GM: {
      async getValue(key, fallback) {
        return storage.has(key) ? storage.get(key) : fallback;
      },
      async setValue(key, value) {
        storage.set(key, value);
      }
    }
  };

  const instrumented = source.replace(
    /\}\)\(\);\s*$/,
    `globalThis.__testExports = {
      ROTTEN_TOMATOES_CACHE_VERSION,
      fetchRottenTomatoesWithCache,
      fetchRottenTomatoesData,
      isValidCachedRottenTomatoes,
      formatRtPercent,
      formatRtCount,
      calculateAggregateScore,
      setRottenTomatoesState(state) {
        currentSupplementalRatings.rottenTomatoes = state;
      },
      setSettings(partial) {
        settings = { ...DEFAULT_SETTINGS, ...partial };
      }
    };})();`
  );
  runInNewContext(instrumented, context);
  return { exports: context.__testExports, requests };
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
  test(`${target.name}: parses current RT scorePercent payload (m/war shape) and feeds UI/aggregate`, async () => {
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
    assert.equal(data.critic.certified, false);
    assert.equal(data.critic.type, 'negative');
    assert.equal(data.critic.iconLabel, 'Rotten');
    assert.match(data.critic.icon, /^data:image\/png;base64,/);

    assert.equal(data.user.percent, 51);
    assert.equal(data.user.score, 64);
    assert.equal(data.user.count, 250000);
    assert.equal(data.user.countDisplay, '250,000+ Ratings');
    assert.equal(data.user.iconLabel, 'Spilled Popcorn');
    assert.match(data.user.icon, /^data:image\/svg\+xml;base64,/);

    const provider = { data, status: 'ready' };
    assert.equal(api.formatRtPercent(data.critic, provider), '14%');
    assert.equal(api.formatRtCount(data.critic, provider), '58 votes');
    assert.equal(api.formatRtPercent(data.user, provider), '51%');
    assert.equal(api.formatRtCount(data.user, provider), '250,000+');

    api.setRottenTomatoesState(provider);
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
    const criticAggregate = api.calculateAggregateScore({ ratingsSummary: {} });
    assert.equal(criticAggregate.score, 1.4);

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
    const userAggregate = api.calculateAggregateScore({ ratingsSummary: {} });
    assert.equal(userAggregate.score, 5.1);

    // Subsequent read comes from cache without another network request.
    const cached = await api.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(cached.critic.percent, 14);
    assert.equal(cached.user.percent, 51);
    assert.equal(requests.length, 1);
  });

  test(`${target.name}: supports certified fresh, legacy fields, and 0% scores`, async () => {
    const certifiedUrl = 'https://www.rottentomatoes.com/m/synthetic_certified';
    const certifiedTarget = loadTarget(target, {
      rtPageUrl: certifiedUrl,
      responses: {
        [certifiedUrl]: {
          body: buildScorecardHtml({
            criticsScore: {
              averageRating: '8.90',
              certified: true,
              ratingCount: 337,
              scorePercent: '94%',
              sentiment: 'POSITIVE'
            },
            audienceScore: {
              averageRating: '4.4',
              bandedRatingCount: '250,000+ Ratings',
              scorePercent: '94%',
              sentiment: 'POSITIVE'
            }
          })
        }
      }
    });

    const certified = await certifiedTarget.exports.fetchRottenTomatoesData('tt9900001');
    assert.equal(certified.critic.percent, 94);
    assert.equal(certified.critic.certified, true);
    assert.equal(certified.critic.iconLabel, 'Certified Fresh');
    assert.equal(certified.user.percent, 94);
    assert.equal(certified.user.iconLabel, 'Upright Popcorn');

    const legacyZeroUrl = 'https://www.rottentomatoes.com/m/synthetic_legacy_zero';
    const legacy = loadTarget(target, {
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
    const zeroData = await legacy.exports.fetchRottenTomatoesData('tt9900002');
    assert.equal(zeroData.critic.percent, 0);
    assert.equal(zeroData.critic.iconLabel, 'Rotten');
    assert.equal(zeroData.user.percent, 0);
    assert.equal(zeroData.user.iconLabel, 'Spilled Popcorn');
    assert.equal(legacy.exports.formatRtPercent(zeroData.critic, { status: 'ready' }), '0%');
  });

  test(`${target.name}: recovers from stale incomplete cache and avoids repeat fetches for genuinely absent scores`, async () => {
    const staleIncomplete = {
      consensus: WAR_CONSENSUS,
      critic: {
        certified: false,
        count: 58,
        countDisplay: 58,
        icon: 'data:image/png;base64,AA==',
        iconLabel: 'Unknown',
        percent: null,
        score: 41,
        type: null,
        url: `${WAR_URL}/reviews`
      },
      url: WAR_URL,
      user: {
        count: 250000,
        countDisplay: '250,000+ Ratings',
        icon: 'data:image/svg+xml;base64,AA==',
        iconLabel: 'Unknown',
        percent: null,
        score: 64,
        url: `${WAR_URL}/reviews?type=user`
      }
    };
    const completeLegacy = {
      consensus: 'Complete legacy entry',
      critic: {
        certified: false,
        count: 40,
        countDisplay: 40,
        icon: 'data:image/png;base64,AA==',
        iconLabel: 'Fresh',
        percent: 82,
        score: 75,
        type: 'fresh',
        url: 'https://www.rottentomatoes.com/m/legacy_complete/reviews'
      },
      url: 'https://www.rottentomatoes.com/m/legacy_complete',
      user: {
        count: 5000,
        countDisplay: '5,000+ Ratings',
        icon: 'data:image/svg+xml;base64,AA==',
        iconLabel: 'Upright Popcorn',
        percent: 79,
        score: 78,
        url: 'https://www.rottentomatoes.com/m/legacy_complete/reviews?type=user'
      }
    };

    const { exports: api, requests } = loadTarget(target, {
      rtPageUrl: WAR_URL,
      initialCache: {
        tt0499556: { rottenTomatoes: staleIncomplete },
        tt9900010: { rottenTomatoes: completeLegacy },
        tt9900011: { rottenTomatoes: null }
      },
      responses: {
        [WAR_URL]: { body: buildScorecardHtml(WAR_SCORECARD, WAR_CONSENSUS) }
      }
    });

    // Stale incomplete cached entry triggers a single recovery fetch, then stays cached.
    const recovered = await api.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(requests.length, 1);
    assert.equal(recovered.critic.percent, 14);
    assert.equal(recovered.user.percent, 51);
    await api.fetchRottenTomatoesWithCache('tt0499556');
    assert.equal(requests.length, 1);

    // Complete pre-fix cached entry is reused without refetching.
    const reused = await api.fetchRottenTomatoesWithCache('tt9900010');
    assert.equal(reused.critic.percent, 82);
    assert.equal(reused.user.percent, 79);
    assert.equal(requests.length, 1);

    // Cached null (genuinely unavailable RT page/scorecard) is reused without refetching.
    const cachedNull = await api.fetchRottenTomatoesWithCache('tt9900011');
    assert.equal(cachedNull, null);
    assert.equal(requests.length, 1);

    // Genuinely absent scores (both absent and partial) fetch once, then stay cached.
    const absentUrl = 'https://www.rottentomatoes.com/m/synthetic_unscored';
    const absent = loadTarget(target, {
      rtPageUrl: absentUrl,
      initialCache: {
        tt9900020: {
          rottenTomatoes: {
            ...staleIncomplete,
            url: absentUrl
          }
        }
      },
      responses: {
        [absentUrl]: {
          body: buildScorecardHtml({
            criticsScore: { likedCount: 0, notLikedCount: 0, ratingCount: 0, reviewCount: 0 },
            audienceScore: { bandedRatingCount: '0 Verified Ratings', certified: false }
          })
        }
      }
    });
    const firstAbsent = await absent.exports.fetchRottenTomatoesWithCache('tt9900020');
    assert.equal(absent.requests.length, 1);
    assert.equal(firstAbsent.critic.percent, null);
    assert.equal(firstAbsent.user.percent, null);
    assert.equal(firstAbsent.critic.iconLabel, 'Unknown');
    assert.equal(firstAbsent.user.iconLabel, 'Unknown');
    assert.equal(absent.exports.formatRtPercent(firstAbsent.critic, { status: 'ready' }), 'None');

    const secondAbsent = await absent.exports.fetchRottenTomatoesWithCache('tt9900020');
    assert.equal(absent.requests.length, 1);
    assert.equal(secondAbsent.critic.percent, null);
    assert.equal(secondAbsent.user.percent, null);

    // Partial score (critics present, audience genuinely absent with banded count) caches without repeat fetches.
    const partialUrl = 'https://www.rottentomatoes.com/m/synthetic_partial';
    const partial = loadTarget(target, {
      rtPageUrl: partialUrl,
      responses: {
        [partialUrl]: {
          body: buildScorecardHtml({
            criticsScore: { ratingCount: 15, scorePercent: '80%' },
            audienceScore: { bandedRatingCount: 'Fewer than 50 Ratings' }
          })
        }
      }
    });
    const firstPartial = await partial.exports.fetchRottenTomatoesWithCache('tt9900021');
    assert.equal(partial.requests.length, 1);
    assert.equal(firstPartial.critic.percent, 80);
    assert.equal(firstPartial.user.percent, null);
    await partial.exports.fetchRottenTomatoesWithCache('tt9900021');
    assert.equal(partial.requests.length, 1);

    // Missing scorecard caches null without repeating requests.
    const emptyPageUrl = 'https://www.rottentomatoes.com/m/synthetic_no_scorecard';
    const missingScorecard = loadTarget(target, {
      rtPageUrl: emptyPageUrl,
      responses: {
        [emptyPageUrl]: { body: buildScorecardHtml(null) }
      }
    });
    assert.equal(await missingScorecard.exports.fetchRottenTomatoesWithCache('tt9900022'), null);
    assert.equal(missingScorecard.requests.length, 1);
    assert.equal(await missingScorecard.exports.fetchRottenTomatoesWithCache('tt9900022'), null);
    assert.equal(missingScorecard.requests.length, 1);

    // Invalid icon data still invalidates cache even when cacheVersion matches.
    assert.equal(
      api.isValidCachedRottenTomatoes({
        cacheVersion: api.ROTTEN_TOMATOES_CACHE_VERSION,
        critic: { icon: '', percent: 80 },
        user: { icon: 'data:image/svg+xml;base64,AA==', percent: 70 }
      }),
      false
    );
  });
}
