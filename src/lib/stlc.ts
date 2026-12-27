export type Ty =
  | { k: 'Nat' }
  | { k: 'Bool' }
  | { k: 'Arrow'; a: Ty; b: Ty }

export type Term =
  | { k: 'true' }
  | { k: 'false' }
  | { k: 'num'; n: number }
  | { k: 'var'; x: string }
  | { k: 'succ'; t: Term }
  | { k: 'pred'; t: Term }
  | { k: 'iszero'; t: Term }
  | { k: 'if'; c: Term; a: Term; b: Term }
  | { k: 'lam'; x: string; ty: Ty; body: Term }
  | { k: 'app'; f: Term; a: Term }

export class SyntaxError extends Error {}

const NAT: Ty = { k: 'Nat' }
const BOOL: Ty = { k: 'Bool' }

export function tyEq(a: Ty, b: Ty): boolean {
  if (a.k !== b.k) return false
  if (a.k === 'Arrow' && b.k === 'Arrow') return tyEq(a.a, b.a) && tyEq(a.b, b.b)
  return true
}

export function showTy(t: Ty): string {
  if (t.k === 'Nat') return 'Nat'
  if (t.k === 'Bool') return 'Bool'
  const left = t.a.k === 'Arrow' ? `(${showTy(t.a)})` : showTy(t.a)
  return `${left} -> ${showTy(t.b)}`
}

function tokenize(src: string): string[] {
  const tokens: string[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (src.startsWith('->', i)) {
      tokens.push('->')
      i += 2
      continue
    }
    if ('\\λ.:()'.includes(c)) {
      tokens.push(c === 'λ' ? '\\' : c)
      i++
      continue
    }
    const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))
    if (m) {
      tokens.push(m[0])
      i += m[0].length
      continue
    }
    const d = /^\d+/.exec(src.slice(i))
    if (d) {
      tokens.push(d[0])
      i += d[0].length
      continue
    }
    throw new SyntaxError(`непонятный символ «${c}» на позиции ${i + 1}`)
  }
  return tokens
}

class Parser {
  toks: string[]
  pos = 0
  constructor(src: string) {
    this.toks = tokenize(src)
  }
  peek(): string | undefined {
    return this.toks[this.pos]
  }
  next(): string {
    const t = this.toks[this.pos++]
    if (t === undefined) throw new SyntaxError('неожиданный конец терма')
    return t
  }
  expect(tok: string) {
    const got = this.next()
    if (got !== tok) throw new SyntaxError(`ожидался «${tok}», получен «${got}»`)
  }
  parseTerm(): Term {
    const p = this.peek()
    if (p === 'if') return this.parseIf()
    if (p === '\\') return this.parseLam()
    return this.parseApp()
  }
  parseIf(): Term {
    this.expect('if')
    const c = this.parseTerm()
    this.expect('then')
    const a = this.parseTerm()
    this.expect('else')
    const b = this.parseTerm()
    return { k: 'if', c, a, b }
  }
  parseLam(): Term {
    this.expect('\\')
    const x = this.next()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(x)) throw new SyntaxError(`после \\ нужна переменная, получено «${x}»`)
    this.expect(':')
    const ty = this.parseType()
    this.expect('.')
    const body = this.parseTerm()
    return { k: 'lam', x, ty, body }
  }
  atomStart(t: string | undefined): boolean {
    if (!t) return false
    if (t === '(' || t === '\\') return true
    if (t === 'then' || t === 'else' || t === 'if') return false
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(t) || /^\d+$/.test(t)
  }
  parseApp(): Term {
    let f = this.parseAtom()
    while (this.atomStart(this.peek())) {
      const a = this.parseAtom()
      f = { k: 'app', f, a }
    }
    return f
  }
  parseAtom(): Term {
    const t = this.peek()
    if (t === '(') {
      this.next()
      const inner = this.parseTerm()
      this.expect(')')
      return inner
    }
    if (t === '\\') return this.parseLam()
    const tok = this.next()
    if (tok === 'true') return { k: 'true' }
    if (tok === 'false') return { k: 'false' }
    if (tok === 'succ') return { k: 'succ', t: this.parseAtom() }
    if (tok === 'pred') return { k: 'pred', t: this.parseAtom() }
    if (tok === 'iszero') return { k: 'iszero', t: this.parseAtom() }
    if (/^\d+$/.test(tok)) return { k: 'num', n: Number(tok) }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok)) return { k: 'var', x: tok }
    throw new SyntaxError(`неожиданный токен «${tok}»`)
  }
  parseType(): Ty {
    const a = this.parseTypeAtom()
    if (this.peek() === '->') {
      this.next()
      const b = this.parseType()
      return { k: 'Arrow', a, b }
    }
    return a
  }
  parseTypeAtom(): Ty {
    const t = this.next()
    if (t === '(') {
      const inner = this.parseType()
      this.expect(')')
      return inner
    }
    if (t === 'Nat') return NAT
    if (t === 'Bool') return BOOL
    throw new SyntaxError(`неизвестный тип «${t}» (в языке только Nat и Bool)`)
  }
}

