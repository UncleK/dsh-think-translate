import { glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText } from '../lib/glossary.js'
import { translationNamespace } from '../lib/runtime-state.js'
import { it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'
import { DEFAULT_HEADERS, isLoopback } from '../lib/transport.js'
import { translationLanguageError } from '../lib/index.js'

const host = readFileSync(new URL('../lib/index.js', import.meta.url), 'utf8')
const client = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
// Exercise the shipped internal functions without exposing browser internals or
// touching a user's DSH configuration. Boundaries deliberately fail on refactors.
function sourceBetween(source, from, to) {
  const start = source.indexOf(from)
  const end = source.indexOf(to, start + from.length)
  assert.ok(start >= 0 && end > start, 'source boundary missing: ' + from)
  return source.slice(start, end)
}

it('prefers a Windows registry proxy even when its value names use lowercase', async () => {
  const sandbox = vm.createContext({
    process: { platform: 'win32', env: { HTTPS_PROXY: 'http://environment.test:8080' } },
    runProgram: async () => '    proxyEnable    REG_DWORD    0x1\r\n    proxyServer    REG_SZ    127.0.0.1:7890\r\n',
  })
  vm.runInContext(sourceBetween(host, 'let proxyCache', '// curl remains necessary'), sandbox)
  assert.equal(await sandbox.getProxy(), 'http://127.0.0.1:7890')
})

it('uses the Windows environment proxy when the registry is disabled, missing, or unreadable', async () => {
  const httpsProxy = 'http://https-proxy.test:8080'
  const httpProxy = 'http://http-proxy.test:8080'
  for (const [registry, env, expected] of [
    ['    ProxyEnable    REG_DWORD    0x0\r\n    ProxyServer    REG_SZ    127.0.0.1:7890', { HTTPS_PROXY: httpsProxy, HTTP_PROXY: httpProxy }, httpsProxy],
    ['', { https_proxy: httpsProxy }, httpsProxy],
    [null, { HTTP_PROXY: httpProxy }, httpProxy],
    [null, { http_proxy: httpProxy }, httpProxy],
    [null, {}, null],
  ]) {
    const sandbox = vm.createContext({
      process: { platform: 'win32', env },
      runProgram: async () => {
        if (registry === null) throw new Error('registry unavailable')
        return registry
      },
    })
    vm.runInContext(sourceBetween(host, 'let proxyCache', '// curl remains necessary'), sandbox)
    assert.equal(await sandbox.getProxy(), expected)
  }
})

it('keeps installer curl arguments usable until the actual download step', async () => {
  let downloadReached = false
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    join, tmpdir: () => 'X:/unused', randomUUID: () => 'offline-test', unlink: async () => {},
    isLoopback: () => false, getProxy: async () => 'http://127.0.0.1:10809',
    runProgram: async () => 'Content-Length: 42\r\n',
    subprocessRef: { resolveExecutable: async name => {
      assert.equal(name, 'curl'); downloadReached = true; throw new Error('offline download boundary')
    } },
  })
  vm.runInContext(sourceBetween(host, 'async function curlArgs(', 'async function httpFetch('), sandbox)
  const args = await sandbox.curlArgs(['--fail', '--output', 'test.exe', 'https://ollama.com/download/OllamaSetup.exe'])
  assert.deepEqual(Array.from(args.slice(3)), ['-x', 'http://127.0.0.1:10809', '--fail', '--output', 'test.exe', 'https://ollama.com/download/OllamaSetup.exe'])
  vm.runInContext(sourceBetween(host, 'async function installOllama(', 'const localPreparation'), sandbox)
  await assert.rejects(sandbox.installOllama(() => {}), /offline download boundary/)
  assert.equal(downloadReached, true)
})

