const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(resolve(__dirname, '..', 'ant-imdb-combined.user.js'), 'utf8');

class FakeClassList {
  constructor() {
    this.set = new Set();
  }

  _syncFromString(value) {
    this.set = new Set(
      String(value || '')
        .split(/\s+/)
        .filter(Boolean)
    );
  }

  _toString() {
    return [...this.set].join(' ');
  }

  add(...names) {
    names.filter(Boolean).forEach((name) => this.set.add(name));
  }

  remove(...names) {
    names.forEach((name) => this.set.delete(name));
  }

  contains(name) {
    return this.set.has(name);
  }

  toggle(name, force) {
    const enabled = force === undefined ? !this.set.has(name) : !!force;
    if (enabled) this.set.add(name);
    else this.set.delete(name);
    return enabled;
  }
}

class FakeNode {
  constructor(nodeType, tagName = '') {
    this.nodeType = nodeType;
    this.tagName = tagName.toUpperCase();
    this.parentNode = null;
    this.childNodes = [];
    this.attributes = new Map();
    this.dataset = {};
    this.style = {
      setProperty(name, value) {
        this[name] = value;
      }
    };
    this.listeners = new Map();
    this.hidden = false;
    this._classList = new FakeClassList();
    this._text = '';
    this._innerHTML = '';
  }

  get parentElement() {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }

  get children() {
    return this.childNodes.filter((node) => node.nodeType === 1);
  }

  get childElementCount() {
    return this.children.length;
  }

  get firstElementChild() {
    return this.children[0] || null;
  }

  get previousElementSibling() {
    const siblings = this.parentNode?.children || [];
    const index = siblings.indexOf(this);
    return index > 0 ? siblings[index - 1] : null;
  }

  get nextElementSibling() {
    const siblings = this.parentNode?.children || [];
    const index = siblings.indexOf(this);
    return index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  }

  get isConnected() {
    let cursor = this;
    while (cursor) {
      if (cursor._isRoot) return true;
      cursor = cursor.parentNode;
    }
    return false;
  }

  get className() {
    return this._classList._toString();
  }

  set className(value) {
    this._classList._syncFromString(value);
  }

  get classList() {
    return this._classList;
  }

  get id() {
    return this.attributes.get('id') || '';
  }

  set id(value) {
    if (value) this.attributes.set('id', String(value));
    else this.attributes.delete('id');
  }

  get href() {
    return this.attributes.get('href') || '';
  }

  set href(value) {
    this.attributes.set('href', String(value));
  }

  get src() {
    return this.attributes.get('src') || '';
  }

  set src(value) {
    this.attributes.set('src', String(value));
  }

  get textContent() {
    if (this.nodeType === 3) return this._text;
    if (this.childNodes.length === 0) return this._text;
    return this.childNodes.map((child) => child.textContent).join('');
  }

  set textContent(value) {
    this.childNodes = [];
    this._text = String(value ?? '');
  }

  get innerHTML() {
    if (this._innerHTML) return this._innerHTML;
    return this.childNodes
      .map((child) => {
        if (child.nodeType === 3) return child._text;
        const attrs = [...child.attributes.entries()]
          .map(([key, value]) => ` ${key}="${value}"`)
          .join('');
        const cls = child.className ? ` class="${child.className}"` : '';
        return `<${child.tagName.toLowerCase()}${cls}${attrs}>${child.innerHTML}</${child.tagName.toLowerCase()}>`;
      })
      .join('');
  }

  set innerHTML(value) {
    this._innerHTML = String(value || '');
    this.childNodes = [];
    const tagRe = /<([a-z0-9]+)\b([^>]*)>([^<]*)<\/\1>/gi;
    let match = tagRe.exec(this._innerHTML);
    while (match) {
      const child = new FakeNode(1, match[1]);
      const cls = match[2].match(/\bclass="([^"]*)"/i)?.[1];
      if (cls) child.className = cls;
      child.textContent = match[3];
      this.appendChild(child);
      match = tagRe.exec(this._innerHTML);
    }
  }

  setAttribute(name, value) {
    if (name === 'class') this.className = value;
    else this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    if (name === 'class') return this.className || null;
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  removeAttribute(name) {
    if (name === 'class') this.className = '';
    else this.attributes.delete(name);
  }

  toggleAttribute(name, force) {
    const enabled = force === undefined ? !this.attributes.has(name) : !!force;
    if (enabled) this.attributes.set(name, '');
    else this.attributes.delete(name);
    return enabled;
  }

  addEventListener(type, handler) {
    const list = this.listeners.get(type) || [];
    list.push(handler);
    this.listeners.set(type, list);
  }

  _insertNode(node, index) {
    if (node.nodeType === 11) {
      const kids = [...node.childNodes];
      kids.forEach((child, offset) => this._insertNode(child, index + offset));
      return node;
    }
    if (node.parentNode) node.remove();
    node.parentNode = this;
    this.childNodes.splice(index, 0, node);
    return node;
  }

  appendChild(node) {
    return this._insertNode(node, this.childNodes.length);
  }

  append(...nodes) {
    nodes.forEach((node) => this.appendChild(node));
  }

  prepend(...nodes) {
    nodes.forEach((node, index) => this._insertNode(node, index));
  }

  replaceChildren(...nodes) {
    this.childNodes.forEach((child) => (child.parentNode = null));
    this.childNodes = [];
    this.append(...nodes);
  }

  before(...nodes) {
    if (!this.parentNode) return;
    const index = this.parentNode.childNodes.indexOf(this);
    nodes.forEach((node, offset) => this.parentNode._insertNode(node, index + offset));
  }

  after(...nodes) {
    if (!this.parentNode) return;
    const index = this.parentNode.childNodes.indexOf(this) + 1;
    nodes.forEach((node, offset) => this.parentNode._insertNode(node, index + offset));
  }

  replaceWith(node) {
    if (!this.parentNode) return;
    const index = this.parentNode.childNodes.indexOf(this);
    this.parentNode.childNodes.splice(index, 1);
    this.parentNode._insertNode(node, index);
    this.parentNode = null;
  }

  remove() {
    if (!this.parentNode) return;
    const index = this.parentNode.childNodes.indexOf(this);
    if (index >= 0) this.parentNode.childNodes.splice(index, 1);
    this.parentNode = null;
  }

  closest(selector) {
    let cursor = this;
    while (cursor && cursor.nodeType === 1) {
      if (matchesSelectorList(cursor, selector, null)) return cursor;
      cursor = cursor.parentNode;
    }
    return null;
  }

  querySelectorAll(selector) {
    const results = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (matchesSelectorList(child, selector, this)) results.push(child);
        walk(child);
      }
    };
    walk(this);
    return results;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function matchesSimple(el, part) {
  if (!el || el.nodeType !== 1) return false;
  let rest = part.trim();
  const notMatches = [];
  rest = rest.replace(/:not\(([^)]+)\)/g, (_, inner) => {
    notMatches.push(inner.trim());
    return '';
  });
  for (const negated of notMatches) {
    if (matchesSimple(el, negated)) return false;
  }
  const attrRe = /\[([^\]=*^$]+)(?:(\*?=)"([^"]*)")?\]/g;
  const attrs = [];
  rest = rest.replace(attrRe, (_, name, op, val) => {
    attrs.push([name.trim(), op || '', val ?? '']);
    return '';
  });
  for (const [name, op, val] of attrs) {
    const actual = el.getAttribute(name);
    if (actual === null) return false;
    if (op === '=' && actual !== val) return false;
    if (op === '*=' && !actual.includes(val)) return false;
  }
  const idMatch = rest.match(/#([A-Za-z0-9_-]+)/);
  if (idMatch) {
    if (el.id !== idMatch[1]) return false;
    rest = rest.replace(idMatch[0], '');
  }
  const classes = [...rest.matchAll(/\.([A-Za-z0-9_-]+)/g)].map((m) => m[1]);
  for (const cls of classes) {
    if (!el.classList.contains(cls)) return false;
  }
  const tag = rest.replace(/\.[A-Za-z0-9_-]+/g, '').trim();
  if (tag && tag !== '*' && el.tagName !== tag.toUpperCase()) return false;
  return true;
}

