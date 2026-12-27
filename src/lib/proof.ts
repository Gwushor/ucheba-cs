export type F =
  | { k: 'atom'; n: string }
  | { k: 'false' }
  | { k: 'imp'; a: F; b: F }
  | { k: 'and'; a: F; b: F }
  | { k: 'or'; a: F; b: F }

export interface Hyp {
  name: string
  f: F
}

export interface Goal {
  hyps: Hyp[]
  goal: F
}

export interface ProofState {
  goals: Goal[]
  history: string[]
  error: string
  done: boolean
}

export const atom = (n: string): F => ({ k: 'atom', n })
export const IMP = (a: F, b: F): F => ({ k: 'imp', a, b })
export const AND = (a: F, b: F): F => ({ k: 'and', a, b })
export const OR = (a: F, b: F): F => ({ k: 'or', a, b })
export const FALSE: F = { k: 'false' }
export const NOT = (a: F): F => IMP(a, FALSE)

function prec(f: F): number {
  switch (f.k) {
    case 'imp':
      return 1
    case 'or':
      return 2
    case 'and':
      return 3
    default:
      return 4
  }
}

export function showF(f: F, p = 0): string {
  let s: string
  switch (f.k) {
    case 'atom':
      s = f.n
      break
    case 'false':
      s = 'False'
      break
    case 'imp':
      s = `${showF(f.a, 2)} → ${showF(f.b, 1)}`
      break
    case 'or':
      s = `${showF(f.a, 3)} ∨ ${showF(f.b, 3)}`
      break
    case 'and':
      s = `${showF(f.a, 4)} ∧ ${showF(f.b, 4)}`
      break
  }
  return prec(f) < p ? `(${s})` : s
}

export function eqF(a: F, b: F): boolean {
  if (a.k !== b.k) return false
  if (a.k === 'atom' && b.k === 'atom') return a.n === b.n
  if (a.k === 'false' || b.k === 'false') return true
  if (a.k === 'imp' && b.k === 'imp') return eqF(a.a, b.a) && eqF(a.b, b.b)
  if (a.k === 'and' && b.k === 'and') return eqF(a.a, b.a) && eqF(a.b, b.b)
  if (a.k === 'or' && b.k === 'or') return eqF(a.a, b.a) && eqF(a.b, b.b)
  return false
}

export interface Theorem {
  id: string
  label: string
  formula: F
}

const P = atom('P')
const Q = atom('Q')
const R = atom('R')

export const THEOREMS: Theorem[] = [
  { id: 't1', label: 'P → Q → P', formula: IMP(P, IMP(Q, P)) },
  { id: 't2', label: 'P ∧ Q → Q ∧ P', formula: IMP(AND(P, Q), AND(Q, P)) },
  { id: 't3', label: '(P → Q) → (Q → R) → P → R', formula: IMP(IMP(P, Q), IMP(IMP(Q, R), IMP(P, R))) },
  { id: 't4', label: '(P → Q) → (P → ¬Q) → ¬P', formula: IMP(IMP(P, Q), IMP(IMP(P, NOT(Q)), NOT(P))) },
  { id: 't5', label: 'P → P ∧ P', formula: IMP(P, AND(P, P)) },
]

export function initProof(formula: F): ProofState {
  return { goals: [{ hyps: [], goal: formula }], history: [], error: '', done: false }
}

function freshName(hyps: Hyp[], prefix = 'h'): string {
  let i = 1
  while (hyps.some((h) => h.name === `${prefix}${i}`)) i++
  return `${prefix}${i}`
}

function mutate(s: ProofState, fn: (top: Goal) => ProofState): ProofState {
  const top = s.goals[s.goals.length - 1]
  if (!top) return s
  const next = fn(top)
  return { ...next, error: '' }
}

export type Tactic =
  | { kind: 'intro' }
  | { kind: 'assumption' }
  | { kind: 'exact'; hyp: string }
  | { kind: 'apply'; hyp: string }
  | { kind: 'split' }
  | { kind: 'left' }
  | { kind: 'right' }
  | { kind: 'destruct'; hyp: string }

