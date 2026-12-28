// ==UserScript==
// @name         ANT Widescreen Profile Controls
// @namespace    https://github.com/Audionut/add-trackers
// @version      1.0.7
// @description  Customize Anthelion layouts with real page previews and reversible local previews.
// @author       Audionut
// @match        https://anthelion.me/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @connect      *
// @noframes
// @run-at       document-start
// ==/UserScript==
(function () {
  'use strict';
  const key = 'ant_widescreen_v1';
  let root;
  let external = false;
  const style = document.createElement('style');
  style.dataset.antWideSheet = '';
  const fields = [
    ['layout', 'Layout width', 2000, 1200, 3200],
    ['sidebar', 'Sidebar width', 450, 260, 800],
    ['gap', 'Column gap', 5, 0, 40],
    ['menu', 'Menu width', 1500, 900, 2600],
    ['search', 'Search field width', 180, 120, 420],
    ['image', 'BBCode image limit', 1450, 800, 2800],
    ['poster', 'Target poster width', 184, 100, 420],
    ['menu-font', 'Menu text', 20, 12, 32],
    ['title', 'Page title', 30, 16, 48],
    ['row', 'Torrent text', 15, 12, 24]
  ];
  let timer, dialog, status, keep;
  function profileEditRoute(query = new URLSearchParams(location.search)) {
    return (
      location.pathname === '/user.php' &&
      query.getAll('action').length === 1 &&
      query.get('action') === 'edit' &&
      query.getAll('userid').length === 1 &&
      /^[1-9]\d*$/.test(query.get('userid')) &&
      location.hash !== '#ant-wide-recovery'
    );
  }

  function supportedRoute() {
    const query = new URLSearchParams(location.search);
    const actions = query.getAll('action');
    if (location.pathname === '/user.php') {
      const profile =
        !actions.length && query.getAll('id').length === 1 && /^[1-9]\d*$/.test(query.get('id'));
      const invite = actions.length === 1 && actions[0] === 'invite';
      return location.hash !== '#ant-wide-off' && (profile || invite || profileEditRoute(query));
    }
    // Use the shared site layout for new pages and query variants. Do not
    // activate on authentication, recovery or ambiguous action URLs.
    return (
      !['#ant-wide-off', '#ant-wide-recovery'].includes(location.hash) &&
      !/^\/(?:login|logout|register|recover|reset|settings|twofactor|ajax)\.php$/i.test(
        location.pathname
      ) &&
      actions.length <= 1 &&
      !/^(edit|login|logout|recover|reset|register)$/i.test(actions[0] || '')
    );
  }

  function previewablePage() {
    return (
      supportedRoute() &&
      document.querySelector('#content') &&
      (profileEditRoute()
        ? document.querySelector('#content #userform #settings_sections')
        : !document.querySelector(
            'input[type="password"], #site_extstyle_tr input[name="styleurl"]'
          ))
    );
  }
  function supported() {
    return (
      previewablePage() &&
      matchMedia('(min-width: 1200px)').matches &&
      CSS.supports('selector(&:has(> .sidebar))')
    );
  }

  function recoveryUrl() {
    const links = document.querySelectorAll(
      '#userinfo a[href],#nav_links a[href],#user_menu a[href]'
    );
    for (const edit of [true, false]) {
      for (const link of links) {
        let url;
        try {
          url = new URL(link.href, location.href);
        } catch {
          continue;
        }
        if (url.origin !== location.origin || url.pathname !== '/user.php') continue;
        const params = url.searchParams;
        if (
          edit
            ? params.get('action') !== 'edit'
            : params.has('action') || !link.closest('#userinfo')
        )
          continue;
        const id = params.get(edit ? 'userid' : 'id');
        if (/^[1-9]\d*$/.test(id))
          return '/user.php?action=edit&userid=' + id + '#ant-wide-recovery';
      }
    }
    return null;
  }

  let leaveRecovery;
  function recoverProfile() {
    if (location.hash !== '#ant-wide-recovery') {
      leaveRecovery?.();
      leaveRecovery = null;
      return;
    }
    if (
      location.pathname !== '/user.php' ||
      location.hash !== '#ant-wide-recovery' ||
      new URLSearchParams(location.search).get('action') !== 'edit'
    )
      return;
    const field = document.querySelector('#site_extstyle_tr #styleurl');
    if (!field || document.getElementById('ant-wide-clear')) return;
    // Only this explicit recovery tab bypasses author styles. Never submit the form.
    const sheets = [...document.styleSheets].filter((sheet) => !sheet.disabled);
    for (const sheet of sheets) sheet.disabled = true;
    const recoveryStyle = document.createElement('style');
    recoveryStyle.textContent = baseTheme();
    document.head.append(recoveryStyle);
    const hidden = new Map();
    for (const control of [field, field.form?.querySelector('#submit')]) {
      for (let node = control; node; node = node.parentElement) {
        if (node.style.display === 'none') {
          hidden.set(node, node.style.cssText);
          node.style.removeProperty('display');
        }
      }
    }
    const button = document.createElement('button');
    leaveRecovery = () => {
      button.remove();
      recoveryStyle.remove();
      for (const sheet of sheets) sheet.disabled = false;
      for (const [node, cssText] of hidden) node.style.cssText = cssText;
    };
    button.type = 'button';
    button.id = 'ant-wide-clear';
    button.textContent = 'Clear external URL for recovery';
    button.onclick = () => {
      field.value = '';
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      button.textContent = 'URL cleared. Review and click Save profile to confirm.';
      field.focus();
    };
    field.after(button);
    field.scrollIntoView({ block: 'center' });
    field.focus({ preventScroll: true });
  }

  const pages = {
    home: 'Home',
    other: 'Other pages',
    browse: 'Browse films',
    film: 'Film details',
    bookmarks: 'Bookmarks',
    top: 'Top 10',
    artist: 'Artists',
    collections: 'Collections',
    collage: 'Collage details',
    requests: 'Requests',
    request: 'Request details',
    profile: 'User profile',
    invite: 'Invites',
    store: 'Store',
    staff: 'Staff',
    upload: 'Upload',
    staffpm: 'Staff messages',
    wiki: 'Wiki',
    forums: 'Forums',
    thread: 'Forum threads'
  };

  function pageType() {
    const query = new URLSearchParams(location.search);
    switch (location.pathname) {
      case '/torrents.php':
        return query.has('id') ||
          query.has('torrentid') ||
          document.querySelector('.torrents_details')
          ? 'film'
          : 'browse';
      case '/user.php':
        return query.get('action') === 'invite' ? 'invite' : 'profile';
      case '/store.php':
        return 'store';
      case '/staff.php':
        return 'staff';
      case '/upload.php':
        return 'upload';
      case '/staffpm.php':
        return 'staffpm';
      case '/wiki.php':
        return 'wiki';
      case '/forums.php':
        return query.get('action') === 'viewthread' ? 'thread' : 'forums';
      case '/bookmarks.php':
        return 'bookmarks';
      case '/top10.php':
        return 'top';
      case '/artist.php':
        return 'artist';
      case '/collage.php':
      case '/collages.php':
        return query.has('id') ? 'collage' : 'collections';
      case '/requests.php':
        return query.has('id') ? 'request' : 'requests';
      case '/':
      case '/index.php':
        return 'home';
      default:
        return 'other';
    }
  }

  const extra = [
    ['showBackdrop', 'Show background image', true],
    ['tileBackdrop', 'Tile image', false],
    ['dark', 'PTP colours', true],
    ['linked', 'Scale widths with layout', true],
    ['font', 'Body text', 15, 11, 24],
    ['background', 'Page', '#000000'],
    ['panel', 'Panels', '#333333'],
    ['text', 'Text', '#ffffff'],
    ['link', 'Links', '#c5c5c5'],
    ['hover', 'Hover', '#ffffff'],
    ['edge', 'Borders', '#686e78'],
    ['heading', 'Heading gradient', '#171717'],
    ['heading-end', 'Gradient end', '#000000'],
    ['control', 'Form fields', '#212121'],
    ['control-text', 'Field text', '#dddddd'],
    ['nav-color', 'Menu links', '#f2f2f2'],
    ['pad-x', 'Page sides', 19, 0, 80],
    ['pad-y', 'Page top and bottom', 15, 0, 80],
    ['nav-gap', 'Navigation gap', 10, 0, 48],
    ['nav-pad', 'Menu link padding', 10, 0, 40],
    ['radius', 'Corner radius', 5, 0, 30],
    ['panel-pad', 'Panel padding', 10, 0, 48],
    ['panel-gap', 'Panel spacing', 15, 0, 60],
    ['heading-pad', 'Heading padding', 4, 0, 32],
    ['cell', 'Cell padding', 5, 0, 24],
    ['field-pad', 'Input padding', 5, 0, 16],
    ['border', 'Border thickness', 1, 0, 5],
    ['search-font', 'Search text', 14, 10, 24],
    ['info-font', 'User bar text', 13, 10, 22],
    ['side-limit', 'Sidebar cap (%)', 34, 20, 48, '%'],
    ['leading', 'Line height (%)', 143, 110, 220, '%'],
    ['top-columns', 'Top 10 columns', 10, 2, 10, ''],
    ['gallery-gap', 'Gallery gap', 10, 0, 50],
    ['cover', 'Cover width (%)', 100, 40, 100, '%'],
    ['shout', 'Shoutbox height', 300, 120, 900],
    ['avatar', 'Avatar size', 150, 48, 240],
    ['post', 'Post text', 15, 11, 28],
    ['filter', 'Filter spacing', 8, 0, 40],
    ['list', 'List text', 15, 11, 24],
    ['news', 'News text', 15, 11, 26],
    ['thumb', 'List poster width', 100, 60, 240]
  ];
  fields.push(...extra);
  const groups = {
    Layout: 'layout sidebar gap dark linked font title',
    'Page background': 'showBackdrop tileBackdrop background',
    'Navigation & search': 'menu menu-font nav-gap nav-pad search search-font info-font',
    'Spacing & borders':
      'pad-x pad-y side-limit panel-pad panel-gap heading-pad radius border field-pad',
    'Tables & images': 'row cell leading image poster gallery-gap cover thumb',
    'Theme colours':
      'panel text link hover edge heading heading-end control control-text nav-color',
    'Page elements': 'shout news avatar post filter list top-columns'
  };
  const specific = {
    home: 'news shout',
    other: 'sidebar gap list cell',
    browse: 'poster gallery-gap thumb filter row',
    film: 'cover row image poster gallery-gap',
    bookmarks: 'poster gallery-gap thumb row',
    top: 'top-columns gallery-gap row cell',
    artist: 'cover image row',
    collections: 'list filter cell',
    collage: 'poster gallery-gap image',
    requests: 'list filter cell',
    request: 'cover list cell image post',
    profile: 'sidebar gap image',
    invite: 'list cell',
    store: 'sidebar gap list cell',
    staff: 'list cell',
    upload: 'font cell',
    staffpm: 'post cell image',
    wiki: 'sidebar gap image',
    forums: 'list cell',
    thread: 'avatar post image cell'
  };

  // Store only validated image data. Source URLs can include private query strings.
  const imageData = /^data:image\/(?:png|jpeg|gif|webp|avif|bmp|apng);base64,[a-z0-9+/]+=*$/i;
  function downloadBackdrop(source) {
    const url = new URL(source);
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error('Use an HTTPS image URL.');
    return new Promise((resolve, reject) => {
      const fail = () => reject(new Error('Image download failed. Try choosing a file instead.'));
      GM_xmlhttpRequest({
        method: 'GET',
        url: url.href,
        anonymous: true,
        responseType: 'blob',
        timeout: 30000,
        onerror: fail,
        ontimeout: fail,
        onabort: fail,
        onload: (response) => {
          if (response.status >= 200 && response.status < 300 && response.response)
            resolve(response.response);
          else fail();
        }
      });
    });
  }

  async function encodeImage(source) {
    let data = source;
    if (typeof source !== 'string' || !imageData.test(source)) {
      const blob = typeof source === 'string' ? await downloadBackdrop(source) : source;
      data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }
    if (!imageData.test(data)) throw new Error('Unsupported image format.');
    const check = new Image();
    check.src = data;
    await check.decode();
    return data;
  }

  // Compare the original header URL on every navigation before substituting any data.
  async function cacheLogo(link) {
    const original = link.style.backgroundImage;
    const match = /^url\(["']?([^"']+?)["']?\)$/.exec(original);
    if (!match) return;
    const url = new URL(match[1], document.baseURI);
    if (url.origin !== location.origin || !url.pathname.startsWith('/static/')) return;
    const logoKey = 'ant_widescreen_logo_v1';
    const cached = GM_getValue(logoKey, null);
    let data = cached?.url === url.href ? cached.data : null;
    if (typeof data !== 'string' || !imageData.test(data)) {
      const response = await fetch(url.href, { mode: 'same-origin', redirect: 'error' });
      if (!response.ok) return;
      data = await encodeImage(await response.blob());
      // A different userscript may have replaced the artwork while we waited.
      if (!link.isConnected || link.style.backgroundImage !== original) return;
      GM_setValue(logoKey, { url: url.href, data });
    }
    link.style.backgroundImage = `url("${data}")`;
  }

  function watchLogo() {
    // Stop watching at DOM ready. Film artwork installed later is not a site logo.
    const watcher = new MutationObserver(check);
    function check() {
      const link = document.querySelector('#header #logo a[style*="background-image"]');
      if (!link && document.readyState === 'loading') return;
      watcher.disconnect();
      document.removeEventListener('DOMContentLoaded', check);
      if (link)
        cacheLogo(link).catch(() => {
          // Keep the original URL on download, decoding or storage failure.
        });
    }
    watcher.observe(root, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', check);
    check();
  }

  function backdropStyle(settings) {
    if (!settings.backdrop || !settings.showBackdrop) return '';
    const size = settings.tileBackdrop ? 'auto' : 'cover';
    const repeat = settings.tileBackdrop ? 'repeat' : 'no-repeat';
    return `@media screen and (min-width:1200px){
      html[data-ant-wide] {
        background-image:url("${settings.backdrop}") !important;
        background-size:${size} !important;
        background-repeat:${repeat} !important;
        background-position:center top !important;
        background-attachment:fixed !important;
      }
      html[data-ant-wide] :is(body,#wrapper,#content) {
        background:transparent !important;
      }
    }`;
  }

  const builtins = ['carbon', 'constellation', 'space', 'haze', 'blue-space'];
  const loadingImages = new Map();
  const paints = new WeakMap();
  function paint(target, settings, includeLayout = true) {
    const token = {};
    paints.set(target, token);
    const doc = target.ownerDocument;
    const name =
      settings.showBackdrop &&
      !settings.backdrop &&
      (settings.builtin === 'profile'
        ? builtins.find((id) => doc.body?.classList.contains('style_bg_' + id))
        : settings.builtin);
    if (!name || !doc.defaultView?.matchMedia('(min-width: 1200px)').matches) {
      target.textContent = sheet(settings, includeLayout);
      return;
    }
    const cacheKey = 'ant_widescreen_image_' + name;
    const cached = GM_getValue(cacheKey, '');
    if (typeof cached === 'string' && imageData.test(cached)) {
      target.textContent = sheet({ ...settings, backdrop: cached }, includeLayout);
      return;
    }
    target.textContent = sheet(settings, includeLayout);
    const file = name + (name === 'haze' ? '.png' : '.jpg');
    const url = new URL('/static/styles/ambiance/images/' + file, location.origin);
    if (!loadingImages.has(name)) {
      loadingImages.set(
        name,
        encodeImage(url.href).finally(() => loadingImages.delete(name))
      );
    }
    loadingImages
      .get(name)
      .then((data) => {
        if (paints.get(target) !== token || !target.isConnected || !doc.defaultView) return;
        target.textContent = sheet({ ...settings, backdrop: data }, includeLayout);
        if (
          doc.defaultView
            .getComputedStyle(doc.documentElement)
            .backgroundImage.includes('data:image/')
        )
          GM_setValue(cacheKey, data);
      })
      .catch(() => {
        if (paints.get(target) === token && target.isConnected) {
          // A denied userscript download must not prevent the site's own image loading.
          target.textContent = sheet({ ...settings, backdrop: url.href }, includeLayout);
        }
      });
  }

  function sanitize(input, partial = false) {
    const result = {};
    if (['', 'profile', ...builtins].includes(input?.builtin)) result.builtin = input.builtin;
    else if (!partial) result.builtin = 'profile';
    if (!partial)
      result.textScale =
        Number.isInteger(input?.textScale) && input.textScale >= 70 && input.textScale <= 180
          ? input.textScale
          : 100;
    const data = input?.backdrop;
    if (typeof data === 'string' && (data === '' || imageData.test(data))) result.backdrop = data;
    else if (!partial) result.backdrop = '';
    for (const [name, , initial, min, max] of fields) {
      const value = input?.[name];
      const valid =
        typeof initial === 'boolean'
          ? typeof value === 'boolean'
          : typeof initial === 'string'
            ? typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value)
            : Number.isInteger(value) && value >= min && value <= max;
      if (valid) result[name] = value;
      else if (!partial) result[name] = initial;
    }
    return result;
  }

  function read() {
    const saved = GM_getValue(key, null);
    const overrides = {};
    for (const id of Object.keys(pages)) overrides[id] = sanitize(saved?.overrides?.[id], true);
    return { ...sanitize(saved), enabled: saved?.enabled, overrides };
  }

  function resolved(config, id) {
    return { ...config, ...config.overrides[id] };
  }

  function baseTheme() {
    return css.slice(css.indexOf('/* Shared site layout'), css.indexOf('@media'));
  }

  const fontFields = new Set([
    'font',
    'title',
    'menu-font',
    'search-font',
    'info-font',
    'post',
    'list',
    'news',
    'row'
  ]);
  function sheet(settings, includeLayout = true) {
    const vars = fields
      .filter(([, , v]) => typeof v !== 'boolean')
      .map(
        ([name, , v, , , unit]) =>
          `--aw-${name}:${fontFields.has(name) ? (settings[name] * settings.textScale) / 100 : settings[name]}${typeof v === 'number' ? (unit ?? 'px') : ''};`
      )
      .join('');
    // Only the external file carries the installation marker before the media block.
    return `html[data-ant-wide]{${vars}}\n${includeLayout ? css.slice(css.indexOf('@media')) : ''}${backdropStyle(settings)}`;
  }

  // Keep the original links and controls intact so site handlers continue to work.
  function formatBrowse(doc) {
    const undo = [];
    for (const info of doc.querySelectorAll(
      '#torrent_table tr.group > td.big_info > .group_info'
    )) {
      const cell = info.parentElement;
      if (cell.colSpan === 3 && cell.closest('tr').querySelector('.poster_wraper')) {
        // Match the two columns spanned by the release name below this row.
        const files = doc.createElement('td');
        files.className = 'aw-files-placeholder';
        cell.colSpan = 2;
        cell.after(files);
        undo.push(() => {
          files.remove();
          cell.colSpan = 3;
        });
      }
      const title = info.querySelector('a[data-summary]');
      const text = title?.dataset.summary.trim();
      if (!text || info.querySelector('.aw-summary')) continue;
      const summary = doc.createElement('div');
      summary.className = 'aw-summary';
      summary.textContent = text;
      info.insertBefore(summary, info.querySelector(':scope > .tags, :scope > .browse_rating'));
      undo.push(() => summary.remove());
      const poster = cell.closest('tr').querySelector('.browse_poster');
      for (const node of [title, poster]) {
        if (!node) continue;
        for (const name of ['onmouseover', 'onmouseleave']) {
          const handler = node.getAttribute(name);
          if (!/\b(?:un)?getCover\s*\(/i.test(handler)) continue;
          node.removeAttribute(name);
          undo.push(() => node.setAttribute(name, handler));
        }
      }
    }
    return () => undo.forEach((revert) => revert());
  }

  let restoreBrowse;
  function clear() {
    restoreBrowse?.();
    restoreBrowse = null;
    root.toggleAttribute('data-ant-wide-off', true);
    root.removeAttribute('data-ant-wide');
    style.remove();
    clearTimeout(timer);
    dialog?.classList.remove('trial');
    if (keep) keep.disabled = true;
  }

  const alertsKey = 'ant_widescreen_dismissed_alerts_v1';
  function dismissedAlerts() {
    const saved = GM_getValue(alertsKey, []);
    return new Set(Array.isArray(saved) ? saved : []);
  }

  // Input values don't contribute to textContent. Links, markup and the dismiss
  // control therefore don't affect the exact message used for matching.
  function syncAlerts(doc, enabled, preview = false) {
    const container = doc.getElementById('alerts');
    if (!container) return;
    const dismissed = enabled ? dismissedAlerts() : new Set();
    const bars = container.querySelectorAll(':scope > .alertbar');
    for (const bar of bars) {
      const text = bar.textContent;
      const hide = dismissed.has(text);
      if (hide && !bar.hidden) {
        bar.dataset.awDismissed = '';
        bar.hidden = true;
      } else if (!hide && bar.hasAttribute('data-aw-dismissed')) {
        bar.removeAttribute('data-aw-dismissed');
        bar.hidden = false;
      }
      const existing = bar.querySelector(':scope > .aw-dismiss');
      if (!enabled || !text.trim()) {
        existing?.remove();
        continue;
      }
      if (existing || preview) continue;
      const button = doc.createElement('input');
      button.type = 'button';
      button.value = '×';
      button.className = 'aw-dismiss';
      button.title = 'Dismiss this alert';
      button.setAttribute('aria-label', button.title);
      button.onclick = (event) => {
        event.stopPropagation();
        const messages = dismissedAlerts();
        messages.add(bar.textContent);
        GM_setValue(alertsKey, [...messages]);
        updateAlerts();
      };
      bar.append(button);
    }
    container.toggleAttribute(
      'data-aw-empty',
      enabled && bars.length > 0 && [...bars].every((bar) => bar.hasAttribute('data-aw-dismissed'))
    );
  }

  let alertsEnabled = false;
  function updateAlerts() {
    syncAlerts(document, alertsEnabled);
  }

  function watchAlerts() {
    let container;
    const changes = new MutationObserver(updateAlerts);
    function attach() {
      const next = document.getElementById('alerts');
      if (container === next) return;
      changes.disconnect();
      container = next;
      if (container) {
        changes.observe(container, { subtree: true, childList: true, characterData: true });
        updateAlerts();
      }
    }
    new MutationObserver(attach).observe(document.body, { childList: true, subtree: true });
    attach();
  }

  function apply(config, early = false) {
    clear();
    if (!early) {
      alertsEnabled =
        config.enabled !== false && (external || (config.enabled === true && supported()));
      updateAlerts();
    }
    if (config.enabled === false || !(early ? supportedRoute() : supported())) return;
    root.removeAttribute('data-ant-wide-off');
    if (!early && (external || config.enabled === true) && pageType() === 'browse') {
      restoreBrowse = formatBrowse(document);
    }
    // Keep standalone installs opt-in, but honour the installed theme’s profile background.
    if (config.enabled !== true && !external) return;
    const settings = resolved(config, pageType());
    // The previous external theme explicitly excluded the editor.
    paint(style, settings, !external || profileEditRoute());
    document.head.append(style);
    root.dataset.antWide = settings.dark ? 'dark' : 'layout';
  }

  function restore() {
    apply(read());
    if (status)
      status.textContent = style.isConnected
        ? 'Enabled'
        : getComputedStyle(root).getPropertyValue('--aw-side')
          ? 'Stylesheet defaults'
          : 'Disabled on this page';
  }

  function disable() {
    clear();
    alertsEnabled = false;
    updateAlerts();
    dialog?.close();
    GM_setValue(key, { ...read(), enabled: false });
  }

  const routes = {
    home: '/index.php',
    browse: '/torrents.php',
    bookmarks: '/bookmarks.php',
    top: '/top10.php',
    collections: '/collages.php',
    requests: '/requests.php',
    invite: '/user.php?action=invite',
    store: '/store.php',
    staff: '/staff.php',
    upload: '/upload.php',
    staffpm: '/staffpm.php',
    wiki: '/wiki.php',
    forums: '/forums.php'
  };
  const details = {
    profile: ['/user.php', 'id'],
    film: ['/torrents.php', 'id'],
    artist: ['/artist.php', 'id'],
    collage: ['/collages.php', 'id'],
    request: ['/requests.php', 'id', 'view'],
    thread: ['/forums.php', 'threadid', 'viewthread']
  };

  // Build the copy in a detached document so parsing never starts scripts or loads assets.
  function snapshot(html) {
    const copy = document.implementation.createHTMLDocument('');
    if (html === undefined) {
      copy.replaceChild(copy.importNode(root, true), copy.documentElement);
    } else copy.documentElement.innerHTML = html;
    if (html === undefined && profileEditRoute()) {
      copy.querySelectorAll('#userform input[type=password]').forEach((input) => input.remove());
    }
    if (!copy.querySelector('#content') || copy.querySelector('input[type=password]')) {
      throw new Error('No previewable content. Check your login and page selection.');
    }
    copy
      .querySelectorAll(
        'script,noscript,base,meta,iframe,frame,object,embed,portal,template,video,audio,source,track,svg,link:not([rel="stylesheet" i]),input[type=hidden],style[data-ant-wide-sheet],#ant-wide-link'
      )
      .forEach((node) => node.remove());
    for (const node of copy.querySelectorAll('*')) {
      for (const attr of [...node.attributes]) {
        if (
          /^on|^(?:action|formaction|autofocus|ping|target|srcdoc|nonce|contenteditable|is)$/i.test(
            attr.name
          )
        )
          node.removeAttribute(attr.name);
      }
      if (node.matches('a,area')) node.removeAttribute('href');
      if (node.matches('textarea')) node.value = node.textContent = '';
      if (node.matches('input:not([type=button],[type=submit],[type=reset])')) {
        node.value = '';
        node.removeAttribute('value');
      }
    }
    return copy;
  }

  function setupPreview(shadow, draft, host) {
    const $ = (selector) => shadow.querySelector(selector);
    const frame = $('iframe'),
      message = $('#source'),
      picker = $('#item'),
      item = $('#itemId');
    const cache = new Map(),
      choices = new Map();
    const current = previewablePage() ? pageType() : null;
    let selected, controller, liveStyle;
    const ready = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
    frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline' https:; img-src https: data: blob:; font-src https: data:; form-action 'none'; base-uri 'none'"><meta name="referrer" content="no-referrer">`;

    function update() {
      if (!liveStyle) return;
      const settings = resolved(draft, selected);
      paint(liveStyle, settings);
      frame.contentDocument.documentElement.dataset.antWide = settings.dark ? 'dark' : 'layout';
    }

    async function load() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      liveStyle = null;
      frame.style.visibility = 'hidden';
      let id = choices.get(selected);
      const local = selected === current && !id;
      if (selected === 'other' && !local) {
        message.textContent = 'Open Widescreen settings on the page you want to preview.';
        return;
      }
      let path = routes[selected];
      if (selected === 'profile' && !id && !local) {
        const edit = recoveryUrl();
        if (edit) {
          id = new URL(edit, location.origin).searchParams.get('userid');
          item.value = id;
          choices.set(selected, id);
        }
      }
      if (selected === 'collections' && document.querySelector('#menu a[href*="collage.php"]'))
        path = '/collage.php';
      if (details[selected] && !local) {
        if (!id) {
          message.textContent =
            'Choose a linked item or enter an ID.' +
            (selected === 'thread' ? ' Loading a thread may mark it as read.' : '');
          return;
        }
        const [route, param, action] = details[selected];
        path = route + '?' + (action ? 'action=' + action + '&' : '') + param + '=' + id;
      }
      message.textContent = 'Loading ' + pages[selected] + '…';
      try {
        let copy = cache.get(path);
        if (local) copy = snapshot();
        else if (!copy) {
          const response = await fetch(path, {
            credentials: 'same-origin',
            mode: 'same-origin',
            redirect: 'error',
            signal
          });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          copy = snapshot(await response.text());
          if (signal.aborted) return;
          if (cache.size >= 10) cache.delete(cache.keys().next().value);
          cache.set(path, copy);
        }
        await ready;
        if (signal.aborted || !host.isConnected) return;
        const doc = frame.contentDocument;
        doc.head.querySelectorAll('style,link').forEach((node) => node.remove());
        for (const node of copy.head.querySelectorAll('style,link'))
          doc.head.append(doc.importNode(node, true));
        doc.documentElement.className = copy.documentElement.className;
        doc.body.replaceWith(doc.importNode(copy.body, true));
        if (selected === 'browse') formatBrowse(doc);
        syncAlerts(doc, true, true);
        doc.body.inert = true;
        liveStyle = doc.createElement('style');
        doc.head.append(liveStyle);
        update();
        doc.scrollingElement.scrollTop = 0;
        frame.style.visibility = 'visible';
        message.textContent = local
          ? 'Current tab · read-only'
          : pages[selected] + ' · read-only' + (id ? ' #' + id : '');
      } catch {
        if (!signal.aborted)
          message.textContent = 'Preview unavailable. Open that page and launch Widescreen there.';
      }
    }

    function select(type) {
      if (type === selected) {
        update();
        return;
      }
      selected = type;
      $('#detail').hidden = !details[type];
      if (details[type]) {
        const [route, param, action] = details[type];
        item.value = choices.get(type) || '';
        picker.replaceChildren(new Option('Linked items…', ''));
        const seen = new Set();
        for (const link of document.querySelectorAll('#content a[href]')) {
          let url;
          try {
            url = new URL(link.href);
          } catch {
            continue;
          }
          const id = url.searchParams.get(param);
          if (
            url.origin !== location.origin ||
            url.pathname !== route ||
            (action && url.searchParams.get('action') !== action) ||
            (type === 'collage' && url.searchParams.has('action')) ||
            !/^[1-9]\d*$/.test(id) ||
            seen.has(id)
          )
            continue;
          seen.add(id);
          picker.add(new Option('#' + id + ' ' + link.textContent.trim().slice(0, 55), id));
          if (seen.size >= 80) break;
        }
        picker.hidden = !seen.size;
        $('#current').hidden = selected !== current;
      }
      load();
    }
    picker.onchange = () => {
      item.value = picker.value;
    };
    $('#current').onclick = () => {
      choices.delete(selected);
      item.value = picker.value = '';
      load();
    };
    $('#load').onclick = () => {
      if (!item.reportValidity()) return;
      choices.set(selected, item.value);
      load();
    };
    return { select, close: () => controller?.abort() };
  }

  function openControls() {
    if (dialog?.open) return;
    const draft = read();
    let scope = '',
      example = pageType();
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'closed' });
    shadow.innerHTML = `
    <style>
    *{box-sizing:border-box}dialog{position:fixed;inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;padding:0;z-index:2147483647;color-scheme:dark;background:#10141b;color:#e9eef6;font:14px/1.45 system-ui}
    dialog[open]{display:flex;flex-direction:column}
    header,footer,.toolbar,label{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    header,footer{background:#191f29;padding:14px 22px;border-block:1px solid #303946}
    strong{font-size:19px}output{color:#92dfcd;margin-right:auto}
    main{display:grid;grid-template-columns:190px 350px minmax(0,1fr);min-height:0;flex:1}
    nav,section,article{padding:16px;overflow:auto}nav,section{border-right:1px solid #303946}
    section{background:#151b24}article{background:#222b38}
    button,input,select{font:inherit;padding:7px 10px;border-radius:6px;border:1px solid #455264;background:#242e3b;color:inherit}
    button,select,summary{cursor:pointer}button:hover,summary:hover{color:#83e8d5;border-color:#83e8d5}
    nav button{display:block;text-align:left;width:100%;background:none;border-color:transparent;margin-bottom:4px}
    nav button:first-child{margin-bottom:18px}nav button[aria-pressed=true],#keep:enabled,#trial{background:#86e3ce;color:#102421;font-weight:600}
    button:disabled{opacity:.45;cursor:default}#disable{color:#ffb7ae}small,p{color:#abb9ce}
    label{margin:10px 0;flex-wrap:nowrap}label span{flex:1}input[type=number]{width:85px}input[type=color]{padding:2px;width:85px;height:32px}
    input[type=checkbox]{width:20px;height:20px;accent-color:#86e3ce}label button{padding:4px 7px}
    details{border-top:1px solid #36404e;padding:12px 0}summary{font-weight:600}
    .backdrop input{display:block;width:100%;margin:8px 0}
    .backdrop button{margin-bottom:6px}
    .backdrop p{font-size:13px}
    .toolbar{margin-bottom:14px}#stage{overflow:hidden;border-radius:8px}iframe{border:0;transform-origin:top left;background:#111;display:block}
    dialog.trial{inset:auto 12px 12px auto;width:auto;height:auto;border:1px solid #86e3ce;border-radius:8px}
    .trial main,.trial header,.trial #trial,.trial #defaults,.trial #save{display:none}
    @media(max-width:1000px){main{display:block;overflow:auto}nav button{display:inline-block;width:auto}nav button:first-child{margin:0}#stage{min-height:340px}}
    </style>
    <dialog aria-label="Widescreen settings">
    <header><strong>Widescreen</strong><output aria-live="polite"></output><a id="recovery" target="_blank" rel="noopener" style="color:#a9d8ff" hidden>Recover profile stylesheet ↗</a><button id="disable">Disable widescreen</button><button id="close">Close ×</button></header>
    <main><nav></nav><section></section><article>
    <div class="toolbar"><strong>Page preview</strong><select aria-label="Preview page" id="example"></select>
    <select aria-label="Preview width" id="size">${[1200, 1440, 1920, 2200, 2560, 3200].map((n) => `<option ${n === 2200 ? 'selected' : ''}>${n}</option>`).join('')}</select> px</div>
    <div id="detail" hidden><select aria-label="Linked items" id="item" style="max-width:40%"></select>
    <input id="itemId" type="text" inputmode="numeric" pattern="[1-9][0-9]{0,14}" placeholder="Page ID" aria-label="Page ID" required style="width:110px">
    <button id="load">Load</button> <button id="current">Current tab</button></div>
    <p id="source" aria-live="polite"></p>
    <div id="stage"><iframe sandbox="allow-same-origin" referrerpolicy="no-referrer" title="Anthelion page preview"></iframe></div>
    <p>Scripts and navigation are off inside previews. Esc cancels.</p>
    </article></main>
    <footer><button id="trial">Try current tab · 30s</button><button id="defaults">Reset section</button>
    <button id="save">Save &amp; disable</button><button id="keep" disabled>Keep &amp; enable</button><button id="back">Cancel</button></footer>
    </dialog>`;
    const $ = (s) => shadow.querySelector(s);
    const recovery = recoveryUrl();
    if (recovery) {
      $('#recovery').href = recovery;
      $('#recovery').hidden = false;
    }
    dialog = $('dialog');
    status = $('output');
    keep = $('#keep');
    $('#trial').textContent = 'Try current tab · ' + pages[pageType()] + ' · 30s';
    const section = $('section'),
      frame = $('iframe');
    function fit() {
      const width = Number($('#size').value);
      const scale = Math.min(1, $('#stage').clientWidth / width);
      if (!scale) return;
      const height = Math.max(340, $('article').clientHeight - 150);
      frame.width = width;
      frame.height = Math.ceil(height / scale);
      frame.style.transform = `scale(${scale})`;
      $('#stage').style.height = height + 'px';
    }
    const observer = new ResizeObserver(fit);
    const preview = setupPreview(shadow, draft, host);
    function draw() {
      preview.select(example);
      fit();
    }
    let pendingImage = 0;
    function backdropControls(block, target, values) {
      const box = document.createElement('div');
      box.className = 'backdrop';
      box.innerHTML = `
        <label>Anthelion<select id="builtin"><option value="">None</option><option value="profile">Profile selection</option>
          ${builtins.map((name) => `<option value="${name}">${name}</option>`).join('')}</select></label>
        <p>Choose an image or load an HTTPS URL. Only the image is saved locally.</p>
        <input id="imageFile" aria-label="Background image file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,image/apng">
        <input id="imageUrl" type="url" placeholder="https://…" aria-label="Background image URL">
        <button id="imageLoad">Load image</button>
        <button id="imageClear">Remove</button>
        ${scope ? '<button id="imageReset">Inherit main image</button>' : ''}
        <p id="imageStatus" role="status"></p>`;
      block.append(box);
      const file = box.querySelector('#imageFile'),
        url = box.querySelector('#imageUrl');
      const builtin = box.querySelector('#builtin');
      builtin.value = values.backdrop ? '' : values.builtin;
      builtin.onchange = () => {
        target.builtin = builtin.value;
        target.backdrop = '';
        target.showBackdrop = !!builtin.value;
        render();
      };
      const message = box.querySelector('#imageStatus');
      message.textContent = values.backdrop
        ? scope && !Object.hasOwn(target, 'backdrop')
          ? 'Using main image'
          : 'Image ready'
        : values.builtin
          ? 'Anthelion background selected'
          : 'No image';
      async function importImage(source) {
        if (!source) return;
        const ticket = ++pendingImage;
        message.textContent = 'Loading image…';
        $('#trial').disabled = $('#save').disabled = true;
        try {
          const data = await encodeImage(source);
          if (ticket !== pendingImage || !box.isConnected) return;
          target.builtin = '';
          target.backdrop = data;
          target.showBackdrop = true;
          render();
        } catch (error) {
          if (ticket === pendingImage && box.isConnected)
            message.textContent =
              'Could not load this image. Choose a valid image file or HTTPS URL.';
        } finally {
          if (ticket === pendingImage) $('#trial').disabled = $('#save').disabled = false;
        }
      }
      file.onchange = () => importImage(file.files[0]);
      box.querySelector('#imageLoad').onclick = () => importImage(url.value.trim());
      box.querySelector('#imageClear').onclick = () => {
        target.backdrop = '';
        target.builtin = '';
        target.showBackdrop = false;
        render();
      };
      if (scope)
        box.querySelector('#imageReset').onclick = () => {
          delete target.builtin;
          delete target.backdrop;
          delete target.showBackdrop;
          delete target.tileBackdrop;
          render();
        };
    }

    function render() {
      pendingImage++;
      $('#trial').disabled = $('#save').disabled = false;
      const expanded = [...section.querySelectorAll('details[open] summary')].map(
        (node) => node.textContent
      );
      const target = scope ? draft.overrides[scope] : draft;
      const values = resolved(draft, scope);
      for (const button of shadow.querySelectorAll('nav button'))
        button.setAttribute('aria-pressed', button.value === scope);
      $('#example').value = example;
      $('#example').disabled = !!scope;
      section.innerHTML = `<strong>${pages[scope] || 'Main settings'}</strong><p>${scope ? 'Inherits Main. ↶ clears a local override.' : 'Defaults for every page. Sizes in pixels unless marked.'}</p>`;
      if (!scope) {
        const scale = document.createElement('label');
        scale.innerHTML =
          '<span>Global text size</span><input type="range" name="textScale" min="70" max="180" step="1" style="width:110px;padding:0"><b></b><button type="button" title="Reset global text size">↶</button>';
        const slider = scale.querySelector('input'),
          reset = scale.querySelector('button');
        function syncScale() {
          slider.value = draft.textScale;
          scale.querySelector('b').textContent = draft.textScale + '%';
          reset.disabled = draft.textScale === 100;
        }
        slider.oninput = () => {
          draft.textScale = slider.valueAsNumber;
          syncScale();
          draw();
        };
        reset.onclick = (event) => {
          event.preventDefault();
          draft.textScale = 100;
          syncScale();
          draw();
        };
        syncScale();
        section.append(scale);
      }
      const highlights = scope ? specific[scope].split(' ') : [];
      function add(container, name) {
        const [, label, initial, min, max] = fields.find((f) => f[0] === name);
        const row = document.createElement('label');
        row.innerHTML = `<span>${label}</span><input name="${name}"><button title="Reset ${label}" type="button">↶</button>`;
        const input = row.querySelector('input'),
          reset = row.querySelector('button');
        input.type =
          typeof initial === 'boolean'
            ? 'checkbox'
            : typeof initial === 'string'
              ? 'color'
              : 'number';
        if (input.type === 'checkbox') input.checked = values[name];
        else input.value = values[name];
        if (input.type === 'number') {
          input.min = min;
          input.max = max;
          input.required = true;
        }
        reset.disabled = scope ? !Object.hasOwn(target, name) : values[name] === initial;
        reset.onclick = (e) => {
          e.preventDefault();
          if (scope) delete target[name];
          else target[name] = initial;
          render();
        };
        function edit() {
          if (!input.validity.valid) return;
          const value =
            input.type === 'checkbox'
              ? input.checked
              : input.type === 'number'
                ? input.valueAsNumber
                : input.value;
          if (name === 'layout' && resolved(draft, scope).linked) {
            const ratio = value / values.layout;
            for (const k of ['sidebar', 'gap', 'menu', 'search', 'image', 'poster']) {
              const [, , , lo, hi] = fields.find((f) => f[0] === k);
              target[k] = Math.max(lo, Math.min(hi, Math.round(values[k] * ratio)));
              const sibling = section.querySelector(`[name="${k}"]`);
              sibling.value = target[k];
              sibling.nextElementSibling.disabled = false;
            }
          }
          target[name] = value;
          reset.disabled = false;
          draw();
        }
        if (name === 'layout') input.onfocus = () => Object.assign(values, resolved(draft, scope));
        input.oninput = edit;
        input.onchange = () => {
          if (!input.validity.valid) input.value = resolved(draft, scope)[name];
          else edit();
        };
        container.append(row);
      }
      for (const name of highlights) add(section, name);
      for (const [title, names] of Object.entries(groups)) {
        const keys = names.split(' ').filter((k) => !highlights.includes(k));
        if (!keys.length || (scope && title === 'Page elements')) continue;
        const block = document.createElement('details');
        block.open = title === 'Layout' || expanded.includes(title);
        block.innerHTML = `<summary>${title}</summary>`;
        if (title === 'Page background') backdropControls(block, target, values);
        for (const name of keys) add(block, name);
        section.append(block);
      }
      draw();
    }
    for (const [id, title] of Object.entries({ '': 'Main settings', ...pages })) {
      const button = document.createElement('button');
      button.value = id;
      button.textContent = title;
      button.onclick = () => {
        scope = id;
        example = id || example;
        render();
      };
      $('nav').append(button);
      if (id) $('#example').add(new Option(title, id));
    }
    $('#example').onchange = (e) => {
      example = e.target.value;
      draw();
    };
    $('#size').onchange = fit;
    $('#defaults').onclick = () => {
      if (scope) draft.overrides[scope] = {};
      else Object.assign(draft, sanitize(null));
      render();
    };
    $('#trial').onclick = () => {
      if (!supported()) {
        status.textContent = 'Try a supported desktop page at least 1200px wide.';
        return;
      }
      apply({ ...draft, enabled: true });
      if (!style.sheet || !getComputedStyle(root).getPropertyValue('--aw-side')) {
        restore();
        status.textContent = 'Preview failed. Nothing saved.';
        return;
      }
      dialog.classList.add('trial');
      keep.disabled = false;
      timer = setTimeout(restore, 30000);
    };
    function saveDraft(enabled) {
      try {
        GM_setValue(key, { ...draft, enabled });
        return true;
      } catch {
        restore();
        status.textContent = 'Could not save settings. Try a smaller background image.';
        return false;
      }
    }
    keep.onclick = () => {
      if (keep.disabled || !supported()) return;
      if (saveDraft(true)) dialog.close();
    };
    $('#save').onclick = () => {
      if (!saveDraft(false)) return;
      restore();
      status.textContent = 'Saved · widescreen disabled';
    };
    $('#disable').onclick = disable;
    $('#close').onclick = () => dialog.close();
    $('#back').onclick = () => (dialog.classList.contains('trial') ? restore() : dialog.close());
    function escape(e) {
      if (e.key === 'Escape') dialog.close();
    }
    window.addEventListener('keydown', escape);
    dialog.onclose = () => {
      preview.close();
      observer.disconnect();
      window.removeEventListener('keydown', escape);
      host.remove();
      status = keep = null;
      restore();
    };
    document.body.append(host);
    dialog.show();
    observer.observe($('article'));
    restore();
    render();
  }

  const css = String.raw`
/* ANT Widescreen. The userscript supplies optional per-page overrides. */
:root {
  --aw-external: 2;
}

/* Shared site layout. This layer remains usable without the widescreen rules. */
:root {
  --aw-base: 1;
  color-scheme: dark;
  background: #101216;
  color: #e8ebef;
  font:
    15px/1.45 Tahoma,
    Helvetica,
    sans-serif;
}
body {
  margin: 0;
}
#wrapper {
  width: min(100%, 1340px);
  margin-inline: auto;
}
#header,
#content,
#alerts,
#footer {
  box-sizing: border-box;
  padding: 12px clamp(10px, 1.5vw, 24px);
}
#content {
  overflow-wrap: anywhere;
  min-width: 0;
}
a {
  color: #b9d6ec;
  text-decoration: none;
}
a:hover,
a:focus-visible {
  color: white;
  text-decoration: underline;
}
:focus-visible {
  outline: 2px solid #89dffd;
  outline-offset: 2px;
}
:where(input, select, textarea, button) {
  max-width: 100%;
  box-sizing: border-box;
  font: inherit;
}
:where(input:not([type='radio'], [type='checkbox'], [type='image']), select, textarea, button) {
  padding: 6px 9px;
  background: #191c22;
  color: #eef1f4;
  border: 1px solid #49515c;
  border-radius: 4px;
}
:where(input[type='submit'], input[type='button'], button) {
  cursor: pointer;
}
#header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
  position: relative;
  z-index: 5;
}
#header #logo {
  order: 0;
  margin: 0;
  flex: 0 1 auto;
}
#header #logo a {
  display: block;
  font:
    bold 21px Tahoma,
    sans-serif;
  letter-spacing: 0.08em;
  color: #eee;
}
#header #logo a[style*='background-image'][style*='url('] {
  width: min(230px, 70vw);
  height: 60px;
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}
#header #logo a:empty:not([style*='background-image'][style*='url('])::before {
  content: 'ANTHELION';
}
#header #userinfo {
  order: 1;
  flex: 1 1 680px;
  position: static;
  margin: 0;
  min-width: 0;
  font-size: 13px;
}
#header #userinfo > ul,
#header #menu > ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  height: auto;
  list-style: none;
  padding: 0;
  margin: 0;
}
#header #userinfo > ul {
  justify-content: flex-end;
  gap: 2px 14px;
  line-height: 1.65;
}
#header #userinfo > ul > li {
  margin: 0;
  padding: 0;
  overflow-wrap: anywhere;
}
#userinfo_minor > li {
  position: relative;
}
#userinfo_minor > li > ul {
  display: none;
  position: absolute;
  right: 0;
  background: #252930;
  padding: 12px;
  z-index: 10;
}
#userinfo_minor > li:is(:hover, :focus-within) > ul {
  display: block;
}
#header #menu {
  order: 2;
  flex: 1 0 100%;
  min-width: 0;
  margin-inline: auto;
}
#header #menu > ul {
  justify-content: center;
  gap: 4px 10px;
}
#header #menu > ul > li {
  position: relative;
  list-style: none;
}
#header #menu > ul > li > a {
  display: block;
  padding: 4px var(--aw-nav-pad, 10px);
  cursor: pointer;
}
#header #menu .active > a {
  background: #303640;
}
#header #menu .nav_dropdown > div {
  visibility: hidden;
  position: absolute;
  top: 100%;
  right: 0;
  left: auto;
  margin: 0;
  z-index: 10;
  width: max-content;
  max-width: 85vw;
  max-height: 60vh;
  overflow: auto;
  background: #252930;
  border: 1px solid #49515c;
  border-radius: 5px;
  box-shadow: 0 6px 18px #0008;
}
#header #menu .nav_dropdown:is(:hover, :focus-within) > div {
  visibility: visible;
}
#header #menu .nav_dropdown > div > a {
  display: block;
  padding: 7px 14px;
}
#header #menu .nav_dropdown > div > a:hover {
  background: #383e48;
}
#header #searchbars {
  order: 3;
  flex: 1 0 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 10px;
  min-width: 0;
}
#header #searchbars > form {
  flex: 0 1 var(--aw-search, 175px);
  margin: 0;
  min-width: 0;
}
#header #searchbars input:not([type='hidden']) {
  width: 100%;
  box-sizing: border-box;
}
#alerts,
#footer,
.linkbox,
.header,
#content > .thin > h2 {
  text-align: center;
}
#alerts:empty {
  padding: 0;
}
.linkbox {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 10px;
  margin: 10px 0;
}
#content .box {
  background: #22262d;
  border: 1px solid #404650;
  margin-bottom: 10px;
  box-sizing: border-box;
}
#content :is(.head, .colhead, .colhead_dark) {
  background: #191c22;
  font-weight: bold;
}
#content :is(.head, .pad) {
  padding: 8px 10px;
}
#content table {
  border-collapse: collapse;
  max-width: 100%;
}
#content :is(td, th) {
  padding: 5px 7px;
  text-align: left;
}
#content :is(.torrent_table, .forum_post, .forum_index, .collage_table, .request_table, .layout) {
  width: 100%;
}
#content :is(.torrent_table, .forum_post, .forum_index, .collage_table, .request_table) td {
  border-bottom: 1px solid #41454c;
}
#content .torrent_table tr.group_torrent {
  background: #292d34;
}
#content .torrent_table tr:hover > td {
  background-color: #ffffff09;
}
#content :is(.sidebar, .main_column, .header) img {
  max-width: 100%;
}
#covers [id^='cover_div_'] {
  position: relative;
}
#covers .details_seen_wrapper {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
#covers img:not(.details_seen_icon) {
  display: block;
  margin-inline: auto;
}
#content .sidebar ul {
  padding-inline-start: 20px;
}
#content :is(.bbcode_bar, .bbcode_barS) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  list-style: none;
  box-sizing: border-box;
  max-width: 100%;
  padding: 0;
  white-space: normal;
}
#content .nobullet {
  list-style: none;
}
#content :is(.sidebar, .main_column) {
  min-width: 0;
}
#footer {
  clear: both;
}

/* The section list and submit control must stay in normal flow, even with the site's fixed class. */
#userform {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
  max-width: 100%;
}
#userform > :is(.settings_sidebar, .sidebar, #settings_sections) {
  flex: 1 1 230px;
  order: 0;
  float: none;
  width: auto;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
#userform > .main_column {
  flex: 999 1 600px;
  order: 1;
  float: none;
  width: auto;
  min-width: 0;
  margin: 0;
  max-width: 100%;
}
#userform .settings_sidebar {
  min-height: 0;
}
#settings_sections,
#settings_sections.fixed {
  position: static !important;
  float: none;
  width: 100% !important;
  height: auto !important;
  box-sizing: border-box;
  padding: 10px;
  background: #22262d;
  border: 1px solid #404650;
  border-radius: 6px;
}
#settings_sections ul {
  padding: 0;
  margin: 0;
  list-style: none;
}
#settings_sections li {
  margin: 5px 0;
}
#settings_sections h2 {
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  text-align: left;
}
#settings_sections a {
  display: block;
  padding: 4px 6px;
}
#settings_sections a:hover {
  background: #343b45;
}
#settings_sections :is(#settings_search, #submit) {
  width: 100%;
  margin-top: 6px;
}
#userform #submit {
  background: #256477;
  color: white;
  padding: 9px 12px;
  font-weight: bold;
}
#userform table {
  width: 100%;
  table-layout: fixed;
}
#userform td {
  padding: 9px;
  vertical-align: top;
  overflow-wrap: anywhere;
}
#userform td.label {
  width: 32%;
  font-weight: bold;
}
#userform tr + tr {
  border-top: 1px solid #393e47;
}
#userform :is(input, select, textarea, img) {
  max-width: 100%;
  box-sizing: border-box;
}
#userform #styleurl {
  width: 100%;
}
#userform td ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
#userform td li {
  margin-block: 4px;
}

@media screen and (min-width: 1200px) {
  :where(html) {
    --aw-layout: 2000px;
    --aw-sidebar: 450px;
    --aw-gap: 5px;
    --aw-menu: 1500px;
    --aw-search: 180px;
    --aw-image: 1450px;
    --aw-poster: 184px;
    --aw-menu-font: 20px;
    --aw-title: 30px;
    --aw-row: 15px;
    --aw-font: 15px;
    --aw-background: #000000;
    --aw-panel: #333333;
    --aw-text: #ffffff;
    --aw-link: #c5c5c5;
    --aw-hover: #ffffff;
    --aw-edge: #686e78;
    --aw-heading: #171717;
    --aw-heading-end: #000000;
    --aw-control: #212121;
    --aw-control-text: #dddddd;
    --aw-nav-color: #f2f2f2;
    --aw-pad-x: 19px;
    --aw-pad-y: 15px;
    --aw-nav-gap: 10px;
    --aw-nav-pad: 10px;
    --aw-radius: 5px;
    --aw-panel-pad: 10px;
    --aw-panel-gap: 15px;
    --aw-heading-pad: 4px;
    --aw-cell: 5px;
    --aw-field-pad: 5px;
    --aw-border: 1px;
    --aw-search-font: 14px;
    --aw-info-font: 13px;
    --aw-side-limit: 34%;
    --aw-leading: 143%;
    --aw-top-columns: 10;
    --aw-gallery-gap: 10px;
    --aw-cover: 100%;
    --aw-shout: 300px;
    --aw-avatar: 150px;
    --aw-post: 15px;
    --aw-filter: 8px;
    --aw-list: 15px;
    --aw-news: 15px;
    --aw-thumb: 100px;
  }

  html:not([data-ant-wide-off]):is(
      :not(:has(input[type='password'], #site_extstyle_tr, #userform)),
      :has(#content #userform #settings_sections)
    ):is([data-ant-wide], :where(:has(> body #wrapper #content))) {
    --aw-side: min(var(--aw-sidebar), var(--aw-side-limit));
    --aw-gradient: linear-gradient(var(--aw-heading), var(--aw-heading-end));
    body,
    #wrapper,
    #content {
      font-size: var(--aw-font);
    }
    #header #userinfo,
    #header #userinfo a {
      font-size: var(--aw-info-font);
    }
    #header #logo a {
      font-size: calc(1.4 * var(--aw-font));
    }
    #content :is(input, textarea, select, button) {
      font-size: inherit;
    }

    body,
    #wrapper,
    #header,
    #content,
    #content div.thin,
    #content .torrents_details,
    #alerts,
    #footer {
      box-sizing: border-box;
      width: 100% !important;
      min-width: 0 !important;
      max-width: var(--aw-layout) !important;
      margin-inline: auto !important;
    }

    body {
      margin-block: 0;
    }
    #userinfo > ul,
    #menu > ul {
      list-style: none;
    }
    #userinfo > ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--aw-nav-gap);
      justify-content: flex-end;
      padding: 0;
    }
    #menu > ul > li {
      position: relative;
    }
    #menu > ul > li > a {
      display: block;
    }
    #menu > ul > .nav_dropdown > div {
      position: absolute;
      z-index: 1000;
      background: var(--aw-panel);
      visibility: hidden;
    }
    #menu > ul > .nav_dropdown:is(:hover, :focus-within) > div {
      visibility: visible;
    }
    #menu > ul > .nav_dropdown:is(:hover, :focus-within) > div > a {
      display: block;
      padding: var(--aw-field-pad) var(--aw-nav-pad);
    }
    #content table {
      border-collapse: collapse;
    }
    #content :is(.forum_index, .collage_table, .request_table, .torrent_table, .forum_post) {
      width: 100%;
    }
    #content :is(.sidebar, .main_column) img {
      max-width: 100%;
    }

    #content {
      padding: var(--aw-pad-y) var(--aw-pad-x);
      overflow-wrap: anywhere;
      overflow-x: auto;
    }

    #menu {
      width: 100% !important;
      max-width: var(--aw-menu) !important;
      margin-inline: auto;
    }

    #menu > ul,
    #searchbars {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 5px var(--aw-nav-gap);
      height: auto;
      padding-inline: 0;
    }

    #menu,
    #searchbars {
      height: auto !important;
    }

    #menu > ul > li {
      flex: 0 1 auto;
      min-width: max-content;
    }

    #menu > ul > .nav_dropdown > div {
      top: 100%;
      margin-top: 0;
      min-width: 100%;
      width: max-content;
    }

    #menu > ul > .nav_dropdown:last-child > div {
      left: auto;
      right: 0;
    }

    #searchbars > .search_form {
      flex: 0 1 var(--aw-search);
      margin: 0;
    }

    #menu > ul > li > a {
      height: auto;
      overflow: visible;
      font-size: var(--aw-menu-font);
      line-height: 1.5;
      padding-inline: var(--aw-nav-pad);
    }

    #searchbars input:is([type='text'], [type='search']) {
      box-sizing: border-box;
      width: var(--aw-search);
    }

    #content :is(.thin > h2, .header > h2) {
      text-align: center;
      font-size: var(--aw-title);
    }

    /* The editor has its own section navigation and may include password fields. */
    #content #userform:has(#settings_sections) {
      display: flex;
      align-items: flex-start;
      > :is(.settings_sidebar, .sidebar, .main_column) {
        min-width: 0;
        margin-inline: 0;
        box-sizing: border-box;
      }
      gap: var(--aw-gap);
      > :is(.settings_sidebar, .sidebar, #settings_sections) {
        flex: 0 0 var(--aw-side);
      }
      > .main_column {
        flex: 1 1 0;
      }
      #settings_sections {
        position: static !important;
        width: 100% !important;
        box-sizing: border-box;
        padding: var(--aw-panel-pad);
        border-radius: var(--aw-radius);
      }
      table {
        width: 100%;
        table-layout: fixed;
      }
      :is(input, select, textarea) {
        box-sizing: border-box;
        max-width: 100%;
      }
      #styleurl {
        width: 100%;
      }
      #settings_sections h2 {
        font-size: var(--aw-font);
      }
      td {
        padding: var(--aw-cell);
        line-height: var(--aw-leading);
      }
      :is(input, textarea, select) {
        font-size: inherit;
      }
      #submit {
        color: white;
        background: #256477;
      }
    }

    /* Size the tracks once. The site's grid otherwise applies a second percentage
       to each column, even when the child widths are set with !important. */
    :is(
        #content,
        #content > .thin,
        #content > .torrents_details,
        #content > .torrents_details > .thin
      ):has(> .sidebar):has(> .main_column) {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) var(--aw-side) !important;
      grid-template-rows: auto !important;
      gap: var(--aw-gap) max(var(--aw-gap), var(--aw-handle-space, 0px)) !important;
      align-items: start;

      > :is(.sidebar, .main_column) {
        box-sizing: border-box;
        width: 100% !important;
        min-width: 0;
        max-width: none !important;
        margin-inline: 0 !important;
        grid-row: 2 !important;
      }

      > .sidebar {
        grid-column: 2 !important;
      }

      > .main_column {
        grid-column: 1 !important;
      }

      > :is(.header, h2) {
        grid-column: 1 / -1 !important;
        grid-row: 1 !important;
      }
    }

    #content
      :is(
        .forum_index,
        .forum_post,
        .request_table,
        .collage_table,
        .search_form,
        .filter_torrents,
        .latest_topics,
        #shoutbox
      ) {
      box-sizing: border-box;
      width: 100%;
      max-width: 100%;
    }

    /* Some detail layouts put a separate panel above the sidebar. */
    #content > .torrents_details > .thin:has(> .box):has(> .sidebar):has(> .main_column) {
      > .main_column {
        grid-row: 2 / 4 !important;
      }
      > .box {
        grid-area: 2 / 2 !important;
        min-width: 0;
      }
      > .sidebar {
        grid-row: 3 !important;
      }
    }

    #userinfo,
    #userinfo a {
      font-size: var(--aw-info-font);
    }
    #searchbars input {
      font-size: var(--aw-search-font);
    }
    #content #shouts {
      height: var(--aw-shout);
      overflow: auto;
    }
    #content .news_post .body {
      font-size: var(--aw-news);
    }
    #content .search_form {
      padding-block: var(--aw-filter);
    }
    #content :is(.forum_index, .request_table, .collage_table) td {
      font-size: var(--aw-list);
    }
    #content :is(.forum_index, .forum_post, .request_table, .collage_table) td {
      padding: var(--aw-cell);
      line-height: var(--aw-leading);
    }
    #content :is(.browse_poster, .poster_wraper) {
      width: var(--aw-thumb) !important;
    }
    #content .poster_wrap {
      height: calc(var(--aw-thumb) * 1.5) !important;
    }
    #content .forum_post td.body {
      font-size: var(--aw-post);
      width: auto;
    }

    #content .filter_torrents :is(.box.pad .cat_list, .country_list) {
      width: 100%;
      left: auto;
    }

    #content :is(.sidebar, .main_column) > .box,
    #content .torrent_table {
      box-sizing: border-box;
      width: 100% !important;
      max-width: 100%;
    }

    #content .sidebar #covers img:not(.details_seen_icon, .details_seen_wrapper *) {
      display: block;
      width: var(--aw-cover) !important;
      max-width: 100% !important;
      height: auto !important;
    }

    #content :is(.bbcode, .forum_post .body, .box .body) img {
      max-width: min(100%, var(--aw-image));
    }

    #content .torrent_table > tbody > tr > td {
      font-size: var(--aw-row);
      line-height: var(--aw-leading);
      padding: var(--aw-cell);
    }

    &:not([data-ant-wide='layout']) {
      background-color: var(--aw-background);
      color-scheme: dark;

      body,
      #wrapper,
      #content {
        background-color: var(--aw-background);
        color: var(--aw-text);
        font:
          var(--aw-font) Tahoma,
          Helvetica,
          Geneva,
          sans-serif;
      }

      body[class*='style_bg_'] {
        background-image: none !important;
      }

      #header,
      #searchbars,
      #menu > ul > li {
        background: transparent !important;
      }

      #menu > ul > li > a:hover {
        background: var(--aw-panel);
      }

      #content :is(.forum_index, .forum_post, .request_table, .collage_table) {
        background: var(--aw-panel);
        color: var(--aw-text);
      }

      :is(#content, #menu, #userinfo, #footer) a:not(:hover) {
        color: var(--aw-link);
      }

      :is(#content, #menu, #userinfo, #footer) a:is(:hover, :focus-visible) {
        color: var(--aw-hover);
        text-decoration: underline;
      }

      #menu > ul > li > a {
        color: var(--aw-nav-color);
        background-color: #0006;
        border-radius: var(--aw-radius);
      }

      #content #userform #settings_sections {
        background: var(--aw-panel);
        border: var(--aw-border) solid var(--aw-edge);
      }
      #content #userform tr + tr {
        border-color: var(--aw-edge);
      }
      #content #userform #settings_sections a:hover {
        background: var(--aw-control);
      }

      #content .box,
      #content .torrent_table > tbody > tr {
        background: var(--aw-panel);
        color: var(--aw-text);
      }

      #content .box {
        background-color: var(--aw-panel) !important;
        border: var(--aw-border) solid var(--aw-edge);
        margin-bottom: var(--aw-panel-gap);
      }

      #content :is(.head, .colhead, .colhead_dark),
      #content .torrent_table > tbody > tr.colhead,
      #content .torrent_table > thead > tr {
        background: var(--aw-gradient) !important;
        border-bottom: var(--aw-border) solid var(--aw-edge);
        color: var(--aw-text);
        padding: var(--aw-heading-pad);
        font-weight: bold;
      }

      #content .box > .body {
        padding: var(--aw-panel-pad);
      }

      #content .torrent_table > tbody > tr > td {
        border-top: var(--aw-border) solid var(--aw-edge);
      }

      :is(#searchbars, #content)
        :is(
          input[type='text'],
          input[type='search'],
          select,
          textarea,
          button,
          input[type='submit']
        ) {
        background-color: var(--aw-control);
        border: var(--aw-border) solid var(--aw-edge);
        border-radius: var(--aw-radius);
        color: var(--aw-control-text);
        padding: var(--aw-field-pad);
      }
    }
  }
}

/* Equal tracks absorb all remaining space. Inline pixel dimensions on collage
   tiles and covers must yield to the track, while visibility stays site-controlled. */
#content
  :is(.collage_images, #ant-userscript-gallery-container):not(
    .hidden,
    [hidden],
    .ant-userscript-gallery-hidden
  ) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--aw-poster, 150px)), 1fr));
  gap: var(--aw-gallery-gap, 8px);
  padding: 0;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
  list-style: none;
}
#content
  :is(.collage_images > .collage_image, .collage_images > li, .ant-userscript-gallery-group) {
  position: relative;
  min-width: 0;
  width: 100% !important;
  height: auto !important;
  margin-inline: 0 !important;
  box-sizing: border-box;
}
#content .collage_images > :is(.collage_image, li) {
  margin-block: 0 !important;
  padding: 0;
}
#content :is(.collage_images > :is(.collage_image, li) > a, .ant-userscript-gallery-link) {
  display: block;
}
#content :is(.collage_images > :is(.collage_image, li) > a > img, .ant-userscript-gallery-image) {
  display: block;
  width: 100% !important;
  height: auto !important;
  max-width: 100% !important;
  max-height: none !important;
  aspect-ratio: 2/3;
  object-fit: cover;
  box-sizing: border-box;
}
#content .collage_seen_wrapper {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
#content .collage_seen_icon {
  width: 24px;
  height: auto;
  cursor: pointer;
}
#content :is(.ant-userscript-gallery-title, .ant-userscript-gallery-details) {
  box-sizing: border-box;
  max-width: 100%;
}
#content .thin:has(.box_request_desc, #request_comments) :is(.layout, #request_top_contrib) {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}
#content .thin:has(.box_request_desc, #request_comments) .layout td {
  padding: var(--aw-cell, 5px);
  line-height: var(--aw-leading, 143%);
  font-size: var(--aw-list, 15px);
  overflow-wrap: anywhere;
  vertical-align: top;
}
#content .thin:has(.box_request_desc, #request_comments) td.label {
  width: 28%;
  font-weight: bold;
}
#content :is(.box_request_desc, .box_description) img {
  max-width: min(100%, var(--aw-image, 1450px));
  height: auto;
}
#content :is(#request_comments, .box_addcomment, .box_addtorrent) textarea {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  resize: vertical;
}
#content #request_comments :is(.body, .bbcode_editor) {
  font-size: var(--aw-post, 15px);
}
#content
  :is(.box_addtorrent, .box_addcomment, .box_request_desc, #request_comments)
  :is(input, select) {
  max-width: 100%;
  box-sizing: border-box;
}
#content .sidebar #covers > img:only-child:not(.details_seen_icon) {
  display: block;
  margin-inline: auto;
  height: auto;
  max-width: 100%;
}

#content .thin:has(.collage_table) .search_form {
  max-width: 100%;
  overflow-x: auto;
}

/* The rankings are delivered as five cells per row. Keep ordinary ranking
   tables intact and let just the poster cells share a single grid. */
#content table.top10table:has(td.top10main) {
  display: block;
  width: 100%;
  box-sizing: border-box;
}
#content .top10table > tbody:has(.top10main) {
  display: grid;
  grid-template-columns: repeat(var(--aw-top-columns, 5), minmax(0, 1fr));
  grid-template-rows: none;
  gap: var(--aw-gallery-gap, 8px);
}
#content .top10table > tbody > tr:has(> .top10main) {
  display: contents;
}
#content .top10table:has(.top10main) > tbody > tr.colhead {
  display: none;
}
#content .top10table > tbody > tr > td.top10main {
  min-width: 0;
  width: auto;
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
  padding: 0 !important;
  box-sizing: border-box;
  background: var(--aw-panel, #22262d);
  border: var(--aw-rule);
}
#content .top10main :is(.top10posterwrapper, .top10titlewrapper, .top10title, .top10ratings) {
  width: 100%;
  max-width: none !important;
  height: auto !important;
  max-height: none !important;
  box-sizing: border-box;
  border: 0;
  overflow: visible;
  text-align: center;
}
#content .top10posterwrapper {
  position: relative;
}
#content .top10posterwrapper > a {
  display: block;
}
#content .top10posterwrapper img.top10poster {
  display: block;
  width: 100% !important;
  height: auto !important;
  max-width: none !important;
  max-height: none !important;
  aspect-ratio: 2/3;
  object-fit: cover;
}
#content .top10_seen_wrapper {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
#content .top10_seen_icon {
  width: 24px;
  max-width: 100%;
}
#content .top10main .top10titlewrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
  border-top: var(--aw-rule);
}
#content .top10main .top10title {
  padding: 6px !important;
}
#content .top10main .top10tags {
  font-size: 0.88em;
  line-height: 1.35;
}
#content .top10main .top10ratings {
  display: flex !important;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 12px;
  margin-top: auto;
  padding: 6px;
  border-top: var(--aw-rule);
}
#content .top10ratings .top10rating {
  padding-left: 0 !important;
}
#content .top10ratings img {
  width: 16px;
  vertical-align: middle;
}
@media (max-width: 760px) {
  #content .top10table > tbody:has(.top10main) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Keep the borders on the data cells, including cells spanning multiple releases. */
#content {
  --aw-rule: var(--aw-border, 1px) solid var(--aw-edge, #686e78);
}
#content
  :is(
    .torrent_table:not(.top10table),
    .forum_index,
    .forum_post,
    .collage_table,
    .request_table,
    #request_top_contrib
  ) {
  border: var(--aw-rule);
}
#content
  :is(
    .torrent_table:not(.top10table),
    .forum_index,
    .forum_post,
    .collage_table,
    .request_table,
    #request_top_contrib
  )
  > :is(thead, tbody, tfoot)
  > tr
  > :is(td, th) {
  border: var(--aw-rule);
}
#content .torrent_table > tbody > tr:is(.group, .sortGroup) > td {
  border-top: calc(2 * var(--aw-border, 1px)) solid var(--aw-edge, #686e78);
  background-color: #ffffff0c;
}
#content .torrent_table > tbody > tr.sortGroup > td {
  font-weight: bold;
}
#content :is(.forum_index, .torrent_table) .number_column {
  text-align: center;
}
#content .forum_index tr > :is(td, th):nth-last-child(-n + 2) {
  width: 7%;
  text-align: center;
}
#content .forum_index tr > :is(td, th):nth-child(2) {
  width: 23%;
}
/* Leave the status cell itself available for Anthelion's tooltip and clicks. */
#content
  .forum_index
  td:is(
    .read,
    .unread,
    .read_sticky,
    .unread_sticky,
    .read_locked,
    .unread_locked,
    .read_locked_sticky,
    .unread_locked_sticky
  ) {
  --aw-status: #9ba9b9;
  position: relative;
  width: 2rem;
  min-width: 1.5rem;
  text-align: center;
  vertical-align: middle;
  line-height: 0;
}
#content .forum_index td:is(.unread, .unread_sticky, .unread_locked, .unread_locked_sticky) {
  --aw-status: #70ebcf;
}
#content
  .forum_index
  td:is(
    .read,
    .unread,
    .read_sticky,
    .unread_sticky,
    .read_locked,
    .unread_locked,
    .read_locked_sticky,
    .unread_locked_sticky
  )::after {
  content: '';
  display: inline-block;
  position: static;
  box-sizing: border-box;
  width: 12px;
  height: 12px;
  border: 2px solid var(--aw-status);
  border-radius: 50%;
  background: transparent;
  vertical-align: middle;
  pointer-events: none;
}
#content .forum_index td:is(.unread, .unread_locked, .unread_sticky, .unread_locked_sticky)::after {
  background: var(--aw-status);
}
#content
  .forum_index
  td:is(.read_sticky, .unread_sticky, .read_locked_sticky, .unread_locked_sticky)::after {
  border-radius: 2px;
  transform: rotate(45deg);
}
#content
  .forum_index
  td:is(.read_locked, .unread_locked, .read_locked_sticky, .unread_locked_sticky)::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
  width: 6px;
  height: 2px;
  background: var(--aw-status);
  pointer-events: none;
}
#content .forum_index td:is(.unread_locked, .unread_locked_sticky)::before {
  background: #18242b;
}
#content .forum_index .last_poster {
  float: right;
  margin-inline-start: 10px;
}
#content .forum_index h4 {
  margin: 6px 0;
}
#content .sidebar .box ol {
  margin: 0;
  padding: 6px 10px 6px 2.5em;
}
#content .thin:has(#coverart) .sidebar .box ol {
  /* The site's inline padding leaves outside markers hanging over the panel edge. */
  padding-inline-start: 3.25em !important;
  box-sizing: border-box;
  list-style: decimal outside;
  text-align: start;
}
#content .thin:has(#coverart) .sidebar .box ol > li::marker {
  font-variant-numeric: tabular-nums;
  color: var(--aw-link, #b9d6ec);
}
#content .sidebar .box li {
  padding-block: 3px;
}
#content .sidebar .box li + li {
  border-top: var(--aw-rule);
}
#content .sidebar .box .tags {
  padding: var(--aw-panel-pad, 10px);
}

/* Keep empty icon columns compact instead of giving them a share of a release title. */
#content
  .thin:has(#coverart)
  .torrent_table
  > tbody
  > tr:is(.colhead, .colhead_dark, .group)
  > td:first-child:not([colspan]):not(.big_info):is(:empty, .small, :has(+ .big_info)) {
  width: 1%;
  white-space: nowrap;
}
#content .thin:has(#coverart) .torrent_table > tbody > tr > td.big_info {
  width: auto;
  white-space: normal;
}
#content .thin:has(#coverart) .torrent_table > tbody > tr > td:is(.number_column, .nobr, .sign) {
  width: 1%;
  white-space: nowrap;
}
#content .recommended-slider {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--aw-poster, 180px)), 1fr));
  gap: var(--aw-gallery-gap, 8px);
}
#content .recommended-slider > div {
  min-width: 0;
  width: 100% !important;
  position: relative;
}
#content .recommended-slider > div > a > img:not([class*='seen']) {
  display: block;
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
  aspect-ratio: 2/3;
  object-fit: cover;
  box-sizing: border-box;
  border: var(--aw-rule);
}
#content :is(.film_cast, .box_cast, .cast_body, .cast-body) table {
  width: 100%;
}
#content :is(.film_cast, .box_cast, .cast_body, .cast-body) td {
  border: var(--aw-rule);
}

#content .thin:has(.top10table) form .layout {
  table-layout: fixed;
  width: 100%;
}
#content .thin:has(.top10table) form .layout td {
  white-space: normal;
  overflow-wrap: anywhere;
}
#content .thin:has(.top10table) form .layout input {
  max-width: 100%;
  box-sizing: border-box;
}
#content .film_cast table {
  width: 100% !important;
}
#content .film_cast td:first-child {
  width: 30%;
  text-align: right;
}
#content #covers,
#content .collage_images {
  box-sizing: border-box;
}
#content .collage_images .collage_image > a > img,
#content .ant-userscript-gallery-image {
  border: var(--aw-rule);
}

/* A standard 25-film page fits five complete rows at the default poster size. */
@media screen and (min-width: 1200px) {
  #content #coverart .collage_images:has(> .collage_image:nth-child(25):last-child) {
    grid-template-columns: repeat(
      auto-fit,
      minmax(
        min(100%, max(var(--aw-poster, 184px), calc((100% - 4 * var(--aw-gallery-gap, 10px)) / 5))),
        1fr
      )
    );
  }
}

/* Keep paired columns when the external theme is used below the widescreen breakpoint. */
#wrapper #content > .thin:has(> .main_column):has(> .sidebar):not(:has(#userform)) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 28%);
  gap: 8px;
  align-items: start;
  > .header,
  > h2 {
    grid-column: 1 / -1;
  }
  > .main_column {
    grid-column: 1;
    grid-row: 2;
  }
  > .sidebar {
    grid-column: 2;
    grid-row: 2;
  }
}
#wiki #content .sidebar :is(ul, ol) {
  margin: 0;
  padding: 8px 12px 8px 2em;
}
#wiki #content .sidebar .nobullet {
  padding-inline-start: 12px;
}
#wiki #content .sidebar a {
  overflow-wrap: anywhere;
}
#wiki #content .wiki_article {
  overflow-wrap: anywhere;
  overflow-x: auto;
}
#wiki #content .wiki_article img {
  max-width: min(100%, var(--aw-image, 100%));
  height: auto;
}
#wiki #content .wiki_article pre {
  max-width: 100%;
  overflow: auto;
}
@media screen and (max-width: 575px) {
  #wrapper #content > .thin:has(> .main_column):has(> .sidebar):not(:has(#userform)) {
    grid-template-columns: minmax(0, 1fr);
    > .sidebar {
      grid-column: 1;
      grid-row: 3;
    }
  }
}

/* Each post is a separate table. Size its columns independently of the message. */
#content table.forum_post:has(> colgroup > .col_avatar) {
  --avatar-size: min(var(--aw-avatar, 150px), 18vw);
  width: 100%;
  table-layout: fixed;
  box-sizing: border-box;
}
#content .forum_post > colgroup > .col_avatar {
  width: calc(var(--avatar-size) + 18px);
}
#content .forum_post > colgroup > .col_post_body {
  width: auto;
}
#content table.forum_post:has(> colgroup > .col_avatar) > tbody > tr > td.avatar {
  padding: 8px;
  vertical-align: top;
  text-align: center;
}
#content .forum_post:has(> colgroup > .col_avatar) td.avatar img {
  display: block;
  box-sizing: border-box;
  width: var(--avatar-size) !important;
  height: var(--avatar-size) !important;
  max-height: none !important;
  padding: 0 !important;
  margin: 0 auto;
  object-fit: contain;
  object-position: center;
}
#content .forum_post > tbody > tr > td.body {
  vertical-align: top;
  overflow-wrap: anywhere;
}
#content .forum_post td.body pre {
  max-width: 100%;
  overflow-x: auto;
}

#content #torrent_table .aw-summary {
  margin: 0.3em 0;
  font-size: 0.93em;
  line-height: 1.4;
  color: inherit;
  overflow-wrap: anywhere;
}
#content #torrent_table .group_info > .add_bookmark,
#content #torrent_table > tbody > tr.group_torrent > td:first-child > .brackets {
  float: right;
  margin-inline-start: 1em;
  white-space: nowrap;
}
#content #torrent_table .aw-files-placeholder {
  padding: 0;
}

/* Shared component sizing for pages with or without dedicated settings. */
#wrapper #content:not(:has(#userform, #site_extstyle_tr)) {
  overflow-wrap: anywhere;
  & :is(.sidebar, .main_column, .box, .pad) {
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }
  & :is(.sidebar, .main_column) > .box:has(> table.store_table) {
    overflow-x: auto;
  }

  & :is(table.layout, table.border, table.store_table, table.staff_table, table.message_table) {
    width: 100%;
    border-collapse: collapse;
  }
  &
    table:is(.layout, .border, .store_table, .staff_table, .message_table):not(
      .forum_post,
      .torrent_table,
      .forum_index,
      .request_table,
      .collage_table
    )
    > :is(tbody, thead)
    > tr
    > :is(td, th) {
    border: var(--aw-rule);
    padding: var(--aw-cell, 6px);
    font-size: var(--aw-list, 15px);
    line-height: var(--aw-leading, 145%);
    vertical-align: top;
  }
  & :is(input, select, textarea) {
    box-sizing: border-box;
    max-width: 100%;
  }
  & textarea {
    width: 100%;
    resize: vertical;
  }
}
:is(#staffpm, #user) #content .body img {
  max-width: min(100%, var(--aw-image, 100%));
  height: auto;
}
#staffpm #content :is(.body, textarea) {
  font-size: var(--aw-post, 15px);
}
:is(#upload, #staffpm, #invite) #content table.layout {
  table-layout: fixed;
}
:is(#upload, #staffpm, #invite) #content td.label {
  width: 22%;
  font-weight: bold;
}
#upload #content :is(input[type='file'], input[type='text'], input[type='url']) {
  width: 100%;
}
@media screen and (max-width: 700px) {
  #upload #content table.layout > tbody > tr > td {
    display: block;
    width: 100%;
    box-sizing: border-box;
  }
}

/* Follow the selected profile background when the stylesheet is used alone. */
@media screen and (min-width: 1200px) {
  html:not([data-ant-wide], [data-ant-wide-off], [data-ant-wide-starting]):not(
      :has(#userform, #site_extstyle_tr, input[type='password'])
    ) {
    &:has(> body.style_bg_carbon) {
      --aw-site-image: url('https://anthelion.me/static/styles/ambiance/images/carbon.jpg');
    }
    &:has(> body.style_bg_space) {
      --aw-site-image: url('https://anthelion.me/static/styles/ambiance/images/space.jpg');
    }
    &:has(> body.style_bg_haze) {
      --aw-site-image: url('https://anthelion.me/static/styles/ambiance/images/haze.png');
    }
    &:has(> body.style_bg_blue-space) {
      --aw-site-image: url('https://anthelion.me/static/styles/ambiance/images/blue-space.jpg');
    }
    &:has(> body.style_bg_constellation) {
      --aw-site-image: url('https://anthelion.me/static/styles/ambiance/images/constellation.jpg');
    }

    &:has(
      > body:is(
          .style_bg_carbon,
          .style_bg_space,
          .style_bg_haze,
          .style_bg_blue-space,
          .style_bg_constellation
        )
    ) {
      & :is(body, #wrapper, #content) {
        background: transparent !important;
      }
      background-image: var(--aw-site-image);
      background-size: cover;
      background-attachment: fixed;
      background-position: center top;
    }
  }
}

/* Noty appends these outside the normal page layout. Keep its visibility
   and dismissal animations under site control. */
html #noty_bottomRight_layout_container {
  position: fixed;
  right: 12px;
  bottom: 12px;
  z-index: 10000000;
  box-sizing: border-box;
  width: min(360px, calc(100vw - 24px));
  max-height: 60vh;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--aw-font, 15px);
}
html #noty_bottomRight_layout_container > li {
  width: 100%;
  box-sizing: border-box;
  margin: 8px 0 0;
  background: var(--aw-panel, #22262d) !important;
  color: var(--aw-text, #eef1f4) !important;
  border: var(--aw-border, 1px) solid var(--aw-edge, #686e78) !important;
  border-radius: var(--aw-radius, 5px);
  overflow: hidden;
}
html #noty_bottomRight_layout_container .noty_bar {
  border-left: 4px solid #80bce8;
}
html #noty_bottomRight_layout_container .noty_type_error .noty_bar {
  border-left-color: #ff8787;
}
html #noty_bottomRight_layout_container .noty_type_success .noty_bar {
  border-left-color: #70ebcf;
}
html #noty_bottomRight_layout_container .noty_type_warning .noty_bar {
  border-left-color: #ffd479;
}
html #noty_bottomRight_layout_container .noty_message {
  padding: 12px;
  font-size: inherit;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
html #noty_bottomRight_layout_container .noty_buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  padding: 8px;
  border-top: 1px solid var(--aw-edge, #686e78) !important;
  background: var(--aw-control, #191c22) !important;
}
html #noty_bottomRight_layout_container .noty_buttons a {
  cursor: pointer;
  margin: 0;
  padding: 5px 10px;
  border: 1px solid var(--aw-edge, #686e78);
  border-radius: var(--aw-radius, 5px);
  color: var(--aw-control-text, #eef1f4);
}
html #noty_bottomRight_layout_container .noty_buttons .noty_button_view {
  margin-right: auto;
  background: #256477;
  color: white;
}
html #noty_bottomRight_layout_container .noty_buttons a:is(:hover, :focus-visible) {
  border-color: currentColor;
  text-decoration: underline;
}

/* Site announcements stay in the header flow, separate from Noty popups. */
html #alerts[data-aw-empty],
html #alerts > .alertbar[data-aw-dismissed] {
  display: none !important;
}
html #alerts > .alertbar {
  position: relative;
  box-sizing: border-box;
  margin: 6px auto;
  padding: 10px 42px;
  border: 1px solid #8fd8aa;
  border-radius: var(--aw-radius, 6px);
  background: rgba(197, 247, 210, 0.94);
  backdrop-filter: blur(8px);
  color: #103a26;
  font-size: var(--aw-font, 15px);
  line-height: 1.4;
  overflow-wrap: anywhere;
  box-shadow: 0 2px 8px #0003;
}
html #alerts > .alertbar:is(.warning, .warn) {
  background: rgba(255, 234, 181, 0.96);
  border-color: #e5bc5a;
  color: #503500;
}
html #alerts > .alertbar:is(.error, .danger) {
  background: rgba(255, 213, 213, 0.96);
  border-color: #e18686;
  color: #692323;
}
html #alerts > .alertbar a {
  color: inherit;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}
html #alerts > .alertbar > .aw-dismiss {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  background: transparent;
  border: 0;
  padding: 0;
  color: inherit;
  font: bold 22px/1 system-ui;
  cursor: pointer;
}
html #alerts > .alertbar > .aw-dismiss:is(:hover, :focus-visible) {
  background: #0001;
  outline: 1px solid currentColor;
}
/* Slot controls project beyond the reel panel. Keep that area clear of payouts. */
#store #wrapper #content .thin:has(#reelsa, .payout):has(> .sidebar) {
  --aw-handle-space: 76px;
  column-gap: var(--aw-handle-space);
  > h3 {
    grid-column: 1 / -1;
    grid-row: 1;
    text-align: center;
  }
  > .main_column {
    position: relative;
    min-width: 0;
  }
  > .main_column > .box {
    overflow: visible;
  }
  > .main_column > div:nth-of-type(2) > table {
    width: 100%;
    & > tbody > tr {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    & > tbody > tr > td {
      border: none;
      vertical-align: middle;
    }
    & :is(input:not([type='hidden']), select) {
      width: auto;
      min-width: 7ch;
      box-sizing: content-box;
      text-align: center;
    }
  }
  & :is(#reelsa, #reelsb, #reelsc) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    max-width: 100%;
  }
  & :is(#reelsa, #reelsb, #reelsc) > img {
    max-width: 18%;
    height: auto;
  }
}
@media (max-width: 960px) {
  #store #wrapper #content .thin:has(#reelsa, .payout):has(> .sidebar) {
    row-gap: 32px;
    grid-template-columns: minmax(0, 1fr);
    > .main_column {
      margin-right: 70px;
      width: auto;
    }
    > .sidebar {
      grid-column: 1;
      grid-row: 3;
    }
  }
}

/* Keep action controls and score tables inside their own panel. */
#content :is(.checkers_game, .chess_game, .blackjack_game) {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
}
#content :is(.checkers_board_wrap, .chess_board_wrap) {
  flex: 1 1 500px;
  min-width: 0;
  max-width: min(100%, 720px);
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) 18px;
  grid-template-rows: 18px auto 18px;
}
#content :is(.chess_board, .checkers_board) {
  position: relative;
  display: grid;
  grid-column: 2;
  grid-row: 2;
  width: 100%;
  aspect-ratio: 1;
  box-sizing: border-box;
  grid-template: repeat(var(--squares), minmax(0, 1fr)) / repeat(var(--squares), minmax(0, 1fr));
  border: 2px solid var(--aw-edge, #686e78);
}
.chess_board {
  --squares: 8;
}
.checkers_board {
  --squares: 10;
}
:is(.chess_files, .checkers_files, .chess_ranks, .checkers_ranks) {
  display: flex;
  align-items: center;
  justify-content: space-around;
  font-size: 12px;
}
:is(.chess_ranks, .checkers_ranks) {
  flex-direction: column;
}
:is(.chess_square, .checkers_square) {
  position: relative;
  cursor: pointer;
}
:is(.chess_light, .checkers_light) {
  background-color: #cedbdd;
}
:is(.chess_dark, .checkers_dark) {
  background-color: #436975;
}
:is(.chess_last, .checkers_last) {
  box-shadow: inset 0 0 0 100px #ffdf5b55;
}
:is(.chess_cursor, .checkers_cursor) {
  outline: 2px solid white;
  outline-offset: -2px;
}
:is(.chess_target, .checkers_target)::after {
  content: '';
  position: absolute;
  inset: 36%;
  background: #1e423ea8;
  border-radius: 50%;
  pointer-events: none;
}
:is(.chess_piece, .checkers_piece) {
  position: absolute;
  width: calc(100% / var(--squares));
  height: calc(100% / var(--squares));
  pointer-events: none;
}
:is(.chess_piece, .chess_promote, .chess_swatch) {
  background-position: center;
  background-size: 90%;
  background-repeat: no-repeat;
}
:is(.checkers_piece, .checkers_swatch) {
  border-radius: 50%;
  box-sizing: border-box;
  border: 3px solid transparent;
  background-clip: padding-box;
}
.checkers_white {
  background-color: #ffefcf;
  color: #32241f;
}
.checkers_black {
  background-color: #201d24;
  color: white;
}
.checkers_piece {
  display: grid;
  place-items: center;
  box-shadow: inset 0 0 0 2px #888;
}
.checkers_king::after {
  content: '♚';
  font-size: clamp(14px, 2vw, 32px);
}
:is(.chess_movable, .checkers_movable) {
  filter: drop-shadow(0 0 3px white);
}
:is(.chess_selected, .checkers_selected) {
  outline: 3px solid #ffce48;
  outline-offset: -3px;
}
.checkers_taken {
  opacity: 0.4;
}
:is(.chess_gone, .checkers_gone) {
  opacity: 0;
}
:is(.chess_panel, .checkers_panel) {
  flex: 1 1 260px;
  min-width: 0;
}
:is(
  .chess_player,
  .checkers_player,
  .chess_actions,
  .checkers_actions,
  .chess_replay,
  .checkers_replay,
  .chess_promotion
) {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px;
}
:is(.chess_to_move, .checkers_to_move, .chess_current, .checkers_current) {
  background: #407a8366;
}
:is(.chess_swatch, .checkers_swatch) {
  width: 20px;
  height: 20px;
}
#content .chess_promote {
  width: 48px;
  height: 48px;
  cursor: pointer;
}
:is(.chess_moves, .checkers_moves) {
  max-height: 320px;
  overflow: auto;
}
:is(.chess_jump, .checkers_jump) {
  cursor: pointer;
}
#content :is(.chess_table, .checkers_table, .chess_move_list, .checkers_move_list) {
  width: 100%;
  border: var(--aw-rule);
}
#content :is(.chess_table, .checkers_table, .chess_move_list, .checkers_move_list) td {
  border: var(--aw-rule);
  padding: var(--aw-cell, 5px);
}
.chess_wK {
  background-image: url('https://anthelion.me/static/chess/pieces/wK.svg');
}
.chess_wQ {
  background-image: url('https://anthelion.me/static/chess/pieces/wQ.svg');
}
.chess_wR {
  background-image: url('https://anthelion.me/static/chess/pieces/wR.svg');
}
.chess_wB {
  background-image: url('https://anthelion.me/static/chess/pieces/wB.svg');
}
.chess_wN {
  background-image: url('https://anthelion.me/static/chess/pieces/wN.svg');
}
.chess_wP {
  background-image: url('https://anthelion.me/static/chess/pieces/wP.svg');
}
.chess_bK {
  background-image: url('https://anthelion.me/static/chess/pieces/bK.svg');
}
.chess_bQ {
  background-image: url('https://anthelion.me/static/chess/pieces/bQ.svg');
}
.chess_bR {
  background-image: url('https://anthelion.me/static/chess/pieces/bR.svg');
}
.chess_bB {
  background-image: url('https://anthelion.me/static/chess/pieces/bB.svg');
}
.chess_bN {
  background-image: url('https://anthelion.me/static/chess/pieces/bN.svg');
}
.chess_bP {
  background-image: url('https://anthelion.me/static/chess/pieces/bP.svg');
}

#content :is(.chess_inline_form, .checkers_inline_form) {
  display: inline;
}
#content :is(.checkers_lobby_new, .chess_lobby_new) form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
#content :is(.chess_player_name, .checkers_player_name) {
  flex: 1;
}
#content :is(.chess_offer, .checkers_offer) {
  flex-basis: 100%;
}
#content :is(.chess_notice, .checkers_notice) {
  color: #ffd479;
}
#content :is(.chess_status, .checkers_status) {
  padding: 10px 0;
}
#content :is(.chess_move_list, .checkers_move_list) {
  font-family: monospace;
}
#content :is(.chess_jump, .checkers_jump):hover {
  text-decoration: underline;
}
#content :is(.chess_board, .checkers_board) > :is(button, .chess_square, .checkers_square) {
  padding: 0;
  border: none;
  border-radius: 0;
  min-width: 0;
  min-height: 0;
}
#content :is(.chess_game, .checkers_game, .blackjack_game) :is(button, input[type='submit']) {
  cursor: pointer;
}
#content :is(.checkers_game, .chess_game, .blackjack_game) .hidden {
  display: none;
}
#blackjack #content :is(.main_column, .box, .pad) {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
#blackjack #content .box {
  overflow-x: auto;
}
#blackjack #content :is(button, input[type='submit']) {
  min-height: 2.25em;
  white-space: normal;
}
#blackjack #content :is(table, canvas, img) {
  max-width: 100%;
}
#blackjack #content table {
  margin-inline: auto;
}
#blackjack #content :is(.actions, .controls) {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}
`;
  GM_registerMenuCommand('Disable ANT widescreen', disable);
  GM_registerMenuCommand('Restore dismissed ANT alerts', () => {
    GM_setValue(alertsKey, []);
    updateAlerts();
  });
  GM_registerMenuCommand('ANT widescreen settings', openControls);
  GM_registerMenuCommand('Recover ANT profile stylesheet', () => {
    const url = recoveryUrl();
    if (url) window.open(url, '_blank', 'noopener');
    else if (document.querySelector('#site_extstyle_tr #styleurl')) {
      location.hash = 'ant-wide-recovery';
      recoverProfile();
    } else alert('Open your profile editor and choose this command again.');
  });
  function installMenu() {
    const menu = document.querySelector('#nav_links > div');
    if (menu && !menu.querySelector('#ant-wide-link')) {
      const trigger = menu.parentElement.querySelector(':scope > a:not([href])');
      if (trigger) trigger.tabIndex = 0;
      const link = document.createElement('a');
      link.id = 'ant-wide-link';
      link.href = '#ant-wide-settings';
      link.textContent = 'Widescreen settings';
      link.onclick = (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        openControls();
      };
      menu.append(link);
    }
  }
  function refresh() {
    recoverProfile();
    if (location.hash === '#ant-wide-off') disable();
    else {
      restore();
      if (location.hash === '#ant-wide-settings') openControls();
    }
  }
  function ready() {
    const installed = getComputedStyle(root);
    external = installed.getPropertyValue('--aw-external').trim() === '2';
    // Cover the first external release while a cached copy is still in use.
    if (external && !installed.getPropertyValue('--aw-base').trim()) {
      const base = document.createElement('style');
      base.textContent = baseTheme();
      document.head.append(base);
    }
    root.removeAttribute('data-ant-wide-starting');
    installMenu();
    watchAlerts();
    if (typeof GM_addValueChangeListener === 'function') {
      GM_addValueChangeListener(alertsKey, updateAlerts);
      GM_addValueChangeListener(key, (_key, _old, _value, remote) => {
        if (remote) restore();
      });
    }
    window.addEventListener('hashchange', refresh);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) refresh();
    });
    matchMedia('(min-width: 1200px)').addEventListener('change', restore);
    refresh();
  }

  // At document-start even <html> and <head> may not exist yet.
  function start() {
    root = document.documentElement;
    if (!root || !document.head) return;
    observer.disconnect();
    watchLogo();
    if (document.readyState === 'loading') {
      root.setAttribute('data-ant-wide-starting', '');
      apply(read(), true);
      document.addEventListener('DOMContentLoaded', ready, { once: true });
    } else ready();
  }
  const observer = new MutationObserver(start);
  observer.observe(document, { childList: true, subtree: true });
  start();
})();