function matchesComplex(el, selector, scope) {
  const tokens = selector
    .trim()
    .replace(/\s*>\s*/g, ' > ')
    .split(/\s+/)
    .filter(Boolean);
  let idx = tokens.length - 1;
  let cursor = el;
  if (!matchesSimple(cursor, tokens[idx])) return false;
  idx -= 1;

  while (idx >= 0) {
    if (tokens[idx] === '>') {
      idx -= 1;
      const expected = tokens[idx];
      cursor = cursor.parentElement;
      if (expected === ':scope') return cursor === scope;
      if (!cursor || !matchesSimple(cursor, expected)) return false;
      idx -= 1;
      continue;
    }
    const expected = tokens[idx];
    let ancestor = cursor.parentElement;
    let found = null;
    while (ancestor) {
      if (expected === ':scope' ? ancestor === scope : matchesSimple(ancestor, expected)) {
        found = ancestor;
        break;
      }
      ancestor = ancestor.parentElement;
    }
    if (!found) return false;
    cursor = found;
    idx -= 1;
  }
  return true;
}

function matchesSelectorList(el, selectorList, scope) {
  return selectorList
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .some((part) => matchesComplex(el, part, scope));
}

function createFakeDocument() {
  const html = new FakeNode(1, 'html');
  html._isRoot = true;
  const head = new FakeNode(1, 'head');
  const body = new FakeNode(1, 'body');
  html.append(head, body);

  const listeners = new Map();
  return {
    readyState: 'complete',
    documentElement: html,
    head,
    body,
    createElement(tag) {
      return new FakeNode(1, tag);
    },
    createTextNode(text) {
      const node = new FakeNode(3);
      node._text = String(text ?? '');
      return node;
    },
    createDocumentFragment() {
      return new FakeNode(11);
    },
    getElementById(id) {
      return html.querySelector(`#${id}`);
    },
    querySelector(selector) {
      return html.querySelector(selector);
    },
    querySelectorAll(selector) {
      return html.querySelectorAll(selector);
    },
    addEventListener(type, handler) {
      const list = listeners.get(type) || [];
      list.push(handler);
      listeners.set(type, list);
    },
    dispatchEvent(event) {
      (listeners.get(event.type) || []).forEach((handler) => handler(event));
      return true;
    }
  };
}

function el(doc, tag, attrs = {}, children = []) {
  const node = doc.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value);
  });
  children.forEach((child) =>
    node.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child)
  );
  return node;
}

function buildSyntheticAntDom(doc, options = {}) {
  const imdbId = options.imdbId || 'tt9910001';
  const tmdbPath = options.tmdbPath || 'movie/99101';
  const trailerKey = options.trailerKey || 'AbCdEf12345';

  const seenIcon = el(doc, 'img', { class: 'details_seen_icon', src: '/seen.png' });
  const coverImg = el(doc, 'img', {
    class: 'lightbox-init',
    src: '/cover-thumb.jpg',
    'lightbox-img': '/cover-full.jpg'
  });
  const boxImage = el(doc, 'div', { class: 'box box_image box_albumart' }, [
    el(doc, 'div', { class: 'head' }, [el(doc, 'strong', { text: 'Cover' })]),
    el(doc, 'div', { id: 'covers' }, [
      el(doc, 'div', { id: 'cover_div_0' }, [
        el(doc, 'div', { class: 'details_seen_wrapper' }, [seenIcon]),
        el(doc, 'div', {}, [coverImg])
      ])
    ])
  ]);
  const boxDetails = el(doc, 'div', { class: 'box box_details' }, [
    el(doc, 'div', { class: 'head', text: 'Film Details' })
  ]);
  const tagsBox = el(doc, 'div', { class: 'box box_tags' }, [
    el(doc, 'div', { class: 'head', text: 'Tags' })
  ]);
  const sidebar = el(doc, 'div', { class: 'sidebar' }, [boxImage, boxDetails, tagsBox]);

  const tableBox = el(doc, 'div', { class: 'box' }, [
    el(doc, 'table', { class: 'torrent_table details', id: 'torrent_details' }, [
      el(doc, 'a', { href: 'https://www.imdb.com/title/tt0000001/' }),
      el(doc, 'a', { href: 'https://www.youtube.com/watch?v=WrongVid999' })
    ])
  ]);
  const synopsisBody = el(doc, 'div', { class: 'body', text: 'Synthetic plot summary.' });
  const synopsisBox = el(doc, 'div', { class: 'box torrent_description' }, [
    el(doc, 'div', { class: 'head', text: 'Synopsis' }),
    synopsisBody
  ]);
  const castBox = el(doc, 'div', { class: 'box film_cast' }, [
    el(doc, 'div', { class: 'head', text: 'Cast' })
  ]);
  const trailerBox = el(doc, 'div', { class: 'box torrent_trailer' }, [
    el(doc, 'div', { class: 'head', text: 'Trailer' }),
    el(doc, 'div', { class: 'body' }, [
      el(doc, 'div', { id: 'Trailer', class: 'videoList' }, [
        el(doc, 'button', {
          class: 'swapVid',
          'data-site': 'YouTube',
          'data-key': trailerKey,
          text: 'Official Trailer'
        })
      ]),
      el(
        doc,
        'div',
        {
          id: 'videoPlayer',
          'data-url': `https://www.youtube.com/watch?v=${trailerKey}`
        },
        [el(doc, 'img', { id: 'videoThumb', src: 'https://example.invalid/thumb.jpg' })]
      )
    ])
  ]);
  const ratingsBox = el(doc, 'div', { class: 'box torrent_ratings' }, [
    el(doc, 'div', { class: 'head', text: 'Ratings' }),
    el(doc, 'table', { class: 'body' }, [
      el(doc, 'tr', {}, [
        el(doc, 'td', {}, [el(doc, 'a', { href: `https://www.themoviedb.org/${tmdbPath}` })]),
        el(doc, 'td', {}, [
          el(doc, 'div', { id: 'tmdbrating', text: '74' }),
          ' / 100 (',
          el(doc, 'div', { id: 'tmdbratingvotecount', text: '2,450' }),
          ' votes)'
        ]),
        el(doc, 'td', {}, [el(doc, 'a', { href: `https://www.imdb.com/title/${imdbId}/` })]),
        el(doc, 'td', {}, [
          el(doc, 'a', { href: 'https://www.rottentomatoes.com/m/synthetic_harbor' })
        ]),
        el(doc, 'td', {}, [
          el(doc, 'a', { href: 'https://www.metacritic.com/movie/synthetic-harbor/' })
        ])
      ])
    ])
  ]);
  const recommendationsBox = el(doc, 'div', { class: 'box', 'data-tmdb': '99101' }, [
    el(doc, 'div', { class: 'head' }, [el(doc, 'strong', { text: 'Recommended Films' })]),
    el(doc, 'div', { class: 'body similar-body' }, [
      el(doc, 'div', { class: 'recommended-slider' })
    ])
  ]);
  const mainColumn = el(doc, 'div', { class: 'main_column' }, [
    tableBox,
    synopsisBox,
    castBox,
    trailerBox,
    ratingsBox,
    recommendationsBox
  ]);
  const header = el(doc, 'div', { class: 'header' }, [
    el(doc, 'h2', {}, [el(doc, 'span', { dir: 'ltr', text: 'Synthetic Harbor' })])
  ]);
  doc.body.appendChild(
    el(doc, 'div', { class: 'torrents_details' }, [
      el(doc, 'div', { class: 'thin' }, [header, sidebar, mainColumn])
    ])
  );
  return {
    boxImage,
    boxDetails,
    castBox,
    coverImg,
    mainColumn,
    ratingsBox,
    recommendationsBox,
    seenIcon,
    sidebar,
    synopsisBody,
    synopsisBox,
    tagsBox,
    trailerBox
  };
}

