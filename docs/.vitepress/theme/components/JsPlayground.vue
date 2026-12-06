<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { transform } from 'sucrase'

interface LogEntry {
  level: 'log' | 'warn' | 'error' | 'info' | 'system'
  text: string
}

const props = withDefaults(
  defineProps<{
    code?: string
    codeBase64?: string
    language?: 'js' | 'ts' | 'html'
    title?: string
    height?: string
    autorun?: boolean
  }>(),
  {
    code: '',
    codeBase64: '',
    language: 'js',
    title: 'Interactive Playground',
    height: '320px',
    autorun: false,
  }
)

function decodeBase64(b64: string): string {
  try {
    const binary = atob(b64)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return ''
  }
}

const initialCode = computed(() => {
  if (props.codeBase64) return decodeBase64(props.codeBase64)
  return props.code || ''
})

const source = ref(initialCode.value)
const logs = ref<LogEntry[]>([])
const isRunning = ref(false)
const copied = ref(false)
const iframeSrcDoc = ref('')
const iframeKey = ref(0)
const currentRunId = ref('')
const showPreview = computed(() => props.language === 'html')

function buildSandboxHtml(jsCode: string, runId: string, isHtmlMode: boolean): string {
  const bridgeScript = `
<script>
(function() {
  const RUN_ID = ${JSON.stringify(runId)};
  function formatVal(val, seen = new WeakSet()) {
    if (val === null) return 'null';
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') return String(val);
    if (typeof val === 'symbol') return val.toString();
    if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
    if (val instanceof Error) return val.name + ': ' + val.message;
    if (typeof val === 'object') {
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
      try {
        return JSON.stringify(val, (k, v) => {
          if (typeof v === 'function') return '[Function: ' + (v.name || 'anonymous') + ']';
          if (typeof v === 'undefined') return 'undefined';
          if (typeof v === 'bigint') return v.toString() + 'n';
          return v;
        }, 2);
      } catch (e) {
        return String(val);
      }
    }
    return String(val);
  }
  function send(level, args) {
    const text = Array.from(args).map(a => formatVal(a)).join(' ');
    parent.postMessage({ type: 'js-playground-log', runId: RUN_ID, level, text }, '*');
  }
  ['log', 'warn', 'error', 'info'].forEach(level => {
    const orig = console[level];
    console[level] = function(...args) {
      send(level, args);
      if (orig) orig.apply(console, args);
    };
  });
  console.table = function(data) {
    send('log', [data]);
  };
  window.addEventListener('error', function(e) {
    send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function(e) {
    send('error', ['Unhandled Promise Rejection:', e.reason]);
  });
})();
<\/script>`;

  if (isHtmlMode) {
    if (jsCode.includes('</head>')) {
      return jsCode.replace('</head>', `${bridgeScript}</head>`)
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:12px;margin:0;}</style>${bridgeScript}</head><body>${jsCode}</body></html>`
  }

  const safeScript = jsCode.replace(/<\/script>/gi, '<\\/script>')
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${bridgeScript}</head><body><script>
try {
${safeScript}
} catch (err) {
  console.error(err);
}
parent.postMessage({ type: 'js-playground-done', runId: ${JSON.stringify(runId)} }, '*');
<\/script></body></html>`
}

function runCode() {
  logs.value = []
  isRunning.value = true
  const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2)}`
  currentRunId.value = runId

  let executableCode = source.value

  if (props.language === 'ts') {
    try {
      const result = transform(source.value, {
        transforms: ['typescript'],
        disableESTransforms: true,
      })
      executableCode = result.code
    } catch (err: any) {
      logs.value.push({
        level: 'error',
        text: `TypeScript Compile Error: ${err?.message || String(err)}`,
      })
      isRunning.value = false
      return
    }
  }

  iframeSrcDoc.value = buildSandboxHtml(
    executableCode,
    runId,
    props.language === 'html'
  )
  iframeKey.value += 1

  if (props.language === 'html') {
    isRunning.value = false
  }
}

function resetCode() {
  source.value = initialCode.value
  logs.value = []
  iframeSrcDoc.value = ''
}

function clearLogs() {
  logs.value = []
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(source.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    // ignore clipboard failures
  }
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    runCode()
    return
  }
  if (e.key === 'Tab') {
    e.preventDefault()
    const target = e.target as HTMLTextAreaElement
    const start = target.selectionStart
    const end = target.selectionEnd
    source.value = source.value.substring(0, start) + '  ' + source.value.substring(end)
    requestAnimationFrame(() => {
      target.selectionStart = target.selectionEnd = start + 2
    })
  }
}

function handleMessage(event: MessageEvent) {
  const data = event.data
  if (!data || data.runId !== currentRunId.value) return
  if (data.type === 'js-playground-log') {
    logs.value.push({ level: data.level, text: data.text })
  } else if (data.type === 'js-playground-done') {
    isRunning.value = false
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
  if (props.autorun) {
    runCode()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage)
})
</script>

<template>
  <div class="js-playground">
    <div class="pg-header">
      <div class="pg-title-group">
        <span class="pg-badge" :class="`pg-badge-${language}`">
          {{ language.toUpperCase() }}
        </span>
        <span class="pg-title">{{ title }}</span>
      </div>
      <div class="pg-actions">
        <button class="pg-btn pg-btn-run" @click="runCode" title="Run code (Ctrl+Enter)">
          ▶ Run
        </button>
        <button class="pg-btn" @click="copyCode" title="Copy code">
          {{ copied ? '✓ Copied' : 'Copy' }}
        </button>
        <button class="pg-btn" @click="resetCode" title="Reset to original code">
          Reset
        </button>
      </div>
    </div>

    <div class="pg-body" :class="{ 'pg-body-split': showPreview }">
      <div class="pg-editor-wrap">
        <textarea
          v-model="source"
          class="pg-editor"
          :style="{ height }"
          spellcheck="false"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          @keydown="handleKeydown"
        />
        <div class="pg-hint">Tip: Press Ctrl+Enter (or ⌘+Enter) to run</div>
      </div>

      <div v-if="showPreview && iframeSrcDoc" class="pg-preview-wrap">
        <div class="pg-pane-label">Live DOM Preview</div>
        <iframe
          :key="iframeKey"
          :srcdoc="iframeSrcDoc"
          sandbox="allow-scripts"
          class="pg-preview-frame"
        />
      </div>
    </div>

    <iframe
      v-if="!showPreview && iframeSrcDoc"
      :key="iframeKey"
      :srcdoc="iframeSrcDoc"
      sandbox="allow-scripts"
      class="pg-hidden-frame"
      aria-hidden="true"
    />

    <div class="pg-console">
      <div class="pg-console-header">
        <span>Console Output</span>
        <button v-if="logs.length" class="pg-clear-btn" @click="clearLogs">Clear</button>
      </div>
      <div class="pg-console-body">
        <div v-if="!logs.length" class="pg-console-empty">
          Click <strong>▶ Run</strong> to execute the code and see output here.
        </div>
        <pre
          v-for="(entry, idx) in logs"
          :key="idx"
          class="pg-log-line"
          :class="`pg-log-${entry.level}`"
        >{{ entry.text }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.js-playground {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  margin: 18px 0;
  background: var(--vp-c-bg-soft);
}

.pg-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 14px;
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
}

.pg-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 0.9rem;
}

.pg-badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.04em;
}

.pg-badge-js {
  background: #f7df1e;
  color: #1a1a1a;
}

.pg-badge-ts {
  background: #3178c6;
  color: #ffffff;
}

.pg-badge-html {
  background: #e34f26;
  color: #ffffff;
}

.pg-actions {
  display: flex;
  gap: 6px;
}

.pg-btn {
  padding: 5px 11px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  transition: background 0.15s, border-color 0.15s;
}

.pg-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.pg-btn-run {
  background: var(--vp-c-brand-1);
  color: #fff;
  border-color: var(--vp-c-brand-1);
}

.pg-btn-run:hover {
  background: var(--vp-c-brand-2);
}

.pg-body-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

@media (max-width: 768px) {
  .pg-body-split {
    grid-template-columns: 1fr;
  }
}

.pg-editor-wrap {
  position: relative;
}

.pg-editor {
  width: 100%;
  display: block;
  padding: 14px;
  border: none;
  outline: none;
  resize: vertical;
  font-family: var(--vp-font-family-mono);
  font-size: 0.86rem;
  line-height: 1.55;
  background: var(--vp-code-block-bg);
  color: var(--vp-c-text-1);
  tab-size: 2;
}

.pg-hint {
  font-size: 0.72rem;
  color: var(--vp-c-text-3);
  padding: 4px 12px;
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
}

.pg-preview-wrap {
  border-left: 1px solid var(--vp-c-divider);
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.pg-pane-label {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 6px 12px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
  border-bottom: 1px solid var(--vp-c-divider);
}

.pg-preview-frame {
  width: 100%;
  flex: 1;
  min-height: 260px;
  border: none;
  background: #ffffff;
}

.pg-hidden-frame {
  display: none;
}

.pg-console {
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.pg-console-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 14px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
}

.pg-clear-btn {
  font-size: 0.74rem;
  color: var(--vp-c-text-2);
  cursor: pointer;
  background: transparent;
  border: none;
}

.pg-clear-btn:hover {
  color: var(--vp-c-brand-1);
}

.pg-console-body {
  padding: 10px 14px;
  max-height: 240px;
  overflow-y: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.83rem;
}

.pg-console-empty {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-base);
  font-size: 0.84rem;
}

.pg-log-line {
  margin: 0;
  padding: 4px 0;
  white-space: pre-wrap;
  word-break: break-word;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.pg-log-line:last-child {
  border-bottom: none;
}

.pg-log-error {
  color: #ef4444;
}

.pg-log-warn {
  color: #f59e0b;
}

.pg-log-info {
  color: #3b82f6;
}
</style>
