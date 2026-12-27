<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let b1 = $state(true)
  let b2 = $state(false)

  const code = [
    { n: 1, text: 'int f(int x) {' },
    { n: 2, text: '  int y = x * 2;' },
    { n: 3, text: '  if (y > 10) {' },
    { n: 4, text: '    assert(y < 0);      // A' },
    { n: 5, text: '  } else if (y == 4) {' },
    { n: 6, text: '    assert(false);      // B' },
    { n: 7, text: '  }' },
    { n: 8, text: '  return y;' },
    { n: 9, text: '}' },
  ]

  const reached = $derived.by(() => {
    const set = new Set<number>([1, 2, 3, 8, 9])
    if (b1) set.add(4)
    else {
      set.add(5)
      if (b2) set.add(6)
    }
    return set
  })

  const path = $derived.by(() => {
    // brute-force model search over small ints: the browser checks the path condition
    const models: number[] = []
    for (let x = -500; x <= 500; x++) {
      const y = x * 2
      const ok = b1 ? y > 10 && y < 0 : !(y > 10) && (b2 ? y === 4 : y !== 4)
      if (ok) models.push(x)
    }
    let cond: string
    if (b1) cond = 'y > 10  ∧  y < 0   (y = 2x)'
    else if (b2) cond = 'y ≤ 10  ∧  y = 4   (y = 2x)'
    else cond = 'y ≤ 10  ∧  y ≠ 4   (y = 2x)'
    const sat = models.length > 0
    const failingAssert = (b1 && sat) || (!b1 && b2)
    return { cond, sat, model: models.length ? models[0] : null, modelsCount: models.length, failingAssert }
  })
</script>

<Lab title="Символьное исполнение: условие пути и решатель">
  <div class="lab-row">
    <span class="lab-label">Ветка 1: y &gt; 10</span>
    <button class="lab-btn" aria-pressed={b1} onclick={() => (b1 = true)}>true</button>
    <button class="lab-btn" aria-pressed={!b1} onclick={() => (b1 = false)}>false</button>
  </div>
  {#if !b1}
    <div class="lab-row">
      <span class="lab-label">Ветка 2: y == 4</span>
      <button class="lab-btn" aria-pressed={b2} onclick={() => (b2 = true)}>true</button>
      <button class="lab-btn" aria-pressed={!b2} onclick={() => (b2 = false)}>false</button>
    </div>
  {/if}

  <div class="lab-split">
    <div class="lab-box">
      <div class="lab-box__label">Путь по строкам</div>
      <pre class="term">{code.map((l) => (reached.has(l.n) ? '▸' : ' ') + String(l.n).padStart(2) + ' ' + l.text).join('\n')}</pre>
    </div>
    <div class="lab-box">
      <div class="lab-box__label">Условие пути</div>
      <div class="term">{path.cond}</div>
      <div style="margin-top:8px">
        {#if path.sat}
          <span class="pill pill--ok">SAT</span>
          <span class="lab-note" style="margin-left:6px">модель: x = {path.model} (найдено {path.modelsCount} в диапазоне поиска)</span>
        {:else}
          <span class="pill pill--bad">UNSAT</span>
          <span class="lab-note" style="margin-left:6px">ни один x не проходит оба условия</span>
        {/if}
      </div>
    </div>
  </div>

  {#if path.sat}
    {#if path.failingAssert}
      <div class="lab-out lab-out--bad">путь достижим и проходит через assert — путь до падения существует</div>
    {:else}
      <div class="lab-out lab-out--ok">путь достижим, assert на этом пути не срабатывает</div>
    {/if}
  {:else}
    <div class="lab-out lab-out--info">путь невыполним: ветка недостижима</div>
  {/if}
</Lab>
