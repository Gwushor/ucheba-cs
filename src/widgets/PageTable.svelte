<script lang="ts">
  import Lab from '../components/Lab.svelte'

  const PAGE = 4096
  const pageTable = [
    { valid: true, frame: 5 },
    { valid: true, frame: 2 },
    { valid: false, frame: 0 },
    { valid: true, frame: 9 },
  ]

  let tlb = $state<{ vpn: number; frame: number }[]>([])
  let input = $state('0x1234')
  let lines = $state<string[]>([])
  let physical = $state<string | null>(null)
  let fault = $state(false)
  let errors = $state('')
  let TlB = tlb

  function translate() {
    errors = ''
    physical = null
    fault = false
    lines = []
    let va = NaN
    try {
      const s = input.trim()
      va = s.startsWith('0x') || s.startsWith('0X') ? parseInt(s.slice(2), 16) : Number(s)
    } catch {}
    if (!Number.isFinite(va) || va < 0 || va > 0x3fff) {
      errors = 'адрес должен быть 14-битным: 0x0000…0x3FFF'
      return
    }
    const vpn = va >> 12
    const offset = va & 0xfff
    lines = [...lines, `VA = 0x${va.toString(16).toUpperCase().padStart(4, '0')} → VPN = ${vpn}, offset = 0x${offset.toString(16).toUpperCase().padStart(3, '0')}`]

    const hit = tlb.find((e) => e.vpn === vpn)
    if (hit) {
      lines = [...lines, `TLB: попадание (VPN ${vpn} → кадр ${hit.frame})`]
      const pa = hit.frame * PAGE + offset
      physical = `0x${pa.toString(16).toUpperCase().padStart(5, '0')}`
      lines = [...lines, `PA = кадр ${hit.frame} × 4096 + 0x${offset.toString(16).toUpperCase()} = ${physical}`]
      return
    }
    lines = [...lines, 'TLB: промах → идём в таблицу страниц']

    const pte = pageTable[vpn]
    if (!pte.valid) {
      fault = true
      lines = [...lines, `PTE[${vpn}]: valid = 0 → page fault, страница не отображена`]
      return
    }
    lines = [...lines, `PTE[${vpn}]: valid = 1, кадр = ${pte.frame}`]
    const pa = pte.frame * PAGE + offset
    physical = `0x${pa.toString(16).toUpperCase().padStart(5, '0')}`
    lines = [...lines, `PA = кадр ${pte.frame} × 4096 + 0x${offset.toString(16).toUpperCase()} = ${physical}`]
    tlb = [{ vpn, frame: pte.frame }, ...tlb.filter((e) => e.vpn !== vpn)].slice(0, 2)
    lines = [...lines, `TLB обновлена: добавили VPN ${vpn} → кадр ${pte.frame}`]
  }

  function clearTlb() {
    tlb = []
    lines = []
    physical = null
    fault = false
  }

  const presets = ['0x1234', '0x2ABC', '0x3F00']
  void TlB
</script>

<Lab title="Виртуальная память: VPN, TLB, таблица страниц">
  <div class="lab-row">
    {#each presets as p}
      <button class="lab-btn" onclick={() => (input = p)}>{p}</button>
    {/each}
    <input class="lab-input" bind:value={input} spellcheck="false" aria-label="Виртуальный адрес" />
    <button class="lab-btn lab-btn--go" onclick={translate}>Перевести</button>
    <button class="lab-btn lab-btn--warn" onclick={clearTlb}>Сбросить TLB</button>
  </div>

  {#if errors}
    <div class="lab-out lab-out--bad">{errors}</div>
  {/if}

  <div class="lab-split">
    <div class="lab-box">
      <div class="lab-box__label">Таблица страниц</div>
      <table class="table" style="font-size:12px">
        <thead><tr><th>VPN</th><th>valid</th><th>кадр</th></tr></thead>
        <tbody>
          {#each pageTable as p, i}
            <tr><td>{i}</td><td>{p.valid ? '1' : '0'}</td><td>{p.valid ? p.frame : '—'}</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="lab-box">
      <div class="lab-box__label">TLB (2 записи, LRU)</div>
      {#if tlb.length === 0}
        <span class="lab-note">пусто</span>
      {:else}
        <div class="chiprow">
          {#each tlb as e}
            <span class="pill">VPN {e.vpn} → кадр {e.frame}</span>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  {#if lines.length}
    <div class="lab-box">
      <div class="lab-box__label">Шаги трансляции</div>
      <div class="trace">
        {#each lines as l, i}
          <div class="trace__row" class:trace__row--now={i === lines.length - 1}><span class="trace__n">{i + 1}</span><span>{l}</span></div>
        {/each}
      </div>
    </div>
  {/if}

  {#if physical && !fault}
    <div class="lab-out lab-out--ok"><strong>физический адрес:</strong> {physical}</div>
  {:else if fault}
    <div class="lab-out lab-out--bad"><strong>page fault:</strong> страница не отображена; ОС загрузит её с диска и повторит инструкцию</div>
  {/if}
</Lab>
