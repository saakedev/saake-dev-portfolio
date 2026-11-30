import { readFileSync } from 'node:fs'

const css = readFileSync('app/globals.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const floor = 4.5
const foregrounds = ['ink', 'ink-2', 'muted', 'muted-2', 'accent-text', 'signal', 'evidence']
const planes = ['paper', 'surface', 'surface-2']
const filled = [['on-accent', 'accent-fill'], ['evidence-on', 'evidence']]
let failures = 0
let tightest

function fail(message) {
  console.error(message)
  failures++
}

function parseTokens(mode, selector) {
  const block = css.match(selector)?.[1]
  if (!block) fail(`Could not find the ${mode} palette in app/globals.css.`)
  return new Map(Array.from((block ?? '').matchAll(/--([\w-]+)\s*:\s*([^;]+);/g), ([, name, value]) => [name, value.trim()]))
}

function luminance(color) {
  const hex = color.length === 4 ? color.slice(1).replace(/(.)/g, '$1$1') : color.slice(1)
  const channels = hex.match(/../g).map((pair) => {
    const s = parseInt(pair, 16) / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function resolveColor(tokens, name) {
  const visited = new Set()
  while (!visited.has(name)) {
    visited.add(name)
    const value = tokens.get(name)
    if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value
    const alias = value?.match(/^var\(\s*--([\w-]+)\s*\)$/)
    if (!alias) break
    name = alias[1]
  }
}

const dark = parseTokens('dark', /:root\s*\{([^{}]+)\}/)
const light = parseTokens('light', /\[data-theme='light'\]\s*\{([^{}]+)\}/)
const pairs = [...foregrounds.flatMap((fg) => planes.map((bg) => [fg, bg])), ...filled]

for (const [mode, tokens] of [['dark', dark], ['light', new Map([...dark, ...light])]]) {
  const colors = new Map()
  for (const name of new Set(pairs.flat())) {
    const color = resolveColor(tokens, name)
    if (color) colors.set(name, luminance(color))
    else fail(`${mode}: --${name} does not resolve to a hex color.`)
  }

  console.log(`\nContrast (${mode})`)
  for (const [fg, bg] of pairs) {
    if (!colors.has(fg) || !colors.has(bg)) continue
    const a = colors.get(fg)
    const b = colors.get(bg)
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const label = `--${fg} on --${bg}`
    if (!tightest || ratio < tightest.ratio) tightest = { mode, label, ratio }
    const result = `${label} = ${ratio.toFixed(2)}:1`
    if (ratio < floor) fail(`  ${result} (floor ${floor}:1)`)
    else console.log(`  ${result}`)
  }
}

if (tightest) console.log(`\nTightest: ${tightest.label} (${tightest.mode}) = ${tightest.ratio.toFixed(2)}:1`)
if (failures) process.exitCode = 1
