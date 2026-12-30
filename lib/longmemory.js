/**
 * Optional LongMemory memory provider.
 *
 * Requires Node.js >= 20 and the optional `longmemory` npm package:
 *   npm install longmemory@^2.1.6
 *
 * The package is loaded lazily on first use, so requiring this module does
 * not load longmemory or affect the default ytdl-core providers.
 */

// eslint-disable-next-line no-new-func
const dynamicImport = new Function('specifier', 'return import(specifier)');

class LongMemoryProvider {
  constructor(options = {}) {
    this.options = options;
    this.memory = null;
  }

  async open() {
    if (!this.memory) {
      const { createMemory } = await dynamicImport('longmemory');
      this.memory = await createMemory(this.options);
    }
    return this;
  }

  async ingest(input) {
    if (!this.memory) {
      await this.open();
    }
    return this.memory.ingest(input);
  }

  async recall(query) {
    if (!this.memory) {
      await this.open();
    }
    return this.memory.recall(query);
  }

  async close() {
    if (!this.memory) {
      return;
    }
    const memory = this.memory;
    this.memory = null;
    await memory.close();
  }
}

module.exports = {
  LongMemoryProvider,
  createProvider: options => new LongMemoryProvider(options),
};
