<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let stack = $state<number[]>([])
  let trace = $state<string[]>([])
  let snaps = $state<number[][]>([])
  let error = $state('')
  let tokensAdded = $state(0)

  const presets = [
    { label: 'квадрат 7: 7 dup *', tokens: ['7', 'dup', '*'] },
    { label: '(3 + 4) · 9', tokens: ['3', '4', '+', '9', '*'] },
    { label: 'сумма квадратов 3 и 4', tokens: ['3', '4', 'dup', '*', 'swap', 'dup', '*', '+'] },
    { label: 'минимум из 2 и 5', tokens: ['2', '5', 'min'] },
  ]

  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  const words = ['+', '-', '*', 'dup', 'drop', 'swap', 'over', 'rot', 'nip', 'min', '=']

  function exec(tok: string) {
    error = ''
    snaps = [...snaps, stack.slice()]
    const s = stack.slice()
    const need = (n: number): boolean => {
      if (s.length < n) {
        error = `слову ${tok} нужно ${n} ${n === 1 ? 'значение' : 'значения'}, а на стеке ${s.length}`
        return false
      }
      return true
    }
    if (/^\d+$/.test(tok)) {
      s.push(Number(tok))
    } else {
      switch (tok) {
        case '+':
        case '-':
        case '*': {
          if (!need(2)) return
          const b = s.pop()!
          const a = s.pop()!
          s.push(tok === '+' ? a + b : tok === '-' ? a - b : a * b)
          break
        }
        case 'dup':
          if (!need(1)) return
          s.push(s[s.length - 1])
          break
        case 'drop':
          if (!need(1)) return
          s.pop()
          break
        case 'swap':
          if (!need(2)) return
          ;[s[s.length - 1], s[s.length - 2]] = [s[s.length - 2], s[s.length - 1]]
          break
        case 'over':
          if (!need(2)) return
          s.push(s[s.length - 2])
          break
        case 'rot':
          if (!need(3)) return
          const c = s.pop()!
          const b = s.pop()!
          const a = s.pop()!
          s.push(b, c, a)
          break
        case 'nip':
          if (!need(2)) return
          const keep = s.pop()!
          s.pop()
          s.push(keep)
          break
        case 'min': {
          if (!need(2)) return
          const y = s.pop()!
          const x = s.pop()!
          s.push(Math.min(x, y))
          break
        }
        case '=': {
          if (!need(2)) return
          const y = s.pop()!
          const x = s.pop()!
          s.push(x === y ? 1 : 0)
          break
        }
      }
    }
    stack = s
    tokensAdded++
    trace = [...trace.slice(-11), `${tok.padEnd(4)} → [${stack.join(' ')}]`]
  }

  function runPreset(tokens: string[]) {
    reset()
    for (let i = 0; i < tokens.length; i++) exec(tokens[i])
  }

  function undo() {
    if (!snaps.length) return
    stack = snaps[snaps.length - 1]
    snaps = snaps.slice(0, -1)
    trace = trace.slice(0, -1)
    error = ''
  }

  function reset() {
    stack = []
    trace = []
    snaps = []
    error = ''
    tokensAdded = 0
  }

  void tokensAdded
</script>

<Lab title="Стековая машина в духе Factor / Joy">
  <div class="lab-row">
    {#each presets as p}
      <button class="lab-btn" onclick={() => runPreset(p.tokens)}>{p.label}</button>
    {/each}
  </div>

  <div class="lab-row">
    {#each digits as d}
      <button class="lab-btn" onclick={() => exec(d)}>{d}</button>
    {/each}
  </div>
  <div class="lab-row">
    {#each words as w}
      <button class="lab-btn" onclick={() => exec(w)}>{w}</button>
    {/each}
  </div>
  <div class="lab-row">
    <button class="lab-btn" onclick={undo} disabled={!snaps.length}>Отменить токен</button>
    <button class="lab-btn lab-btn--warn" onclick={reset}>Сброс</button>
  </div>

  {#if error}
    <div class="lab-out lab-out--bad">{error}</div>
  {/if}

  <div class="lab-box">
    <div class="lab-box__label">Стек (дно слева, вершина справа)</div>
    <div class="stackcells">
      {#if stack.length === 0}
        <span class="lab-note">пусто</span>
      {:else}
        {#each stack as v, i}
          <span class="stackcell" class:stackcell--top={i === stack.length - 1}>{v}</span>
        {/each}
      {/if}
    </div>
  </div>

  {#if trace.length}
    <div class="lab-box">
      <div class="lab-box__label">Трасса</div>
      <div class="trace">
        {#each trace as row}
          <div class="trace__row">{row}</div>
        {/each}
      </div>
    </div>
  {/if}
</Lab>
