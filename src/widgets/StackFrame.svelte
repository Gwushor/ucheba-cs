<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let text = $state('hello')

  const bytes = $derived.by(() => {
    const enc = new TextEncoder().encode(text)
    const out = new Array(24).fill(0)
    const n = Math.min(enc.length, 24)
    for (let i = 0; i < n; i++) out[i] = enc[i]
    return { arr: out, len: enc.length }
  })

  const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, '0')
  const ch = (b: number) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')

  const retAddr = $derived.by(() => {
    const a = bytes.arr.slice(16, 24)
    return a.map(hex).reverse().join('')
  })
  const overflow = $derived(bytes.len > 8)
  const retHit = $derived(bytes.len > 16)
</script>

<Lab title="Кадр стека и переполнение буфера">
  <div class="lab-row">
    <span class="lab-label">Ввод в буфер[8]</span>
    <input class="lab-input" bind:value={text} spellcheck="false" aria-label="Строка" maxlength="24" />
    <button class="lab-btn lab-btn--warn" onclick={() => (text = 'AAAAAAAAAAAAAAAAAAAAAAAA')}>AAAA… (24)</button>
    <button class="lab-btn" onclick={() => (text = 'hello')}>hello</button>
  </div>

  <div class="lab-out">
    <div class="mono" style="font-size:11px;color:var(--ink-3)">высокие адреса ↑ (стек растёт вниз)</div>
    <div style="margin:8px 0 4px;font-size:12px">адрес возврата (8 байт) — {retHit ? 'ПЕРЕЗАПИСАН' : 'цел'}</div>
    <div class="stackcells">
      {#each bytes.arr.slice(16, 24) as b, i}
        <span class="stackcell" class:stackcell--top={retHit}>{hex(b)}<span style="font-size:10px;margin-left:4px">{ch(b)}</span></span>
      {/each}
    </div>
    <div style="margin:8px 0 4px;font-size:12px">сохранённый rbp (8 байт) — {bytes.len > 8 && bytes.len <= 16 ? 'ПЕРЕЗАПИСАН' : bytes.len > 16 ? 'перезаписан' : 'цел'}</div>
    <div class="stackcells">
      {#each bytes.arr.slice(8, 16) as b}
        <span class="stackcell">{hex(b)}<span style="font-size:10px;margin-left:4px">{ch(b)}</span></span>
      {/each}
    </div>
    <div style="margin:8px 0 4px;font-size:12px">буфер (8 байт) — записано {bytes.len} {bytes.len === 1 ? 'байт' : 'байт'}</div>
    <div class="stackcells">
      {#each bytes.arr.slice(0, 8) as b}
        <span class="stackcell">{hex(b)}<span style="font-size:10px;margin-left:4px">{ch(b)}</span></span>
      {/each}
    </div>
    <div class="mono" style="font-size:11px;color:var(--ink-3);margin-top:6px">низкие адреса ↓</div>
  </div>

  {#if retHit}
    <div class="lab-out lab-out--bad">переполнение: адрес возврата перезаписан байтами 0x{retAddr}; при возврате из функции поток управления уйдёт по этому адресу</div>
  {:else if overflow}
    <div class="lab-out lab-out--bad">переполнение: строка длиннее 8 байт залила сохранённый rbp</div>
  {:else}
    <div class="lab-out lab-out--ok">строка помещается в буфер, кадр цел</div>
  {/if}
</Lab>
