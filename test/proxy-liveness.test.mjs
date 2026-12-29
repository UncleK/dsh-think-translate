import { it } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const host = readFileSync(new URL('../lib/index.js', import.meta.url), 'utf8')

function sourceBetween(source, from, to) {
  const start = source.indexOf(from)
  const end = source.indexOf(to, start + from.length)
  assert.ok(start >= 0 && end > start, 'source boundary missing: ' + from)
  return source.slice(start, end)
}

async function startTcpServer(t) {
  const sockets = new Set()
  const server = net.createServer(socket => {
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  let closed = false
  const close = async () => {
    if (closed) return
    closed = true
    for (const socket of sockets) socket.destroy()
    await new Promise(resolve => server.close(resolve))
  }
  t.after(close)
  return { port: server.address().port, close }
}

// Exercise the shipped getProxy/httpFetch code in a sandbox: real TCP sockets,
// a fake registry command, and a controllable clock for the cache TTL.
function proxySandbox(registryPort, clock) {
  const state = { registryCalls: 0, probes: 0, seenProxies: [] }
  const box = vm.createContext({
    process: { platform: 'win32', env: {} },
    URL, Promise, setTimeout, Date: { now: () => clock.now },
    net: {
      connect(options) {
        state.probes++
        return net.connect(options)
      },
    },
    runProgram: async (program) => {
      assert.equal(program, 'reg')
      state.registryCalls++
      return '    ProxyEnable    REG_DWORD    0x1\r\n    ProxyServer    REG_SZ    127.0.0.1:' + registryPort() + '\r\n'
    },
    DEFAULT_HEADERS: { 'User-Agent': 'test', Accept: '*/*' },
    isLoopback: url => ['127.0.0.1', 'localhost'].includes(new URL(url).hostname),
    requestTextInfo: async (url, options) => {
      state.seenProxies.push(options.proxy)
      return { text: 'translated', url, status: 200 }
    },
  })
  vm.runInContext(sourceBetween(host, 'let proxyCache', '// ---------------------------------------------------------------- providers'), box)
  return { box, state }
}

it('stops using a cached proxy once its port closes, re-detects, and falls back to direct', async t => {
  const first = await startTcpServer(t)
  const clock = { now: 1_000_000 }
  let registryPort = first.port
  const { box, state } = proxySandbox(() => registryPort, clock)

  const firstUrl = 'http://127.0.0.1:' + first.port
  assert.equal(await box.getProxy(), firstUrl)
  assert.equal(state.registryCalls, 1)
  assert.equal(state.probes, 1)

  // Close the proxy while its address is still cached. Concurrent requests
  // must share the dead probe and the fresh system lookup.
  await first.close()
  const results = await Promise.all([box.getProxy(), box.getProxy(), box.getProxy()])
  assert.deepEqual(results, [null, null, null])
  assert.equal(state.registryCalls, 2, 'the dead cached proxy must trigger a fresh system lookup')
  assert.equal(state.probes, 2, 'the same freshly detected dead endpoint must not be probed twice')

  // The negative result is cached, so later requests are fast direct requests.
  assert.equal(await box.getProxy(), null)
  assert.equal(state.registryCalls, 2)
  assert.equal(state.probes, 2)

  state.seenProxies.length = 0
  assert.equal(await box.curlGet('https://translation.test'), 'translated')
  assert.deepEqual(state.seenProxies, [null], 'translation requests must go direct while the proxy is down')
  assert.equal(state.registryCalls, 2)
  assert.equal(state.probes, 2)

  // The negative cache is short: after the user starts a proxy again, it is
  // detected and probed after 30s instead of waiting the full ten minutes.
  const second = await startTcpServer(t)
  registryPort = second.port
  clock.now += 30 * 1000
  assert.equal(await box.getProxy(), 'http://127.0.0.1:' + second.port)
  assert.equal(state.registryCalls, 3)
  assert.equal(state.probes, 3)
})

it('does not trust a freshly detected proxy whose port is not listening', async t => {
  const dead = await startTcpServer(t)
  const port = dead.port
  await dead.close()
  const { box, state } = proxySandbox(() => port, { now: 1_000_000 })
  assert.equal(await box.getProxy(), null)
  assert.equal(state.registryCalls, 1)
  assert.equal(state.probes, 1)
})

it('shares a single liveness probe across concurrent cache hits', async t => {
  const proxy = await startTcpServer(t)
  const { box, state } = proxySandbox(() => proxy.port, { now: 1_000_000 })
  const url = 'http://127.0.0.1:' + proxy.port
  assert.equal(await box.getProxy(), url)
  assert.equal(state.probes, 1)

  const results = await Promise.all(Array.from({ length: 8 }, () => box.getProxy()))
  assert.deepEqual(results, Array(8).fill(url))
  assert.equal(state.probes, 2, 'all concurrent cache hits must share one probe')
  assert.equal(state.registryCalls, 1)
})

it('bounds an unresponsive proxy probe with a short timeout', async () => {
  let connects = 0, destroyed = 0
  const timeouts = []
  const box = vm.createContext({
    URL, Promise,
    net: {
      connect() {
        connects++
        return {
          setTimeout(ms, callback) { timeouts.push(ms); setTimeout(callback, 15) },
          once() {},
          on() {},
          destroy() { destroyed++ },
        }
      },
    },
  })
  vm.runInContext(sourceBetween(host, 'let proxyCache', '// curl remains necessary'), box)

  assert.equal(await box.proxyReachable('not a proxy url'), false)
  assert.equal(connects, 0, 'an unparseable proxy address must not open a socket')

  const started = Date.now()
  assert.equal(await box.proxyReachable('http://127.0.0.1:9', 40), false)
  assert.deepEqual(timeouts, [40], 'the probe must use the configured timeout')
  assert.equal(destroyed, 1, 'a timed-out probe socket must be closed')
  assert.ok(Date.now() - started < 1000, 'a hung probe must not stall the request deadline')
})
