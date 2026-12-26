const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const ts = require('typescript');
const vm = require('node:vm');

test('news dates agree across server and browser time zones at Thai midnight', () => {
  const source = readFileSync(require.resolve('../lib/utils.ts'), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const utils = {};
  vm.runInNewContext(code, { exports: utils });
  const original = process.env.TZ;
  try {
    for (const zone of ['UTC', 'Asia/Bangkok', 'America/Los_Angeles', 'America/New_York']) {
      process.env.TZ = zone;
      assert.equal(utils.formatDate('2026-05-07T16:59:59Z'), '7 พฤษภาคม 2569', zone);
      assert.equal(utils.formatDate('2026-05-07T17:00:00Z'), '8 พฤษภาคม 2569', zone);
      assert.equal(utils.formatDate('2026-05-08T00:00:00Z'), '8 พฤษภาคม 2569', zone);
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});