export function applyTactic(s: ProofState, tac: Tactic): ProofState {
  if (s.done) return s
  const top = s.goals[s.goals.length - 1]
  if (!top) return s
  const rest = s.goals.slice(0, -1)
  const fail = (msg: string): ProofState => ({ ...s, error: msg })

  switch (tac.kind) {
    case 'intro': {
      if (top.goal.k !== 'imp') return fail('intro применим только к импликации')
      const name = freshName(top.hyps)
      return {
        goals: [...rest, { hyps: [...top.hyps, { name, f: top.goal.a }], goal: top.goal.b }],
        history: [...s.history, `intro ${name}`],
        error: '',
        done: false,
      }
    }
    case 'exact': {
      const h = top.hyps.find((x) => x.name === tac.hyp)
      if (!h) return fail(`гипотезы ${tac.hyp} нет`)
      if (!eqF(h.f, top.goal)) return fail(`гипотеза ${tac.hyp} не совпадает с целью`)
      const goals = rest
      return {
        goals,
        history: [...s.history, `exact ${tac.hyp}`],
        error: '',
        done: goals.length === 0,
      }
    }
    case 'assumption': {
      const h = top.hyps.find((x) => eqF(x.f, top.goal))
      if (!h) return fail('среди гипотез нет подходящей')
      const goals = rest
      return {
        goals,
        history: [...s.history, `assumption (${h.name})`],
        error: '',
        done: goals.length === 0,
      }
    }
    case 'apply': {
      const h = top.hyps.find((x) => x.name === tac.hyp)
      if (!h) return fail(`гипотезы ${tac.hyp} нет`)
      if (h.f.k !== 'imp') return fail(`${tac.hyp} не импликация — apply нечего разбирать`)
      if (!eqF(h.f.b, top.goal)) return fail(`заключение ${tac.hyp} не совпадает с целью`)
      return {
        goals: [...rest, { hyps: top.hyps, goal: h.f.a }],
        history: [...s.history, `apply ${tac.hyp}`],
        error: '',
        done: false,
      }
    }
    case 'split': {
      if (top.goal.k !== 'and') return fail('split применим только к конъюнкции')
      return {
        goals: [
          ...rest,
          { hyps: top.hyps, goal: top.goal.b },
          { hyps: top.hyps, goal: top.goal.a },
        ],
        history: [...s.history, 'split'],
        error: '',
        done: false,
      }
    }
    case 'left':
    case 'right': {
      if (top.goal.k !== 'or') return fail('left/right применимы только к дизъюнкции')
      const goal = tac.kind === 'left' ? top.goal.a : top.goal.b
      return {
        goals: [...rest, { hyps: top.hyps, goal }],
        history: [...s.history, tac.kind],
        error: '',
        done: false,
      }
    }
    case 'destruct': {
      const idx = top.hyps.findIndex((x) => x.name === tac.hyp)
      if (idx < 0) return fail(`гипотезы ${tac.hyp} нет`)
      const h = top.hyps[idx]
      if (h.f.k === 'and') {
        const h1 = `${h.name}.1`
        const h2 = `${h.name}.2`
        const hyps = top.hyps.flatMap((x, i) =>
          i === idx ? [{ name: h1, f: h.f.a }, { name: h2, f: h.f.b }] : [x],
        )
        return {
          goals: [...rest, { hyps, goal: top.goal }],
          history: [...s.history, `destruct ${h.name} (∧)`],
          error: '',
          done: false,
        }
      }
      if (h.f.k === 'or') {
        const hypsL = top.hyps.map((x, i) => (i === idx ? { name: `${h.name}ₗ`, f: h.f.a } : x))
        const hypsR = top.hyps.map((x, i) => (i === idx ? { name: `${h.name}ᵣ`, f: h.f.b } : x))
        return {
          goals: [...rest, { hyps: hypsR, goal: top.goal }, { hyps: hypsL, goal: top.goal }],
          history: [...s.history, `destruct ${h.name} (∨) — две ветви`],
          error: '',
          done: false,
        }
      }
      if (h.f.k === 'false') {
        const goals = rest
        return {
          goals,
          history: [...s.history, `ex falso из ${h.name}`],
          error: '',
          done: goals.length === 0,
        }
      }
      return fail(`гипотезу ${h.name} нечего разбирать: это не ∧, не ∨ и не False`)
    }
  }
}

export function undo(s: ProofState, snapshots: ProofState[]): ProofState {
  const prev = snapshots[snapshots.length - 1]
  if (!prev) return s
  return prev
}

void mutate
