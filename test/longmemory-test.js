const assert = require('assert-diff');
const nodeTest = require('node:test');
const { createProvider } = require('../lib/longmemory');

const describe = global.describe || nodeTest.describe;
const it = (name, fn) => {
  if (global.it) {
    return global.it(name, fn).timeout(10000);
  }
  return nodeTest.it(name, { timeout: 10000 }, fn);
};

describe('longmemory provider', () => {
  it('ingests and recalls through the installed longmemory package', async() => {
    const provider = createProvider();
    try {
      await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' });
      const result = await provider.recall({ text: 'What language?', mode: 'strict' });
      assert(Array.isArray(result.items));
      assert(result.items.length > 0);
      assert.strictEqual(result.items[0].node.content.raw, 'I prefer TypeScript');
    } finally {
      await provider.close();
    }
  });

  it('forwards creation options and closes safely', async() => {
    const provider = createProvider({ tenant_id: 'acme', user_id: 'alice' });
    await provider.ingest({ user_id: 'alice', text: 'Use SQLite for persistence' });
    const result = await provider.recall({ text: 'Which database?', mode: 'strict' });
    assert(result.items.some(item =>
      item.node.content.raw.includes('SQLite')));
    await provider.close();
    await provider.close();
  });
});
