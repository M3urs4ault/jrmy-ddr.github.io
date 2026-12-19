// Run with node check-portfolio.cjs. Add --external to check public links.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { existsSync } = require('node:fs')
const path = require('node:path')

async function checkAccessibility(page) {
  const issues = await page.evaluate(async () => {
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
    const result = await axe.run({ runOnly: { type: 'tag', values: tags } })
    return result.violations.flatMap(rule => rule.nodes.map(node =>
      [rule.id, node.target, node.failureSummary]))
  })
  assert.deepEqual(issues, [])
}

async function checkLinks(page) {
  const links = await page.locator('a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
  for (const href of new Set(links)) {
    assert(href, 'Missing link destination')
    if (href.startsWith('#')) {
      assert.equal(await page.locator(href).count(), 1, href)
    } else if (href.startsWith('mailto:')) {
      assert.match(href, /^mailto:[^@ ]+@[^@ ]+\.[^@ ]+$/)
    } else if (!href.startsWith('https://')) {
      assert(existsSync(path.join(__dirname, href)), href)
    } else if (process.argv.includes('--external')) {
      const response = await page.request.get(href, { timeout: 90000 })
      const code = response.status()
      if ([403, 429, 999].includes(code)) console.warn(`::warning::Verify manually (${code}) ${href}`)
      else assert(response.ok(), `${code} ${href}`)
      await response.dispose()
    }
  }
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  assert.equal(canonical, 'https://m3urs4ault.github.io/')
  assert.equal(await page.locator('[property="og:url"]').getAttribute('content'), canonical)
  const image = await page.locator('[property="og:image"]').getAttribute('content')
  assert(image.startsWith(canonical) && existsSync(path.join(__dirname, image.slice(canonical.length))))
}

async function check() {
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chrome' })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    // Serve local assets at the Pages root so axe can read same-origin CSS.
    const base = 'https://portfolio.test/'
    const failures = []
    page.on('pageerror', error => failures.push(error.message))
    page.on('requestfailed', request => failures.push(request.url()))
    await page.route('**/*', route => {
      const url = route.request().url()
      const file = url.slice(base.length).split('?')[0] || 'index.html'
      if (!url.startsWith(base) || file.includes('..') || !existsSync(path.join(__dirname, file))) return route.abort()
      return route.fulfill({ path: path.join(__dirname, file) })
    })
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    await checkLinks(page)
    assert.equal(await page.getByRole('button', { name: /^Try example for / }).count(), 4)
    for (const width of [375, 430, 700, 768, 1440]) {
      await page.setViewportSize({ width, height: 667 })
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (width === 700) assert(await page.locator('nav a').evaluateAll(links => links.every(a => a.offsetHeight >= 40)))
      const scan = width === 375 || width === 1440
      if (scan) await checkAccessibility(page)
      for (const button of await page.locator('[data-demo]').all()) {
        await button.click()
        const dialog = page.locator('dialog[open]')
        assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth && d.offsetHeight <= innerHeight))
        if (scan) {
          await dialog.locator('summary').click()
          await checkAccessibility(page)
          await dialog.locator('summary').click()
          await dialog.locator('input,select').focus()
        }
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Shift+Tab')
        assert(await dialog.locator('summary').evaluate(e => e === document.activeElement))
        await page.keyboard.press('Tab')
        assert(await dialog.locator('.close').evaluate(e => e === document.activeElement))
        await page.keyboard.press('Escape')
        assert(await button.evaluate(e => e === document.activeElement))
      }
    }
    await page.click('[data-demo="1"]')
    await page.fill('#input1', '')
    assert.equal(await page.textContent('.location'), 'Search by ID or location')
    await page.fill('#input1', 'lounge')
    assert.match(await page.textContent('.location'), /F-0002/)
    await page.keyboard.press('Escape')
    await page.click('[data-demo="3"]')
    for (const [cidr, expected] of [
      ['192.168.10.70/26', '192.168.10.64'],
      ['192.168.10.63/26', '192.168.10.0'],
      ['255.255.255.255/30', '255.255.255.252'],
      ['10.0.0.1/1', '2147483646']
    ]) {
      await page.fill('#input3', cidr)
      assert((await page.textContent('dialog[open] output')).includes(expected))
      assert((await page.textContent('.network div')).includes(expected))
    }
    await page.fill('#input3', '10.0.0.1/31')
    assert((await page.textContent('dialog[open] output')).includes('Enter four'))
    await page.keyboard.press('Escape')
    await page.addStyleTag({ content: `
      * { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important }
      p { margin-bottom: 2em !important }
    ` })
    for (const width of [761, 768]) {
      await page.setViewportSize({ width, height: 667 })
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    assert.deepEqual(failures, [])
    console.log('Portfolio checks passed')
  } finally {
    await browser.close()
  }
}

check()
