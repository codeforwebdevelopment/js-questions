---
layout: home

hero:
  name: JS & TS Interactive Hub
  text: Learn JavaScript & TypeScript by Running Real Code
  tagline: 90+ curated topics, live in-browser JS/TS/HTML playgrounds, and interactive interview quizzes — zero setup required.
  actions:
    - theme: brand
      text: Start Learning Roadmap
      link: /roadmap
    - theme: alt
      text: Try Tricky Quizzes
      link: /quiz/tricky-questions
    - theme: alt
      text: Browse All Topics
      link: /topics/concepts/

features:
  - icon: ⚡
    title: Live In-Browser Playgrounds
    details: Edit and execute every JavaScript, TypeScript, and HTML/DOM snippet right inside the docs with real-time console output.
  - icon: 🧠
    title: Predict-the-Output Quizzes
    details: Test your intuition on classic tricky JavaScript interview questions with instant feedback, explanations, and live verification.
  - icon: 🗺️
    title: Structured Learning Path
    details: Progress cleanly from fundamentals, arrays, and closures to the event loop, OOP, ES6+, DOM/Events, and TypeScript.
  - icon: 🔄
    title: Auto-Synced with Source Files
    details: Add any new .js, .ts, or .html file to the repository and the docs generator automatically builds its interactive playground page.
---

<script setup>
const demoCode = `function createMultiplier(factor) {
  return (numbers) => numbers.map((n) => n * factor);
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log('Doubled:', double([1, 2, 3, 4]));
console.log('Tripled:', triple([1, 2, 3, 4]));`
</script>

## Try it right now

Edit the snippet below and press **▶ Run** (or `Ctrl+Enter`):

<JsPlayground
  title="Quick Demo — Closures & Array Methods"
  language="js"
  height="200px"
  :code="demoCode"
/>
