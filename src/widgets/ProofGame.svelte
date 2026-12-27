<script lang="ts">
  import Lab from '../components/Lab.svelte'
  import {
    THEOREMS,
    initProof,
    applyTactic,
    showF,
    eqF,
    type ProofState,
    type Tactic,
  } from '../lib/proof'

  let thm = $state(0)
  let state = $state<ProofState>(initProof(THEOREMS[0].formula))
  let snaps = $state<ProofState[]>([])

  const top = $derived(state.goals[state.goals.length - 1])

  function pick(i: number) {
    thm = i
    state = initProof(THEOREMS[i].formula)
    snaps = []
  }

  function act(tac: Tactic) {
    if (state.done) return
    snaps = [...snaps, state]
    state = applyTactic(state, tac)
  }

  function undo() {
    const prev = snaps[snaps.length - 1]
    if (!prev) return
    state = prev
    snaps = snaps.slice(0, -1)
  }
</script>

<Lab title="Мини-прувер: цели, гипотезы, тактики">
  <div class="lab-row">
    {#each THEOREMS as t, i}
      <button class="lab-btn" aria-pressed={thm === i} onclick={() => pick(i)}>{t.label}</button>
    {/each}
  </div>

  {#if state.done}
    <div class="lab-out lab-out--ok">
      <strong>доказано ✓</strong> — {state.history.length} шагов: {state.history.join(' · ')}
    </div>
  {:else if top}
    <div class="lab-row">
      <span class="pill pill--info">цель {state.goals.length - (state.goals.length - 1)} из {state.goals.length}</span>
      <span class="lab-label">осталось целей: {state.goals.length}</span>
    </div>

    <div class="lab-box">
      <div class="lab-box__label">Гипотезы</div>
      {#if top.hyps.length === 0}
        <span class="lab-note">контекст пуст</span>
      {:else}
        <div style="display:flex;flex-direction:column;gap:6px">
          {#each top.hyps as h}
            <div class="lab-row">
              <span class="pill"><strong>{h.name}</strong> : {showF(h.f)}</span>
              <button
                class="lab-btn"
                disabled={!eqF(h.f, top.goal)}
                onclick={() => act({ kind: 'exact', hyp: h.name })}>exact</button
              >
              <button
                class="lab-btn"
                disabled={!(h.f.k === 'imp' && eqF(h.f.b, top.goal))}
                onclick={() => act({ kind: 'apply', hyp: h.name })}>apply</button
              >
              <button
                class="lab-btn"
                disabled={!(h.f.k === 'and' || h.f.k === 'or' || h.f.k === 'false')}
                onclick={() => act({ kind: 'destruct', hyp: h.name })}>разобрать</button
              >
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <div class="lab-box">
      <div class="lab-box__label">Цель</div>
      <div class="term" style="font-size:18px">⊢ {showF(top.goal)}</div>
    </div>

    <div class="lab-row">
      <button class="lab-btn" disabled={top.goal.k !== 'imp'} onclick={() => act({ kind: 'intro' })}>intro</button>
      <button class="lab-btn" onclick={() => act({ kind: 'assumption' })}>assumption</button>
      <button class="lab-btn" disabled={top.goal.k !== 'and'} onclick={() => act({ kind: 'split' })}>split</button>
      <button class="lab-btn" disabled={top.goal.k !== 'or'} onclick={() => act({ kind: 'left' })}>left</button>
      <button class="lab-btn" disabled={top.goal.k !== 'or'} onclick={() => act({ kind: 'right' })}>right</button>
      <button class="lab-btn" onclick={undo} disabled={!snaps.length}>Отменить</button>
    </div>
  {/if}

  {#if state.error}
    <div class="lab-out lab-out--bad">{state.error}</div>
  {/if}

  {#if state.history.length && !state.done}
    <div class="lab-box">
      <div class="lab-box__label">Сделано</div>
      <div class="trace">
        {#each state.history as h, i}
          <div class="trace__row"><span class="trace__n">{i + 1}</span><span>{h}</span></div>
        {/each}
      </div>
    </div>
  {/if}
</Lab>
