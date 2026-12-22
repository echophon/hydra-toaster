// Zero-dependency dev server: serves the repo root with CORS + no-cache.
//   node dev/serve.mjs [port]   → http://localhost:8789/  (harness with a live editor)
//   GET /events                 → server-sent events: the path of each library or example file that changes
//   PUT /examples/<name>.js     → save a sketch (only from the harness page itself)
// The extension is also reachable from the online editor at http://localhost:8789/hydra-toaster.js
import { createServer } from 'node:http'
import { watch } from 'node:fs'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const port = Number(process.argv[2] || process.env.PORT || 8789)
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.md': 'text/markdown', '.css': 'text/css' }

// Tell open pages about changed files. Editors often write a file in several steps, so wait for quiet.
const pages = new Set(), timers = new Map()
const changed = (path) => {
  clearTimeout(timers.get(path))
  timers.set(path, setTimeout(() => { for (const page of pages) page.write(`data: ${path}\n\n`) }, 80))
}
watch(root, (_, f) => { if (f === 'hydra-toaster.js') changed('/' + f) })
watch(join(root, 'examples'), (_, f) => { if (f && f.endsWith('.js')) changed('/examples/' + f) })

// Saving writes to the repo, so accept it only from this server's own page: other sites can reach
// localhost too. The Host check stops a site that points its own domain at 127.0.0.1.
const hosts = [`localhost:${port}`, `127.0.0.1:${port}`]
const fromHarness = (req) => hosts.includes(req.headers.host) && req.headers.origin === `http://${req.headers.host}`
const save = async (req, res, path, headers) => {
  const name = /^\/examples\/([\w-]+\.js)$/.exec(path)
  if (!name || !fromHarness(req)) { res.writeHead(403, headers).end('not allowed'); return }
  const parts = []
  let size = 0
  for await (const part of req) {
    if ((size += part.length) > 1e6) { res.writeHead(413, headers).end('too large'); return }
    parts.push(part)
  }
  try {
    await writeFile(join(root, 'examples', name[1]), Buffer.concat(parts))
    res.writeHead(204, headers).end()
    console.log('saved', path)
  } catch (e) {
    res.writeHead(500, headers).end(String(e.message))
  }
}

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (path === '/') path = '/dev/index.html'
  const file = normalize(join(root, path))
  const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }
  if (!file.startsWith(root)) { res.writeHead(403, headers).end(); return }
  if (req.method === 'PUT') { await save(req, res, path, headers); return }
  if (path === '/events') {
    res.writeHead(200, { ...headers, 'Content-Type': 'text/event-stream' }).write(':\n\n')
    pages.add(res)
    req.on('close', () => pages.delete(res))
    return
  }
  if (path === '/examples/') {
    // Example list for the harness nav: every examples/*.js, without the extension
    const names = (await readdir(join(root, 'examples'))).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort()
    res.writeHead(200, { ...headers, 'Content-Type': 'application/json' }).end(JSON.stringify(names))
    return
  }
  try {
    const body = await readFile(file)
    res.writeHead(200, { ...headers, 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body)
    console.log(200, path)
  } catch {
    res.writeHead(404, headers).end('not found')
    console.log(404, path)
  }
}).listen(port, '127.0.0.1', () => console.log(`hydra-toaster dev → http://localhost:${port}/`))
