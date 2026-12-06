import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')
const TOPICS_DIR = path.join(DOCS_DIR, 'topics')
const SIDEBAR_OUT = path.join(DOCS_DIR, '.vitepress', 'sidebar.generated.json')

const CATEGORIES = [
  {
    key: 'fundamentals',
    title: 'Fundamentals & Browser APIs',
    description: 'Core operators, timers, math utilities, debugging, URL handling, and Window/Navigator APIs.',
    sourceDir: '.',
    rootOnly: true,
  },
  {
    key: 'concepts',
    title: 'Core JS Concepts',
    description: 'Closures, hoisting, scope, event loop, callbacks, promises, async/await, currying, polyfills, and more.',
    sourceDir: 'concepts',
  },
  {
    key: 'array',
    title: 'Array Methods',
    description: 'Interactive examples for map, filter, reduce, find, some, every, slice, splice, and sort.',
    sourceDir: 'array',
  },
  {
    key: 'object',
    title: 'Objects',
    description: 'Object methods, Object.entries, defineProperties, and instantiation patterns.',
    sourceDir: 'object',
  },
  {
    key: 'strings',
    title: 'Strings',
    description: 'Essential JavaScript string manipulation methods.',
    sourceDir: 'strings',
  },
  {
    key: 'es6',
    title: 'ES6+ Features',
    description: 'Destructuring, spread/rest, Set, Map/HashMap, WeakMap, and modern async patterns.',
    sourceDir: 'es6',
  },
  {
    key: 'oops',
    title: 'OOP & Prototypes',
    description: 'Classes, constructors, getters/setters, inheritance vs composition, and object models.',
    sourceDir: 'oops',
  },
  {
    key: 'dom',
    title: 'DOM Manipulation',
    description: 'Live interactive DOM traversing, manipulation, and HTML sandbox.',
    sourceDir: 'DOM',
  },
  {
    key: 'events',
    title: 'Browser Events',
    description: 'Event handling, bubbling, capturing, and delegation with live preview.',
    sourceDir: 'events',
  },
  {
    key: 'handling-error',
    title: 'Error Handling',
    description: 'try/catch, custom errors, and resilient error-handling patterns.',
    sourceDir: 'handling-error',
  },
  {
    key: 'ts',
    title: 'TypeScript',
    description: 'Interfaces, generics, decorators, type guards, enums, design patterns, and async/await in TS.',
    sourceDir: 'ts',
  },
  {
    key: 'questions',
    title: 'Practice Questions',
    description: 'Coding problems and tricky JavaScript interview snippets.',
    sourceDir: 'questions',
  },
]

const ALLOWED_EXTS = new Set(['.js', '.ts', '.html'])

function toSlug(relPath) {
  return relPath
    .replace(/\.[^.]+$/, '')
    .trim()
    .toLowerCase()
    .replace(/[\\/\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function toTitle(relPath) {
  const withoutExt = relPath.replace(/\.[^.]+$/, '').trim()
  const parts = withoutExt.split(/[\\/]/).filter(Boolean)
  const raw = parts.join(' - ')
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bJs\b/g, 'JS')
    .replace(/\bTs\b/g, 'TS')
    .replace(/\bDom\b/g, 'DOM')
    .replace(/\bApi\b/g, 'API')
    .replace(/\bEs6\b/g, 'ES6')
    .replace(/\bOop\b/g, 'OOP')
    .replace(/\bHtml\b/g, 'HTML')
    .replace(/\bUrl\b/g, 'URL')
}

function walkFiles(dir, baseDir, rootOnly = false) {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const results = []
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'docs' || entry.name === 'scripts') {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!rootOnly) {
        results.push(...walkFiles(full, baseDir, false))
      }
    } else {
      const ext = path.extname(entry.name).toLowerCase()
      if (ALLOWED_EXTS.has(ext)) {
        results.push({
          fullPath: full,
          relPath: path.relative(baseDir, full),
          repoRelPath: path.relative(ROOT, full).replace(/\\/g, '/'),
          ext,
        })
      }
    }
  }
  return results.sort((a, b) => a.relPath.localeCompare(b.relPath))
}

