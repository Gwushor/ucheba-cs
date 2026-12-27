export type S = { k: 'atom'; name: string } | { k: 'app'; f: S; a: S }

export class SkiError extends Error {}

function tokenize(src: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (c === '(' || c === ')') {
      out.push(c)
      i++
      continue
    }
    const m = /^[A-Za-z][A-Za-z0-9_]*/.exec(src.slice(i))
    if (m) {
      out.push(m[0])
      i += m[0].length
      continue
    }
    throw new SkiError(`непонятный символ «${c}»`)
  }
  return out
}

export function parseSki(src: string): S {
  const toks = tokenize(src)
  let pos = 0
  const peek = () => toks[pos]
  const next = () => {
    const t = toks[pos++]
    if (t === undefined) throw new SkiError('неожиданный конец выражения')
    return t
  }
  function atom(): S {
    const t = peek()
    if (t === '(') {
      next()
      const inner = term()
      if (next() !== ')') throw new SkiError('не хватает «)»')
      return inner
    }
    if (t === undefined || t === ')') throw new SkiError('ожидался комбинатор или переменная')
    if (!/^[A-Za-z]/.test(t)) throw new SkiError(`ожидался комбинатор или переменная, получено «${t}»`)
    next()
    return { k: 'atom', name: t }
  }
  function term(): S {
    let f = atom()
    while (peek() !== undefined && peek() !== ')') {
      f = { k: 'app', f, a: atom() }
    }
    return f
  }
  const t = term()
  if (pos < toks.length) throw new SkiError(`лишний токен «${toks[pos]}»`)
  return t
}

function spine(t: S): { head: string; args: S[] } {
  const args: S[] = []
  let cur: S = t
  while (cur.k === 'app') {
    args.unshift(cur.a)
    cur = cur.f
  }
  return { head: cur.k === 'atom' ? cur.name : '?', args }
}

function apply(base: S, args: S[]): S {
  let t = base
  for (const a of args) t = { k: 'app', f: t, a }
  return t
}

export function showSki(t: S, prec = 0): string {
  if (t.k === 'atom') return t.name
  const s = `${showSki(t.f, 1)} ${showSki(t.a, 2)}`
  return prec >= 2 ? `(${s})` : s
}

export function skiStep(t: S): { term: S; rule: string } | null {
  const { head, args } = spine(t)
  if (head === 'I' && args.length >= 1) {
    return { term: apply(args[0], args.slice(1)), rule: 'I x → x' }
  }
  if (head === 'K' && args.length >= 2) {
    return { term: apply(args[0], args.slice(2)), rule: 'K x y → x' }
  }
  if (head === 'S' && args.length >= 3) {
    const c = args[2]
    const first = apply(args[0], [c])
    const second = apply(args[1], [c])
    const rest = apply({ k: 'app', f: first, a: second }, args.slice(3))
    return { term: rest, rule: 'S x y z → x z (y z)' }
  }
  // reduce inside arguments, left to right
  let base: S = { k: 'atom', name: head }
  for (let i = 0; i < args.length; i++) {
    const r = skiStep(args[i])
    if (r) {
      const newArgs = args.slice()
      newArgs[i] = r.term
      return { term: apply(base, newArgs), rule: r.rule }
    }
  }
  return null
}
