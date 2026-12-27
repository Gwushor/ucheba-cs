<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let x = $state(0)
  let tA = $state(0)
  let tB = $state(0)
  let pcA = $state(0)
  let pcB = $state(0)
  let log = $state<string[]>([])
  let mutex = $state(false)
  let owner = $state<'A' | 'B' | null>(null)
  let blockedMsg = $state('')

  const lines = ['t = x', 't = t + 1', 'x = t']

  function busy(me: 'A' | 'B'): boolean {
    return mutex && owner !== null && owner !== me
  }

  function step(me: 'A' | 'B') {
    blockedMsg = ''
    const pc = me === 'A' ? pcA : pcB
    if (pc >= 3) return
    if (busy(me)) {
      blockedMsg = `${me} ждёт: мьютекс держит ${owner}`
      return
    }
    if (mutex && owner === null) owner = me

    const t = me === 'A' ? tA : tB
    if (pc === 0) {
      const v = x
      if (me === 'A') tA = v
      else tB = v
      log = [...log, `${me}1: t${me} ← x = ${v}`]
      if (me === 'A') pcA = 1
      else pcB = 1
    } else if (pc === 1) {
      const v = t + 1
      if (me === 'A') tA = v
      else tB = v
      log = [...log, `${me}2: t${me} ← t${me} + 1 = ${v}`]
      if (me === 'A') pcA = 2
      else pcB = 2
    } else {
      if (me === 'A') {
        x = t
        pcA = 3
      } else {
        x = t
        pcB = 3
      }
      log = [...log, `${me}3: x ← t${me} = ${t}`]
      if (mutex && owner === me) owner = null
    }
  }

  function reset() {
    x = 0
    tA = 0
    tB = 0
    pcA = 0
    pcB = 0
    log = []
    owner = null
    blockedMsg = ''
  }

  function badSchedule() {
    reset()
    const order: ('A' | 'B')[] = ['A', 'B', 'A', 'B', 'A', 'B']
    for (const th of order) step(th)
  }

  function goodSchedule() {
    reset()
    for (const th of ['A', 'A', 'A', 'B', 'B', 'B'] as ('A' | 'B')[]) step(th)
  }

  const done = $derived(pcA >= 3 && pcB >= 3)
  const verdict = $derived(done ? (x === 2 ? 'ok' : 'lost') : '')

  function toggleMutex() {
    reset()
  }
</script>

<Lab title="Два потока, чередование и потерянное обновление">
  <pre class="term">поток A:  t = x;  t = t + 1;  x = t;
поток B:  t = x;  t = t + 1;  x = t;   // оба увеличивают x на 1, старт x = 0</pre>

  <div class="lab-row">
    <button class="lab-btn lab-btn--go" onclick={() => step('A')} disabled={pcA >= 3}>Шаг A · {lines[pcA] ?? 'готово'}</button>
    <button class="lab-btn lab-btn--go" onclick={() => step('B')} disabled={pcB >= 3}>Шаг B · {lines[pcB] ?? 'готово'}</button>
    <button class="lab-btn lab-btn--warn" onclick={badSchedule}>Плохое расписание</button>
    <button class="lab-btn" onclick={goodSchedule}>По очереди</button>
    <button class="lab-btn" onclick={reset}>Сброс</button>
  </div>
  <label class="lab-row" style="cursor:pointer">
    <input type="checkbox" bind:checked={mutex} onchange={toggleMutex} />
    <span class="lab-note">мьютекс вокруг t = x; t = t + 1; x = t</span>
  </label>

  {#if blockedMsg}
    <div class="lab-out lab-out--info">{blockedMsg}</div>
  {/if}

  <div class="lab-split">
    <div class="lab-box">
      <div class="lab-box__label">Поток A: pc = {pcA}</div>
      <div class="term">tA = {tA}
{lines.map((l, i) => (i === pcA ? '▸ ' : '  ') + l).join('\n')}</div>
    </div>
    <div class="lab-box">
      <div class="lab-box__label">Поток B: pc = {pcB}</div>
      <div class="term">tB = {tB}
{lines.map((l, i) => (i === pcB ? '▸ ' : '  ') + l).join('\n')}</div>
    </div>
    <div class="lab-box">
      <div class="lab-box__label">Общая память</div>
      <div class="term" style="font-size:22px">x = {x}</div>
      {#if owner}<span class="pill pill--hot">мьютекс у {owner}</span>{/if}
    </div>
  </div>

  {#if log.length}
    <div class="lab-box">
      <div class="lab-box__label">Трасса шагов</div>
      <div class="trace">
        {#each log as row, i}
          <div class="trace__row" class:trace__row--now={i === log.length - 1}><span class="trace__n">{i + 1}</span><span>{row}</span></div>
        {/each}
      </div>
    </div>
  {/if}

  {#if done}
    {#if verdict === 'ok'}
      <div class="lab-out lab-out--ok"><strong>итог:</strong> x = {x} — оба приращения на месте</div>
    {:else}
      <div class="lab-out lab-out--bad"><strong>итог:</strong> x = {x} вместо 2 — потерянное обновление: один поток записал поверх другого</div>
    {/if}
  {/if}
</Lab>
