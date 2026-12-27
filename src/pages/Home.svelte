<script lang="ts">
  import Shell from '../components/Shell.svelte'
  import { PAGES } from '../lib/course'
  import { href, plural } from '../lib/util'
  import { onMount } from 'svelte'

  let read = $state<Record<string, boolean>>({})

  onMount(() => {
    const s: Record<string, boolean> = {}
    for (const p of PAGES) {
      try {
        s[p.slug] = localStorage.getItem(`ucheba-cs:read:${p.slug}`) === '1'
      } catch {}
    }
    read = s
  })

  const groups: { label: string; items: typeof PAGES }[] = [
    { label: 'Ядро — этап A', items: PAGES.filter((p) => p.stage === 'core') },
    { label: 'Широта — этап B', items: PAGES.filter((p) => p.stage === 'breadth') },
    { label: 'Перспектива — этапы C–D', items: PAGES.filter((p) => p.stage === 'perspective') },
    { label: 'Системный слой', items: PAGES.filter((p) => p.stage === 'systems') },
  ]

  const standCount = PAGES.reduce((n, p) => n + p.widgets, 0)
</script>

<Shell current="index">
  <section class="hero wrap">
    <div class="hero__title">
      <span class="pass pass--a" aria-hidden="true">Программы,{'\n'}типы, машина</span>
      <span class="pass pass--b" aria-hidden="true">Программы,{'\n'}типы, машина</span>
      <h1>Программы,{'\n'}типы, машина</h1>
    </div>
    <p class="hero__lead">
      Восемь тем по теории языков и пять разрезов машины: типы и доказательства, комбинаторы и эффекты,
      синтез и анализ — и то, что лежит под ними: биты, стек, кэш, страницы, потоки. Каждая тема с рабочим
      стендом, который можно крутить руками; всего {standCount} стендов, всё считается прямо в браузере.
    </p>
    <div class="hero__bar">
      <a class="lab-btn lab-btn--go" href={href('t1-types')}>Начать с темы 1</a>
      <a class="hero__link" href={href('systems')}>Или сразу к машине →</a>
    </div>
  </section>

  <div class="wrap">
    {#each groups as g}
      <h2 class="mapgroup">{g.label}</h2>
      <div class="mapgrid">
        {#each g.items as p}
          <a class="tcard" href={href(p.slug)} data-read={read[p.slug] ? 'true' : 'false'}>
            <div class="tcard__top">
              <span class="tcard__num" class:tcard__num--accent={p.stage === 'systems'}>{p.num}</span>
              <span class="meta-plain">{p.kicker}</span>
            </div>
            <div class="tcard__title">{p.title}</div>
            <p class="tcard__sum">{p.summary}</p>
            <div class="tcard__meta">
              <span class="meta-plain">~{p.minutes} мин{p.widgets > 0 ? ` · ${p.widgets} ${plural(p.widgets, 'стенд', 'стенда', 'стендов')}` : ''}{read[p.slug] ? ' · прочитано' : ''}</span>
            </div>
          </a>
        {/each}
      </div>
    {/each}
  </div>

  <div class="wrap" style="padding-bottom:24px">
    <p class="note">
      Стенды не отправляют ничего наружу: состояние живёт на странице. Клавиатура: Tab / Shift+Tab, Enter и
      Space на кнопках.
    </p>
  </div>
</Shell>