function buildSyntheticTitleData(options = {}) {
  const id = options.id || 'tt9910001';
  const titleTypeId = options.titleTypeId || 'movie';
  return {
    id,
    titleText: { text: options.title || 'Synthetic Harbor' },
    titleType: { id: titleTypeId, text: titleTypeId === 'tvSeries' ? 'TV Series' : 'Movie' },
    primaryImage: { url: 'https://m.media-amazon.com/images/M/synthetic._V1_SX300.jpg' },
    releaseYear: { year: 2024 },
    genres: {
      genres: [
        { id: 'Sci-Fi', text: 'Sci-Fi' },
        { id: 'Drama', text: 'Drama' }
      ]
    },
    ratingsSummary: { aggregateRating: 7.8, voteCount: 42000 },
    metacritic: { metascore: { score: 76, reviewCount: 45 }, url: '' },
    connections: {
      edges: [
        {
          node: {
            category: { id: 'followed_by', text: 'Followed by' },
            associatedTitle: {
              id: 'tt9910099',
              titleText: { text: 'Synthetic Harbor II' },
              titleType: { id: titleTypeId },
              releaseYear: { year: 2026 }
            }
          }
        }
      ]
    },
    moreLikeThisTitles: {
      edges: [
        {
          node: {
            id: 'tt9910088',
            titleText: { text: 'Synthetic Tide' },
            primaryImage: { url: 'https://m.media-amazon.com/images/M/similar._V1_.jpg' }
          }
        }
      ]
    },
    credits: {
      edges: [
        {
          node: {
            category: { id: 'actor', text: 'Actor' },
            name: { id: 'nm9900001', nameText: { text: 'Alex Example' } },
            characters: [{ name: 'Captain Nova' }]
          }
        }
      ]
    },
    keywords: { edges: [] },
    runtimes: {
      edges: [{ node: { seconds: 6600, displayableProperty: { value: { plainText: '1h 50m' } } } }]
    }
  };
}

function runScriptInSyntheticEnv({
  url,
  setupDom,
  titleData,
  storedSettings = {},
  initialStorage = {},
  onRequest
}) {
  const doc = createFakeDocument();
  const refs = setupDom(doc);
  const parsedUrl = new URL(url);
  const gmRequests = [];
  const menuCommands = [];
  const storage = new Map(Object.entries(initialStorage));
  Object.entries(storedSettings).forEach(([key, value]) => {
    storage.set(`ANT_IMDB_${key}`, value);
  });

  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const context = {
    Blob,
    URL,
    URLSearchParams,
    Node: FakeNode,
    CustomEvent: FakeCustomEvent,
    Intl,
    console,
    setTimeout,
    clearTimeout,
    location: {
      href: parsedUrl.href,
      origin: parsedUrl.origin,
      hostname: parsedUrl.hostname,
      pathname: parsedUrl.pathname,
      search: parsedUrl.search
    },
    document: doc,
    localStorage: {
      setItem() {},
      getItem() {
        return null;
      }
    },
    LZString: {
      compress: (value) => value,
      decompress: (value) => value
    },
    GM_registerMenuCommand(label) {
      menuCommands.push(label);
    },
    GM_xmlhttpRequest(options) {
      gmRequests.push(options);
      if (onRequest?.(options)) return;
      if (options.url.includes('graphql.imdb.com')) {
        const isTitleQuery = options.url.includes('AntImdbCombined');
        options.onload({
          status: 200,
          responseText: JSON.stringify({
            data: isTitleQuery
              ? { title: titleData }
              : {
                  names: [
                    {
                      id: 'nm9900001',
                      nameText: { text: 'Alex Example' },
                      primaryImage: { url: 'https://m.media-amazon.com/images/M/actor.jpg' }
                    }
                  ],
                  videos: []
                }
          })
        });
        return;
      }
      if (options.url.includes('query.wikidata.org')) {
        options.onload({
          status: 200,
          responseText: JSON.stringify({ results: { bindings: [] } })
        });
        return;
      }
      options.onload({ status: 404, responseText: '' });
    },
    GM: {
      async getValue(key, fallback) {
        return storage.has(key) ? storage.get(key) : fallback;
      },
      async setValue(key, value) {
        storage.set(key, value);
      },
      async listValues() {
        return [...storage.keys()];
      },
      async deleteValue(key) {
        storage.delete(key);
      }
    },
    crypto: {
      subtle: {
        async digest() {
          return new Uint8Array(32).buffer;
        }
      }
    },
    TextEncoder
  };

  const instrumented = source.replace(
    /\}\)\(\);\s*$/,
    `globalThis.__testExports = {
      isAntGroupPage,
      findImdbId,
      isAntTvPage,
      shouldShowLetterboxdPanels,
      findRottenTomatoesUrl,
      findMetacriticUrl,
      extractEmbeddedTmdbRating,
      saveSettings,
      renderPanels
    };})();`
  );
  runInNewContext(instrumented, context);
  return { context, doc, gmRequests, menuCommands, refs, storage };
}

