export interface GoalT {
  pred: string
  args: string[]
}

export interface Clause {
  head: GoalT
  body: GoalT[]
  label: string
}

const isVar = (s: string) => /^[A-Z_]/.test(s)

const g = (pred: string, ...args: string[]): GoalT => ({ pred, args })

const FACTS: Clause[] = [
  { head: g('parent', 'tom', 'bob'), body: [], label: 'parent(tom, bob).' },
  { head: g('parent', 'tom', 'liz'), body: [], label: 'parent(tom, liz).' },
  { head: g('parent', 'bob', 'ann'), body: [], label: 'parent(bob, ann).' },
  { head: g('parent', 'bob', 'pat'), body: [], label: 'parent(bob, pat).' },
  { head: g('parent', 'pat', 'jim'), body: [], label: 'parent(pat, jim).' },
  { head: g('parent', 'jim', 'kate'), body: [], label: 'parent(jim, kate).' },
]

const RULES: Clause[] = [
  {
    head: g('sibling', 'X', 'Y'),
    body: [g('parent', 'P', 'X'), g('parent', 'P', 'Y'), g('!=', 'X', 'Y')],
    label: 'sibling(X, Y) :- parent(P, X), parent(P, Y), X != Y.',
  },
  {
    head: g('grandparent', 'X', 'Z'),
    body: [g('parent', 'X', 'Y'), g('parent', 'Y', 'Z')],
    label: 'grandparent(X, Z) :- parent(X, Y), parent(Y, Z).',
  },
  {
    head: g('ancestor', 'X', 'Y'),
    body: [g('parent', 'X', 'Y')],
    label: 'ancestor(X, Y) :- parent(X, Y).',
  },
  {
    head: g('ancestor', 'X', 'Y'),
    body: [g('parent', 'X', 'P'), g('ancestor', 'P', 'Y')],
    label: 'ancestor(X, Y) :- parent(X, P), ancestor(P, Y).',
  },
]

const CLAUSES: Clause[] = [...FACTS, ...RULES]

export const QUERIES = [
  'ancestor(tom, X)',
  'sibling(ann, X)',
  'grandparent(tom, X)',
  'parent(bob, X)',
]

export function parseQuery(src: string): GoalT {
  const m = /^([a-z][a-z0-9_]*)\((.*)\)$/.exec(src.trim().replace(/\s+/g, ' '))
  if (!m) throw new Error('запрос должен выглядеть как pred(a, X)')
  const args = m[2].trim() === '' ? [] : m[2].split(',').map((s) => s.trim())
  return { pred: m[1], args }
}

type Subst = Map<string, string>

function deref(a: string, s: Subst): string {
  let cur = a
  let guard = 0
  while (isVar(cur) && s.has(cur) && guard++ < 100) cur = s.get(cur)!
  return cur
}

function applyGoal(goal: GoalT, s: Subst): GoalT {
  return { pred: goal.pred, args: goal.args.map((a) => deref(a, s)) }
}

function clean(name: string): string {
  return name.replace(/_\d+$/, '')
}

export function fmtGoal(goal: GoalT, s: Subst = new Map(), cleanVars = true): string {
  const args = goal.args.map((a) => {
    const v = deref(a, s)
    return cleanVars ? clean(v) : v
  })
  return `${goal.pred}(${args.join(', ')})`
}

function unify(a: string, b: string, s: Subst): Subst | null {
  a = deref(a, s)
  b = deref(b, s)
  if (a === b) return s
  if (isVar(a)) {
    const s2 = new Map(s)
    s2.set(a, b)
    return s2
  }
  if (isVar(b)) {
    const s2 = new Map(s)
    s2.set(b, a)
    return s2
  }
  return null
}

function unifyGoals(a: GoalT, b: GoalT, s: Subst): Subst | null {
  if (a.pred !== b.pred || a.args.length !== b.args.length) return null
  let cur: Subst | null = s
  for (let i = 0; i < a.args.length; i++) {
    cur = unify(a.args[i], b.args[i], cur)
    if (!cur) return null
  }
  return cur
}

let counter = 0

function renameClause(c: Clause): Clause {
  const id = ++counter
  const map = new Map<string, string>()
  const rn = (x: string): string => {
    if (!isVar(x)) return x
    if (!map.has(x)) map.set(x, `${x}_${id}`)
    return map.get(x)!
  }
  const mapGoal = (goal: GoalT): GoalT => ({ pred: goal.pred, args: goal.args.map(rn) })
  return { head: mapGoal(c.head), body: c.body.map(mapGoal), label: c.label }
}

export interface Solution {
  answer: string
  trace: string[]
}

const MAX_SOLUTIONS = 12
const MAX_DEPTH = 14

export function runQuery(src: string): { query: GoalT; solutions: Solution[]; error: string } {
  let query: GoalT
  try {
    query = parseQuery(src)
  } catch (e) {
    return { query: g('?'), solutions: [], error: e instanceof Error ? e.message : String(e) }
  }
  const vars = query.args.filter(isVar)
  const found: { subst: Subst; trace: string[] }[] = []

  function solve(goals: GoalT[], subst: Subst, depth: number, trace: string[], indent: string) {
    if (found.length >= MAX_SOLUTIONS || depth > MAX_DEPTH) return
    if (goals.length === 0) {
      found.push({ subst, trace })
      return
    }
    const goal = goals[0]
    const rest = goals.slice(1)
    const gs = applyGoal(goal, subst)

    if (gs.pred === '!=') {
      const a = deref(gs.args[0], subst)
      const b = deref(gs.args[1], subst)
      if (isVar(a) || isVar(b)) return
      if (a !== b) solve(rest, subst, depth + 1, trace, indent)
      return
    }

    for (const raw of CLAUSES) {
      const c = renameClause(raw)
      const s2 = unifyGoals(gs, c.head, subst)
      if (!s2) continue
      const line = `${indent}${fmtGoal(gs)} ⟵ ${c.label}${
        c.body.length ? '' : ' — унификация даёт ' + bindings(gs, s2, vars)
      }`
      solve([...c.body, ...rest], s2, depth + 1, [...trace, line], indent + '  ')
      if (found.length >= MAX_SOLUTIONS) return
    }
  }

  function bindings(goal: GoalT, s: Subst, queryVars: string[]): string {
    const parts: string[] = []
    for (const v of queryVars) {
      if (!goal.args.includes(v)) continue
      const val = deref(v, s)
      if (val !== v) parts.push(`${v} = ${clean(val)}`)
    }
    return parts.length ? parts.join(', ') : 'без новых связываний'
  }

  solve([query], new Map(), 0, [], '')

  const seen = new Set<string>()
  const solutions: Solution[] = []
  for (const f of found) {
    const answer = fmtGoal(query, f.subst)
    const key = answer
    if (seen.has(key)) continue
    seen.add(key)
    solutions.push({ answer, trace: f.trace })
  }
  return { query: parseGoalLoose(query), solutions, error: '' }
}

function parseGoalLoose(goal: GoalT): GoalT {
  return goal
}

export const RULE_LABELS = CLAUSES.map((c) => c.label)
