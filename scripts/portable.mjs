// Turn the Vite build into a single HTML file you can open offline.
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const out = resolve('dist')
let page = await readFile(resolve(out, 'index.html'), 'utf8')
const scripts = [...page.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/gi)]
const styles = [...page.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi)]
if (scripts.length !== 1 || styles.length !== 1) {
  throw new Error('Expected one bundled script and stylesheet in the Vite output.')
}

const escapeScript = text => text.replace(/<\/script/gi, '<\\/script')
const js = await readFile(resolve(out, scripts[0][1]), 'utf8')
const css = await readFile(resolve(out, styles[0][1]), 'utf8')
// The original module runs after the DOM is parsed. Keep that timing here.
page = page.replace(scripts[0][0], '')
page = page.replace(styles[0][0], () => '<style>' + css + '</style>')
const icon = await readFile(resolve(out, 'favicon.svg'))
page = page.replace(/href="(?:\.\/|\/)?favicon\.svg"/, 'href="data:image/svg+xml;base64,' + icon.toString('base64') + '"')

const notices = await Promise.all([
  'dist/third-party-notices.md',
  'fonts/space-mono-OFL.txt',
  'fonts/noto-sans-jp-OFL.txt',
].map(path => readFile(path, 'utf8')))
page = page.replace('</body>', () =>
  '<script type="module">' + escapeScript(js) + '</script>\n' +
  '<script type="text/plain" id="licenses">' + escapeScript(notices.join('\n\n')) + '</script>\n</body>')
await writeFile(resolve(out, 'ARCUS.html'), page)
await writeFile(resolve(out, 'third-party-notices.md'), notices.join('\n\n'))
