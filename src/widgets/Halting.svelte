<script lang="ts">
  import Lab from '../components/Lab.svelte'

  const steps = [
    'Пронумеруем все программы: P₁, P₂, P₃, … и все входы: 1, 2, 3, …',
    'Пусть H(i, j) = 1, если программа Pᵢ останавливается на входе j, иначе H(i, j) = 0. Допустим, H вычисляет некоторая программа.',
    'Построим D(i): если H(i, i) = 1 — зациклиться; если H(i, i) = 0 — остановиться.',
    'D — тоже программа, значит у неё есть номер d.',
    'Смотрим на клетку H(d, d): если 1, то D(d) должна зациклиться — противоречие с 1. Если 0, то D(d) останавливается — противоречие с 0.',
    'H не существует: алгоритма, решающего проблему останова для всех программ и входов, нет.',
  ]

  let s = $state(0)
  const cells = [
    [1, 0, 1, 0],
    [0, 1, 1, 1],
    [1, 0, 0, 1],
    [0, 1, 0, 1],
  ]
</script>

<Lab title="Проблема останова: диагонализация">
  <div class="lab-row">
    <button class="lab-btn" onclick={() => (s = Math.max(0, s - 1))} disabled={s === 0}>← Назад</button>
    <button class="lab-btn lab-btn--go" onclick={() => (s = Math.min(steps.length - 1, s + 1))} disabled={s === steps.length - 1}>Следующий шаг →</button>
    <button class="lab-btn" onclick={() => (s = 0)}>Сначала</button>
  </div>

  <div class="lab-out">
    {#each steps as step, i}
      <div style="opacity:{i <= s ? 1 : 0.45};margin:4px 0">
        {i === s ? '▸ ' : '  '}{i + 1}. {step}
      </div>
    {/each}
  </div>

  <div class="lab-box">
    <div class="lab-box__label">Таблица H (строки — программы, столбцы — входы)</div>
    <div class="lab-grid" style="grid-template-columns: 44px repeat(4, 40px);max-width:240px">
      <span></span>
      {#each ['1', '2', '3', '4'] as j}
        <span class="lab-cell" style="border:0;background:none">{j}</span>
      {/each}
      {#each cells as row, i}
        <span class="lab-cell" style="border:0;background:none">P{i + 1}</span>
        {#each row as v, j}
          <span
            class="lab-cell"
            style={i === j && s >= 4 ? 'background:var(--D);color:#000;font-weight:700' : i === j && s >= 1 ? 'background:var(--B);color:#000' : ''}
            >{v}</span
          >
        {/each}
      {/each}
    </div>
    {#if s >= 4}
      <div class="lab-note" style="margin-top:8px">Диагональ — клетки H(i, i). Программа D смотрит в свою собственную диагональную клетку H(d, d) и делает противоположное: на 1 — зацикливается, на 0 — останавливается. Любое значение в этой клетке ведёт к противоречию.</div>
    {/if}
  </div>
</Lab>
