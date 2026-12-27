<script lang="ts">
  import { onMount } from 'svelte'
  import { mount } from 'svelte'
  import Shell from '../components/Shell.svelte'
  import { PAGES, metaBySlug } from '../lib/course'
  import { renderMarkdown, type TocItem } from '../lib/md'
  import { href } from '../lib/util'

  const sources = import.meta.glob('../content/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const widgetModules = import.meta.glob('../widgets/*.svelte', { eager: true, import: 'default' }) as Record<string, any>
  const widgetMap = new Map<string, any>(
    Object.entries(widgetModules).map(([p, Comp]) => [p.split('/').pop()!.replace('.svelte', '').toLowerCase(), Comp]),
  )

  let { slug }: { slug: string } = $props()

  const meta = metaBySlug[slug]
  const raw = sources[`../content/${slug}.md`] ?? ''
  const rendered = renderMarkdown(raw)
  const html = rendered.html
  const toc: TocItem[] = rendered.toc

  const idx = PAGES.findIndex((p) => p.slug === slug)
  const prev = idx > 0 ? PAGES[idx - 1] : null
  const next = idx < PAGES.length - 1 ? PAGES[idx + 1] : null

  let read = $state(false)
  let contentEl: HTMLElement | undefined

  function widgets() {
    document.querySelectorAll<HTMLElement>('[data-widget]').forEach((el) => {
      if (el.dataset.mounted) return
      const name = (el.dataset.widget ?? '').toLowerCase()
      const Comp = widgetMap.get(name)
      if (!Comp) {
        console.warn('unknown widget', name)
        return
      }
      el.dataset.mounted = '1'
      mount(Comp, { target: el })
    })
  }

  function toggleRead() {
    read = !read
    try {
      localStorage.setItem(`ucheba-cs:read:${slug}`, read ? '1' : '0')
    } catch {}
  }

  onMount(() => {
    document.title = `${meta ? meta.title : 'Учёба·CS'} — Учёба·CS`
    try {
      read = localStorage.getItem(`ucheba-cs:read:${slug}`) === '1'
    } catch {}
    widgets()
  })
</script>

<Shell current={slug}>
  <header class="pagehead wrap">
    <h1>{meta?.title ?? slug}</h1>
    <p class="pagehead__lead">{meta?.summary ?? ''}</p>
    <div class="pagehead__meta">
      <span class="meta-plain">Тема {meta?.num ?? ''} · {meta?.kicker ?? ''} · ~{meta?.minutes ?? 20} мин{meta && meta.widgets > 0 ? ` · ${meta.widgets} ${meta.widgets === 1 ? 'стенд' : 'стенда'}` : ''}</span>
      <button class="lab-btn" aria-pressed={read} onclick={toggleRead}>{read ? 'Прочитано ✓' : 'Отметить прочитанной'}</button>
    </div>
  </header>

  <div class="wrap cols cols--toc">
    <article class="prose" bind:this={contentEl}>
      {@html html}
      <div class="prose-end">
        <button class="lab-btn" aria-pressed={read} onclick={toggleRead}>{read ? 'Прочитано ✓' : 'Отметить прочитанной'}</button>
        <a class="lab-btn" href={href('index')}>Вся карта</a>
      </div>
    </article>

    {#if toc.length > 1}
      <aside class="toc" aria-label="Содержание">
        <div class="toc__label">На странице</div>
        {#each toc as item}
          <a href={`#${item.id}`} class:lvl3={item.level === 3}>{item.text}</a>
        {/each}
      </aside>
    {/if}
  </div>

  <nav class="pager wrap" aria-label="Соседние темы">
    {#if prev}
      <a href={href(prev.slug)}>
        <span>← Назад</span>
        <span>{prev.num} · {prev.title}</span>
      </a>
    {:else}
      <a href={href('index')}>
        <span>← Назад</span>
        <span>Карта тем</span>
      </a>
    {/if}
    {#if next}
      <a class="next" href={href(next.slug)}>
        <span>Дальше →</span>
        <span>{next.num} · {next.title}</span>
      </a>
    {:else}
      <a class="next" href={href('index')}>
        <span>Дальше →</span>
        <span>Карта тем</span>
      </a>
    {/if}
  </nav>
</Shell>