it('preserves SOCKS compatibility without silently switching to direct transport', async () => {
  let calls = 0
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    DEFAULT_HEADERS, isLoopback: () => false, getProxy: async () => 'socks5://127.0.0.1:1080',
    runProgram: async (program, args) => {
      calls++; assert.equal(program, 'curl')
      assert.ok(Array.from(args).includes('socks5://127.0.0.1:1080'))
      assert.ok(Array.from(args).includes('请求'))
      assert.ok(Array.from(args).includes('User-Agent: ' + DEFAULT_HEADERS['User-Agent']))
      assert.ok(Array.from(args).includes('Accept: ' + DEFAULT_HEADERS.Accept))
      return 'proxied'
    },
    requestTextInfo: () => { throw new Error('unexpected direct request') },
  })
  vm.runInContext(sourceBetween(host, 'async function curlArgs(', '// ---------------------------------------------------------------- providers'), sandbox)
  assert.equal(await sandbox.httpFetch('https://remote.test', { method: 'POST', body: '请求' }), 'proxied')
  assert.equal(calls, 1)
})

it('preserves the final SOCKS session URL and leaves the HTML body intact', async () => {
  const marker = '\n__DSH_RESPONSE_INFO__\n'
  const html = '<html>body may contain ' + marker + ' too</html>\n'
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    DEFAULT_HEADERS, isLoopback: () => false, getProxy: async () => 'socks5://127.0.0.1:1080',
    runProgram: async (program, args) => {
      assert.equal(program, 'curl')
      const list = Array.from(args)
      assert.ok(list.includes('socks5://127.0.0.1:1080'))
      assert.ok(list.includes('-L'))
      assert.ok(list.includes('User-Agent: ' + DEFAULT_HEADERS['User-Agent']))
      assert.equal(list[list.indexOf('-w') + 1], marker + '%{url_effective}\n%{http_code}')
      assert.equal(list.at(-1), 'https://www.bing.com/translator')
      return html + marker + 'https://cn.bing.com/translator\n200'
    },
    requestTextInfo: () => { throw new Error('unexpected direct request') },
  })
  vm.runInContext(sourceBetween(host, 'async function curlArgs(', '// ---------------------------------------------------------------- providers'), sandbox)
  const result = await sandbox.curlGetInfo('https://www.bing.com/translator')
  assert.equal(result.text, html)
  assert.equal(result.url, 'https://cn.bing.com/translator')
  assert.equal(result.status, 200)
})

for (const output of ['page without metadata', 'page\n__DSH_RESPONSE_INFO__\n\n200']) {
  it('rejects missing or invalid SOCKS metadata instead of guessing the original URL: ' + JSON.stringify(output), async () => {
    const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
      DEFAULT_HEADERS, isLoopback: () => false, getProxy: async () => 'socks5://127.0.0.1:1080',
      runProgram: async () => output,
      requestTextInfo: () => { throw new Error('unexpected direct request') },
    })
    vm.runInContext(sourceBetween(host, 'async function curlArgs(', '// ---------------------------------------------------------------- providers'), sandbox)
    await assert.rejects(sandbox.curlGetInfo('https://www.bing.com/translator'), /curl response metadata (?:missing|invalid)/)
  })
}

it('keeps explicit SOCKS headers while applying native browser defaults', async () => {
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    DEFAULT_HEADERS, isLoopback: () => false, getProxy: async () => 'socks5://127.0.0.1:1080',
    runProgram: async (program, args) => {
      const headers = Array.from(args).filter((value, i, list) => list[i - 1] === '-H')
      assert.ok(headers.includes('User-Agent: custom-agent'))
      assert.ok(!headers.includes('User-Agent: ' + DEFAULT_HEADERS['User-Agent']))
      assert.ok(headers.includes('Content-Type: application/x-www-form-urlencoded'))
      assert.ok(headers.includes('Accept: ' + DEFAULT_HEADERS.Accept))
      return 'translated'
    },
  })
  vm.runInContext(sourceBetween(host, 'async function curlArgs(', '// ---------------------------------------------------------------- providers'), sandbox)
  assert.equal(await sandbox.httpFetch('https://cn.bing.com/ttranslatev3', {
    method: 'POST', headers: { 'User-Agent': 'custom-agent', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'text=source',
  }), 'translated')
})