export function parse(input: string): Term {
  const p = new Parser(input)
  const t = p.parseTerm()
  if (p.pos < p.toks.length) throw new SyntaxError(`лишний токен «${p.peek()}» в конце`)
  return t
}

export function infer(t: Term, ctx: Map<string, Ty> = new Map()): Ty {
  switch (t.k) {
    case 'true':
    case 'false':
      return BOOL
    case 'num':
      return NAT
    case 'var': {
      const ty = ctx.get(t.x)
      if (!ty) throw new SyntaxError(`переменная «${t.x}» не связана`)
      return ty
    }
    case 'succ':
    case 'pred': {
      const ty = infer(t.t, ctx)
      if (ty.k !== 'Nat') throw new SyntaxError(`succ/pred ждёт Nat, а получил ${showTy(ty)}`)
      return NAT
    }
    case 'iszero': {
      const ty = infer(t.t, ctx)
      if (ty.k !== 'Nat') throw new SyntaxError(`iszero ждёт Nat, а получил ${showTy(ty)}`)
      return BOOL
    }
    case 'if': {
      const tc = infer(t.c, ctx)
      if (tc.k !== 'Bool') throw new SyntaxError(`условие if должно иметь тип Bool, а имеет ${showTy(tc)}`)
      const ta = infer(t.a, ctx)
      const tb = infer(t.b, ctx)
      if (!tyEq(ta, tb)) throw new SyntaxError(`ветви if разных типов: ${showTy(ta)} и ${showTy(tb)}`)
      return ta
    }
    case 'lam': {
      const copy = new Map(ctx)
      copy.set(t.x, t.ty)
      const bodyTy = infer(t.body, copy)
      return { k: 'Arrow', a: t.ty, b: bodyTy }
    }
    case 'app': {
      const tf = infer(t.f, ctx)
      if (tf.k !== 'Arrow') throw new SyntaxError(`применение не к функции: выражение типа ${showTy(tf)}`)
      const ta = infer(t.a, ctx)
      if (!tyEq(ta, tf.a))
        throw new SyntaxError(`несовместимый аргумент: функция ждёт ${showTy(tf.a)}, а получила ${showTy(ta)}`)
      return tf.b
    }
  }
}

export function showTerm(t: Term, prec = 0): string {
  switch (t.k) {
    case 'true':
      return 'true'
    case 'false':
      return 'false'
    case 'num':
      return String(t.n)
    case 'var':
      return t.x
    case 'succ':
      return `succ ${showTerm(t.t, 2)}`
    case 'pred':
      return `pred ${showTerm(t.t, 2)}`
    case 'iszero':
      return `iszero ${showTerm(t.t, 2)}`
    case 'app': {
      const s = `${showTerm(t.f, 1)} ${showTerm(t.a, 2)}`
      return prec >= 2 ? `(${s})` : s
    }
    case 'if': {
      const s = `if ${showTerm(t.c)} then ${showTerm(t.a)} else ${showTerm(t.b)}`
      return prec > 0 ? `(${s})` : s
    }
    case 'lam': {
      const s = `λ${t.x}:${showTy(t.ty)}. ${showTerm(t.body)}`
      return prec > 0 ? `(${s})` : s
    }
  }
}

