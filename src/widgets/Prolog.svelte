<script lang="ts">
  import Lab from '../components/Lab.svelte'
  import { QUERIES, runQuery, type Solution } from '../lib/prolog'

  let query = $state(QUERIES[0])
  let result = $state.raw<ReturnType<typeof runQuery> | null>(null)
  let sel = $state(0)

  function ask(q: string) {
    query = q
    result = runQuery(q)
    sel = 0
  }

  ask(QUERIES[0])
</script>

<Lab title="Prolog: унификация, резолюция, бэктрекинг">
  <div class="lab-row">
    {#each QUERIES as q}
      <button class="lab-btn" aria-pressed={query === q} onclick={() => ask(q)}>{q} ?</button>
    {/each}
  </div>
  <div class="lab-row">
    <input class="lab-input" bind:value={query} spellcheck="false" aria-label="Запрос Prolog" />
    <button class="lab-btn lab-btn--go" onclick={() => ask(query)}>Найти ответы</button>
  </div>

  {#if result?.error}
    <div class="lab-out lab-out--bad">{result.error}</div>
  {:else if result}
    <div class="lab-box">
      <div class="lab-box__label">Ответы ({result.solutions.length})</div>
      {#if result.solutions.length === 0}
        <span class="lab-note">ложь: ни одно правило не подошло</span>
      {:else}
        <div class="chiprow">
          {#each result.solutions as s, i}
            <button class="lab-btn" aria-pressed={sel === i} onclick={() => (sel = i)}>{s.answer}</button>
          {/each}
        </div>
      {/if}
    </div>

    {#if result.solutions[sel]}
      <div class="lab-box">
        <div class="lab-box__label">Трасса резолюции для «{result.solutions[sel].answer}»</div>
        <div class="trace">
          {#each (result.solutions[sel] as Solution).trace as line}
            <div class="trace__row"><span>{line}</span></div>
          {/each}
        </div>
      </div>
    {/if}
  {/if}
</Lab>
