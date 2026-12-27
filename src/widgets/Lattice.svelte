<script lang="ts">
  import Lab from '../components/Lab.svelte'

  const pos: Record<string, { x: number; y: number }> = {
    '': { x: 120, y: 250 },
    a: { x: 210, y: 285 },
    b: { x: 300, y: 250 },
    c: { x: 210, y: 215 },
    ab: { x: 300, y: 175 },
    ac: { x: 210, y: 150 },
    bc: { x: 300, y: 110 },
    abc: { x: 210, y: 45 },
  }
  const names: Record<string, string> = {
    '': '∅',
    a: '{a}',
    b: '{b}',
    c: '{c}',
    ab: '{a,b}',
    ac: '{a,c}',
    bc: '{b,c}',
    abc: '{a,b,c}',
  }
  const keys = ['', 'a', 'b', 'c', 'ab', 'ac', 'bc', 'abc']

  // Edges of the cube: differ in exactly one generator
  const edges: [string, string][] = []
  for (const k of keys) {
    for (const gen of ['a', 'b', 'c']) {
      if (!k.includes(gen)) {
        const k2 = [...k, gen].sort().join('')
        edges.push([k, k2])
      }
    }
  }

  function F(k: string): string {
    const s = new Set(k.split('').filter(Boolean))
    const out = new Set(s)
    out.add('a')
    if (s.has('a')) out.add('b')
    if (s.has('b')) out.add('c')
    if (s.has('c')) out.add('b')
    return [...out].sort().join('')
  }

  let chain = $state<string[]>([''])
  const cur = $derived(chain[chain.length - 1])
  const next = $derived(F(cur))
  const fixed = $derived(next === cur)

  function step() {
    if (!fixed) chain = [...chain, next]
  }
  function reset() {
    chain = ['']
  }
</script>

<Lab title="Решётка подмножеств из трёх элементов и неподвижная точка итерации Клини">
  <div class="lab-row">
    <button class="lab-btn lab-btn--go" onclick={step} disabled={fixed}>Шаг: R ← R ∪ post(R) ∪ {'{a}'}</button>
    <button class="lab-btn lab-btn--warn" onclick={reset}>Сброс</button>
    <span class="pill {fixed ? 'pill--ok' : 'pill--info'}">{fixed ? 'неподвижная точка' : 'растёт по ⊑'}</span>
  </div>

  <div class="lab-box" style="padding:6px">
    <svg viewBox="0 0 420 310" width="100%" style="display:block;max-width:470px" role="img" aria-label="решётка 2 в степени 3">
      {#each edges as [p, q]}
        <line x1={pos[p].x} y1={pos[p].y} x2={pos[q].x} y2={pos[q].y} stroke="var(--ink-3)" stroke-width="1.6" />
      {/each}
      {#each keys as k}
        <g>
          <rect
            x={pos[k].x - 24}
            y={pos[k].y - 15}
            width="48"
            height="30"
            rx="3"
            fill={k === cur ? 'var(--B)' : chain.includes(k) ? 'var(--paper-3)' : 'var(--paper-2)'}
            stroke={k === cur ? 'var(--ink)' : 'var(--ink)'}
            stroke-width={k === cur ? 2.6 : 1.5}
          />
          <text x={pos[k].x} y={pos[k].y + 4} text-anchor="middle" font-family="Space Mono, monospace" font-size="11" fill="var(--ink)">{names[k]}</text>
        </g>
      {/each}
    </svg>
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Итерация (граф рёбер a → b → c → b, старт ∅)</div>
    <div class="chiprow">
      {#each chain as k, i}
        <span class="pill {i === chain.length - 1 ? 'pill--hot' : ''}">{names[k]}</span>
      {/each}
    </div>
    <div class="lab-note" style="margin-top:8px">
      F(R) = {'{a}'} ∪ R ∪ post(R) монотонна: R₁ ⊆ R₂ ⇒ F(R₁) ⊆ F(R₂). Цепочка растёт, решётка конечна — поэтому
      через конечное число шагов достигает неподвижной точки.
    </div>
  </div>
</Lab>
