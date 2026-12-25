import { createServer, preview } from 'vite'
import { chromium } from 'playwright-core'

export async function launch() {
  const production = process.env.TEST_BUILD === '1'
  const local = { host: '127.0.0.1', port: 0 }
  const server = production
    ? await preview({ preview: local, logLevel: 'error' })
    : await createServer({ server: local, logLevel: 'error' })
  if (!production) await server.listen()
  const url = server.resolvedUrls.local[0]
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  return {
    browser,
    url,
    async dispose() {
      await browser.close()
      await server.close()
    },
  }
}