export function isValue(t: Term): boolean {
  return t.k === 'true' || t.k === 'false' || t.k === 'num' || t.k === 'lam'
}

export function freeVars(t: Term): Set<string> {
  const out = new Set<string>()
  const go = (n: Term) => {
    switch (n.k) {
      case 'var':
        out.add(n.x)
        break
      case 'succ':
      case 'pred':
      case 'iszero':
        go(n.t)
        break
      case 'if':
        go(n.c)
        go(n.a)
        go(n.b)
        break
      case 'app':
        go(n.f)
        go(n.a)
        break
      case 'lam':
        go(n.body)
        out.delete(n.x)
        break
    }
  }
  go(t)
  return out
}

let freshId = 0

function subst(t: Term, x: string, v: Term): Term {
  switch (t.k) {
    case 'var':
      return t.x === x ? v : t
    case 'succ':
      return { k: 'succ', t: subst(t.t, x, v) }
    case 'pred':
      return { k: 'pred', t: subst(t.t, x, v) }
    case 'iszero':
      return { k: 'iszero', t: subst(t.t, x, v) }
    case 'if':
      return { k: 'if', c: subst(t.c, x, v), a: subst(t.a, x, v), b: subst(t.b, x, v) }
    case 'app':
      return { k: 'app', f: subst(t.f, x, v), a: subst(t.a, x, v) }
    case 'lam': {
      if (t.x === x) return t
      if (!freeVars(t.body).has(x)) return t
      if (freeVars(v).has(t.x)) {
        const fresh = `${t.x}$${++freshId}`
        const renamed = subst(t.body, t.x, { k: 'var', x: fresh })
        return { k: 'lam', x: fresh, ty: t.ty, body: subst(renamed, x, v) }
      }
      return { k: 'lam', x: t.x, ty: t.ty, body: subst(t.body, x, v) }
    }
    default:
      return t
  }
}

/** One small step, call-by-value. Returns null at a value. */
export function step(t: Term): Term | null {
  switch (t.k) {
    case 'if': {
      if (t.c.k === 'true') return t.a
      if (t.c.k === 'false') return t.b
      const c2 = step(t.c)
      return c2 ? { k: 'if', c: c2, a: t.a, b: t.b } : null
    }
    case 'succ':
      if (t.t.k === 'num') return { k: 'num', n: t.t.n + 1 }
      if (!isValue(t.t)) {
        const t2 = step(t.t)
        if (t2) return { k: 'succ', t: t2 }
      }
      return null
    case 'pred':
      if (t.t.k === 'num') return { k: 'num', n: Math.max(0, t.t.n - 1) }
      if (!isValue(t.t)) {
        const t2 = step(t.t)
        if (t2) return { k: 'pred', t: t2 }
      }
      return null
    case 'iszero':
      if (t.t.k === 'num') return t.t.n === 0 ? { k: 'true' } : { k: 'false' }
      if (!isValue(t.t)) {
        const t2 = step(t.t)
        if (t2) return { k: 'iszero', t: t2 }
      }
      return null
    case 'app': {
      if (t.f.k === 'lam' && isValue(t.a)) return subst(t.f.body, t.f.x, t.a)
      if (!isValue(t.f)) {
        const f2 = step(t.f)
        if (f2) return { k: 'app', f: f2, a: t.a }
        return null
      }
      if (!isValue(t.a)) {
        const a2 = step(t.a)
        if (a2) return { k: 'app', f: t.f, a: a2 }
      }
      return null
    }
    default:
      return null
  }
}
