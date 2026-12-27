<script lang="ts">
  import Lab from '../components/Lab.svelte'

  const N = 8
  const LINE_INTS = 4
  const CACHE_LINES = 8
  type Order = 'ijk' | 'ikj' | 'blocked'

  interface Acc {
    label: string
    line: number
    tag: string
  }

  const A_BASE = 0x1000
  const B_BASE = 0x2000
  const C_BASE = 0x3000

  function addrOf(base: number, i: number, j: number) {
    return base + (i * N + j) * 4
  }
  function tagOf(addr: number) {
    const base = addr >= C_BASE ? C_BASE : addr >= B_BASE ? B_BASE : A_BASE
    const name = base === A_BASE ? 'A' : base === B_BASE ? 'B' : 'C'
    const elem = Math.floor((addr - base) / 4)
    return `${name}[${Math.floor(elem / N)}]`
  }
  function lineOf(addr: number) {
    return Math.floor(addr / 16)
  }

  function buildAccesses(order: Order): Acc[] {
    const out: Acc[] = []
    const add = (base: number, i: number, j: number, label: string) => {
      const addr = addrOf(base, i, j)
      out.push({ label, line: lineOf(addr), tag: tagOf(addr) })
    }
    if (order === 'ijk') {
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++)
          for (let k = 0; k < N; k++) {
            add(A_BASE, i, k, `A[${i}][${k}]`)
            add(B_BASE, k, j, `B[${k}][${j}]`)
            add(C_BASE, i, j, `C[${i}][${j}]`)
          }
    } else if (order === 'ikj') {
      for (let i = 0; i < N; i++)
        for (let k = 0; k < N; k++)
          for (let j = 0; j < N; j++) {
            add(A_BASE, i, k, `A[${i}][${k}]`)
            add(B_BASE, k, j, `B[${k}][${j}]`)
            add(C_BASE, i, j, `C[${i}][${j}]`)
          }
    } else {
      const B = 4
      for (let ii = 0; ii < N; ii += B)
        for (let kk = 0; kk < N; kk += B)
          for (let jj = 0; jj < N; jj += B)
            for (let i = ii; i < Math.min(ii + B, N); i++)
              for (let k = kk; k < Math.min(kk + B, N); k++)
                for (let j = jj; j < Math.min(jj + B, N); j++) {
                  add(A_BASE, i, k, `A[${i}][${k}]`)
                  add(B_BASE, k, j, `B[${k}][${j}]`)
                  add(C_BASE, i, j, `C[${i}][${j}]`)
                }
    }
    return out
  }

  function simulate(order: Order) {
    const acc = buildAccesses(order)
    const cache = new Map<number, { tag: string; used: number }>()
    let hits = 0
    let misses = 0
    let tick = 0
    for (const a of acc) {
      tick++
      if (cache.has(a.line)) {
        hits++
        cache.get(a.line)!.used = tick
      } else {
        misses++
        if (cache.size >= CACHE_LINES) {
          let victim = -1
          let oldest = Infinity
          for (const [line, e] of cache) {
            if (e.used < oldest) {
              oldest = e.used
              victim = line
            }
          }
          cache.delete(victim)
        }
        cache.set(a.line, { tag: a.tag, used: tick })
      }
    }
    return { total: acc.length, hits, misses }
  }

  const stats: Record<Order, ReturnType<typeof simulate>> = {
    ijk: simulate('ijk'),
    ikj: simulate('ikj'),
    blocked: simulate('blocked'),
  }

  let order = $state<Order>('ijk')
  let accesses = $state<Acc[]>(buildAccesses('ijk'))
  let pos = $state(0)
  let cache = $state<{ line: number; tag: string }[]>([])
  let used = $state<number[]>([])
  let hits = $state(0)
  let misses = $state(0)
  let tick = 0

  function reset(o: Order = order) {
    order = o
    accesses = buildAccesses(o)
    pos = 0
    cache = []
    used = []
    hits = 0
    misses = 0
    tick = 0
  }

  function advance(n: number) {
    if (pos >= accesses.length) return
    let c = cache.slice()
    let u = used.slice()
    let h = hits
    let m = misses
    let p = pos
    const end = Math.min(pos + n, accesses.length)
    for (; p < end; p++) {
      const a = accesses[p]
      tick++
      const idx = c.findIndex((e) => e.line === a.line)
      if (idx >= 0) {
        h++
        u[idx] = tick
      } else {
        m++
        if (c.length >= CACHE_LINES) {
          let victim = 0
          for (let i = 1; i < u.length; i++) if (u[i] < u[victim]) victim = i
          c.splice(victim, 1)
          u.splice(victim, 1)
        }
        c.push({ line: a.line, tag: a.tag })
        u.push(tick)
      }
    }
    cache = c
    used = u
    hits = h
    misses = m
    pos = p
  }
</script>

<Lab title="Кэш и локальность: умножение матриц 8×8">
  <div class="lab-row">
    <span class="lab-label">Порядок циклов</span>
    <button class="lab-btn" aria-pressed={order === 'ijk'} onclick={() => reset('ijk')}>ijk (B по столбцам)</button>
    <button class="lab-btn" aria-pressed={order === 'ikj'} onclick={() => reset('ikj')}>ikj (B по строкам)</button>
    <button class="lab-btn" aria-pressed={order === 'blocked'} onclick={() => reset('blocked')}>blocked, B=4</button>
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Кэш: 8 линий × 4 int (16 байт), LRU</div>
    <div class="lab-grid" style="grid-template-columns:repeat(8, minmax(0,1fr));max-width:560px">
      {#each Array(CACHE_LINES) as _, i}
        <span class="lab-cell" style="aspect-ratio:auto;min-height:30px;font-size:9px">{cache[i]?.tag ?? '·'}</span>
      {/each}
    </div>
  </div>

  <div class="lab-row">
    <button class="lab-btn lab-btn--go" onclick={() => advance(1)} disabled={pos >= accesses.length}>Шаг</button>
    <button class="lab-btn" onclick={() => advance(64)} disabled={pos >= accesses.length}>+64</button>
    <button class="lab-btn" onclick={() => advance(accesses.length)} disabled={pos >= accesses.length}>До конца</button>
    <button class="lab-btn lab-btn--warn" onclick={() => reset()}>Сброс</button>
  </div>

  <div class="lab-out">
    <strong>сейчас:</strong> {pos > 0 ? `${accesses[pos - 1].label}  (строка кэша ${accesses[pos - 1].tag})` : '—'}
    пройдено {pos} из {accesses.length} обращений · попаданий {hits} · промахов {misses}
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Итог по порядкам (весь прогон)</div>
    <table class="table" style="font-size:12px">
      <thead><tr><th>порядок</th><th>попадания</th><th>промахи</th><th>промахов от обращений</th></tr></thead>
      <tbody>
        {#each (['ijk', 'ikj', 'blocked'] as Order[]) as o}
          <tr><td>{o}</td><td>{stats[o].hits}</td><td>{stats[o].misses}</td><td>{((stats[o].misses / stats[o].total) * 100).toFixed(1)}%</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="lab-note">В строке матрицы 8 int = две линии кэша. ikj и blocked читают B[k][j] по непрерывной строке, ijk прыгает по столбцу B на каждой итерации и выбивает кэш.</div>
</Lab>