it('keeps native text callers compatible while exposing the final URL to session callers', async () => {
  let proxyGets = 0
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    isLoopback: url => url.startsWith('http://127.0.0.1'),
    getProxy: async () => { proxyGets++; return 'http://127.0.0.1:10809' },
    requestTextInfo: async (url, options) => {
      assert.equal(options.proxy, url.startsWith('http://127.0.0.1') ? null : 'http://127.0.0.1:10809')
      return { text: 'session HTML', url: 'https://cn.bing.com/translator', status: 200 }
    },
  })
  vm.runInContext(sourceBetween(host, 'async function httpFetch(', '// ---------------------------------------------------------------- providers'), sandbox)
  assert.equal(await sandbox.curlGet('http://127.0.0.1/test'), 'session HTML')
  assert.equal(proxyGets, 0)
  const result = await sandbox.curlGetInfo('https://www.bing.com/translator')
  assert.equal(result.url, 'https://cn.bing.com/translator')
  assert.equal(result.text, 'session HTML')
  assert.equal(proxyGets, 1)
})

it('reuses a host failure during cooldown, then performs a real retry at expiry', async () => {
  let now = 100000, calls = 0
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    Date: { now: () => now }, Map,
    loadConfig: async () => ({}), needsTranslate: () => true, translationLanguageError,
    translateViaChain: async () => { calls++; return calls === 1 ? { ok: false, text: 'original', error: 'offline' } : { ok: true, text: 'translated' } },
  })
  vm.runInContext(sourceBetween(host, 'const cache = new Map()', 'function isCjk('), sandbox)
  vm.runInContext(sourceBetween(host, 'async function handleTranslate(', '// ---------------------------------------------------------------- http glue'), sandbox)
  const first = await sandbox.handleTranslate({ text: 'original' })
  assert.equal(first.retryAt, 130000)
  now = 102500
  assert.equal((await sandbox.handleTranslate({ text: 'original' })).ok, false)
  assert.equal(calls, 1)
  now = 130000
  assert.equal((await sandbox.handleTranslate({ text: 'original' })).text, 'translated')
  assert.equal(calls, 2)
})

function pipeline() {
  let now = 100000, recovered = false, hostCalls = 0, directCalls = 0, writes = 0
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    Date: { now: () => now }, Map, Promise, translationLanguageError,
    readJsonResponse: response => response.json(),
    fetchWithTimeout: async (url, options, ms, read) => read({ ok: true, json: async () => ({ cacheNamespace: 'test-context', officialEnabled: false }) }),
    localStorage: { getItem: () => null, setItem: () => { writes++ } },
    fnv: value => value, needsTranslate: () => true, chunkText: value => [value], recordCheck: () => {},
    hostAttempt: async () => {
      hostCalls++
      if (!recovered) { const error = new Error('temporary offline'); error.retryAt = now + 30000; throw error }
      return { ok: true, text: 'translated', cacheNamespace: 'test-context' }
    },
    gtxChunk: async () => { directCalls++; throw new Error('temporary offline') },
    sleepMs: async ms => { now += ms; recovered = true },
  })
  vm.runInContext(sourceBetween(client, 'var mem = new Map();', 'var providerChecks = {}'), sandbox)
  vm.runInContext(sourceBetween(client, 'function requestTranslate(', 'function useXlate('), sandbox)
  return { sandbox, recover: () => { recovered = true }, advance: ms => { now += ms },
    counts: () => ({ hostCalls, directCalls, writes }), now: () => now }
}

it('does not count a client cache hit as a new network attempt and retries after expiry', async () => {
  const p = pipeline()
  const first = await p.sandbox.requestTranslate('original', 'zh-CN')
  assert.equal(first.ok, false)
  assert.equal(p.counts().hostCalls, 1, 'a host cooldown must stop immediate retry')
  assert.equal(p.counts().writes, 0, 'negative entries must not persist to localStorage')
  p.recover(); p.advance(2500)
  assert.equal((await p.sandbox.requestTranslate('original', 'zh-CN')).ok, false)
  assert.equal(p.counts().hostCalls, 1)
  p.advance(27500)
  assert.equal((await p.sandbox.requestTranslate('original', 'zh-CN')).ok, true)
  assert.equal(p.counts().hostCalls, 2)
})