function extractLeadingNotes(code, ext) {
  if (ext === '.html') return ''
  const lines = code.split(/\r?\n/)
  const notes = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      if (notes.length > 0) break
      continue
    }
    if (trimmed.startsWith('//')) {
      const text = trimmed.replace(/^\/\/+\s?/, '').trim()
      if (text && !text.startsWith('http') && !text.startsWith('o/p')) {
        notes.push(text)
      }
    } else {
      break
    }
    if (notes.length >= 4) break
  }
  return notes.join(' ')
}

function inlineLocalScripts(htmlContent, htmlDir) {
  return htmlContent.replace(
    /<script\s+[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,
    (match, src) => {
      if (/^https?:\/\//i.test(src)) return match
      const scriptPath = path.resolve(htmlDir, src)
      if (fs.existsSync(scriptPath)) {
        const scriptCode = fs.readFileSync(scriptPath, 'utf8')
        return `<script>\n${scriptCode}\n</script>`
      }
      return match
    }
  )
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  fs.mkdirSync(dir, { recursive: true })
}

function main() {
  cleanDir(TOPICS_DIR)

  const sidebar = []
  let totalFiles = 0

  for (const cat of CATEGORIES) {
    const srcDir = path.join(ROOT, cat.sourceDir)
    const files = walkFiles(srcDir, srcDir, Boolean(cat.rootOnly))
    if (files.length === 0) continue

    const catOutDir = path.join(TOPICS_DIR, cat.key)
    fs.mkdirSync(catOutDir, { recursive: true })

    const items = []
    const usedSlugs = new Set()

    for (const file of files) {
      let slug = toSlug(file.relPath)
      if (!slug || slug === 'index') {
        slug = `${cat.key}-${file.ext.slice(1)}`
      }
      if (usedSlugs.has(slug)) {
        slug = `${slug}-${file.ext.slice(1)}`
      }
      usedSlugs.add(slug)

      const title = toTitle(file.relPath)
      const lang = file.ext === '.ts' ? 'ts' : file.ext === '.html' ? 'html' : 'js'
      let rawCode = fs.readFileSync(file.fullPath, 'utf8')
      if (lang === 'html') {
        rawCode = inlineLocalScripts(rawCode, path.dirname(file.fullPath))
      }

      const b64 = Buffer.from(rawCode, 'utf8').toString('base64')
      const notes = extractLeadingNotes(rawCode, file.ext)
      const lineCount = rawCode.split(/\r?\n/).length
      const editorHeight = `${Math.min(Math.max(lineCount * 20, 220), 460)}px`

      const md = [
        `---`,
        `title: ${JSON.stringify(title)}`,
        `---`,
        ``,
        `# ${title}`,
        ``,
        `Source file: \`${file.repoRelPath}\``,
        ``,
        notes ? `> ${notes.replace(/\r?\n/g, ' ')}\n` : '',
        `<JsPlayground`,
        `  title=${JSON.stringify(file.repoRelPath)}`,
        `  language=${JSON.stringify(lang)}`,
        `  height=${JSON.stringify(editorHeight)}`,
        `  code-base64=${JSON.stringify(b64)}`,
        `/>`,
        ``,
        `::: tip Experiment!`,
        `Edit the code above and click **▶ Run** (or press \`Ctrl+Enter\`) to test your own changes. Click **Reset** anytime to restore the original snippet.`,
        `:::`,
        ``,
      ].join('\n')

      fs.writeFileSync(path.join(catOutDir, `${slug}.md`), md, 'utf8')
      items.push({
        text: title,
        link: `/topics/${cat.key}/${slug}`,
      })
      totalFiles += 1
    }

    const indexMd = [
      `---`,
      `title: ${JSON.stringify(cat.title)}`,
      `---`,
      ``,
      `# ${cat.title}`,
      ``,
      `${cat.description}`,
      ``,
      `## Interactive Lessons (${items.length})`,
      ``,
      ...items.map((item) => `- [${item.text}](${item.link})`),
      ``,
    ].join('\n')

    fs.writeFileSync(path.join(catOutDir, 'index.md'), indexMd, 'utf8')

    sidebar.push({
      text: `${cat.title} (${items.length})`,
      collapsed: cat.key !== 'concepts' && cat.key !== 'array',
      items,
    })
  }

  fs.mkdirSync(path.dirname(SIDEBAR_OUT), { recursive: true })
  fs.writeFileSync(SIDEBAR_OUT, JSON.stringify(sidebar, null, 2), 'utf8')
  console.log(`Generated ${totalFiles} interactive topic pages across ${sidebar.length} categories.`)
}

main()
