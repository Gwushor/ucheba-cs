<script lang="ts">
  import Lab from '../components/Lab.svelte'
  import { parseSki, skiStep, showSki, type S } from '../lib/ski'

  const presets = [
    { label: 'K x y → x', src: 'K x y' },
    { label: 'S K K x → x', src: 'S K K x' },
    { label: 'B = S (K S) K', src: 'S (K S) K f g x' },
  ]

  let input = $state('S K K x')
  let term = $state<S | null>(null)
  let err = $state('')
  let trace = $state<{ rule: string; before: string; after: string }[]>([])
  let normal = $state(false)

  function load(src: string) {
    input = src
    err = ''
    trace = []
    term = null
    normal = false
    try {
      term = parseSki(src)
    } catch (e) {
      err = e instanceof Error ? e.message : String(e)
    }
  }

  function stepOnce() {
    if (!term) return
    const r = skiStep(term)
    if (!r) {
      normal = true
      return
    }
    const before = showSki(term)
    term = r.term
    trace = [...trace, { rule: r.rule, before, after: showSki(r.term) }]
    normal = skiStep(term) === null
  }

  function runAll() {
    let cur = term
    if (!cur) return
    let guard = 0
    while (guard < 200) {
      const r = skiStep(cur)
      if (!r) break
      const before = showSki(cur)
      cur = r.term
      trace = [...trace, { rule: r.rule, before, after: showSki(r.term) }]
      guard++
    }
    term = cur
    normal = skiStep(cur) === null
  }

  load('S K K x')
</script>

<Lab title="SKI-комбинаторы: редукция по шагам">
  <div class="lab-row">
    {#each presets as p}
      <button class="lab-btn" onclick={() => load(p.src)}>{p.label}</button>
    {/each}
  </div>
  <div class="lab-row">
    <input class="lab-input" bind:value={input} spellcheck="false" aria-label="SKI-выражение" />
    <button class="lab-btn lab-btn--go" onclick={() => load(input)}>Разобрать</button>
    <button class="lab-btn" onclick={stepOnce} disabled={!term || normal}>Шаг</button>
    <button class="lab-btn" onclick={runAll} disabled={!term || normal}>До нормальной формы</button>
  </div>

  {#if err}
    <div class="lab-out lab-out--bad">{err}</div>
  {/if}

  {#if term}
    <div class="lab-out">
      <strong>терм:</strong> {showSki(term)}
      {#if normal}
        <span class="pill pill--ok" style="margin-left:8px">нормальная форма</span>
      {/if}
    </div>
  {/if}

  {#if trace.length}
    <div class="lab-box">
      <div class="lab-box__label">Редукции (слева-направо, снаружи внутрь)</div>
      <div class="trace">
        {#each trace as row, i}
          <div class="trace__row" class:trace__row--now={i === trace.length - 1}>
            <span class="trace__n">{i + 1}</span>
            <span>{row.before} → {row.after} <span class="lab-label">[{row.rule}]</span></span>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</Lab>
