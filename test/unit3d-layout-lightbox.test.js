const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(
  resolve(__dirname, '..', 'UNIT3D_based', 'unit3d-layout-change.user.js'),
  'utf8'
);

test('uses the full-size iili.io URL for the description lightbox', () => {
  const context = {
    URL,
    location: new URL('https://aither.cc/'),
    GM_registerMenuCommand() {},
    GM_getValue: () => false
  };
  runInNewContext(
    source.replace(
      /\}\)\(\);\s*$/,
      'globalThis.lightboxUrl = getDescriptionImageLightboxUrl;})();'
    ),
    context
  );
  const thumbnail = 'https://iili.io/oKhMHyG.md.png';
  for (const href of ['', thumbnail, 'https://freeimage.host/i/oKhMHyG']) {
    const image = {
      closest: (selector) => (selector === 'a[href]' && href ? { getAttribute: () => href } : null),
      getAttribute: (name) => (name === 'src' ? thumbnail : null)
    };
    assert.equal(context.lightboxUrl(image), 'https://iili.io/oKhMHyG.png');
  }
});
