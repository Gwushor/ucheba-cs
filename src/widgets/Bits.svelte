<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let input = $state('0.1')
  const val = $derived(Number(input))
  const ok = $derived(input.trim() !== '' && Number.isFinite(val))
  const isInt = $derived(ok && Number.isInteger(val))

  function bits(u: number, width = 32): string {
    return (u >>> 0).toString(2).padStart(width, '0')
  }

  const f32bits = $derived.by(() => {
    if (!ok) return ''
    const b = new DataView(new ArrayBuffer(4))
    b.setFloat32(0, val)
    return bits(b.getUint32(0), 32)
  })

  const f64bits = $derived.by(() => {
    if (!ok) return ''
    const b = new DataView(new ArrayBuffer(8))
    b.setFloat64(0, val)
    return (b.getUint32(0) >>> 0).toString(2).padStart(32, '0') + (b.getUint32(4) >>> 0).toString(2).padStart(32, '0')
  })

  function exactDecimal(v: number): string {
    const buf = new DataView(new ArrayBuffer(8))
    buf.setFloat64(0, v)
    const hi = buf.getUint32(0)
    const lo = buf.getUint32(4)
    const sign = hi >>> 31
    const exp = (hi >>> 20) & 0x7ff
    const frac = BigInt(hi & 0xfffff) * 2n ** 32n + BigInt(lo)
    if (exp === 0 && frac === 0n) return sign ? '-0' : '0'
    let mant: bigint
    let e: number
    if (exp === 0) {
      mant = frac
      e = 1 - 1023 - 52
    } else {
      mant = (1n << 52n) + frac
      e = exp - 1023 - 52
    }
    const neg = sign ? '-' : ''
    if (e >= 0) return neg + (mant << BigInt(e)).toString()
    const digits = 40
    const q = (mant * 10n ** BigInt(digits)) / (1n << BigInt(-e))
    let s = q.toString().padStart(digits + 1, '0')
    s = s.slice(0, -digits) + '.' + s.slice(-digits)
    return neg + s.replace(/0+$/, '')
  }

  const i8raw = $derived.by(() => {
    if (!ok || !isInt) return null
    const m = ((val % 256) + 256) % 256
    const signed = m > 127 ? m - 256 : m
    return { m, signed, hex: '0x' + m.toString(16).toUpperCase().padStart(2, '0') }
  })

  const overflowNote = $derived.by(() => {
    if (!isInt || !i8raw) return ''
    return i8raw.signed !== val ? `int8 хранит только −128…127: ${val} превращается в ${i8raw.signed}` : ''
  })

  function plusOne() {
    if (ok && isInt) input = String(val + 1)
  }
  function minusOne() {
    if (ok && isInt) input = String(val - 1)
  }
  const presets = ['0.1', '0.2', '0.3', '127', '-1']
</script>

<Lab title="Биты: int8, hex и IEEE-754">
  <div class="lab-row">
    {#each presets as p}
      <button class="lab-btn" onclick={() => (input = p)}>{p}</button>
    {/each}
    <input class="lab-input" bind:value={input} spellcheck="false" aria-label="Число" />
    <button class="lab-btn" onclick={plusOne} disabled={!isInt}>+1</button>
    <button class="lab-btn" onclick={minusOne} disabled={!isInt}>−1</button>
  </div>

  {#if !ok}
    <div class="lab-out lab-out--bad">не число</div>
  {:else if isInt && i8raw}
    <div class="lab-split">
      <div class="lab-box">
        <div class="lab-box__label">int8 (8 бит, two's complement)</div>
        <div class="term">{i8raw.m.toString(2).padStart(8, '0')}
{i8raw.hex}
как signed: {i8raw.signed}</div>
      </div>
      <div class="lab-box">
        <div class="lab-box__label">int32 (two's complement)</div>
        <div class="term">0x{(val >>> 0).toString(16).toUpperCase().padStart(8, '0')}
{bits(val, 32)}</div>
      </div>
    </div>
    {#if overflowNote}
      <div class="lab-out lab-out--bad"><strong>переполнение:</strong> {overflowNote}</div>
    {/if}
  {/if}

  {#if ok}
    <div class="lab-box">
      <div class="lab-box__label">float64: знак | экспонента (11) | мантисса (52)</div>
      <div class="term"><span style="color:var(--hot-text)">{f64bits.slice(0, 1)}</span> <span style="color:var(--A)">{f64bits.slice(1, 12)}</span> {f64bits.slice(12)}
float32: <span style="color:var(--hot-text)">{f32bits.slice(0, 1)}</span> <span style="color:var(--A)">{f32bits.slice(1, 9)}</span> {f32bits.slice(9)}
точно хранится как: {exactDecimal(val).slice(0, 70)}{exactDecimal(val).length > 70 ? '…' : ''}
печатается как: {String(val)}</div>
    </div>
  {/if}
</Lab>