it('automatically resumes a mounted reasoning row after a temporary failure', async () => {
  const p = pipeline()
  const text = 'This is a complete reasoning sentence.'
  const tRef = { current: { segIdx: 0, transText: '', done: false, failed: false, busy: false } }
  Object.assign(p.sandbox, {
    tRef, stateRef: { current: { text, running: false } }, lang: 'zh-CN',
    splitSentences: value => [{ text: value, end: value.length }],
    XL_STREAM_MARGIN: 120, XL_STREAM_MIN_BATCH: 240, XL_BATCH_CHARS: 400,
    mutate: fn => { tRef.current = fn(tRef.current) },
  })
  const row = client.slice(client.indexOf('function ThinkRow('))
  await vm.runInContext(sourceBetween(row, 'var alive = true;', 'return function () { alive = false;'), p.sandbox)
  assert.equal(tRef.current.transText, 'translated')
  assert.equal(tRef.current.failed, false)
  assert.equal(tRef.current.done, true)
  assert.equal(p.counts().hostCalls, 2)
  assert.ok(p.now() >= 130000, 'the row must wait for failure-cache expiry')
})

it('retries mounted answer text with a cached failure and cancels retry on unmount', async () => {
  const p = pipeline()
  await p.sandbox.requestTranslate('original', 'zh-CN')
  p.recover()
  let entry, callback, delay, cleanup, cancelled = false
  Object.assign(p.sandbox, {
    useStore: () => ({ lang: 'zh-CN', contextKnown: true, cacheNamespace: 'test-context' }),
    useState: init => [init(), value => { entry = value }],
    useEffect: effect => { cleanup = effect() },
    setTimeout: (fn, ms) => { callback = fn; delay = ms; return 17 },
    clearTimeout: id => { assert.equal(id, 17); cancelled = true },
  })
  vm.runInContext(sourceBetween(client, 'function useXlate(', '// ------------------------------------------------------------------'), p.sandbox)
  p.sandbox.useXlate('original', true)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(entry.result.ok, false)
  assert.equal(delay, 30000)
  cleanup()
  assert.equal(cancelled, true)
  callback() // A queued callback must not send a request after unmount.
  assert.equal(p.counts().hostCalls, 1)
  p.sandbox.useXlate('original', true)
  await new Promise(resolve => setImmediate(resolve))
  p.advance(delay); callback()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(entry.result.text, 'translated')
  cleanup()
  assert.equal(p.counts().hostCalls, 2)
})

it('allows a slow host chain to complete instead of imposing an 8-second browser limit', async () => {
  let timeout
  const sandbox = vm.createContext({ glossaryEntriesForTarget, translateWithGlossary, splitGlossaryText, structuredCloneSafe: value => JSON.parse(JSON.stringify(value)), configGeneration: 0, translationContext: cfg => ({ cacheNamespace: translationNamespace(cfg), officialEnabled: false }),
    translationLanguageError,
    fetchWithTimeout: async (url, opts, ms) => {
      timeout = ms
      return { ok: true, json: async () => ({ ok: true, text: 'translated' }) }
    }, recordCheck: () => {},
  })
  vm.runInContext(sourceBetween(client, 'async function hostAttempt(', 'function requestTranslate('), sandbox)
  assert.equal((await sandbox.hostAttempt('original', 'zh-CN')).text, 'translated')
  assert.ok(timeout >= 120000 + 15000, 'model loading plus local inference must fit the browser deadline')
})

it('retries a transient public translation request once and keeps model POSTs single-shot', async () => {
  const methods = []
  const box = vm.createContext({ isLoopback: () => false, getProxy: async () => 'http://proxy.test:8080',
    setTimeout: callback => callback(), requestTextInfo: async (url, options) => {
      methods.push(options.method)
      assert.equal(options.proxy, 'http://proxy.test:8080')
      if (methods.length === 2) return { text: 'translated' }
      throw new Error('response aborted')
    },
  })
  vm.runInContext(sourceBetween(host, 'const TRANSIENT_NETWORK', '// ---------------------------------------------------------------- providers'), box)
  assert.equal(await box.curlGet('https://translation.test', 8000, true), 'translated')
  await assert.rejects(box.curlPostJson('https://model.test', [], '{}'), /response aborted/)
  assert.deepEqual(methods, ['GET', 'GET', 'POST'])
})

