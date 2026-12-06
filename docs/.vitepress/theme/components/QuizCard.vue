<script setup lang="ts">
import { ref } from 'vue'
import JsPlayground from './JsPlayground.vue'

const props = defineProps<{
  question: string
  code: string
  options: string[]
  answer: number
  explanation: string
  language?: 'js' | 'ts'
}>()

const selected = ref<number | null>(null)
const showPlayground = ref(false)

function selectOption(index: number) {
  selected.value = index
}

function resetQuiz() {
  selected.value = null
}
</script>

<template>
  <div class="quiz-card">
    <div class="quiz-header">
      <span class="quiz-tag">Predict the Output</span>
      <button v-if="selected !== null" class="quiz-reset" @click="resetQuiz">
        Try Again
      </button>
    </div>

    <p class="quiz-question">{{ question }}</p>

    <pre class="quiz-code"><code>{{ code }}</code></pre>

    <div class="quiz-options">
      <button
        v-for="(option, idx) in options"
        :key="idx"
        class="quiz-option"
        :class="{
          correct: selected !== null && idx === answer,
          wrong: selected === idx && idx !== answer,
        }"
        @click="selectOption(idx)"
      >
        <span class="quiz-letter">{{ String.fromCharCode(65 + idx) }}</span>
        <span>{{ option }}</span>
      </button>
    </div>

    <div v-if="selected !== null" class="quiz-feedback" :class="selected === answer ? 'is-correct' : 'is-wrong'">
      <strong>{{ selected === answer ? 'Correct!' : 'Not quite!' }}</strong>
      <p>{{ explanation }}</p>
    </div>

    <div class="quiz-footer">
      <button class="quiz-try-btn" @click="showPlayground = !showPlayground">
        {{ showPlayground ? 'Hide Live Playground' : '▶ Run & Experiment Live' }}
      </button>
    </div>

    <JsPlayground
      v-if="showPlayground"
      :code="code"
      :language="language || 'js'"
      title="Verify & Experiment"
      height="180px"
      :autorun="true"
    />
  </div>
</template>

<style scoped>
.quiz-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 16px 18px;
  margin: 20px 0;
  background: var(--vp-c-bg-soft);
}

.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.quiz-tag {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.quiz-reset {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
  background: transparent;
  border: none;
  cursor: pointer;
}

.quiz-reset:hover {
  color: var(--vp-c-brand-1);
}

.quiz-question {
  font-weight: 600;
  margin: 6px 0 12px;
}

.quiz-code {
  background: var(--vp-code-block-bg);
  padding: 12px 14px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 0.86rem;
  line-height: 1.5;
  margin-bottom: 14px;
}

.quiz-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
}

.quiz-option {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.88rem;
  transition: border-color 0.15s, background 0.15s;
}

.quiz-option:hover {
  border-color: var(--vp-c-brand-1);
}

.quiz-option.correct {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.12);
}

.quiz-option.wrong {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.12);
}

.quiz-letter {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--vp-c-bg-alt);
  flex-shrink: 0;
}

.quiz-feedback {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 0.88rem;
}

.quiz-feedback p {
  margin: 4px 0 0;
}

.quiz-feedback.is-correct {
  background: rgba(16, 185, 129, 0.12);
  border-left: 4px solid #10b981;
}

.quiz-feedback.is-wrong {
  background: rgba(239, 68, 68, 0.12);
  border-left: 4px solid #ef4444;
}

.quiz-footer {
  margin-top: 12px;
}

.quiz-try-btn {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: transparent;
  border: 1px solid var(--vp-c-brand-soft);
  border-radius: 6px;
  padding: 5px 10px;
  cursor: pointer;
}

.quiz-try-btn:hover {
  background: var(--vp-c-brand-soft);
}
</style>
