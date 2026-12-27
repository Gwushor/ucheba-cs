<script lang="ts">
  import Lab from '../components/Lab.svelte'

  type Row = { type: string; prop: string; term: string; proof: string }

  const rows: Row[] = [
    { type: 'A → B → A', prop: 'A ⇒ B ⇒ A', term: 'λa. λb. a', proof: 'посылка A годится при любом B' },
    { type: 'A × B → A', prop: 'A ∧ B ⇒ A', term: 'λ(a, b). a', proof: 'из пары берём первую компоненту' },
    { type: 'A + B', prop: 'A ∨ B', term: 'inl a | inr b', proof: 'доказательство дизъюнкции = выбор одного из двух' },
    { type: 'A → False', prop: '¬A', term: 'λa. abort', proof: 'отрицание = функция из A в пустой тип' },
    { type: '∀ x : X. P(x)', prop: '∀ x : X. P(x)', term: 'λx. t', proof: 'зависимая функция = доказательство для всех x' },
  ]

  let showProp = $state(false)
  let sel = $state(0)
  const cur = $derived(rows[sel])
</script>

<Lab title="Curry–Howard: тип ↔ утверждение">
  <div class="lab-row">
    <button class="lab-btn" aria-pressed={!showProp} onclick={() => (showProp = false)}>Показать типы</button>
    <button class="lab-btn" aria-pressed={showProp} onclick={() => (showProp = true)}>Показать утверждения</button>
  </div>

  <div class="lab-split">
    <div class="lab-box" style="display:flex;flex-direction:column;gap:6px">
      {#each rows as r, i}
        <button class="lab-btn" aria-pressed={sel === i} onclick={() => (sel = i)}>
          {showProp ? r.prop : r.type}
        </button>
      {/each}
    </div>
    <div class="lab-box">
      <div class="lab-box__label">{showProp ? 'Утверждение' : 'Тип'}</div>
      <div class="term" style="margin-bottom:8px">{showProp ? cur.prop : cur.type}</div>
      <div class="lab-box__label">Терм-доказательство</div>
      <div class="term" style="margin-bottom:8px">{cur.term}</div>
      <div class="lab-box__label">Почему это доказательство</div>
      <div class="lab-note">{cur.proof}</div>
    </div>
  </div>
</Lab>
