import { it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { translationLanguageError } from '../lib/index.js'

const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
function section(start, end) { return source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start))) }
function client(storage = new Map()) {
  let context = { cacheNamespace: 'model-a', officialEnabled: false }
  let translate = async () => ({ ok: true, text: '第一段译文', cacheNamespace: context.cacheNamespace })
  let calls = 0
  const box = vm.createContext({ Map, Date, Promise, translationLanguageError, needsTranslate: () => true,
    fnv: value => value, recordCheck: () => {}, sleepMs: async () => {},
    localStorage: { get length() { return storage.size }, key: i => [...storage.keys()][i],
      getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    fetchWithTimeout: async (url, options, ms, read) => {
      assert.ok(['/_xlate/context', '/_xlate/translate'].includes(url))
      const value = url === '/_xlate/context' ? { ...context } : (++calls, await translate(JSON.parse(options.body)))
      const response = { ok: true, json: async () => value }
      return read ? read(response) : response
    },
  })
  vm.runInContext(section('var mem = new Map();', 'var providerChecks = {}'), box)
  vm.runInContext(section('function readJsonResponse(', 'function useXlate('), box)
  return { box, storage, calls: () => calls, context: value => { context = value }, translate: fn => { translate = fn } }
}

it('reuses persisted translations across clients but invalidates them on a provider/model revision', async () => {
  const first = client()
  await first.box.requestTranslate('Read the build output.', 'zh-CN')
  await first.box.requestTranslate('Read the build output.', 'zh-CN')
  assert.equal(first.calls(), 1)
  const second = client(first.storage)
  await second.box.requestTranslate('Read the build output.', 'zh-CN')
  assert.equal(second.calls(), 0)
  second.context({ cacheNamespace: 'model-b', officialEnabled: false })
  second.translate(async () => ({ ok: true, text: '第二段译文', cacheNamespace: 'model-b' }))
  assert.equal((await second.box.requestTranslate('Read the build output.', 'zh-CN')).text, '第二段译文')
  assert.equal(second.calls(), 1)
})

it('keeps completed translations when a channel is disabled and sends only new text to the new route', async () => {
  const c = client()
  const original = 'Read the build output.'
  c.context({ cacheNamespace: 'all-channels', completedCacheNamespace: 'same-models', officialEnabled: false })
  c.translate(async () => ({ ok: true, text: '第一段译文', cacheNamespace: 'all-channels' }))
  assert.equal((await c.box.requestTranslate(original, 'zh-CN')).text, '第一段译文')
  c.context({ cacheNamespace: 'local-only', completedCacheNamespace: 'same-models', officialEnabled: false })
  c.translate(async () => ({ ok: true, text: '本地模型译文', cacheNamespace: 'local-only' }))
  assert.equal((await c.box.requestTranslate(original, 'zh-CN')).text, '第一段译文')
  assert.equal(c.calls(), 1)
  assert.equal((await c.box.requestTranslate('Read the new input.', 'zh-CN')).text, '本地模型译文')
  assert.equal(c.calls(), 2)

  const reloaded = client(c.storage)
  reloaded.context({ cacheNamespace: 'local-only', completedCacheNamespace: 'same-models', officialEnabled: false })
  assert.equal((await reloaded.box.requestTranslate(original, 'zh-CN')).text, '第一段译文')
  assert.equal(reloaded.calls(), 0)
})

it('reuses a prior-version cache entry following a toggle when both namespaces have been verified', async () => {
  const original = 'Read the build output.'
  const storage = new Map([['dsh-xlate-cache:v6:zh-CN|model-a|' + original,
    JSON.stringify({ ok: true, text: '以前的译文', cacheNamespace: 'model-a' })]])
  const c = client(storage)
  c.box.acceptTranslationContext({ cacheNamespace: 'model-a', completedCacheNamespace: 'same-models', officialEnabled: false })
  c.context({ cacheNamespace: 'local-only', completedCacheNamespace: 'same-models', officialEnabled: false })
  assert.equal((await c.box.requestTranslate(original, 'zh-CN')).text, '以前的译文')
  assert.equal(c.calls(), 0)
})

it('ignores an old in-flight result after another window changes the model', async () => {
  const c = client()
  let release
  c.translate(() => new Promise(resolve => { release = resolve }))
  const old = c.box.requestTranslate('Read the build output.', 'zh-CN')
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(c.calls(), 1)
  c.context({ cacheNamespace: 'model-b', officialEnabled: false })
  c.translate(async () => ({ ok: true, text: '第二段译文', cacheNamespace: 'model-b' }))
  assert.equal((await c.box.requestTranslate('Read the build output.', 'zh-CN')).text, '第二段译文')
  release({ ok: true, text: '过期的译文', cacheNamespace: 'model-a' })
  assert.equal((await old).stale, true)
  assert.equal([...c.storage.values()].some(value => value.includes('过期的译文')), false)
  assert.equal((await c.box.requestTranslate('Read the build output.', 'zh-CN')).text, '第二段译文')
  assert.equal(c.calls(), 2)
})

it('does not return cached translations or call a provider while official translation is enabled', async () => {
  const c = client()
  await c.box.requestTranslate('Read the build output.', 'zh-CN')
  c.context({ cacheNamespace: 'model-a', officialEnabled: true })
  assert.equal((await c.box.requestTranslate('Read the build output.', 'zh-CN')).conflict, true)
  assert.equal(c.calls(), 1)
  c.context({ cacheNamespace: 'model-a', officialEnabled: false })
  assert.equal((await c.box.requestTranslate('Read the build output.', 'zh-CN')).ok, true)
})

it('deduplicates requests and refuses results carrying a different Host namespace', async () => {
  const c = client()
  const results = await Promise.all([c.box.requestTranslate('Read the build output.', 'zh-CN'), c.box.requestTranslate('Read the build output.', 'zh-CN')])
  assert.ok(results.every(result => result.ok))
  assert.equal(c.calls(), 1)
  c.context({ cacheNamespace: 'model-b', officialEnabled: false })
  c.translate(async () => ({ ok: true, text: '过期的译文', cacheNamespace: 'model-a' }))
  assert.equal((await c.box.requestTranslate('Read the build output.', 'zh-CN')).stale, true)
  assert.equal([...c.storage.values()].some(value => value.includes('过期的译文')), false)
})

it('keeps newer configuration responses authoritative over an older context read', async () => {
  const c = client()
  let release
  c.box.fetchWithTimeout = async (url, options, ms, read) => read({ ok: true, json: () => new Promise(resolve => { release = resolve }) })
  const read = c.box.refreshTranslationContext()
  await new Promise(resolve => setImmediate(resolve))
  c.box.acceptTranslationContext({ cacheNamespace: 'model-b', officialEnabled: true })
  release({ cacheNamespace: 'model-a', officialEnabled: false })
  const result = await read
  assert.equal(result.cacheNamespace, 'model-b')
  assert.equal(result.officialEnabled, true)
})

it('retains original text when configuration cannot be verified', async () => {
  const c = client()
  c.box.fetchWithTimeout = async () => { throw new Error('Host is unavailable') }
  const result = await c.box.requestTranslate('Original text.', 'zh-CN')
  assert.equal(result.ok, false)
  assert.equal(result.text, 'Original text.')
  assert.equal(c.calls(), 0)
  assert.equal(c.storage.size, 0)
})

it('reuses explicitly fixed foreign-language terms without treating them as a wrong-language cache entry', async () => {
  const c = client()
  const phrase = 'This is the exact product name with English words'
  c.translate(async () => ({ ok: true, text: phrase, glossaryTargets: [phrase], cacheNamespace: 'model-a' }))
  assert.equal((await c.box.requestTranslate('Translate the product name.', 'zh-CN')).text, phrase)
  const second = client(c.storage)
  assert.equal((await second.box.requestTranslate('Translate the product name.', 'zh-CN')).text, phrase)
  assert.equal(second.calls(), 0)
})

it('lets the shared context request expire even when the response body ignores cancellation', async () => {
  const c = client()
  const timers = new Map()
  let nextTimer = 0, contextSignal
  const routes = []
  Object.assign(c.box, {
    AbortController,
    setTimeout: fn => { timers.set(++nextTimer, fn); return nextTimer },
    clearTimeout: id => timers.delete(id),
    fetch: async (url, options) => {
      routes.push(url)
      if (routes.length === 1) {
        contextSignal = options.signal
        return { ok: true, json: () => new Promise(() => {}) }
      }
      return { ok: true, json: async () => ({ cacheNamespace: 'recovered', officialEnabled: true }) }
    },
  })
  vm.runInContext(section('function fetchWithTimeout(', 'async function hostAttempt('), c.box)
  const pending = c.box.refreshTranslationContext()
  assert.equal(c.box.refreshTranslationContext(), pending)
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(routes, ['/_xlate/context'])
  assert.equal(timers.size, 1)
  timers.values().next().value()
  const fallback = await pending
  assert.equal(fallback.cacheNamespace, 'recovered')
  assert.equal(fallback.officialEnabled, true)
  assert.deepEqual(routes, ['/_xlate/context', '/_xlate/config'])
  assert.equal(contextSignal.aborted, true)
  assert.equal(timers.size, 0)
  assert.equal((await c.box.refreshTranslationContext()).cacheNamespace, 'recovered')
  assert.equal(timers.size, 0)
})