it('retries Google autodetection echoes as English only for mixed English and Chinese', async () => {
  const source = 'The translation should keep the meaning of the quoted phrase 样例 and explain the result clearly.'
  const languages = []
  const box = vm.createContext({ curlGet: async url => {
    const language = new URL(url).searchParams.get('sl')
    languages.push(language)
    return JSON.stringify([[[language === 'en' ? '译文保留了样例的含义并解释了结果。' : source]]])
  } })
  vm.runInContext(sourceBetween(host, 'function normalizedSource', 'async function bingSession'), box)
  assert.equal(await box.viaGoogle(source, 'zh-CN'), '译文保留了样例的含义并解释了结果。')
  assert.deepEqual(languages, ['auto', 'auto', 'en'])
})

it('packs long Bing requests without splitting an emoji or a glossary token', () => {
  const box = vm.createContext()
  vm.runInContext(sourceBetween(host, 'const BING_CHUNK', 'async function bingTranslateChunk'), box)
  const text = 'a'.repeat(239) + '🧪' + 'b'.repeat(237) + 'ZXQG0QXZ tail。 Next sentence.'
  const chunks = Array.from(box.bingChunks(text))
  assert.equal(chunks.join(''), text)
  assert.ok(chunks.every(chunk => chunk.length <= 240 && !/[\uD800-\uDBFF]$|^[\uDC00-\uDFFF]/.test(chunk)))
  assert.ok(chunks.some(chunk => chunk.includes('ZXQG0QXZ')))
})

it('activates with modern, legacy or absent timers and still bounds subprocesses', async () => {
  const { inject, apply } = await import('../lib/index.js')
  for (const key of ['std:timer', 'timer', null]) {
    const routes = new Map()
    const services = { webServer: { register(route) { routes.set(route.path, route.handler); return () => {} } }, subprocess: {} }
    if (key) services[key] = { timeout: async () => {} }
    assert.ok(inject.every(name => services[name]), 'host must be able to activate the plugin')
    apply({ get: name => services[name], effect: factory => factory() })
    assert.ok(routes.has('/_xlate/translate') && routes.has('/_xlate/version'))
    let terminated = false
    const ctx = vm.createContext({ process, setTimeout, clearTimeout, timerRef: services[key],
      subprocessRef: { resolveExecutable: async () => 'fixture', spawn: () => ({
        done: new Promise(() => {}), terminate() { terminated = true },
      }) } })
    vm.runInContext(sourceBetween(host, 'async function workdir()', 'let proxyCache'), ctx)
    await assert.rejects(ctx.runProgram('fixture', [], 5), /timeout/)
    assert.ok(terminated)
  }
})

it('refreshes closed local proxies without bypassing a still-configured proxy', async t => {
  const net = await import('node:net')
  const server = net.createServer(socket => socket.end())
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => { if (server.listening) server.close() })
  let port = server.address().port, enabled = true, reads = 0, now = 10000, fail = false
  const box = vm.createContext({ net, URL, isLoopback, setTimeout, clearTimeout, Date: { now: () => now },
    process: { platform: 'win32', env: {} }, runProgram: async () => {
      reads++
      if (fail) throw new Error('registry unavailable')
      return 'ProxyEnable REG_DWORD ' + (enabled ? '0x1' : '0x0') + '\nproxyServer REG_SZ 127.0.0.1:' + port
    } })
  vm.runInContext(sourceBetween(host, 'let proxyCache', '// curl remains necessary'), box)
  const address = 'http://127.0.0.1:' + port
  assert.equal(await box.getProxy(), address)
  assert.equal(await box.getProxy(), address)
  assert.equal(reads, 1)
  enabled = false
  now += 30000
  assert.equal(await box.getProxy(), null)
  enabled = true
  now += 30000
  assert.equal(await box.getProxy(), address)
  await new Promise(resolve => server.close(resolve))
  fail = true
  assert.equal(await box.getProxy(), address)
  fail = false
  assert.equal(await box.getProxy(), address)
  enabled = false
  const before = reads
  assert.deepEqual(await Promise.all(Array.from({ length: 8 }, () => box.getProxy())), Array(8).fill(null))
  assert.equal(reads, before + 1)
  now += 30000
  enabled = true
  port = port === 65535 ? 65534 : port + 1
  assert.equal(await box.getProxy(), 'http://127.0.0.1:' + port)
})
