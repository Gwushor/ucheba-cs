import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// SITE_BASE=/ucheba-cs/ builds for https://grushor.dpdns.org/ucheba-cs/ (GitHub Pages).
const pages = [
  'index',
  't1-types',
  't1b-types-advanced',
  't2-dependent',
  't3-verification',
  't4-concatenative',
  't5-synthesis',
  't6-effects',
  't7-categories',
  't8-analysis',
  'systems',
]

export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  plugins: [svelte()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)]),
      ),
    },
  },
})