async function waitForEvent(doc, eventName, timeoutMs = 1000) {
  return new Promise((resolvePromise, rejectPromise) => {
    const timer = setTimeout(
      () => rejectPromise(new Error(`Timed out waiting for ${eventName}`)),
      timeoutMs
    );
    doc.addEventListener(eventName, (event) => {
      clearTimeout(timer);
      resolvePromise(event);
    });
  });
}

test('standalone Ant script header targets only Ant group pages', () => {
  assert.match(source, /@name\s+ANT - IMDb Combined/);
  assert.match(source, /@match\s+https:\/\/anthelion\.me\/torrents\.php\?id=\*/);
  assert.doesNotMatch(source, /@match\s+https:\/\/aither\.cc/);
});

test('bootstraps and renders IMDb panels on synthetic Ant group page without duplicating native sections', async () => {
  const titleData = buildSyntheticTitleData();
  const { context, doc, menuCommands, refs } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5501&torrentid=8801',
    setupDom: buildSyntheticAntDom,
    titleData,
    storedSettings: { showMetacritic: false }
  });

  const completeEvent = await waitForEvent(doc, 'imdbProcessingComplete');
  assert.equal(completeEvent.detail.success, true);
  assert.equal(completeEvent.detail.imdbId, 'tt9910001');
  assert.equal(completeEvent.detail.source, 'ant-imdb-combined');
  assert.deepEqual(menuCommands, ['ANT IMDb Script Settings', 'ANT IMDb Combined: flush cache']);

  assert.equal(doc.documentElement.classList.contains('ant-imdb-enabled'), true);
  assert.ok(doc.getElementById('ant-imdb-combined-style'));

  // Main column placement & native coordination
  const panelRoot = doc.getElementById('ant-imdb-panels');
  assert.ok(panelRoot);
  assert.equal(refs.synopsisBox.nextElementSibling, panelRoot);
  const ratingsPanel = doc.getElementById('ant-imdb-ratings');
  const castPanel = doc.getElementById('ant-imdb-cast');
  assert.ok(ratingsPanel);
  assert.ok(castPanel);
  assert.equal(ratingsPanel.classList.contains('box'), true);
  assert.equal(ratingsPanel.nextElementSibling, castPanel);
  assert.ok(ratingsPanel.querySelector('.ant-imdb-collapse-plus'));
  assert.equal(refs.ratingsBox.isConnected, true);
  assert.equal(refs.ratingsBox.classList.contains('ant-imdb-replaced'), true);
  assert.equal(refs.castBox.classList.contains('ant-imdb-replaced'), true);
  assert.equal(refs.recommendationsBox.classList.contains('ant-imdb-replaced'), true);
  assert.equal(
    castPanel.querySelector('.ant-imdb-cast').style['--ant-imdb-cast-image-height'],
    '150px'
  );
  assert.match(
    doc.getElementById('ant-imdb-combined-style').textContent,
    /var\(--ant-imdb-cast-image-height,\s*150px\)/
  );

  // Trailer prepended to synopsis body and scoped to .torrent_trailer
  const synopsisTrailer = doc.getElementById('ant-imdb-synopsis-trailer');
  assert.ok(synopsisTrailer);
  assert.equal(synopsisTrailer.parentElement, refs.synopsisBody);
  assert.match(synopsisTrailer.dataset.trailerKey, /youtube:AbCdEf12345/);
  assert.doesNotMatch(synopsisTrailer.dataset.trailerKey, /WrongVid999/);
  assert.equal(refs.trailerBox.classList.contains('ant-imdb-replaced'), true);

  // Sidebar placement & poster update (leaving seen icon untouched)
  const sidebarRoot = doc.getElementById('ant-imdb-sidebar-panels');
  assert.ok(sidebarRoot);
  assert.equal(refs.boxImage.nextElementSibling, sidebarRoot);
  assert.equal(sidebarRoot.nextElementSibling, refs.boxDetails);
  assert.equal(refs.boxDetails.classList.contains('ant-imdb-replaced'), true);
  assert.equal(refs.tagsBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.seenIcon.src, '/seen.png');
  assert.equal(refs.coverImg.src, 'https://m.media-amazon.com/images/M/synthetic._V1_SX300.jpg');
  assert.equal(refs.coverImg.classList.contains('lightbox-init'), false);
  assert.equal(
    refs.coverImg.getAttribute('lightbox-img'),
    'https://m.media-amazon.com/images/M/synthetic._V1_.jpg'
  );

  // Ant genre/search links, runtime placement & embedded TMDb rating
  const movieInfoPanel = doc.getElementById('ant-imdb-movie-info');
  assert.ok(movieInfoPanel);
  assert.match(movieInfoPanel.querySelector('.panel__heading').textContent, /IMDb Movie Info/);
  assert.equal(
    movieInfoPanel.querySelectorAll('dt').some((term) => term.textContent === 'Runtime'),
    false
  );
  const technicalSpecsPanel = doc.getElementById('ant-imdb-technical-specs');
  assert.ok(technicalSpecsPanel);
  assert.equal(
    technicalSpecsPanel.querySelectorAll('dt').some((term) => term.textContent === 'Runtime'),
    true
  );
  assert.match(technicalSpecsPanel.textContent, /1h 50m/);
  assert.deepEqual(
    movieInfoPanel.querySelectorAll('dd a').map((link) => link.href),
    [
      'https://anthelion.me/torrents.php?taglist=sci.fi',
      'https://anthelion.me/torrents.php?taglist=drama'
    ]
  );

  const filmSeriesLink = doc
    .getElementById('ant-imdb-film-series')
    ?.querySelector('.ant-imdb-film-series-links a');
  assert.equal(filmSeriesLink?.href, 'https://anthelion.me/torrents.php?searchstr=tt9910099');
  const similarLink = doc
    .getElementById('ant-imdb-more-like-this')
    ?.querySelector('.ant-imdb-card-title');
  assert.equal(similarLink?.href, 'https://anthelion.me/torrents.php?searchstr=tt9910088');

  const embeddedTmdb = context.__testExports.extractEmbeddedTmdbRating(
    'https://www.themoviedb.org/movie/99101',
    titleData
  );
  assert.equal(embeddedTmdb.score, 7.4);
  assert.equal(embeddedTmdb.count, 2450);
  assert.equal(
    context.__testExports.findMetacriticUrl(),
    'https://www.metacritic.com/movie/synthetic-harbor/'
  );
  assert.equal(
    context.__testExports.findRottenTomatoesUrl(),
    'https://www.rottentomatoes.com/m/synthetic_harbor'
  );
});

