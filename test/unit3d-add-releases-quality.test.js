const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');

function readScript(name) {
  return readFileSync(resolve(__dirname, '..', 'UNIT3D_based', `${name}.user.js`), 'utf8');
}

function extract(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Expected ${startMarker} before ${endMarker}`);
  return source.slice(start, end);
}

const add = readScript('unit3d-add-filter-all-releases');
const {
  buildUnit3dExternalHeaderRow: buildExternalHeader,
  get_post_torrent_objects: mapPostTorrents,
  get_api_torrent_objects: mapUnit3dTorrents
} = new Function(`
  const document = {
    createElement: () => ({ dataset: {}, append(...children) { this.children = children; }, querySelector() {} }),
    createTextNode: (textContent) => ({ textContent })
  };
  const EXTERNAL_ROW_CLASS = 'unit3d-add-releases-external';
  const getUnit3dExternalRowContext = () => ({ scope: 'movie', groupKey: 'movie' });
  const buildUnit3dExternalOverviewCell = (torrent, _id, name) => buildExternalReleaseNameNodes(torrent, name);
  const buildUnit3dExternalBadgeCell = () => {};
  const buildUnit3dExternalSizeCell = () => {};
  const buildUnit3dNumberCell = () => {};
  const buildUnit3dExternalAgeCell = () => {};
  const simplediscounts = false;
  const improved_tags = false;
  const bhdSeeding = false;
  const debug = false;
  const HDB_PASS_KEY = '';
  const goodGroups = () => [];
  const badGroups = () => [];
  const shouldExcludeEpisodeRelease = () => false;
  ${extract(add, '  const UNIT3D_RELEASE_TYPES', '  const TRACKER_SETTING_KEYS')}
  ${extract(add, '    function toUnixTime', '\n    }') + '\n    }'}
  ${extract(add, '    function normalizePtpBoolean', '    const insertAfter')}
  ${extract(add, '    const get_torrent_quality', '\n    };') + '\n    };'}
  ${extract(add, '    function firstNonEmpty', '    function getUrlOrigin')}
  ${extract(add, '    function buildUnit3dExternalHeaderRow', '    function buildUnit3dExternalOverviewCell')}
  ${extract(add, '    function buildExternalReleaseNameNodes', '    function escapeRegExp')}
  ${extract(add, '    function escapeRegExp', '\n    }') + '\n    }'}
  ${extract(add, '    function buildExternalReleaseName(', '    function getUnit3dExternalRowContext')}
  return { buildUnit3dExternalHeaderRow, get_post_torrent_objects, get_api_torrent_objects };
`)();

const layout = readScript('unit3d-layout-change');
const loadLayout = new Function(
  'table',
  'splitHdSections',
  `
  const document = {
    querySelector: (selector) => selector === '#torrent-table > tbody' ? table.tBodies[0] : table,
    createElement: () => ({}),
    createTextNode: (textContent) => ({ textContent })
  };
  const GM_getValue = (_key, defaultValue) => splitHdSections ?? defaultValue;
  const adapterRoot = { contains: () => true };
  let pairingObserver;
  let isPairingRows = false;
  class MutationObserver {
    constructor(callback) {
      this.callback = callback;
    }
    observe(tbody) {
      tbody.notifyMutation = this.callback;
    }
    disconnect() {}
  }
  ${extract(layout, '  let currentSort', '  GM_registerMenuCommand')}
  const buildQualitySectionRow = ({ id, label }, count) => ({
    label,
    count,
    dataset: { unit3dQualitySection: id },
    matches: (selector) => selector === '.unit3d-ptp-section-row',
    textContent: label + ' (' + count + ')'
  });
  ${extract(layout, '  const SCRIPT_ID', '\n')}
  ${extract(layout, '  const QUALITY_SECTION_LABELS', '  const TORRENT_TABLE_COLUMN_COUNT')}
  ${extract(layout, '  const RELEASE_TYPES', '  const METADATA_TOKENS')}
  ${extract(layout, '  const METADATA_TOKENS', '\n')}
  ${extract(layout, '  function getLayoutSetting', '  function showSettingsPanel')}
  ${extract(layout, '  function getSectionedReleases', '  function buildTorrentTable')}
  ${extract(layout, '  function watchGeneratedTable', '  function handleTorrentInfoClick')}
  ${extract(layout, '  function formatDisplayReleaseName', '})();')}
  return {
    buildReleaseNameNodes, classifyReleaseQuality, getGroupedTorrents,
    handleTorrentTableSortClick, normalizeSectionedTable, watchGeneratedTable
  };
`
);

function tableFixture(splitHdSections) {
  const tbody = {
    children: [],
    isConnected: true,
    querySelector(selector) {
      const group = /data-unit3d-cross-seed-group="([^"]+)"/.exec(selector)?.[1];
      assert.ok(group, selector);
      return this.children.find(
        (row) =>
          row.dataset?.unit3dCrossSeedGroup === group && row.dataset?.unit3dCrossSeedOrder === '0'
      );
    },
    querySelectorAll(selector) {
      const className = selector.match(/\.(\w+)/)?.[1];
      return this.children.filter((row) => row.className?.split(' ').includes(className));
    },
    replaceChildren(...rows) {
      this.children = rows;
    }
  };
  const sizeHeader = {
    dataset: { unit3dSortKey: 'sizeBytes' },
    setAttribute(key, value) {
      this[key] = value;
    },
    querySelector() {}
  };
  const layoutApi = loadLayout(
    { tBodies: [tbody], tHead: { querySelectorAll: () => [sizeHeader] } },
    splitHdSections
  );
  function append(...rows) {
    for (const row of rows) {
      row.classList = { toggle() {} };
      row.closest = (selector) => (selector === 'tbody' ? tbody : null);
      row.matches = () => false;
    }
    tbody.children.push(...rows);
  }
  function nativeHeader(id, name, sizeBytes) {
    return {
      dataset: {
        unit3dTorrentId: id,
        unit3dQuality: layoutApi.classifyReleaseQuality(name),
        releasename: name,
        sizeBytes: sizeBytes === undefined ? undefined : String(sizeBytes)
      },
      className: 'group_torrent group_torrent_header',
      querySelector() {}
    };
  }
  return { ...layoutApi, append, nativeHeader, sizeHeader, tbody };
}

function renderedRows(tbody) {
  return tbody.children.map((row) => (row.label ? { label: row.label, count: row.count } : row));
}

test('rebuild creates a missing SD section and groups external and native rows by resolution', () => {
  const { append, nativeHeader, normalizeSectionedTable, tbody } = tableFixture();
  const native720 = nativeHeader('native-720', 'Movie.720p.WEB-DL');
  const native1080 = nativeHeader('native-1080', 'Movie.1080i.UHD.BluRay', 1000);
  const nativeUhd = nativeHeader('native-uhd', 'Movie.2160p.WEB-DL');
  const external1080 = buildExternalHeader(
    {
      datasetRelease: 'Movie_1080p_UHD_BluRay',
      info_text: '2160p UHD BluRay',
      quality: 'UHD',
      api_size: 2000
    },
    'external-1080'
  );
  const external720 = buildExternalHeader(
    { info_text: 'Movie.720p.WEBRip', api_size: 1000 },
    'external-720'
  );
  const externalSd = buildExternalHeader(
    { info_text: 'Movie.480p.WEB-DL', quality: 'SD' },
    'external-sd'
  );
  const sdDetail = { dataset: { unit3dTorrentId: 'external-sd' }, className: 'torrent_info_row' };

  append(native720, native1080, nativeUhd);
  normalizeSectionedTable(tbody, { force: true });
  assert.ok(tbody.children.every((row) => row.label !== 'SD'));

  append(external1080, external720, externalSd, sdDetail);
  normalizeSectionedTable(tbody, { force: true });
  assert.deepEqual(renderedRows(tbody), [
    { label: 'SD', count: 1 },
    externalSd,
    sdDetail,
    { label: '720p', count: 2 },
    native720,
    external720,
    { label: '1080p', count: 2 },
    native1080,
    external1080,
    { label: 'UHD', count: 1 },
    nativeUhd
  ]);
  assert.equal(external1080.dataset.unit3dAddReleasesQuality, '1080p');
  assert.equal(external720.dataset.unit3dAddReleasesQuality, '720p');
  assert.equal(externalSd.dataset.unit3dAddReleasesQuality, 'SD');
});

test('Size sorts native and external pairs independently in each resolution section', () => {
  const {
    append,
    handleTorrentTableSortClick,
    nativeHeader,
    sizeHeader,
    tbody,
    watchGeneratedTable
  } = tableFixture();
  const native720 = nativeHeader('native-720', 'Movie.720p.WEB-DL', 2_000_004_000);
  const intermediate720 = nativeHeader('intermediate-720', 'Middle.720p.WEB-DL', 2_000_003_000);
  const native1080 = nativeHeader('native-1080', 'Movie.HD.BluRay', 1_048_700_000);
  const unknown1080 = nativeHeader('unknown-1080', 'Unknown.1080p.WEB-DL');
  const external720 = buildExternalHeader(
    { datasetRelease: 'Movie.720p.WEB-DL', api_size: 2_000_002_000, size: '1908' },
    'external-720'
  );
  const external1080 = buildExternalHeader(
    { datasetRelease: 'External.1080p.WEB-DL', size: '1000.25' },
    'external-1080'
  );
  Object.assign(native720.dataset, {
    unit3dCrossSeedGroup: 'match',
    unit3dCrossSeedOrder: '0'
  });
  Object.assign(external720.dataset, {
    unit3dCrossSeedGroup: 'match',
    unit3dCrossSeedOrder: '1'
  });
  const externalDetail = {
    dataset: { unit3dTorrentId: 'external-720' },
    className: 'torrent_info_row'
  };
  append(native720, intermediate720, native1080, unknown1080);
  watchGeneratedTable();
  tbody.notifyMutation();
  append(external720, externalDetail, external1080);
  tbody.notifyMutation();
  const section720 = { label: '720p', count: 3 };
  const section1080 = { label: '1080p', count: 3 };
  assert.deepEqual(renderedRows(tbody), [
    section720,
    external720,
    externalDetail,
    intermediate720,
    native720,
    section1080,
    unknown1080,
    native1080,
    external1080
  ]);

  handleTorrentTableSortClick({
    target: { closest: () => sizeHeader },
    preventDefault() {},
    stopImmediatePropagation() {}
  });
  assert.equal(sizeHeader['aria-sort'], 'descending');
  assert.deepEqual(renderedRows(tbody), [
    section720,
    native720,
    intermediate720,
    external720,
    externalDetail,
    section1080,
    external1080,
    native1080,
    unknown1080
  ]);
});

test('initial grouping honors the default and keeps TV groups separate in combined HD mode', () => {
  const movie = (quality, sizeBytes) => ({ quality, sizeBytes, tvScope: 'movie' });
  const low = movie('720p', 300);
  const high = movie('1080p', 100);
  const disc = movie('uhd', 200);
  const tv = (torrent, episode) => ({
    ...torrent,
    tvScope: 'episode',
    tvGroupKey: 'episode-' + episode,
    sortEpisode: episode
  });
  const tvLow = tv(low, 2);
  const tvHigh = tv(high, 2);
  const tvDisc = tv(disc, 1);
  const sections = (group) =>
    group.sections.map(({ section, releases }) => [section.label, releases]);
  assert.deepEqual(sections(tableFixture().getGroupedTorrents([high, disc, low])[0]), [
    ['720p', [low]],
    ['1080p', [high]],
    ['UHD', [disc]]
  ]);
  assert.deepEqual(tableFixture(false).getGroupedTorrents([tvLow, tvDisc, tvHigh]).map(sections), [
    [['HD', [tvHigh, tvLow]]],
    [['UHD', [tvDisc]]]
  ]);
});

test('combined HD re-sorts native and imported pairs without losing their exact quality', () => {
  const {
    append,
    handleTorrentTableSortClick,
    nativeHeader,
    sizeHeader,
    tbody,
    watchGeneratedTable
  } = tableFixture(false);
  const native720 = nativeHeader('native-720', 'Movie.720p.WEB-DL', 200);
  const external1080 = buildExternalHeader(
    { datasetRelease: 'Movie.1080p.WEB-DL', api_size: 300 },
    'external-1080'
  );
  const external720 = buildExternalHeader(
    { datasetRelease: 'External.720p.WEB-DL', api_size: 100 },
    'external-720'
  );
  append(native720);
  watchGeneratedTable();
  tbody.notifyMutation();
  append(external1080, external720);
  tbody.notifyMutation();
  const hd = { label: 'HD', count: 3 };
  assert.deepEqual(renderedRows(tbody), [hd, external720, native720, external1080]);

  handleTorrentTableSortClick({
    target: { closest: () => sizeHeader },
    preventDefault() {},
    stopImmediatePropagation() {}
  });
  assert.deepEqual(renderedRows(tbody), [hd, external1080, native720, external720]);
  assert.equal(external720.dataset.unit3dQuality, '720p');
  assert.equal(external1080.dataset.unit3dQuality, '1080p');
});

test('UHD source markers render separately from native and imported 1080p resolutions', () => {
  const assertLabel = (nodes) => {
    assert.match(nodes.map((node) => node.textContent).join(''), /^1080p /);
    assert.ok(
      nodes.some((node) => node.textContent === 'UHD' && node.className?.includes('--metadata'))
    );
  };
  const native = tableFixture().buildReleaseNameNodes({
    releaseName: 'Movie Ultra HD BluRay 1080p x264',
    type: 'Encode',
    quality: '1080p'
  });
  const external = buildExternalHeader(
    { datasetRelease: 'Movie.2024.4K.BluRay.1080p.x264-GROUP' },
    'external'
  );
  assertLabel(native);
  assertLabel(external.children[0]);
  assert.equal(external.dataset.unit3dAddReleasesQuality, '1080p');
});

test('imported discs display explicit release or tracker resolution and leave unknown resolution unlabeled', async () => {
  const [ptpDisc, ptpBluRay] = await mapPostTorrents('PTP', {
    Movies: [
      {
        Torrents: [
          { ID: 1, ReleaseName: 'Movie.BDMV', Resolution: '1080i' },
          {
            ID: 2,
            ReleaseName: 'Movie.Blu-ray.1080p.BDMV',
            Container: 'BDMV',
            Resolution: '2160p'
          }
        ]
      }
    ]
  });
  const quickSummary =
    'Playlist: 00001.MPLS\nVideo: MPEG-H HEVC Video / 52702 kbps / 2160p\n' +
    '* Video: MPEG-H HEVC Video / 118 kbps / 1080p';
  const releases = [
    [ptpDisc, /^1080i Full Disc\b/, '1080p'],
    [ptpBluRay, /^1080p Full Disc\b/, '1080p'],
    [{ datasetRelease: 'Movie Full Disc', edition: '720p / Blu-ray' }, /^720p Full Disc\b/, '720p'],
    [{ datasetRelease: 'Movie.576i.DVD9' }, /^576i Full Disc\b/, 'SD'],
    [{ datasetRelease: 'Movie UHD BDMV', resolution: '2160p' }, /^2160p Full Disc\b/, '2160p'],
    [
      { datasetRelease: 'Movie BluRay BDMV', info_text: '1080p BluRay BDMV' },
      /^Full Disc\b(?!.*1080p)/,
      '1080p'
    ],
    [
      { datasetRelease: 'Movie BluRay BDMV', edition: '720p / 1080p' },
      /^Full Disc\b(?!.*(?:720|1080)p)/,
      '1080p'
    ],
    [
      { datasetRelease: 'Movie BDMV', bdinfo: quickSummary },
      /^2160p Full Disc\b/,
      '2160p'
    ],
    [
      { datasetRelease: 'Movie BDMV', bdinfo: quickSummary + '\nPlaylist: 00002.MPLS' },
      /^Full Disc\b(?!.*(?:1080|2160)p)/,
      'SD'
    ]
  ];
  for (const [release, expectedName, quality] of releases) {
    assert.ok(release);
    const row = buildExternalHeader(release, 'disc');
    const text = row.children[0].map((node) => node.textContent).join('');
    assert.match(text, expectedName);
    assert.equal(row.dataset.releasename, text);
    assert.equal(row.dataset.unit3dAddReleasesQuality, quality);
  }
});

function assertImportedTypes(releases, expectedPrefixes) {
  assert.equal(releases.length, expectedPrefixes.length);
  releases.forEach((release, index) => {
    const row = buildExternalHeader(release, `import-${index}`);
    const expected = expectedPrefixes[index];
    assert.ok(
      row.dataset.releasename.startsWith(`${expected} `),
      `Expected ${expected}, got ${row.dataset.releasename}`
    );
    assert.equal(row.dataset.unit3dAddReleasesQuality, expected.split(' ')[0]);
  });
}

test('BHD search types distinguish Blu-ray and UHD discs from remuxes and encodes', async () => {
  const releases = await mapPostTorrents('BHD', {
    results: [
      { type: 'BD 50', name: 'Movie.2025.BluRay.AVC-GROUP' },
      {
        type: 'BD 50',
        name: 'Movie.2025.BluRay.AVC-GROUP',
        bdinfo: 'Playlist: 00001.MPLS\nVideo: MPEG-4 AVC Video / 20000 kbps / 720p'
      },
      { type: 'UHD 66', name: 'Movie.2025.UHD.BluRay.HEVC-GROUP' },
      { type: 'UHD Remux', name: 'Movie.2025.2160p.BluRay.HEVC-GROUP' },
      { type: '2160p', name: 'Movie.2025.2160p.BluRay.BD66.x265-GROUP' }
    ].map((result) => ({ ...result, size: 50_000_000_000, created_at: '2025-01-01T00:00:00Z' }))
  });
  assertImportedTypes(releases, [
    '1080p Full Disc',
    '720p Full Disc',
    '2160p Full Disc',
    '2160p Remux',
    '2160p Encode'
  ]);
});

test('PTP classifies 2-in-1 releases by disc codec or source and container', async () => {
  const releases = await mapPostTorrents('PTP', {
    Movies: [
      {
        Torrents: [
          { Codec: 'BD66', Container: 'Other' },
          { Codec: 'H.265', Container: 'm2ts' },
          { Codec: 'H.265', Container: 'm2ts', RemasterTitle: '2-in-1 Remux' },
          { Codec: 'x265', Container: 'MKV' }
        ].map((torrent, index) => ({
          ...torrent,
          ID: index + 1,
          Source: 'Blu-ray',
          Resolution: '2160p',
          ReleaseName: 'Movie.2025.2in1.2160p.BluRay-GROUP'
        }))
      }
    ]
  });
  assertImportedTypes(releases, [
    '2160p Full Disc',
    '2160p Full Disc',
    '2160p Remux',
    '2160p Encode'
  ]);
});

test('HDB keeps 2-in-1 discs separate from remuxes and encodes', async () => {
  const releases = await mapPostTorrents('HDB', {
    data: [1, 5, 3].map((medium, index) => {
      const name = 'Movie.2025.2in1.2160p.BluRay.HEVC-GROUP';
      return {
        id: index + 1,
        name,
        type_medium: medium,
        filename: `${name}.torrent`,
        size: 50_000_000_000,
        tags: [],
        utadded: 1
      };
    })
  });
  assertImportedTypes(releases, ['2160p Full Disc', '2160p Remux', '2160p Encode']);
});

test('ANT uses disc containers, numbered torrent suffixes and disc layout with remux precedence', async () => {
  const name = 'Movie.2025.2160p.BluRay.HEVC-GROUP';
  const fileName = `${name}.m2ts.123.torrent`;
  const releases = await mapPostTorrents('ANT', {
    item: [
      { container: 'm2ts' },
      { fileName },
      { files: [{ name: 'BDMV/index.bdmv' }, { name: 'BDMV/STREAM/00001.m2ts' }] },
      { container: 'm2ts', flags: ['Remux'] },
      { container: 'mkv', fileName },
      { fileName: `${name}.m2ts.torrent` }
    ].map((item) => ({
      ...item, name, size: 50_000_000_000, pubDate: '2025-01-01T00:00:00Z', link: ''
    }))
  });
  assertImportedTypes(releases, [
    '2160p Full Disc',
    '2160p Full Disc',
    '2160p Full Disc',
    '2160p Remux',
    '2160p Encode',
    '2160p Encode'
  ]);
});

test('LST uses UNIT3D search type and resolution labels for full discs', () => {
  const releases = mapUnit3dTorrents('LST', {
    data: [
      { type: 'Disc', name: 'Movie.2025.UHD.BluRay.HEVC-GROUP' },
      { type: 'Remux', name: 'Movie.2025.2160p.BluRay.HEVC-GROUP' },
      { type: 'Encode', name: 'Movie.2025.2160p.BluRay.HEVC-GROUP' }
    ].map((attributes) => ({
      attributes: {
        ...attributes,
        resolution: '2160p',
        size: 50_000_000_000,
        created_at: '2025-01-01T00:00:00Z',
        description: ''
      }
    }))
  });
  assertImportedTypes(releases, ['2160p Full Disc', '2160p Remux', '2160p Encode']);
});
