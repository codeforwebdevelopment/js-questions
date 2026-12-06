import { defineConfig } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'

const sidebarPath = path.resolve(__dirname, 'sidebar.generated.json')
const generatedTopics = fs.existsSync(sidebarPath)
  ? JSON.parse(fs.readFileSync(sidebarPath, 'utf8'))
  : []

export default defineConfig({
  base: process.env.VITEPRESS_BASE || '/',
  title: 'JS & TS Interactive Docs',
  description: 'Learn JavaScript & TypeScript interactively with live runnable playgrounds and output quizzes.',
  cleanUrls: true,
  themeConfig: {
    search: {
      provider: 'local',
    },
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Learning Roadmap', link: '/roadmap' },
      { text: 'Interactive Quizzes', link: '/quiz/tricky-questions' },
      { text: 'Topics', link: '/topics/concepts/' },
    ],
    sidebar: [
      {
        text: 'Getting Started',
        items: [
          { text: 'Learning Roadmap', link: '/roadmap' },
          { text: 'Predict the Output Quizzes', link: '/quiz/tricky-questions' },
        ],
      },
      ...generatedTopics,
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/sunny7899/js-questions' },
      { icon: 'youtube', link: 'http://youtube.com/@neweraofcoding' },
    ],
    footer: {
      message: 'Interactive JavaScript & TypeScript Learning Guide',
      copyright: 'MIT Licensed',
    },
  },
})