test('keeps native Ant ratings, cast, and trailer visible when IMDb replacements are disabled', async () => {
  const { doc, refs } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5502',
    setupDom: buildSyntheticAntDom,
    titleData: buildSyntheticTitleData(),
    storedSettings: {
      showRatingsPanel: false,
      showCastPhotos: false,
      showNativeCastWhenImdbCastOff: true,
      showTrailerPanel: false,
      showMetacritic: false
    }
  });

  const completeEvent = await waitForEvent(doc, 'imdbProcessingComplete');
  assert.equal(completeEvent.detail.success, true);
  assert.equal(refs.ratingsBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.castBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.trailerBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(doc.getElementById('ant-imdb-ratings'), null);
  assert.equal(doc.getElementById('ant-imdb-cast'), null);
  assert.equal(doc.getElementById('ant-imdb-synopsis-trailer'), null);
});

test('detects Ant TV group pages from TMDb/IMDb metadata and disables Letterboxd', async () => {
  const titleData = buildSyntheticTitleData({
    id: 'tt9920002',
    title: 'Synthetic Signal',
    titleTypeId: 'tvSeries'
  });
  const { context, doc } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5503',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9920002', tmdbPath: 'tv/99202' }),
    titleData,
    storedSettings: { showMetacritic: false }
  });

  await waitForEvent(doc, 'imdbProcessingComplete');
  assert.equal(context.__testExports.isAntTvPage(titleData), true);
  assert.equal(context.__testExports.shouldShowLetterboxdPanels(), false);
  assert.match(
    doc.getElementById('ant-imdb-movie-info').querySelector('.panel__heading').textContent,
    /IMDb TV Info/
  );
});

test('does not activate, register commands, or mutate DOM on unsupported Ant pages', async () => {
  const { context, doc, gmRequests, menuCommands, refs } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?action=editgroup&id=5501',
    setupDom: buildSyntheticAntDom,
    titleData: buildSyntheticTitleData()
  });

  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  assert.equal(context.__testExports.isAntGroupPage(), false);
  assert.equal(doc.documentElement.classList.contains('ant-imdb-enabled'), false);
  assert.equal(doc.getElementById('ant-imdb-combined-style'), null);
  assert.equal(doc.getElementById('ant-imdb-panels'), null);
  assert.equal(refs.boxDetails.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.recommendationsBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(menuCommands.length, 0);
  assert.equal(gmRequests.length, 0);
});

test('does not use unrelated IMDb links when group metadata is missing', async () => {
  const { context, doc, gmRequests, refs } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5501',
    setupDom: (d) => {
      const refs = buildSyntheticAntDom(d);
      refs.ratingsBox.querySelector('a[href*="imdb.com/title/tt"]').remove();
      return refs;
    },
    titleData: buildSyntheticTitleData()
  });
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  assert.equal(context.__testExports.findImdbId(), '');
  assert.equal(
    gmRequests.some((request) => request.url.includes('graphql.imdb.com')),
    false
  );
  assert.equal(doc.getElementById('ant-imdb-ratings'), null);
  assert.equal(refs.ratingsBox.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.boxDetails.classList.contains('ant-imdb-replaced'), false);
  assert.equal(refs.recommendationsBox.classList.contains('ant-imdb-replaced'), false);
});

test('ratings remain expandable after a delayed provider refresh', async () => {
  let pendingMetacritic;
  const { doc } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5501',
    setupDom: buildSyntheticAntDom,
    titleData: buildSyntheticTitleData(),
    storedSettings: { collapseRatingsPanel: true },
    onRequest: (request) => {
      if (!request.url.includes('metacritic.com')) return false;
      pendingMetacritic = request;
      return true;
    }
  });
  await waitForEvent(doc, 'imdbProcessingComplete');
  assert.ok(pendingMetacritic);
  const panel = doc.getElementById('ant-imdb-ratings');
  const body = panel.querySelector(':scope > .panel__body');
  const heading = panel.querySelector('.panel__heading');
  assert.equal(body.hidden, true);
  pendingMetacritic.onload({ status: 404, responseText: '' });
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  assert.equal(panel.querySelector(':scope > .panel__body'), body);
  heading.listeners.get('click')[0]({ target: heading });
  assert.equal(body.hidden, false);
  assert.equal(heading.getAttribute('aria-expanded'), 'true');
});

test('syncs native recommendations with actual More Like This visibility across placements and restores when hidden or empty', async () => {
  const { context, doc, refs } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5504',
    setupDom: buildSyntheticAntDom,
    titleData: buildSyntheticTitleData(),
    storedSettings: { showMetacritic: false, similarTitlesPlacement: 'main' }
  });
  await waitForEvent(doc, 'imdbProcessingComplete');
  const similarInMain = doc.getElementById('ant-imdb-more-like-this');
  assert.ok(similarInMain);
  assert.equal(similarInMain.parentElement, doc.getElementById('ant-imdb-panels'));
  assert.equal(refs.recommendationsBox.classList.contains('ant-imdb-replaced'), true);

  await context.__testExports.saveSettings({ showMetacritic: false, showSimilarTitles: false });
  context.__testExports.renderPanels();
  assert.equal(doc.getElementById('ant-imdb-more-like-this'), null);
  assert.equal(refs.recommendationsBox.classList.contains('ant-imdb-replaced'), false);

  const emptyTitleData = buildSyntheticTitleData();
  emptyTitleData.moreLikeThisTitles = { edges: [{ node: { id: 'tt9910088' } }] };
  const emptyRun = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5505',
    setupDom: buildSyntheticAntDom,
    titleData: emptyTitleData,
    storedSettings: { showMetacritic: false, showSimilarTitles: true }
  });
  await waitForEvent(emptyRun.doc, 'imdbProcessingComplete');
  assert.equal(emptyRun.doc.getElementById('ant-imdb-more-like-this'), null);
  assert.equal(emptyRun.refs.recommendationsBox.classList.contains('ant-imdb-replaced'), false);
});

