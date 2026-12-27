// Makes heroes/*.png from the drawings of the landing page: node tools/heroes.cjs
const { createServer } = require('node:http'), { readFile, writeFile } = require('node:fs/promises'), path = require('node:path')
const landing = path.resolve(__dirname, '../../landing')
const { chromium } = require(path.join(landing, 'node_modules/@playwright/test'))
const server = createServer(async (request, response) => {
  const file = path.join(landing, new URL(request.url, 'http://x').pathname)
  try {
    response.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/html')
    response.end(file.endsWith('.js') ? await readFile(file) : '<!DOCTYPE html>')
  } catch { response.writeHead(404).end() }
}).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch(), page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  for (const who of ['bit', 'mona', 'seb', 'ala', 'artur', 'tommy', 'beti', 'uncle']) {
    const data = await page.evaluate(async who => (await import('/js/credits.js')).face(who).toDataURL(), who)
    await writeFile(path.join(__dirname, `../heroes/${who}.png`), Buffer.from(data.split(',')[1], 'base64'))
  }
  await browser.close()
  server.close()
})
