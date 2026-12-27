import { mount } from 'svelte'
import './app.css'
import Home from './pages/Home.svelte'
import Page from './pages/Page.svelte'

const saved = localStorage.getItem('ucheba-cs:theme')
const prefersNight = window.matchMedia('(prefers-color-scheme: dark)').matches
document.documentElement.setAttribute('data-print', saved ?? (prefersNight ? 'night' : 'day'))
document.body.classList.add('grain')

const target = document.getElementById('app')!
const slug = target.dataset.page ?? 'index'

if (slug === 'index') {
  mount(Home, { target })
} else {
  mount(Page, { target, props: { slug } })
}