test('preserves explicitly saved cast image height preference over the 150px default', async () => {
  const { doc } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5506',
    setupDom: buildSyntheticAntDom,
    titleData: buildSyntheticTitleData(),
    storedSettings: { castImageHeight: 240, showMetacritic: false }
  });
  await waitForEvent(doc, 'imdbProcessingComplete');
  assert.equal(
    doc.getElementById('ant-imdb-cast').querySelector('.ant-imdb-cast').style[
      '--ant-imdb-cast-image-height'
    ],
    '240px'
  );
});

test('links cast and crew to Ant artist pages only for verified unique TMDb person IDs after async lookup', async () => {
  let pendingWikidata;
  const titleData = buildSyntheticTitleData({ id: 'tt9930001' });
  titleData.credits = {
    edges: [
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { id: 'nm9900001', nameText: { text: 'Alex Example' } },
          characters: [{ name: 'Captain Nova' }]
        }
      },
      {
        node: {
          category: { id: 'director', text: 'Director' },
          name: { id: 'nm9900002', nameText: { text: 'Jordan Director' } }
        }
      },
      {
        node: {
          category: { id: 'writer', text: 'Writer' },
          name: { id: 'nm9900003', nameText: { text: 'Casey Writer' } }
        }
      },
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { id: 'nm9900004', nameText: { text: 'Morgan MultiTmdb' } }
        }
      },
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { id: 'nm9900005', nameText: { text: 'Riley MultiItem' } }
        }
      },
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { id: 'nm9900006', nameText: { text: 'Taylor Malformed' } }
        }
      },
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { id: 'nm9900007', nameText: { text: 'Sam DuplicateOne' } }
        }
      },
      {
        node: {
          category: { id: 'producer', text: 'Producer' },
          name: { id: 'nm9900008', nameText: { text: 'Pat DuplicateTwo' } }
        }
      },
      {
        node: {
          category: { id: 'director', text: 'Director' },
          name: { id: 'nm9900009', nameText: { text: 'Drew Disputed' } }
        }
      },
      {
        node: {
          category: { id: 'actor', text: 'Actor' },
          name: { nameText: { text: 'NoId Guest' } },
          characters: [{ name: 'Cameo' }]
        }
      }
    ]
  };

  const { doc, storage } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5507',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9930001' }),
    titleData,
    storedSettings: { castFilterType: 'all', showMetacritic: false },
    onRequest: (request) => {
      if (!request.url.includes('query.wikidata.org')) return false;
      pendingWikidata = request;
      return true;
    }
  });

  await waitForEvent(doc, 'imdbProcessingComplete');
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 10));
  assert.ok(pendingWikidata);

  const getCastCards = (d) =>
    new Map(
      d
        .getElementById('ant-imdb-cast')
        .querySelectorAll('.ant-imdb-cast-card')
        .map((card) => {
          const imageLink = card.querySelector('.ant-imdb-cast-image-link');
          const textLink = card.querySelector('.ant-imdb-cast-link');
          assert.ok(imageLink);
          assert.ok(textLink);
          assert.equal(card.querySelectorAll('a').length, 2);
          assert.equal(imageLink.querySelector('a'), null);
          assert.equal(textLink.querySelector('a'), null);
          assert.equal(imageLink.target, '_blank');
          assert.equal(imageLink.rel, 'noopener noreferrer');
          assert.equal(textLink.target, '_blank');
          assert.equal(textLink.rel, 'noopener noreferrer');
          assert.ok(imageLink.querySelector('img'));
          assert.ok(textLink.querySelector('.ant-imdb-cast-name'));
          return [
            textLink.querySelector('.ant-imdb-cast-name').textContent,
            {
              imageHref: imageLink.href,
              imageAriaLabel: imageLink.getAttribute('aria-label'),
              imageSrc: imageLink.querySelector('img').src,
              textHref: textLink.href,
              roleText: textLink.querySelector('.ant-imdb-cast-role')?.textContent || ''
            }
          ];
        })
    );

  // Before async Wikidata response: safe fallbacks only on both image and text links
  const initialCastCards = getCastCards(doc);
  assert.equal(
    initialCastCards.get('Alex Example').imageHref,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(
    initialCastCards.get('Alex Example').textHref,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(initialCastCards.get('Alex Example').imageAriaLabel, 'Alex Example on IMDb');
  assert.equal(initialCastCards.get('Alex Example').roleText, 'Captain Nova');
  assert.equal(
    initialCastCards.get('Jordan Director').imageHref,
    'https://www.imdb.com/name/nm9900002/'
  );
  assert.equal(
    initialCastCards.get('NoId Guest').imageHref,
    'https://www.imdb.com/title/tt9930001/'
  );
  assert.equal(
    initialCastCards.get('NoId Guest').textHref,
    'https://www.imdb.com/title/tt9930001/'
  );
  assert.equal(initialCastCards.get('NoId Guest').imageSrc, 'https://ptpimg.me/9wv452.png');
  assert.equal(initialCastCards.get('NoId Guest').roleText, 'Cameo');
  assert.equal(
    doc
      .getElementById('ant-imdb-movie-info')
      .querySelectorAll('dd a')
      .some((link) => link.href.includes('artist.php')),
    false
  );

  pendingWikidata.onload({
    status: 200,
    responseText: JSON.stringify({
      results: {
        bindings: [
          {
            imdb: { value: 'nm9900001' },
            item: { value: 'http://www.wikidata.org/entity/Q9901' },
            tmdb: { value: '70101' }
          },
          {
            imdb: { value: 'nm9900002' },
            item: { value: 'http://www.wikidata.org/entity/Q9902' },
            tmdb: { value: '70102' }
          },
          {
            imdb: { value: 'nm9900003' },
            item: { value: 'http://www.wikidata.org/entity/Q9903' }
          },
          {
            imdb: { value: 'nm9900004' },
            item: { value: 'http://www.wikidata.org/entity/Q9904' },
            tmdb: { value: '70104' }
          },
          {
            imdb: { value: 'nm9900004' },
            item: { value: 'http://www.wikidata.org/entity/Q9904' },
            tmdb: { value: '70105' }
          },
          {
            imdb: { value: 'nm9900005' },
            item: { value: 'http://www.wikidata.org/entity/Q9905' },
            tmdb: { value: '70106' }
          },
          {
            imdb: { value: 'nm9900005' },
            item: { value: 'http://www.wikidata.org/entity/Q9906' }
          },
          {
            imdb: { value: 'nm9900006' },
            item: { value: 'http://www.wikidata.org/entity/Q9907' },
            tmdb: { value: 'not-a-number' }
          },
          {
            imdb: { value: 'nm9900007' },
            item: { value: 'http://www.wikidata.org/entity/Q9908' },
            tmdb: { value: '70999' }
          },
          {
            imdb: { value: 'nm9900008' },
            item: { value: 'http://www.wikidata.org/entity/Q9909' },
            tmdb: { value: '70999' }
          },
          {
            imdb: { value: 'nm9900009' },
            item: { value: 'http://www.wikidata.org/entity/Q9910' },
            tmdb: { value: '70104' }
          }
        ]
      }
    })
  });
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));

  const updatedCastCards = getCastCards(doc);
  assert.equal(
    updatedCastCards.get('Alex Example').imageHref,
    'https://anthelion.me/artist.php?tmdb=70101'
  );
  assert.equal(updatedCastCards.get('Alex Example').imageAriaLabel, 'Alex Example on ANT');
  assert.equal(
    updatedCastCards.get('Alex Example').textHref,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(
    updatedCastCards.get('Jordan Director').imageHref,
    'https://anthelion.me/artist.php?tmdb=70102'
  );
  assert.equal(updatedCastCards.get('Jordan Director').imageAriaLabel, 'Jordan Director on ANT');
  assert.equal(
    updatedCastCards.get('Jordan Director').textHref,
    'https://www.imdb.com/name/nm9900002/'
  );
  [
    ['Casey Writer', 'https://www.imdb.com/name/nm9900003/'],
    ['Morgan MultiTmdb', 'https://www.imdb.com/name/nm9900004/'],
    ['Riley MultiItem', 'https://www.imdb.com/name/nm9900005/'],
    ['Taylor Malformed', 'https://www.imdb.com/name/nm9900006/'],
    ['Sam DuplicateOne', 'https://www.imdb.com/name/nm9900007/'],
    ['Pat DuplicateTwo', 'https://www.imdb.com/name/nm9900008/'],
    ['Drew Disputed', 'https://www.imdb.com/name/nm9900009/'],
    ['NoId Guest', 'https://www.imdb.com/title/tt9930001/']
  ].forEach(([personName, fallbackUrl]) => {
    assert.equal(updatedCastCards.get(personName).imageHref, fallbackUrl);
    assert.equal(updatedCastCards.get(personName).textHref, fallbackUrl);
    assert.equal(updatedCastCards.get(personName).imageAriaLabel, `${personName} on IMDb`);
  });

  const movieInfo = doc.getElementById('ant-imdb-movie-info');
  const movieInfoArtistLinks = movieInfo
    .querySelectorAll('dd a')
    .filter((link) => link.href.includes('artist.php'))
    .map((link) => [link.textContent, link.href]);
  assert.deepEqual(movieInfoArtistLinks, [
    ['Jordan Director', 'https://anthelion.me/artist.php?tmdb=70102']
  ]);
  assert.match(movieInfo.textContent, /Casey Writer/);
  assert.match(movieInfo.textContent, /Pat DuplicateTwo/);
  assert.match(movieInfo.textContent, /Drew Disputed/);

  // Reuse cached person mappings without another Wikidata request
  const cachedRun = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5507',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9930001' }),
    titleData,
    storedSettings: { castFilterType: 'all', showMetacritic: false },
    initialStorage: {
      ant_imdb_person_tmdb_v2_tt9930001: storage.get('ant_imdb_person_tmdb_v2_tt9930001')
    }
  });
  await waitForEvent(cachedRun.doc, 'imdbProcessingComplete');
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  assert.equal(
    cachedRun.gmRequests.some((request) => request.url.includes('query.wikidata.org')),
    false
  );
  const cachedCastCards = getCastCards(cachedRun.doc);
  assert.equal(
    cachedCastCards.get('Alex Example').imageHref,
    'https://anthelion.me/artist.php?tmdb=70101'
  );
  assert.equal(
    cachedCastCards.get('Alex Example').textHref,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(
    cachedCastCards.get('Drew Disputed').imageHref,
    'https://www.imdb.com/name/nm9900009/'
  );
  assert.equal(
    cachedCastCards.get('Drew Disputed').textHref,
    'https://www.imdb.com/name/nm9900009/'
  );
  assert.deepEqual(
    cachedRun.doc
      .getElementById('ant-imdb-movie-info')
      .querySelectorAll('dd a')
      .filter((link) => link.href.includes('artist.php'))
      .map((link) => [link.textContent, link.href]),
    [['Jordan Director', 'https://anthelion.me/artist.php?tmdb=70102']]
  );

  // Retain ambiguous-person conflicts across cache merges
  const mergedTitleData = structuredClone(titleData);
  mergedTitleData.credits.edges.push({
    node: {
      category: { id: 'writer', text: 'Writer' },
      name: { id: 'nm9900010', nameText: { text: 'Quinn LateDisputed' } }
    }
  });
  const mergedRun = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5507',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9930001' }),
    titleData: mergedTitleData,
    storedSettings: { castFilterType: 'all', showMetacritic: false },
    initialStorage: {
      ant_imdb_person_tmdb_v2_tt9930001: storage.get('ant_imdb_person_tmdb_v2_tt9930001')
    },
    onRequest: (request) => {
      if (!request.url.includes('query.wikidata.org')) return false;
      request.onload({
        status: 200,
        responseText: JSON.stringify({
          results: {
            bindings: [
              {
                imdb: { value: 'nm9900010' },
                item: { value: 'http://www.wikidata.org/entity/Q9911' },
                tmdb: { value: '70105' }
              }
            ]
          }
        })
      });
      return true;
    }
  });
  await waitForEvent(mergedRun.doc, 'imdbProcessingComplete');
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  const mergedCastCards = getCastCards(mergedRun.doc);
  assert.equal(
    mergedCastCards.get('Quinn LateDisputed').imageHref,
    'https://www.imdb.com/name/nm9900010/'
  );
  assert.equal(
    mergedCastCards.get('Quinn LateDisputed').textHref,
    'https://www.imdb.com/name/nm9900010/'
  );
});

