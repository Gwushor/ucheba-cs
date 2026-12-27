<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let mode = $state<'c' | 'f'>('c')
  let showNat = $state(true)

  const xs = [1, 2, 3]
  const f = (x: number) => x + 1
  const g = (x: number) => x * 2
  const h = (x: number) => g(f(x))
  const hrs = xs.map(h)
  const viaF = xs.map(f).map(g)
  const revMap = xs.map(f).reverse()
  const mapRev = [...xs].reverse().map(f)

  const nodes =
    mode === 'c'
      ? [
          { id: 'A', label: 'A', x: 90, y: 140 },
          { id: 'B', label: 'B', x: 250, y: 140 },
          { id: 'C', label: 'C', x: 410, y: 140 },
        ]
      : [
          { id: 'A', label: 'List A', x: 90, y: 140 },
          { id: 'B', label: 'List B', x: 250, y: 140 },
          { id: 'C', label: 'List C', x: 410, y: 140 },
        ]

  const arrows =
    mode === 'c'
      ? [
          { d: 'M 128 140 L 212 140', label: 'f', lx: 170, ly: 128 },
          { d: 'M 288 140 L 372 140', label: 'g', lx: 330, ly: 128 },
          { d: 'M 110 176 Q 250 236 390 176', label: 'g ∘ f', lx: 250, ly: 232 },
        ]
      : [
          { d: 'M 128 140 L 212 140', label: 'map f', lx: 170, ly: 128 },
          { d: 'M 288 140 L 372 140', label: 'map g', lx: 330, ly: 128 },
          { d: 'M 110 176 Q 250 236 390 176', label: 'map (g ∘ f)', lx: 250, ly: 232 },
        ]
</script>

<Lab title="Категория, функтор и композиция">
  <div class="lab-row">
    <span class="lab-label">Смотрим на</span>
    <button class="lab-btn" aria-pressed={mode === 'c'} onclick={() => (mode = 'c')}>категория C</button>
    <button class="lab-btn" aria-pressed={mode === 'f'} onclick={() => (mode = 'f')}>образ F(C), F = List</button>
  </div>

  <div class="lab-box" style="padding:6px">
    <svg viewBox="0 0 510 270" width="100%" style="display:block;max-width:560px" role="img" aria-label="диаграмма категории">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink)" />
        </marker>
      </defs>
      {#each arrows as a}
        <path d={a.d} fill="none" stroke="var(--ink)" stroke-width="2.2" marker-end="url(#arr)" />
        <text x={a.lx} y={a.ly} text-anchor="middle" font-family="Space Mono, monospace" font-size="13" fill="var(--ink)">{a.label}</text>
      {/each}
      {#each nodes as n}
        <g>
          <rect x={n.x - 36} y={n.y - 22} width="72" height="44" rx="4" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.2" />
          <text x={n.x} y={n.y + 5} text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="17" fill="var(--ink)">{n.label}</text>
        </g>
      {/each}
    </svg>
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Проверка: функтор сохраняет композицию</div>
    <div class="term">F(g ∘ f) ([1,2,3]) = {JSON.stringify(hrs)}   (map(2x+2))
F(g)(F(f)([1,2,3])) = {JSON.stringify(viaF)}   (map g после map f)
{JSON.stringify(hrs) === JSON.stringify(viaF) ? '✓ равно' : '✗ различается'}</div>
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Квадрат естественности: reverse : List ⇒ List</div>
    <div class="term">reverse(map f xs) = {JSON.stringify(revMap)}
map f (reverse xs) = {JSON.stringify(mapRev)}
{JSON.stringify(revMap) === JSON.stringify(mapRev) ? '✓ квадрат коммутирует' : '✗ нет'}</div>
  </div>
  <label class="lab-row" style="cursor:pointer">
    <input type="checkbox" bind:checked={showNat} />
    <span class="lab-note">слева направо в примере: f(x) = x + 1, g(x) = 2x, xs = [1, 2, 3]</span>
  </label>
  {#if showNat}
    <div class="lab-note">List A здесь читается как «функтор List, применённый к объекту A»: объекты категории C переходят в типы списков, стрелки — в map.</div>
  {/if}
</Lab>
