<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let n = $state(3)
  let m = $state(2)
  let op = $state<'append' | 'wrong' | 'head'>('append')

  const verdict = $derived.by(() => {
    if (op === 'append') {
      return {
        ok: true,
        type: `Vec ${n} Int -> Vec ${m} Int -> Vec ${n + m} Int`,
        note: `append возвращает вектор длины ${n} + ${m} = ${n + m}. Сумма длин вычисляется на уровне типов.`,
      }
    }
    if (op === 'wrong') {
      return {
        ok: false,
        type: 'Vec n a -> Vec m a -> Vec n a',
        note:
          n === m
            ? `n = m = ${n}, поэтому проверка случайно проходит — но правило лжёт: для n ≠ m оно даёт неверный тип.`
            : `ошибка типов: заявлена длина ${n}, а при n = ${n}, m = ${m} получится ${n + m}. Сигнатура ${n} ≠ ${n + m}.`,
      }
    }
    return n === 0
      ? {
          ok: false,
          type: 'vhead : Vec (S k) a -> a',
          note: 'ошибка типов: Vec 0 не унифицируется с Vec (S k). Голова пустого вектора не выразима.',
        }
      : {
          ok: true,
          type: `Vec ${n} Int -> Int`,
          note: `Vec ${n} Int = Vec (S ${n - 1}) Int, значит vhead принимает его и возвращает Int.`,
        }
  })
</script>

<Lab title="Векторы с длиной в типе">
  <div class="lab-row">
    <span class="lab-label">n</span>
    {#each [0, 1, 2, 3, 5] as v}
      <button class="lab-btn" aria-pressed={n === v} onclick={() => (n = v)}>{v}</button>
    {/each}
  </div>
  <div class="lab-row">
    <span class="lab-label">m</span>
    {#each [0, 1, 2, 3, 5] as v}
      <button class="lab-btn" aria-pressed={m === v} onclick={() => (m = v)}>{v}</button>
    {/each}
  </div>
  <div class="lab-row">
    <span class="lab-label">Проверяем</span>
    <button class="lab-btn" aria-pressed={op === 'append'} onclick={() => (op = 'append')}>append : Vec n → Vec m → Vec (n + m)</button>
    <button class="lab-btn" aria-pressed={op === 'wrong'} onclick={() => (op = 'wrong')}>ложная подпись : Vec n → Vec m → Vec n</button>
    <button class="lab-btn" aria-pressed={op === 'head'} onclick={() => (op = 'head')}>vhead : Vec n a → a</button>
  </div>

  <div class="lab-out {verdict.ok ? 'lab-out--ok' : 'lab-out--bad'}">
    <strong>{verdict.ok ? 'тайпчекер: OK' : 'тайпчекер: ОТКАЗ'}</strong>
    {verdict.type}
    {verdict.note}
  </div>
</Lab>