test('keeps safe fallback links and skips caching when Wikidata person lookup fails', async () => {
  const titleData = buildSyntheticTitleData({ id: 'tt9930002' });
  titleData.credits.edges.push({
    node: {
      category: { id: 'director', text: 'Director' },
      name: { id: 'nm9900002', nameText: { text: 'Jordan Director' } }
    }
  });

  const { doc, storage } = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5508',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9930002' }),
    titleData,
    storedSettings: { showMetacritic: false },
    onRequest: (request) => {
      if (!request.url.includes('query.wikidata.org')) return false;
      request.onload({ status: 500, responseText: 'upstream error' });
      return true;
    }
  });

  const completeEvent = await waitForEvent(doc, 'imdbProcessingComplete');
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 20));
  assert.equal(completeEvent.detail.success, true);
  const castCard = doc.getElementById('ant-imdb-cast').querySelector('.ant-imdb-cast-card');
  assert.equal(
    castCard.querySelector('.ant-imdb-cast-image-link').href,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(
    castCard.querySelector('.ant-imdb-cast-link').href,
    'https://www.imdb.com/name/nm9900001/'
  );
  assert.equal(
    doc
      .getElementById('ant-imdb-movie-info')
      .querySelectorAll('dd a')
      .some((link) => link.href.includes('artist.php')),
    false
  );
  assert.equal(storage.has('ant_imdb_person_tmdb_v2_tt9930002'), false);
});

