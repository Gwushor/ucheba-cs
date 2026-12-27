<script lang="ts">
  import { Switch, SwitchThumb } from '@ui-sdk/svelte/switch'
  import { NAV_LINKS } from '../lib/course'
  import { href } from '../lib/util'

  let { current, children } = $props()

  let night = $state(document.documentElement.getAttribute('data-print') === 'night')

  $effect(() => {
    document.documentElement.setAttribute('data-print', night ? 'night' : 'day')
    try {
      localStorage.setItem('ucheba-cs:theme', night ? 'night' : 'day')
    } catch {}
  })
</script>

<header class="topbar">
  <div class="topbar__inner">
    <a class="brand" href={href('index')}>
      <span class="brand__mark">УЧЁБА<span>·CS</span></span>
    </a>
    <nav class="topnav" aria-label="Разделы">
      {#each NAV_LINKS as link}
        <a
          class="tlink"
          href={href(link.slug)}
          aria-current={current === link.slug ? 'page' : undefined}>{link.label}</a
        >
      {/each}
      <label class="theme-switch">
        <span>Ночь</span>
        <Switch bind:checked={night} aria-label="Тёмная печать">
          <SwitchThumb />
        </Switch>
      </label>
    </nav>
  </div>
</header>

{@render children()}

<footer class="footer wrap">
  <span>Учёба·CS — интерактивный учебник</span>
  <span>клавиатура: Tab / Shift+Tab · Enter и Space на кнопках</span>
</footer>
