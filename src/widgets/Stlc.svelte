<script lang="ts">
  import Lab from '../components/Lab.svelte'
  import { parse, infer, showTerm, showTy, step, isValue, type Term, type Ty } from '../lib/stlc'

  const presets: { label: string; src: string }[] = [
    { label: '(λx. x) true — ошибка', src: String.raw`(\x:Nat. x) true` },
    { label: 'if true then 0 else succ 0', src: 'if true then 0 else succ 0' },
    { label: 'двойное применение f', src: String.raw`(\f:Nat -> Nat. \x:Nat. f (f x)) (\y:Nat. succ y) 2` },
    { label: 'мёртвая ветка', src: String.raw`if true then 2 else (\x:Nat. x) true` },
  ]

  let input = $state('if true then 0 else succ 0')
  let t = $state<Term | null>(null)
  let ty = $state<Ty | null>(null)
  let trace = $state<string[]>([])
  let err = $state('')
  let done = $state(false)

  function check(src = input) {
    err = ''
    trace = []
    t = null
    ty = null
    done = false
    try {
      const parsed = parse(src)
      const type = infer(parsed)
      t = parsed
      ty = type
      trace = [`${showTerm(parsed)}   :   ${showTy(type)}`]
      if (isValue(parsed)) done = true
    } catch (e) {
      err = e instanceof Error ? e.message : String(e)
    }
  }

  function stepOnce() {
    if (!t || !ty || done) return
    const n = step(t)
    if (!n) {
      done = true
      return
    }
    t = n
    trace = [...trace, `${showTerm(n)}   :   ${showTy(ty)}`]
    if (isValue(n)) done = true
  }

  function runAll() {
    if (!t || !ty) return
    let cur: Term | null = t
    let count = 0
    while (cur && !isValue(cur) && count < 120) {
      const n = step(cur)
      if (!n) break
      cur = n
      count++
      trace = [...trace, `${showTerm(n)}   :   ${showTy(ty)}`]
    }
    if (cur) {
      t = cur
      if (isValue(cur)) done = true
    }
    if (count >= 120) trace = [...trace, '…остановлено на 120 шагах']
  }

  function pick(src: string) {
    input = src
    check(src)
  }
</script>

<Lab title="Тайпчекер простого λ-исчисления (STLC)">
  <div class="lab-row">
    {#each presets as p}
      <button class="lab-btn" onclick={() => pick(p.src)}>{p.label}</button>
    {/each}
  </div>
  <div class="lab-row">
    <input class="lab-input" bind:value={input} aria-label="Терм" spellcheck="false" />
    <button class="lab-btn lab-btn--go" onclick={() => check()}>Проверить</button>
    <button class="lab-btn" onclick={stepOnce} disabled={!t || done}>Шаг редукции</button>
    <button class="lab-btn" onclick={runAll} disabled={!t || done}>До значения</button>
  </div>

  {#if err}
    <div class="lab-out lab-out--bad">
      <strong>ошибка типов</strong>
      {err}
    </div>
  {/if}

  {#if ty && t}
    <div class="lab-row">
      <span class="pill pill--info">Γ ⊢ терм : {showTy(ty)}</span>
      {#if done}
        <span class="pill pill--ok">значение — Progress выполнен</span>
      {:else}
        <span class="pill">можно шагнуть</span>
      {/if}
    </div>
    <div class="lab-out">
      <strong>сейчас:</strong> {showTerm(t)}
    </div>
    {#if trace.length > 1}
      <div class="lab-box">
        <div class="lab-box__label">Редукция: тип на каждом шаге один и тот же (Preservation)</div>
        <div class="trace">
          {#each trace as row, i}
            <div class="trace__row" class:trace__row--now={i === trace.length - 1}>
              <span class="trace__n">{i}</span>
              <span>{row}</span>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  {/if}
</Lab>
