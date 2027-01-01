const assert = require('node:assert/strict');
const nodeCrypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptPath = path.resolve(__dirname, '..', 'ant-coming-soon.user.js');
const source = fs.readFileSync(scriptPath, 'utf8');

function loadScript({ href = 'https://anthelion.me/index.php', menuChildren = [] } = {}) {
  const storage = new Map();
  const fetchCalls = [];
  const fetchQueue = [];
  const appendedLinks = [...menuChildren];
  const linksMenu = {
    append(node) {
      appendedLinks.push(node);
    }
  };
  const elementsById = new Map();

  const instrumented = source.replace(
    /\n  if \(document\.readyState === 'loading'\)[\s\S]*?\n\}\)\(\);\s*$/,
    `
  globalThis.__antComingSoonTests = {
    addNavigation,
    encodeStored,
    imdbIdKey,
    loadRecentTorrents,
    releaseKind,
    searchReleases,
    searchUrl
  };
})();`
  );

  const context = {
    AbortSignal,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    atob: (value) => Buffer.from(value, 'base64').toString('binary'),
    btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
    crypto: nodeCrypto.webcrypto,
    console,
    location: new URL(href),
    navigator: { language: 'en-US' },
    setTimeout(callback) {
      callback();
      return 1;
    },
    clearTimeout() {},
    GM_getValue(key, fallback) {
      return storage.has(key) ? storage.get(key) : fallback;
    },
    GM_setValue(key, value) {
      storage.set(key, value);
    },
    GM_deleteValue(key) {
      storage.delete(key);
    },
    GM_listValues() {
      return [...storage.keys()];
    },
    GM_xmlhttpRequest() {},
    document: {
      readyState: 'complete',
      head: { append() {} },
      documentElement: { append() {} },
      getElementById(id) {
        return elementsById.get(id) || null;
      },
      querySelector(selector) {
        if (selector.includes('#links_menu')) return linksMenu;
        return null;
      },
      createElement(tag) {
        const node = {
          tagName: tag.toUpperCase(),
          _id: '',
          get id() {
            return this._id;
          },
          set id(value) {
            this._id = value;
            if (value) elementsById.set(value, this);
          },
          setAttribute() {},
          href: '',
          textContent: ''
        };
        return node;
      }
    },
    async fetch(url, options) {
      fetchCalls.push({ url, options });
      const next = fetchQueue.shift();
      return {
        ok: next.status >= 200 && next.status < 300,
        status: next.status,
        async json() {
          return next.body;
        }
      };
    }
  };

  vm.runInNewContext(instrumented, context, { filename: scriptPath });
  return {
    api: context.__antComingSoonTests,
    appendedLinks,
    fetchCalls,
    fetchQueue,
    storage
  };
}

test('addNavigation appends the Upcoming link inside #nav_links #links_menu once', () => {
  const { api, appendedLinks } = loadScript();
  api.addNavigation();
  api.addNavigation();
  assert.equal(appendedLinks.length, 1);
  assert.equal(appendedLinks[0].id, 'ant-upcoming-nav');
  assert.equal(appendedLinks[0].textContent, 'Upcoming');
  assert.equal(appendedLinks[0].href, '/torrents.php?upcoming=1');
});

test('releaseKind classifies IMDb theatrical and digital movie releases while excluding festivals and video', () => {
  const { api } = loadScript();
  assert.equal(api.releaseKind({ isWideRelease: true, attributes: [] }), 'theatrical');
  assert.equal(
    api.releaseKind({ isWideRelease: false, attributes: [{ text: 'internet' }] }),
    'digital'
  );
  assert.equal(
    api.releaseKind({ isWideRelease: false, attributes: [{ text: 'Digital Film Festival' }] }),
    null
  );
  assert.equal(api.releaseKind({ isWideRelease: false, attributes: [{ text: 'DVD' }] }), null);
  assert.equal(api.releaseKind({ isWideRelease: false, attributes: [{ text: 'TV' }] }), null);
  assert.equal(api.searchUrl('tt1234567'), 'https://anthelion.me/torrents.php?searchstr=tt1234567');
});

test('loadRecentTorrents queries ANT api.php with X-API-Key and records IMDb IDs', async () => {
  const { api, fetchCalls, fetchQueue, storage } = loadScript({
    href: 'https://anthelion.me/torrents.php?upcoming=1'
  });
  storage.set('ant-upcoming-api-key', api.encodeStored('secret-ant-key'));
  fetchQueue.push({
    status: 200,
    body: {
      response: { offset: 0, total: 2 },
      item: [
        { torrentId: 101, imdb: 'tt0133093' },
        { torrentId: 102, imdb: '1234567' }
      ]
    }
  });

  const result = await api.loadRecentTorrents('secret-ant-key', true);
  assert.equal(fetchCalls.length, 1);
  assert.equal(
    fetchCalls[0].url,
    'https://anthelion.me/api.php?action=search&t=movie&o=json&limit=100&offset=0'
  );
  assert.equal(fetchCalls[0].options.headers['X-API-Key'], 'secret-ant-key');
  assert.deepEqual(JSON.parse(JSON.stringify(result.records)), [
    { imdbId: '133093' },
    { imdbId: '1234567' }
  ]);
});

test('searchReleases filters cached movies by title, credits, and genre include/exclude rules', () => {
  const { api } = loadScript();
  const sample = [
    {
      imdbId: 'tt1111111',
      title: 'Alpha One',
      date: '2027-01-10',
      mode: 'digital',
      genres: ['Drama', 'Thriller'],
      cast: [{ name: 'Jane Doe' }],
      directors: [{ name: 'John Smith' }]
    },
    {
      imdbId: 'tt2222222',
      title: 'Beta Two',
      date: '2027-01-12',
      mode: 'theatrical',
      genres: ['Comedy'],
      cast: [{ name: 'Alex Roe' }],
      directors: []
    }
  ];
  assert.deepEqual(
    [
      ...api
        .searchReleases(
          sample,
          { title: '', name: 'jane', genre: 'comedy' },
          { genre: { exclude: true } }
        )
        .map((item) => item.imdbId)
    ],
    ['tt1111111']
  );
});
