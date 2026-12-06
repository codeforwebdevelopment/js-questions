import DefaultTheme from 'vitepress/theme'
import JsPlayground from './components/JsPlayground.vue'
import QuizCard from './components/QuizCard.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('JsPlayground', JsPlayground)
    app.component('QuizCard', QuizCard)
  },
}