test('More Like This queries enough items, shows up to 14 usable items in main vs 12 in sidebar, and refreshes stale v3 title cache', async () => {
  const buildSimilarEdge = (index) => ({
    node: {
      id: `tt994${String(index).padStart(4, '0')}`,
      titleText: { text: `Similar Title ${index}` },
      primaryImage: { url: `https://m.media-amazon.com/images/M/similar_${index}._V1_.jpg` }
    }
  });
  const makeCacheableTitleData = (edges) => ({
    ...buildSyntheticTitleData({ id: 'tt9940000' }),
    meterRank: { currentRank: 15, meterType: 'MOVIE_METER' },
    aggregateRatingsBreakdown: {
      histogram: [{ histogramValues: [{ rating: 8, voteCount: 100 }] }]
    },
    countriesOfOrigin: { countries: [{ id: 'US', text: 'United States' }] },
    moreLikeThisTitles: { edges }
  });

  const freshTitleData = makeCacheableTitleData([
    buildSimilarEdge(1),
    { node: { id: 'tt9949991' } },
    buildSimilarEdge(2),
    { node: { titleText: { text: 'Missing ID' } } },
    ...Array.from({ length: 14 }, (_, idx) => buildSimilarEdge(idx + 3))
  ]);
  const staleTwelveTitleData = makeCacheableTitleData(
    Array.from({ length: 12 }, (_, idx) => buildSimilarEdge(idx + 1))
  );
  const cacheEntry = (title, version) =>
    JSON.stringify({
      data: JSON.stringify({ data: { title }, version }),
      timestamp: Date.now()
    });
  const baseSettings = {
    showMetacritic: false,
    showReviews: false,
    showTrailerPanel: false
  };

  // Stale v3 12-item cache refreshes in main placement and displays 14 usable items
  let postedTitleQuery = '';
  const refreshedRun = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5509',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9940000' }),
    titleData: freshTitleData,
    storedSettings: { ...baseSettings, similarTitlesPlacement: 'main' },
    initialStorage: { iMDB_data_tt9940000: cacheEntry(staleTwelveTitleData, 3) },
    onRequest: (request) => {
      if (!request.url.includes('graphql.imdb.com')) return false;
      if (request.method === 'GET' && request.url.includes('AntImdbCombined')) {
        request.onload({
          status: 200,
          responseText: JSON.stringify({ errors: [{ message: 'PersistedQueryNotFound' }] })
        });
        return true;
      }
      if (request.method === 'POST') {
        const payload = JSON.parse(request.data || '{}');
        if (payload.operationName === 'AntImdbCombined') {
          postedTitleQuery = payload.query || '';
          request.onload({
            status: 200,
            responseText: JSON.stringify({ data: { title: freshTitleData } })
          });
          return true;
        }
      }
      return false;
    }
  });
  await waitForEvent(refreshedRun.doc, 'imdbProcessingComplete');

  const queryLimit = Number.parseInt(
    postedTitleQuery.match(/moreLikeThisTitles\(first:\s*(\d+)\)/)?.[1] || '0',
    10
  );
  assert.ok(queryLimit >= 14, `expected query limit >= 14, got ${queryLimit}`);

  const mainCards = refreshedRun.doc
    .getElementById('ant-imdb-more-like-this')
    .querySelectorAll('.ant-imdb-card');
  assert.equal(mainCards.length, 14);
  assert.equal(mainCards[0].querySelector('.ant-imdb-card-title').textContent, 'Similar Title 1');
  assert.equal(mainCards[13].querySelector('.ant-imdb-card-title').textContent, 'Similar Title 14');
  assert.equal(mainCards[0].querySelector('a').href, 'https://www.imdb.com/title/tt9940001/');
  assert.equal(
    mainCards[0].querySelector('.ant-imdb-card-title').href,
    'https://anthelion.me/torrents.php?searchstr=tt9940001'
  );
  assert.equal(
    JSON.parse(JSON.parse(refreshedRun.storage.get('iMDB_data_tt9940000')).data).version,
    4
  );

  // Sidebar placement preserves the 12-item limit and reuses current v4 cache without refetching
  const sidebarRun = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5510',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9940000' }),
    titleData: freshTitleData,
    storedSettings: { ...baseSettings, similarTitlesPlacement: 'sidebar' },
    initialStorage: { iMDB_data_tt9940000: refreshedRun.storage.get('iMDB_data_tt9940000') }
  });
  await waitForEvent(sidebarRun.doc, 'imdbProcessingComplete');
  assert.equal(
    sidebarRun.gmRequests.some(
      (request) =>
        request.url.includes('graphql.imdb.com') && request.url.includes('AntImdbCombined')
    ),
    false
  );
  const sidebarPanel = sidebarRun.doc.getElementById('ant-imdb-more-like-this');
  assert.equal(
    sidebarPanel.parentElement,
    sidebarRun.doc.getElementById('ant-imdb-sidebar-panels')
  );
  assert.equal(sidebarPanel.querySelectorAll('.ant-imdb-card').length, 12);

  // Current v4 cache with <= 12 upstream items is reused without refetch loop in main placement
  const shortV4Run = runScriptInSyntheticEnv({
    url: 'https://anthelion.me/torrents.php?id=5511',
    setupDom: (d) => buildSyntheticAntDom(d, { imdbId: 'tt9940000' }),
    titleData: freshTitleData,
    storedSettings: { ...baseSettings, similarTitlesPlacement: 'main' },
    initialStorage: { iMDB_data_tt9940000: cacheEntry(staleTwelveTitleData, 4) }
  });
  await waitForEvent(shortV4Run.doc, 'imdbProcessingComplete');
  assert.equal(
    shortV4Run.gmRequests.some(
      (request) =>
        request.url.includes('graphql.imdb.com') && request.url.includes('AntImdbCombined')
    ),
    false
  );
  assert.equal(
    shortV4Run.doc.getElementById('ant-imdb-more-like-this').querySelectorAll('.ant-imdb-card')
      .length,
    12
  );
});
