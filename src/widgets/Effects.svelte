<script lang="ts">
  import Lab from '../components/Lab.svelte'

  type Handler = 'sync' | 'async' | 'debug' | 'abort'
  const handlers: { id: Handler; label: string; note: string }[] = [
    { id: 'sync', label: 'sync (mock)', note: 'мгновенные ответы из словаря' },
    { id: 'async', label: 'async', note: 'тот же ответ, но с паузами 300 мс' },
    { id: 'debug', label: 'debug', note: 'печатает каждую операцию и возобновление' },
    { id: 'abort', label: 'abort', note: 'первая операция обрывает вычисление' },
  ]

  let handler = $state<Handler>('sync')
  let trace = $state<string[]>([])
  let result = $state('')
  let running = $state(false)
  let runId = 0

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

  async function run() {
    const my = ++runId
    running = true
    trace = []
    result = ''
    const push = (s: string) => {
      if (my === runId) trace = [...trace, s]
    }

    if (handler === 'abort') {
      push('вычисление: perform ask("имя пользователя")')
      push('handler: операция ask не обработана → вычисление прервано')
      result = '✗ прервано на ask'
      running = false
      return
    }

    const pause = handler === 'async' ? 300 : 0
    push('вычисление: perform ask("имя пользователя")')
    if (pause) {
      await sleep(pause)
      if (my !== runId) return
      push('  … 300 мс → ответ handler-а')
    }
    push(`handler ask → "ada"${handler === 'debug' ? '   (лог: спрашиваем имя, возобновляем с "ada")' : ''}`)

    push('вычисление: perform fetch("/users/ada")')
    if (pause) {
      await sleep(pause)
      if (my !== runId) return
      push('  … 300 мс → ответ handler-а')
    }
    push(`handler fetch → "5 байт"${handler === 'debug' ? '   (лог: GET /users/ada → 5 байт, возобновляем)' : ''}`)

    push('вычисление: perform log("готово для ada")')
    if (pause) {
      await sleep(pause)
      if (my !== runId) return
    }
    push('handler log → ()   побочный эффект, значение не нужно')

    result = 'Привет, ada! (5 байт)'
    if (my === runId) running = false
  }
</script>

<Lab title="Один код — разные обработчики эффектов">
  <div class="lab-row">
    {#each handlers as h}
      <button class="lab-btn" aria-pressed={handler === h.id} onclick={() => (handler = h.id)}>{h.label}</button>
    {/each}
  </div>
  <div class="lab-note">{handlers.find((h) => h.id === handler)?.note}</div>

  <pre class="term">function* greet() {'{'}
  const name = yield ask("имя пользователя")
  const data = yield fetch("/users/" + name)
  yield log("готово для " + name)
  return `Привет, ${'{'}name{'}'}! (${'{'}data{'}'})`
{'}'}</pre>

  <div class="lab-row">
    <button class="lab-btn lab-btn--go" onclick={run} disabled={running}>{running ? 'Идёт…' : 'Запустить с этим handler-ом'}</button>
    <button class="lab-btn" onclick={() => (trace = [])} disabled={running}>Очистить трассу</button>
  </div>

  {#if trace.length}
    <div class="lab-box">
      <div class="lab-box__label">Трасса</div>
      <div class="trace">
        {#each trace as row}
          <div class="trace__row"><span>{row}</span></div>
        {/each}
      </div>
    </div>
  {/if}

  {#if result}
    <div class="lab-out lab-out--ok"><strong>результат:</strong> {result}</div>
  {/if}
</Lab>
