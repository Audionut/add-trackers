const assert = require('node:assert/strict');
const nodeCrypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptPath = path.resolve(__dirname, '..', 'ant-adoption-finder.user.js');
const source = fs.readFileSync(scriptPath, 'utf8');
const storage = new Map();
const releaseGroupCatalogPrefix = 'ant-adoption-filename-cross-seed:release-group-catalog:';
let filterRows = [];
let requestResponses = [];
const requestedUrls = [];
const parsedDocuments = new Map();
const documentNodes = new Map();
const documentNodeLists = new Map();
const documentElements = new Map();
const globalEventListeners = new Map();
const openedTabs = [];
const requestedOptions = [];
const pageRequests = [];
const scheduledTimeouts = [];
let openTabError = null;
let actionSetValueError = null;
let cacheDeleteValueError = null;
let cacheSetValueError = null;
let flowDeleteValueError = null;
let flowDeleteValueFailuresRemaining = 0;
let flowGetValueError = null;
let flowGetValueFailuresRemaining = 0;
let flowSetValueError = null;
let filteredScanCorruptWritesRemaining = 0;
let filteredScanDecompressCount = 0;
let actionGetValueCount = 0;
let gmListValuesCount = 0;
let rowQueryCount = 0;
let markerDeleteValueError = null;
let markerGetValueError = null;
let markerSetValueError = null;
let tokenSequence = 0;
let nowOverride = null;
let webLockTail = Promise.resolve();
const NativeDate = Date;

class TestBlob {
  constructor(_parts = [], options = {}) {
    this.parts = _parts;
    this.dataUrl = options.dataUrl || 'data:application/octet-stream;base64,';
    this.type = options.type || 'application/octet-stream';
  }
}

const instrumented = source
  .replace(
    'const { batch, stats } = collectBatchRows(rows, trackers, limit, refreshCache);',
    `const { batch, stats } = globalThis.__collectBatchRowsTestOverride
      ? globalThis.__collectBatchRowsTestOverride(rows, trackers, limit, refreshCache)
      : collectBatchRows(rows, trackers, limit, refreshCache);`
  )
  .replaceAll('await processRow(', 'await (globalThis.__processRowTestOverride || processRow)(')
  .replace(
    /\n  (?:const|let) filteredAdoptionView = isFilteredAdoptionView\(\);[\s\S]*?\n\}\)\(\);\s*$/,
    `
  globalThis.__antAdoptionFinderPlusTests = {
    addRefreshedRowKey(key) { refreshedRowKeys.add(key); },
    addControls,
    addRunProgressDisplay,
    applyAdoptionFilters,
    arrangeSettingsPanel,
    addAdoptionReadyNotice,
    buildAdoptionReadyUrl,
    buildExcludeRegexes,
    cacheGet,
    cacheSet,
    cacheRowProcessingData,
    cacheDelete,
    cleanSiteLookupCache,
    claimAdoptionReadyFlow,
    collectBatchRows,
    consumeAdoptionReadyMarker,
    createAdoptionReadyMarker,
    decorateAdoptionRows,
    fetchAntUserAdoptionCount,
    findBestquiAddJobMatch,
    findVerifiedquiAddJobMatch,
    findVerifiedAntquiItem,
    findVerifiedSeedingAntquiItem,
    getAutoquiMatchDisposition,
    getAntMetadata,
    candidateMatchesAntFiles,
    ptpTorrentMatches,
    searchqui,
    unit3dMatchToResult,
    getAntCrossSeedSavePath,
    getDefaultAdoptionFilterState,
    getAdoptionFilterResult,
    getAdoptionRowMetadata,
    getAdoptionTargetProgress,
    getRunButtonIdleText,
    getCachedRowProcessingData,
    getCachedIconDataUrl,
    getCachedRowStatusRestoreQueue() { return cachedRowStatusRestoreQueue; },
    getRowsForCachedDataRestore,
    getActiveAdoptionReadyFlow,
    getRowDownloadUrl,
    getRows,
    getScanPageCount,
    getTrackerDefinitions,
    getTorrentAction,
    handleCompletedquiAddJob,
    iconCacheKey,
    ensureIconDataUrl,
    exitFilteredAdoptionView,
    initializeAdoptionReadyView,
    isAdoptionRowSeeding,
    isquiItemSeeding,
    isquiItemReadyForAdoption,
    loadFilteredScan,
    loadCachedRowStatusesOnPageLoad,
    markAdoptionRowGrabbed,
    markAdoptionRowIgnored,
    unignoreVisibleIgnoredRows,
    markRowProcessingComplete,
    maskSensitiveConfigFields,
    maybeAutoTriggerAdoption,
    migrateLegacyRowProcessingCache,
    normalizeMaximumSizeGiBSetting,
    openLastFilteredScan,
    parseSizeToGiB,
    partitionFilteredScanEntries,
    pollAdoptionReadyForqui,
    pollquiAddJobs,
    addTrackerMatchToqui,
    startquiAddPolling,
    stopquiAddPolling,
    schedulequiAddPolling,
    postToqui,
    processRow,
    rescanBrokenRow,
    createActionCell,
    createExclusionGroupsControl,
    readExclusionGroupsControl,
    normalizeExclusionGroups,
    clearAdoptionActions,
    ensureAdoptionColumns,
    queryqui,
    recordAdoptionReadyOutcome,
    redactDebugUrl,
    releaseAdoptionReadyFlow,
    refreshAdoptionViewFromSettings,
    requestRowProcessingCancellation,
    resetFilteredScanCache() {
      filteredScanCachedKey = null;
      filteredScanCachedRaw = undefined;
      filteredScanCachedValue = null;
      filteredScanLegacyCacheChecked = false;
    },
    attachAntSizeMetadata,
    parseFormattedSizeWithRounding,
    trackerSizeMatchesAnt,
    getAdoptionReleaseGroup,
    hideNativeResurrectionSearch,
    removeResurrectionScanPagination,
    isResurrectionListingView,
    parseScannedResurrectionPageHtml,
    readRowProcessingLockRecord,
    releaseRowProcessingLock,
    scanResurrectionPages,
    tryClaimRowProcessingLock,
    resetAntApiPacing() {
      nextAntApiRequestAt = 0;
      antApiRetryAfterAt = 0;
    },
    resetPageAntDownloadAuth() {
      pageAntDownloadAuth = { authkey: '', torrentPass: '' };
    },
    renderCachedTrackerRow,
    restoreMaskedSensitiveFieldsForSave,
    restoreCachedRowStatuses,
    restoreSavedScanMetadata,
    runquiCrossSeedFollowup,
    run,
    saveFilteredScan,
    saveAdoptionFilterSettings,
    sanitizeDebugValue,
    scanAdoptionPages,
    scheduleAdoptionReadyPage,
    createMediaFilterControl,
    buildMediaFilterMatchers,
    addAdoptionFilterControls,
    readMediaFilterControl,
    normalizeMediaFilters,
    normalizeMediaFilterSetting,
    scheduleCachedRowStatusesOnPageLoad,
    schedulequiCrossSeedFollowup,
    searchAntquiCandidates,
    searchquiJobCandidates,
    searchAvistazTracker,
    avistazMatchToResult,
    normalizeAvistazFilename,
    searchBhd,
    searchHdb,
    searchPtp,
    searchScopedTrackers,
    searchUnit3dTracker,
    sleepWithButtonCountdown,
    sortAdoptionRows,
    sortAdoptionRowsByBounty,
    stageFilteredScanEntries,
    startAdoptionScan,
    setAdoptionScanRunning(value) { adoptionScanRunning = value; },
    clearquiAddJobs() { quiAddJobs.clear(); },
    setFilterState(value) { adoptionFilterState = value; },
    getquiAddJob(key) { return quiAddJobs.get(key); },
    setquiAddJob(key, job) { quiAddJobs.set(key, job); },
    setTrackerResultInIndexes,
    setTorrentAction,
    shouldAutoIgnoreTrackerSearch,
    openAdoptionReadyPage,
    updateAdoptionReadyNotice,
    updateOpenLastScanButton,
    updateRunProgress,
    watchAdoptionReadyPageHandling
  };
})();`
  );

assert.notEqual(instrumented, source, 'failed to instrument userscript initialization');

const configValues = new Map();
const context = {
  addEventListener(type, callback) {
    const listeners = globalEventListeners.get(type) || [];
    listeners.push(callback);
    globalEventListeners.set(type, listeners);
  },
  alert() {},
  Blob: TestBlob,
  confirm() {
    return true;
  },
  console,
  fetch() {
    assert.fail('ANT page reads must use the page fetch, not the userscript sandbox fetch');
  },
  CSS: { escape: (value) => String(value) },
  Date: class extends NativeDate {
    static now() {
      return nowOverride ?? NativeDate.now();
    }
  },
  Error,
  FileReader: class {
    readAsDataURL(blob) {
      this.result = blob.dataUrl;
      queueMicrotask(() => this.onload());
    }
  },
  TextDecoder,
  crypto: {
    subtle: globalThis.crypto.subtle,
    randomUUID() {
      tokenSequence += 1;
      return `test-token-${tokenSequence}`;
    }
  },
  document: {
    title: 'ANT torrent',
    documentElement: { dataset: {} },
    createTextNode(textContent) {
      return { textContent };
    },
    createElement(tagName) {
      if (tagName === 'template') return { content: { ownerDocument: this } };
      if (String(tagName).toLowerCase() === 'tbody') {
        return {
          children: [],
          insertAdjacentHTML(_position, html) {
            this.children = [...String(html).matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)].map(
              (match) => {
                const className = match[1].match(/\bclass=(['"])(.*?)\1/i)?.[2] || '';
                const classes = new Set(className.split(/\s+/).filter(Boolean));
                const hrefs = [...match[0].matchAll(/\bhref=(['"])(.*?)\1/gi)].map((value) =>
                  value[2].replaceAll('&amp;', '&')
                );
                const title = match[0].match(
                  /<a href="torrents\.php\?id=[^"]+">([^<]*)<\/a>/i
                )?.[1];
                return {
                  matches(selector) {
                    return (
                      selector === 'tr.torrent.torrent_row' &&
                      classes.has('torrent') &&
                      classes.has('torrent_row')
                    );
                  },
                  querySelector(selector) {
                    if (selector.includes('torrents.php?id=')) {
                      return title ? { nodeType: 1, textContent: title } : null;
                    }
                    if (!selector.includes('torrents.php?action=download')) return null;
                    const href = hrefs.find(
                      (value) =>
                        value.includes('torrents.php?action=download') && /[?&]id=\d+/.test(value)
                    );
                    return href ? { getAttribute: () => href } : null;
                  }
                };
              }
            );
          }
        };
      }
      return {
        tagName,
        addEventListener(type, callback) {
          this.listeners[type] = callback;
        },
        append(...nodes) {
          nodes.forEach((node) => {
            node.parentNode = this;
          });
          this.children.push(...nodes);
        },
        appendChild(node) {
          node.parentNode = this;
          this.children.push(node);
          return node;
        },
        remove() {
          if (this.parentNode)
            this.parentNode.children = this.parentNode.children.filter((node) => node !== this);
        },
        children: [],
        dataset: {},
        listeners: {},
        get options() {
          return this.children;
        },
        querySelector(selector) {
          if (selector.startsWith('.')) return findDescendantByClass(this, selector.slice(1));
          if (selector !== 'select') return null;
          return (
            this.children
              .flatMap(function visit(node) {
                return [node, ...(node.children || []).flatMap(visit)];
              })
              .find((node) => node.tagName === 'select') || null
          );
        },
        querySelectorAll(selector) {
          const descendants = this.children.flatMap(function visit(node) {
            return [node, ...(node.children || []).flatMap(visit)];
          });
          if (selector === 'input' || selector === 'input[type="checkbox"]')
            return descendants.filter((node) => node.type === 'checkbox');
          if (selector === 'input[data-filter-state]')
            return descendants.filter((node) => node.dataset?.filterState);
          if (selector === 'input:checked')
            return descendants.filter((node) => node.type === 'checkbox' && node.checked);
          if (selector.startsWith('.'))
            return descendants.filter((node) =>
              String(node.className || '')
                .split(/\s+/)
                .includes(selector.slice(1))
            );
          return [];
        },
        setAttribute() {},
        textContent: ''
      };
    },
    getElementById(id) {
      return documentElements.get(id) || null;
    },
    querySelector(selector) {
      return documentNodes.get(selector) || null;
    },
    querySelectorAll(selector) {
      if (documentNodeLists.has(selector)) return documentNodeLists.get(selector);
      if (selector.startsWith('tr.torrent.torrent_row')) {
        rowQueryCount += 1;
        return filterRows;
      }
      return [];
    }
  },
  DOMParser: class {
    parseFromString(value) {
      return parsedDocuments.get(value);
    }
  },
  FormData: class {
    constructor() {
      this.entries = [];
    }
    append(name, value) {
      this.entries.push([name, value]);
    }
  },
  history: {
    state: null,
    replaceState(state, _unused, url) {
      this.state = state;
      context.location.href = new URL(url, context.location.href).href;
    }
  },
  GM_config: {
    fields: {},
    get(field) {
      if (configValues.has(field)) return configValues.get(field);
      return this.definition.fields[field]?.default;
    },
    init(definition) {
      this.definition = definition;
    },
    set(field, value) {
      configValues.set(field, value);
    },
    write() {
      const values = Object.fromEntries(
        Object.keys(this.definition.fields).map((field) => [field, this.get(field)])
      );
      storage.set(this.definition.id, JSON.stringify(values));
    },
    open() {}
  },
  GM_deleteValue(key) {
    if (cacheDeleteValueError && String(key).includes(':c:')) {
      throw cacheDeleteValueError;
    }
    if (markerDeleteValueError && String(key).includes(':adoption-ready-token:')) {
      throw markerDeleteValueError;
    }
    if (flowDeleteValueError && String(key).includes(':adoption-ready-flow-v1')) {
      throw flowDeleteValueError;
    }
    if (flowDeleteValueFailuresRemaining > 0 && String(key).includes(':adoption-ready-flow-v1')) {
      flowDeleteValueFailuresRemaining -= 1;
      throw new Error('transient flow delete failure');
    }
    storage.delete(key);
  },
  GM_getValue(key, fallback = null) {
    if (String(key).startsWith('ant-adoption-filename-cross-seed:action:')) {
      actionGetValueCount += 1;
    }
    if (markerGetValueError && String(key).includes(':adoption-ready-token:')) {
      throw markerGetValueError;
    }
    if (flowGetValueError && String(key).includes(':adoption-ready-flow-v1')) {
      throw flowGetValueError;
    }
    if (flowGetValueFailuresRemaining > 0 && String(key).includes(':adoption-ready-flow-v1')) {
      flowGetValueFailuresRemaining -= 1;
      throw new Error('transient flow read failure');
    }
    return storage.has(key) ? storage.get(key) : fallback;
  },
  GM_listValues() {
    gmListValuesCount += 1;
    return [...storage.keys()];
  },
  GM_registerMenuCommand() {},
  GM_openInTab(url, options) {
    if (openTabError) throw openTabError;
    openedTabs.push({ url, options });
  },
  GM_setValue(key, value) {
    if (actionSetValueError && String(key).includes(':action:')) {
      throw actionSetValueError;
    }
    if (cacheSetValueError && String(key).includes(':c:')) {
      throw cacheSetValueError;
    }
    if (markerSetValueError && String(key).includes(':adoption-ready-token:')) {
      throw markerSetValueError;
    }
    if (flowSetValueError && String(key).includes(':adoption-ready-flow-v1')) {
      throw flowSetValueError;
    }
    if (
      key === 'ant-adoption-filename-cross-seed:filtered-scan-v2' &&
      filteredScanCorruptWritesRemaining > 0
    ) {
      filteredScanCorruptWritesRemaining -= 1;
      storage.set(key, `${value}:corrupt`);
      return;
    }
    storage.set(key, value);
  },
  GM_xmlhttpRequest(options) {
    requestedUrls.push(options.url);
    requestedOptions.push(options);
    const response = requestResponses.shift();
    queueMicrotask(() => {
      if (response?.advanceMs) nowOverride += response.advanceMs;
      response?.beforeResponse?.();
      if (response?.errorFromUrl) {
        options.onerror(new Error(`network failed for ${options.url}`));
        return;
      }
      options.onload(response);
    });
  },
  location: {
    href: 'https://anthelion.me/torrents.php?type=adoption',
    origin: 'https://anthelion.me'
  },
  navigator: {
    locks: {
      request(_name, _options, callback) {
        const request = webLockTail.then(() => callback());
        webLockTail = request.then(
          () => undefined,
          () => undefined
        );
        return request;
      }
    }
  },
  LZString: {
    compressToUTF16(value) {
      return value;
    },
    decompressFromUTF16(value) {
      filteredScanDecompressCount += 1;
      return value;
    }
  },
  unsafeWindow: {
    AbortSignal,
    async fetch(url, options) {
      assert.equal(this, context.unsafeWindow);
      const request = { url, ...options };
      pageRequests.push(request);
      requestedUrls.push(url);
      requestedOptions.push(request);
      const response = requestResponses.shift();
      await Promise.resolve();
      if (response?.advanceMs) nowOverride += response.advanceMs;
      response?.beforeResponse?.();
      if (response?.errorFromUrl) throw new Error(`network failed for ${url}`);
      return {
        ok: response.status >= 200 && response.status < 300,
        status: response.status,
        url,
        headers: new Headers(response.headers),
        async arrayBuffer() {
          return response.response;
        },
        async text() {
          return response.responseText;
        }
      };
    },
    confirm() {
      return false;
    }
  },
  setTimeout(callback, delay) {
    scheduledTimeouts.push({ callback, delay });
    return scheduledTimeouts.length;
  },
  clearTimeout(timer) {
    if (scheduledTimeouts[timer - 1]) scheduledTimeouts[timer - 1].cancelled = true;
  },
  URL,
  URLSearchParams
};

vm.runInNewContext(instrumented, context, { filename: scriptPath });
const api = context.__antAdoptionFinderPlusTests;

function createTorrentFile(name = 'Example.mkv') {
  const info = `d6:lengthi1e4:name${Buffer.byteLength(name)}:${name}12:piece lengthi16384e6:pieces20:${'p'.repeat(20)}e`;
  const announce = 'https://anthelion.me/announce';
  const bytes = Buffer.from(`d8:announce${announce.length}:${announce}4:info${info}e`);
  return {
    hash: nodeCrypto.createHash('sha1').update(info).digest('hex'),
    response: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)
  };
}

function quiTorrentInfo(hash, state, progress) {
  return {
    status: 200,
    responseText: JSON.stringify([{ hash, name: 'Example.mkv', state, progress }])
  };
}

async function settleAdoptionReadyOpen() {
  for (let index = 0; index < 5; index += 1) {
    await webLockTail;
    await new Promise((resolve) => setImmediate(resolve));
  }
}

async function withInstantTimers(run) {
  const previousSetTimeout = context.setTimeout;
  const delays = [];
  context.setTimeout = (callback, delay) => {
    delays.push(delay);
    queueMicrotask(callback);
  };
  try {
    await run();
    return delays.reduce((total, delay) => total + delay, 0);
  } finally {
    context.setTimeout = previousSetTimeout;
  }
}

async function runAdoptionScan(...args) {
  api.resetAntApiPacing();
  try {
    return await withInstantTimers(() => api.scanAdoptionPages(...args));
  } finally {
    api.resetAntApiPacing();
  }
}

function createRow({
  bounty = 1500000,
  bountyPerGib = 300000,
  sizeGib = 5,
  action = '',
  metadata = '',
  seeding = false,
  trumpable = false
} = {}) {
  const classes = new Set();
  const select = { value: action };
  return {
    classList: {
      add(...values) {
        values.forEach((value) => classes.add(value));
      },
      contains(value) {
        return value === 'zeroseed' || classes.has(value);
      },
      remove(...values) {
        values.forEach((value) => classes.delete(value));
      }
    },
    classes,
    dataset: {
      antAdoptionAction: action,
      antAdoptionBounty: String(bounty),
      antAdoptionBountyGib: String(bountyPerGib),
      antAdoptionMetadata: metadata,
      antAdoptionOriginalIndex: '0',
      antAdoptionSeeding: String(seeding),
      antAdoptionSizeGib: String(sizeGib),
      antAdoptionTorrentId: '123',
      antAdoptionTrumpable: String(trumpable)
    },
    hidden: false,
    appendChild(node) {
      this.children.push(node);
      return node;
    },
    children: [],
    querySelector(selector) {
      return selector.includes('select') ? select : null;
    },
    select
  };
}

function createRestorableRow(torrentId, action = '', overrides = {}) {
  const nodes = new Map();
  const remember = (node) => {
    for (const className of String(node.className || '')
      .split(/\s+/)
      .filter(Boolean)) {
      nodes.set(`.${className}`, node);
    }
    return node;
  };
  const row = {
    classList: {
      add() {},
      contains(className) {
        return className === 'zeroseed';
      },
      remove() {}
    },
    children: [],
    dataset: {
      antAdoptionAction: action,
      antAdoptionBounty: String(overrides.bounty ?? 1000),
      antAdoptionBountyGib: String(overrides.bountyPerGib ?? 1000),
      antAdoptionMetadata: overrides.metadata || '',
      antAdoptionSeeding: String(overrides.seeding ?? false),
      antAdoptionSizeGib: String(overrides.sizeGib ?? 1),
      antAdoptionTorrentId: String(torrentId),
      antAdoptionTrumpable: String(overrides.trumpable ?? false)
    },
    hidden: action !== '',
    append(...children) {
      children.forEach((child) => this.appendChild(child));
    },
    appendChild(child) {
      this.children.push(remember(child));
      return child;
    },
    querySelector(selector) {
      if (selector.includes('torrents.php?action=download')) {
        return {
          getAttribute() {
            return `/torrents.php?action=download&id=${torrentId}`;
          }
        };
      }
      if (selector.includes('a[href*="torrents.php?id="]')) return null;
      if (selector === '.group_info' || selector === '.big_info') return row;
      return nodes.get(selector) || null;
    }
  };
  return row;
}

function createBatchRow(torrentId, groupId = '45') {
  const row = createRestorableRow(torrentId);
  row.textContent = 'Batch example [2020]';
  const originalQuerySelector = row.querySelector.bind(row);
  const titleLink = {
    cloneNode() {
      return this;
    },
    getAttribute() {
      return `/torrents.php?id=${groupId}&torrentid=${torrentId}`;
    }
  };
  row.querySelector = (selector) => {
    if (selector.includes('torrents.php?id=')) return titleLink;
    if (selector === '.ant-cross-seed-state')
      return findDescendantByClass(row, 'ant-cross-seed-state');
    return originalQuerySelector(selector);
  };
  return row;
}

function queueAntTorrentPage(
  torrentId,
  {
    adoptable = true,
    pendingAdoptions = null,
    seeders = '0',
    age = '2 days ago',
    files = [],
    root = '',
    trumpableReason = '',
    summaryTrumpable = false
  } = {}
) {
  const summary = {
    querySelector(selector) {
      if (selector === '.tl_trumpable' && summaryTrumpable) {
        return { textContent: 'Trumpable' };
      }
      return null;
    },
    querySelectorAll(selector) {
      assert.equal(selector, ':scope > td.number_column');
      return ['2.31 GiB', '32', seeders, '7'].map((textContent) => ({ textContent }));
    }
  };
  const details = {
    querySelector(selector) {
      if (selector === '.tl_trumpable' && trumpableReason) {
        return {
          textContent: 'Trumpable reason',
          parentNode: { textContent: `Trumpable reason: ${trumpableReason}` }
        };
      }
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'button') {
        return adoptable && pendingAdoptions === null
          ? [{ getAttribute: () => `return adopt('${torrentId}');` }]
          : [];
      }
      if (selector === 'em') {
        return pendingAdoptions === null
          ? []
          : [
              {
                textContent: `Can't adopt: You already have ${pendingAdoptions} pending adoptions. Seed these torrents and complete your foster stint before applying for additional adoptions.`
              }
            ];
      }
      assert.equal(selector, 'strong');
      return age
        ? [
            {
              textContent: `Tracker last activity: ${age}`,
              querySelector: () => ({ textContent: age })
            }
          ]
        : [];
    }
  };
  const responseText = `ant-torrent-${torrentId}`;
  parsedDocuments.set(responseText, {
    getElementById: (id) =>
      ({ [`torrent${torrentId}`]: summary, [`torrent_${torrentId}`]: details })[id] || null,
    querySelectorAll(selector) {
      assert.match(selector, /tr:not\(\.colhead\):not\(\.colhead_dark\)/);
      return files.map((textContent) => ({ textContent }));
    },
    querySelector: (selector) =>
      root && selector.includes('.filelist_path') ? { textContent: `/${root}/` } : null
  });
  requestResponses.unshift({ status: 200, responseText });
}

function findDescendantByClass(root, className) {
  if (
    String(root?.className || '')
      .split(/\s+/)
      .includes(className)
  )
    return root;
  for (const child of root?.children || []) {
    const found = findDescendantByClass(child, className);
    if (found) return found;
  }
  return null;
}

function createAntquiItem({ state = 'stalledUP' } = {}) {
  return {
    addedOn: 1000,
    contentPath: 'D:\\Media\\Example.mkv',
    hash: 'ant-hash',
    hosts: ['anthelion.me'],
    name: 'Example.mkv',
    progress: state === 'downloading' ? 0.5 : 1,
    raw: { files: [{ name: 'Example.mkv' }] },
    savePath: 'D:\\Media',
    state,
    trackerHost: 'anthelion.me'
  };
}

function createAdoptionApiItem({
  id,
  groupId = '45',
  bounty = 1000,
  size = 1024 ** 3,
  seeders = 0,
  youSeed = false,
  listedAt = '',
  lastactivity = undefined,
  lastActivity = undefined,
  title = `Example ${id}`,
  year = 2020,
  resolution = '1080p',
  media = 'WEB',
  codec = 'H264',
  audioFormat = 'EAC3',
  container = 'MKV',
  language = 'English',
  subbing = '',
  flags = [],
  releaseGroup = '',
  tags = [],
  link = '',
  trumpable = false
} = {}) {
  const item = {
    title,
    year,
    guid: `https://anthelion.me/torrents.php?id=${groupId}&torrentid=${id}`,
    adoptUrl: `https://anthelion.me/torrents.php?id=${groupId}&torrentid=${id}`,
    size,
    bounty,
    seeders,
    youSeed,
    resolution,
    media,
    codec,
    audioFormat,
    container,
    language,
    flags,
    tags
  };
  if (listedAt) item.listedAt = listedAt;
  if (lastactivity !== undefined) item.lastactivity = lastactivity;
  if (lastActivity !== undefined) item.lastActivity = lastActivity;
  if (subbing) item.subbing = subbing;
  if (releaseGroup) item.releaseGroup = releaseGroup;
  if (link) item.link = link;
  if (trumpable) item.trumpable = true;
  return item;
}

function createAdoptionApiResponse(items, { offset = 0, total = items.length } = {}) {
  return JSON.stringify({
    response: { offset, total },
    item: items.map((entry) => createAdoptionApiItem(entry))
  });
}

function createFilteredScan(rows, overrides = {}) {
  return {
    version: 2,
    scannedAt: '2026-09-17T00:00:00.000Z',
    pageCount: 1,
    rows,
    rowData: rows.map((_, originalIndex) => ({
      bounty: 1000,
      bountyPerGib: 1000,
      metadata: '',
      originalIndex,
      seeding: false,
      sizeGiB: 1,
      torrentId: String(originalIndex + 1),
      trumpable: false,
      zeroSeed: true
    })),
    ...overrides
  };
}

function createSavedTorrentRowHtml(torrentId) {
  return `<tr class="torrent torrent_row zeroseed"><td><a href="torrents.php?action=download&amp;id=${torrentId}">Download</a></td></tr>`;
}

function storedReleaseGroups() {
  return [...storage.keys()]
    .filter((key) => key.startsWith(releaseGroupCatalogPrefix))
    .map((key) => key.slice(releaseGroupCatalogPrefix.length));
}

function isolateReleaseGroupCatalog() {
  const previous = storedReleaseGroups();
  previous.forEach((group) => storage.delete(releaseGroupCatalogPrefix + group));
  return () => {
    storedReleaseGroups().forEach((group) => storage.delete(releaseGroupCatalogPrefix + group));
    previous.forEach((group) => storage.set(releaseGroupCatalogPrefix + group, true));
  };
}

async function flushScheduledPromise(promise, firstTimerIndex, maxAttempts = 100) {
  let timerIndex = firstTimerIndex;
  let settled = false;
  promise.finally(() => {
    settled = true;
  });
  for (let attempts = 0; !settled && attempts < maxAttempts; attempts += 1) {
    await Promise.resolve();
    if (timerIndex < scheduledTimeouts.length) {
      const timer = scheduledTimeouts[timerIndex];
      timerIndex += 1;
      await timer.callback();
    }
  }
  assert.equal(settled, true, 'scheduled promise did not settle');
  await promise;
}

test('retains the original settings and cache identity', () => {
  assert.match(source, /const SCRIPT_PREFIX = 'ant-adoption-filename-cross-seed';/);
  assert.match(source, /id: 'ANTAdoptionFilenameCrossSeedConfig'/);
  assert.match(source, /\/\/ @name\s+ANT - Adoption cross-seed finder/);
  const version = source.match(/^\/\/ @version\s+(\d+\.\d+\.\d+)$/m)?.[1];
  assert.ok(version);
  const readme = fs.readFileSync(
    path.resolve(__dirname, '..', 'ant-adoption-finder-README.md'),
    'utf8'
  );
  assert.ok(readme.includes('currently version `' + version + '`'));
  assert.ok(readme.includes('metadata header now shows version `' + version + '`'));
  assert.doesNotMatch(source + readme, /\u00e2[\u20ac\u2020]|\ufffd/u);
});

test('parses ANT sizes into GiB', () => {
  assert.equal(api.parseSizeToGiB('512 MiB'), 0.5);
  assert.equal(api.parseSizeToGiB('1 TiB'), 1024);
  assert.equal(api.parseSizeToGiB('invalid'), null);
});

test('normalizes a legacy byte-valued maximum size to GiB', () => {
  configValues.set('maximum_size_gib', 20);
  assert.equal(api.normalizeMaximumSizeGiBSetting(), 20);
  configValues.set('maximum_size_gib', 20 * 1024 ** 3);
  assert.equal(api.normalizeMaximumSizeGiBSetting(), 20);
  assert.equal(context.GM_config.get('maximum_size_gib'), 20);
  assert.equal(JSON.parse(storage.get('ANTAdoptionFilenameCrossSeedConfig')).maximum_size_gib, 20);
  assert.equal(api.normalizeMaximumSizeGiBSetting(), 20);
  configValues.set('maximum_size_gib', 0);
});

test('saves page filter values into the durable shared settings record', () => {
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    minimumBounty: 750000,
    useEstimatedOrbsPerGib: true,
    minimumCombinedOrbs: 900000,
    skipSeededTorrents: true,
    stopAtAdoptionLimit: false,
    showRowProcessingButtons: true,
    hideNotEnoughOrbsRows: true,
    hideAlreadyAdoptedRows: true,
    maximumSizeGib: 20,
    showOnlyGrabbedRows: true,
    skipTrumpable: false,
    sortField: 'Size',
    sortDirection: 'Ascending'
  });
  api.saveAdoptionFilterSettings();
  assert.equal(context.GM_config.get('maximum_size_gib'), 20);
  const saved = JSON.parse(storage.get('ANTAdoptionFilenameCrossSeedConfig'));
  assert.equal(saved.maximum_size_gib, 20);
  assert.equal(saved.minimum_bounty, 750000);
  assert.equal(saved.use_estimated_orbs_per_gib, true);
  assert.equal(saved.minimum_combined_orbs, 900000);
  assert.equal(saved.skip_seeded_torrents, true);
  assert.equal(saved.stop_at_adoption_limit, false);
  assert.equal(saved.show_row_processing_buttons, true);
  assert.equal(saved.hide_not_enough_orbs_rows, true);
  assert.equal(saved.hide_already_adopted_rows, true);
  assert.equal(saved.show_only_grabbed_rows, true);
  assert.equal(saved.skip_trumpable, false);
  assert.equal(saved.default_sort_field, 'Size');
  assert.equal(saved.default_sort_direction, 'Ascending');

  configValues.clear();
  Object.entries(saved).forEach(([field, value]) => configValues.set(field, value));
  assert.equal(api.getDefaultAdoptionFilterState().maximumSizeGib, 20);
  assert.equal(api.getDefaultAdoptionFilterState().minimumBounty, 750000);
  assert.equal(api.getDefaultAdoptionFilterState().useEstimatedOrbsPerGib, true);
  assert.equal(api.getDefaultAdoptionFilterState().minimumCombinedOrbs, 900000);
  assert.equal(api.getDefaultAdoptionFilterState().skipSeededTorrents, true);
  assert.equal(api.getDefaultAdoptionFilterState().stopAtAdoptionLimit, false);
  assert.equal(api.getDefaultAdoptionFilterState().showRowProcessingButtons, true);
  assert.equal(api.getDefaultAdoptionFilterState().hideNotEnoughOrbsRows, true);
  assert.equal(api.getDefaultAdoptionFilterState().hideAlreadyAdoptedRows, true);
  assert.equal(api.getDefaultAdoptionFilterState().showOnlyGrabbedRows, true);
  assert.equal(api.getDefaultAdoptionFilterState().skipTrumpable, false);
  assert.equal(api.getDefaultAdoptionFilterState().sortField, 'Size');
  assert.equal(api.getDefaultAdoptionFilterState().sortDirection, 'Ascending');

  configValues.set('minimum_bounty', 0);
  for (const field of [
    'minimum_combined_orbs',
    'use_estimated_orbs_per_gib',
    'skip_seeded_torrents',
    'stop_at_adoption_limit',
    'show_row_processing_buttons',
    'hide_not_enough_orbs_rows',
    'hide_already_adopted_rows'
  ]) {
    configValues.delete(field);
  }
  configValues.set('show_only_grabbed_rows', false);
  configValues.set('default_sort_field', 'Bounty / GiB');
  configValues.set('default_sort_direction', 'Descending');
  api.setFilterState(api.getDefaultAdoptionFilterState());
});

test('masks an embedded qui proxy token without hiding an ordinary base URL', () => {
  const node = {
    autocomplete: '',
    dataset: {},
    title: '',
    type: 'text',
    value: '',
    addEventListener() {}
  };
  context.GM_config.fields.qui_base_url = { node };

  configValues.set('qui_base_url', 'https://qui.example');
  node.value = 'https://qui.example';
  api.maskSensitiveConfigFields(null);
  assert.equal(node.value, 'https://qui.example');
  assert.equal(node.dataset.antSecretMasked, '0');

  const secretUrl = 'https://qui.example/proxy/embedded-secret';
  configValues.set('qui_base_url', secretUrl);
  node.value = secretUrl;
  api.maskSensitiveConfigFields(null);
  assert.equal(node.value, '[saved value hidden]');
  assert.equal(node.type, 'password');
  assert.equal(node.dataset.antSecretMasked, '1');
  api.restoreMaskedSensitiveFieldsForSave();
  assert.equal(node.value, secretUrl);
  assert.equal(node.dataset.antSecretMasked, '0');

  configValues.set('qui_base_url', 'https://qui.example/api/v2');
  node.value = 'https://qui.example/api/v2';
  api.maskSensitiveConfigFields(null);
  assert.equal(node.value, 'https://qui.example/api/v2');
  assert.equal(node.type, 'text');
  assert.equal(node.dataset.antSecretMasked, '0');
  assert.equal(node.dataset.antSecretEdited, '0');
  assert.equal(node.autocomplete, '');
  assert.equal(node.title, '');

  const antKeyNode = {
    autocomplete: '',
    dataset: {},
    title: '',
    type: 'text',
    value: '',
    addEventListener() {}
  };
  context.GM_config.fields.ant_api_key = { node: antKeyNode };
  configValues.set('ant_api_key', 'ant-secret-key');
  antKeyNode.value = 'ant-secret-key';
  api.maskSensitiveConfigFields(null);
  assert.equal(antKeyNode.value, '[saved value hidden]');
  assert.equal(antKeyNode.type, 'password');
  assert.equal(antKeyNode.dataset.antSecretMasked, '1');
  api.restoreMaskedSensitiveFieldsForSave();
  assert.equal(antKeyNode.value, 'ant-secret-key');
  assert.equal(antKeyNode.dataset.antSecretMasked, '0');
  delete context.GM_config.fields.ant_api_key;
  configValues.delete('ant_api_key');

  delete context.GM_config.fields.qui_base_url;
  configValues.set('qui_base_url', '');
});

test('matches dropdown values without matching partial words', () => {
  const [web, tv] = api.buildExcludeRegexes(['WEB', 'TV']);
  assert.equal(web.test('WEB release'), true);
  assert.equal(web.test('Webster'), false);
  assert.equal(tv.test('Format / TV / 1080p'), true);
});

test('media dropdowns discard legacy values and keep empty categories inactive', () => {
  let changed;
  const control = api.createMediaFilterControl(context.document, 'Scene, VHS', (values) => {
    changed = values;
  });
  assert.deepEqual(
    control.children.map((group) => group.dataset.mediaCategory),
    [
      'Source',
      'Extension',
      'Codec',
      'Audio',
      'Subtitles',
      'Resolution',
      'Language',
      'Release group'
    ]
  );
  const codec = control.children.find((group) => group.dataset.mediaCategory === 'Codec');
  const mode = codec.querySelector('select');
  assert.equal(mode.disabled, true);
  assert.equal(codec.children[0].textContent, 'Codec: Off');
  const input = codec.querySelectorAll('input').find((input) => input.value === 'H265');
  input.checked = true;
  input.listeners.change();
  assert.equal(mode.disabled, false);
  mode.value = 'only';
  mode.listeners.change();
  assert.equal(changed.Codec.mode, 'only');
  assert.deepEqual([...changed.Codec.values], ['H265']);
  assert.deepEqual([...changed.Source.values], []);
  assert.equal('Saved custom exclusions' in changed, false);
  input.checked = false;
  input.listeners.change();
  assert.equal(mode.disabled, true);
  assert.equal(codec.children[0].textContent, 'Codec: Off');
  assert.equal(api.buildMediaFilterMatchers({ Codec: changed.Codec }).length, 0);
});

test('stored legacy exclusions are cleared while valid dropdown choices survive cleanup', () => {
  const original = configValues.get('excluded_formats');
  try {
    for (const value of ['VHS, Scene', ['VHS', 'Scene']]) {
      configValues.set('excluded_formats', value);
      api.normalizeMediaFilterSetting();
      assert.equal(api.buildMediaFilterMatchers(configValues.get('excluded_formats')).length, 0);
      assert.equal(JSON.stringify(configValues.get('excluded_formats')).includes('Scene'), false);
      const saved = JSON.parse(storage.get('ANTAdoptionFilenameCrossSeedConfig'));
      assert.deepEqual(
        saved.excluded_formats,
        JSON.parse(JSON.stringify(configValues.get('excluded_formats')))
      );
    }
    configValues.set('excluded_formats', {
      Source: { mode: 'only', values: ['VHS', 'Custom format'] },
      Codec: { mode: 'ignore', values: ['H265'] },
      'Saved custom exclusions': { mode: 'ignore', values: ['Scene'] }
    });
    api.normalizeMediaFilterSetting();
    const cleaned = configValues.get('excluded_formats');
    assert.deepEqual([...cleaned.Source.values], ['VHS']);
    assert.equal(cleaned.Source.mode, 'only');
    assert.deepEqual([...cleaned.Codec.values], ['H265']);
    assert.equal('Saved custom exclusions' in cleaned, false);
    assert.deepEqual(
      JSON.parse(storage.get('ANTAdoptionFilenameCrossSeedConfig')).excluded_formats,
      JSON.parse(JSON.stringify(cleaned))
    );
    const control = api.createMediaFilterControl(context.document, cleaned);
    assert.equal(
      control.querySelectorAll('input').some((input) => input.value === 'Custom format'),
      false
    );
    const saved = JSON.stringify(cleaned);
    api.normalizeMediaFilterSetting();
    assert.equal(JSON.stringify(configValues.get('excluded_formats')), saved);
  } finally {
    if (original === undefined) configValues.delete('excluded_formats');
    else configValues.set('excluded_formats', original);
  }
});

test('language Ignore all selects every listed language for exclusion and can be cleared', () => {
  const control = api.createMediaFilterControl(context.document, {});
  const language = control.children.find((group) => group.dataset.mediaCategory === 'Language');
  const all = language.children[1].children[0].children[0];
  const inputs = language
    .querySelectorAll('input')
    .filter((input) => input.dataset.mediaValue === '1');
  assert.ok(inputs.some((input) => input.value === 'Multiple languages'));
  assert.ok(inputs.some((input) => input.value === 'Zxx'));
  all.checked = true;
  all.listeners.change();
  assert.equal(language.querySelector('select').value, 'ignore');
  assert.ok(inputs.every((input) => input.checked));
  assert.equal(api.readMediaFilterControl(control).Language.values.length, inputs.length);
  language.querySelector('select').value = 'only';
  language.querySelector('select').listeners.change();
  assert.equal(all.checked, false);
  all.checked = true;
  all.listeners.change();
  assert.equal(language.querySelector('select').value, 'ignore');
  all.checked = false;
  all.listeners.change();
  assert.ok(inputs.every((input) => !input.checked));
  assert.equal(language.querySelector('select').disabled, true);
  assert.equal(api.buildMediaFilterMatchers(api.readMediaFilterControl(control)).length, 0);
});

test('media filter modes save, reload, reset and discard legacy exclusions', () => {
  const type = context.GM_config.definition.types.exclusions;
  const field = { configId: 'settings', id: 'excluded_formats', value: 'VHS, Scene', default: {} };
  const wrapper = type.toNode.call(field);
  assert.deepEqual([...type.toValue.call(field).Source.values], []);
  assert.equal('Saved custom exclusions' in type.toValue.call(field), false);
  field.node.replaceWith = (replacement) => {
    wrapper.children[0] = replacement;
  };
  type.reset.call(field);
  assert.equal(api.buildMediaFilterMatchers(type.toValue.call(field)).length, 0);
  const original = configValues.get('excluded_formats');
  try {
    configValues.set('excluded_formats', {
      Source: { mode: 'only', values: ['BluRay', 'WEB'] },
      Codec: { mode: 'ignore', values: ['H265'] }
    });
    const state = api.getDefaultAdoptionFilterState();
    api.setFilterState(state);
    api.saveAdoptionFilterSettings();
    assert.deepEqual(
      JSON.parse(JSON.stringify(api.getDefaultAdoptionFilterState().excludedFormats)),
      JSON.parse(JSON.stringify(state.excludedFormats))
    );
    const reopened = api.createMediaFilterControl(
      context.document,
      api.getDefaultAdoptionFilterState().excludedFormats
    );
    assert.deepEqual(
      JSON.parse(JSON.stringify(api.readMediaFilterControl(reopened))),
      JSON.parse(JSON.stringify(state.excludedFormats))
    );
    assert.equal(api.buildExcludeRegexes(['TV'])[0].test('HDTV'), false);
  } finally {
    if (original === undefined) configValues.delete('excluded_formats');
    else configValues.set('excluded_formats', original);
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('media filters combine only-show and ignore modes and skip empty groups for saved and live rows', () => {
  const filters = {
    Source: { mode: 'only', values: ['WEB', 'BluRay'] },
    Codec: { mode: 'ignore', values: ['H265'] },
    Language: { mode: 'only', values: [] }
  };
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideExcludedFormats: true,
    excludedFormats: filters
  };
  const matchers = api.buildMediaFilterMatchers(filters);
  for (const [metadata, hidden] of [
    ['WEB / H264', false],
    ['BluRay / H264', false],
    ['WEB / H265', true],
    ['DVD / H264', true],
    ['', true]
  ]) {
    assert.equal(api.getAdoptionFilterResult({ metadata }, '', matchers, state).hidden, hidden);
  }
  assert.equal(
    api.getAdoptionFilterResult(
      { metadata: '' },
      '',
      api.buildMediaFilterMatchers({ Source: { mode: 'only', values: [] } }),
      state
    ).hidden,
    false
  );
  const entries = ['WEB / H264', 'DVD / H264', 'WEB / H265'].map((metadata, index) => ({
    data: { torrentId: String(index), metadata }
  }));
  const partition = api.partitionFilteredScanEntries(entries, new Map(), matchers, state);
  assert.equal(partition.visibleEntries.length, 1);
  assert.equal(partition.hiddenEntries.length, 2);
  const previousRows = filterRows;
  filterRows = entries.map((entry) => createRow({ metadata: entry.data.metadata }));
  api.setFilterState(state);
  try {
    api.applyAdoptionFilters();
    assert.deepEqual(
      filterRows.map((row) => row.hidden),
      [false, true, true]
    );
  } finally {
    filterRows = previousRows;
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('extension filters handle absent extensions for live and saved rows', () => {
  const previousRows = filterRows;
  const cases = ['WEB / H264 / MKV', 'WEB / H264 / mp4', 'WEB / H264', ''];
  try {
    for (const [mode, values, expected] of [
      ['ignore', ['MKV'], [true, false, false, false]],
      ['only', ['MKV'], [false, true, true, true]],
      ['ignore', ['None'], [false, false, true, true]],
      ['only', ['None', 'MKV'], [false, true, false, false]]
    ]) {
      const filters = { Extension: { mode, values } };
      const state = {
        ...api.getDefaultAdoptionFilterState(),
        hideBelowBountyThreshold: false,
        hideExcludedFormats: true,
        excludedFormats: filters
      };
      const matchers = api.buildMediaFilterMatchers(filters);
      const entries = cases.map((metadata, index) => ({
        data: { torrentId: String(index), metadata }
      }));
      assert.deepEqual(
        entries.map((entry) => api.getAdoptionFilterResult(entry.data, '', matchers, state).hidden),
        expected
      );
      assert.equal(
        api.partitionFilteredScanEntries(entries, new Map(), matchers, state).visibleEntries.length,
        expected.filter((hidden) => !hidden).length
      );
      filterRows = cases.map((metadata) => createRow({ metadata }));
      api.setFilterState(state);
      api.applyAdoptionFilters();
      assert.deepEqual(
        filterRows.map((row) => row.hidden),
        expected
      );
    }
    const group = api.buildMediaFilterMatchers({}, [
      { Source: { values: ['WEB'] }, Extension: { values: ['None'] } }
    ]);
    const state = { ...api.getDefaultAdoptionFilterState(), hideExcludedFormats: true };
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB / H264' }, '', group, state).excluded,
      true
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB / H264 / MKV' }, '', group, state).excluded,
      false
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'BluRay / H264' }, '', group, state).excluded,
      false
    );
  } finally {
    filterRows = previousRows;
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('extension dropdown selections survive normalization and settings round trips', () => {
  const type = context.GM_config.definition.types.exclusions;
  const value = { Extension: { mode: 'only', values: ['MKV', 'None', 'custom'] } };
  const field = { configId: 'test', id: 'excluded_formats', value, default: {} };
  type.toNode.call(field);
  const filter = field.node.children.find((node) => node.dataset.mediaCategory === 'Extension');
  assert.equal(filter.querySelector('select').value, 'only');
  assert.deepEqual([...type.toValue.call(field).Extension.values], ['MKV', 'None']);
  const reopened = api.createMediaFilterControl(context.document, type.toValue.call(field));
  assert.deepEqual([...api.readMediaFilterControl(reopened).Extension.values], ['MKV', 'None']);
});

test('Show all preserves media choices when another value is selected', () => {
  let toolbar;
  const previousRows = filterRows;
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    excludedFormats: api.normalizeMediaFilters({
      Source: { mode: 'ignore', values: ['VHS'] },
      Codec: { mode: 'ignore', values: ['H265'] }
    }),
    exclusionGroups: [{ Source: { values: ['WEB'] }, Resolution: { values: ['SD'] } }],
    combineMediaFilters: true,
    hideExcludedFormats: true
  };
  const previousTarget = documentNodes.get('.thin, #content, body');
  documentNodes.set('.thin, #content, body', {
    prepend(node) {
      toolbar = node;
    }
  });
  filterRows = [];
  api.setFilterState(state);
  try {
    api.addAdoptionFilterControls();
    assert.equal(toolbar.tagName, 'details');
    assert.equal(toolbar.open, false);
    assert.equal(toolbar.children[0].tagName, 'summary');
    toolbar.open = false;
    const body = toolbar.children[1];
    const limits = body.children.find((node) => node.className?.includes('ant-filter-limits'));
    const orbsInput = limits.children.find((label) =>
      label.textContent?.startsWith('Min combined Orbs')
    ).children[0];
    orbsInput.valueAsNumber = 75000;
    orbsInput.listeners.change();
    assert.equal(state.minimumCombinedOrbs, 75000);
    const includeBonus = limits
      .querySelectorAll('input[data-filter-state]')
      .find((node) => node.dataset.filterState === 'useEstimatedOrbsPerGib');
    includeBonus.checked = true;
    includeBonus.listeners.change();
    assert.equal(state.useEstimatedOrbsPerGib, true);
    const visibility = body.children.find((node) =>
      node.className?.includes('ant-filter-visibility')
    );
    const skipSeeded = visibility
      .querySelectorAll('input[data-filter-state]')
      .find((node) => node.dataset.filterState === 'skipSeededTorrents');
    assert.ok(skipSeeded, 'Row visibility contains the seeded-torrent option');
    skipSeeded.checked = true;
    skipSeeded.listeners.change();
    assert.equal(state.skipSeededTorrents, true);
    const rowProcessing = visibility
      .querySelectorAll('input[data-filter-state]')
      .find((node) => node.dataset.filterState === 'showRowProcessingButtons');
    assert.equal(rowProcessing.checked, false);
    rowProcessing.checked = true;
    rowProcessing.listeners.change();
    assert.equal(context.document.documentElement.dataset.antShowRowProcessingButtons, 'true');
    const mediaSection = body.children.find((node) => node.className?.includes('ant-filter-media'));
    const control = mediaSection.children.find((node) => node.className === 'ant-media-filters');
    const actions = body.children.find((node) => node.className === 'ant-filter-actions');
    actions.children.find((node) => node.textContent === 'Show all').listeners.click();
    assert.equal(rowProcessing.checked, true);
    rowProcessing.checked = false;
    rowProcessing.listeners.change();
    assert.equal(context.document.documentElement.dataset.antShowRowProcessingButtons, 'false');
    assert.equal(state.hideExcludedFormats, false);
    assert.equal(state.combineMediaFilters, true);
    const groupControl = mediaSection.children.find(
      (node) => node.className === 'ant-exclusion-groups'
    );
    assert.equal(api.readExclusionGroupsControl(groupControl)[0].Resolution.values[0], 'SD');
    assert.equal(state.exclusionGroups.length, 1);
    assert.equal(
      toolbar
        .querySelectorAll('input[data-filter-state]')
        .find((node) => node.dataset.filterState === 'combineMediaFilters').checked,
      true
    );
    assert.equal(
      toolbar
        .querySelectorAll('input[data-filter-state]')
        .find((node) => node.dataset.filterState === 'hideExcludedFormats').checked,
      false
    );
    assert.equal(
      toolbar
        .querySelectorAll('input[data-filter-state]')
        .some((node) => node.dataset.filterState === 'highlightRows'),
      false
    );
    assert.deepEqual([...api.readMediaFilterControl(control).Source.values], ['VHS']);
    assert.deepEqual([...api.readMediaFilterControl(control).Codec.values], ['H265']);
    const group = control.children.find((node) => node.dataset.mediaCategory === 'Resolution');
    const next = group.querySelectorAll('input').find((input) => input.value === '2160p');
    next.checked = true;
    next.listeners.change();
    assert.deepEqual([...state.excludedFormats.Source.values], ['VHS']);
    assert.deepEqual([...state.excludedFormats.Resolution.values], ['2160p']);
  } finally {
    if (previousTarget === undefined) documentNodes.delete('.thin, #content, body');
    else documentNodes.set('.thin, #content, body', previousTarget);
    filterRows = previousRows;
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('does not infer seeding status from a torrent title', () => {
  assert.equal(
    api.isAdoptionRowSeeding({
      querySelector() {
        return null;
      },
      textContent: 'The Seeding (2023) 1080p'
    }),
    false
  );
  assert.equal(
    api.isAdoptionRowSeeding({
      querySelector() {
        return {};
      }
    }),
    true
  );
});

test('stores actions per torrent without overwriting other rows', () => {
  api.setTorrentAction('101', 'ignored');
  api.setTorrentAction('202', 'grabbed');
  api.setTorrentAction('101', 'grabbed');
  assert.equal(api.getTorrentAction('101'), 'grabbed');
  assert.equal(api.getTorrentAction('202'), 'grabbed');
});

test('auto-ignore applies only to complete configured searches with no eligible match', async () => {
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  assert.equal(api.getAutoquiMatchDisposition([]).state, 'no-match');
  assert.equal(
    api.getAutoquiMatchDisposition([{ downloadUrl: 'https://tracker/torrent', seeders: 4 }]).state,
    'ineligible'
  );
  assert.equal(
    api.getAutoquiMatchDisposition([{ downloadUrl: 'https://tracker/torrent', seeders: 5 }]).state,
    'eligible'
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'no-match'),
    true
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'ineligible'),
    true
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'ineligible', true),
    false
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: false, trackerCount: 1 }, 'no-match'),
    false
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 0 }, 'no-match'),
    false
  );
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'failed'),
    false
  );
  configValues.set('qui_token', '');
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'no-match'),
    false
  );
  configValues.set('qui_token', 'token');
  configValues.set('qui_auto_ignore_ungrabbed', false);
  assert.equal(
    api.shouldAutoIgnoreTrackerSearch({ complete: true, trackerCount: 1 }, 'no-match'),
    false
  );
  configValues.set('qui_auto_ignore_ungrabbed', true);

  configValues.set('use_cache', true);
  api.setTrackerResultInIndexes('Unavailable', 'Unavailable.mkv', null);
  let searchCalled = false;
  const unavailable = await api.searchScopedTrackers(
    { filename: 'Unavailable.mkv', imdbId: '' },
    '123',
    [
      {
        site: 'Unavailable',
        ready: () => false,
        search: async () => {
          searchCalled = true;
          return null;
        }
      }
    ]
  );
  assert.equal(unavailable.complete, false);
  assert.equal(unavailable.trackerCount, 1);
  assert.equal(searchCalled, false);

  configValues.set('bhd', true);
  configValues.set('bhd_api', '');
  configValues.set('bhd_rss', '');
  const bhd = api.getTrackerDefinitions().find((tracker) => tracker.site === 'BHD');
  assert.equal(bhd.ready({ filename: 'Available.mkv' }), false);
  configValues.set('bhd_api', 'api');
  configValues.set('bhd_rss', 'rss');
  assert.equal(bhd.ready({ filename: 'Available.mkv' }), true);
  assert.equal(bhd.ready({ filename: '', imdbId: 'tt1234567' }), false);
  configValues.set('bhd', false);

  configValues.set('use_cache', false);
  const searched = await api.searchScopedTrackers(
    { filename: 'Available.mkv', imdbId: 'tt1234567' },
    '123',
    [{ site: 'Available', ready: () => true, search: async () => null }]
  );
  assert.equal(searched.complete, true);
  assert.deepEqual([...searched.matches], []);

  const row = createRow();
  filterRows = [row];
  api.markAdoptionRowIgnored(row, '123');
  assert.equal(api.getTorrentAction('123'), 'ignored');
  assert.equal(row.dataset.antAdoptionAction, 'ignored');
  assert.equal(row.select.value, 'ignored');

  row.dataset.antAdoptionAction = 'grabbed';
  row.select.value = 'grabbed';
  api.setTorrentAction('123', 'grabbed');
  assert.equal(api.markAdoptionRowIgnored(row, '123'), false);
  assert.equal(api.getTorrentAction('123'), 'grabbed');

  row.dataset.antAdoptionAction = '';
  row.select.value = '';
  assert.equal(api.markAdoptionRowIgnored(row, '123'), false);
  assert.equal(api.getTorrentAction('123'), 'grabbed');
  assert.equal(row.dataset.antAdoptionAction, '');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
  configValues.set('use_cache', true);
});

test('cached under-seeded matches are auto-ignored when processed again', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const match = {
    detailsUrl: 'https://tracker/torrent/456',
    downloadUrl: 'https://tracker/download/456',
    seeders: 4,
    site: 'PTP',
    title: 'Underseeded match'
  };
  api.cacheSet(
    api.iconCacheKey('PTP', 'https://passthepopcorn.me/favicon.ico'),
    'data:image/png;base64,aWNvbg=='
  );
  api.setTrackerResultInIndexes('PTP', 'Underseeded.mkv', match);
  api.cacheRowProcessingData(
    '456',
    'Underseeded.mkv',
    [{ site: 'PTP' }],
    [],
    [match],
    '1 match',
    'done',
    true,
    { filename: 'Underseeded.mkv', rootFolder: '', files: ['Underseeded.mkv'] }
  );
  api.setTorrentAction('456', '');
  const row = createRow();

  api.renderCachedTrackerRow(row, '456', 'Underseeded.mkv', [{ site: 'PTP', ready: () => true }]);

  assert.equal(api.getTorrentAction('456'), 'ignored');
  assert.equal(row.dataset.antAdoptionAction, 'ignored');
  assert.equal(row.select.value, 'ignored');
  const state = findDescendantByClass(row, 'ant-cross-seed-state');
  assert.equal(state.textContent, 'ignored: no match met auto-qui requirements');
  assert.equal(state.dataset.state, 'skipped');
  const cached = api.getCachedRowProcessingData('456');
  assert.equal(cached.statusText, 'ignored: no match met auto-qui requirements');
  assert.equal(cached.statusState, 'skipped');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('fresh under-seeded matches are auto-ignored after complete tracker and qui lookups', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const torrentId = '1464';
  const filename = 'FreshUnderseeded.mkv';
  const match = {
    detailsUrl: 'https://tracker.example/torrents/1464',
    downloadUrl: 'https://tracker.example/download/1464',
    seeders: 4,
    site: 'Available',
    title: 'Fresh under-seeded match'
  };
  const tracker = {
    site: 'Available',
    ready: () => true,
    search: async () => match
  };
  const row = createBatchRow(torrentId);
  filterRows = [row];
  api.setTorrentAction(torrentId, '');
  requestResponses = [{ status: 200, responseText: '[]' }];
  queueAntTorrentPage(torrentId);

  await api.processRow(
    row,
    1,
    1,
    [tracker],
    {
      torrentId,
      groupId: '45',
      cachedMetadata: { filename, imdbId: 'tt1234567' },
      trackers: [tracker]
    },
    false
  );

  assert.equal(api.getTorrentAction(torrentId), 'ignored');
  assert.equal(row.dataset.antAdoptionAction, 'ignored');
  const cached = api.getCachedRowProcessingData(torrentId);
  assert.equal(cached.statusText, 'ignored: no match met auto-qui requirements');
  assert.equal(cached.statusState, 'skipped');

  filterRows = [];
  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('cached auto-ignore refreshes stale processing details while preserving qui matches', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const match = {
    detailsUrl: 'https://tracker/torrent/459',
    downloadUrl: 'https://tracker/download/459',
    seeders: 4,
    site: 'PTP',
    title: 'Current underseeded match'
  };
  api.setTrackerResultInIndexes('PTP', 'Current.mkv', match);
  api.cacheSet('row-processing-v2:459', {
    version: 1,
    torrentId: '459',
    filename: 'Current.mkv',
    antMetadata: { filename: 'Current.mkv', rootFolder: '', files: ['Current.mkv'] },
    trackerSites: ['HDB'],
    quiMatches: [{ name: 'Current.mkv', savePath: 'D:\\Media' }],
    trackerMatches: [{ site: 'HDB', title: 'Stale match' }],
    statusText: 'old status',
    statusState: 'done',
    quiLookupComplete: true,
    processedAt: 1
  });
  api.setTorrentAction('459', '');
  const row = createRow();

  api.renderCachedTrackerRow(row, '459', 'Current.mkv', [{ site: 'PTP', ready: () => true }]);

  const cached = api.getCachedRowProcessingData('459');
  assert.equal(cached.filename, 'Current.mkv');
  assert.deepEqual([...cached.trackerSites], ['PTP']);
  assert.equal(cached.quiMatches.length, 1);
  assert.equal(cached.quiMatches[0].name, 'Current.mkv');
  assert.equal(cached.quiMatches[0].savePath, 'D:\\Media');
  assert.equal(cached.trackerMatches.length, 1);
  assert.equal(cached.trackerMatches[0].title, 'Current underseeded match');
  assert.equal(cached.statusText, 'ignored: no match met auto-qui requirements');
  assert.equal(cached.statusState, 'skipped');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('a failed refresh cannot auto-ignore from stale cached matches', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const match = {
    detailsUrl: 'https://tracker/torrent/457',
    downloadUrl: 'https://tracker/download/457',
    seeders: 4,
    site: 'PTP',
    title: 'Stale underseeded match'
  };
  api.setTrackerResultInIndexes('PTP', 'Stale.mkv', match);
  api.setTorrentAction('457', '');
  api.cacheSet('ant-metadata-v3:457', {
    filename: 'Stale.mkv',
    imdbId: 'tt1234567'
  });
  const row = createBatchRow('457');
  const previousWarn = context.console.warn;
  context.console.warn = () => {};
  let failedRefresh;
  try {
    failedRefresh = await api.searchScopedTrackers(
      { filename: 'Stale.mkv', imdbId: 'tt1234567' },
      '457',
      [
        {
          site: 'PTP',
          ready: () => true,
          search: async () => {
            throw new Error('refresh failed');
          }
        }
      ],
      true
    );
  } finally {
    context.console.warn = previousWarn;
  }
  assert.equal(failedRefresh.complete, false);
  assert.deepEqual([...failedRefresh.matches], []);

  // processRow records attempted refreshes so later rows can advance through a limited batch.
  api.addRefreshedRowKey('457:Stale.mkv:PTP');

  const { batch, stats } = api.collectBatchRows([row], [{ site: 'PTP' }], 0, true);

  assert.deepEqual([...batch], []);
  assert.equal(stats.skippedRefreshed, 1);
  assert.equal(api.getTorrentAction('457'), '');
  assert.equal(row.dataset.antAdoptionAction, '');
  const state = findDescendantByClass(row, 'ant-cross-seed-state');
  assert.equal(state.textContent, 'cached no matches');
  assert.equal(state.dataset.state, 'none');

  const retry = api.collectBatchRows([row], [{ site: 'PTP' }], 0, false);
  assert.equal(retry.batch.length, 1);
  assert.equal(retry.stats.eligibleTotal, 1);
  assert.equal(api.getTorrentAction('457'), '');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('cached matches never auto-ignore while a scoped tracker is unavailable', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const match = {
    detailsUrl: 'https://tracker/torrent/460',
    downloadUrl: 'https://tracker/download/460',
    seeders: 4,
    site: 'Unavailable',
    title: 'Cached underseeded match'
  };
  api.setTrackerResultInIndexes('Unavailable', 'UnavailableCached.mkv', match);
  api.cacheSet('ant-metadata-v3:460', {
    filename: 'UnavailableCached.mkv',
    imdbId: 'tt1234567'
  });
  api.cacheRowProcessingData(
    '460',
    'UnavailableCached.mkv',
    [{ site: 'Unavailable' }],
    [],
    [match],
    '1 match',
    'done'
  );
  api.setTorrentAction('460', '');
  const row = createBatchRow('460');

  const { batch, stats } = api.collectBatchRows(
    [row],
    [{ site: 'Unavailable', ready: () => false }],
    0,
    false
  );

  assert.deepEqual([...batch], []);
  assert.equal(stats.skippedCached, 1);
  assert.equal(api.getTorrentAction('460'), '');
  assert.equal(row.dataset.antAdoptionAction, '');
  const state = findDescendantByClass(row, 'ant-cross-seed-state');
  assert.equal(state.textContent, 'cached 1 match');
  assert.equal(state.dataset.state, 'done');
  assert.equal(api.getCachedRowProcessingData('460').statusText, '1 match');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('unconfigured services do not block cached rows, and newly configured services are queued', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  const filename = 'OptionalServices.mkv';
  api.cacheSet('ant-metadata-v3:98220', { filename, imdbId: 'tt1234567' });
  const match = {
    site: 'PTP',
    downloadUrl: 'https://passthepopcorn.me/torrents.php?action=download&id=1',
    title: 'Cached release',
    detailsUrl: 'https://passthepopcorn.me/torrents.php?id=1',
    seeders: 3
  };
  api.setTrackerResultInIndexes('PTP', filename, match);
  let available = false;
  const trackers = [
    { site: 'PTP', ready: () => true },
    { site: 'Optional', ready: (metadata) => available && metadata.imdbId === 'tt1234567' }
  ];
  const row = createBatchRow('98220');
  assert.equal(api.collectBatchRows([row], trackers, 0).batch.length, 0);
  assert.equal(findDescendantByClass(row, 'ant-cross-seed-state').textContent, 'cached 1 match');
  available = true;
  assert.equal(api.collectBatchRows([row], trackers, 0).batch.length, 1);
  available = false;
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  assert.equal(api.collectBatchRows([row], trackers, 0).batch.length, 1);
  assert.equal(api.collectBatchRows([row], trackers, 0, true).batch.length, 1);
});

test('filename-only caches resolve metadata before skipping metadata-dependent trackers', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  const filename = 'LegacyMetadata.mkv';
  api.cacheSet('ant-filename:98223', filename);
  configValues.set('aither', true);
  configValues.set('aither_api', 'token');
  const tracker = api.getTrackerDefinitions().find((entry) => entry.site === 'Aither');
  const row = createBatchRow('98223');
  assert.equal(api.collectBatchRows([row], [tracker], 0).batch.length, 1);
  api.cacheSet('ant-metadata-v3:98223', { filename, imdbId: 'tt1234567' });
  assert.equal(api.collectBatchRows([row], [tracker], 0).batch.length, 1);
  api.setTrackerResultInIndexes(tracker.site, filename, null);
  assert.equal(api.collectBatchRows([row], [tracker], 0).batch.length, 0);
  api.cacheSet('ant-metadata-v3:98223', { filename, imdbId: '' });
  assert.equal(api.collectBatchRows([row], [tracker], 0).batch.length, 0);
  configValues.set('aither', false);
  configValues.set('aither_api', '');
});

test('unavailable trackers preserve cached matches without claiming a complete search', async () => {
  configValues.set('use_cache', true);
  const filename = 'MissingCredentials.mkv';
  const match = {
    site: 'PTP',
    downloadUrl: 'https://passthepopcorn.me/torrents.php?action=download&id=2',
    title: 'Cached release',
    detailsUrl: 'https://passthepopcorn.me/torrents.php?id=2',
    seeders: 2
  };
  api.setTrackerResultInIndexes('PTP', filename, match);
  const trackers = [
    { site: 'PTP', ready: () => false, search: () => assert.fail('must not search') }
  ];
  const result = await api.searchScopedTrackers({ filename }, '98221', trackers);
  assert.equal(result.complete, false);
  assert.equal(result.matches.length, 1);
  assert.equal(result.matches[0].detailsUrl, match.detailsUrl);
  const refreshed = await api.searchScopedTrackers({ filename }, '98221', trackers, true);
  assert.equal(refreshed.complete, false);
  assert.equal(refreshed.matches.length, 0);
});

test('page-load display restores tracker matches without a row snapshot or credentials', () => {
  configValues.set('use_cache', true);
  configValues.set('ptp', true);
  configValues.set('ptp_api_user', '');
  configValues.set('ptp_api_key', '');
  const filename = 'IndexOnly.mkv';
  api.cacheSet('ant-metadata-v3:98222', { filename });
  api.setTrackerResultInIndexes('PTP', filename, {
    site: 'PTP',
    downloadUrl: 'https://passthepopcorn.me/torrents.php?action=download&id=3',
    title: 'Cached release',
    detailsUrl: 'https://passthepopcorn.me/torrents.php?id=3',
    seeders: 1
  });
  const row = createRestorableRow('98222');
  assert.equal(api.restoreCachedRowStatuses([row]), 1);
  assert.equal(findDescendantByClass(row, 'ant-cross-seed-state').textContent, 'cached 1 match');
  assert.equal(api.getCachedRowProcessingData('98222'), null);
  configValues.set('ptp', false);
});

test('cached tracker results without a confirmed qui lookup are queued for processing', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  api.cacheSet('ant-metadata-v3:462', {
    filename: 'UnknownQuiState.mkv',
    imdbId: 'tt1234567'
  });
  api.setTrackerResultInIndexes('Available', 'UnknownQuiState.mkv', null);
  api.cacheSet('row-processing-v2:462', {
    version: 1,
    torrentId: '462',
    filename: 'OldFilename.mkv',
    trackerSites: ['Available'],
    quiMatches: [],
    trackerMatches: [],
    statusText: 'no matches',
    statusState: 'none',
    quiLookupComplete: true,
    processedAt: 1
  });
  api.setTorrentAction('462', '');
  const row = createBatchRow('462');

  const result = api.collectBatchRows([row], [{ site: 'Available', ready: () => true }], 0, false);

  assert.equal(result.batch.length, 1);
  assert.equal(result.stats.skippedCached, 0);
  assert.equal(api.getTorrentAction('462'), '');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('a malformed cached tracker match is evicted instead of auto-ignored', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  api.cacheSet('ant-metadata-v3:1462', {
    filename: 'MalformedCachedTracker.mkv',
    imdbId: 'tt1234567'
  });
  api.cacheSet('tracker-results-v7:matches', {
    version: 6,
    sites: {
      Available: {
        'MalformedCachedTracker.mkv': {
          site: 'Available',
          seeders: 0,
          downloadUrl: {},
          title: 'Malformed cached match'
        }
      }
    }
  });
  api.cacheSet('row-complete-v3:1462:MalformedCachedTracker.mkv:Available', {
    torrentId: '1462',
    filename: 'MalformedCachedTracker.mkv',
    trackers: ['Available'],
    status: 'tracker-complete'
  });
  api.cacheRowProcessingData(
    '1462',
    'MalformedCachedTracker.mkv',
    [{ site: 'Available' }],
    [],
    [],
    'no matches',
    'none',
    true
  );
  api.setTorrentAction('1462', '');
  const row = createBatchRow('1462');

  const result = api.collectBatchRows([row], [{ site: 'Available', ready: () => true }], 0, false);

  assert.equal(result.batch.length, 1);
  assert.equal(result.stats.skippedCached, 0);
  assert.equal(api.getTorrentAction('1462'), '');
  assert.equal(
    api.cacheGet('tracker-results-v7:matches').sites?.Available?.['MalformedCachedTracker.mkv'],
    undefined
  );

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('a malformed cached tracker miss is evicted instead of auto-ignored', () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  api.cacheSet('ant-metadata-v3:1463', {
    filename: 'MalformedCachedMiss.mkv',
    imdbId: 'tt1234567'
  });
  api.cacheSet('tracker-results-v7:nulls', {
    version: 6,
    sites: { Available: { 'MalformedCachedMiss.mkv': { unexpected: true } } }
  });
  api.cacheSet('row-complete-v3:1463:MalformedCachedMiss.mkv:Available', {
    torrentId: '1463',
    filename: 'MalformedCachedMiss.mkv',
    trackers: ['Available'],
    status: 'tracker-complete'
  });
  api.cacheRowProcessingData(
    '1463',
    'MalformedCachedMiss.mkv',
    [{ site: 'Available' }],
    [],
    [],
    'no matches',
    'none',
    true
  );
  api.setTorrentAction('1463', '');
  const row = createBatchRow('1463');

  const result = api.collectBatchRows([row], [{ site: 'Available', ready: () => true }], 0, false);

  assert.equal(result.batch.length, 1);
  assert.equal(result.stats.skippedCached, 0);
  assert.equal(api.getTorrentAction('1463'), '');
  assert.equal(
    api.cacheGet('tracker-results-v7:nulls').sites?.Available?.['MalformedCachedMiss.mkv'],
    undefined
  );

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('qui zero-result responses normalize null torrents without accepting malformed shapes', async () => {
  const config = {
    baseUrl: 'http://localhost:7476',
    limit: 300,
    token: 'token'
  };
  requestResponses = [{ status: 200, responseText: JSON.stringify({ torrents: null, total: 0 }) }];
  const empty = await api.queryqui(config, 'Missing.mkv');
  assert.equal(empty.length, 0);

  requestResponses = [{ status: 200, responseText: JSON.stringify({ torrents: null, total: 1 }) }];
  await assert.rejects(api.queryqui(config, 'Malformed.mkv'), /Invalid qui response shape/);
});

test('qui job candidate search continues after a structured zero-result response', async () => {
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  requestResponses = [
    { status: 200, responseText: JSON.stringify({ torrents: null, total: 0 }) },
    {
      status: 200,
      responseText: JSON.stringify({
        torrents: [{ hash: 'candidate-hash', name: 'Candidate.mkv' }],
        total: 1
      })
    },
    { status: 200, responseText: JSON.stringify({ torrents: null, total: 0 }) }
  ];

  const candidates = await api.searchquiJobCandidates({
    filename: 'Candidate.mkv',
    title: 'Candidate.mkv'
  });

  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].hash, 'candidate-hash');
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('other-site polling backs off every minute, caps at one minute, and does not reset for a row run', async () => {
  const previousRows = filterRows;
  const previousNow = nowOverride;
  const previousBase = configValues.get('qui_base_url');
  configValues.set('qui_base_url', '');
  api.clearquiAddJobs();
  api.setquiAddJob('backoff', { progress: 0, state: 'downloading' });
  nowOverride = 1000;
  try {
    api.startquiAddPolling();
    await new Promise(setImmediate);
    assert.equal(scheduledTimeouts.at(-1).delay, 5000);
    const timerCount = scheduledTimeouts.length;
    api.startquiAddPolling();
    assert.equal(scheduledTimeouts.length, timerCount);
    for (const [elapsed, expected] of [
      [5000, 5000],
      [59000, 5000],
      [60000, 10000],
      [119999, 10000],
      [120000, 15000],
      [600000, 55000],
      [660000, 60000],
      [1200000, 60000]
    ]) {
      nowOverride = 1000 + elapsed;
      await scheduledTimeouts.at(-1).callback();
      assert.equal(scheduledTimeouts.at(-1).delay, expected);
    }
    const oldTimer = scheduledTimeouts.at(-1);
    filterRows = [];
    await api.run();
    await new Promise(setImmediate);
    assert.equal(oldTimer.cancelled, undefined);
    assert.equal(scheduledTimeouts.at(-1), oldTimer);
    api.startquiAddPolling(true);
    await new Promise(setImmediate);
    assert.equal(oldTimer.cancelled, true);
    assert.equal(scheduledTimeouts.at(-1).delay, 5000);
    const resetCount = scheduledTimeouts.length;
    await oldTimer.callback();
    assert.equal(scheduledTimeouts.length, resetCount);
    api.getquiAddJob('backoff').error = 'stopped';
    await scheduledTimeouts.at(-1).callback();
    assert.equal(scheduledTimeouts.length, resetCount);
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    filterRows = previousRows;
    nowOverride = previousNow;
    if (previousBase === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousBase);
  }
});

test('resetting polling during an outstanding request keeps the new schedule', async () => {
  const previousRequest = context.GM_xmlhttpRequest;
  const previousRows = filterRows;
  const previousBase = configValues.get('qui_base_url');
  const previousToken = configValues.get('qui_token');
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  let request;
  context.GM_xmlhttpRequest = (options) => {
    request = options;
  };
  api.clearquiAddJobs();
  api.setquiAddJob('pending-request', { progress: 0, state: 'downloading' });
  try {
    api.schedulequiAddPolling(Date.now() - 660000);
    const oldTimer = scheduledTimeouts.at(-1);
    const pendingPoll = oldTimer.callback();
    assert.ok(request);
    api.startquiAddPolling(true);
    const newTimer = scheduledTimeouts.at(-1);
    assert.equal(oldTimer.cancelled, true);
    assert.equal(newTimer.delay, 5000);
    const timerCount = scheduledTimeouts.length;
    request.onload({ status: 200, responseText: '[]' });
    await pendingPoll;
    assert.equal(scheduledTimeouts.length, timerCount);
    assert.equal(newTimer.cancelled, undefined);
    configValues.set('qui_base_url', '');
    await newTimer.callback();
    assert.equal(scheduledTimeouts.at(-1).delay, 5000);
    api.clearquiAddJobs();
    const finalCount = scheduledTimeouts.length;
    await scheduledTimeouts.at(-1).callback();
    assert.equal(scheduledTimeouts.length, finalCount);
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    context.GM_xmlhttpRequest = previousRequest;
    filterRows = previousRows;
    if (previousBase === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousBase);
    if (previousToken === undefined) configValues.delete('qui_token');
    else configValues.set('qui_token', previousToken);
  }
});

test('only a successful new other-site submission resets polling', async () => {
  const previousRequest = context.GM_xmlhttpRequest;
  const previousBase = configValues.get('qui_base_url');
  const previousToken = configValues.get('qui_token');
  configValues.set('qui_base_url', 'http://localhost:7476/api/v2');
  configValues.set('qui_token', 'token');
  let postStatus = 200;
  let posts = 0;
  context.GM_xmlhttpRequest = (options) => {
    if (options.method === 'POST') posts += 1;
    queueMicrotask(() =>
      options.onload({ status: options.method === 'POST' ? postStatus : 200, responseText: '[]' })
    );
  };
  const monitor = context.document.createElement('div');
  monitor.scrollIntoView = () => {};
  const row = createRow();
  row.dataset.antCrossSeedTorrentId = '123';
  row.querySelector = (selector) => (selector === '.ant-cross-seed-qui-monitor' ? monitor : null);
  const button = { dataset: {} };
  const match = { site: 'Example', downloadUrl: 'https://tracker.example/download/1' };
  api.clearquiAddJobs();
  api.setquiAddJob('existing', { progress: 0, state: 'downloading' });
  try {
    api.schedulequiAddPolling(Date.now() - 660000);
    const slowTimer = scheduledTimeouts.at(-1);
    assert.equal(await api.addTrackerMatchToqui(row, 'Example.mkv', match, button), true);
    await new Promise(setImmediate);
    assert.equal(slowTimer.cancelled, true);
    const freshTimer = scheduledTimeouts.at(-1);
    assert.equal(freshTimer.delay, 5000);
    const submittedPosts = posts;
    assert.equal(await api.addTrackerMatchToqui(row, 'Example.mkv', match, button), true);
    assert.equal(posts, submittedPosts);
    assert.equal(scheduledTimeouts.at(-1), freshTimer);
    postStatus = 500;
    assert.equal(
      await api.addTrackerMatchToqui(
        row,
        'Failed.mkv',
        { ...match, downloadUrl: 'https://tracker.example/download/2' },
        button
      ),
      false
    );
    assert.equal(freshTimer.cancelled, undefined);
    assert.equal(scheduledTimeouts.at(-1), freshTimer);
    postStatus = 200;
    assert.equal(
      await api.addTrackerMatchToqui(
        row,
        'Auto.mkv',
        { ...match, downloadUrl: 'https://tracker.example/download/3' },
        button,
        true
      ),
      true
    );
    await new Promise(setImmediate);
    assert.equal(freshTimer.cancelled, true);
    assert.equal(scheduledTimeouts.at(-1).delay, 5000);
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    context.GM_xmlhttpRequest = previousRequest;
    if (previousBase === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousBase);
    if (previousToken === undefined) configValues.delete('qui_token');
    else configValues.set('qui_token', previousToken);
  }
});

test('a throttled countdown uses elapsed time when the tab wakes up', async () => {
  const previousNow = nowOverride;
  const previousTimer = context.setTimeout;
  let ticks = 0;
  try {
    nowOverride = 1000;
    context.setTimeout = (callback) => {
      ticks += 1;
      nowOverride += 65000;
      queueMicrotask(callback);
    };
    assert.equal(await api.sleepWithButtonCountdown(60000, {}, 'next row'), true);
    assert.equal(ticks, 1);
  } finally {
    context.setTimeout = previousTimer;
    nowOverride = previousNow;
  }
});

test('sleepWithButtonCountdown finishes via requestAnimationFrame fallback if setTimeout stalls', async () => {
  const previousNow = nowOverride;
  const previousTimer = context.setTimeout;
  const previousRaf = context.requestAnimationFrame;
  const previousCancelRaf = context.cancelAnimationFrame;
  const button = { textContent: '' };
  const labels = [];
  try {
    nowOverride = 1000;
    context.setTimeout = () => 1;
    context.cancelAnimationFrame = () => {};
    context.requestAnimationFrame = (callback) => {
      queueMicrotask(() => {
        nowOverride += 1000;
        labels.push(button.textContent);
        callback();
      });
      return 1;
    };
    assert.equal(await api.sleepWithButtonCountdown(2000, button, '(1/20)'), true);
    assert.deepEqual(labels, ['Waiting 2s (1/20)...', 'Waiting 1s (1/20)...']);
  } finally {
    context.setTimeout = previousTimer;
    context.requestAnimationFrame = previousRaf;
    context.cancelAnimationFrame = previousCancelRaf;
    nowOverride = previousNow;
  }
});

test('qui polling and zero-delay cross-seed follow-up run via requestAnimationFrame fallback when setTimeout stalls', async () => {
  const previousNow = nowOverride;
  const previousTimer = context.setTimeout;
  const previousRaf = context.requestAnimationFrame;
  const previousCancelRaf = context.cancelAnimationFrame;
  const previousRequest = context.GM_xmlhttpRequest;
  const previousBase = configValues.get('qui_base_url');
  const previousToken = configValues.get('qui_token');
  const previousAuto = configValues.get('qui_auto_trigger_adoption');
  const previousDelay = configValues.get('qui_cross_seed_followup_delay_seconds');
  const frames = new Map();
  let nextFrameId = 1;
  const requested = [];
  try {
    nowOverride = 10000;
    context.setTimeout = () => 1;
    context.requestAnimationFrame = (callback) => {
      const id = nextFrameId++;
      frames.set(id, callback);
      return id;
    };
    context.cancelAnimationFrame = (id) => {
      frames.delete(id);
    };
    configValues.set('qui_base_url', 'http://localhost:7476');
    configValues.set('qui_token', 'token');
    configValues.set('qui_auto_trigger_adoption', true);
    configValues.set('qui_cross_seed_followup_delay_seconds', 0);
    context.GM_xmlhttpRequest = (options) => {
      requested.push(options.url);
      queueMicrotask(() => options.onload({ status: 200, responseText: '[]' }));
    };

    const runFrames = () => {
      const pending = [...frames.entries()];
      frames.clear();
      for (const [, callback] of pending) callback();
    };

    api.clearquiAddJobs();
    api.setquiAddJob('stalled-poll', {
      filename: 'Stalled.mkv',
      progress: 0,
      row: createRow(),
      site: 'PTP',
      state: 'downloading'
    });
    api.schedulequiAddPolling(nowOverride);
    assert.equal(frames.size, 1);
    nowOverride += 5000;
    runFrames();
    await new Promise(setImmediate);
    assert.ok(requested.length > 0);
    api.stopquiAddPolling();
    assert.equal(frames.size, 0);

    const beforeFollowupRequests = requested.length;
    api.setquiAddJob('stalled-followup', {
      filename: 'Followup.mkv',
      followUpScheduled: false,
      followUpStatus: '',
      progress: 100,
      row: createRow(),
      site: 'PTP',
      state: 'uploading'
    });
    api.schedulequiCrossSeedFollowup('stalled-followup');
    assert.equal(frames.size, 1);
    runFrames();
    await new Promise(setImmediate);
    assert.ok(requested.length > beforeFollowupRequests);
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    context.setTimeout = previousTimer;
    context.requestAnimationFrame = previousRaf;
    context.cancelAnimationFrame = previousCancelRaf;
    context.GM_xmlhttpRequest = previousRequest;
    nowOverride = previousNow;
    if (previousBase === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousBase);
    if (previousToken === undefined) configValues.delete('qui_token');
    else configValues.set('qui_token', previousToken);
    if (previousAuto === undefined) configValues.delete('qui_auto_trigger_adoption');
    else configValues.set('qui_auto_trigger_adoption', previousAuto);
    if (previousDelay === undefined) configValues.delete('qui_cross_seed_followup_delay_seconds');
    else configValues.set('qui_cross_seed_followup_delay_seconds', previousDelay);
  }
});

test('qui monitor follows the returned hash or a newly observed torrent through early progress', async () => {
  const previousRequest = context.GM_xmlhttpRequest;
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const hash = 'a'.repeat(40);
  const match = { site: 'Example', downloadUrl: 'https://tracker.example/download/1' };
  const key = `Example.mkv:Example:${match.downloadUrl}`;
  try {
    for (const withId of [true, false]) {
      api.clearquiAddJobs();
      const row = createBatchRow('123');
      let posted = false;
      let progress = 0.005;
      let state = 'downloading';
      const old = {
        name: 'Example.mkv',
        hash: 'b'.repeat(40),
        added_on: Math.floor(Date.now() / 1000),
        tracker: 'https://announce.tracker.example',
        state: 'stalledUP',
        progress: 1
      };
      let lastUrl;
      context.GM_xmlhttpRequest = (options) => {
        lastUrl = options.url;
        const current = {
          ...old,
          hash,
          added_on: old.added_on - (withId ? 60 : 1),
          state,
          progress
        };
        let body = posted ? [old, current] : [old];
        if (options.method === 'POST') {
          posted = true;
          body = withId
            ? { added_torrent_ids: [hash.toUpperCase()] }
            : { pending_count: 1, added_torrent_ids: [] };
        }
        queueMicrotask(() => options.onload({ status: 200, responseText: JSON.stringify(body) }));
      };
      await api.addTrackerMatchToqui(row, 'Example.mkv', match, { dataset: {} });
      await new Promise(setImmediate);
      const job = api.getquiAddJob(key);
      assert.equal(job.hash, hash);
      assert.equal(job.progress, 0.5);
      assert.equal(lastUrl.includes('/info?hashes='), withId);
      const table = row.querySelector('.ant-cross-seed-qui-monitor').children.at(-1);
      assert.equal(table.children[1].children[2].textContent, '0.5%');
      for (progress of [0.01, 0.35]) {
        await api.pollquiAddJobs();
        assert.ok(lastUrl.endsWith('/info?hashes=' + hash));
        assert.equal(job.progress, progress * 100);
        assert.equal(job.status, 'Added');
      }
      progress = 1;
      for (state of ['checkingUP', 'checkingDL', 'moving']) {
        await api.pollquiAddJobs();
        assert.equal(job.state, state);
        assert.equal(job.status, 'Added');
      }
      api.stopquiAddPolling();
    }
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    context.GM_xmlhttpRequest = previousRequest;
    configValues.set('qui_base_url', '');
    configValues.set('qui_token', '');
  }
});

test('one malformed qui monitor response does not block later jobs in the same poll', async () => {
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  api.clearquiAddJobs();
  api.setquiAddJob('broken-job', {
    filename: 'Broken.mkv',
    progress: 0,
    row: createRow(),
    site: 'Broken',
    state: 'downloading',
    title: 'Broken.mkv'
  });
  api.setquiAddJob('working-job', {
    filename: 'Working.mkv',
    hash: 'working-hash',
    progress: 0,
    row: createRow(),
    site: 'Working',
    state: 'downloading',
    title: 'Working.mkv'
  });
  requestResponses = [
    { status: 200, responseText: JSON.stringify({ error: 'maintenance' }) },
    {
      status: 200,
      responseText: JSON.stringify({
        torrents: [
          {
            hash: 'working-hash',
            name: 'Working.mkv',
            progress: 0.5,
            state: 'downloading'
          }
        ],
        total: 1
      })
    },
    { status: 200, responseText: JSON.stringify({ torrents: null, total: 0 }) },
    { status: 200, responseText: JSON.stringify({ torrents: null, total: 0 }) }
  ];

  const previousWarn = context.console.warn;
  context.console.warn = () => {};
  try {
    await api.pollquiAddJobs();
  } finally {
    context.console.warn = previousWarn;
  }

  assert.equal(api.getquiAddJob('working-job').status, 'Added');
  assert.equal(api.getquiAddJob('working-job').progress, 50);
  assert.equal(api.getquiAddJob('broken-job').status, 'qui lookup failed. Retrying...');
  api.clearquiAddJobs();
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('a wrong-typed qui torrent entry cannot auto-ignore after a complete tracker search', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_auto_add_min_seeders', 5);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const tracker = {
    site: 'Available',
    ready: () => true,
    search: async () => null
  };
  const row = createBatchRow('461');
  api.cacheSet('ant-metadata-v3:461', {
    filename: 'QuiFailure.mkv',
    imdbId: 'tt1234567'
  });
  api.setTorrentAction('461', '');
  requestResponses = [{ status: 200, responseText: '[{"name":{}}]' }];
  queueAntTorrentPage('461');
  const previousWarn = context.console.warn;
  context.console.warn = () => {};
  try {
    await api.processRow(
      row,
      1,
      1,
      [tracker],
      {
        torrentId: '461',
        groupId: '45',
        cachedMetadata: { filename: 'QuiFailure.mkv', imdbId: 'tt1234567' },
        trackers: [tracker]
      },
      false
    );
  } finally {
    context.console.warn = previousWarn;
  }

  assert.equal(api.getTorrentAction('461'), '');
  assert.equal(row.dataset.antAdoptionAction, '');
  const cached = api.getCachedRowProcessingData('461');
  assert.equal(cached.statusText, 'no matches');
  assert.equal(cached.statusState, 'none');
  assert.equal(cached.quiLookupComplete, false);

  const retry = api.collectBatchRows([row], [tracker], 0, false);
  assert.equal(retry.batch.length, 1);
  assert.equal(retry.stats.skippedCached, 0);
  assert.equal(api.getTorrentAction('461'), '');

  requestResponses = [{ status: 200, responseText: '[]' }];
  queueAntTorrentPage('461');
  await api.processRow(row, 1, 1, [tracker], retry.batch[0], false);
  assert.equal(api.getTorrentAction('461'), 'ignored');
  assert.equal(api.getCachedRowProcessingData('461').quiLookupComplete, true);

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('a malformed cached qui result is evicted and retried before auto-ignore', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');

  const tracker = {
    site: 'Available',
    ready: () => true,
    search: async () => null
  };
  const row = createBatchRow('1461');
  const metadata = { filename: 'MalformedCachedQui.mkv', imdbId: 'tt1234567' };
  api.cacheSet('ant-metadata-v3:1461', metadata);
  api.cacheSet('qui-result:MalformedCachedQui.mkv', [{ name: {} }]);
  api.setTorrentAction('1461', '');
  requestResponses = [];
  queueAntTorrentPage('1461');

  const previousWarn = context.console.warn;
  context.console.warn = () => {};
  try {
    await api.processRow(
      row,
      1,
      1,
      [tracker],
      {
        torrentId: '1461',
        groupId: '45',
        cachedMetadata: metadata,
        trackers: [tracker]
      },
      false
    );
  } finally {
    context.console.warn = previousWarn;
  }

  assert.equal(api.getTorrentAction('1461'), '');
  assert.equal(api.cacheGet('qui-result:MalformedCachedQui.mkv', 'missing'), 'missing');
  assert.equal(api.getCachedRowProcessingData('1461').quiLookupComplete, false);
  const retry = api.collectBatchRows([row], [tracker], 0, false);
  assert.equal(retry.batch.length, 1);

  requestResponses = [{ status: 200, responseText: '[]' }];
  queueAntTorrentPage('1461');
  await api.processRow(row, 1, 1, [tracker], retry.batch[0], false);
  assert.equal(api.getTorrentAction('1461'), 'ignored');
  assert.equal(api.getCachedRowProcessingData('1461').quiLookupComplete, true);

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('processing without qui configuration stays retryable after configuration is added', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_ignore_ungrabbed', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');

  const tracker = {
    site: 'Available',
    ready: () => true,
    search: async () => null
  };
  const row = createBatchRow('463');
  api.cacheSet('ant-metadata-v3:463', {
    filename: 'MissingQuiConfig.mkv',
    imdbId: 'tt1234567'
  });
  api.setTorrentAction('463', '');
  requestResponses = [];
  queueAntTorrentPage('463');

  await api.processRow(
    row,
    1,
    1,
    [tracker],
    {
      torrentId: '463',
      groupId: '45',
      cachedMetadata: { filename: 'MissingQuiConfig.mkv', imdbId: 'tt1234567' },
      trackers: [tracker]
    },
    false
  );

  assert.equal(api.getTorrentAction('463'), '');
  assert.equal(api.getCachedRowProcessingData('463').quiLookupComplete, false);

  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  const retry = api.collectBatchRows([row], [tracker], 0, false);
  assert.equal(retry.batch.length, 1);
  assert.equal(retry.stats.skippedCached, 0);
  assert.equal(api.getTorrentAction('463'), '');

  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_auto_ignore_ungrabbed', false);
});

test('forced refresh skips fully completed rows before auto-ignore processing', () => {
  configValues.set('use_cache', true);
  api.cacheSet('ant-metadata-v3:458', {
    filename: 'Complete.mkv',
    imdbId: 'tt1234567'
  });
  api.cacheSet('row-complete-v3:458:Complete.mkv:PTP', {
    torrentId: '458',
    filename: 'Complete.mkv',
    trackers: ['PTP'],
    status: 'fully-completed',
    reason: 'manual-ant-added',
    completedAt: Date.now()
  });
  api.setTorrentAction('458', '');
  const row = createBatchRow('458');

  const { batch, stats } = api.collectBatchRows([row], [{ site: 'BHD' }], 0, true);

  assert.deepEqual([...batch], []);
  assert.equal(stats.skippedCached, 1);
  assert.equal(stats.eligibleTotal, 0);
  assert.equal(api.getTorrentAction('458'), '');
  assert.equal(row.dataset.antAdoptionAction, '');
  const state = findDescendantByClass(row, 'ant-cross-seed-state');
  assert.equal(state.textContent, 'completed: ANT submitted to qui');
  assert.equal(state.dataset.state, 'done');
  assert.equal(api.cacheGet('row-fully-completed-v1:458:Complete.mkv').status, 'fully-completed');
});

test('a successful ANT submission with no scoped trackers stays terminal across later scopes', () => {
  configValues.set('use_cache', true);
  const submittedRow = createRestorableRow('1460');
  submittedRow.dataset.antCrossSeedTorrentId = '1460';
  submittedRow.dataset.antCrossSeedFilename = 'NoScopedTrackers.mkv';
  submittedRow.dataset.antCrossSeedTrackerSites = '';

  assert.equal(
    api.markRowProcessingComplete(submittedRow, 'NoScopedTrackers.mkv', 'manual-ant-added'),
    true
  );
  assert.equal(
    api.cacheGet('row-fully-completed-v1:1460:NoScopedTrackers.mkv').status,
    'fully-completed'
  );

  api.cacheSet('ant-metadata-v3:1460', {
    filename: 'NoScopedTrackers.mkv',
    imdbId: 'tt1234567'
  });
  const laterRow = createBatchRow('1460');
  const { batch, stats } = api.collectBatchRows(
    [laterRow],
    [{ site: 'LaterTracker', ready: () => true }],
    0,
    false
  );

  assert.deepEqual([...batch], []);
  assert.equal(stats.skippedCached, 1);
  assert.equal(stats.eligibleTotal, 0);
  assert.equal(api.getTorrentAction('1460'), '');
  assert.equal(
    findDescendantByClass(laterRow, 'ant-cross-seed-state').textContent,
    'completed: ANT submitted to qui'
  );
});

test('cleaning site lookup cache removes current and legacy tracker result indexes', () => {
  configValues.set('use_cache', true);
  api.cacheSet('tracker-results-v7:nulls', { sites: { HDB: { 'Current.mkv': true } } });
  api.cacheSet('tracker-results-v7:matches', { sites: { BHD: { 'Current.mkv': {} } } });
  api.cacheSet('tracker-results-v5:nulls', { sites: { HDB: { 'Previous.mkv': true } } });
  api.cacheSet('tracker-results-v4:nulls', { sites: { HDB: { 'Legacy.mkv': true } } });
  api.cacheSet('row-fully-completed-v1:999:Complete.mkv', { status: 'fully-completed' });
  api.cacheSet('ant-metadata-v3:keep', { filename: 'Keep.mkv' });

  api.cleanSiteLookupCache();

  assert.equal(api.cacheGet('tracker-results-v7:nulls', 'missing'), 'missing');
  assert.equal(api.cacheGet('tracker-results-v7:matches', 'missing'), 'missing');
  assert.equal(api.cacheGet('tracker-results-v5:nulls', 'missing'), 'missing');
  assert.equal(api.cacheGet('tracker-results-v4:nulls', 'missing'), 'missing');
  assert.equal(api.cacheGet('row-fully-completed-v1:999:Complete.mkv', 'missing'), 'missing');
  assert.equal(api.cacheGet('ant-metadata-v3:keep').filename, 'Keep.mkv');
});

test('previous tracker misses are rebuilt and then read from the current cache', async () => {
  configValues.set('use_cache', true);
  const filename = 'NeedsFreshLookup.mkv';
  const site = 'LegacyOnly';
  api.cacheSet('tracker-results-v5:nulls', { sites: { [site]: { [filename]: true } } });
  let searchCount = 0;
  const tracker = {
    site,
    ready: () => true,
    search: async () => {
      searchCount += 1;
      return null;
    }
  };

  const first = await api.searchScopedTrackers({ filename }, 'legacy-cache-test', [tracker]);
  const second = await api.searchScopedTrackers({ filename }, 'legacy-cache-test', [tracker]);

  assert.equal(first.complete, true);
  assert.equal(second.complete, true);
  assert.equal(searchCount, 1);
  assert.equal(api.cacheGet('tracker-results-v7:nulls').sites[site][filename], true);
});

test('tracker adapters reject wrong-shape HTTP 200 responses', async () => {
  configValues.set('aither', true);
  configValues.set('aither_api', 'unit3d-token');
  configValues.set('bhd', true);
  configValues.set('bhd_api', 'bhd-api');
  configValues.set('bhd_rss', 'bhd-rss');
  configValues.set('hdb', true);
  configValues.set('hdb_user', 'hdb-user');
  configValues.set('hdb_pass', 'hdb-pass');
  configValues.set('ptp', true);
  configValues.set('ptp_api_user', 'ptp-user');
  configValues.set('ptp_api_key', 'ptp-key');

  const metadata = {
    filename: 'WrongShape.mkv',
    imdbId: 'tt1234567',
    files: [{ name: 'WrongShape.mkv' }]
  };
  try {
    requestResponses.push({ status: 200, responseText: '{"error":"maintenance"}' });
    await assert.rejects(
      api.searchUnit3dTracker(
        { key: 'aither', site: 'Aither', baseUrl: 'https://aither.cc' },
        metadata
      ),
      /Aither returned an invalid search response/
    );

    requestResponses.push({ status: 200, responseText: '{"error":"maintenance"}' });
    await assert.rejects(api.searchBhd(metadata), /BHD returned an invalid search response/);

    requestResponses.push({ status: 200, responseText: '{"error":"maintenance"}' });
    await assert.rejects(api.searchHdb(metadata), /HDB returned an invalid search response/);

    requestResponses.push({ status: 200, responseText: '{"error":"maintenance"}' });
    await assert.rejects(api.searchPtp(metadata), /PTP returned an invalid search response/);

    requestResponses.push({
      status: 200,
      responseText: '{"data":[{"attributes":{"name":"WrongShape.mkv"}}]}'
    });
    await assert.rejects(
      api.searchUnit3dTracker(
        { key: 'aither', site: 'Aither', baseUrl: 'https://aither.cc' },
        metadata
      ),
      /Aither returned an invalid torrent entry/
    );

    requestResponses.push({ status: 200, responseText: '{"results":[{}]}' });
    await assert.rejects(api.searchBhd(metadata), /BHD returned an invalid torrent entry/);

    requestResponses.push({ status: 200, responseText: '{"data":[{}]}' });
    await assert.rejects(api.searchHdb(metadata), /HDB returned an invalid torrent entry/);

    requestResponses.push({
      status: 200,
      responseText:
        '{"GroupId":"1","Torrents":[{"ReleaseName":"WrongShape.mkv"}],"AuthKey":"a","PassKey":"p"}'
    });
    await assert.rejects(api.searchPtp(metadata), /PTP returned an invalid torrent entry/);
  } finally {
    configValues.set('aither', false);
    configValues.set('aither_api', '');
    configValues.set('bhd', false);
    configValues.set('bhd_api', '');
    configValues.set('bhd_rss', '');
    configValues.set('hdb', false);
    configValues.set('hdb_user', '');
    configValues.set('hdb_pass', '');
    configValues.set('ptp', false);
    configValues.set('ptp_api_user', '');
    configValues.set('ptp_api_key', '');
  }
});

test('BHD searches the internal torrent filename instead of IMDb or the torrent root name', async () => {
  configValues.set('bhd', true);
  configValues.set('bhd_api', 'test-api-key');
  configValues.set('bhd_rss', 'test-rss-key');
  const requestCount = requestedOptions.length;
  const filename = 'Fried.Green.Tomatoes.1991.720p.BluRay.FLAC2.0.x264-DON.mkv';
  requestResponses.push({
    status: 200,
    responseText: JSON.stringify({
      results: [
        {
          name: 'Fried Green Tomatoes 1991 720p BluRay FLAC2.0 x264-DON',
          seeders: 18,
          download_url: 'https://beyond-hd.me/torrents/download/123',
          url: 'https://beyond-hd.me/torrents/123'
        }
      ]
    })
  });

  const match = await api.searchBhd({ filename, imdbId: 'tt0101921' });
  const request = requestedOptions[requestCount];
  const payload = JSON.parse(request.data);

  assert.equal(payload.file_name, filename);
  assert.equal('imdb_id' in payload, false);
  assert.equal(match.site, 'BHD');
  assert.equal(match.seeders, 18);
  assert.equal(match.detailsUrl, 'https://beyond-hd.me/torrents/123');

  configValues.set('bhd', false);
  configValues.set('bhd_api', '');
  configValues.set('bhd_rss', '');
});

test('HDB searches only the internal torrent file path instead of IMDb or the torrent root name', async () => {
  configValues.set('hdb', true);
  configValues.set('hdb_user', 'test-user');
  configValues.set('hdb_pass', 'test-passkey');
  const requestCount = requestedOptions.length;
  const filename = 'Fried.Green.Tomatoes.1991.720p.BluRay.FLAC2.0.x264-DON.mkv';
  const hdb = api.getTrackerDefinitions().find((tracker) => tracker.site === 'HDB');
  assert.equal(hdb.ready({ filename: '', imdbId: 'tt0101921' }), false);
  assert.equal(hdb.ready({ filename }), true);
  assert.equal(await api.searchHdb({ filename: '' }), null);
  assert.equal(requestedOptions.length, requestCount);
  requestResponses.push({
    status: 200,
    responseText: JSON.stringify({
      status: 0,
      data: [
        {
          id: 163826,
          filename: 'Fried.Green.Tomatoes.1991.720p.BluRay.FLAC2.0.x264-DON.torrent',
          name: 'Fried Green Tomatoes 1991 720p BluRay FLAC2.0 x264-DON',
          seeders: 21
        }
      ]
    })
  });

  const match = await api.searchHdb({
    filename,
    files: [{ name: filename }]
  });
  const request = requestedOptions[requestCount];
  const payload = JSON.parse(request.data);

  assert.equal(payload.file_in_torrent, filename);
  assert.equal('imdb' in payload, false);
  assert.equal(match.site, 'HDB');
  assert.equal(match.seeders, 21);
  assert.equal(match.detailsUrl, 'https://hdbits.org/details.php?id=163826');

  configValues.set('hdb', false);
  configValues.set('hdb_user', '');
  configValues.set('hdb_pass', '');
});

test('an auto-qui completion opens the ANT adoption-ready page only once', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Example.mkv',
    groupId: '456',
    torrentId: '123',
    site: 'ExampleTracker'
  };
  const readyUrl = api.buildAdoptionReadyUrl(job);
  assert.match(readyUrl, /torrents\.php\?id=456/);
  assert.match(readyUrl, /torrentid=123/);
  assert.match(readyUrl, /ant_adoption_ready=1/);

  const initialCount = openedTabs.length;
  const initialTimerCount = scheduledTimeouts.length;
  assert.equal(api.scheduleAdoptionReadyPage('job-key', job), true);
  assert.equal(api.scheduleAdoptionReadyPage('job-key', job), false);
  await settleAdoptionReadyOpen();
  assert.equal(scheduledTimeouts.length, initialTimerCount);
  assert.equal(openedTabs.length, initialCount + 1);
  assert.match(openedTabs.at(-1).url, /ant_adoption_token=test-token-/);
  assert.equal(await api.openAdoptionReadyPage('job-key', job), false);
  assert.equal(openedTabs.length, initialCount + 1);
  assert.equal(openedTabs.at(-1).options.active, true);
  assert.equal(api.getActiveAdoptionReadyFlow().token, job.adoptionReadyToken);
  assert.equal(
    await api.openAdoptionReadyPage('manual-job', {
      ...job,
      autoAdded: false,
      adoptionPageOpened: false
    }),
    false
  );
  assert.equal(openedTabs.length, initialCount + 1);
  assert.equal(await api.releaseAdoptionReadyFlow(job.adoptionReadyToken), true);

  const failedJob = {
    ...job,
    adoptionReadyToken: '',
    adoptionPageOpened: false,
    groupId: '789',
    torrentId: '124'
  };
  openTabError = new Error('tab open failed');
  assert.equal(await api.openAdoptionReadyPage('failed-job', failedJob), false);
  assert.equal(failedJob.adoptionPageOpened, false);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);
  openTabError = null;
  configValues.set('qui_auto_trigger_adoption', false);
});

test('ready pages open serially while another page still owns the adoption flow', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const firstJob = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'First.mkv',
    groupId: '500',
    torrentId: '150',
    site: 'ExampleTracker'
  };
  const secondJob = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Second.mkv',
    groupId: '501',
    torrentId: '151',
    site: 'ExampleTracker'
  };
  const initialOpenCount = openedTabs.length;

  api.scheduleAdoptionReadyPage('serial-first', firstJob);
  api.scheduleAdoptionReadyPage('serial-second', secondJob);
  await settleAdoptionReadyOpen();
  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(firstJob.adoptionPageOpened, true);
  assert.equal(secondJob.adoptionPageOpened, false);
  assert.equal(api.getActiveAdoptionReadyFlow().token, firstJob.adoptionReadyToken);
  const secondRetryTimer = scheduledTimeouts.at(-1);
  assert.equal(secondRetryTimer.delay, 10000);

  await api.releaseAdoptionReadyFlow(firstJob.adoptionReadyToken);
  await secondRetryTimer.callback();
  assert.equal(openedTabs.length, initialOpenCount + 2);
  assert.equal(secondJob.adoptionPageOpened, true);
  assert.equal(api.getActiveAdoptionReadyFlow().token, secondJob.adoptionReadyToken);
  await api.releaseAdoptionReadyFlow(secondJob.adoptionReadyToken);
  configValues.set('qui_auto_trigger_adoption', false);
});

test('manual adoption mode opens immediately without flow ownership or qui polling', () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  configValues.set('qui_auto_trigger_adoption', false);
  const row = createRow();
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Manual.mkv',
    followUpStatus: '',
    groupId: '503',
    progress: 100,
    row,
    site: 'ExampleTracker',
    state: 'complete',
    torrentId: '165'
  };
  api.setquiAddJob('manual-ready-job', job);
  const initialOpenCount = openedTabs.length;
  const initialTimerCount = scheduledTimeouts.length;
  const initialRequestCount = requestedUrls.length;
  const pagehideCount = globalEventListeners.get('pagehide')?.length || 0;

  api.handleCompletedquiAddJob('manual-ready-job', job);
  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(job.adoptionPageOpened, true);
  assert.equal(job.followUpScheduled, undefined);
  assert.equal(scheduledTimeouts.length, initialTimerCount);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  context.location.href = openedTabs.at(-1).url;
  assert.equal(api.initializeAdoptionReadyView(), true);
  assert.equal(scheduledTimeouts.length, initialTimerCount);
  assert.equal(requestedUrls.length, initialRequestCount);
  assert.equal(globalEventListeners.get('pagehide')?.length || 0, pagehideCount);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('switching to manual mode while an automatic flow claim awaits releases the claim', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Claim switch.mkv',
    groupId: '507',
    site: 'ExampleTracker',
    torrentId: '170'
  };
  const initialOpenCount = openedTabs.length;
  const initialTimerCount = scheduledTimeouts.length;

  const openPromise = api.openAdoptionReadyPage('claim-switch-job', job);
  configValues.set('qui_auto_trigger_adoption', false);
  assert.equal(await openPromise, true);
  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(job.adoptionPageOpened, true);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);
  assert.equal(scheduledTimeouts.length, initialTimerCount);
});

test('switching to manual mode while a blocked flow claim awaits opens without retrying', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const owner = {
    adoptionReadyToken: 'claim-switch-owner-token',
    filename: 'Existing owner.mkv',
    torrentId: '172'
  };
  assert.equal(await api.claimAdoptionReadyFlow(owner), true);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Blocked claim switch.mkv',
    groupId: '509',
    site: 'ExampleTracker',
    torrentId: '173'
  };
  const initialOpenCount = openedTabs.length;
  const initialTimerCount = scheduledTimeouts.length;

  const openPromise = api.openAdoptionReadyPage('blocked-claim-switch-job', job);
  configValues.set('qui_auto_trigger_adoption', false);
  assert.equal(await openPromise, true);
  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(job.adoptionPageOpened, true);
  assert.equal(api.getActiveAdoptionReadyFlow().token, owner.adoptionReadyToken);
  assert.equal(scheduledTimeouts.length, initialTimerCount);

  assert.equal(await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken), true);
});

test('a page switched to manual mode after opening releases its automatic flow', async () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  configValues.set('qui_auto_trigger_adoption', true);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Initialize switch.mkv',
    groupId: '508',
    site: 'ExampleTracker',
    torrentId: '171'
  };
  const initialRequestCount = requestedUrls.length;
  const initialTimerCount = scheduledTimeouts.length;
  const pagehideCount = globalEventListeners.get('pagehide')?.length || 0;

  assert.equal(await api.openAdoptionReadyPage('initialize-switch-job', job), true);
  assert.equal(api.getActiveAdoptionReadyFlow().token, job.adoptionReadyToken);
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = openedTabs.at(-1).url;
  flowGetValueFailuresRemaining = 1;
  assert.equal(api.initializeAdoptionReadyView(), true);
  await webLockTail;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(api.getActiveAdoptionReadyFlow().token, job.adoptionReadyToken);
  assert.equal(requestedUrls.length, initialRequestCount);
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);
  const releaseRetry = scheduledTimeouts.at(-1);
  assert.equal(releaseRetry.delay, 10000);
  await releaseRetry.callback();
  assert.equal(api.getActiveAdoptionReadyFlow(), null);
  assert.equal(globalEventListeners.get('pagehide')?.length || 0, pagehideCount);

  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('switching to manual mode cancels a pending qui follow-up without polling', () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const job = {
    error: '',
    filename: 'Cancel follow-up.mkv',
    followUpScheduled: false,
    followUpStatus: '',
    progress: 100,
    row: createRow(),
    site: 'ExampleTracker',
    state: 'complete'
  };
  api.setquiAddJob('cancel-follow-up-job', job);
  const requestCount = requestedUrls.length;
  api.schedulequiCrossSeedFollowup('cancel-follow-up-job');
  const followUpTimer = scheduledTimeouts.at(-1);
  assert.equal(job.followUpStatus, 'pending');

  configValues.set('qui_auto_trigger_adoption', false);
  followUpTimer.callback();
  assert.equal(requestedUrls.length, requestCount);
  assert.equal(job.followUpScheduled, false);
  assert.equal(job.followUpStatus, '');
  assert.equal(job.followUpRunAt, 0);
});

test('ANT follow-up targets the containing directory with companion files in the source torrent', async () => {
  assert.equal(
    api.getAntCrossSeedSavePath(
      {
        contentPath: 'D:\\Media\\Example.mkv',
        raw: { files: [{ name: 'Example.mkv' }] },
        savePath: 'D:\\Media'
      },
      'Example.mkv'
    ),
    'D:\\Media'
  );
  assert.equal(
    api.getAntCrossSeedSavePath(
      {
        contentPath: 'D:\\Media\\Release.Folder',
        raw: { files: [{ name: 'Release.Folder\\Example.mkv' }] },
        savePath: 'D:\\Media'
      },
      'Example.mkv'
    ),
    'D:\\Media\\Release.Folder'
  );

  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_skip_recheck', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const job = {
    autoAdded: true,
    error: '',
    filename: 'Example.mkv',
    followUpRunAt: 0,
    followUpScheduled: true,
    followUpStatus: 'pending',
    groupId: '456',
    hash: 'source-layout-hash',
    progress: 100,
    row: createRestorableRow('123'),
    savePath: 'D:\\Media',
    site: 'ExampleTracker',
    sourceContentPath: 'D:\\Media\\Release.Folder',
    sourceSavePath: 'D:\\Media',
    state: 'complete',
    torrentId: '123'
  };
  job.row.hidden = true;
  const panel = {};
  documentNodes.set('#ant-qui-followups', panel);
  let checkingText;
  api.setquiAddJob('layout-follow-up-job', job);
  const requestCount = requestedUrls.length;
  const optionCount = requestedOptions.length;
  const torrent = createTorrentFile();
  const ok = { status: 200, responseText: 'Ok.' };
  requestResponses = [
    { status: 200, responseText: '[]' },
    { status: 200, responseText: '[]' },
    {
      status: 200,
      responseText: JSON.stringify([
        { name: 'Release.Folder\\Example.idx' },
        { name: 'Release.Folder\\Example.mkv' },
        { name: 'Release.Folder\\Example.sub' }
      ])
    },
    { status: 200, response: torrent.response },
    ok,
    { status: 200, responseText: '[]' },
    quiTorrentInfo(torrent.hash, 'checkingResumeData', 1),
    // Initial 100% from skip_checking is not evidence of a recheck.
    quiTorrentInfo(torrent.hash, 'stoppedUP', 1),
    { status: 404, responseText: '' },
    ok,
    ok,
    // A stale resume-data snapshot can still arrive after the forced recheck POST.
    quiTorrentInfo(torrent.hash, 'checkingResumeData', 1),
    quiTorrentInfo(torrent.hash, 'stoppedUP', 1),
    { status: 503, responseText: '' },
    quiTorrentInfo(torrent.hash, 'checkingUP', 0.4),
    {
      ...quiTorrentInfo(torrent.hash, 'stoppedUP', 1),
      beforeResponse() {
        checkingText = panel.textContent;
      }
    },
    ok,
    ...Array(3).fill(quiTorrentInfo(torrent.hash, 'stoppedUP', 1)),
    ok,
    quiTorrentInfo(torrent.hash, 'stalledUP', 1)
  ];

  try {
    await withInstantTimers(() => api.runquiCrossSeedFollowup('layout-follow-up-job'));
    assert.match(checkingText, /Example.mkv.*checkingUP 40.0%/);
    assert.doesNotMatch(panel.textContent, /Example.mkv.*checkingUP/);
  } finally {
    documentNodes.delete('#ant-qui-followups');
  }

  assert.equal(job.followUpStatus, 'added', job.followUpError);
  assert.equal(job.antVerifiedHash, torrent.hash);
  const requests = requestedOptions
    .slice(optionCount)
    .map(
      ({ method = 'GET', url }) =>
        `${method} ${url.replace(/^https:\/\/qui\.example\/proxy\/token\/api\/v2/, '')}`
    );
  assert.deepEqual(requests.slice(3), [
    `GET ${api.getRowDownloadUrl(job.row)}`,
    'POST /torrents/add',
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    'POST /torrents/stop',
    'POST /torrents/pause',
    'POST /torrents/recheck',
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    `GET /torrents/info?hashes=${torrent.hash}`,
    'POST /torrents/start',
    ...Array(3).fill(`GET /torrents/info?hashes=${torrent.hash}`),
    'POST /torrents/start',
    `GET /torrents/info?hashes=${torrent.hash}`
  ]);
  assert.equal(requestedUrls.length, requestCount + 22);
  assert.match(requestedUrls[requestCount + 2], /torrents\/files\?hash=source-layout-hash$/);
  assert.equal(job.followUpSavePath, 'D:\\Media\\Release.Folder');
  const download = requestedOptions[optionCount + 3];
  assert.equal(download.mode, 'same-origin');
  assert.equal(download.credentials, 'same-origin');
  const addEntries = requestedOptions[optionCount + 4].data.entries;
  assert.equal(
    addEntries.some(([name]) => name === 'urls' || name === 'skip_checking'),
    false
  );
  const file = addEntries.find(([name]) => name === 'torrents')[1];
  assert.deepEqual(Buffer.from(file.parts[0]), Buffer.from(torrent.response));
  assert.deepEqual(
    addEntries.find(([name]) => name === 'savepath'),
    ['savepath', 'D:\\Media\\Release.Folder']
  );
  assert.deepEqual(
    addEntries.filter(([name]) => name === 'paused' || name === 'stopped'),
    [
      ['paused', 'true'],
      ['stopped', 'true']
    ]
  );
  assert.deepEqual(requestedOptions[optionCount + 10].data.entries, [['hashes', torrent.hash]]);
  await settleAdoptionReadyOpen();
  const markerKey = `ant-adoption-filename-cross-seed:adoption-ready-token:${job.adoptionReadyToken}`;
  assert.equal(JSON.parse(storage.get(markerKey)).antHash, torrent.hash);
  storage.delete(markerKey);
  await api.releaseAdoptionReadyFlow(job.adoptionReadyToken);

  configValues.set('qui_auto_trigger_adoption', false);
  configValues.delete('qui_skip_recheck');
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('ANT follow-up verifies a fast recheck from stoppedDL 0% to stoppedUP 100% and accepts a late seeding startup confirmation', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_skip_recheck', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const torrent = createTorrentFile();
  const ok = { status: 200, responseText: 'Ok.' };
  const previousNow = nowOverride;
  try {
    nowOverride = 1000;
    const job = {
      autoAdded: true,
      error: '',
      filename: 'FastCheck.mkv',
      followUpRunAt: 0,
      followUpScheduled: true,
      followUpStatus: 'pending',
      groupId: '456',
      progress: 100,
      row: createRestorableRow('123'),
      savePath: 'D:\\Media',
      site: 'ExampleTracker',
      state: 'complete',
      torrentId: '123'
    };
    api.setquiAddJob('fast-recheck-job', job);
    requestResponses = [
      { status: 200, responseText: '[]' },
      { status: 200, responseText: '[]' },
      { status: 200, response: torrent.response },
      ok,
      quiTorrentInfo(torrent.hash, 'checkingResumeData', 0),
      quiTorrentInfo(torrent.hash, 'stoppedDL', 0),
      ok,
      ok,
      // Stale pre-recheck snapshot, then completed recheck without an observed checkingDL poll.
      quiTorrentInfo(torrent.hash, 'stoppedDL', 0),
      quiTorrentInfo(torrent.hash, 'stoppedUP', 1),
      ok,
      // Background tab wakes up past the 30s retry window, already seeding at 100%.
      { ...quiTorrentInfo(torrent.hash, 'stalledUP', 1), advanceMs: 35000 }
    ];
    await withInstantTimers(() => api.runquiCrossSeedFollowup('fast-recheck-job'));
    await settleAdoptionReadyOpen();
    assert.equal(requestResponses.length, 0);
    assert.equal(job.followUpStatus, 'added', job.followUpError);
    assert.equal(job.antVerifiedHash, torrent.hash);
    const markerKey = `ant-adoption-filename-cross-seed:adoption-ready-token:${job.adoptionReadyToken}`;
    assert.equal(JSON.parse(storage.get(markerKey)).antHash, torrent.hash);
    storage.delete(markerKey);
    await api.releaseAdoptionReadyFlow(job.adoptionReadyToken);
  } finally {
    api.clearquiAddJobs();
    requestResponses = [];
    nowOverride = previousNow;
    configValues.set('qui_auto_trigger_adoption', false);
    configValues.delete('qui_skip_recheck');
    configValues.set('qui_base_url', '');
    configValues.set('qui_token', '');
  }
});

test('ANT follow-up recheck fails closed without starting or verifying the torrent', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const torrent = createTorrentFile();
  const ok = { status: 200, responseText: 'Ok.' };
  const info = (state, progress, advanceMs = 0) => ({
    ...quiTorrentInfo(torrent.hash, state, progress),
    advanceMs
  });
  const other = {
    status: 200,
    responseText: JSON.stringify([
      { hash: 'other', name: 'Example.mkv', state: 'stoppedUP', progress: 1 }
    ])
  };
  const manualOn404 = {
    status: 404,
    responseText: '',
    beforeResponse: () => configValues.set('qui_auto_trigger_adoption', false)
  };
  const cases = [
    [
      'start accepted but still stopped',
      [
        info('stoppedUP', 1),
        ok,
        ok,
        info('checkingUP', 0.4),
        info('stoppedUP', 1),
        ok,
        ...Array(3).fill(info('stoppedUP', 1)),
        ok,
        ...Array(3).fill(info('stoppedUP', 1))
      ],
      /remained stopped/
    ],
    ['never appears', [{ ...other, advanceMs: 121000 }], /did not appear/],
    ['appears late', [info('stoppedUP', 1, 121000)], /did not appear/],
    [
      'first checking sample late',
      [info('stoppedUP', 1), ok, { ...ok, advanceMs: 20000 }, info('checkingUP', 0.4, 101000)],
      /not observed/
    ],
    [
      'completes late',
      [info('stoppedUP', 1), ok, ok, info('checkingUP', 0.4), info('stoppedUP', 1, 7201000)],
      /Timed out/
    ],
    [
      'resume data alone never proves the forced check',
      [
        info('stoppedUP', 1),
        ok,
        ok,
        info('checkingResumeData', 1),
        info('stoppedUP', 1),
        info('checkingResumeData', 0),
        info('stoppedUP', 1),
        info('stoppedUP', 1, 121000)
      ],
      /not observed/
    ],
    [
      'initial 100% only',
      [info('stoppedUP', 1), ok, ok, info('stoppedUP', 1, 121000)],
      /not observed/
    ],
    [
      'stoppedDL stays incomplete without checking',
      [info('stoppedDL', 0), ok, ok, info('stoppedDL', 0.5), info('stoppedDL', 0.5, 121000)],
      /not observed/
    ],
    [
      'downloading pre-recheck cannot skip observed checking',
      [info('downloading', 0.5), ok, ok, info('stoppedUP', 1, 121000)],
      /not observed/
    ],
    [
      'finishes below 100%',
      [info('pausedUP', 1), ok, ok, info('checkingDL', 0.2), info('pausedDL', 0.9)],
      /below 100%/
    ],
    ['missing files', [info('stoppedUP', 1), ok, ok, info('missingFiles', 0)], /missingFiles/],
    [
      'stop rejected',
      [info('stoppedUP', 1), { status: 409, responseText: '' }],
      /stop failed with 409/
    ],
    [
      'never finishes',
      [info('stoppedUP', 1), ok, ok, info('checkingUP', 0.1, 7201000)],
      /Timed out/
    ],
    [
      'cancelled',
      [
        info('stoppedUP', 1),
        ok,
        { ...ok, beforeResponse: () => configValues.set('qui_auto_trigger_adoption', false) }
      ],
      null
    ],
    ['switched off during stop 404', [info('stoppedUP', 1), manualOn404], null],
    [
      'switched off during start 404',
      [info('stoppedUP', 1), ok, ok, info('checkingUP', 0.4), info('stoppedUP', 1), manualOn404],
      null
    ]
  ];
  const previousNow = nowOverride;
  try {
    for (const [name, recheckResponses, error] of cases) {
      nowOverride = 1000;
      configValues.set('qui_auto_trigger_adoption', true);
      const job = {
        autoAdded: true,
        error: '',
        filename: 'Example.mkv',
        followUpRunAt: 0,
        followUpScheduled: true,
        followUpStatus: 'pending',
        groupId: '456',
        progress: 100,
        row: createRestorableRow('123'),
        savePath: 'D:\\Media',
        site: 'ExampleTracker',
        state: 'complete',
        torrentId: '123'
      };
      api.setquiAddJob(`recheck-${name}`, job);
      const optionCount = requestedOptions.length;
      const openCount = openedTabs.length;
      requestResponses = [
        { status: 200, responseText: '[]' },
        { status: 200, responseText: '[]' },
        { status: 200, response: torrent.response },
        ok,
        ...recheckResponses
      ];
      await withInstantTimers(() => api.runquiCrossSeedFollowup(`recheck-${name}`));
      await settleAdoptionReadyOpen();
      assert.equal(requestResponses.length, 0, name);
      assert.equal(job.followUpStatus, error ? 'failed' : '', name);
      if (error) assert.match(job.followUpError, error, name);
      assert.equal(job.antVerifiedHash, undefined, name);
      // Exactly the scripted requests: no pause, resume or start beyond them.
      assert.equal(requestedOptions.length - optionCount, 4 + recheckResponses.length, name);
      assert.equal(
        requestedOptions
          .slice(optionCount)
          .some(({ url }) => /\/torrents\/(?:resume|pause)$/.test(url)),
        false,
        name
      );
      // The ready page still opens for manual handling, but without a verified hash.
      assert.equal(openedTabs.length, openCount + 1, name);
      const token = new URL(openedTabs.at(-1).url).searchParams.get('ant_adoption_token');
      const markerKey = `ant-adoption-filename-cross-seed:adoption-ready-token:${token}`;
      if (token) assert.equal(JSON.parse(storage.get(markerKey)).antHash, '', name);
      storage.delete(markerKey);
      const flow = api.getActiveAdoptionReadyFlow();
      if (flow) await api.releaseAdoptionReadyFlow(flow.token);
    }
  } finally {
    api.clearquiAddJobs();
    requestResponses = [];
    nowOverride = previousNow;
    configValues.set('qui_auto_trigger_adoption', false);
    configValues.set('qui_base_url', '');
    configValues.set('qui_token', '');
  }
});

test('ANT save path uses the source folder only with matching video evidence', () => {
  const release = 'Shaun.the.Sheep.Movie.2015.720p.BluRay.X264-AMIABLE';
  const source = {
    contentPath: `D:\\Movies\\${release}`,
    savePath: 'D:\\Movies',
    raw: {
      files: ['idx', 'mkv', 'sub'].map((extension) => ({
        name: `${release}/${release}.${extension}`
      }))
    }
  };
  assert.equal(api.getAntCrossSeedSavePath(source, `${release}.mkv`), source.contentPath);
  assert.equal(api.getAntCrossSeedSavePath(source, 'Different.mkv'), source.savePath);
});

test('switching to manual mode during a ready-page search prevents file polling', async () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?id=506&torrentid=169&ant_adoption_ready=1';
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const readyMarker = {
    antHash: 'search-cancellation-hash',
    filename: 'Search cancellation.mkv',
    token: 'search-cancellation-token',
    torrentId: '169'
  };
  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );
  const requestCount = requestedUrls.length;
  requestResponses = [
    {
      beforeResponse() {
        configValues.set('qui_auto_trigger_adoption', false);
      },
      status: 200,
      responseText: JSON.stringify([
        {
          hash: 'search-cancellation-hash',
          name: readyMarker.filename,
          save_path: 'D:\\Media',
          state: 'stalledUP',
          tracker: 'https://anthelion.me/announce'
        }
      ])
    }
  ];

  const result = await api.pollAdoptionReadyForqui(
    readyMarker,
    null,
    Date.now(),
    Date.now() + 60000
  );
  assert.equal(result.state, 'not-triggered');
  assert.match(result.message, /disabled/);
  assert.equal(requestedUrls.length, requestCount + 1);
  assert.doesNotMatch(requestedUrls.at(-1), /\/torrents\/files/);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  context.location.href = previousHref;
});

test('switching to manual mode during file verification prevents ANT submission', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const job = {
    error: '',
    filename: 'File cancellation.mkv',
    followUpRunAt: Date.now() + 60000,
    followUpScheduled: true,
    followUpStatus: 'pending',
    progress: 100,
    row: createRow(),
    savePath: 'D:\\Media',
    site: 'ExampleTracker',
    state: 'complete'
  };
  api.setquiAddJob('file-cancellation-job', job);
  const requestCount = requestedUrls.length;
  requestResponses = [
    {
      status: 200,
      responseText: JSON.stringify([
        {
          hash: 'file-cancellation-hash',
          name: 'Release.Folder',
          save_path: 'D:\\Media',
          state: 'stalledUP',
          tracker: 'https://anthelion.me/announce'
        }
      ])
    },
    { status: 200, responseText: '[]' },
    {
      beforeResponse() {
        configValues.set('qui_auto_trigger_adoption', false);
      },
      status: 200,
      responseText: JSON.stringify([{ name: job.filename }])
    }
  ];

  await api.runquiCrossSeedFollowup('file-cancellation-job');
  assert.equal(requestedUrls.length, requestCount + 3);
  assert.match(requestedUrls.at(-1), /\/torrents\/files\?hash=file-cancellation-hash$/);
  assert.equal(
    requestedUrls.slice(requestCount).some((url) => /\/torrents\/add(?:\?|$)/.test(url)),
    false
  );
  assert.equal(job.followUpScheduled, false);
  assert.equal(job.followUpStatus, '');
  assert.equal(job.followUpRunAt, 0);

  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('adoption flow storage and lock failures fail closed', async () => {
  const owner = {
    adoptionReadyToken: 'owner-token',
    filename: 'Owner.mkv',
    torrentId: '160'
  };
  const contender = {
    adoptionReadyToken: 'contender-token',
    filename: 'Contender.mkv',
    torrentId: '161'
  };

  assert.equal(await api.claimAdoptionReadyFlow(owner), true);
  flowGetValueError = new Error('flow read unavailable');
  try {
    assert.equal(await api.claimAdoptionReadyFlow(contender), false);
    assert.equal(await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken), false);
  } finally {
    flowGetValueError = null;
  }
  assert.equal(api.getActiveAdoptionReadyFlow().token, owner.adoptionReadyToken);

  flowDeleteValueError = new Error('flow delete unavailable');
  try {
    assert.equal(await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken), false);
  } finally {
    flowDeleteValueError = null;
  }
  assert.equal(api.getActiveAdoptionReadyFlow().token, owner.adoptionReadyToken);
  assert.equal(await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken), true);

  flowSetValueError = new Error('flow write unavailable');
  try {
    assert.equal(await api.claimAdoptionReadyFlow(contender), false);
  } finally {
    flowSetValueError = null;
  }
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  const locks = context.navigator.locks;
  context.navigator.locks = null;
  try {
    assert.equal(await api.claimAdoptionReadyFlow(contender), false);
  } finally {
    context.navigator.locks = locks;
  }
  assert.equal(api.getActiveAdoptionReadyFlow(), null);
});

test('the active-page heartbeat retries transient failures without extending the hard cap', async () => {
  const previousNow = nowOverride;
  nowOverride = 1000;
  const owner = {
    adoptionReadyToken: 'heartbeat-owner-token',
    filename: 'Heartbeat.mkv',
    torrentId: '163'
  };
  const contender = {
    adoptionReadyToken: 'heartbeat-contender-token',
    filename: 'Queued.mkv',
    torrentId: '164'
  };
  assert.equal(await api.claimAdoptionReadyFlow(owner), true);

  const pagehideCount = globalEventListeners.get('pagehide')?.length || 0;
  api.watchAdoptionReadyPageHandling(owner.adoptionReadyToken);
  const firstHeartbeat = scheduledTimeouts.at(-1);
  assert.equal(firstHeartbeat.delay, 60000);
  assert.equal(globalEventListeners.get('pagehide').length, pagehideCount + 1);

  nowOverride = 61000;
  flowGetValueFailuresRemaining = 1;
  await firstHeartbeat.callback();
  const retry = scheduledTimeouts.at(-1);
  assert.equal(retry.delay, 10000);

  nowOverride = 71000;
  await retry.callback();
  const renewedHeartbeat = scheduledTimeouts.at(-1);
  assert.equal(renewedHeartbeat.delay, 60000);
  assert.equal(api.getActiveAdoptionReadyFlow().handlingDeadlineAt, 121000);
  assert.equal(api.getActiveAdoptionReadyFlow().expiresAt, 121000);

  nowOverride = 121001;
  assert.equal(await api.claimAdoptionReadyFlow(contender), true);
  assert.equal(api.getActiveAdoptionReadyFlow().token, contender.adoptionReadyToken);

  globalEventListeners.get('pagehide').at(-1)();
  await webLockTail;
  assert.equal(api.getActiveAdoptionReadyFlow().token, contender.adoptionReadyToken);
  const timerCount = scheduledTimeouts.length;
  await renewedHeartbeat.callback();
  assert.equal(scheduledTimeouts.length, timerCount);
  assert.equal(await api.releaseAdoptionReadyFlow(contender.adoptionReadyToken), true);
  flowGetValueFailuresRemaining = 0;
  nowOverride = previousNow;
});

test('an uninitialized automatic page cannot hold the shared queue past two minutes', async () => {
  const previousNow = nowOverride;
  nowOverride = 1000;
  configValues.set('qui_auto_trigger_adoption', true);
  const owner = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Uninitialized.mkv',
    groupId: '504',
    site: 'ExampleTracker',
    torrentId: '167'
  };
  const contender = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Following.mkv',
    groupId: '505',
    site: 'ExampleTracker',
    torrentId: '168'
  };
  const initialOpenCount = openedTabs.length;

  api.scheduleAdoptionReadyPage('uninitialized-owner', owner);
  await settleAdoptionReadyOpen();
  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(api.getActiveAdoptionReadyFlow().handlingDeadlineAt, 121000);

  api.scheduleAdoptionReadyPage('uninitialized-contender', contender);
  await settleAdoptionReadyOpen();
  assert.equal(openedTabs.length, initialOpenCount + 1);
  const contenderRetryTimer = scheduledTimeouts.at(-1);

  nowOverride = 121001;
  assert.equal(await api.claimAdoptionReadyFlow(owner), false);
  await contenderRetryTimer.callback();
  assert.equal(openedTabs.length, initialOpenCount + 2);
  assert.equal(api.getActiveAdoptionReadyFlow().token, contender.adoptionReadyToken);
  assert.equal(await api.releaseAdoptionReadyFlow(contender.adoptionReadyToken), true);
  configValues.set('qui_auto_trigger_adoption', false);
  nowOverride = previousNow;
});

test('automatic page handling times out and releases the queue slot', async () => {
  const previousNow = nowOverride;
  nowOverride = 1000;
  const owner = {
    adoptionReadyToken: 'timeout-owner-token',
    filename: 'Timeout.mkv',
    torrentId: '165'
  };
  const contender = {
    adoptionReadyToken: 'timeout-contender-token',
    filename: 'Next.mkv',
    torrentId: '166'
  };
  assert.equal(await api.claimAdoptionReadyFlow(owner), true);

  const timerCount = scheduledTimeouts.length;
  api.watchAdoptionReadyPageHandling(owner.adoptionReadyToken, 121000);
  const handlingTimeout = scheduledTimeouts.at(-2);
  const heartbeat = scheduledTimeouts.at(-1);
  assert.equal(scheduledTimeouts.length, timerCount + 2);
  assert.equal(handlingTimeout.delay, 120000);
  assert.equal(heartbeat.delay, 60000);

  nowOverride = 121000;
  await handlingTimeout.callback();
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  const stoppedTimerCount = scheduledTimeouts.length;
  await heartbeat.callback();
  assert.equal(scheduledTimeouts.length, stoppedTimerCount);
  assert.equal(await api.claimAdoptionReadyFlow(contender), true);
  assert.equal(await api.releaseAdoptionReadyFlow(contender.adoptionReadyToken), true);
  nowOverride = previousNow;
});

test('a replayed ready URL without its one-time marker cannot attach flow handlers', async () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  configValues.set('qui_auto_trigger_adoption', true);
  const owner = {
    adoptionReadyToken: 'replayed-owner-token',
    filename: 'Replay.mkv',
    torrentId: '162'
  };
  assert.equal(await api.claimAdoptionReadyFlow(owner), true);
  context.location.href =
    'https://anthelion.me/torrents.php?id=502&torrentid=162&ant_adoption_ready=1&ant_adoption_token=replayed-owner-token';
  const pagehideCount = globalEventListeners.get('pagehide')?.length || 0;
  const timerCount = scheduledTimeouts.length;

  assert.equal(api.initializeAdoptionReadyView(), false);
  assert.equal(globalEventListeners.get('pagehide')?.length || 0, pagehideCount);
  assert.equal(scheduledTimeouts.length, timerCount);
  assert.equal(api.getActiveAdoptionReadyFlow().token, owner.adoptionReadyToken);

  await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken);
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('a stale ready page stops before querying qui or adopting', async () => {
  const previousHref = context.location.href;
  const owner = {
    adoptionReadyToken: 'current-owner-token',
    filename: 'Current.mkv',
    torrentId: '123'
  };
  const staleMarker = {
    antHash: 'ant-hash',
    filename: 'Example.mkv',
    token: 'stale-page-token',
    torrentId: '123'
  };
  context.location.href =
    'https://anthelion.me/torrents.php?id=456&torrentid=123&ant_adoption_ready=1';
  configValues.set('qui_auto_trigger_adoption', true);
  assert.equal(await api.claimAdoptionReadyFlow(owner), true);

  const timerCount = scheduledTimeouts.length;
  const result = await api.pollAdoptionReadyForqui(
    staleMarker,
    null,
    Date.now(),
    Date.now() + 60000
  );
  assert.equal(result.state, 'not-triggered');
  assert.match(result.message, /no longer owns/);
  assert.equal(scheduledTimeouts.length, timerCount);
  assert.equal(api.getActiveAdoptionReadyFlow().token, owner.adoptionReadyToken);

  await api.releaseAdoptionReadyFlow(owner.adoptionReadyToken);
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = previousHref;
});

test('ready-page initialization retries a transient flow read without consuming its marker', async () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  const readyJob = {
    antVerifiedHash: 'ant-hash',
    filename: 'Initialization retry.mkv',
    groupId: '612',
    torrentId: '278'
  };
  api.createAdoptionReadyMarker(readyJob);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  const markerKey = `ant-adoption-filename-cross-seed:adoption-ready-token:${readyJob.adoptionReadyToken}`;
  const initialTimerCount = scheduledTimeouts.length;
  const initialRequestCount = requestedUrls.length;

  flowGetValueFailuresRemaining = 1;
  assert.equal(api.initializeAdoptionReadyView(), true);
  assert.equal(storage.has(markerKey), true);
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);
  const initializationRetry = scheduledTimeouts.at(-1);
  assert.ok(initializationRetry.delay > 0 && initializationRetry.delay <= 10000);

  assert.equal(initializationRetry.callback(), true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(storage.has(markerKey), false);
  assert.equal(api.getActiveAdoptionReadyFlow().token, readyJob.adoptionReadyToken);
  assert.equal(requestedUrls.length, initialRequestCount);
  const pollingRetry = scheduledTimeouts.at(-1);
  assert.ok(pollingRetry.delay > 0 && pollingRetry.delay <= 10000);

  configValues.set('qui_auto_trigger_adoption', false);
  const manualResult = await pollingRetry.callback();
  assert.equal(manualResult.state, 'not-triggered');
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  flowGetValueFailuresRemaining = 0;
  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('adoption marker storage failure does not suppress completion follow-up work', async () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Marker failure.mkv',
    groupId: '457',
    torrentId: '124',
    site: 'ExampleTracker'
  };
  const initialTimerCount = scheduledTimeouts.length;
  let followUpSchedulingReached = false;

  markerSetValueError = new Error('marker storage unavailable');
  assert.doesNotThrow(() => {
    assert.equal(api.scheduleAdoptionReadyPage('marker-failure-job', job), true);
    followUpSchedulingReached = true;
  });
  markerSetValueError = null;

  await settleAdoptionReadyOpen();

  assert.equal(followUpSchedulingReached, true);
  assert.equal(job.adoptionPageScheduled, true);
  assert.equal(job.adoptionPageOpened, false);
  assert.equal(job.adoptionReadyToken, undefined);
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);
  assert.equal(scheduledTimeouts.at(-1).delay, 10000);
  configValues.set('qui_auto_trigger_adoption', false);
});

test('manual adoption still opens immediately when marker storage is unavailable', () => {
  const previousHref = context.location.href;
  configValues.set('qui_auto_trigger_adoption', false);
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Manual marker failure.mkv',
    groupId: '459',
    torrentId: '126',
    site: 'ExampleTracker'
  };
  const initialOpenCount = openedTabs.length;
  const initialTimerCount = scheduledTimeouts.length;
  const initialRequestCount = requestedUrls.length;

  markerSetValueError = new Error('marker storage unavailable');
  try {
    assert.equal(api.scheduleAdoptionReadyPage('manual-marker-failure-job', job), true);
  } finally {
    markerSetValueError = null;
  }

  assert.equal(openedTabs.length, initialOpenCount + 1);
  assert.equal(job.adoptionPageOpened, true);
  assert.equal(scheduledTimeouts.length, initialTimerCount);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);
  assert.doesNotMatch(openedTabs.at(-1).url, /ant_adoption_token=/);

  context.location.href = openedTabs.at(-1).url;
  assert.equal(api.initializeAdoptionReadyView(), true);
  assert.equal(scheduledTimeouts.length, initialTimerCount);
  assert.equal(requestedUrls.length, initialRequestCount);
  context.location.href = previousHref;
});

test('Grabbed persistence failure does not suppress follow-up scheduling, which owns the ready page', () => {
  configValues.set('qui_auto_trigger_adoption', true);
  const row = createRow();
  const job = {
    autoAdded: true,
    adoptionPageOpened: false,
    filename: 'Action failure.mkv',
    followUpStatus: '',
    groupId: '458',
    progress: 100,
    row,
    site: 'ExampleTracker',
    state: 'complete',
    torrentId: '125'
  };
  const initialTimerCount = scheduledTimeouts.length;
  api.setquiAddJob('action-failure-job', job);

  actionSetValueError = new Error('action storage unavailable');
  assert.doesNotThrow(() => api.handleCompletedquiAddJob('action-failure-job', job));
  actionSetValueError = null;

  assert.equal(job.adoptionPageScheduled, undefined);
  assert.equal(job.followUpScheduled, true);
  assert.equal(job.followUpStatus, 'pending');
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);

  const skippedJob = {
    ...job,
    adoptionPageScheduled: false,
    followUpScheduled: false,
    followUpStatus: '',
    torrentId: '98719'
  };
  api.setTorrentAction(skippedJob.torrentId, 'already-adopted');
  api.setquiAddJob('skipped-job', skippedJob);
  api.handleCompletedquiAddJob('skipped-job', skippedJob);
  const readValue = context.GM_getValue;
  context.GM_getValue = (key, fallback) => {
    if (key === `ant-adoption-filename-cross-seed:action:${skippedJob.torrentId}`) {
      throw new Error('action read unavailable');
    }
    return readValue(key, fallback);
  };
  try {
    assert.throws(
      () => api.handleCompletedquiAddJob('skipped-job', skippedJob),
      /action read unavailable/
    );
  } finally {
    context.GM_getValue = readValue;
  }
  assert.equal(api.getTorrentAction(skippedJob.torrentId), 'already-adopted');
  assert.equal(skippedJob.adoptionPageScheduled, false);
  assert.equal(skippedJob.followUpScheduled, false);
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);
  api.setTorrentAction(skippedJob.torrentId, '');

  configValues.set('qui_auto_trigger_adoption', false);
});

test('post-success cache bookkeeping failures stay best-effort', () => {
  cacheDeleteValueError = new Error('cache delete unavailable');
  assert.equal(api.cacheDelete('qui-result:Accepted.mkv'), false);
  cacheDeleteValueError = null;

  const row = createRow();
  row.dataset.antCrossSeedFilename = 'Accepted.mkv';
  row.dataset.antCrossSeedTorrentId = '127';
  row.dataset.antCrossSeedTrackerSites = 'ExampleTracker';
  cacheSetValueError = new Error('cache write unavailable');
  assert.equal(api.markRowProcessingComplete(row, 'Accepted.mkv', 'manual-ant-added'), false);
  cacheSetValueError = null;

  assert.doesNotMatch(source, /job\.submittedAtSec\s*=/);
});

test('qui search and add failures redact tokens from nested and attempted URLs', async () => {
  const token = 'super-secret-token';
  const config = {
    baseUrl: 'https://qui.example',
    categories: '',
    instanceId: '',
    limit: 300,
    savePath: '',
    skipRecheck: false,
    tags: '',
    token
  };
  const assertRedacted = (error) => {
    assert.doesNotMatch(error.message, new RegExp(token));
    assert.match(error.message, /\/proxy\/\[redacted\]\//);
    return true;
  };

  requestResponses = [{ errorFromUrl: true }];
  await assert.rejects(api.queryqui(config, 'Example'), assertRedacted);

  requestResponses = [{ errorFromUrl: true }, { errorFromUrl: true }];
  await assert.rejects(
    api.postToqui(config, ['https://tracker.example/download/1']),
    assertRedacted
  );

  const sanitized = api.sanitizeDebugValue(
    new Error(`network failed for https://qui.example/proxy/${token}/api/v2/torrents/add`)
  );
  assert.doesNotMatch(sanitized.message, new RegExp(token));
  assert.doesNotMatch(sanitized.stack, new RegExp(token));
  assert.doesNotMatch(source, /attempted\.join\(' \| '\)/);
});

test('debug payload sanitizing bounds large strings, arrays, objects, and nesting', () => {
  const sanitized = api.sanitizeDebugValue({
    large: 'x'.repeat(700),
    nested: { first: { second: { third: { fourth: ['hidden'] } } } },
    rows: Array.from({ length: 30 }, (_, index) => ({ index })),
    wide: Object.fromEntries(Array.from({ length: 25 }, (_, index) => [`field${index}`, index]))
  });

  assert.match(sanitized.large, /200 characters omitted/);
  assert.equal(sanitized.rows.length, 13);
  assert.equal(sanitized.rows.at(-1), '[18 more items omitted]');
  assert.equal(sanitized.wide.__omittedEntries, 5);
  assert.equal(sanitized.nested.first.second.third, '[object with 1 entries]');
});

test('qui monitoring rejects an old completed item that only shares the filename', () => {
  const job = {
    filename: 'Example.mkv',
    hash: '',
    savePath: 'D:\\Media',
    submittedAtSec: 1000,
    title: 'Example.Release',
    trackerHost: 'tracker.example'
  };
  const oldItem = {
    addedOn: 999,
    contentPath: 'D:\\Media\\Example.mkv',
    hash: 'old',
    hosts: ['tracker.example'],
    name: 'Example.Release',
    raw: { files: [{ name: 'Example.mkv' }] },
    savePath: 'D:\\Media'
  };
  assert.equal(api.findBestquiAddJobMatch([oldItem], job), null);

  const submittedItem = { ...oldItem, addedOn: 1001, hash: 'new' };
  assert.equal(api.findBestquiAddJobMatch([submittedItem], job), submittedItem);

  const acceptedBeforeSlowResponse = { ...submittedItem, addedOn: 1000, hash: 'slow-response' };
  assert.equal(
    api.findBestquiAddJobMatch([acceptedBeforeSlowResponse], job),
    acceptedBeforeSlowResponse
  );

  const unrelatedItem = {
    ...oldItem,
    addedOn: 1001,
    contentPath: 'E:\\Other\\Different.mkv',
    hash: 'unrelated',
    hosts: ['other.example'],
    name: 'Example.Release.Extras',
    raw: { files: [{ name: 'Different.mkv' }] },
    savePath: 'E:\\Other'
  };
  assert.equal(api.findBestquiAddJobMatch([unrelatedItem], job), null);

  const titleOnlyItem = {
    ...unrelatedItem,
    hash: 'title-only',
    name: 'Example.Release'
  };
  assert.equal(api.findBestquiAddJobMatch([titleOnlyItem], job), null);
});

test('qui monitoring verifies a folder torrent by its exact internal filename', async () => {
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  const job = {
    filename: 'Exact.Target.mkv',
    hash: '',
    savePath: 'D:\\Media',
    site: 'BHD',
    submittedAtSec: 1000,
    title: 'BHD API title that differs from the torrent root',
    trackerHost: 'beyond-hd.me'
  };
  const candidate = {
    addedOn: 1001,
    contentPath: 'D:\\Media\\BHD.Release.Folder',
    hash: 'bhd-folder-hash',
    hosts: ['beyond-hd.me'],
    name: 'BHD.Release.Folder',
    progress: 0.5,
    raw: {},
    savePath: 'D:\\Media',
    state: 'downloading',
    trackerHost: 'beyond-hd.me'
  };
  assert.equal(api.findBestquiAddJobMatch([candidate], job), null);
  const requestCount = requestedUrls.length;
  requestResponses = [
    {
      status: 200,
      responseText: JSON.stringify([{ name: 'BHD.Release.Folder\\Exact.Target.mkv' }])
    }
  ];

  const matched = await api.findVerifiedquiAddJobMatch([candidate], job);

  assert.equal(matched.hash, candidate.hash);
  assert.equal(requestedUrls.length, requestCount + 1);
  assert.match(requestedUrls.at(-1), /\/torrents\/files\?hash=bhd-folder-hash$/);

  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('qui monitoring rejects a stem-matched folder whose internal file differs', async () => {
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  const job = {
    filename: 'Movie.mkv',
    hash: '',
    savePath: 'D:\\Media',
    site: 'BHD',
    submittedAtSec: 1000,
    title: 'Movie',
    trackerHost: 'beyond-hd.me'
  };
  const candidate = {
    addedOn: 1001,
    contentPath: 'D:\\Media\\Movie',
    hash: 'wrong-folder-hash',
    hosts: ['beyond-hd.me'],
    name: 'Movie',
    progress: 1,
    raw: {},
    savePath: 'D:\\Media',
    state: 'stalledUP',
    trackerHost: 'beyond-hd.me'
  };
  assert.equal(api.findBestquiAddJobMatch([candidate], job), null);
  const requestCount = requestedUrls.length;
  requestResponses = [
    {
      status: 200,
      responseText: JSON.stringify([{ name: 'Movie\\Different.Feature.mkv' }])
    }
  ];

  const matched = await api.findVerifiedquiAddJobMatch([candidate], job);

  assert.equal(matched, null);
  assert.equal(requestedUrls.length, requestCount + 1);
  assert.match(requestedUrls.at(-1), /\/torrents\/files\?hash=wrong-folder-hash$/);

  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('renders and preserves the adopted banner across the ANT refresh', async () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  const inserted = [];
  let adoptionClicks = 0;
  const adoptionButton = {
    click() {
      adoptionClicks += 1;
    },
    getAttribute(name) {
      return name === 'onclick' ? "return adopt('123');" : '';
    }
  };
  const target = {
    nextSibling: null,
    parentNode: {
      insertBefore(node) {
        inserted.push(node);
      }
    }
  };
  documentNodes.set('.thin > h2, #content > h2, h2', target);
  documentElements.set('torrent_123', {
    querySelectorAll(selector) {
      return selector === 'button' ? [adoptionButton] : [];
    }
  });
  configValues.set('qui_auto_trigger_adoption', true);

  context.location.href =
    'https://anthelion.me/torrents.php?id=456&torrentid=123&ant_adoption_ready=1&ant_adoption_source=ExampleTracker';
  assert.equal(api.maybeAutoTriggerAdoption(null, createAntquiItem()).state, 'not-triggered');
  assert.equal(adoptionClicks, 0);

  const readyJob = {
    antVerifiedHash: 'ant-hash',
    autoAdded: true,
    filename: 'Example.mkv',
    groupId: '456',
    torrentId: '123',
    site: 'ExampleTracker'
  };
  assert.match(api.createAdoptionReadyMarker(readyJob), /^test-token-/);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);

  const notice = api.addAdoptionReadyNotice();
  assert.equal(notice.dataset.state, 'ready');
  assert.match(notice.textContent, /READY FOR ADOPTION/);
  const marker = api.consumeAdoptionReadyMarker();
  assert.equal(marker.torrentId, '123');
  assert.equal(marker.filename, 'Example.mkv');
  assert.equal(api.consumeAdoptionReadyMarker(), null);
  const adoption = api.maybeAutoTriggerAdoption(marker, createAntquiItem());
  api.updateAdoptionReadyNotice(notice, adoption);

  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].id, 'ant-adoption-ready-notice');
  assert.equal(adoptionClicks, 1);
  assert.equal(inserted[0].dataset.state, 'adopted');
  assert.match(inserted[0].textContent, /ADOPTED/);
  assert.match(context.document.title, /^ADOPTED - /);
  assert.match(source, /@match\s+https:\/\/anthelion\.me\/torrents\.php\?id=\*/);
  const adoptedMarker = api.consumeAdoptionReadyMarker();
  assert.equal(adoptedMarker.state, 'adopted');
  assert.equal(api.maybeAutoTriggerAdoption(adoptedMarker, createAntquiItem()).state, 'adopted');
  assert.equal(adoptionClicks, 1);

  const insertedBeforeRefresh = inserted.length;
  const timerCountBeforeRefresh = scheduledTimeouts.length;
  flowGetValueFailuresRemaining = 1;
  assert.equal(api.initializeAdoptionReadyView(), true);
  await webLockTail;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(inserted.length, insertedBeforeRefresh + 1);
  assert.equal(inserted.at(-1).dataset.state, 'adopted');
  assert.match(inserted.at(-1).textContent, /ADOPTED/);
  assert.doesNotMatch(context.location.href, /ant_adoption_ready=/);
  assert.doesNotMatch(context.location.href, /ant_adoption_token=/);
  assert.doesNotMatch(context.location.href, /ant_adoption_source=/);
  assert.equal(adoptionClicks, 1);
  assert.equal(api.getActiveAdoptionReadyFlow().token, readyJob.adoptionReadyToken);
  assert.equal(scheduledTimeouts.length, timerCountBeforeRefresh + 1);
  const refreshReleaseRetry = scheduledTimeouts.at(-1);
  assert.equal(refreshReleaseRetry.delay, 10000);
  await refreshReleaseRetry.callback();
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  api.createAdoptionReadyMarker(readyJob);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  const secondMarker = api.consumeAdoptionReadyMarker();
  const notSeeding = api.maybeAutoTriggerAdoption(
    secondMarker,
    createAntquiItem({ state: 'downloading' })
  );
  assert.equal(notSeeding.state, 'not-triggered');
  assert.match(notSeeding.message, /not both 100% complete and seeding in qui/);
  assert.equal(adoptionClicks, 1);

  await api.releaseAdoptionReadyFlow(readyJob.adoptionReadyToken);

  documentNodes.delete('.thin > h2, #content > h2, h2');
  documentElements.delete('torrent_123');
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('auto-adoption stages the refresh marker before clicking and rolls it back on failure', async () => {
  const previousHref = context.location.href;
  configValues.set('qui_auto_trigger_adoption', true);
  const readyJob = {
    antVerifiedHash: 'ant-hash',
    filename: 'Example.mkv',
    groupId: '456',
    torrentId: '123'
  };
  let adoptionClicks = 0;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            adoptionClicks += 1;
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });

  api.createAdoptionReadyMarker(readyJob);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  const persistenceMarker = api.consumeAdoptionReadyMarker();
  markerSetValueError = new Error('terminal marker write failed');
  const persistenceFailure = api.maybeAutoTriggerAdoption(persistenceMarker, createAntquiItem());
  markerSetValueError = null;
  assert.equal(persistenceFailure.state, 'not-triggered');
  assert.match(persistenceFailure.message, /could not be preserved/);
  assert.equal(adoptionClicks, 0);
  assert.equal(api.consumeAdoptionReadyMarker(), null);
  assert.equal(await api.releaseAdoptionReadyFlow(readyJob.adoptionReadyToken), true);

  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            adoptionClicks += 1;
            markerSetValueError = new Error('terminal marker invalidation failed');
            throw new Error('adoption click failed');
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });
  api.createAdoptionReadyMarker(readyJob);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  const clickMarker = api.consumeAdoptionReadyMarker();
  markerDeleteValueError = new Error('terminal marker delete failed');
  const clickFailure = api.maybeAutoTriggerAdoption(clickMarker, createAntquiItem());
  markerDeleteValueError = null;
  markerSetValueError = null;
  assert.equal(clickFailure.state, 'not-triggered');
  assert.match(clickFailure.message, /Automatic adoption failed/);
  assert.equal(adoptionClicks, 1);
  assert.doesNotMatch(context.location.href, /ant_adoption_dispatched=/);
  assert.equal(api.consumeAdoptionReadyMarker(), null);
  assert.equal(api.initializeAdoptionReadyView(), false);
  storage.delete(
    `ant-adoption-filename-cross-seed:adoption-ready-token:${readyJob.adoptionReadyToken}`
  );
  assert.equal(await api.releaseAdoptionReadyFlow(readyJob.adoptionReadyToken), true);

  documentElements.delete('torrent_123');
  configValues.set('qui_auto_trigger_adoption', false);
  markerDeleteValueError = null;
  markerSetValueError = null;
  context.location.href = previousHref;
});

test('auto-adoption retries a transient ownership read immediately before the click', async () => {
  const previousHref = context.location.href;
  configValues.set('qui_auto_trigger_adoption', true);
  const readyJob = {
    antVerifiedHash: 'ant-hash',
    filename: 'Example.mkv',
    groupId: '456',
    torrentId: '123'
  };
  api.createAdoptionReadyMarker(readyJob);
  assert.equal(await api.claimAdoptionReadyFlow(readyJob), true);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  const readyMarker = api.consumeAdoptionReadyMarker();
  let injectTransientFailure = true;
  let adoptionClicks = 0;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      if (injectTransientFailure) {
        injectTransientFailure = false;
        flowGetValueFailuresRemaining = 1;
      }
      return [
        {
          click() {
            adoptionClicks += 1;
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });

  const waitingResult = api.maybeAutoTriggerAdoption(readyMarker, createAntquiItem());
  assert.equal(waitingResult.state, 'waiting');
  assert.equal(adoptionClicks, 0);
  assert.equal(api.consumeAdoptionReadyMarker(), null);

  const adoptedResult = api.maybeAutoTriggerAdoption(readyMarker, createAntquiItem());
  assert.equal(adoptedResult.state, 'adopted');
  assert.equal(adoptionClicks, 1);
  assert.equal(api.consumeAdoptionReadyMarker().state, 'adopted');

  storage.delete(
    `ant-adoption-filename-cross-seed:adoption-ready-token:${readyJob.adoptionReadyToken}`
  );
  assert.equal(await api.releaseAdoptionReadyFlow(readyJob.adoptionReadyToken), true);
  documentElements.delete('torrent_123');
  configValues.set('qui_auto_trigger_adoption', false);
  flowGetValueFailuresRemaining = 0;
  context.location.href = previousHref;
});

test('auto-adoption accepts only the exact ANT adopt handler', async () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?id=456&torrentid=123&ant_adoption_ready=1';
  configValues.set('qui_auto_trigger_adoption', true);
  const readyMarker = {
    antHash: 'ant-hash',
    filename: 'Example.mkv',
    token: 'handler-token',
    torrentId: '123'
  };
  const seedingItem = createAntquiItem();
  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );

  for (const handler of [
    "return notadopt('123');",
    "log(); return adopt('123');",
    "return adopt('123'); log();",
    "return adopt('124');"
  ]) {
    let clicks = 0;
    documentElements.set('torrent_123', {
      querySelectorAll() {
        return [
          {
            click() {
              clicks += 1;
            },
            getAttribute() {
              return handler;
            }
          }
        ];
      }
    });
    assert.equal(api.maybeAutoTriggerAdoption(readyMarker, seedingItem).state, 'not-triggered');
    assert.equal(clicks, 0);
  }

  const originalConfirm = context.unsafeWindow.confirm;
  let missingConfirmClicks = 0;
  delete context.unsafeWindow.confirm;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            missingConfirmClicks += 1;
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });
  assert.equal(api.maybeAutoTriggerAdoption(readyMarker, seedingItem).state, 'not-triggered');
  assert.equal(missingConfirmClicks, 0);
  context.unsafeWindow.confirm = originalConfirm;

  let disabledClicks = 0;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            disabledClicks += 1;
          },
          disabled: true,
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });
  assert.equal(api.maybeAutoTriggerAdoption(readyMarker, seedingItem).state, 'not-triggered');
  assert.equal(disabledClicks, 0);

  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            throw new Error('click failed');
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });
  assert.equal(api.maybeAutoTriggerAdoption(readyMarker, seedingItem).state, 'not-triggered');
  assert.equal(context.unsafeWindow.confirm, originalConfirm);

  let ownershipRaceClicks = 0;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      storage.set(
        'ant-adoption-filename-cross-seed:adoption-ready-flow-v1',
        JSON.stringify({
          version: 1,
          token: 'replacement-owner-token',
          expiresAt: Date.now() + 300000
        })
      );
      return [
        {
          click() {
            ownershipRaceClicks += 1;
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });
  const lostOwnership = api.maybeAutoTriggerAdoption(readyMarker, seedingItem);
  assert.equal(lostOwnership.state, 'not-triggered');
  assert.match(lostOwnership.message, /no longer owns/);
  assert.equal(ownershipRaceClicks, 0);
  await api.releaseAdoptionReadyFlow('replacement-owner-token');
  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );

  let exactClicks = 0;
  const confirmAnswers = [];
  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            confirmAnswers.push(context.unsafeWindow.confirm('Reserve this torrent?'));
            exactClicks += 1;
          },
          getAttribute() {
            return ' return adopt("123") ';
          }
        }
      ];
    }
  });
  assert.equal(api.maybeAutoTriggerAdoption(readyMarker, seedingItem).state, 'adopted');
  assert.equal(exactClicks, 1);
  assert.deepEqual(confirmAnswers, [true]);
  assert.equal(context.unsafeWindow.confirm, originalConfirm);

  await api.releaseAdoptionReadyFlow(readyMarker.token);
  documentElements.delete('torrent_123');
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = previousHref;
});

test('the ready page polls qui every ten seconds and adopts only after ANT is seeding', async () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?id=456&torrentid=123&ant_adoption_ready=1';
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const readyMarker = {
    antHash: 'verified-hash',
    filename: 'Example.mkv',
    token: 'poll-token',
    torrentId: '123'
  };
  nowOverride = 1000;
  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );
  api.watchAdoptionReadyPageHandling(readyMarker.token);
  const readyPageHeartbeat = scheduledTimeouts.at(-1);
  assert.equal(readyPageHeartbeat.delay, 60000);
  const notice = { dataset: { state: 'ready' }, textContent: '' };
  const confirmationAnswers = [];
  let adoptionClicks = 0;
  const originalConfirm = context.unsafeWindow.confirm;
  documentElements.set('torrent_123', {
    querySelectorAll() {
      return [
        {
          click() {
            confirmationAnswers.push(context.unsafeWindow.confirm('Reserve this torrent?'));
            adoptionClicks += 1;
          },
          getAttribute() {
            return "return adopt('123');";
          }
        }
      ];
    }
  });

  const rawquiItem = (
    state,
    tracker = 'https://anthelion.me/announce',
    files,
    comment = '',
    hash = 'ant-hash',
    name = 'Example.mkv'
  ) => {
    const item = {
      added_on: 1000,
      comment,
      content_path: `D:\\Media\\${name}`,
      hash,
      name,
      progress: state === 'downloading' ? 0.5 : 1,
      save_path: 'D:\\Media',
      state,
      tracker
    };
    if (files !== undefined) item.files = files;
    return item;
  };
  assert.equal(api.isquiItemSeeding(createAntquiItem({ state: 'stalledUP' })), true);
  assert.equal(api.isquiItemSeeding(createAntquiItem({ state: 'pausedUP' })), false);
  const initialTimerCount = scheduledTimeouts.length;
  const initialRequestCount = requestedUrls.length;
  requestResponses = [
    {
      advanceMs: 3000,
      status: 200,
      responseText: JSON.stringify([
        rawquiItem(
          'uploading',
          'https://tracker.example/announce',
          undefined,
          'source https://anthelion.me/torrents.php?id=456&torrentid=123'
        ),
        rawquiItem(
          'stalledUP',
          'https://anthelion.me/announce',
          [{ name: 'Example.mkv' }],
          '',
          'empty-files-hash'
        ),
        rawquiItem('stalledUP', 'https://anthelion.me/announce', undefined, '', 'verified-hash'),
        rawquiItem('downloading')
      ])
    },
    { status: 200, responseText: JSON.stringify([{ name: 'Different.mkv' }]) }
  ];
  const firstResult = await api.pollAdoptionReadyForqui(readyMarker, notice, 1000, 61000);
  assert.equal(firstResult.state, 'waiting');
  assert.equal(adoptionClicks, 0);
  assert.equal(scheduledTimeouts.length, initialTimerCount + 1);
  assert.equal(scheduledTimeouts.at(-1).delay, 7000);
  // A seeding ANT torrent with matching files but a different hash is never considered.
  assert.equal(requestedUrls.length, initialRequestCount + 2);
  assert.match(requestedUrls[initialRequestCount + 1], /\/torrents\/files\?hash=verified-hash$/);

  nowOverride = 11000;
  requestResponses = [
    {
      status: 200,
      responseText: JSON.stringify([
        rawquiItem(
          'stalledUP',
          'https://anthelion.me/announce',
          undefined,
          '',
          'verified-hash',
          'Release.Folder'
        )
      ])
    },
    { status: 200, responseText: JSON.stringify([{ name: 'Example.mkv' }]) }
  ];
  const secondPoll = scheduledTimeouts.at(-1);
  flowDeleteValueFailuresRemaining = 1;
  const adoptedResult = await secondPoll.callback();
  assert.equal(adoptedResult.state, 'adopted');
  assert.equal(adoptionClicks, 1);
  assert.deepEqual(confirmationAnswers, [true]);
  assert.equal(context.unsafeWindow.confirm, originalConfirm);
  assert.equal(notice.dataset.state, 'adopted');
  const retainedLease = api.getActiveAdoptionReadyFlow();
  assert.equal(retainedLease.token, readyMarker.token);
  const releaseRetry = scheduledTimeouts.at(-1);
  assert.equal(releaseRetry.delay, 10000);
  const timerCountAfterAdoption = scheduledTimeouts.length;
  await readyPageHeartbeat.callback();
  assert.equal(scheduledTimeouts.length, timerCountAfterAdoption);
  assert.equal(api.getActiveAdoptionReadyFlow().expiresAt, retainedLease.expiresAt);
  await releaseRetry.callback();
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );
  nowOverride = 61000;
  requestResponses = [
    {
      advanceMs: 1,
      status: 200,
      responseText: JSON.stringify([
        rawquiItem('seeding', 'https://anthelion.me/announce', undefined, '', 'verified-hash')
      ])
    },
    { status: 200, responseText: JSON.stringify([{ name: 'Example.mkv' }]) }
  ];
  const deadlineResult = await api.pollAdoptionReadyForqui(readyMarker, notice, 1000, 61000);
  assert.equal(deadlineResult.state, 'adopted');
  assert.equal(adoptionClicks, 2);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );
  nowOverride = 61001;
  const timedOutResult = await api.pollAdoptionReadyForqui(readyMarker, notice, 1000, 61000);
  assert.equal(timedOutResult.state, 'not-triggered');
  assert.match(timedOutResult.message, /Timed out/);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  documentElements.delete('torrent_123');
  configValues.set('qui_auto_trigger_adoption', false);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  nowOverride = null;
  context.location.href = previousHref;
});

test('ready-page polling waits through absent and incomplete ANT states until 100% and seeding', async () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?id=789&torrentid=321&ant_adoption_ready=1';
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const readyMarker = {
    antHash: 'progressive-ant-hash',
    filename: 'Progressive.mkv',
    token: 'progress-poll-token',
    torrentId: '321'
  };
  nowOverride = 1000;
  assert.equal(
    await api.claimAdoptionReadyFlow({
      adoptionReadyToken: readyMarker.token,
      filename: readyMarker.filename,
      torrentId: readyMarker.torrentId
    }),
    true
  );

  const notice = { dataset: { state: 'ready' }, textContent: '' };
  let adoptionClicks = 0;
  documentElements.set('torrent_321', {
    querySelectorAll() {
      return [
        {
          click() {
            adoptionClicks += 1;
          },
          getAttribute() {
            return "return adopt('321');";
          }
        }
      ];
    }
  });

  const rawAntItem = (state, progress) => ({
    added_on: 1000,
    content_path: 'D:\\Media\\Progressive.mkv',
    hash: 'progressive-ant-hash',
    name: 'Progressive.mkv',
    progress,
    save_path: 'D:\\Media',
    state,
    tracker: 'https://anthelion.me/announce'
  });

  assert.equal(api.isquiItemReadyForAdoption({ state: 'downloading', progress: 1 }), false);
  assert.equal(api.isquiItemReadyForAdoption({ state: 'stalledUP', progress: 0.99 }), false);
  assert.equal(api.isquiItemReadyForAdoption({ state: 'stalledUP', progress: 1 }), true);

  requestResponses = [{ status: 200, responseText: '[]' }];
  const missingResult = await api.pollAdoptionReadyForqui(readyMarker, notice, 1000, 61000);
  assert.equal(missingResult.state, 'waiting');
  assert.equal(notice.dataset.state, 'ready');
  assert.match(notice.textContent, /reach 100% and seed.*60 seconds remaining/);
  assert.equal(adoptionClicks, 0);
  assert.equal(scheduledTimeouts.at(-1).delay, 10000);

  nowOverride = 11000;
  requestResponses = [
    { status: 200, responseText: JSON.stringify([rawAntItem('downloading', 1)]) }
  ];
  const nonSeedingResult = await scheduledTimeouts.at(-1).callback();
  assert.equal(nonSeedingResult.state, 'waiting');
  assert.equal(notice.dataset.state, 'ready');
  assert.match(notice.textContent, /50 seconds remaining/);
  assert.equal(adoptionClicks, 0);
  assert.equal(scheduledTimeouts.at(-1).delay, 10000);

  nowOverride = 21000;
  requestResponses = [
    { status: 200, responseText: JSON.stringify([rawAntItem('stalledUP', 0.99)]) }
  ];
  const incompleteResult = await scheduledTimeouts.at(-1).callback();
  assert.equal(incompleteResult.state, 'waiting');
  assert.equal(notice.dataset.state, 'ready');
  assert.match(notice.textContent, /40 seconds remaining/);
  assert.equal(adoptionClicks, 0);
  assert.equal(scheduledTimeouts.at(-1).delay, 10000);

  nowOverride = 31000;
  requestResponses = [
    { status: 200, responseText: JSON.stringify([rawAntItem('stalledUP', 1)]) },
    { status: 200, responseText: JSON.stringify([{ name: 'Progressive.mkv' }]) }
  ];
  const adoptedResult = await scheduledTimeouts.at(-1).callback();
  assert.equal(adoptedResult.state, 'adopted');
  assert.equal(notice.dataset.state, 'adopted');
  assert.match(notice.textContent, /^ADOPTED/);
  assert.equal(adoptionClicks, 1);
  assert.equal(api.getActiveAdoptionReadyFlow(), null);

  documentElements.delete('torrent_321');
  configValues.set('qui_auto_trigger_adoption', false);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  nowOverride = null;
  context.location.href = previousHref;
});

test('broad ANT candidate search verifies folder-named torrents by fetched files', async () => {
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'token');
  const initialRequestCount = requestedUrls.length;
  requestResponses = [
    { status: 200, responseText: '[]' },
    {
      status: 200,
      responseText: JSON.stringify([
        {
          added_on: 1000,
          content_path: 'D:\\Media\\Release.Folder',
          hash: 'folder-release-hash',
          name: 'Release.Folder',
          progress: 1,
          save_path: 'D:\\Media',
          state: 'stalledUP',
          tracker: 'https://anthelion.me/announce'
        }
      ])
    },
    { status: 200, responseText: JSON.stringify([{ name: 'Example.mkv' }]) }
  ];

  const candidates = await api.searchAntquiCandidates('Example.mkv');
  assert.equal(candidates.length, 1);
  const verified = await api.findVerifiedAntquiItem(candidates, 'Example.mkv');
  assert.equal(verified.hash, 'folder-release-hash');
  assert.match(requestedUrls[initialRequestCount], /search=Example\.mkv/);
  assert.doesNotMatch(requestedUrls[initialRequestCount + 1], /[?&]search=/);
  assert.match(
    requestedUrls[initialRequestCount + 2],
    /\/torrents\/files\?hash=folder-release-hash$/
  );

  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
});

test('adoption marker read and delete failures fail closed without blocking the banner', () => {
  const previousHref = context.location.href;
  const previousTitle = context.document.title;
  const readyJob = {
    autoAdded: true,
    filename: 'Example.mkv',
    groupId: '459',
    torrentId: '126',
    site: 'ExampleTracker'
  };
  api.createAdoptionReadyMarker(readyJob);
  context.location.href = api.buildAdoptionReadyUrl(readyJob);
  configValues.set('qui_auto_trigger_adoption', true);

  markerGetValueError = new Error('marker read unavailable');
  let marker;
  let readNotice;
  assert.doesNotThrow(() => {
    marker = api.consumeAdoptionReadyMarker();
    readNotice = api.addAdoptionReadyNotice();
  });
  markerGetValueError = null;
  assert.equal(marker, null);
  assert.equal(readNotice.dataset.state, 'ready');
  assert.equal(api.maybeAutoTriggerAdoption(marker, createAntquiItem()).state, 'not-triggered');

  markerDeleteValueError = new Error('marker delete unavailable');
  let deleteNotice;
  assert.doesNotThrow(() => {
    marker = api.consumeAdoptionReadyMarker();
    deleteNotice = api.addAdoptionReadyNotice();
  });
  markerDeleteValueError = null;
  assert.equal(marker, null);
  assert.equal(deleteNotice.dataset.state, 'ready');
  assert.equal(api.maybeAutoTriggerAdoption(marker, createAntquiItem()).state, 'not-triggered');

  api.consumeAdoptionReadyMarker();
  configValues.set('qui_auto_trigger_adoption', false);
  context.location.href = previousHref;
  context.document.title = previousTitle;
});

test('round-trips a filtered scan independently of lookup-cache settings', () => {
  configValues.set('use_cache', false);
  const scan = createFilteredScan(['<tr></tr>'], {
    scannedAt: '2026-09-15T00:00:00.000Z',
    pageCount: 2
  });
  api.saveFilteredScan(scan);
  assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(scan));
});

test('release group filters use exact choices from old scans and keep saved selections', () => {
  const key = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const selectionKey = 'ant-adoption-filename-cross-seed:release-group-selection';
  const previous = storage.get(key);
  const previousSelection = storage.get(selectionKey);
  const previousRules = configValues.get('exclusion_groups');
  const restoreCatalog = isolateReleaseGroupCatalog();
  storage.delete(selectionKey);
  configValues.set('exclusion_groups', [{ 'Release group': { values: ['RuleTeam'] } }]);
  const titles = [
    'Example [2020] - 1080p / WEB / H264 / MKV / Team-X / Internal / Pollination ends in 2h / Trumpable',
    'Team-X in title [2021] - 1080p / WEB / H264 / MKV / Ongoing POLLINATION offer',
    'Other [2022] - 1080p / BluRay / H264 / MP4 / Team-X-Plus / Eligible for DOUBLE SEED / Internal'
  ];
  const scan = createFilteredScan(
    titles.map((title, index) => {
      const id = index + 1;
      return `<tr class="torrent torrent_row zeroseed"><td class="big_info"><div class="group_info"><a href="torrents.php?id=45&amp;torrentid=${id}">${title}</a><div class="tags">genre</div></div><a href="torrents.php?action=download&amp;id=${id}">Download</a></td></tr>`;
    })
  );
  scan.releaseGroupVersion = 1;
  scan.rowData.forEach((row, index) => {
    row.metadata = titles[index];
    row.releaseGroup = [
      'Pollination ends in 2h',
      'Ongoing POLLINATION offer',
      'Eligible for DOUBLE SEED'
    ][index];
  });
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideBelowMinimumBounty: false,
    hideExcludedFormats: true,
    showOnlyGrabbedRows: false
  };
  const group = 'Release group';
  try {
    [
      'Trumpable',
      'Internal',
      'POLLINATION',
      'Ongoing POLLINATION offer',
      'Eligible for DOUBLE SEED'
    ].forEach((marker) => storage.set(releaseGroupCatalogPrefix + marker, true));
    api.saveFilteredScan(scan);
    const field = {
      configId: 'test',
      id: 'excluded_formats',
      value: {
        [group]: {
          mode: 'only',
          values: ['team-x', 'AbsentGroup', 'Internal', 'Eligible for DOUBLE SEED']
        }
      }
    };
    const config = context.GM_config.definition.types.exclusions;
    config.toNode.call(field);
    const options = field.node.children.find((entry) => entry.dataset.mediaCategory === group);
    assert.deepEqual(
      options.querySelectorAll('input').map((input) => input.value),
      ['', 'AbsentGroup', 'RuleTeam', 'team-x', 'Team-X-Plus']
    );
    const selected = config.toValue.call(field);
    assert.deepEqual([...selected[group].values], ['AbsentGroup', 'team-x']);
    const entries = api.stageFilteredScanEntries(api.loadFilteredScan());
    const visible = (filters, groups = []) =>
      Array.from(
        api.partitionFilteredScanEntries(
          entries,
          new Map(),
          api.buildMediaFilterMatchers(filters, groups),
          state
        ).visibleEntries,
        ({ data }) => data.torrentId
      );
    assert.deepEqual(visible(selected), ['1']);
    assert.deepEqual(visible({ [group]: { mode: 'only', values: [''] } }), ['2']);
    assert.deepEqual(
      visible({}, [{ Source: { values: ['WEB'] }, [group]: { values: ['TEAM-X'] } }]),
      ['2', '3']
    );
    const reset = options.children[1].children.find(
      (node) => node.textContent === 'Reset release group selections'
    );
    reset.listeners.click();
    config.toValue.call(field);
    storage.delete(key);
    api.resetFilteredScanCache();
    config.toNode.call(field);
    const reopened = field.node.children.find((entry) => entry.dataset.mediaCategory === group);
    assert.ok(
      reopened
        .querySelectorAll('input')
        .some((input) => input.value === 'AbsentGroup' && !input.checked)
    );
  } finally {
    restoreCatalog();
    if (previousRules === undefined) configValues.delete('exclusion_groups');
    else configValues.set('exclusion_groups', previousRules);
    if (previous === undefined) storage.delete(key);
    else storage.set(key, previous);
    if (previousSelection === undefined) storage.delete(selectionKey);
    else storage.set(selectionKey, previousSelection);
    api.resetFilteredScanCache();
  }
});

test('release group choices include history and resetting a selection keeps the catalog', () => {
  const key = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const selectionKey = 'ant-adoption-filename-cross-seed:release-group-selection';
  const previousStorage = new Map([key, selectionKey].map((name) => [name, storage.get(name)]));
  const restoreCatalog = isolateReleaseGroupCatalog();
  const previousRows = filterRows;
  const mount = '.thin, #content, body';
  const previousMount = documentNodes.get(mount);
  let toolbar;
  documentNodes.set(mount, {
    prepend(node) {
      toolbar = node;
    }
  });
  const visible = createRestorableRow('1');
  visible.dataset.antAdoptionReleaseGroup = 'OpenTeam';
  filterRows = [visible];
  const replacement = createFilteredScan([createSavedTorrentRowHtml('2')]);
  replacement.releaseGroupVersion = 2;
  replacement.rowData[0].torrentId = '2';
  replacement.rowData[0].releaseGroup = 'NewTeam';
  storage.set(releaseGroupCatalogPrefix + 'HistoryTeam', true);
  storage.delete(selectionKey);
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    exclusionGroups: [{ 'Release group': { values: ['LegacyRule'] } }]
  });
  try {
    api.saveFilteredScan(replacement);
    api.addAdoptionFilterControls();
    const media = toolbar.children[1].children.find((node) =>
      node.className?.includes('ant-filter-media')
    );
    const releaseGroup = 'Release group';
    const dropdown = (control) =>
      control.children.find((node) => node.dataset.mediaCategory === releaseGroup);
    const choices = (control) =>
      dropdown(control)
        .querySelectorAll('input')
        .map((node) => node.value);
    const topLevel = media.querySelector('.ant-media-filters');
    const pageChoices = ['', 'HistoryTeam', 'LegacyRule', 'OpenTeam'];
    const rememberedChoices = ['', 'HistoryTeam', 'LegacyRule', 'NewTeam', 'OpenTeam'];
    assert.deepEqual(choices(topLevel), pageChoices);
    const groups = media.querySelector('.ant-exclusion-groups');
    groups.children.find((node) => node.tagName === 'button').listeners.click();
    for (const rule of groups.querySelectorAll('.ant-media-filters')) {
      assert.deepEqual(choices(rule), pageChoices);
    }
    assert.deepEqual(
      choices(api.createMediaFilterControl(context.document, {})),
      rememberedChoices
    );
    storage.delete(key);
    api.resetFilteredScanCache();
    assert.deepEqual(
      choices(api.createMediaFilterControl(context.document, {})),
      rememberedChoices
    );

    const release = dropdown(topLevel);
    const historical = release
      .querySelectorAll('input')
      .find((node) => node.value === 'HistoryTeam');
    historical.checked = true;
    historical.listeners.change();
    const mode = release.querySelector('select');
    mode.value = 'only';
    mode.listeners.change();
    const savedSelection = () => api.getDefaultAdoptionFilterState().excludedFormats[releaseGroup];
    assert.equal(savedSelection().mode, 'only');
    assert.deepEqual([...savedSelection().values], ['HistoryTeam']);

    const settings = context.GM_config.definition.types.exclusions;
    const field = { configId: 'settings', id: 'excluded_formats', value: {}, default: {} };
    settings.toNode.call(field);
    const setting = dropdown(field.node);
    assert.equal(
      setting.querySelectorAll('input').find((node) => node.value === 'HistoryTeam').checked,
      true
    );
    const resetButton = (select) =>
      select.children[1].children.find(
        (node) => node.textContent === 'Reset release group selections'
      );
    resetButton(setting).listeners.click();
    assert.deepEqual([...savedSelection().values], ['HistoryTeam'], 'Settings edits wait for Save');
    settings.toValue.call(field);
    assert.deepEqual([...savedSelection().values], []);

    field.node.replaceWith = () => {};
    settings.reset.call(field);
    settings.toValue.call(field);
    const afterReset = dropdown(field.node)
      .querySelectorAll('input')
      .find((node) => node.value === 'NewTeam');
    afterReset.checked = true;
    afterReset.listeners.change();
    settings.toValue.call(field);
    assert.deepEqual([...savedSelection().values], ['NewTeam']);

    resetButton(release).listeners.click();
    assert.equal(savedSelection().mode, 'ignore');
    assert.deepEqual([...savedSelection().values], []);
    assert.deepEqual(storedReleaseGroups().sort(), rememberedChoices.slice(1));
    assert.deepEqual(choices(topLevel), pageChoices);
  } finally {
    restoreCatalog();
    for (const [name, value] of previousStorage) {
      if (value === undefined) storage.delete(name);
      else storage.set(name, value);
    }
    api.resetFilteredScanCache();
    filterRows = previousRows;
    api.setFilterState(null);
    if (previousMount) documentNodes.set(mount, previousMount);
    else documentNodes.delete(mount);
  }
});

test('decodes an unchanged saved scan only once per page lifecycle', () => {
  const key = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const firstScan = createFilteredScan(['<tr>large saved scan</tr>'], { pageCount: 21 });
  storage.set(key, `lz-json-v3:${JSON.stringify(firstScan)}`);
  api.resetFilteredScanCache();
  const before = filteredScanDecompressCount;

  const firstLoad = api.loadFilteredScan();
  const secondLoad = api.loadFilteredScan();

  assert.equal(firstLoad.pageCount, 21);
  assert.equal(secondLoad, firstLoad);
  assert.equal(filteredScanDecompressCount, before + 1);

  storage.set(key, `lz-json-v3:${JSON.stringify({ ...firstScan, pageCount: 22 })}`);
  assert.equal(api.loadFilteredScan().pageCount, 22);
  assert.equal(filteredScanDecompressCount, before + 2);
});

test('removes legacy and incompatible filtered scan caches', () => {
  const legacyKey = 'ant-adoption-filename-cross-seed:filtered-scan-v1';
  const unknownLegacyKey = 'ant-adoption-filename-cross-seed:filtered-scan-v99';
  const currentKey = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const grabbedActionKey = 'ant-adoption-filename-cross-seed:action:98765';
  storage.set(legacyKey, JSON.stringify({ version: 1, rows: ['<tr>legacy</tr>'] }));
  storage.set(unknownLegacyKey, JSON.stringify({ version: 99, rows: ['<tr>legacy</tr>'] }));
  storage.set(currentKey, JSON.stringify({ version: 1, rows: ['<tr>wrong version</tr>'] }));
  storage.set(grabbedActionKey, 'grabbed');
  api.resetFilteredScanCache();

  assert.equal(api.loadFilteredScan(), null);
  assert.equal(storage.has(legacyKey), false);
  assert.equal(storage.has(unknownLegacyKey), false);
  assert.equal(storage.has(currentKey), false);
  assert.equal(storage.get(grabbedActionKey), 'grabbed');

  const malformedScans = [
    { version: 2, pageCount: 1, rows: ['<tr>bad</tr>'], rowData: [null] },
    {
      version: 2,
      pageCount: 1,
      rows: ['<tr>incomplete</tr>'],
      rowData: [{ torrentId: '1' }]
    },
    {
      version: 2,
      pageCount: 1,
      rows: [42],
      rowData: createFilteredScan(['<tr>valid metadata</tr>']).rowData
    }
  ];
  for (const malformed of malformedScans) {
    storage.set(currentKey, JSON.stringify(malformed));
    api.resetFilteredScanCache();
    assert.equal(api.loadFilteredScan(), null);
    assert.equal(storage.has(currentKey), false);
  }
  storage.delete(grabbedActionKey);
});

test('evicts saved scans whose row HTML is missing or has a mismatched torrent ID', () => {
  const currentKey = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const valid = createFilteredScan([createSavedTorrentRowHtml('71')]);
  valid.rowData[0].torrentId = '71';
  storage.set(currentKey, JSON.stringify(valid));
  api.resetFilteredScanCache();
  assert.equal(api.stageFilteredScanEntries(api.loadFilteredScan()).length, 1);
  assert.equal(storage.has(currentKey), true);

  const malformedScans = [
    createFilteredScan(['not a torrent row']),
    createFilteredScan([`${createSavedTorrentRowHtml('1')}${createSavedTorrentRowHtml('1')}`]),
    createFilteredScan([createSavedTorrentRowHtml('71')], {
      rowData: [{ ...valid.rowData[0], torrentId: '72' }]
    })
  ];
  for (const malformed of malformedScans) {
    storage.set(currentKey, JSON.stringify(malformed));
    api.resetFilteredScanCache();
    const loaded = api.loadFilteredScan();
    assert.ok(loaded, 'schema-valid cache should reach row HTML validation');
    assert.equal(api.stageFilteredScanEntries(loaded), null);
    assert.equal(storage.has(currentKey), false);
  }
});

test('collects adoption metadata without cloning excluded row content', () => {
  const textNode = (value) => ({ nodeType: 3, nodeValue: value });
  const elementNode = (excluded, childNodes) => ({
    nodeType: 1,
    childNodes,
    matches() {
      return excluded;
    }
  });
  const row = {
    childNodes: [
      textNode('Movie '),
      elementNode(false, [textNode('1080p '), elementNode(true, [textNode('tooltip ')])]),
      elementNode(true, [textNode('Grabbed ')]),
      textNode('FLAC')
    ]
  };

  assert.equal(api.getAdoptionRowMetadata(row), 'Movie 1080p FLAC');
});

test('decorates adoption rows once and reads only stored action values', () => {
  const headerCell = (textContent) => ({
    classList: { contains: () => false },
    textContent
  });
  const header = {
    children: [
      headerCell('Torrent'),
      headerCell('Size'),
      headerCell('Bounty'),
      headerCell('Listing Time')
    ],
    textContent: 'Torrent Size Bounty',
    appendChild(cell) {
      this.children.push(cell);
      return cell;
    },
    querySelector(selector) {
      const className = selector.slice(1);
      return (
        this.children.find((cell) =>
          String(cell.className || '')
            .split(/\s+/)
            .includes(className)
        ) || null
      );
    }
  };
  const createDecorationRow = (torrentId, title, timeCell) => {
    const row = {
      children: [headerCell(title), headerCell('2 GiB'), headerCell('600,000'), timeCell],
      childNodes: [{ nodeType: 3, nodeValue: `${title} 2 GiB 600,000` }],
      classList: { contains: (name) => name === 'zeroseed' },
      dataset: {},
      textContent: `${title} 2 GiB 600,000`,
      appendChild(cell) {
        this.children.push(cell);
        return cell;
      },
      querySelector(selector) {
        if (selector.includes('torrents.php?id=')) return { textContent: title };
        if (selector.includes('torrents.php?action=download')) {
          return {
            getAttribute() {
              return `torrents.php?action=download&id=${torrentId}`;
            }
          };
        }
        if (selector.startsWith('.')) {
          const className = selector.slice(1).split(/\s/)[0];
          return (
            this.children.find((cell) =>
              String(cell.className || '')
                .split(/\s+/)
                .includes(className)
            ) || null
          );
        }
        return null;
      }
    };
    return row;
  };
  const rows = [
    createDecorationRow('980001', 'First Movie', {
      textContent: '1 day ago',
      querySelector: () => ({
        getAttribute: (name) => (name === 'title' ? '2024-01-01 00:00:00' : null)
      })
    }),
    createDecorationRow('980002', 'Second Movie', {
      textContent: '1 year, 3 weeks ago',
      querySelector: () => null
    }),
    createDecorationRow('980003', 'Third Movie', {
      textContent: '—',
      querySelector: () => ({
        getAttribute: (name) => (name === 'title' ? '2025-08-01 00:00:00' : null)
      })
    })
  ];
  const table = {
    querySelector() {
      return header;
    },
    querySelectorAll() {
      return rows;
    }
  };
  storage.set('ant-adoption-filename-cross-seed:action:980001', 'grabbed');
  documentNodeLists.set('table', [table]);
  const listCallsBefore = gmListValuesCount;
  const actionReadsBefore = actionGetValueCount;

  const referenceTime = Date.parse('2026-09-19T12:00:00Z');
  const previousNow = nowOverride;
  nowOverride = referenceTime;
  try {
    api.decorateAdoptionRows();
  } finally {
    nowOverride = previousNow;
  }

  assert.equal(gmListValuesCount, listCallsBefore + 1);
  assert.equal(actionGetValueCount, actionReadsBefore + 1);
  assert.equal(rows[0].dataset.antAdoptionAction, 'grabbed');
  assert.equal(rows[1].dataset.antAdoptionAction, '');
  assert.equal(rows[0].dataset.antAdoptionDecorated, 'true');
  assert.equal(rows[0].dataset.antAdoptionName, 'First Movie');
  assert.equal(Number(rows[0].dataset.antAdoptionListingTime), Date.parse('2026-09-18T12:00:00Z'));
  assert.equal(rows[1].dataset.antAdoptionDecorated, 'true');
  assert.equal(Number(rows[1].dataset.antAdoptionListingTime), Date.parse('2025-08-29T12:00:00Z'));
  assert.equal(Number(rows[1].dataset.antAdoptionBountyGib), 300000);
  assert.equal(Number(rows[1].dataset.antAdoptionEstimatedRevivalBonus), 500000);
  assert.equal(
    rows[1].querySelector('.ant-adoption-estimated-orbs-gib').textContent,
    (550000).toLocaleString()
  );
  assert.equal(Number(rows[2].dataset.antAdoptionListingTime), Date.parse('2025-08-01 00:00:00'));
  const childCounts = rows.map((row) => row.children.length);

  api.decorateAdoptionRows();

  assert.equal(gmListValuesCount, listCallsBefore + 1);
  assert.equal(actionGetValueCount, actionReadsBefore + 1);
  assert.deepEqual(
    rows.map((row) => row.children.length),
    childCounts
  );

  storage.delete('ant-adoption-filename-cross-seed:action:980001');
  documentNodeLists.delete('table');
});

test('filtered-page widgets defer row counting to the single filter pass', () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1';
  const mainToolbar = {
    parentNode: {},
    insertAdjacentElement(_position, node) {
      documentNodes.set('#ant-cross-seed-progress', node);
    }
  };
  documentNodes.set('#ant-cross-seed-toolbar', mainToolbar);
  const queriesBeforeWidgets = rowQueryCount;

  api.addRunProgressDisplay();

  assert.equal(rowQueryCount, queriesBeforeWidgets);

  const bar = { max: 0, value: 0 };
  const label = { textContent: '' };
  const display = {
    dataset: { state: 'idle' },
    querySelector(selector) {
      return selector === 'progress' ? bar : label;
    }
  };
  documentNodes.set('#ant-cross-seed-progress', display);
  const status = { textContent: '' };
  documentNodes.set('#ant-adoption-filter-status', status);
  const seededRow = createRow();
  const contains = seededRow.classList.contains;
  seededRow.classList.contains = (value) => value !== 'zeroseed' && contains(value);
  filterRows = [createRow(), seededRow, createRow({ action: 'ignored' })];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideIgnoredRows: true
  });
  const queriesBeforeFilter = rowQueryCount;

  api.applyAdoptionFilters();

  assert.equal(rowQueryCount, queriesBeforeFilter + 1);
  assert.match(status.textContent, /^Showing 2 of \d+ adoption rows \(1 with zero seeders\)$/);
  assert.equal(label.textContent, 'Ready to process 1 visible zero-seed row.');

  filterRows = [];
  documentNodes.delete('#ant-adoption-filter-toolbar');
  documentNodes.delete('#ant-cross-seed-toolbar');
  documentNodes.delete('#ant-cross-seed-progress');
  documentNodes.delete('#ant-adoption-filter-status');
  context.location.href = previousHref;
});

test('maximum size filtering hides only rows larger than the configured limit', () => {
  const withinLimit = createRow({ sizeGib: 10 });
  const aboveLimit = createRow({ sizeGib: 10.01 });
  filterRows = [withinLimit, aboveLimit];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    maximumSizeGib: 10,
    hideAboveMaximumSize: true,
    hideBelowBountyThreshold: false
  });
  api.applyAdoptionFilters();
  assert.equal(withinLimit.hidden, false);
  assert.equal(aboveLimit.hidden, true);
});

test('minimum bounty filtering hides rows below but not equal to the configured amount', () => {
  const belowMinimum = createRow({ bounty: 499999 });
  const atMinimum = createRow({ bounty: 500000 });
  filterRows = [belowMinimum, atMinimum];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    minimumBounty: 500000,
    hideBelowMinimumBounty: true,
    hideBelowBountyThreshold: false
  });
  api.applyAdoptionFilters();
  assert.equal(belowMinimum.hidden, true);
  assert.equal(atMinimum.hidden, false);
});

test('show only Grabbed overrides every other row filter', () => {
  const grabbed = createRow({
    action: 'grabbed',
    bounty: 1,
    bountyPerGib: 1,
    metadata: 'VHS',
    sizeGib: 100,
    trumpable: true
  });
  const normal = createRow({ action: '' });
  filterRows = [grabbed, normal];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    minimumBounty: 999999999,
    maximumSizeGib: 1,
    excludedFormats: { Source: { mode: 'ignore', values: ['VHS'] } },
    hideBelowBountyThreshold: true,
    hideBelowMinimumBounty: true,
    hideAboveMaximumSize: true,
    hideExcludedFormats: true,
    hideGrabbedRows: true,
    showOnlyGrabbedRows: true,
    skipTrumpable: true,
    seedingFilter: 'Seeding only'
  });
  api.applyAdoptionFilters();
  assert.equal(grabbed.hidden, false);
  assert.equal(normal.hidden, true);
  assert.deepEqual([...api.getRows()], [grabbed]);
});

test('saved-scan metadata uses the same filtering rules before DOM rendering', () => {
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: true,
    hideExcludedFormats: true,
    excludedFormats: { Source: { mode: 'ignore', values: ['VHS'] } },
    minimumBountyPerGib: 200
  };
  const regexes = api.buildMediaFilterMatchers(state.excludedFormats);

  assert.equal(
    api.getAdoptionFilterResult(
      { bounty: 1000, bountyPerGib: 500, metadata: 'Movie WEB-DL', sizeGiB: 2 },
      '',
      regexes,
      state
    ).hidden,
    false
  );
  assert.equal(
    api.getAdoptionFilterResult(
      { bounty: 1000, bountyPerGib: 500, metadata: 'Movie VHS', sizeGiB: 2 },
      '',
      regexes,
      state
    ).hidden,
    true
  );
});

test('deferred saved-scan hydration selects only rows exposed by the current filters', () => {
  const entries = [
    { data: { bounty: 750000, bountyPerGib: 1000, torrentId: '1' }, html: 'visible' },
    { data: { bounty: 250000, bountyPerGib: 1000, torrentId: '2' }, html: 'low bounty' },
    { data: { bounty: 900000, bountyPerGib: 1000, torrentId: '3' }, html: 'normal' }
  ];
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideBelowMinimumBounty: true,
    hideIgnoredRows: false,
    minimumBounty: 500000
  };
  const result = api.partitionFilteredScanEntries(
    entries,
    new Map([
      ['1', 'ignored'],
      ['2', 'ignored']
    ]),
    [],
    state
  );

  assert.equal(result.visibleEntries.map((entry) => entry.data.torrentId).join(','), '1,3');
  assert.equal(result.hiddenEntries.map((entry) => entry.data.torrentId).join(','), '2');
});

test('filter lifecycle logging measures through browser presentation', () => {
  const previousConsole = context.console;
  const previousHref = context.location.href;
  const previousRequestAnimationFrame = context.requestAnimationFrame;
  const previousDebug = configValues.get('debug_logging');
  const frameCallbacks = [];
  const lifecycleMessages = [];
  context.console = {
    ...console,
    info(...args) {
      lifecycleMessages.push(args);
    }
  };
  context.location.href =
    'https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1';
  context.requestAnimationFrame = (callback) => {
    frameCallbacks.push(callback);
    return frameCallbacks.length;
  };
  configValues.set('use_cache', false);
  configValues.set('debug_logging', true);
  filterRows = [createRow()];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false
  });

  try {
    api.applyAdoptionFilters(false);
    assert.equal(frameCallbacks.length, 1);
    frameCallbacks.shift()();
    assert.equal(frameCallbacks.length, 1);
    frameCallbacks.shift()();

    const presented = lifecycleMessages.find(([message]) =>
      message.endsWith('adoption filter update presented')
    );
    assert.ok(presented);
    assert.match(presented[1].timestamp, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(typeof presented[1].durationMs, 'number');
    assert.equal(typeof presented[1].lifecycleElapsedMs, 'number');
    assert.equal(typeof presented[1].sincePreviousLogMs, 'number');
    assert.equal(typeof presented[1].sequence, 'number');
    assert.equal(presented[1].evaluatedRows, 1);
    assert.equal(presented[1].visibleRows, 1);
  } finally {
    context.console = previousConsole;
    context.location.href = previousHref;
    context.requestAnimationFrame = previousRequestAnimationFrame;
    configValues.delete('use_cache');
    if (previousDebug === undefined) configValues.delete('debug_logging');
    else configValues.set('debug_logging', previousDebug);
    api.setFilterState(null);
    filterRows = [];
  }
});

test('the page toggle hides trumpable rows and exposes them when disabled', () => {
  const normal = createRow();
  const trumpable = createRow({ trumpable: true });
  const marked = createRow();
  const query = marked.querySelector;
  marked.querySelector = (selector) => (selector === '.tl_trumpable' ? {} : query(selector));
  filterRows = [normal, trumpable, marked];
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    skipTrumpable: true
  };
  api.setFilterState(state);
  api.applyAdoptionFilters();
  assert.equal(normal.hidden, false);
  assert.equal(trumpable.hidden, true);
  assert.equal(marked.hidden, true);
  const saved = { metadata: 'WEB / Trumpable (bad audio)', trumpable: false };
  assert.equal(api.getAdoptionFilterResult(saved, '', [], state).hidden, true);
  assert.deepEqual([...api.getRows()], [normal]);

  state.skipTrumpable = false;
  api.applyAdoptionFilters();
  assert.equal(trumpable.hidden, false);
  assert.equal(api.getAdoptionFilterResult(saved, '', [], state).hidden, false);
  assert.deepEqual([...api.getRows()], [normal, trumpable, marked]);
});

test('updates the filtered-page progress display', () => {
  const bar = { max: 0, value: 0 };
  const label = { textContent: '' };
  const display = {
    dataset: {},
    querySelector(selector) {
      return selector === 'progress' ? bar : label;
    }
  };
  documentNodes.set('#ant-cross-seed-progress', display);

  api.updateRunProgress(2, 5, 'Handled 2 of 5 rows.', 'running');

  assert.equal(display.dataset.state, 'running');
  assert.equal(bar.max, 5);
  assert.equal(bar.value, 2);
  assert.equal(label.textContent, 'Handled 2 of 5 rows.');
  assert.match(source, /if \(!isFilteredAdoptionView\(\)/);
  documentNodes.delete('#ant-cross-seed-progress');
});

test('normal adoption pages get only scan, last scan, and settings controls', () => {
  const previousHref = context.location.href;
  configValues.set('scan_page_count', 2);
  configValues.set('minimum_bounty', 500);
  configValues.set('row_limit', 25);
  storage.delete('ant-adoption-filename-cross-seed:filtered-scan-v2');
  const inserted = [];
  const target = {
    nextSibling: null,
    parentNode: {
      insertBefore(node) {
        inserted.push(node);
      }
    }
  };
  documentNodes.set('.thin > h2, #content > h2, h2', target);

  context.location.href = 'https://anthelion.me/torrents.php?type=adoption&page=1';
  api.addControls();
  assert.deepEqual(
    Array.from(inserted.at(-1).children, (child) => child.textContent),
    ['Scan 2 adoption pages', 'Scan until bounty < 500', 'Open last scan', 'Settings']
  );
  const openLastScanButton = inserted.at(-1).children[2];
  documentNodes.set('#ant-adoption-open-last-scan', openLastScanButton);
  api.updateOpenLastScanButton();
  assert.equal(openLastScanButton.hidden, false);
  assert.equal(openLastScanButton.disabled, true);

  context.location.href =
    'https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1';
  api.addControls();
  assert.deepEqual(
    Array.from(inserted.at(-1).children, (child) => child.textContent),
    [
      'Scan 2 adoption pages',
      'Scan until bounty < 500',
      'Open last scan',
      'Process next 25 adoption rows',
      'Cancel row processing',
      'Settings'
    ]
  );
  assert.match(source, /if \(!filteredAdoptionView\) return;\s+decorateAdoptionRows\(\);/);

  documentNodes.delete('.thin > h2, #content > h2, h2');
  documentNodes.delete('#ant-adoption-open-last-scan');
  configValues.delete('scan_page_count');
  configValues.set('minimum_bounty', 0);
  configValues.delete('row_limit');
  context.location.href = previousHref;
});

test('an unavailable saved scan exits filtered mode before controls initialize', () => {
  const previousHref = context.location.href;
  context.location.href =
    'https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1';

  api.exitFilteredAdoptionView();

  assert.equal(new URL(context.location.href).searchParams.has('ant_adoption_filtered'), false);
  assert.match(
    source,
    /if \(filteredAdoptionView && !restoreFilteredScanRows\(\)\) \{\s+exitFilteredAdoptionView\(\);\s+filteredAdoptionView = false;/
  );
  context.location.href = previousHref;
});

test('settings refresh preserves scan locks and keeps bounty scan disabled at zero', () => {
  const fixedProgress = 'Scanning adoption page 2/4...';
  const bountyProgress = 'Scanning bounty-sorted adoption page 2/30; stopping below 500...';
  const fixedButton = { disabled: false, textContent: fixedProgress };
  const bountyButton = { disabled: false, textContent: 'Scan until bounty < 500', title: '' };
  const openLastScanButton = { disabled: false, hidden: false, title: '' };
  documentNodes.set('#ant-adoption-scan', fixedButton);
  documentNodes.set('#ant-adoption-scan-bounty', bountyButton);
  documentNodes.set('#ant-adoption-open-last-scan', openLastScanButton);
  configValues.set('scan_page_count', 4);
  configValues.set('minimum_bounty', 500);
  api.saveFilteredScan(createFilteredScan(['<tr>saved scan</tr>']));

  api.setAdoptionScanRunning(true);
  api.refreshAdoptionViewFromSettings();
  assert.equal(fixedButton.disabled, true);
  assert.equal(bountyButton.disabled, true);
  assert.equal(openLastScanButton.disabled, true);
  assert.equal(openLastScanButton.title, 'Wait for the current scan to finish');
  assert.equal(fixedButton.textContent, fixedProgress);

  bountyButton.textContent = bountyProgress;
  api.refreshAdoptionViewFromSettings();
  assert.equal(bountyButton.textContent, bountyProgress);

  api.setAdoptionScanRunning(false);
  configValues.set('minimum_bounty', 0);
  api.refreshAdoptionViewFromSettings();
  assert.equal(fixedButton.disabled, false);
  assert.equal(fixedButton.textContent, 'Scan 4 adoption pages');
  assert.equal(bountyButton.disabled, true);
  assert.equal(bountyButton.textContent, 'Scan until minimum bounty');
  assert.equal(openLastScanButton.disabled, false);

  documentNodes.delete('#ant-adoption-scan');
  documentNodes.delete('#ant-adoption-scan-bounty');
  documentNodes.delete('#ant-adoption-open-last-scan');
  configValues.delete('scan_page_count');
});

test('a triggered scan stays on the current page and locks Open last scan until complete', async () => {
  const fixedButton = { disabled: false, textContent: '' };
  const bountyButton = { disabled: false, textContent: '', title: '' };
  const openLastScanButton = { disabled: false, hidden: false, title: '' };
  documentNodes.set('#ant-adoption-scan', fixedButton);
  documentNodes.set('#ant-adoption-scan-bounty', bountyButton);
  documentNodes.set('#ant-adoption-open-last-scan', openLastScanButton);
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 1);
  configValues.set('minimum_bounty', 500);
  api.saveFilteredScan(createFilteredScan(['<tr>previous scan</tr>']));
  let openCalls = 0;
  context.window = {
    open() {
      openCalls += 1;
    }
  };
  requestResponses = [
    {
      status: 200,
      responseText: createAdoptionApiResponse([{ id: '901', title: 'Current Scan' }]),
      beforeResponse() {
        assert.equal(fixedButton.disabled, true);
        assert.equal(bountyButton.disabled, true);
        assert.equal(openLastScanButton.disabled, true);
        assert.equal(openLastScanButton.title, 'Wait for the current scan to finish');
        api.openLastFilteredScan();
        assert.equal(openCalls, 0);
      }
    }
  ];

  try {
    await api.startAdoptionScan(fixedButton);

    assert.equal(openCalls, 0);
    assert.equal(fixedButton.disabled, false);
    assert.equal(fixedButton.textContent, 'Scan 1 adoption pages');
    assert.equal(bountyButton.disabled, false);
    assert.equal(openLastScanButton.disabled, false);
    assert.deepEqual(
      Array.from(api.loadFilteredScan().rowData, (entry) => entry.torrentId),
      ['901']
    );
    assert.equal(api.stageFilteredScanEntries(api.loadFilteredScan()).length, 1);
    api.openLastFilteredScan();
    assert.equal(
      openCalls,
      1,
      'the filtered page should open only after an explicit button action'
    );
  } finally {
    delete context.window;
    documentNodes.delete('#ant-adoption-scan');
    documentNodes.delete('#ant-adoption-scan-bounty');
    documentNodes.delete('#ant-adoption-open-last-scan');
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
    configValues.set('minimum_bounty', 0);
  }
});

test('the per-row processing button checks only the clicked torrent', async () => {
  const previousRows = filterRows;
  const previousResponses = requestResponses;
  const first = createBatchRow('98732');
  const selected = createBatchRow('98733');
  const runButton = { disabled: false, textContent: 'Search adoption rows' };
  const bar = { max: 0, value: 0 };
  const label = { textContent: '' };
  const display = {
    dataset: {},
    querySelector: (selector) => (selector === 'progress' ? bar : label)
  };
  const processingButtons = [first, selected].map((row) => {
    row.appendChild(api.createActionCell(row, row.dataset.antAdoptionTorrentId, ''));
    return findDescendantByClass(row, 'ant-cross-seed-process-row');
  });
  const [firstButton, selectedButton] = processingButtons;
  const processingSelector = '.ant-cross-seed-rescan-metadata, .ant-cross-seed-process-row';
  try {
    assert.ok(firstButton && selectedButton, 'both rows offer a processing button');
    documentNodes.set('#ant-cross-seed-run', runButton);
    documentNodes.set('#ant-cross-seed-progress', display);
    documentNodeLists.set(processingSelector, processingButtons);
    filterRows = [first, selected];
    requestResponses = [];
    queueAntTorrentPage('98733', { adoptable: false });
    const requestStart = requestedUrls.length;

    const processing = selectedButton.listeners.click();
    assert.equal(runButton.disabled, true);
    assert.equal(firstButton.disabled, true);
    assert.equal(selectedButton.disabled, true);
    await firstButton.listeners.click();
    await api.run();
    await processing;

    const requests = requestedUrls.slice(requestStart);
    assert.deepEqual(
      requests.map((url) => new URL(url).searchParams.get('torrentid')),
      ['98733']
    );
    assert.equal(api.getTorrentAction('98733'), 'already-adopted');
    assert.equal(findDescendantByClass(first, 'ant-cross-seed-state'), null);
    assert.equal(bar.value, 1);
    assert.equal(bar.max, 1);
    assert.equal(selectedButton.disabled, false);
    assert.equal(runButton.disabled, false);
    assert.equal(runButton.textContent, 'Search adoption rows');

    await selectedButton.listeners.click();
    assert.equal(
      requestedUrls.length,
      requestStart + 1,
      'saved skips still apply to a selected row'
    );
    assert.equal(label.textContent, 'This row is skipped or already cached.');
    assert.equal(runButton.textContent, 'Search adoption rows');
  } finally {
    api.setTorrentAction('98733', '');
    documentNodes.delete('#ant-cross-seed-run');
    documentNodes.delete('#ant-cross-seed-progress');
    documentNodeLists.delete(processingSelector);
    filterRows = previousRows;
    requestResponses = previousResponses;
  }
});

test('cancelling a selected row stops new requests and keeps accepted submissions', async () => {
  const oldConfig = new Map(configValues);
  const previousResponses = requestResponses;
  const cancel = () => assert.equal(api.requestRowProcessingCancellation(), true);
  api.stopquiAddPolling();
  api.clearquiAddJobs();
  configValues.set('tracker_scope', 'BHD');
  configValues.set('bhd', true);
  configValues.set('bhd_api', 'fixture');
  configValues.set('bhd_rss', 'fixture');
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'fixture');
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('qui_auto_add_min_seeders', 1);
  configValues.set('use_cache', true);
  api.cacheSet(
    api.iconCacheKey('BHD', 'https://beyond-hd.me/favicon.ico'),
    'data:image/png;base64,aWNvbg=='
  );

  try {
    const stages = ['qui lookup', 'tracker lookup', 'rejected add', 'accepted add'];
    for (const [index, stage] of stages.entries()) {
      const id = String(98813 + index);
      const filename = `Cancel${id}.mkv`;
      const downloadUrl = `https://beyond-hd.me/torrents/download/${id}`;
      const row = createBatchRow(id);
      const cell = api.createActionCell(row, id, '');
      row.appendChild(cell);
      const button = findDescendantByClass(cell, 'ant-cross-seed-process-row');
      if (stage === 'tracker lookup') {
        configValues.set('bhd_api', '');
        requestResponses = [{ status: 200, responseText: '[]' }];
        queueAntTorrentPage(id, { files: [filename] });
        await button.listeners.click();
        configValues.set('bhd_api', 'fixture');
      }
      let overlappingPoll;
      requestResponses = [
        {
          status: 200,
          responseText: '[]',
          beforeResponse: stage === 'qui lookup' ? cancel : undefined
        },
        {
          status: 200,
          responseText: JSON.stringify({
            results: [
              {
                name: `Cancel${id}`,
                seeders: 25,
                download_url: downloadUrl
              }
            ]
          }),
          beforeResponse: stage === 'tracker lookup' ? cancel : undefined
        },
        { status: 200, responseText: '[]' },
        {
          status: stage === 'accepted add' ? 200 : 404,
          beforeResponse: stage.endsWith(' add')
            ? () => {
                if (stage === 'rejected add') overlappingPoll = api.pollquiAddJobs();
                cancel();
              }
            : undefined
        },
        ...Array.from({ length: 3 }, () => ({ status: 200, responseText: '[]' }))
      ];
      if (stage === 'tracker lookup') requestResponses.shift();
      queueAntTorrentPage(id, { files: [filename] });
      const requestStart = requestedOptions.length;

      await button.listeners.click();
      await overlappingPoll;
      await new Promise(setImmediate);

      const requests = requestedOptions.slice(requestStart);
      const adds = requests.filter(({ url }) => url.includes('/torrents/add'));
      assert.equal(adds.length, stage.endsWith(' add') ? 1 : 0, stage);
      if (stage === 'qui lookup') assert.equal(requests.length, 2, stage);
      const job = api.getquiAddJob(`${filename}:BHD:${downloadUrl}`);
      const state = findDescendantByClass(row, 'ant-cross-seed-state').textContent;
      if (stage === 'accepted add') {
        assert.equal(job?.error, '');
        assert.equal(state, '1 match');
      } else {
        assert.equal(job, undefined, stage);
        assert.match(state, /cancelled/, stage);
      }
      if (stage === 'tracker lookup') {
        const bhd = api.getTrackerDefinitions().find((tracker) => tracker.site === 'BHD');
        assert.equal(
          api.collectBatchRows([row], [bhd], 1).batch.length,
          1,
          'cancelled row can retry'
        );
      }
    }
  } finally {
    requestResponses = previousResponses;
    api.clearquiAddJobs();
    api.stopquiAddPolling();
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('row cancellation stops retries, later rows, and an active delay', async () => {
  const runButton = { disabled: false, textContent: '' };
  const cancelButton = { disabled: true, textContent: '' };
  const bar = { max: 0, value: 0 };
  const label = { textContent: '' };
  const display = {
    dataset: {},
    querySelector(selector) {
      return selector === 'progress' ? bar : label;
    }
  };
  documentNodes.set('#ant-cross-seed-run', runButton);
  documentNodes.set('#ant-cross-seed-cancel', cancelButton);
  documentNodes.set('#ant-cross-seed-progress', display);
  context.__collectBatchRowsTestOverride = () => ({
    batch: [{ row: {} }, { row: {} }],
    stats: { eligibleTotal: 2 }
  });
  configValues.set('row_delay_seconds', 30);

  let processCalls = 0;
  let rejectRequest;
  context.__processRowTestOverride = () => {
    processCalls += 1;
    return new Promise((_resolve, reject) => {
      rejectRequest = reject;
    });
  };
  const inFlightRun = api.run();
  await Promise.resolve();
  assert.equal(processCalls, 1);
  assert.equal(api.requestRowProcessingCancellation(), true);
  rejectRequest(new Error('cancelled request settled'));
  await inFlightRun;
  assert.equal(processCalls, 1, 'cancelled failure must not retry or process the next row');
  assert.equal(runButton.disabled, false);
  assert.equal(cancelButton.disabled, true);
  assert.equal(cancelButton.textContent, 'Cancel row processing');
  assert.equal(display.dataset.state, 'cancelled');

  scheduledTimeouts.length = 0;
  processCalls = 0;
  context.__processRowTestOverride = async () => {
    processCalls += 1;
  };
  const delayedRun = api.run();
  for (let attempt = 0; attempt < 5 && scheduledTimeouts.length === 0; attempt += 1) {
    await Promise.resolve();
  }
  assert.equal(processCalls, 1);
  assert.equal(scheduledTimeouts.length, 1);
  assert.equal(api.requestRowProcessingCancellation(), true);
  scheduledTimeouts.shift().callback();
  await delayedRun;
  assert.equal(processCalls, 1, 'cancelling the delay must prevent the next row');
  assert.equal(runButton.disabled, false);
  assert.equal(cancelButton.disabled, true);
  assert.equal(display.dataset.state, 'cancelled');

  delete context.__collectBatchRowsTestOverride;
  delete context.__processRowTestOverride;

  const previousRows = filterRows;
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    showOnlyGrabbedRows: false
  });
  try {
    for (const status of [200, 503]) {
      const id = String(98720 + status);
      const row = createBatchRow(id);
      filterRows = [row];
      requestResponses = [];
      queueAntTorrentPage(id);
      requestResponses[0].status = status;
      requestResponses[0].beforeResponse = () => {
        assert.equal(api.requestRowProcessingCancellation(), true);
      };
      const requestStart = requestedUrls.length;
      await api.run();
      assert.equal(requestedUrls.length, requestStart + 1);
      assert.equal(display.dataset.state, 'cancelled');
      assert.match(label.textContent, /Cancelled after 0 of 1/);
      assert.match(
        findDescendantByClass(row, 'ant-cross-seed-state').textContent,
        /ready to check/
      );
      assert.equal(api.getTorrentAction(id), '');
    }

    const row = createBatchRow('98731');
    filterRows = [row];
    requestResponses = [{ status: 503, responseText: 'unavailable' }];
    const retryTimer = scheduledTimeouts.length;
    const retries = api.run();
    for (let attempt = 0; attempt < 30 && scheduledTimeouts.length === retryTimer; attempt++) {
      await Promise.resolve();
    }
    assert.equal(scheduledTimeouts.length, retryTimer + 1);
    assert.match(findDescendantByClass(row, 'ant-cross-seed-state').textContent, /retrying/);
    assert.equal(api.requestRowProcessingCancellation(), true);
    await scheduledTimeouts[retryTimer].callback();
    await retries;
    assert.match(label.textContent, /Cancelled after 0 of 1/);
    assert.match(findDescendantByClass(row, 'ant-cross-seed-state').textContent, /ready to check/);
  } finally {
    filterRows = previousRows;
    api.setFilterState(null);
  }

  configValues.delete('row_delay_seconds');
  documentNodes.delete('#ant-cross-seed-run');
  documentNodes.delete('#ant-cross-seed-cancel');
  documentNodes.delete('#ant-cross-seed-progress');
});

test('bounty sorting parses each row once and reorders the table in one append', () => {
  const low = createRow({ bountyPerGib: 100 });
  const high = createRow({ bountyPerGib: 300 });
  const missing = createRow({ bountyPerGib: Number.NaN });
  let appendCalls = 0;
  let appended = [];
  const body = {
    append(...rows) {
      appendCalls += 1;
      appended = rows;
    }
  };
  const table = {
    querySelectorAll() {
      return [low, missing, high];
    },
    tBodies: [body]
  };

  api.sortAdoptionRowsByBounty(table, 'DESC');

  assert.equal(appendCalls, 1);
  assert.deepEqual(appended, [high, low, missing]);
});

test('configurable sorting supports field, direction, and restoring scan order', () => {
  const first = createRow({ bounty: 300, sizeGib: 3 });
  const second = createRow({ bounty: 100, sizeGib: 1 });
  const third = createRow({ bounty: 200, sizeGib: 2 });
  first.dataset.antAdoptionOriginalIndex = '0';
  second.dataset.antAdoptionOriginalIndex = '1';
  third.dataset.antAdoptionOriginalIndex = '2';
  let rows = [first, second, third];
  const body = {
    append(...values) {
      rows = values;
    }
  };
  const table = {
    querySelectorAll() {
      return rows;
    },
    tBodies: [body]
  };

  api.sortAdoptionRows(table, 'Bounty', 'Ascending');
  assert.deepEqual(rows, [second, third, first]);
  api.sortAdoptionRows(table, 'Size', 'Descending');
  assert.deepEqual(rows, [first, third, second]);
  api.sortAdoptionRows(table, 'Scan order', 'Descending');
  assert.deepEqual(rows, [first, second, third]);
});

test('page load restores action rows and opt-in seeded rows without lookup requests', () => {
  configValues.set('use_cache', true);
  configValues.set('load_cache_status_on_page_load', false);
  const normal = createRestorableRow('901', '', { seeding: true });
  normal.classList.contains = () => false;
  const grabbed = createRestorableRow('902', 'grabbed');
  grabbed.hidden = false;
  filterRows = [normal, grabbed];
  const trackerMatch = {
    downloadUrl: 'https://passthepopcorn.me/torrents.php?action=download&id=1',
    title: 'Cached release',
    detailsUrl: 'https://passthepopcorn.me/torrents.php?id=1',
    downloadUrl: '',
    seeders: 4,
    site: 'PTP',
    title: 'Example'
  };
  api.cacheSet(
    api.iconCacheKey('PTP', 'https://passthepopcorn.me/favicon.ico'),
    'data:image/png;base64,aWNvbg=='
  );
  api.cacheRowProcessingData(
    '901',
    'Normal.mkv',
    [{ site: 'PTP' }],
    [{ name: 'Normal.mkv', savePath: 'D:\\Media' }],
    [trackerMatch],
    '1 match',
    'done'
  );
  api.cacheRowProcessingData(
    '902',
    'Grabbed.mkv',
    [{ site: 'PTP' }],
    [{ name: 'Grabbed.mkv', savePath: 'D:\\Media' }],
    [trackerMatch],
    '1 match',
    'done'
  );

  const requestCount = requestedUrls.length;
  api.loadCachedRowStatusesOnPageLoad();

  assert.equal(findDescendantByClass(normal, 'ant-cross-seed-state'), null);
  assert.equal(findDescendantByClass(grabbed, 'ant-cross-seed-state').textContent, '1 match');
  assert.ok(findDescendantByClass(grabbed, 'ant-cross-seed-qui-title'));
  assert.ok(findDescendantByClass(grabbed, 'ant-cross-seed-match'));
  assert.equal(requestedUrls.length, requestCount);

  configValues.set('load_cache_status_on_page_load', true);
  api.loadCachedRowStatusesOnPageLoad();
  assert.equal(findDescendantByClass(normal, 'ant-cross-seed-state').textContent, '1 match');
  assert.ok(findDescendantByClass(normal, 'ant-cross-seed-qui-title'));
  assert.ok(findDescendantByClass(normal, 'ant-cross-seed-match'));
  assert.equal(requestedUrls.length, requestCount);

  configValues.delete('load_cache_status_on_page_load');
  filterRows = [];
});

test('filter transitions enqueue cached UI restoration for each newly visible row', async () => {
  configValues.set('use_cache', true);
  configValues.set('load_cache_status_on_page_load', false);
  const firstGrabbed = createRestorableRow('1902', 'grabbed', { bounty: 100 });
  const secondGrabbed = createRestorableRow('1903', 'grabbed', { bounty: 200 });
  api.cacheRowProcessingData('1902', 'FirstGrabbed.mkv', [], [], [], 'first cached', 'done');
  api.cacheRowProcessingData('1903', 'SecondGrabbed.mkv', [], [], [], 'second cached', 'done');
  filterRows = [firstGrabbed, secondGrabbed];
  const filterState = {
    ...api.getDefaultAdoptionFilterState(),
    hideAboveMaximumSize: false,
    hideBelowBountyThreshold: false,
    hideBelowMinimumBounty: true,
    hideExcludedFormats: false,
    hideGrabbedRows: false,
    hideIgnoredRows: false,
    maximumSizeGib: 0,
    minimumBounty: 300,
    minimumBountyPerGib: 0,
    seedingFilter: 'All rows',
    showOnlyGrabbedRows: false,
    skipTrumpable: false
  };
  api.setFilterState(filterState);
  api.applyAdoptionFilters(false);
  assert.equal(firstGrabbed.hidden, true);
  assert.equal(secondGrabbed.hidden, true);

  filterState.minimumBounty = 150;
  let timerStart = scheduledTimeouts.length;
  api.applyAdoptionFilters(false);
  let restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(secondGrabbed, 'ant-cross-seed-state').textContent,
    'second cached'
  );
  assert.equal(findDescendantByClass(firstGrabbed, 'ant-cross-seed-state'), null);

  filterState.minimumBounty = 0;
  timerStart = scheduledTimeouts.length;
  api.applyAdoptionFilters(false);
  restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(firstGrabbed, 'ant-cross-seed-state').textContent,
    'first cached'
  );

  const actionTransition = createRestorableRow('1906');
  api.cacheRowProcessingData(
    '1906',
    'ActionTransition.mkv',
    [],
    [],
    [],
    'action transition cached',
    'done'
  );
  filterRows = [actionTransition];
  api.applyAdoptionFilters(false);
  assert.equal(findDescendantByClass(actionTransition, 'ant-cross-seed-state'), null);
  timerStart = scheduledTimeouts.length;
  api.markAdoptionRowGrabbed(actionTransition);
  restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(actionTransition, 'ant-cross-seed-state').textContent,
    'action transition cached'
  );

  const settingsTransition = createRestorableRow('1907');
  api.cacheRowProcessingData(
    '1907',
    'SettingsTransition.mkv',
    [],
    [],
    [],
    'settings transition cached',
    'done'
  );
  filterRows = [settingsTransition];
  configValues.set('load_cache_status_on_page_load', false);
  api.applyAdoptionFilters(false);
  assert.equal(findDescendantByClass(settingsTransition, 'ant-cross-seed-state'), null);
  configValues.set('load_cache_status_on_page_load', true);
  timerStart = scheduledTimeouts.length;
  api.applyAdoptionFilters(false);
  restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(settingsTransition, 'ant-cross-seed-state').textContent,
    'settings transition cached'
  );

  const firstNormal = createRestorableRow('1904', '', { bounty: 100 });
  const secondNormal = createRestorableRow('1905', '', { bounty: 200 });
  api.cacheRowProcessingData('1904', 'FirstNormal.mkv', [], [], [], 'first normal cached', 'done');
  api.cacheRowProcessingData(
    '1905',
    'SecondNormal.mkv',
    [],
    [],
    [],
    'second normal cached',
    'done'
  );
  filterRows = [firstNormal, secondNormal];
  filterState.minimumBounty = 300;
  api.applyAdoptionFilters(false);

  filterState.minimumBounty = 150;
  timerStart = scheduledTimeouts.length;
  api.applyAdoptionFilters(false);
  restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(secondNormal, 'ant-cross-seed-state').textContent,
    'second normal cached'
  );
  assert.equal(findDescendantByClass(firstNormal, 'ant-cross-seed-state'), null);

  filterState.minimumBounty = 0;
  timerStart = scheduledTimeouts.length;
  api.applyAdoptionFilters(false);
  restoration = api.getCachedRowStatusRestoreQueue();
  await flushScheduledPromise(restoration, timerStart);
  assert.equal(
    findDescendantByClass(firstNormal, 'ant-cross-seed-state').textContent,
    'first normal cached'
  );

  configValues.delete('load_cache_status_on_page_load');
  api.setFilterState(null);
  filterRows = [];
});

test('deferred cache restoration uses one pass without timer-throttled chunks', async () => {
  const previousHref = context.location.href;
  context.location.href = 'https://anthelion.me/torrents.php?type=adoption';
  configValues.set('use_cache', true);
  configValues.set('load_cache_status_on_page_load', false);
  const rows = Array.from({ length: 41 }, (_, index) => {
    const torrentId = String(2000 + index);
    const row = createRestorableRow(torrentId, 'grabbed');
    row.hidden = false;
    api.cacheRowProcessingData(
      torrentId,
      `Chunk${index}.mkv`,
      [],
      [],
      [],
      `cached ${index}`,
      'done'
    );
    return row;
  });
  filterRows = rows;

  const timerStart = scheduledTimeouts.length;
  await api.scheduleCachedRowStatusesOnPageLoad();
  assert.equal(scheduledTimeouts.length, timerStart);
  assert.equal(rows[0].dataset.antCrossSeedPageCacheChecked, 'true');
  assert.equal(rows[40].dataset.antCrossSeedPageCacheChecked, 'true');
  assert.equal(findDescendantByClass(rows[40], 'ant-cross-seed-state').textContent, 'cached 40');

  configValues.delete('load_cache_status_on_page_load');
  filterRows = [];
  context.location.href = previousHref;
});

test('fetches tracker icons as blobs, stores Base64, and reuses the persistent cache', async () => {
  configValues.set('use_cache', true);
  const iconUrl = 'https://icons.example/favicon.ico';
  const dataUrl = 'data:image/png;base64,aWNvbg==';
  const key = api.iconCacheKey('TEST', iconUrl);
  api.cacheDelete(key);
  requestedOptions.length = 0;
  requestResponses = [
    { status: 200, response: new TestBlob([], { dataUrl, type: 'image/png' }), responseText: '' }
  ];

  assert.equal(await api.ensureIconDataUrl('TEST', iconUrl), dataUrl);
  assert.equal(requestedOptions.length, 1);
  assert.equal(requestedOptions[0].responseType, 'blob');
  assert.equal(api.getCachedIconDataUrl('TEST', iconUrl), dataUrl);

  assert.equal(await api.ensureIconDataUrl('TEST', iconUrl), dataUrl);
  assert.equal(requestedOptions.length, 1, 'cached icon must not be fetched again');
});

test('uncached match icons never assign a remote image source to the page', async () => {
  configValues.set('use_cache', true);
  const torrentId = '19810';
  const iconUrl = 'https://aura4k.net/favicon.ico';
  const dataUrl = 'data:image/png;base64,dW5jYWNoZWQ=';
  const match = {
    detailsUrl: 'https://aura4k.net/torrents/1',
    downloadUrl: 'https://aura4k.net/download/1',
    seeders: 1,
    site: 'A4K',
    title: 'Uncached icon match'
  };
  api.cacheDelete(api.iconCacheKey(match.site, iconUrl));
  api.cacheRowProcessingData(
    torrentId,
    'UncachedIcon.mkv',
    [{ site: match.site }],
    [],
    [match],
    '1 match',
    'done'
  );
  requestResponses = [
    { status: 200, response: new TestBlob([], { dataUrl, type: 'image/png' }), responseText: '' }
  ];
  const row = createRestorableRow(torrentId, 'grabbed');
  row.hidden = false;

  api.restoreCachedRowStatuses([row]);
  const icon = findDescendantByClass(row, 'ant-cross-seed-icon');
  assert.equal(icon.hidden, true);
  assert.doesNotMatch(String(icon.src || ''), /^https?:/);
  for (let attempt = 0; attempt < 8 && icon.src !== dataUrl; attempt += 1) {
    await Promise.resolve();
  }
  assert.equal(icon.src, dataUrl);
  assert.equal(icon.hidden, false);
});

test('the cross-seed run receives only currently visible zero-seed rows', () => {
  const visible = createRow();
  const hidden = createRow();
  hidden.hidden = true;
  filterRows = [visible, hidden];
  assert.deepEqual([...api.getRows()], [visible]);
});

test('adoption page scans have a hard limit of 30 pages', () => {
  configValues.set('scan_page_count', 99);
  assert.equal(api.getScanPageCount(), 30);
  assert.equal(context.GM_config.definition.fields.scan_page_count.max, 30);
  configValues.delete('scan_page_count');
});

test('a saved scan filters by estimated Orbs/GiB only when the bonus is enabled', async () => {
  const savedScanKey = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const previousScan = storage.get(savedScanKey);
  const previousPages = configValues.get('scan_page_count');
  const previousNow = nowOverride;
  const reference = Date.parse('2026-10-02T00:00:00.000Z');
  const daysAgo = (days) => new Date(reference - days * 86400000).toISOString();
  nowOverride = reference;
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 1);
  const batches = [
    { id: '98801', listedAt: daysAgo(365), lastactivity: daysAgo(29) },
    { id: '98802', listedAt: daysAgo(5), lastactivity: daysAgo(30), size: 2 * 1024 ** 3 },
    { id: '98803', listedAt: daysAgo(1), lastactivity: daysAgo(350), size: 20 * 1024 ** 3 },
    { id: '98804', listedAt: daysAgo(365), lastactivity: daysAgo(365), seeders: 1 },
    { id: '98805', listedAt: daysAgo(365), bounty: 20000 }
  ];
  requestResponses = [{ status: 200, responseText: createAdoptionApiResponse(batches) }];
  try {
    await runAdoptionScan(null);
    api.resetFilteredScanCache();
    const scan = api.loadFilteredScan();
    assert.deepEqual(
      Array.from(scan.rowData, (row) => row.estimatedRevivalBonus),
      [0, 62500, 250000, 0, null]
    );
    assert.ok(
      scan.rows[0].includes(daysAgo(365)),
      'Listing Time HTML still uses listedAt independently of lastactivity'
    );
    const entries = api.stageFilteredScanEntries(scan);
    const state = {
      ...api.getDefaultAdoptionFilterState(),
      minimumBountyPerGib: 20000,
      hideBelowBountyThreshold: true,
      hideBelowMinimumBounty: false,
      hideAboveMaximumSize: false,
      seedingFilter: 'All rows'
    };
    const actions = new Map();
    assert.equal(
      api.partitionFilteredScanEntries(entries, actions, [], state).visibleEntries.length,
      0
    );
    state.useEstimatedOrbsPerGib = true;
    const { visibleEntries, hiddenEntries } = api.partitionFilteredScanEntries(
      entries,
      actions,
      [],
      state
    );
    assert.deepEqual(
      Array.from(visibleEntries, ({ data }) => data.torrentId),
      ['98802', '98805'],
      'the base-rate fallback qualifies at the combined minimum'
    );
    assert.deepEqual(
      Array.from(hiddenEntries, ({ data }) => data.torrentId),
      ['98801', '98803', '98804']
    );
    state.minimumBountyPerGib = 31750;
    assert.deepEqual(
      Array.from(
        api.partitionFilteredScanEntries(entries, actions, [], state).visibleEntries,
        ({ data }) => data.torrentId
      ),
      ['98802'],
      'the estimated rate qualifies at the combined minimum'
    );
  } finally {
    nowOverride = previousNow;
    configValues.delete('ant_api_key');
    if (previousScan === undefined) storage.delete(savedScanKey);
    else storage.set(savedScanKey, previousScan);
    if (previousPages === undefined) configValues.delete('scan_page_count');
    else configValues.set('scan_page_count', previousPages);
    api.resetFilteredScanCache();
  }
});

test('API scans parse valid lastactivity formats and treat null as unseen since July 2025, and leave missing or malformed activity unknown', async () => {
  const savedScanKey = 'ant-adoption-filename-cross-seed:filtered-scan-v2';
  const previousScan = storage.get(savedScanKey);
  const previousPages = configValues.get('scan_page_count');
  const previousNow = nowOverride;
  const reference = Date.parse('2026-10-02T00:00:00.000Z');
  const oldListedAt = '2025-01-01T00:00:00.000Z';
  nowOverride = reference;
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 1);
  const invalidActivities = [
    undefined,
    '',
    0,
    '0',
    '0000-00-00 00:00:00',
    '1970-01-01T00:00:00Z',
    '2026-02-29 00:00:00',
    'NULL',
    'Never',
    '2025',
    'not-a-date'
  ];
  const validBatches = [
    { id: '98810', listedAt: oldListedAt, lastactivity: '2026-09-02T02:00:00+0200' }, // exact 30d UTC
    { id: '98811', listedAt: oldListedAt, lastactivity: '2026-09-02 00:00:00' }, // bare MySQL UTC exact 30d
    {
      id: '98812',
      listedAt: oldListedAt,
      lastactivity: Math.floor(Date.parse('2026-04-05T00:00:00Z') / 1000)
    }, // Unix seconds (180d)
    {
      id: '98813',
      listedAt: oldListedAt,
      lastactivity: String(Math.floor(Date.parse('2025-10-02T00:00:00Z') / 1000))
    }, // Unix seconds string (365d)
    { id: '98814', listedAt: oldListedAt, lastActivity: '2026-07-04T00:00:00Z' }, // camelCase (90d)
    { id: '98815', listedAt: oldListedAt, lastactivity: '90 days ago' }, // relative string
    { id: '98816', listedAt: oldListedAt, lastactivity: '2026-10-02T00:02:00Z' }, // minor future skew -> 0
    { id: '98817', listedAt: oldListedAt, lastactivity: null, youSeed: true }, // seeded -> 0 even if missing
    { id: '98830', listedAt: reference, lastactivity: null }, // unseen since July 2025 -> 365d minimum
    { id: '98831', listedAt: reference, lastActivity: null } // camelCase null
  ];
  const batches = [
    ...validBatches,
    ...invalidActivities.map((lastactivity, index) => ({
      id: String(98818 + index),
      listedAt: oldListedAt,
      lastactivity
    }))
  ];
  requestResponses = [{ status: 200, responseText: createAdoptionApiResponse(batches) }];
  try {
    await runAdoptionScan(null);
    api.resetFilteredScanCache();
    const scan = api.loadFilteredScan();
    assert.deepEqual(
      Array.from(scan.rowData, (row) => row.estimatedRevivalBonus),
      [
        62500,
        62500,
        250000,
        500000,
        125000,
        125000,
        0,
        0,
        500000,
        500000,
        ...Array(invalidActivities.length).fill(null)
      ]
    );
    assert.deepEqual(
      Array.from(scan.rows.entries())
        .filter(([, html]) =>
          html.includes('No seed seen since tracker records began in July 2025')
        )
        .map(([index]) => index),
      [8, 9],
      'only unseeded rows with explicit null activity explain the unknown last-seen date'
    );
    // Re-running legacy metadata restoration with a table must keep null bonuses unknown rather than deriving from listedAt.
    const entries = api.stageFilteredScanEntries(scan);
    const mockTable = { querySelector: () => ({ children: [] }) };
    assert.equal(api.restoreSavedScanMetadata(scan, entries, mockTable, reference), true);
    assert.equal(scan.rowData[10].estimatedRevivalBonus, null);
  } finally {
    nowOverride = previousNow;
    configValues.delete('ant_api_key');
    if (previousScan === undefined) storage.delete(savedScanKey);
    else storage.set(savedScanKey, previousScan);
    if (previousPages === undefined) configValues.delete('scan_page_count');
    else configValues.set('scan_page_count', previousPages);
    api.resetFilteredScanCache();
  }
});

test('ANT API scans use X-API-Key over page session fetch while torrent metadata reads fresh HTML', async () => {
  const previousRequest = context.GM_xmlhttpRequest;
  const previousHref = context.location.href;
  const requestStart = pageRequests.length;
  let backgroundRequests = 0;
  context.GM_xmlhttpRequest = (options) => {
    backgroundRequests += 1;
    queueMicrotask(() =>
      options.onload({ status: 403, responseText: 'blocked extension request' })
    );
  };
  context.location.href = 'https://anthelion.me/torrents.php?type=adoption';
  configValues.set('ant_api_key', 'secret-ant-search-key');
  configValues.set('scan_page_count', 1);
  configValues.set('use_cache', false);
  api.resetPageAntDownloadAuth();
  const detailHtml =
    'session-ant-metadata <a href="torrents.php?action=download&amp;id=98411&amp;authkey=auth123&amp;torrent_pass=pass456">DL</a>';
  parsedDocuments.set(detailHtml, {
    querySelectorAll: () => [{ textContent: 'Session.mkv' }],
    querySelector: () => null
  });
  requestResponses = [
    {
      status: 200,
      responseText: createAdoptionApiResponse([
        {
          id: '98411',
          groupId: '741',
          link: 'https://anthelion.me/api.php?action=download&id=98411&api_key=secret-ant-search-key'
        }
      ])
    },
    {
      status: 200,
      responseText: detailHtml
    }
  ];
  try {
    await runAdoptionScan(null);
    const scan = api.loadFilteredScan();
    assert.deepEqual(
      Array.from(scan.rowData, (entry) => entry.torrentId),
      ['98411']
    );
    assert.equal(scan.rows[0].includes('secret-ant-search-key'), false);
    assert.equal(scan.sourceUrl.includes('secret-ant-search-key'), false);

    const metadata = await api.getAntMetadata('98411', '741');
    assert.equal(metadata.filename, 'Session.mkv');
    assert.equal(backgroundRequests, 0);
    const requests = pageRequests.slice(requestStart);
    assert.equal(requests.length, 2);

    const apiUrl = new URL(requests[0].url);
    assert.equal(apiUrl.origin + apiUrl.pathname, 'https://anthelion.me/api.php');
    assert.equal(apiUrl.searchParams.get('action'), 'search');
    assert.equal(apiUrl.searchParams.get('t'), 'adoption');
    assert.equal(apiUrl.searchParams.get('o'), 'json');
    assert.equal(apiUrl.searchParams.get('order'), 'bounty');
    assert.equal(apiUrl.searchParams.get('way'), 'desc');
    assert.equal(apiUrl.searchParams.get('limit'), '100');
    assert.equal(apiUrl.searchParams.get('offset'), '0');
    assert.equal(apiUrl.searchParams.has('api_key'), false);
    assert.equal(apiUrl.searchParams.has('apikey'), false);
    assert.equal(requests[0].headers['X-API-Key'], 'secret-ant-search-key');
    assert.match(requests[1].url, /id=741&torrentid=98411/);

    const downloadRow = createRestorableRow('98411');
    const resolvedDownloadUrl = api.getRowDownloadUrl(downloadRow);
    assert.equal(
      resolvedDownloadUrl,
      'https://anthelion.me/torrents.php?action=download&id=98411&authkey=auth123&torrent_pass=pass456'
    );
    assert.equal(scan.rows[0].includes('auth123'), false);
    assert.equal(scan.rows[0].includes('pass456'), false);

    for (const request of requests) {
      assert.equal(request.credentials, 'same-origin');
      assert.equal(request.mode, 'same-origin');
      assert.equal(request.cache, 'no-store');
      assert.ok(request.signal instanceof AbortSignal);
    }
  } finally {
    api.resetPageAntDownloadAuth();
    context.GM_xmlhttpRequest = previousRequest;
    context.location.href = previousHref;
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
    configValues.set('use_cache', true);
  }
});

test('ANT API and page errors stay key-safe, explain how to retry, and preserve saved data', async () => {
  const previous = createFilteredScan(['<tr>previous session scan</tr>']);
  api.saveFilteredScan(previous);
  configValues.set('scan_page_count', 1);
  api.cacheDelete('ant-metadata-v3:98412');
  const secretKey = 'ant-very-secret-key';
  try {
    configValues.delete('ant_api_key');
    await assert.rejects(runAdoptionScan(null), /Set your ANT API key/);
    assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));

    configValues.set('ant_api_key', secretKey);
    requestResponses = [
      {
        status: 403,
        responseText: JSON.stringify({
          status: 'failure',
          error: `Unrecognized key ${secretKey}`
        })
      }
    ];
    await assert.rejects(runAdoptionScan(null), (error) => {
      assert.match(error.message, /HTTP 403: Unrecognized key \[redacted\]/);
      assert.match(error.message, /two-factor authentication/);
      assert.equal(error.message.includes(secretKey), false);
      return true;
    });
    assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));

    assert.equal(
      api.redactDebugUrl(`https://anthelion.me/api.php?action=download&id=1&api_key=${secretKey}`),
      'https://anthelion.me/api.php?action=download&id=1&api_key=[redacted]'
    );
    assert.equal(
      api.sanitizeDebugValue({ 'X-API-Key': secretKey, ant_api_key: secretKey })['X-API-Key'],
      '[redacted]'
    );

    for (const status of [401, 403]) {
      requestResponses = [{ status, responseText: 'ANT access denied' }];
      await assert.rejects(api.getAntMetadata('98412', '741'), (error) => {
        assert.match(error.message, new RegExp(`ANT torrent 98412 returned HTTP ${status}`));
        assert.match(error.message, /sign in or complete any security check/);
        return true;
      });
      assert.equal(api.cacheGet('ant-metadata-v3:98412', null), null);
    }
  } finally {
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
  }
});

test('ANT API requests keep the configured interval across pages and scans', async () => {
  const { scan_delay_seconds: field } = context.GM_config.definition.fields;
  assert.equal(
    field.tooltip,
    'Each key can make up to 5 requests every 10 seconds. Going over returns HTTP 429 "rate limit exceeded" with a Retry-After header, the number of seconds to wait before trying again.'
  );
  const previousNow = nowOverride;
  nowOverride = Date.parse('2026-12-13T00:00:00.000Z');
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 2);
  const pageOne = Array.from({ length: 100 }, (_, index) => ({ id: String(index + 1) }));
  const twoPages = () => [
    { status: 200, responseText: createAdoptionApiResponse(pageOne, { total: 101 }) },
    { status: 200, responseText: createAdoptionApiResponse([{ id: '101' }], { total: 101 }) }
  ];
  try {
    for (const [seconds, expectedMs] of [
      [undefined, 3000],
      [0, 2000],
      [5, 5000],
      [90, 90000]
    ]) {
      if (seconds !== undefined) configValues.set('scan_delay_seconds', seconds);
      api.resetAntApiPacing();
      requestResponses = twoPages();
      const scan = () => api.scanAdoptionPages(null);
      assert.equal(await withInstantTimers(scan), expectedMs);
      requestResponses = twoPages();
      assert.equal(await withInstantTimers(scan), expectedMs * 2, 'a new scan also waits');
    }
  } finally {
    nowOverride = previousNow;
    api.resetAntApiPacing();
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
    configValues.delete('scan_delay_seconds');
  }
});

test('ANT API rate limits honor Retry-After with bounded retries and preserve the saved scan', async () => {
  const previous = createFilteredScan(['<tr>previous rate-limited scan</tr>']);
  const previousNow = nowOverride;
  nowOverride = Date.parse('2026-12-13T00:00:00.000Z');
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 1);
  const limited = (retryAfter) => ({
    status: 429,
    headers: retryAfter === undefined ? {} : { 'Retry-After': retryAfter },
    responseText: JSON.stringify({ status: 'failure', error: 'rate limit exceeded' })
  });
  const button = { textContent: '' };
  const scan = () => api.scanAdoptionPages(button);
  try {
    for (const [retryAfter, expectedMs] of [
      ['7', 7000],
      ['1', 3000],
      [undefined, 10000],
      ['soon', 10000]
    ]) {
      api.resetAntApiPacing();
      api.saveFilteredScan(previous);
      requestResponses = [
        limited(retryAfter),
        {
          status: 200,
          responseText: createAdoptionApiResponse([{ id: '98420' }]),
          beforeResponse() {
            assert.equal(button.textContent, 'Scanning adoption page 1/1...');
          }
        }
      ];
      assert.equal(await withInstantTimers(scan), expectedMs);
      assert.equal(api.loadFilteredScan().rowData[0].torrentId, '98420');
    }

    api.resetAntApiPacing();
    api.saveFilteredScan(previous);
    requestResponses = Array.from({ length: 4 }, () => limited('1'));
    await assert.rejects(withInstantTimers(scan), /HTTP 429: rate limit exceeded/);
    assert.equal(requestResponses.length, 0, 'stops after three retries');

    api.resetAntApiPacing();
    requestResponses = [limited('1'), limited('1'), limited('1'), limited('120')];
    await assert.rejects(withInstantTimers(scan), /Try again in 120 seconds/);

    api.resetAntApiPacing();
    requestResponses = [limited('120')];
    const requestStart = requestedUrls.length;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await assert.rejects(withInstantTimers(scan), /Try again in 120 seconds/);
    }
    assert.equal(requestedUrls.length, requestStart + 1, 'never requests before Retry-After');
    assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
  } finally {
    nowOverride = previousNow;
    api.resetAntApiPacing();
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
  }
});

test('ANT page timeouts cover pending responses and bodies without replacing the saved scan', async () => {
  const previousFetch = context.unsafeWindow.fetch;
  const previousAbortSignal = context.unsafeWindow.AbortSignal;
  const previous = createFilteredScan(['<tr>previous timeout scan</tr>']);
  api.saveFilteredScan(previous);
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 1);
  try {
    for (const phase of ['response', 'body']) {
      const controller = new AbortController();
      const timeoutError = new DOMException('ANT request timed out', 'TimeoutError');
      context.unsafeWindow.AbortSignal = {
        timeout(milliseconds) {
          assert.equal(milliseconds, 30000);
          return controller.signal;
        }
      };
      let markWaiting;
      const waiting = new Promise((resolve) => {
        markWaiting = resolve;
      });
      context.unsafeWindow.fetch = async (_url, options) => {
        const pending = () => {
          markWaiting();
          return new Promise((_resolve, reject) => {
            options.signal.addEventListener('abort', () => reject(options.signal.reason), {
              once: true
            });
          });
        };
        return phase === 'response' ? pending() : { ok: true, status: 200, text: pending };
      };
      const scan = runAdoptionScan(null);
      await waiting;
      controller.abort(timeoutError);
      await assert.rejects(scan, (error) => error === timeoutError);
      assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
    }
  } finally {
    context.unsafeWindow.fetch = previousFetch;
    context.unsafeWindow.AbortSignal = previousAbortSignal;
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
  }
});

test('a bounty-limited scan sorts descending and stops before the first lower bounty', async () => {
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('minimum_bounty', 500);
  const pageOneItems = Array.from({ length: 100 }, (_, index) => ({
    id: String(1001 + index),
    bounty: 1000 - index
  }));
  const pageTwoItems = [
    { id: '2001', bounty: 500 },
    { id: '2002', bounty: 499 }
  ];
  requestResponses = [
    {
      status: 200,
      responseText: createAdoptionApiResponse(pageOneItems, { offset: 0, total: 102 })
    },
    {
      status: 200,
      responseText: createAdoptionApiResponse(pageTwoItems, { offset: 100, total: 102 })
    }
  ];
  const requestStart = requestedOptions.length;
  try {
    await runAdoptionScan(null, true);

    const scan = api.loadFilteredScan();
    assert.equal(scan.version, 2);
    assert.equal(scan.pageCount, 2);
    assert.equal(scan.scanMode, 'minimum-bounty');
    assert.equal(scan.minimumBounty, 500);
    assert.equal(scan.rows.length, 101);
    assert.equal(scan.rowData[0].torrentId, '1001');
    assert.equal(scan.rowData[100].torrentId, '2001');
    const scanRequests = requestedOptions.slice(requestStart);
    assert.equal(scanRequests.length, 2);
    for (const [index, options] of scanRequests.entries()) {
      const url = new URL(options.url);
      assert.equal(url.searchParams.get('order'), 'bounty');
      assert.equal(url.searchParams.get('way'), 'desc');
      assert.equal(url.searchParams.get('limit'), '100');
      assert.equal(url.searchParams.get('offset'), String(index * 100));
    }
  } finally {
    configValues.delete('ant_api_key');
    configValues.set('minimum_bounty', 0);
  }
});

test('a bounty-limited scan rejects unsorted results without replacing the saved scan', async () => {
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('minimum_bounty', 500);
  const previous = createFilteredScan(['<tr>previous bounty scan</tr>'], {
    scannedAt: '2026-09-16T00:00:00.000Z'
  });
  api.saveFilteredScan(previous);
  requestResponses = [
    {
      status: 200,
      responseText: createAdoptionApiResponse([
        { id: '21', bounty: 700 },
        { id: '22', bounty: 800 }
      ])
    }
  ];
  try {
    await assert.rejects(runAdoptionScan(null, true), /not sorted by bounty descending/);
    assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
  } finally {
    configValues.delete('ant_api_key');
    configValues.set('minimum_bounty', 0);
  }
});

test('a filtered scan verification failure restores the previous saved scan', () => {
  const previous = createFilteredScan(['<tr>verified previous scan</tr>'], {
    scannedAt: '2026-09-16T00:00:00.000Z'
  });
  api.saveFilteredScan(previous);
  filteredScanCorruptWritesRemaining = 1;

  assert.throws(
    () =>
      api.saveFilteredScan(
        createFilteredScan(['<tr>replacement scan</tr>'], {
          pageCount: 2
        })
      ),
    /could not be verified/
  );
  assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
});

test('a failed scan preserves the previously saved complete snapshot', async () => {
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 2);
  const previous = createFilteredScan(['<tr>previous</tr>'], {
    scannedAt: '2026-09-14T00:00:00.000Z'
  });
  api.saveFilteredScan(previous);
  const pageOne = Array.from({ length: 100 }, (_, index) => ({ id: String(index + 1) }));
  requestResponses = [
    { status: 200, responseText: createAdoptionApiResponse(pageOne, { offset: 0, total: 150 }) },
    { status: 500, responseText: JSON.stringify({ status: 'failure', error: 'server error' }) }
  ];
  try {
    await assert.rejects(runAdoptionScan(null), /HTTP 500: server error/);
    assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
  } finally {
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
  }
});

test('incomplete API pages and items preserve the previous scan', async () => {
  configValues.set('ant_api_key', 'test-ant-key');
  const previous = createFilteredScan(['<tr>previous</tr>']);
  api.saveFilteredScan(previous);
  const responses = [
    { response: { offset: 0, total: 0 } },
    { response: { offset: 0, total: 120 } },
    { response: { offset: 0, total: 120 }, item: [createAdoptionApiItem({ id: '1' })] },
    {
      response: { offset: 0, total: 1 },
      item: [{ link: 'https://anthelion.me/torrents.php?action=download&id=123' }]
    }
  ];
  try {
    for (const response of responses) {
      requestResponses = [{ status: 200, responseText: JSON.stringify(response) }];
      await assert.rejects(runAdoptionScan(null), /item list|incomplete page|group ID/);
      assert.equal(JSON.stringify(api.loadFilteredScan()), JSON.stringify(previous));
    }
  } finally {
    configValues.delete('ant_api_key');
  }
});

test('a complete API scan paginates by offset, stops at total or page cap, deduplicates, and preserves metadata', async () => {
  configValues.set('ant_api_key', 'test-ant-key');
  configValues.set('scan_page_count', 3);
  const pageOne = [
    {
      id: '1',
      title: 'Example',
      year: 1995,
      media: 'Blu-ray',
      codec: 'H.264',
      audioFormat: 'DTS-HD MA',
      subbing: 'Softcoded',
      container: 'mkv',
      flags: ['Remux', 'Trumpable'],
      tags: ['animation', 'family'],
      releaseGroup: 'Example-Team',
      youSeed: true,
      seeders: 1
    },
    {
      id: '2',
      title: 'Another',
      flags: ['Trumpable (bad audio)'],
      year: 2021,
      container: '',
      releaseGroup: ''
    },
    ...Array.from({ length: 98 }, (_, index) => ({
      id: String(100 + index),
      releaseGroup: ''
    }))
  ];
  const pageTwo = [
    { id: '2', title: 'Duplicate' },
    {
      id: '3',
      title: 'Third',
      year: 2022,
      media: 'BluRay',
      codec: 'H264',
      container: 'M2TS',
      releaseGroup: 'Fallback-Internal'
    }
  ];
  requestResponses = [
    { status: 200, responseText: createAdoptionApiResponse(pageOne, { offset: 0, total: 102 }) },
    { status: 200, responseText: createAdoptionApiResponse(pageTwo, { offset: 100, total: 102 }) }
  ];
  const requestStart = requestedOptions.length;
  const restoreCatalog = isolateReleaseGroupCatalog();
  try {
    await runAdoptionScan(null);

    const scan = api.loadFilteredScan();
    assert.equal(scan.pageCount, 2, 'stops once total is reached instead of fetching page 3');
    assert.equal(scan.rows.length, 101);
    assert.equal(scan.rowData[0].torrentId, '1');
    assert.equal(scan.rowData[0].releaseGroup, 'Example-Team');
    assert.equal(scan.rowData[0].seeding, true);
    assert.equal(scan.rowData[0].zeroSeed, false);
    assert.equal(scan.rowData[0].trumpable, true);
    assert.match(scan.rowData[0].metadata, /\bBluRay\b/);
    assert.match(scan.rowData[0].metadata, /\bH264\b/);
    assert.match(scan.rowData[0].metadata, /\bDTSMA\b/);
    assert.match(scan.rowData[0].metadata, /\bSubs\b/);
    assert.match(scan.rowData[0].metadata, /\bMKV\b/);
    assert.match(scan.rows[0], /\[1995\]/);
    assert.match(scan.rows[0], /taglist=animation/);
    assert.match(scan.rows[0], /tl_seeding/);
    assert.match(scan.rows[0], /tl_trumpable/);
    assert.equal(scan.rowData[1].trumpable, true);
    assert.equal(scan.rowData[1].releaseGroup, '');
    assert.equal(scan.rowData[100].torrentId, '3');
    assert.equal(scan.rowData[100].releaseGroup, 'Fallback-Internal');
    assert.equal(api.stageFilteredScanEntries(scan).length, 101);
    assert.deepEqual(storedReleaseGroups(), ['Example-Team', 'Fallback-Internal']);

    const offsets = requestedOptions
      .slice(requestStart)
      .map((options) => new URL(options.url).searchParams.get('offset'));
    assert.deepEqual(offsets, ['0', '100']);

    configValues.set('scan_page_count', 1);
    requestResponses = [
      {
        status: 200,
        responseText: createAdoptionApiResponse(
          [
            { id: '4', releaseGroup: 'NewTeam' },
            { id: '5', releaseGroup: 'example-team' },
            ...Array.from({ length: 98 }, (_, index) => ({ id: String(200 + index) }))
          ],
          { offset: 0, total: 500 }
        )
      }
    ];
    await runAdoptionScan(null);
    assert.deepEqual(
      Array.from(api.loadFilteredScan().rowData.slice(0, 2), (entry) => entry.releaseGroup),
      ['NewTeam', 'example-team']
    );
    assert.deepEqual(storedReleaseGroups().sort(), [
      'Example-Team',
      'Fallback-Internal',
      'NewTeam'
    ]);
  } finally {
    restoreCatalog();
    configValues.delete('ant_api_key');
    configValues.delete('scan_page_count');
  }
});

test('qui completion marking persists Grabbed and updates the row control', () => {
  assert.match(
    source,
    /if \(!isquiAddJobPending\(job\)\) \{\s+handleCompletedquiAddJob\(key, job\);/
  );
  const row = createRow();
  filterRows = [row];
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false
  });
  api.markAdoptionRowGrabbed(row, '123');
  assert.equal(api.getTorrentAction('123'), 'grabbed');
  assert.equal(row.dataset.antAdoptionAction, 'grabbed');
  assert.equal(row.select.value, 'grabbed');
  assert.equal(row.classes.has('ant-adoption-highlight-grabbed'), true);
});

test('page-load restoration reads only migrated row snapshots', () => {
  configValues.set('use_cache', true);
  const torrentId = '98100';
  const row = createRestorableRow(torrentId, 'grabbed');
  row.hidden = false;
  api.cacheDelete(`row-processing-v2:${torrentId}`);
  api.cacheSet(`ant-metadata-v3:${torrentId}`, { filename: 'LegacyOnly.mkv' });
  api.cacheSet(`row-complete-v3:${torrentId}:LegacyOnly.mkv:PTP`, {
    completedAt: 1,
    filename: 'LegacyOnly.mkv',
    status: 'fully-completed',
    torrentId,
    trackers: ['PTP']
  });

  assert.equal(api.restoreCachedRowStatuses([row], [{ site: 'PTP' }]), 0);
  assert.equal(row.dataset.antCrossSeedPageCacheChecked, 'true');
  assert.equal(findDescendantByClass(row, 'ant-cross-seed-state'), null);
});

test('one-time row cache migration verifies snapshots before removing stale entries', () => {
  const migrationKey = 'ant-adoption-filename-cross-seed:row-processing-migration-v1';
  const suppressKey = 'ant-adoption-filename-cross-seed:suppress-completed-action-recovery';
  const grabbedId = '98101';
  const ignoredId = '98102';
  const staleCompletionKey = `row-complete-v2:${grabbedId}:MigratedGrabbed.mkv:PTP`;
  storage.delete(migrationKey);
  storage.delete(suppressKey);
  api.setTorrentAction(grabbedId, '');
  api.setTorrentAction(ignoredId, 'ignored');
  api.cacheDelete(`row-processing-v2:${grabbedId}`);
  api.cacheDelete(`row-processing-v2:${ignoredId}`);
  api.cacheSet(`ant-metadata-v3:${grabbedId}`, { filename: 'MigratedGrabbed.mkv' });
  api.cacheSet(`ant-metadata-v3:${ignoredId}`, { filename: 'MigratedIgnored.mkv' });
  api.cacheSet(staleCompletionKey, {
    completedAt: 10,
    filename: 'MigratedGrabbed.mkv',
    reason: 'qui-follow-up-ant-added',
    status: 'fully-completed',
    torrentId: grabbedId,
    trackers: ['PTP']
  });
  api.cacheSet(`row-complete-v3:${ignoredId}:MigratedIgnored.mkv:PTP`, {
    completedAt: 11,
    filename: 'MigratedIgnored.mkv',
    status: 'tracker-complete',
    torrentId: ignoredId,
    trackers: ['PTP']
  });

  cacheSetValueError = new Error('migration write failed');
  assert.equal(api.migrateLegacyRowProcessingCache(), false);
  cacheSetValueError = null;
  assert.ok(api.cacheGet(staleCompletionKey));
  assert.equal(storage.has(migrationKey), false);

  assert.equal(api.migrateLegacyRowProcessingCache(), true);
  assert.equal(storage.get(migrationKey), 1);
  assert.equal(api.getTorrentAction(grabbedId), 'grabbed');
  assert.equal(api.getTorrentAction(ignoredId), 'ignored');
  assert.equal(api.getCachedRowProcessingData(grabbedId).filename, 'MigratedGrabbed.mkv');
  assert.equal(api.getCachedRowProcessingData(ignoredId).filename, 'MigratedIgnored.mkv');
  assert.equal(api.cacheGet(staleCompletionKey, null), null);

  api.cacheDelete(`row-processing-v2:${grabbedId}`);
  assert.equal(api.migrateLegacyRowProcessingCache(), false);
  assert.equal(api.getCachedRowProcessingData(grabbedId), null);
});

test('metadata failures persist Broken, skip normal processing, and rescan bypasses cached metadata', async () => {
  configValues.set('use_cache', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  const row = createBatchRow('98301');
  requestedUrls.length = 0;
  requestResponses = [];
  queueAntTorrentPage('98301');
  await api.processRow(row, 1, 2, []);
  assert.equal(api.getTorrentAction('98301'), 'broken');
  assert.match(findDescendantByClass(row, 'ant-cross-seed-state').textContent, /^broken:/);
  assert.equal(api.collectBatchRows([row], [], 0, true).stats.skippedBroken, 1);
  await api.processRow(row, 1, 1, []);
  assert.equal(requestedUrls.length, 1);
  const reloaded = createBatchRow('98301');
  assert.equal(api.restoreCachedRowStatuses([reloaded]), 1);
  assert.match(findDescendantByClass(reloaded, 'ant-cross-seed-state').textContent, /^broken:/);
  api.cacheSet('ant-metadata-v3:98301', { filename: 'Stale.mkv', imdbId: 'tt1234567' });
  requestResponses = [{ status: 200, responseText: 'missing-ant-files' }];
  parsedDocuments.set('missing-ant-files', {
    querySelectorAll: () => [],
    querySelector: () => null
  });
  await api.rescanBrokenRow(row, '98301');
  assert.equal(api.getTorrentAction('98301'), 'broken');
  assert.equal(requestedUrls.length, 2);
  parsedDocuments.set('recovered-ant-files', {
    querySelectorAll: () => [{ textContent: 'Recovered.mkv' }],
    querySelector: () => null
  });
  requestResponses = [{ status: 200, responseText: 'recovered-ant-files' }];
  await api.rescanBrokenRow(row, '98301');
  assert.equal(api.getTorrentAction('98301'), '');
  assert.equal(api.cacheGet('ant-metadata-v3:98301').filename, 'Recovered.mkv');
  assert.equal(requestedUrls.length, 3);
  assert.match(findDescendantByClass(row, 'ant-cross-seed-state').textContent, /ready to process/);
  const next = createBatchRow('98302');
  queueAntTorrentPage('98302');
  await api.processRow(next, 2, 2, [], {
    cachedMetadata: { filename: 'Next.mkv', imdbId: 'tt1234567' }
  });
  assert.equal(api.getTorrentAction('98302'), '');
  assert.ok(api.getCachedRowProcessingData('98302'));

  const changedActions = [
    { status: 200, action: 'already-adopted', label: 'Already adopted' },
    { status: 503, action: 'not-enough-orbs', label: 'Not enough Orbs' }
  ];
  for (const [index, { status, action, label }] of changedActions.entries()) {
    const id = String(98750 + index);
    const pending = createBatchRow(id);
    api.setTorrentAction(id, 'broken');
    pending.dataset.antAdoptionAction = 'broken';
    const actionCell = api.createActionCell(pending, id, 'broken');
    pending.appendChild(actionCell);
    requestResponses = [];
    queueAntTorrentPage(id, { files: ['RescanChanged.mkv'] });
    requestResponses[0].status = status;
    requestResponses[0].beforeResponse = () => {
      const select = actionCell.querySelector('select');
      select.value = action;
      select.listeners.change();
    };
    await api.rescanBrokenRow(pending, id);
    assert.equal(api.getTorrentAction(id), action);
    assert.equal(findDescendantByClass(pending, 'ant-cross-seed-state').textContent, label);
    assert.equal(api.collectBatchRows([pending], [], 1).batch.length, 0);
    api.setTorrentAction(id, '');
  }
});

test('row processing applies only the highest qualifying revival bonus to the saved bounty', async () => {
  const state = api.getDefaultAdoptionFilterState();
  const cases = [
    ['29 days, 23 hours ago', 0],
    ['30 days ago', 62500],
    ['89 days, 23 hours ago', 62500],
    ['90 days ago', 125000],
    ['179 days ago', 125000],
    ['180 days ago', 250000],
    ['11 months, 3 weeks ago', 250000],
    ['1 year ago', 500000]
  ];
  requestResponses = [];
  api.setFilterState(state);
  try {
    for (const [index, [age, bonus]] of cases.entries()) {
      const id = String(98700 + index);
      const row = createBatchRow(id);
      state.minimumCombinedOrbs = bonus + 1001;
      queueAntTorrentPage(id, { age });
      await api.processRow(row, 1, 1, [
        {
          site: 'Unexpected',
          search: () => assert.fail('below-minimum row reached tracker search')
        }
      ]);
      assert.equal(api.getTorrentAction(id), 'not-enough-orbs', age);
      const status = findDescendantByClass(row, 'ant-cross-seed-state');
      assert.ok(status.textContent.includes(`${bonus.toLocaleString()} revival bonus`), age);
      assert.equal(api.collectBatchRows([row], [], 0).batch.length, 0);
      api.setTorrentAction(id, '');
    }
  } finally {
    api.setFilterState(null);
  }
});

test('fresh ANT availability and seeder count gate even rows with cached metadata', async () => {
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false
  };
  const oldQuiUrl = configValues.get('qui_base_url');
  const previousRows = filterRows;
  configValues.set('qui_base_url', '');
  api.setFilterState(state);
  const cachedMetadata = { filename: 'CachedAdoption.mkv', imdbId: 'tt1234567' };
  requestResponses = [];
  try {
    const unavailable = createBatchRow('98710');
    queueAntTorrentPage('98710', { adoptable: false });
    await api.processRow(unavailable, 1, 1, [], { cachedMetadata });
    assert.equal(api.getTorrentAction('98710'), 'already-adopted');
    assert.equal(api.collectBatchRows([unavailable], [], 0).batch.length, 0);
    assert.equal(api.restoreCachedRowStatuses([createBatchRow('98710')]), 1);
    assert.equal(
      api.getAdoptionFilterResult({}, api.getTorrentAction('98710'), [], state).hidden,
      false
    );
    state.hideAlreadyAdoptedRows = true;
    assert.equal(
      api.getAdoptionFilterResult({}, api.getTorrentAction('98710'), [], state).hidden,
      true
    );

    const grabbed = createBatchRow('98716');
    const later = createBatchRow('98717');
    filterRows = [grabbed, later];
    api.setTorrentAction('98716', 'grabbed'); // A second tab updates storage without updating this row.
    const firstBatch = api.collectBatchRows([grabbed, later], [], 1);
    assert.equal(firstBatch.batch[0].row, grabbed);
    queueAntTorrentPage('98716', { adoptable: false });
    await api.processRow(grabbed, 1, 1, [], firstBatch.batch[0]);
    assert.equal(api.getTorrentAction('98716'), 'grabbed');
    assert.equal(api.collectBatchRows([grabbed, later], [], 1).batch[0].row, later);

    const seeded = createBatchRow('98711');
    state.skipSeededTorrents = true;
    queueAntTorrentPage('98711', { seeders: '2', age: '1 year ago' });
    await api.processRow(seeded, 1, 1, [], { cachedMetadata });
    assert.match(findDescendantByClass(seeded, 'ant-cross-seed-state').textContent, /2 seeders/);
    assert.equal(api.collectBatchRows([seeded], [], 0).batch.length, 0);

    filterRows = [seeded];
    state.skipSeededTorrents = false;
    api.applyAdoptionFilters();
    state.skipSeededTorrents = true;
    api.applyAdoptionFilters();
    assert.equal(api.collectBatchRows([seeded], [], 0).batch.length, 1);

    state.skipSeededTorrents = false;
    state.minimumCombinedOrbs = 1001;
    queueAntTorrentPage('98711', { seeders: '2', age: '1 year ago' });
    await api.processRow(seeded, 1, 1, [], { cachedMetadata });
    assert.equal(api.getTorrentAction('98711'), 'not-enough-orbs');
    const status = findDescendantByClass(seeded, 'ant-cross-seed-state');
    assert.match(status.textContent, /0 revival bonus/);
    assert.equal(
      api.getAdoptionFilterResult({}, api.getTorrentAction('98711'), [], state).hidden,
      false
    );
    state.hideNotEnoughOrbsRows = true;
    assert.equal(
      api.getAdoptionFilterResult({}, api.getTorrentAction('98711'), [], state).hidden,
      true
    );

    api.setTorrentAction('98711', '');
    state.minimumCombinedOrbs = 1000;
    queueAntTorrentPage('98711', { seeders: '2', age: '1 year ago' });
    let searches = 0;
    const tracker = {
      site: 'RevivalCheck',
      ready: () => true,
      async search() {
        searches += 1;
        return null;
      }
    };
    await api.processRow(seeded, 1, 1, [tracker], { cachedMetadata });
    assert.equal(searches, 1);
    assert.equal(api.getTorrentAction('98711'), '');

    state.skipSeededTorrents = true;
    const next = api.collectBatchRows([seeded], [tracker], 1, true).batch[0];
    assert.equal(next?.row, seeded, 'a previous successful check must not retain a seeded skip');
    queueAntTorrentPage('98711', { seeders: '0', files: ['CachedAdoption.mkv'] });
    await api.processRow(seeded, 1, 1, [tracker], next, true);
    assert.equal(searches, 2);
  } finally {
    api.setTorrentAction('98710', '');
    api.setTorrentAction('98716', '');
    filterRows = previousRows;
    api.setFilterState(null);
    configValues.set('qui_base_url', oldQuiUrl);
  }
});

test('the combined rate filter lets verified rates at or above the minimum proceed', async () => {
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: true,
    useEstimatedOrbsPerGib: true,
    showOnlyGrabbedRows: false,
    skipSeededTorrents: false,
    minimumCombinedOrbs: 0
  };
  const oldQuiUrl = configValues.get('qui_base_url');
  configValues.set('qui_base_url', '');
  api.setFilterState(state);
  try {
    const cases = [
      { estimate: 125000, age: '30 days ago' },
      { estimate: 62500, age: '180 days ago' },
      { estimate: '', age: '180 days ago' },
      { estimate: 125000, age: '30 days ago', minimum: 31750 },
      { estimate: 125000, age: '30 days ago', minimum: 31751, skip: true },
      { estimate: 62500, age: '30 days ago', seeders: '1', skip: true }
    ];
    for (const [index, { estimate, age, seeders, minimum = 30000, skip }] of cases.entries()) {
      state.minimumBountyPerGib = minimum;
      const id = String(98820 + index);
      const row = createBatchRow(id);
      row.dataset.antAdoptionSizeGib = '2';
      row.dataset.antAdoptionEstimatedRevivalBonus = String(estimate);
      requestResponses = [];
      queueAntTorrentPage(id, { age, seeders, files: [`Verified-${id}.mkv`] });
      let searches = 0;
      const tracker = {
        site: 'VerifiedRate',
        ready: () => true,
        async search() {
          searches++;
          return null;
        }
      };
      const outcome = await api.processRow(row, 1, 1, [tracker]);
      if (skip) {
        assert.equal(searches, 0);
        assert.equal(outcome?.delayMs, 5000);
        assert.match(
          findDescendantByClass(row, 'ant-cross-seed-state').textContent,
          /Not enough Orbs\/GiB/
        );
        assert.equal(api.collectBatchRows([row], [tracker], 1).batch.length, 0);
        assert.equal(api.getTorrentAction(id), 'not-enough-orbs');
        api.setTorrentAction(id, '');
      } else {
        assert.equal(searches, 1);
        assert.equal(outcome, undefined);
        assert.equal(api.getTorrentAction(id), '');
      }
    }
  } finally {
    api.setFilterState(null);
    if (oldQuiUrl === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', oldQuiUrl);
  }
});

test('unreadable ANT checks stay retryable without marking a torrent adopted or below minimum', async () => {
  const row = createBatchRow('98712');
  const state = { ...api.getDefaultAdoptionFilterState(), minimumCombinedOrbs: 1001 };
  api.setFilterState(state);
  try {
    requestResponses = [{ status: 503, responseText: 'unavailable' }];
    await assert.rejects(api.processRow(row, 1, 1, []), /HTTP 503/);
    assert.equal(api.getTorrentAction('98712'), '');
    parsedDocuments.set('wrong-page', { getElementById: () => null });
    requestResponses = [{ status: 200, responseText: 'wrong-page' }];
    await assert.rejects(api.processRow(row, 1, 1, []), /missing torrent/);
    assert.equal(api.getTorrentAction('98712'), '');
    queueAntTorrentPage('98712', { seeders: '—' });
    await assert.rejects(api.processRow(row, 1, 1, []), /seeder count/);
    assert.equal(api.getTorrentAction('98712'), '');
    queueAntTorrentPage('98712', { age: '' });
    await assert.rejects(api.processRow(row, 1, 1, []), /combined Orbs/);
    assert.equal(api.getTorrentAction('98712'), '');
  } finally {
    api.setFilterState(null);
  }
});

test('a skip selected during ANT, qui or tracker lookup stops further processing', async () => {
  const oldConfig = new Map(configValues);
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  configValues.set('qui_auto_add_site_torrent', true);
  configValues.set('use_cache', false);
  try {
    for (const [index, stage] of ['ANT', 'qui', 'tracker'].entries()) {
      const id = String(98740 + index);
      const action = index === 0 ? 'already-adopted' : 'not-enough-orbs';
      const row = createBatchRow(id);
      const actionCell = api.createActionCell(row, id, '');
      row.appendChild(actionCell);
      const select = actionCell.querySelector('select');
      const chooseSkip = () => {
        select.value = action;
        select.listeners.change();
      };
      requestResponses = [
        {
          status: 200,
          responseText: '[]',
          beforeResponse: stage === 'qui' ? chooseSkip : undefined
        }
      ];
      queueAntTorrentPage(id, { files: [`Skip${id}.mkv`] });
      if (stage === 'ANT') requestResponses[0].beforeResponse = chooseSkip;
      let searches = 0;
      const tracker = {
        site: 'SkipDuringSearch',
        ready: () => true,
        async search() {
          searches++;
          if (stage === 'tracker') chooseSkip();
          return { site: this.site, seeders: 99, downloadUrl: 'https://tracker.example/download' };
        }
      };
      const requestStart = requestedUrls.length;
      await api.processRow(row, 1, 1, [tracker]);
      assert.equal(requestedUrls.length - requestStart, stage === 'ANT' ? 1 : 2, stage);
      assert.equal(searches, stage === 'tracker' ? 1 : 0, stage);
      assert.equal(api.getTorrentAction(id), action, stage);
      assert.equal(api.collectBatchRows([row], [tracker], 1).batch.length, 0);
      api.setTorrentAction(id, '');
    }
  } finally {
    requestResponses = [];
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('the ANT adoption limit stops a batch without marking its row and can be bypassed for qui', async () => {
  const oldConfig = new Map(configValues);
  const previousRows = filterRows;
  const previousResponses = requestResponses;
  const limitedId = '98761';
  const laterId = '98762';
  const limited = createBatchRow(limitedId);
  const later = createBatchRow(laterId);
  const actionCell = api.createActionCell(limited, limitedId, '');
  limited.appendChild(actionCell);
  const select = actionCell.querySelector('select');
  const runButton = { disabled: false, textContent: '' };
  const label = { textContent: '' };
  const bar = { value: 0, max: 0 };
  const progress = {
    dataset: {},
    querySelector: (selector) => (selector === 'progress' ? bar : label)
  };
  documentNodes.set('#ant-cross-seed-run', runButton);
  documentNodes.set('#ant-cross-seed-progress', progress);
  configValues.set('tracker_scope', 'No lookup trackers');
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'fixture');
  configValues.set('row_limit', 0);
  configValues.set('row_delay_seconds', 30);
  configValues.set('use_cache', false);
  configValues.delete('stop_at_adoption_limit');
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    minimumCombinedOrbs: 0
  };
  api.setFilterState(state);
  filterRows = [limited, later];

  try {
    requestResponses = [];
    queueAntTorrentPage(laterId, { adoptable: false });
    queueAntTorrentPage(limitedId, { pendingAdoptions: 30, files: ['Limit.mkv'] });
    const requestStart = requestedUrls.length;
    const timerStart = scheduledTimeouts.length;

    await flushScheduledPromise(api.run(), timerStart);

    assert.equal(requestedUrls.length, requestStart + 1);
    assert.equal(scheduledTimeouts.length, timerStart);
    assert.match(label.textContent, /ANT adoption limit/i);
    assert.equal(bar.value, 0);
    assert.equal(runButton.disabled, false);
    assert.equal(api.getTorrentAction(limitedId), '');
    assert.equal(api.collectBatchRows([limited, later], [], 0).batch[0].row, limited);

    requestResponses = [];
    queueAntTorrentPage(laterId, { adoptable: false });
    queueAntTorrentPage(limitedId, { pendingAdoptions: 15 });
    requestResponses[0].beforeResponse = () => {
      select.value = 'not-enough-orbs';
      select.listeners.change();
    };
    await flushScheduledPromise(api.run(), scheduledTimeouts.length);

    assert.equal(requestedUrls.length, requestStart + 2);
    assert.match(label.textContent, /ANT adoption limit/i);
    assert.equal(api.getTorrentAction(limitedId), 'not-enough-orbs');
    assert.equal(api.getTorrentAction(laterId), '');
    select.value = '';
    select.listeners.change();

    state.stopAtAdoptionLimit = false;
    const bypassStart = requestedUrls.length;
    requestResponses = [];
    queueAntTorrentPage(laterId, { adoptable: false });
    requestResponses.unshift({ status: 200, responseText: '[]' });
    queueAntTorrentPage(limitedId, { pendingAdoptions: 7, files: ['Limit.mkv'] });
    await flushScheduledPromise(api.run(), scheduledTimeouts.length);

    const requests = requestedUrls.slice(bypassStart).map((url) => new URL(url));
    assert.deepEqual(
      requests.map((url) => url.searchParams.get('torrentid')),
      [limitedId, null, laterId]
    );
    assert.equal(requests[1].hostname, 'localhost');
    assert.equal(api.getTorrentAction(limitedId), '');
    assert.equal(api.getTorrentAction(laterId), 'already-adopted');
    assert.equal(bar.value, 2);
  } finally {
    api.setTorrentAction(laterId, '');
    api.setTorrentAction(limitedId, '');
    api.setFilterState(null);
    filterRows = previousRows;
    requestResponses = previousResponses;
    documentNodes.delete('#ant-cross-seed-run');
    documentNodes.delete('#ant-cross-seed-progress');
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('batch processing waits five seconds after a low-Orbs row and sixty after a qui lookup', async () => {
  const oldConfig = new Map(configValues);
  const previousRows = filterRows;
  const timerStart = scheduledTimeouts.length;
  const requestStart = requestedUrls.length;
  const checkTimes = [];
  const ids = ['98713', '98714', '98715'];
  filterRows = ids.map((id) => createBatchRow(id));
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    minimumCombinedOrbs: 63500,
    hideBelowBountyThreshold: false
  });
  configValues.set('tracker_scope', 'No lookup trackers');
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  configValues.set('row_limit', 0);
  configValues.set('row_delay_seconds', 60);
  configValues.set('use_cache', false);
  requestResponses = [];
  for (const [index, id] of [...ids.entries()].reverse()) {
    if (index > 0) requestResponses.unshift({ status: 200, responseText: '[]' });
    queueAntTorrentPage(id, {
      age: index === 0 ? '29 days ago' : '30 days ago',
      files: [`Revival${id}.mkv`]
    });
    requestResponses[0].beforeResponse = () =>
      checkTimes.push(scheduledTimeouts.length - timerStart);
  }
  try {
    await flushScheduledPromise(api.run(), timerStart, 200);
    assert.deepEqual(checkTimes, [0, 5, 65]);
    const requests = requestedUrls.slice(requestStart);
    assert.equal(requests.length, 5);
    assert.deepEqual(
      requests
        .filter((url) => url.startsWith('https://anthelion.me/'))
        .map((url) => new URL(url).searchParams.get('torrentid')),
      ids
    );
    assert.equal(api.getTorrentAction(ids[0]), 'not-enough-orbs');
    assert.equal(api.getTorrentAction(ids[1]), '');
    assert.equal(api.getTorrentAction(ids[2]), '');
  } finally {
    ids.forEach((id) => api.setTorrentAction(id, ''));
    filterRows = previousRows;
    api.setFilterState(null);
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('filtered header sorting stays local and supports names and listing times', () => {
  const previousUrl = context.location.href;
  const headers = ['Name', 'Size', 'Bounty', 'Time', 'Est. Orbs / GiB'].map((order) => ({
    href:
      order === 'Est. Orbs / GiB'
        ? 'javascript:void(0)'
        : `https://anthelion.me/torrents.php?type=adoption&order=${order}&way=ASC`,
    textContent: order,
    dataset: {},
    listeners: {},
    addEventListener(type, callback) {
      this.listeners[type] = callback;
    }
  }));
  const header = { querySelector: () => ({}), querySelectorAll: () => headers };
  const first = createRow();
  const second = createRow();
  first.dataset.antAdoptionName = 'Movie 10';
  second.dataset.antAdoptionName = 'Movie 2';
  first.dataset.antAdoptionListingTime = '1000';
  second.dataset.antAdoptionListingTime = '2000';
  first.dataset.antAdoptionEstimatedOrbsGib = '1000';
  second.dataset.antAdoptionEstimatedOrbsGib = '2000';
  let rows = [first, second];
  const table = {
    querySelector: () => header,
    querySelectorAll: (selector) => (selector === 'a[data-ant-adoption-sort]' ? headers : rows),
    tBodies: [
      {
        append(...values) {
          rows = values;
        }
      }
    ]
  };
  try {
    context.location.href = 'https://anthelion.me/torrents.php?type=adoption';
    api.ensureAdoptionColumns(table);
    assert.equal(headers[0].listeners.click, undefined);
    context.location.href += '&ant_adoption_filtered=1';
    api.ensureAdoptionColumns(table);
    let prevented = 0;
    const event = {
      preventDefault() {
        prevented++;
      }
    };
    headers[0].listeners.click(event);
    assert.deepEqual(rows, [second, first]);
    headers[0].listeners.click(event);
    assert.deepEqual(rows, [first, second]);
    headers[3].listeners.click(event);
    assert.deepEqual(rows, [second, first]);
    assert.equal(headers[3].textContent, 'Listing Time ↓');
    headers[3].listeners.click(event);
    assert.deepEqual(rows, [first, second]);
    assert.equal(headers[3].textContent, 'Listing Time ↑');
    headers[4].listeners.click(event);
    assert.deepEqual(rows, [second, first]);
    assert.equal(headers[4].textContent, 'Est. Orbs / GiB ↓');
    assert.equal(prevented, 5);
    assert.equal(context.location.href.includes('order='), false);
  } finally {
    context.location.href = previousUrl;
    api.setFilterState(null);
  }
});

test('missing title links with torrent IDs become Broken in collection and direct processing', async () => {
  const collected = createRestorableRow('98303');
  const result = api.collectBatchRows([collected], [], 0);
  assert.equal(result.batch.length, 0);
  assert.equal(api.getTorrentAction('98303'), 'broken');
  assert.equal(collected.dataset.antAdoptionAction, 'broken');
  const direct = createRestorableRow('98304');
  await api.processRow(direct, 1, 1, []);
  assert.equal(api.getTorrentAction('98304'), 'broken');
  assert.match(
    findDescendantByClass(direct, 'ant-cross-seed-state').textContent,
    /broken: missing ANT title/
  );
});

test('clearing Broken actions clears their stale status and hides rescan controls', () => {
  const previousRows = filterRows;
  const row = createBatchRow('98305');
  row.dataset.antAdoptionAction = 'broken';
  api.setTorrentAction('98305', 'broken');
  const cell = api.createActionCell(row, '98305', 'broken');
  row.appendChild(cell);
  const query = row.querySelector.bind(row);
  row.querySelector = (selector) => {
    if (selector === '.ant-cross-seed-state')
      return findDescendantByClass(row, 'ant-cross-seed-state');
    if (selector === '.ant-cross-seed-rescan-metadata')
      return findDescendantByClass(row, 'ant-cross-seed-rescan-metadata');
    return query(selector);
  };
  try {
    filterRows = [row];
    api.restoreCachedRowStatuses([row]);
    const button = findDescendantByClass(row, 'ant-cross-seed-rescan-metadata');
    assert.equal(button.hidden, false);
    api.clearAdoptionActions();
    assert.equal(api.getTorrentAction('98305'), '');
    assert.equal(button.hidden, true);
    assert.equal(
      findDescendantByClass(row, 'ant-cross-seed-state').textContent,
      'ready to retry metadata'
    );
  } finally {
    filterRows = previousRows;
  }
});

test('combined media filters require all ignores and all inclusions independently', () => {
  const previous = configValues.get('combine_media_filters');
  const previousRows = filterRows;
  const filters = {
    Source: { mode: 'ignore', values: ['WEB', 'DVD'] },
    Codec: { mode: 'ignore', values: ['H265'] },
    Resolution: { mode: 'only', values: ['1080p', '2160p'] },
    Audio: { mode: 'only', values: ['AAC'] },
    Language: { mode: 'ignore', values: [] }
  };
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideExcludedFormats: true,
    combineMediaFilters: true,
    excludedFormats: filters
  };
  const cases = [
    ['WEB H265 1080p AAC', true],
    ['DVD H265 2160p AAC', true],
    ['WEB H264 1080p AAC', false],
    ['BluRay H265 1080p AAC', false],
    ['BluRay H264 1080p AAC', false],
    ['BluRay H264 720p AAC', true],
    ['BluRay H264 1080p DTS', true]
  ];
  const matchers = api.buildMediaFilterMatchers(filters);
  try {
    for (const [metadata, hidden] of cases) {
      assert.equal(
        api.getAdoptionFilterResult({ metadata }, '', matchers, state).hidden,
        hidden,
        metadata
      );
    }
    const entries = cases.map(([metadata], index) => ({
      data: { torrentId: String(index), metadata }
    }));
    assert.equal(
      api.partitionFilteredScanEntries(entries, new Map(), matchers, state).visibleEntries.length,
      3
    );
    filterRows = cases.map(([metadata]) => createRow({ metadata }));
    api.setFilterState(state);
    api.applyAdoptionFilters();
    assert.deepEqual(
      filterRows.map((row) => row.hidden),
      cases.map(([, hidden]) => hidden)
    );
    api.saveAdoptionFilterSettings();
    assert.equal(api.getDefaultAdoptionFilterState().combineMediaFilters, true);
    state.combineMediaFilters = false;
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB H264 1080p AAC' }, '', matchers, state).hidden,
      true
    );
    state.combineMediaFilters = true;
    for (const filters of [
      {},
      { Language: { mode: 'only', values: [] } },
      { Audio: { mode: 'only', values: ['AAC'] } }
    ]) {
      assert.equal(
        api.getAdoptionFilterResult(
          { metadata: 'AAC' },
          '',
          api.buildMediaFilterMatchers(filters),
          state
        ).hidden,
        false
      );
    }
    state.hideExcludedFormats = false;
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB H265 1080p AAC' }, '', matchers, state).hidden,
      false
    );
  } finally {
    if (previous === undefined) configValues.delete('combine_media_filters');
    else configValues.set('combine_media_filters', previous);
    filterRows = previousRows;
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('exclusion groups express VHS OR Xvid OR (SD AND WEB) independently of combination mode', () => {
  const groups = [
    { Source: { values: ['VHS'] } },
    { Codec: { values: ['Xvid'] } },
    { Resolution: { values: ['SD'] }, Source: { values: ['WEB'] } },
    {}
  ];
  const cases = [
    ['VHS H264 1080p AAC', true],
    ['BluRay Xvid 1080p AAC', true],
    ['WEB H264 SD AAC', true],
    ['DVD H264 SD AAC', false],
    ['WEB H264 1080p AAC', false],
    ['BluRay H265 2160p AAC', false]
  ];
  const previousRows = filterRows;
  const state = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    hideExcludedFormats: true,
    excludedFormats: {},
    exclusionGroups: groups
  };
  try {
    for (const combine of [false, true]) {
      state.combineMediaFilters = combine;
      const matchers = api.buildMediaFilterMatchers({}, groups);
      for (const [metadata, hidden] of cases) {
        assert.equal(
          api.getAdoptionFilterResult({ metadata }, '', matchers, state).hidden,
          hidden,
          metadata
        );
      }
      const entries = cases.map(([metadata], index) => ({
        data: { torrentId: String(index), metadata }
      }));
      assert.equal(
        api.partitionFilteredScanEntries(entries, new Map(), matchers, state).visibleEntries.length,
        3
      );
      filterRows = cases.map(([metadata]) => createRow({ metadata }));
      api.setFilterState(state);
      api.applyAdoptionFilters();
      assert.deepEqual(
        filterRows.map((row) => row.hidden),
        cases.map(([, hidden]) => hidden)
      );
    }
    const mixed = api.buildMediaFilterMatchers(
      { Audio: { mode: 'only', values: ['AAC'] } },
      groups
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB H264 1080p DTS' }, '', mixed, state).hidden,
      true
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'WEB H264 1080p AAC' }, '', mixed, state).hidden,
      false
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'VHS AAC' }, '', mixed, state).hidden,
      true
    );
    assert.equal(
      api.getAdoptionFilterResult(
        { metadata: 'anything' },
        '',
        api.buildMediaFilterMatchers({}, [{}]),
        state
      ).hidden,
      false
    );
    const multi = api.buildMediaFilterMatchers({}, [
      { Source: { values: ['WEB', 'DVD'] }, Resolution: { values: ['SD'] } }
    ]);
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'DVD SD' }, '', multi, state).hidden,
      true
    );
    assert.equal(
      api.getAdoptionFilterResult({ metadata: 'DVD 1080p' }, '', multi, state).hidden,
      false
    );
    state.hideExcludedFormats = false;
    assert.equal(api.getAdoptionFilterResult({ metadata: 'VHS' }, '', mixed, state).hidden, false);
  } finally {
    filterRows = previousRows;
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('exclusion group controls add, remove, normalize, save and reload groups', () => {
  let changed;
  const control = api.createExclusionGroupsControl(context.document, [], (value) => {
    changed = value;
  });
  control.children.at(-1).listeners.click();
  let groups = control.querySelectorAll('.ant-exclusion-group');
  assert.equal(groups.length, 1);
  const filters = groups[0].querySelector('.ant-media-filters');
  const source = filters.children.find((node) => node.dataset.mediaCategory === 'Source');
  assert.equal(source.querySelector('select').hidden, true);
  const vhs = source.querySelectorAll('input').find((input) => input.value === 'VHS');
  vhs.checked = true;
  vhs.listeners.change();
  assert.deepEqual([...changed[0].Source.values], ['VHS']);
  control.children.at(-1).listeners.click();
  groups = control.querySelectorAll('.ant-exclusion-group');
  assert.equal(groups.length, 2);
  groups[0].children.at(-1).listeners.click();
  assert.equal(changed.length, 1);
  assert.equal(changed[0].Source.values.length, 0);
  assert.equal(api.normalizeExclusionGroups('invalid').length, 0);
  const normalized = api.normalizeExclusionGroups([
    { Source: { mode: 'only', values: ['VHS', 'custom'] } }
  ]);
  assert.equal(normalized[0].Source.mode, 'ignore');
  assert.deepEqual([...normalized[0].Source.values], ['VHS']);
  const type = context.GM_config.definition.types.exclusionGroups;
  const field = { configId: 'test', id: 'exclusion_groups', value: normalized, default: [] };
  type.toNode.call(field);
  assert.equal(type.toValue.call(field)[0].Source.values[0], 'VHS');
  field.node.replaceWith = () => {};
  type.reset.call(field);
  assert.equal(type.toValue.call(field).length, 0);
  const previous = configValues.get('exclusion_groups');
  try {
    api.setFilterState({ ...api.getDefaultAdoptionFilterState(), exclusionGroups: normalized });
    api.saveAdoptionFilterSettings();
    assert.equal(api.getDefaultAdoptionFilterState().exclusionGroups[0].Source.values[0], 'VHS');
  } finally {
    if (previous === undefined) configValues.delete('exclusion_groups');
    else configValues.set('exclusion_groups', previous);
    api.setFilterState(api.getDefaultAdoptionFilterState());
  }
});

test('ANT metadata retains the folder root and relative file paths during row processing', async () => {
  const row = createBatchRow('98501');
  const root = 'Folder.Release.2026';
  const files = ['video/Folder.Release.mkv', 'Folder.Release.nfo'];
  const previousAutoAdd = configValues.get('qui_auto_add_site_torrent');
  const previousQuiUrl = configValues.get('qui_base_url');
  configValues.set('qui_auto_add_site_torrent', false);
  configValues.set('qui_base_url', '');
  const requestStart = pageRequests.length;
  requestResponses = [];
  queueAntTorrentPage('98501', { root, files });
  let searchedMetadata;
  const trackers = [
    {
      site: 'FolderFixture',
      ready: () => true,
      async search(metadata) {
        searchedMetadata = metadata;
        assert.equal(api.candidateMatchesAntFiles(['Folder.Release.mkv'], metadata), false);
        assert.equal(
          api.candidateMatchesAntFiles([`${root}/video/Folder.Release.mkv`], metadata),
          true
        );
        return null;
      }
    }
  ];
  try {
    await api.processRow(row, 1, 1, trackers);
    assert.equal(pageRequests.length, requestStart + 1);
    assert.equal(searchedMetadata.rootFolder, root);
    assert.equal(searchedMetadata.filename, 'Folder.Release.mkv');
    assert.deepEqual(
      [...searchedMetadata.files].map((file) => file.path),
      files
    );
    assert.equal(row.antCrossSeedMetadata.rootFolder, root);
    assert.equal(api.getCachedRowProcessingData('98501').antMetadata.rootFolder, root);
    const restored = createBatchRow('98501');
    assert.equal(api.restoreCachedRowStatuses([restored]), 1);
    assert.equal(restored.antCrossSeedMetadata.rootFolder, root);
    assert.equal(api.getTorrentAction('98501'), '');
  } finally {
    if (previousAutoAdd === undefined) configValues.delete('qui_auto_add_site_torrent');
    else configValues.set('qui_auto_add_site_torrent', previousAutoAdd);
    if (previousQuiUrl === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousQuiUrl);
  }
});

test('folder matches require the ANT root and relative paths while single-file matches remain valid', () => {
  const folder = { filename: 'Movie.mkv', rootFolder: 'Movie.2026', files: ['Movie.mkv'] };
  for (const files of [
    [],
    ['Movie.mkv'],
    ['Other.Root/Movie.mkv'],
    ['Movie.2026/other/Movie.mkv']
  ]) {
    assert.equal(api.candidateMatchesAntFiles(files, folder, 'Movie.mkv'), false);
  }
  assert.equal(api.candidateMatchesAntFiles(['Movie.2026\\Movie.mkv'], folder), true);
  assert.equal(
    api.candidateMatchesAntFiles([{ name: 'Movie.mkv', path: 'Movie.2026/Movie.mkv' }], folder),
    true
  );
  const single = { ...folder, rootFolder: '' };
  assert.equal(api.candidateMatchesAntFiles(['Movie.mkv'], single), true);
  assert.equal(
    api.candidateMatchesAntFiles(['Movie.2026/Movie.mkv', 'Movie.2026/Movie.nfo'], single),
    true
  );
  assert.equal(api.candidateMatchesAntFiles([], single, 'Movie.mkv'), true);
  assert.equal(
    api.ptpTorrentMatches({ ReleaseName: 'Movie.mkv', FileList: ['Movie.mkv'] }, folder),
    false
  );
  assert.equal(
    api.ptpTorrentMatches({ ReleaseName: 'Movie.2026', FileList: ['Movie.mkv'] }, folder),
    true
  );
  assert.equal(
    api.ptpTorrentMatches({ ReleaseName: 'Other.Root', FileList: ['Movie.mkv'] }, folder),
    false
  );
  const entry = { id: '98502', attributes: { name: 'Movie.2026', seeders: 2 } };
  assert.equal(api.unit3dMatchToResult('Aither', 'https://aither.cc', entry, folder), null);
  assert.equal(
    api.unit3dMatchToResult(
      'Aither',
      'https://aither.cc',
      { ...entry, files: ['Movie.mkv'] },
      folder
    ),
    null
  );
  assert.equal(
    api.unit3dMatchToResult(
      'Aither',
      'https://aither.cc',
      { ...entry, files: ['Movie.2026/Movie.mkv'] },
      folder
    ).site,
    'Aither'
  );
});

test('BHD and HDB reject single-file or unverified results for ANT folders', async () => {
  const settings = ['bhd', 'bhd_api', 'bhd_rss', 'hdb', 'hdb_user', 'hdb_pass'];
  const previous = new Map(settings.map((key) => [key, configValues.get(key)]));
  for (const key of settings)
    configValues.set(key, key === 'bhd' || key === 'hdb' ? true : 'fixture');
  const metadata = {
    filename: 'AdapterFolder.mkv',
    rootFolder: 'AdapterFolder',
    files: ['AdapterFolder.mkv']
  };
  try {
    for (const files of [undefined, ['AdapterFolder.mkv'], ['AdapterFolder/AdapterFolder.mkv']]) {
      requestResponses = [
        {
          status: 200,
          responseText: JSON.stringify({
            results: [
              {
                name: 'AdapterFolder',
                seeders: 3,
                download_url: 'https://beyond-hd.me/download/98503',
                files
              }
            ]
          })
        }
      ];
      const bhd = await api.searchBhd(metadata);
      requestResponses = [
        {
          status: 200,
          responseText: JSON.stringify({
            data: [{ id: 98503, filename: 'AdapterFolder.torrent', seeders: 3, files }]
          })
        }
      ];
      const hdb = await api.searchHdb(metadata);
      assert.equal(Boolean(bhd), Boolean(files?.[0].includes('/')));
      assert.equal(Boolean(hdb), Boolean(files?.[0].includes('/')));
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('folder tracker caches are isolated from single-file rows and other folder layouts', async () => {
  const filename = 'SharedLayout.mkv';
  let calls = 0;
  const tracker = {
    site: 'LayoutCache',
    ready: () => true,
    async search() {
      calls += 1;
      return null;
    }
  };
  const single = { filename, files: [filename], rootFolder: '' };
  const folder = { ...single, rootFolder: 'SharedLayout' };
  const nested = { ...folder, files: [`nested/${filename}`] };
  await api.searchScopedTrackers(single, '98510', [tracker]);
  await api.searchScopedTrackers(folder, '98511', [tracker]);
  await api.searchScopedTrackers(nested, '98512', [tracker]);
  assert.equal(calls, 3);
  await api.searchScopedTrackers(folder, '98511', [tracker]);
  assert.equal(calls, 3);
  await api.searchScopedTrackers(folder, '98511', [tracker], true);
  assert.equal(calls, 4);
});

test('qui folder matches verify file paths and use the parent of the ANT root for follow-up', async () => {
  const settings = ['qui_base_url', 'qui_token'];
  const previous = new Map(settings.map((key) => [key, configValues.get(key)]));
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'fixture');
  const metadata = {
    filename: 'LocalFolder.mkv',
    rootFolder: 'LocalFolder',
    files: ['LocalFolder.mkv']
  };
  const items = [
    {
      name: 'LocalFolder.mkv',
      content_path: 'D:\\Media\\LocalFolder.mkv',
      save_path: 'D:\\Media',
      hash: 'single'
    },
    {
      name: 'LocalFolder',
      content_path: 'D:\\Media\\LocalFolder',
      save_path: 'D:\\Media',
      hash: 'folder'
    }
  ];
  api.cacheDelete(`qui-result:${metadata.filename}`);
  requestResponses = [
    { status: 200, responseText: JSON.stringify(items) },
    { status: 200, responseText: JSON.stringify([{ name: 'LocalFolder/LocalFolder.mkv' }]) }
  ];
  try {
    const matches = await api.searchqui(metadata.filename, metadata);
    assert.deepEqual(
      [...matches].map((item) => item.hash),
      ['folder']
    );
    assert.equal(
      api.getAntCrossSeedSavePath(matches[0], metadata.filename, '', metadata),
      'D:\\Media'
    );
    assert.equal(
      api.getAntCrossSeedSavePath(
        { contentPath: items[0].content_path, savePath: 'D:\\Media' },
        metadata.filename,
        '',
        metadata
      ),
      ''
    );
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('old filename-only caches cannot skip folder metadata resolution or restore unsafe matches', async () => {
  const id = '98520';
  const filename = 'CacheUpgrade.mkv';
  const match = {
    site: 'UpgradeFixture',
    title: filename,
    seeders: 3,
    downloadUrl: 'https://tracker.example/98520'
  };
  api.cacheSet(`ant-metadata-v2:${id}`, { filename });
  api.cacheSet(`ant-filename:${id}`, filename);
  api.cacheSet(`row-processing-v1:${id}`, { version: 1, filename, trackerMatches: [match] });
  api.cacheSet('tracker-results-v6:matches', { sites: { UpgradeFixture: { [filename]: match } } });
  api.setTrackerResultInIndexes('UpgradeFixture', filename, match);
  const row = createBatchRow(id);
  const tracker = { site: 'UpgradeFixture', ready: () => true };
  assert.equal(api.restoreCachedRowStatuses([row]), 0);
  assert.equal(api.collectBatchRows([row], [tracker], 0).batch.length, 1);
  parsedDocuments.set('upgrade-folder-metadata', {
    querySelectorAll: () => [{ textContent: filename }],
    querySelector: (selector) =>
      selector.includes('.filelist_path') ? { textContent: '/CacheUpgrade/' } : null
  });
  requestResponses = [{ status: 200, responseText: 'upgrade-folder-metadata' }];
  const metadata = await api.getAntMetadata(id, '741');
  assert.equal(metadata.rootFolder, 'CacheUpgrade');
  let calls = 0;
  const result = await api.searchScopedTrackers(metadata, id, [
    {
      ...tracker,
      async search() {
        calls += 1;
        return null;
      }
    }
  ]);
  assert.equal(calls, 1);
  assert.equal(result.matches.length, 0);
});

test('missing ANT roots block proven folder layouts while preserving a single file without an extension label', async () => {
  const previousUrl = configValues.get('qui_base_url');
  configValues.set('qui_base_url', '');
  try {
    for (const [index, files] of [
      ['MissingRoot.mkv', 'MissingRoot.nfo'],
      ['video/MissingRoot.mkv'],
      ['MissingRoot.mkv']
    ].entries()) {
      const id = String(98600 + index);
      requestResponses = [];
      queueAntTorrentPage(id, { files });
      let calls = 0;
      const row = createBatchRow(id);
      await api.processRow(row, 1, 1, [
        {
          site: `MissingRoot${id}`,
          ready: () => true,
          async search() {
            calls += 1;
            return null;
          }
        }
      ]);
      assert.equal(calls, index === 2 ? 1 : 0);
      assert.equal(api.getTorrentAction(id), index === 2 ? '' : 'broken');
      if (index < 2)
        assert.match(
          findDescendantByClass(row, 'ant-cross-seed-state').textContent,
          /root directory is missing/
        );
    }
  } finally {
    if (previousUrl === undefined) configValues.delete('qui_base_url');
    else configValues.set('qui_base_url', previousUrl);
  }
});

test('ANT file paths remain relative when an inner directory shares the root name', async () => {
  parsedDocuments.set('repeated-root-folder', {
    querySelectorAll: () => [{ textContent: 'Movie/Movie.mkv' }],
    querySelector: (selector) =>
      selector.includes('.filelist_path') ? { textContent: '/Movie/' } : null
  });
  requestResponses = [{ status: 200, responseText: 'repeated-root-folder' }];
  const metadata = await api.getAntMetadata('98610', '741');
  assert.equal(api.candidateMatchesAntFiles(['Movie/Movie.mkv'], metadata), false);
  assert.equal(api.candidateMatchesAntFiles(['Movie/Movie/Movie.mkv'], metadata), true);
  assert.equal(
    api.ptpTorrentMatches({ ReleaseName: 'Movie', FileList: ['Movie/Movie.mkv'] }, metadata),
    true
  );
});

test('completed cached folders retain full layout after the ANT metadata cache is cleared', () => {
  const id = '98620';
  const filename = 'CachedRoot.mkv';
  const metadata = {
    filename,
    rootFolder: 'CachedRoot',
    files: ['video/CachedRoot.mkv', 'CachedRoot.nfo']
  };
  api.cacheRowProcessingData(id, filename, [], [], [], 'completed', 'done', true, metadata);
  api.cacheSet(`ant-filename:${id}`, filename);
  api.cacheSet(`row-fully-completed-v1:${id}:${filename}`, {
    status: 'fully-completed',
    filename,
    torrentId: id
  });
  const match = {
    site: 'CachedRootFixture',
    title: filename,
    seeders: 4,
    downloadUrl: 'https://tracker.example/98620'
  };
  api.setTrackerResultInIndexes(match.site, filename, match);
  const row = createBatchRow(id);
  assert.equal(api.restoreCachedRowStatuses([row]), 1);
  assert.equal(row.antCrossSeedMetadata.rootFolder, metadata.rootFolder);
  api.cacheDelete(`ant-metadata-v3:${id}`);
  const batch = api.collectBatchRows([row], [{ site: match.site, ready: () => true }], 0);
  assert.equal(batch.batch.length, 0);
  assert.equal(row.antCrossSeedMetadata.rootFolder, metadata.rootFolder);
  assert.deepEqual([...row.antCrossSeedMetadata.files], metadata.files);
  assert.equal(findDescendantByClass(row, 'ant-cross-seed-match-add'), null);
  assert.equal(
    api.getAntCrossSeedSavePath(
      { contentPath: 'D:/Media/CachedRoot', raw: { files: ['CachedRoot/video/CachedRoot.mkv'] } },
      filename,
      '',
      row.antCrossSeedMetadata
    ),
    'D:/Media'
  );
  assert.equal(
    api.getAntCrossSeedSavePath(
      { contentPath: 'D:/Media/CachedRoot', raw: { files: ['CachedRoot/CachedRoot.mkv'] } },
      filename,
      '',
      row.antCrossSeedMetadata
    ),
    ''
  );
});

test('folder metadata survives processing, cached restoration, qui submission and adoption polling', async () => {
  const keys = [
    'qui_base_url',
    'qui_token',
    'qui_auto_add_site_torrent',
    'qui_auto_trigger_adoption'
  ];
  const previous = new Map(keys.map((key) => [key, configValues.get(key)]));
  const previousRequest = context.GM_xmlhttpRequest;
  const previousHref = context.location.href;
  const id = '98630';
  const root = 'Adoption.Folder';
  const filename = 'Feature.mkv';
  const paths = ['video/Feature.mkv', 'extras/Extra.mkv', 'Feature.nfo'];
  const fullPaths = paths.map((path) => `${root}/${path}`);
  const match = {
    site: 'FolderPipeline',
    title: root,
    seeders: 4,
    downloadUrl: 'https://tracker.example/download/98630'
  };
  configValues.set('qui_base_url', '');
  configValues.set('qui_auto_add_site_torrent', false);
  requestResponses = [];
  queueAntTorrentPage(id, { root, files: paths });
  const items = [
    { contentPath: 'D:/Elsewhere/Feature.mkv', files: ['Feature.mkv'] },
    { contentPath: `D:/Media/${root}`, files: [`${root}/Feature.mkv`, `${root}/extras/Extra.mkv`] },
    { contentPath: `D:/Media/${root}`, files: [`${root}/video/Feature.mkv`] },
    { contentPath: `D:/Media/${root}`, files: fullPaths }
  ].map(({ contentPath, files }, index) => ({
    addedOn: Math.floor(Date.now() / 1000) + 1,
    contentPath,
    hash: `folder-pipeline-${index}`,
    hosts: ['tracker.example'],
    name: filename,
    progress: 1,
    raw: {},
    savePath: contentPath.startsWith('D:/Elsewhere') ? 'D:/Elsewhere' : 'D:/Media',
    state: 'stalledUP',
    trackerHost: 'tracker.example',
    testFiles: files.map((name) => ({ name }))
  }));
  let listedItems = [];
  let clicks = 0;
  try {
    const originalRow = createBatchRow(id, '741');
    await api.processRow(originalRow, 1, 1, [
      { site: match.site, ready: () => true, search: async () => match }
    ]);
    api.cacheDelete(`ant-metadata-v3:${id}`);
    const row = createBatchRow(id, '741');
    assert.equal(api.restoreCachedRowStatuses([row]), 1);
    assert.deepEqual(
      [...row.antCrossSeedMetadata.files].map((file) => file.path),
      paths
    );
    const button = findDescendantByClass(row, 'ant-cross-seed-match-add');
    assert.ok(button, 'the verified tracker match must expose its submission control');
    configValues.set('qui_base_url', 'https://qui.example');
    configValues.set('qui_token', 'fixture');
    context.GM_xmlhttpRequest = (options) => {
      const hash = new URL(options.url).searchParams.get('hash');
      const response = hash ? items.find((item) => item.hash === hash).testFiles : listedItems;
      queueMicrotask(() => options.onload({ status: 200, responseText: JSON.stringify(response) }));
    };
    await button.listeners.click();
    await new Promise(setImmediate);
    api.stopquiAddPolling();
    const job = api.getquiAddJob(`${filename}:${match.site}:${match.downloadUrl}`);
    assert.ok(job);
    assert.equal(job.antMetadata.rootFolder, root);
    assert.deepEqual(
      [...job.antMetadata.files].map((file) => file.path),
      paths
    );
    for (const item of items.slice(0, 3)) {
      job.hash = item.hash; // Even an exact known hash must retain the ANT folder contract.
      assert.equal(await api.findVerifiedquiAddJobMatch([item], job), null);
    }
    job.hash = items[3].hash;
    assert.equal((await api.findVerifiedquiAddJobMatch([items[3]], job)).hash, items[3].hash);

    job.antVerifiedHash = items[3].hash;
    api.createAdoptionReadyMarker(job);
    assert.equal(await api.claimAdoptionReadyFlow(job), true);
    context.location.href = api.buildAdoptionReadyUrl(job);
    const marker = api.consumeAdoptionReadyMarker();
    assert.deepEqual(
      JSON.parse(JSON.stringify(marker.antMetadata)),
      JSON.parse(JSON.stringify(job.antMetadata))
    );
    configValues.set('qui_auto_trigger_adoption', true);
    documentElements.set(`torrent_${id}`, {
      querySelectorAll: () => [
        {
          click() {
            clicks += 1;
          },
          getAttribute: () => `return adopt('${id}');`
        }
      ]
    });
    const asAnt = (item) => ({
      added_on: item.addedOn,
      content_path: item.contentPath,
      hash: item.hash,
      name: item.name,
      progress: item.progress,
      save_path: item.savePath,
      state: item.state,
      tracker: 'https://anthelion.me/announce'
    });
    listedItems = items.slice(0, 3).map(asAnt);
    const waiting = await api.pollAdoptionReadyForqui(marker, null, Date.now(), Date.now() + 60000);
    assert.equal(waiting.state, 'waiting');
    assert.equal(clicks, 0);
    listedItems = [asAnt(items[3])];
    const adopted = await api.pollAdoptionReadyForqui(marker, null, Date.now(), Date.now() + 60000);
    assert.equal(adopted.state, 'adopted');
    assert.equal(clicks, 1);
    assert.deepEqual(api.consumeAdoptionReadyMarker().antMetadata, marker.antMetadata);
  } finally {
    api.stopquiAddPolling();
    api.clearquiAddJobs();
    const flow = api.getActiveAdoptionReadyFlow();
    if (flow) await api.releaseAdoptionReadyFlow(flow.token);
    documentElements.delete(`torrent_${id}`);
    context.GM_xmlhttpRequest = previousRequest;
    context.location.href = previousHref;
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('folder follow-up rejects an ANT single file and verifies every relative video before fallback submission', async () => {
  const keys = ['qui_base_url', 'qui_token', 'qui_auto_trigger_adoption'];
  const previous = new Map(keys.map((key) => [key, configValues.get(key)]));
  const previousRequest = context.GM_xmlhttpRequest;
  configValues.set('qui_base_url', 'https://qui.example');
  configValues.set('qui_token', 'fixture');
  configValues.set('qui_auto_trigger_adoption', true);
  const metadata = {
    filename: 'Followup.mkv',
    rootFolder: 'Followup',
    files: ['video/Followup.mkv', 'extras/Extra.mkv']
  };
  const job = {
    antMetadata: metadata,
    error: '',
    filename: metadata.filename,
    followUpRunAt: Date.now() + 60000,
    followUpStatus: 'pending',
    hash: 'folder-source',
    progress: 100,
    row: createBatchRow('98631'),
    savePath: 'D:/Media',
    site: 'FolderFollowup',
    sourceContentPath: 'D:/Media/Followup',
    sourceSavePath: 'D:/Media',
    state: 'complete'
  };
  let sourceFiles = [{ name: 'Followup/video/Followup.mkv' }];
  const posts = [];
  const torrent = createTorrentFile(metadata.filename);
  context.GM_xmlhttpRequest = (options) => {
    let response;
    if (options.method === 'POST') {
      posts.push(options);
      configValues.set('qui_auto_trigger_adoption', false); // Stop before the recheck loop.
      response = [];
    } else {
      const hash = new URL(options.url).searchParams.get('hash');
      response =
        hash === job.hash
          ? sourceFiles
          : hash
            ? [{ name: metadata.filename }]
            : [
                {
                  content_path: 'D:/Elsewhere/Followup.mkv',
                  hash: 'standalone-ant',
                  name: metadata.filename,
                  progress: 1,
                  save_path: 'D:/Elsewhere',
                  state: 'stalledUP',
                  tracker: 'https://anthelion.me/announce'
                }
              ];
    }
    queueMicrotask(() => options.onload({ status: 200, responseText: JSON.stringify(response) }));
  };
  try {
    api.setquiAddJob('folder-followup', job);
    await api.runquiCrossSeedFollowup('folder-followup');
    assert.equal(job.followUpStatus, 'pending');
    assert.equal(posts.length, 0);
    job.followUpRunAt = 0;
    await api.runquiCrossSeedFollowup('folder-followup');
    assert.equal(job.followUpStatus, 'failed');
    assert.equal(posts.length, 0);
    job.followUpStatus = 'pending';
    sourceFiles.push({ name: 'Followup/extras/Extra.mkv' });
    requestResponses = [{ status: 403, responseText: 'Forbidden' }];
    await api.runquiCrossSeedFollowup('folder-followup');
    assert.equal(job.followUpStatus, 'failed');
    assert.match(job.followUpError, /ANT torrent download returned HTTP 403.*sign in/);
    assert.equal(job.antVerifiedHash, undefined);
    assert.equal(posts.length, 0);
    job.followUpStatus = 'pending';
    requestResponses = [{ status: 200, response: torrent.response }];
    await api.runquiCrossSeedFollowup('folder-followup');
    assert.equal(job.followUpStatus, '', job.followUpError);
    assert.equal(posts.length, 1);
    assert.deepEqual(
      posts[0].data.entries.find(([name]) => name === 'savepath'),
      ['savepath', 'D:/Media']
    );
  } finally {
    api.clearquiAddJobs();
    context.GM_xmlhttpRequest = previousRequest;
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('legacy adoption-ready markers cannot authorize adoption without the new folder evidence', () => {
  const previousHref = context.location.href;
  const job = { filename: 'Legacy.mkv', groupId: '741', torrentId: '98632' };
  const token = api.createAdoptionReadyMarker(job);
  const key = `ant-adoption-filename-cross-seed:adoption-ready-token:${token}`;
  const marker = JSON.parse(storage.get(key));
  marker.version = 1;
  storage.set(key, JSON.stringify(marker));
  context.location.href = api.buildAdoptionReadyUrl(job);
  try {
    assert.equal(api.consumeAdoptionReadyMarker(), null);
  } finally {
    storage.delete(key);
    context.location.href = previousHref;
  }
});

test('adoption target mode updates the run button text and validates user API adoption counts', async () => {
  const previous = new Map(
    ['ant_api_key', 'ant_user_id', 'row_limit', 'use_adoption_target', 'target_adoption_count'].map(
      (key) => [key, configValues.get(key)]
    )
  );
  const runButton = { textContent: '' };
  documentNodes.set('#ant-cross-seed-run', runButton);
  const previousPageCount = pageRequests.length;
  try {
    configValues.set('row_limit', 15);
    configValues.set('use_adoption_target', false);
    configValues.set('target_adoption_count', 0);
    assert.equal(api.getRunButtonIdleText(15, true), 'Process next 15 adoption rows');

    configValues.set('use_adoption_target', true);
    assert.equal(api.getRunButtonIdleText(15, true), 'Process until adoption count reached');
    configValues.set('target_adoption_count', 25);
    assert.equal(api.getRunButtonIdleText(15, true), 'Process until adoption count reached (25)');
    api.refreshAdoptionViewFromSettings();
    assert.equal(runButton.textContent, 'Process until adoption count reached (25)');

    configValues.set('ant_api_key', '');
    configValues.set('ant_user_id', '');
    await assert.rejects(() => api.fetchAntUserAdoptionCount(), /ANT API key.*User access/);

    configValues.set('ant_api_key', 'secret-user-key');
    await assert.rejects(() => api.fetchAntUserAdoptionCount(), /numeric ANT user ID/);

    configValues.set('ant_user_id', '1646');
    api.resetAntApiPacing();
    requestResponses = [
      { status: 403, responseText: JSON.stringify({ status: 'failure', error: 'forbidden' }) }
    ];
    await assert.rejects(() => api.fetchAntUserAdoptionCount(), /ensure it has User access/);

    api.resetAntApiPacing();
    requestResponses = [
      { status: 200, responseText: JSON.stringify({ status: 'success', response: {} }) }
    ];
    await assert.rejects(() => api.fetchAntUserAdoptionCount(), /valid Adoptions count/);

    api.resetAntApiPacing();
    requestResponses = [
      {
        status: 200,
        responseText: JSON.stringify({
          status: 'success',
          response: { ID: 1646, Username: 'Kitty', Adoptions: 18 }
        })
      }
    ];
    const count = await api.fetchAntUserAdoptionCount();
    assert.equal(count, 18);
    const req = pageRequests.slice(previousPageCount).at(-1);
    assert.equal(
      req.url,
      'https://anthelion.me/api.php?action=user&method=getuserinfo&type=id&user=1646'
    );
    assert.equal(req.headers['X-API-Key'], 'secret-user-key');
  } finally {
    documentNodes.delete('#ant-cross-seed-run');
    requestResponses = [];
    api.resetAntApiPacing();
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('adoption target mode stops once current adoptions plus active submissions reach target and replaces failed ones', async () => {
  const previous = new Map(
    [
      'ant_api_key',
      'ant_user_id',
      'row_limit',
      'row_delay_seconds',
      'use_adoption_target',
      'target_adoption_count'
    ].map((key) => [key, configValues.get(key)])
  );
  const previousRows = filterRows;
  const previousCollect = context.__collectBatchRowsTestOverride;
  const previousProcess = context.__processRowTestOverride;
  const previousNow = nowOverride;
  const runButton = { textContent: '', disabled: false };
  const progressText = { textContent: '' };
  const progressBar = { value: 0, max: 0 };
  const progressDisplay = {
    dataset: {},
    querySelector(selector) {
      if (selector === 'progress') return progressBar;
      if (selector === '.ant-cross-seed-progress-text') return progressText;
      return null;
    }
  };
  documentNodes.set('#ant-cross-seed-run', runButton);
  documentNodes.set('#ant-cross-seed-progress', progressDisplay);
  try {
    nowOverride = 10000;
    configValues.set('ant_api_key', 'secret-user-key');
    configValues.set('ant_user_id', '1646');
    configValues.set('row_limit', 1);
    configValues.set('row_delay_seconds', 30);
    configValues.set('use_adoption_target', true);
    configValues.set('target_adoption_count', 20);
    api.clearquiAddJobs();
    storage.delete('ant-adoption-filename-cross-seed:adoption-ready-outcomes-v1');

    // Already adopted before baseline (must not double-count), failed job, and 1 active in-flight job.
    api.recordAdoptionReadyOutcome('prior-adopted-token', 'adopted');
    api.recordAdoptionReadyOutcome('prior-failed-token', 'failed');
    api.setquiAddJob('prior-adopted', {
      key: 'prior-adopted',
      torrentId: '9001',
      adoptionReadyToken: 'prior-adopted-token',
      progress: 100,
      state: 'stalledUP',
      followUpStatus: 'added'
    });
    api.setquiAddJob('prior-failed', {
      key: 'prior-failed',
      torrentId: '9002',
      adoptionReadyToken: 'prior-failed-token',
      progress: 100,
      state: 'stalledUP',
      followUpStatus: 'added'
    });
    api.setquiAddJob('prior-recheck-failed', {
      key: 'prior-recheck-failed',
      torrentId: '9003',
      progress: 100,
      state: 'stalledUP',
      followUpStatus: 'failed'
    });
    api.setquiAddJob('existing-inflight', {
      key: 'existing-inflight',
      torrentId: '9004',
      progress: 40,
      state: 'downloading'
    });
    // Duplicate job for the same torrentId must only count once.
    api.setquiAddJob('existing-inflight-dup', {
      key: 'existing-inflight-dup',
      torrentId: '9004',
      progress: 40,
      state: 'downloading'
    });

    nowOverride = 20000;
    const rows = ['101', '102', '103', '104'].map((id) => createBatchRow(id));
    filterRows = rows;
    let observedLimit = null;
    context.__collectBatchRowsTestOverride = (allRows, trackers, limit) => {
      observedLimit = limit;
      return {
        batch: allRows.map((row) => ({
          row,
          torrentId: row.dataset.antAdoptionTorrentId,
          groupId: '1',
          trackers
        })),
        stats: { rowCount: allRows.length, eligibleTotal: allRows.length }
      };
    };

    const processedIds = [];
    const seenProgress = [];
    context.__processRowTestOverride = async (_row, _idx, _total, _trackers, entry) => {
      processedIds.push(entry.torrentId);
      seenProgress.push(progressText.textContent);
      if (entry.torrentId === '101') {
        api.setquiAddJob('job-101', {
          key: 'job-101',
          torrentId: '101',
          progress: 10,
          state: 'downloading'
        });
      } else if (entry.torrentId === '102') {
        // Simulate job-101 failing its ANT recheck while row 102 submits a new job.
        api.getquiAddJob('job-101').followUpStatus = 'failed';
        api.setquiAddJob('job-102', {
          key: 'job-102',
          torrentId: '102',
          adoptionReadyToken: 'adopted-during-run',
          progress: 100,
          state: 'stalledUP',
          followUpStatus: 'added'
        });
        nowOverride += 1000;
        api.recordAdoptionReadyOutcome('adopted-during-run', 'adopted');
      } else if (entry.torrentId === '103') {
        api.setquiAddJob('job-103', {
          key: 'job-103',
          torrentId: '103',
          progress: 5,
          state: 'downloading'
        });
      }
      return { delayMs: 0 };
    };

    // Baseline 17 + 1 existing in-flight (9004) = 18; needs 2 more.
    // Row 101 adds 1 (19); row 102 adds 1 (adopted during run) while 101 fails (still 19);
    // Row 103 adds 1 (20) -> stops immediately before row 104!
    api.resetAntApiPacing();
    requestResponses = [
      {
        status: 200,
        responseText: JSON.stringify({ status: 'success', response: { ID: 1646, Adoptions: 17 } })
      }
    ];
    await api.run();

    assert.equal(observedLimit, 0);
    assert.deepEqual(processedIds, ['101', '102', '103']);
    assert.match(seenProgress[0], /Current adoptions: 17\/20, 1 in progress, 2 more to process/);
    assert.match(seenProgress[1], /Current adoptions: 17\/20, 2 in progress, 1 more to process/);
    assert.match(seenProgress[2], /Current adoptions: 18\/20, 1 in progress, 1 more to process/);
    assert.equal(progressDisplay.dataset.state, 'complete');
    assert.match(
      progressText.textContent,
      /target adoption count \(20\) will be reached when 2 in-progress adoptions complete \(Current adoptions: 18\/20, 2 in progress, 0 more to process\)/
    );

    // Starting another run when current + in-flight already reaches 20 stops before processing any rows.
    processedIds.length = 0;
    nowOverride += 1000;
    api.resetAntApiPacing();
    requestResponses = [
      {
        status: 200,
        responseText: JSON.stringify({ status: 'success', response: { ID: 1646, Adoptions: 18 } })
      }
    ];
    await api.run();
    assert.deepEqual(processedIds, []);
    assert.match(progressText.textContent, /will be reached when 2 in-progress adoptions complete/);

    // Single-row manual processing bypasses adoption target mode.
    await api.run(rows[3]);
    assert.deepEqual(processedIds, ['104']);
  } finally {
    api.clearquiAddJobs();
    storage.delete('ant-adoption-filename-cross-seed:adoption-ready-outcomes-v1');
    documentNodes.delete('#ant-cross-seed-run');
    documentNodes.delete('#ant-cross-seed-progress');
    filterRows = previousRows;
    context.__collectBatchRowsTestOverride = previousCollect;
    context.__processRowTestOverride = previousProcess;
    nowOverride = previousNow;
    requestResponses = [];
    api.resetAntApiPacing();
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('settings panel arranges every field into grouped sections with collapsible advanced blocks and leaves ANT user ID unmasked', () => {
  const previousKey = configValues.get('ant_api_key');
  const previousUser = configValues.get('ant_user_id');
  const previousFields = context.GM_config.fields;
  const fieldNames = Object.keys(
    source
      .match(/const fields = \{([\s\S]*?)\n  \};\n\n  const SENSITIVE_CONFIG_FIELDS/)?.[1]
      .split('\n')
      .reduce((acc, line) => {
        const match = line.match(/^    ([a-z0-9_]+):/);
        if (match) acc[match[1]] = true;
        return acc;
      }, {}) || {}
  );
  assert.ok(fieldNames.length > 50);

  const root = context.document.createElement('div');
  root.id = 'ANTAdoptionFilenameCrossSeedConfig';
  const buttons = context.document.createElement('div');
  buttons.id = 'ANTAdoptionFilenameCrossSeedConfig_buttons_holder';
  buttons.before = (node) => {
    node.parentNode = root;
    root.children.splice(root.children.indexOf(buttons), 0, node);
  };
  root.appendChild(buttons);

  const mockFields = {};
  for (const name of fieldNames) {
    const wrapper = context.document.createElement('div');
    wrapper.classList = { toggle() {} };
    const node = context.document.createElement('input');
    node.type = 'text';
    node.value = '';
    mockFields[name] = { wrapper, node };
  }
  context.GM_config.fields = mockFields;
  const doc = {
    createElement: (tag) => context.document.createElement(tag),
    querySelector: (selector) => {
      if (selector === '#ANTAdoptionFilenameCrossSeedConfig') return root;
      if (selector === '#ANTAdoptionFilenameCrossSeedConfig_buttons_holder') return buttons;
      return null;
    }
  };
  try {
    api.arrangeSettingsPanel(doc);
    const placedFields = [];
    const advancedDetails = [];
    const visit = (node) => {
      if (node.dataset?.configField) placedFields.push(node.dataset.configField);
      if (
        String(node.tagName || '').toLowerCase() === 'details' &&
        String(node.className).includes('ant-config-advanced')
      ) {
        advancedDetails.push(node);
      }
      for (const child of node.children || []) visit(child);
    };
    visit(root);

    assert.equal(placedFields.length, fieldNames.length);
    assert.deepEqual(new Set(placedFields), new Set(fieldNames));
    assert.equal(advancedDetails.length, 2);
    assert.ok(advancedDetails.every((el) => !el.open));
    const advancedFieldNames = new Set();
    const collectAdvancedFields = (node) => {
      if (node.dataset?.configField) advancedFieldNames.add(node.dataset.configField);
      for (const child of node.children || []) collectAdvancedFields(child);
    };
    for (const details of advancedDetails) collectAdvancedFields(details);
    for (const field of [
      'scan_delay_seconds',
      'use_estimated_orbs_per_gib',
      'stop_at_adoption_limit',
      'row_delay_seconds',
      'tracker_scope'
    ]) {
      assert.ok(advancedFieldNames.has(field), `expected ${field} inside an advanced section`);
    }

    configValues.set('ant_api_key', 'secret-api-key');
    configValues.set('ant_user_id', '1646');
    api.maskSensitiveConfigFields(doc);
    assert.equal(mockFields.ant_api_key.node.type, 'password');
    assert.equal(mockFields.ant_user_id.node.type, 'text');
    assert.equal(mockFields.ant_user_id.node.value, '');
  } finally {
    context.GM_config.fields = previousFields;
    if (previousKey === undefined) configValues.delete('ant_api_key');
    else configValues.set('ant_api_key', previousKey);
    if (previousUser === undefined) configValues.delete('ant_user_id');
    else configValues.set('ant_user_id', previousUser);
  }
});

test('AvistaZ, CinemaZ, and PHD authenticate, search by IMDb ID, and match space-separated extensionless filenames', async () => {
  const keys = [
    'avistaz',
    'avistaz_user',
    'avistaz_pass',
    'avistaz_pid',
    'avistaz_token',
    'cinemaz',
    'cinemaz_token',
    'phd',
    'phd_user',
    'phd_pass',
    'phd_pid',
    'phd_token'
  ];
  const previous = new Map(keys.map((key) => [key, configValues.get(key)]));
  const metadata = {
    filename: 'Oldboy.2003.1080p.BluRay.H.264-GRP.mkv',
    files: [
      {
        name: 'Oldboy.2003.1080p.BluRay.H.264-GRP.mkv',
        path: 'Oldboy.2003.1080p.BluRay.H.264-GRP.mkv',
        size: 1000
      }
    ],
    imdbId: 'tt0364569',
    rootFolder: ''
  };
  try {
    const definitions = api.getTrackerDefinitions();
    const avistaz = definitions.find((tracker) => tracker.site === 'AvistaZ');
    const cinemaz = definitions.find((tracker) => tracker.site === 'CinemaZ');
    const phd = definitions.find((tracker) => tracker.site === 'PHD');
    assert.ok(avistaz && cinemaz && phd);

    configValues.set('avistaz', true);
    configValues.set('avistaz_user', 'user1');
    configValues.set('avistaz_pass', 'pass1');
    configValues.set('avistaz_pid', 'pid1');
    configValues.set('avistaz_token', '');
    assert.equal(avistaz.ready(metadata), true);
    assert.equal(avistaz.ready({ ...metadata, imdbId: '' }), false);

    // Login when token is missing, then match space-separated extensionless file_name and pick highest seeders.
    requestedOptions.length = 0;
    requestResponses = [
      { status: 201, responseText: JSON.stringify({ token: 'fresh-az-token' }) },
      {
        status: 200,
        responseText: JSON.stringify({
          data: [
            {
              file_name: 'Oldboy 2003 1080p BluRay H 264-OTHER',
              seed: 99,
              download: 'https://avistaz.to/rss/download/pid1/1.torrent',
              url: 'https://avistaz.to/torrent/1'
            },
            {
              file_name: 'Oldboy 2003 1080p BluRay H 264-GRP.mp4',
              seed: 50,
              download: 'https://avistaz.to/rss/download/pid1/2.torrent',
              url: 'https://avistaz.to/torrent/2'
            },
            {
              file_name: 'Oldboy 2003 1080p BluRay H 264-GRP',
              seed: 4,
              download: 'https://avistaz.to/rss/download/pid1/3.torrent',
              url: 'https://avistaz.to/torrent/3'
            },
            {
              file_name: 'Oldboy 2003 1080p BluRay H.264-GRP',
              seed: 12,
              download: 'https://avistaz.to/rss/download/pid1/4.torrent',
              url: 'https://avistaz.to/torrent/4'
            }
          ]
        })
      }
    ];
    const azMatch = await avistaz.search(metadata);
    assert.equal(configValues.get('avistaz_token'), 'fresh-az-token');
    assert.equal(requestedOptions[0].url, 'https://avistaz.to/api/v1/jackett/auth');
    assert.equal(requestedOptions[0].method, 'POST');
    assert.equal(
      requestedOptions[1].url,
      'https://avistaz.to/api/v1/jackett/torrents?imdb=tt0364569'
    );
    assert.equal(requestedOptions[1].headers.Authorization, 'Bearer fresh-az-token');
    assert.deepEqual(
      { ...azMatch },
      {
        site: 'AvistaZ',
        seeders: 12,
        downloadUrl: 'https://avistaz.to/rss/download/pid1/4.torrent',
        detailsUrl: 'https://avistaz.to/torrent/4',
        title: 'Oldboy.2003.1080p.BluRay.H.264-GRP'
      }
    );

    // Rejects folder torrents when no file paths are provided.
    assert.equal(
      api.avistazMatchToResult(
        'AvistaZ',
        {
          file_name: 'Oldboy 2003 1080p BluRay H 264-GRP',
          seed: 5,
          download: 'https://avistaz.to/rss/download/pid1/5.torrent'
        },
        { ...metadata, rootFolder: 'Oldboy.2003.1080p.BluRay.H.264-GRP' }
      ),
      null
    );

    // Matches ANT filenames containing mixed spaces and periods against space-separated AvistaZ names.
    assert.ok(
      api.avistazMatchToResult(
        'CinemaZ',
        {
          file_name: 'Horror High DVDRip x264-CG',
          seed: 3,
          download: 'https://cinemaz.to/rss/download/pid1/6.torrent'
        },
        {
          filename: 'Horror High.DVDRip.x264-CG.mkv',
          files: [
            {
              name: 'Horror High.DVDRip.x264-CG.mkv',
              path: 'Horror High.DVDRip.x264-CG.mkv',
              size: 100
            }
          ],
          imdbId: 'tt0000001',
          rootFolder: ''
        }
      )
    );

    // CinemaZ treats JSON HTTP 404 as no matches rather than an error, and rejects HTML 404.
    configValues.set('cinemaz', true);
    configValues.set('cinemaz_token', 'cz-token');
    requestResponses = [{ status: 404, responseText: '{"message":"No torrents found"}' }];
    assert.equal(await cinemaz.search(metadata), null);
    requestResponses = [{ status: 404, responseText: '<html>Not Found</html>' }];
    await assert.rejects(cinemaz.search(metadata), /HTTP 404/);

    // PHD re-authenticates once on HTTP 412 and retries search.
    configValues.set('phd', true);
    configValues.set('phd_user', 'phduser');
    configValues.set('phd_pass', 'phdpass');
    configValues.set('phd_pid', 'phdpid');
    configValues.set('phd_token', 'stale-phd-token');
    requestedOptions.length = 0;
    requestResponses = [
      { status: 412, responseText: '{"message":"Token expired"}' },
      { status: 200, responseText: JSON.stringify({ token: 'new-phd-token' }) },
      {
        status: 200,
        responseText: JSON.stringify({
          data: [
            {
              file_name: 'Oldboy 2003 1080p BluRay H 264-GRP',
              seed: 7,
              download: 'https://privatehd.to/rss/download/phdpid/9.torrent',
              url: 'https://privatehd.to/torrent/9'
            }
          ]
        })
      }
    ];
    const phdMatch = await phd.search(metadata);
    assert.equal(configValues.get('phd_token'), 'new-phd-token');
    assert.equal(requestedOptions[1].url, 'https://privatehd.to/api/v1/jackett/auth');
    assert.equal(requestedOptions[2].headers.Authorization, 'Bearer new-phd-token');
    assert.equal(phdMatch.site, 'PHD');
    assert.equal(phdMatch.seeders, 7);

    // Redacts PID in debug URLs and sensitive objects without touching groupId.
    assert.equal(
      api.redactDebugUrl('https://avistaz.to/rss/download/secretpid/4.torrent'),
      'https://avistaz.to/rss/download/[redacted]/4.torrent'
    );
    assert.deepEqual(
      { ...api.sanitizeDebugValue({ avistaz_pid: 'secretpid', groupId: '12345' }) },
      {
        avistaz_pid: '[redacted]',
        groupId: '12345'
      }
    );
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) configValues.delete(key);
      else configValues.set(key, value);
    }
  }
});

test('unignoreVisibleIgnoredRows only clears visible ignored rows, removes ignored status text, and updates the filter button', async () => {
  const previousRows = filterRows;
  const previousConfirm = context.confirm;
  const previousButton = documentNodes.get('#ant-adoption-unignore-visible');
  const unignoreButton = context.document.createElement('button');
  documentNodes.set('#ant-adoption-unignore-visible', unignoreButton);

  const makeRow = (id, action, bountyPerGib, statusText = '') => {
    const select = { value: action };
    let stateRemoved = false;
    const stateMarker = statusText
      ? {
          textContent: statusText,
          dataset: { state: 'skipped' },
          remove() {
            stateRemoved = true;
          }
        }
      : null;
    return {
      hidden: false,
      style: {},
      classList: {
        contains: (name) => name === 'zeroseed',
        add() {},
        remove() {},
        toggle() {}
      },
      dataset: {
        antAdoptionTorrentId: id,
        antAdoptionAction: action,
        antAdoptionBountyGib: String(bountyPerGib),
        antAdoptionBounty: '500000',
        antAdoptionSizeGib: '2',
        antAdoptionMetadata: 'BluRay / MKV / H264 / 1080p',
        antAdoptionSeeding: '0'
      },
      querySelector(selector) {
        if (selector === '.ant-adoption-action select') return select;
        if (selector === '.ant-cross-seed-state') return stateRemoved ? null : stateMarker;
        return null;
      },
      _select: select,
      isStateRemoved: () => stateRemoved
    };
  };

  const visibleIgnored = makeRow('99701', 'ignored', 300000, 'ignored: no tracker matches');
  const hiddenIgnored = makeRow('99702', 'ignored', 50000, 'ignored: no tracker matches');
  const visibleGrabbed = makeRow('99703', 'grabbed', 300000);
  filterRows = [visibleIgnored, hiddenIgnored, visibleGrabbed];
  api.setTorrentAction('99701', 'ignored');
  api.setTorrentAction('99702', 'ignored');
  api.setTorrentAction('99703', 'grabbed');
  api.cacheRowProcessingData(
    '99701',
    'Unignored.2025.1080p.mkv',
    [{ site: 'PTP' }],
    [],
    [],
    'ignored: no tracker matches',
    'skipped',
    true,
    { filename: 'Unignored.2025.1080p.mkv', files: [], imdbId: 'tt0099701', rootFolder: '' }
  );
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    minimumBountyPerGib: 200000,
    minimumBounty: 0,
    maximumSizeGib: 0,
    useEstimatedOrbsPerGib: false,
    hideBelowBountyThreshold: true,
    hideBelowMinimumBounty: false,
    hideAboveMaximumSize: false,
    hideExcludedFormats: false,
    hideIgnoredRows: false,
    hideGrabbedRows: false,
    hideNotEnoughOrbsRows: false,
    hideAlreadyAdoptedRows: false,
    showOnlyGrabbedRows: false,
    skipTrumpable: false,
    seedingFilter: 'All rows'
  });

  try {
    api.applyAdoptionFilters(false);
    assert.equal(visibleIgnored.hidden, false);
    assert.equal(hiddenIgnored.hidden, true);
    assert.equal(unignoreButton.textContent, 'Unignore showing ignored (1)');
    assert.equal(unignoreButton.disabled, false);

    // Declining confirmation leaves all rows unchanged.
    context.confirm = () => false;
    assert.equal(await api.unignoreVisibleIgnoredRows(), 0);
    assert.equal(api.getTorrentAction('99701'), 'ignored');
    assert.equal(visibleIgnored.isStateRemoved(), false);

    // Confirming clears only the visible ignored row and removes its stale ignored status.
    context.confirm = () => true;
    assert.equal(await api.unignoreVisibleIgnoredRows(), 1);
    assert.equal(api.getTorrentAction('99701'), '');
    assert.equal(visibleIgnored.dataset.antAdoptionAction, '');
    assert.equal(visibleIgnored._select.value, '');
    assert.equal(visibleIgnored.isStateRemoved(), true);
    assert.equal(api.getTorrentAction('99702'), 'ignored');
    assert.equal(hiddenIgnored.isStateRemoved(), false);
    assert.equal(api.getTorrentAction('99703'), 'grabbed');
    assert.equal(unignoreButton.textContent, 'Unignore showing ignored (0)');
    assert.equal(unignoreButton.disabled, true);

    // Reloading cached status for an unignored row does not re-display stale "ignored:" text.
    const reloadRow = createBatchRow('99701');
    api.restoreCachedRowStatuses([reloadRow]);
    assert.equal(reloadRow.querySelector('.ant-cross-seed-state')?.textContent, 'no matches');
  } finally {
    filterRows = previousRows;
    context.confirm = previousConfirm;
    if (previousButton === undefined) documentNodes.delete('#ant-adoption-unignore-visible');
    else documentNodes.set('#ant-adoption-unignore-visible', previousButton);
    api.setTorrentAction('99701', '');
    api.setTorrentAction('99702', '');
    api.setTorrentAction('99703', '');
    api.cacheDelete('row-processing-v1:99701');
  }
});

test('all console logging is gated behind the debug_logging setting', async () => {
  const previousDebug = configValues.get('debug_logging');
  const previousHref = context.location.href;
  const previousConsole = {
    log: context.console.log,
    info: context.console.info,
    warn: context.console.warn,
    error: context.console.error
  };
  const calls = [];
  for (const method of ['log', 'info', 'warn', 'error']) {
    context.console[method] = (...args) => calls.push({ method, args });
  }
  context.location.href =
    'https://anthelion.me/torrents.php?type=adoption&page=1&ant_adoption_filtered=1';
  try {
    configValues.set('debug_logging', false);
    api.applyAdoptionFilters(false);
    await api.searchScopedTrackers(
      { filename: 'SilentError.mkv', imdbId: 'tt0000001' },
      '99801',
      [
        {
          site: 'PTP',
          ready: () => true,
          search: async () => {
            throw new Error('silent fail');
          }
        }
      ],
      true
    );
    assert.equal(calls.length, 0);

    configValues.set('debug_logging', true);
    api.applyAdoptionFilters(false);
    await api.searchScopedTrackers(
      { filename: 'LoudError.mkv', imdbId: 'tt0000002' },
      '99802',
      [
        {
          site: 'PTP',
          ready: () => true,
          search: async () => {
            throw new Error('loud fail');
          }
        }
      ],
      true
    );
    assert.ok(calls.some((entry) => entry.method === 'info'));
    assert.ok(calls.some((entry) => entry.method === 'log'));
    assert.ok(calls.some((entry) => entry.method === 'warn'));
  } finally {
    Object.assign(context.console, previousConsole);
    context.location.href = previousHref;
    if (previousDebug === undefined) configValues.delete('debug_logging');
    else configValues.set('debug_logging', previousDebug);
  }
});

test('torrent page trumpable reason marks the row trumpable and ignored, skips lookups, and hides when skipTrumpable is enabled', async () => {
  const previousRows = filterRows;
  const previousSkip = configValues.get('skip_trumpable');
  const row = createBatchRow('99850', '77850');
  row.dataset.antAdoptionTrumpable = 'false';
  filterRows = [row];
  const baseFilterState = {
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    excludedFormats: [],
    exclusionGroups: [],
    selectedReleaseGroups: [],
    maximumSizeGiB: 0,
    hideIgnoredRows: false,
    hideGrabbedRows: false,
    hideBrokenRows: false,
    hideNotEnoughOrbsRows: false,
    hideAlreadyAdoptedRows: false,
    skipTrumpable: true,
    skipSeededTorrents: false,
    seedingFilter: 'All rows'
  };
  api.setFilterState(baseFilterState);
  let trackerSearched = false;
  const tracker = {
    site: 'PTP',
    ready: () => true,
    search: async () => {
      trackerSearched = true;
      return null;
    }
  };
  queueAntTorrentPage('99850', {
    trumpableReason: 'Hardcoded English subtitles',
    files: ['Example.mkv']
  });

  try {
    api.applyAdoptionFilters(false);
    assert.equal(row.hidden, false);

    const outcome = await api.processRow(
      row,
      1,
      1,
      [tracker],
      { torrentId: '99850', groupId: '77850', trackers: [tracker] },
      false
    );
    assert.equal(outcome?.delayMs, 5000);
    assert.equal(outcome?.skipReason, 'ignored: trumpable - Hardcoded English subtitles');
    assert.equal(trackerSearched, false);
    assert.equal(row.dataset.antAdoptionTrumpable, 'true');
    assert.equal(row.dataset.antAdoptionAction, 'ignored');
    assert.equal(api.getTorrentAction('99850'), 'ignored');
    assert.equal(row.hidden, true);
    assert.equal(
      row.querySelector('.ant-cross-seed-state')?.textContent,
      'ignored: trumpable - Hardcoded English subtitles'
    );

    // Unchecking Hide trumpable rows reveals the row while keeping its persisted Ignored action.
    api.setFilterState({
      ...baseFilterState,
      skipTrumpable: false
    });
    api.applyAdoptionFilters(false);
    assert.equal(row.hidden, false);
    assert.equal(api.getTorrentAction('99850'), 'ignored');
  } finally {
    api.setTorrentAction('99850', '');
    filterRows = previousRows;
    api.setFilterState(null);
    if (previousSkip === undefined) configValues.delete('skip_trumpable');
    else configValues.set('skip_trumpable', previousSkip);
  }
});

test('batch progress text shows the skip reason and wait duration for skipped ANT rows', async () => {
  const oldConfig = new Map(configValues);
  const previousRows = filterRows;
  const previousProgress = documentNodes.get('#ant-cross-seed-progress');
  const progressLabel = { textContent: '' };
  const progressBar = { max: 1, value: 0 };
  const progressMessages = [];
  Object.defineProperty(progressLabel, 'textContent', {
    get() {
      return progressMessages.at(-1) || '';
    },
    set(value) {
      progressMessages.push(String(value));
    }
  });
  documentNodes.set('#ant-cross-seed-progress', {
    dataset: {},
    hidden: true,
    querySelector(selector) {
      if (selector === 'progress') return progressBar;
      if (selector === '.ant-cross-seed-progress-text') return progressLabel;
      return null;
    }
  });

  const first = createBatchRow('99861', '77861');
  const second = createBatchRow('99862', '77862');
  first.dataset.antAdoptionTrumpable = 'false';
  second.dataset.antAdoptionTrumpable = 'false';
  filterRows = [first, second];
  configValues.set('tracker_scope', 'No lookup trackers');
  configValues.set('qui_base_url', 'http://localhost:7476');
  configValues.set('qui_token', 'token');
  configValues.set('row_limit', 2);
  configValues.set('use_cache', false);
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    hideBelowBountyThreshold: false,
    excludedFormats: [],
    exclusionGroups: [],
    selectedReleaseGroups: [],
    maximumSizeGiB: 0,
    hideIgnoredRows: false,
    hideGrabbedRows: false,
    hideBrokenRows: false,
    hideNotEnoughOrbsRows: false,
    hideAlreadyAdoptedRows: false,
    skipTrumpable: true,
    skipSeededTorrents: false,
    seedingFilter: 'All rows'
  });

  requestResponses = [];
  queueAntTorrentPage('99862', { adoptable: false });
  queueAntTorrentPage('99861', { trumpableReason: 'Hardcoded English subtitles' });

  try {
    await withInstantTimers(() => api.run());
    assert.ok(
      progressMessages.some(
        (msg) =>
          msg.includes('ignored: trumpable - Hardcoded English subtitles') &&
          msg.includes('waiting 5s before the next row')
      )
    );
    assert.ok(progressMessages.at(-1).includes('2 skipped'));
  } finally {
    api.setTorrentAction('99861', '');
    api.setTorrentAction('99862', '');
    filterRows = previousRows;
    api.setFilterState(null);
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
    if (previousProgress === undefined) documentNodes.delete('#ant-cross-seed-progress');
    else documentNodes.set('#ant-cross-seed-progress', previousProgress);
  }
});

test('resurrection pages scan HTML following URL sorting, hide native search, parse Freeleech/Reward rows, and store separately from adoption scans', async () => {
  const oldConfig = new Map(configValues);
  const previousHref = context.location.href;
  const previousSearchForm = documentNodes.get('form.search_form[name="dead"]');
  const requestStart = pageRequests.length;
  context.location.href = 'https://anthelion.me/torrents.php?type=dead&order=Size&way=ASC';
  configValues.set('scan_page_count', 3);
  configValues.set('scan_delay_seconds', 2);
  api.resetFilteredScanCache();

  const searchBox = { hidden: false };
  const searchForm = {
    closest(selector) {
      return selector === '.box' ? searchBox : null;
    }
  };
  documentNodes.set('form.search_form[name="dead"]', searchForm);

  const makeDeadRow = (torrentId, groupId, title, sizeText, ageText, rewardText, trumpable) => {
    const downloadLink = {
      getAttribute(name) {
        return name === 'href'
          ? `torrents.php?action=download&id=${torrentId}&torrent_pass=0`
          : null;
      }
    };
    const titleLink = {
      nodeType: 1,
      textContent: title,
      matches(selector) {
        return selector.includes('a[data-title]');
      },
      getAttribute(name) {
        return name === 'href' ? `torrents.php?id=${groupId}&torrentid=${torrentId}` : null;
      }
    };
    const trumpNode = {
      nodeType: 1,
      textContent: 'Trumpable',
      matches(selector) {
        return selector.includes('.torrent_label') || selector.includes('.tl_trumpable');
      }
    };
    const freeNode = {
      nodeType: 1,
      textContent: 'Freeleech! (5d,17h)',
      matches(selector) {
        return selector.includes('.torrent_label');
      }
    };
    const doubleSeedNode = {
      nodeType: 1,
      textContent: 'Double Seed! (5d,17h)',
      matches(selector) {
        return selector.includes('.torrent_label');
      }
    };
    const nodes = [
      titleLink,
      {
        nodeType: 3,
        nodeValue: ' [2013] - 720p / WEB / H264 / AAC / MP4 / NOGROUP / ',
        textContent: ' [2013] - 720p / WEB / H264 / AAC / MP4 / NOGROUP / '
      },
      ...(trumpable ? [trumpNode, { nodeType: 3, nodeValue: ' / ', textContent: ' / ' }] : []),
      freeNode,
      { nodeType: 3, nodeValue: ' / ', textContent: ' / ' },
      doubleSeedNode
    ];
    for (let i = 0; i < nodes.length; i += 1) {
      nodes[i].nextSibling = nodes[i + 1] || null;
    }
    const row = {
      outerHTML: `<tr class="torrent torrent_row zeroseed"><td><a href="torrents.php?action=download&amp;id=${torrentId}&amp;torrent_pass=0">DL</a><a href="torrents.php?id=${groupId}&amp;torrentid=${torrentId}">${title}</a></td><td>${sizeText}</td><td>${ageText}</td><td>${rewardText}</td></tr>`,
      classList: {
        contains(name) {
          return ['torrent', 'torrent_row', 'zeroseed'].includes(name);
        }
      },
      childNodes: nodes,
      children: [
        { textContent: title },
        { textContent: sizeText },
        { textContent: ageText },
        { textContent: rewardText }
      ],
      dataset: {},
      textContent: `${title} [2013] - 720p / WEB / H264 / AAC / MP4 / NOGROUP ${trumpable ? 'Trumpable' : ''}`,
      querySelector(selector) {
        if (selector.includes('action=download')) return downloadLink;
        if (selector.includes('torrentid=')) return titleLink;
        if (selector.includes('.tl_trumpable')) return trumpable ? trumpNode : null;
        return null;
      }
    };
    return row;
  };

  const makeDeadDoc = (rows, nextPage) => {
    const headerRow = {
      children: ['Torrent', 'Size ↑', 'Dead Since', 'Reward', 'Snatches', 'Leechers'].map(
        (text) => ({
          textContent: text,
          classList: { contains: () => false }
        })
      )
    };
    const table = {
      querySelector(selector) {
        if (selector.includes('colhead')) return headerRow;
        return null;
      },
      querySelectorAll(selector) {
        return selector === 'tr.torrent.torrent_row' ? rows : [];
      }
    };
    const pageLinks = nextPage
      ? [{ getAttribute: () => `torrents.php?type=dead&order=Size&way=ASC&page=${nextPage}` }]
      : [{ getAttribute: () => 'torrents.php?type=dead&order=Size&way=ASC&page=1' }];
    return {
      querySelector(selector) {
        if (selector === 'tr.torrent.torrent_row') return rows[0] ? { closest: () => table } : null;
        if (selector.includes('pager_next')) return null;
        return null;
      },
      querySelectorAll(selector) {
        if (selector === 'table') return [table];
        if (selector.includes('.linkbox')) return pageLinks;
        return [];
      }
    };
  };

  const row1 = makeDeadRow(
    '107609',
    '669559',
    'Claudiu & the Fish',
    '87.94 MiB',
    '8 months, 2 weeks ago',
    '250,000 Orbs',
    true
  );
  const row2 = makeDeadRow(
    '107610',
    '669560',
    'Second Dead Film',
    '1.00 GiB',
    '1 year, 1 month ago',
    '500,000 Orbs',
    false
  );
  const html1 = '<html>dead-page-1</html>';
  const html2 = '<html>dead-page-2</html>';
  parsedDocuments.set(html1, makeDeadDoc([row1], 2));
  parsedDocuments.set(html2, makeDeadDoc([row1, row2], null));
  requestResponses = [
    { status: 200, responseText: html1 },
    { status: 200, responseText: html2 }
  ];

  const button = { textContent: '' };
  try {
    assert.equal(api.hideNativeResurrectionSearch(), true);
    assert.equal(searchBox.hidden, true);
    const removedLinkboxes = [];
    const mockRoot = {
      querySelectorAll(selector) {
        if (selector !== '.linkbox') return [];
        return [
          {
            querySelector: (sel) => (sel.includes('page=') ? {} : null),
            remove: () => removedLinkboxes.push('top-pager')
          },
          {
            querySelector: () => null,
            remove: () => removedLinkboxes.push('nav-links')
          },
          {
            querySelector: (sel) => (sel.includes('page=') ? {} : null),
            remove: () => removedLinkboxes.push('bottom-pager')
          }
        ];
      }
    };
    assert.equal(api.removeResurrectionScanPagination(mockRoot), 2);
    assert.deepEqual(removedLinkboxes, ['top-pager', 'bottom-pager']);
    assert.equal(api.getAdoptionReleaseGroup(row1), 'NOGROUP');

    await withInstantTimers(() => api.scanResurrectionPages(button));
    const scannedUrls = pageRequests.slice(requestStart).map((req) => req.url);
    assert.deepEqual(scannedUrls, [
      'https://anthelion.me/torrents.php?type=dead&order=Size&way=ASC&page=1',
      'https://anthelion.me/torrents.php?type=dead&order=Size&way=ASC&page=2'
    ]);
    const saved = api.loadFilteredScan();
    assert.equal(saved.rows.length, 2);
    assert.equal(saved.rowData[0].torrentId, '107609');
    assert.equal(saved.rowData[0].bounty, 250000);
    assert.equal(saved.rowData[0].releaseGroup, 'NOGROUP');
    assert.equal(saved.rowData[0].trumpable, true);
    assert.equal(saved.rowData[1].torrentId, '107610');
    assert.equal(saved.rowData[1].bounty, 500000);

    // Adoption saved scan storage remains isolated from resurrection scan storage.
    context.location.href = 'https://anthelion.me/torrents.php?type=adoption';
    assert.notEqual(api.loadFilteredScan()?.scanMode, 'resurrection-pages');
  } finally {
    parsedDocuments.delete(html1);
    parsedDocuments.delete(html2);
    storage.delete('ant-adoption-filename-cross-seed:resurrection-filtered-scan-v2');
    api.resetFilteredScanCache();
    context.location.href = previousHref;
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
    if (previousSearchForm === undefined) documentNodes.delete('form.search_form[name="dead"]');
    else documentNodes.set('form.search_form[name="dead"]', previousSearchForm);
  }
});

test('resurrection filtering supports reward tiers and persists separately from adoption settings', () => {
  const oldConfig = new Map(configValues);
  const previousHref = context.location.href;
  try {
    context.location.href = 'https://anthelion.me/torrents.php?type=adoption';
    configValues.set('minimum_bounty_per_gib', 333000);
    configValues.set('maximum_size_gib', 20);
    const adoptionBefore = api.getDefaultAdoptionFilterState();
    assert.equal(adoptionBefore.minimumBountyPerGib, 333000);
    assert.equal(adoptionBefore.maximumSizeGib, 20);

    context.location.href = 'https://anthelion.me/torrents.php?type=dead&ant_adoption_filtered=1';
    const resurrectionState = {
      ...api.getDefaultAdoptionFilterState(),
      rewardAmount: 125000,
      rewardMode: 'at-least',
      maximumSizeGib: 5,
      hideAboveMaximumSize: true
    };
    api.setFilterState(resurrectionState);
    api.saveAdoptionFilterSettings();

    // Reloading resurrection filter state recovers saved values, while adoption settings stay untouched.
    const reloaded = api.getDefaultAdoptionFilterState();
    assert.equal(reloaded.rewardAmount, 125000);
    assert.equal(reloaded.rewardMode, 'at-least');
    assert.equal(reloaded.maximumSizeGib, 5);
    assert.equal(configValues.get('minimum_bounty_per_gib'), 333000);
    assert.equal(configValues.get('maximum_size_gib'), 20);

    const row62k = {
      bounty: 62500,
      bountyPerGib: 62500,
      sizeGiB: 1,
      metadata: '',
      seeding: false,
      trumpable: false
    };
    const row125k = {
      bounty: 125000,
      bountyPerGib: 125000,
      sizeGiB: 1,
      metadata: '',
      seeding: false,
      trumpable: false
    };
    const row250k = {
      bounty: 250000,
      bountyPerGib: 250000,
      sizeGiB: 1,
      metadata: '',
      seeding: false,
      trumpable: false
    };

    // at-least (>= 125,000)
    assert.equal(api.getAdoptionFilterResult(row62k, '', [], reloaded).hidden, true);
    assert.equal(api.getAdoptionFilterResult(row125k, '', [], reloaded).hidden, false);
    assert.equal(api.getAdoptionFilterResult(row250k, '', [], reloaded).hidden, false);

    // greater (> 125,000)
    const greaterState = { ...reloaded, rewardMode: 'greater' };
    assert.equal(api.getAdoptionFilterResult(row125k, '', [], greaterState).hidden, true);
    assert.equal(api.getAdoptionFilterResult(row250k, '', [], greaterState).hidden, false);

    // exact (= 125,000)
    const exactState = { ...reloaded, rewardMode: 'exact' };
    assert.equal(api.getAdoptionFilterResult(row125k, '', [], exactState).hidden, false);
    assert.equal(api.getAdoptionFilterResult(row250k, '', [], exactState).hidden, true);
  } finally {
    storage.delete('ant-adoption-filename-cross-seed:resurrection-filters-v1');
    api.setFilterState(null);
    context.location.href = previousHref;
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('resurrection row processing allows rows without an adopt button and skips opening adoption-ready pages in automatic mode', async () => {
  const oldConfig = new Map(configValues);
  const previousHref = context.location.href;
  const previousTabs = openedTabs.length;
  context.location.href = 'https://anthelion.me/torrents.php?type=dead&ant_adoption_filtered=1';
  configValues.set('qui_auto_trigger_adoption', true);
  configValues.set('qui_base_url', '');
  configValues.set('qui_token', '');
  configValues.set('use_cache', false);
  api.setFilterState({
    ...api.getDefaultAdoptionFilterState(),
    skipTrumpable: true,
    skipSeededTorrents: true
  });

  const row = createBatchRow('108801', '688801');
  row.dataset.antAdoptionTrumpable = 'false';
  requestResponses = [];
  queueAntTorrentPage('108801', {
    adoptable: false,
    seeders: '0',
    files: ['Dead.Movie.2013.720p.WEB.mp4'],
    imdbId: 'tt1234567'
  });

  try {
    const outcome = await api.processRow(row, 1, 1, [], {
      torrentId: '108801',
      groupId: '688801',
      trackers: []
    });
    assert.equal(outcome, undefined);
    assert.equal(api.getTorrentAction('108801'), '');
    assert.equal(row.dataset.antCrossSeedFilename, 'Dead.Movie.2013.720p.WEB.mp4');

    const job = {
      autoAdded: true,
      isResurrection: true,
      adoptable: false,
      torrentId: '108801',
      groupId: '688801',
      filename: 'Dead.Movie.2013.720p.WEB.mp4',
      site: 'PTP'
    };
    assert.equal(row.dataset.antResurrectionAdoptable, 'false');
    assert.equal(api.scheduleAdoptionReadyPage('resurrection-job', job), false);
    assert.equal(openedTabs.length, previousTabs);

    // Adoptable dead torrent: only opens adoption-ready page when adoptAdoptableTorrents is enabled.
    const adoptableRow = createBatchRow('108802', '688802');
    adoptableRow.dataset.antAdoptionTrumpable = 'false';
    requestResponses = [];
    queueAntTorrentPage('108802', {
      adoptable: true,
      seeders: '0',
      files: ['Adoptable.Dead.2014.1080p.WEB.mkv'],
      imdbId: 'tt7654321'
    });
    const adoptableOutcome = await api.processRow(adoptableRow, 1, 1, [], {
      torrentId: '108802',
      groupId: '688802',
      trackers: []
    });
    assert.equal(adoptableOutcome, undefined);
    assert.equal(adoptableRow.dataset.antResurrectionAdoptable, 'true');

    const adoptableJob = {
      autoAdded: true,
      isResurrection: true,
      adoptable: true,
      torrentId: '108802',
      groupId: '688802',
      filename: 'Adoptable.Dead.2014.1080p.WEB.mkv',
      site: 'PTP'
    };
    // Option disabled by default -> skips opening adoption-ready page.
    assert.equal(api.scheduleAdoptionReadyPage('resurrection-adoptable-off', adoptableJob), false);
    assert.equal(openedTabs.length, previousTabs);

    // Option enabled -> persists in resurrection settings and opens standard adoption-ready page.
    api.setFilterState({
      ...api.getDefaultAdoptionFilterState(),
      adoptAdoptableTorrents: true
    });
    api.saveAdoptionFilterSettings();
    assert.equal(api.getDefaultAdoptionFilterState().adoptAdoptableTorrents, true);
    assert.equal(api.scheduleAdoptionReadyPage('resurrection-adoptable-on', adoptableJob), true);
    await settleAdoptionReadyOpen();
    assert.equal(openedTabs.length, previousTabs + 1);
    assert.match(openedTabs.at(-1).url, /ant_adoption_ready=1/);
    assert.doesNotMatch(openedTabs.at(-1).url, /ant_adoption_mode=resurrection/);
    await api.releaseAdoptionReadyFlow(adoptableJob.adoptionReadyToken);
  } finally {
    storage.delete('ant-adoption-filename-cross-seed:resurrection-filters-v1');
    api.setTorrentAction('108801', '');
    api.setTorrentAction('108802', '');
    api.clearquiAddJobs();
    api.setFilterState(null);
    context.location.href = previousHref;
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});

test('row processing waits for an active cross-tab run to finish before starting and supports cancelling while waiting', async () => {
  const previousHref = context.location.href;
  const previousRunButton = documentNodes.get('#ant-cross-seed-run');
  const previousCancelButton = documentNodes.get('#ant-cross-seed-cancel');
  const previousProgress = documentNodes.get('#ant-cross-seed-progress');
  const runButton = { disabled: false, textContent: '' };
  const cancelButton = { disabled: true, textContent: '' };
  const progressBar = { max: 1, value: 0 };
  const progressMessages = [];
  const progressLabel = {
    get textContent() {
      return progressMessages.at(-1) || '';
    },
    set textContent(value) {
      progressMessages.push(String(value));
    }
  };
  documentNodes.set('#ant-cross-seed-run', runButton);
  documentNodes.set('#ant-cross-seed-cancel', cancelButton);
  documentNodes.set('#ant-cross-seed-progress', {
    dataset: {},
    querySelector(selector) {
      return selector === 'progress' ? progressBar : progressLabel;
    }
  });

  let processedCount = 0;
  context.__collectBatchRowsTestOverride = () => ({
    batch: [{ row: { querySelector: () => null } }],
    stats: { eligibleTotal: 1 }
  });
  context.__processRowTestOverride = async () => {
    processedCount += 1;
  };

  try {
    // 1. Adoption holds the lock -> resurrection waits until adoption releases it.
    context.location.href = 'https://anthelion.me/torrents.php?type=dead&ant_adoption_filtered=1';
    assert.equal(api.tryClaimRowProcessingLock('adoption-tab-token', 'adoption').acquired, true);

    const timerStart = scheduledTimeouts.length;
    const resurrectionRun = api.run();
    await Promise.resolve();
    assert.equal(processedCount, 0);
    assert.equal(cancelButton.disabled, false);
    assert.ok(
      progressMessages.some((msg) => msg.includes('Waiting for adoption processing to finish...'))
    );

    assert.equal(api.releaseRowProcessingLock('adoption-tab-token'), true);
    await scheduledTimeouts[timerStart].callback();
    await resurrectionRun;
    assert.equal(processedCount, 1);
    assert.equal(api.readRowProcessingLockRecord(), null);

    // 2. Resurrection holds the lock -> adoption waits and can cancel immediately.
    context.location.href =
      'https://anthelion.me/torrents.php?type=adoption&ant_adoption_filtered=1';
    progressMessages.length = 0;
    assert.equal(
      api.tryClaimRowProcessingLock('resurrection-tab-token', 'resurrection').acquired,
      true
    );
    const adoptionRun = api.run();
    await Promise.resolve();
    assert.equal(processedCount, 1);
    assert.ok(
      progressMessages.some((msg) =>
        msg.includes('Waiting for resurrection processing to finish...')
      )
    );
    assert.equal(api.requestRowProcessingCancellation(), true);
    await adoptionRun;
    assert.equal(processedCount, 1);
    assert.equal(api.readRowProcessingLockRecord()?.token, 'resurrection-tab-token');
  } finally {
    api.releaseRowProcessingLock('adoption-tab-token');
    api.releaseRowProcessingLock('resurrection-tab-token');
    context.__collectBatchRowsTestOverride = null;
    context.__processRowTestOverride = null;
    context.location.href = previousHref;
    if (previousRunButton === undefined) documentNodes.delete('#ant-cross-seed-run');
    else documentNodes.set('#ant-cross-seed-run', previousRunButton);
    if (previousCancelButton === undefined) documentNodes.delete('#ant-cross-seed-cancel');
    else documentNodes.set('#ant-cross-seed-cancel', previousCancelButton);
    if (previousProgress === undefined) documentNodes.delete('#ant-cross-seed-progress');
    else documentNodes.set('#ant-cross-seed-progress', previousProgress);
  }
});

test('tracker API searches reject filename matches whose torrent size mismatches ANT', async () => {
  const oldConfig = new Map(configValues);
  configValues.set('ptp', true);
  configValues.set('ptp_api_user', 'user');
  configValues.set('ptp_api_key', 'key');
  configValues.set('bhd', true);
  configValues.set('bhd_api', 'bhd-key');
  configValues.set('bhd_rss', 'bhd-rss');
  configValues.set('hdb', true);
  configValues.set('hdb_user', 'hdb-user');
  configValues.set('hdb_pass', 'hdb-pass');

  const rounded = api.parseFormattedSizeWithRounding('2.31 GiB');
  const antMeta = {
    filename: 'Same.Name.2020.1080p.WEB-DL.mkv',
    files: [{ name: 'Same.Name.2020.1080p.WEB-DL.mkv', path: 'Same.Name.2020.1080p.WEB-DL.mkv' }],
    imdbId: 'tt1234567',
    rootFolder: '',
    sizeBytes: rounded.sizeBytes,
    sizeRoundingBytes: rounded.sizeRoundingBytes
  };

  try {
    // PTP: higher-seeded torrent with wrong size is rejected; matching-sized torrent wins.
    requestResponses = [
      {
        status: 200,
        responseText: JSON.stringify({
          AuthKey: 'a',
          PassKey: 'p',
          Movies: [
            {
              GroupId: '50',
              Torrents: [
                {
                  Id: '1001',
                  ReleaseName: 'Same.Name.2020.1080p.WEB-DL.mkv',
                  Seeders: '25',
                  Size: String(Math.round(1.5 * 1024 ** 3))
                },
                {
                  Id: '1002',
                  ReleaseName: 'Same.Name.2020.1080p.WEB-DL.mkv',
                  Seeders: '4',
                  Size: String(rounded.sizeBytes + 1024)
                }
              ]
            }
          ]
        })
      }
    ];
    const ptpMatch = await api.searchPtp(antMeta);
    assert.equal(ptpMatch?.seeders, 4);
    assert.equal(ptpMatch?.size, rounded.sizeBytes + 1024);

    // Single-file exact ANT bytes rejects even a +50 MiB single-file candidate, but allows a folder with small extras.
    const exactMeta = { ...antMeta, sizeBytes: 2_500_000_000, sizeRoundingBytes: 0 };
    assert.equal(
      api.trackerSizeMatchesAnt(2_550_000_000, exactMeta, 'Same.Name.2020.1080p.WEB-DL.mkv', 'PTP'),
      false
    );
    assert.equal(
      api.trackerSizeMatchesAnt(2_505_000_000, exactMeta, 'Same.Name.2020.1080p.WEB-DL-GRP', 'PTP'),
      true
    );
    assert.equal(
      api.trackerSizeMatchesAnt(2_499_999_000, exactMeta, 'Same.Name.2020.1080p.WEB-DL-GRP', 'PTP'),
      false
    );

    // Unit3D, AvistaZ, BHD, and HDB also reject mismatched sizes.
    assert.equal(
      api.unit3dMatchToResult(
        'Aither',
        'https://aither.cc',
        {
          id: '10',
          attributes: {
            name: 'Same.Name.2020.1080p.WEB-DL.mkv',
            seeders: 5,
            size: 1_000_000_000
          }
        },
        exactMeta
      ),
      null
    );
    assert.equal(
      api.avistazMatchToResult(
        'AvistaZ',
        {
          file_name: 'Same Name 2020 1080p WEB-DL',
          download: 'https://avistaz.to/dl/1',
          seed: 5,
          file_size: 1_000_000_000
        },
        exactMeta
      ),
      null
    );

    requestResponses = [
      {
        status: 200,
        responseText: JSON.stringify({
          results: [
            {
              name: 'Same.Name.2020.1080p.WEB-DL.mkv',
              download_url: 'https://beyond-hd.me/dl/1',
              seeders: 5,
              size: 1_000_000_000
            }
          ]
        })
      },
      {
        status: 200,
        responseText: JSON.stringify({
          data: [
            {
              id: '22',
              filename: 'Same.Name.2020.1080p.WEB-DL.mkv.torrent',
              name: 'Same.Name.2020.1080p.WEB-DL.mkv',
              seeders: 5,
              size: 1_000_000_000
            }
          ]
        })
      }
    ];
    assert.equal(await api.searchBhd(exactMeta), null);
    assert.equal(await api.searchHdb(exactMeta), null);
  } finally {
    configValues.clear();
    for (const [key, value] of oldConfig) configValues.set(key, value);
  }
});
