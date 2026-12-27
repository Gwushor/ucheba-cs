export interface PageMeta {
  slug: string
  num: string
  title: string
  short: string
  summary: string
  kicker: string
  stage: 'core' | 'breadth' | 'perspective' | 'systems'
  minutes: number
  widgets: number
}

export const HOME = {
  slug: 'index',
  kicker: 'Интерактивный учебник · 8 тем + системный слой',
  title: 'Программы, типы, машина',
  lead: 'Типы и доказательства, комбинаторы и эффекты, символьный синтез и анализ — и то, что лежит под ними: биты, стек, кэш, страницы, потоки. Каждая тема с рабочим стендом, который можно крутить руками.',
  nav: 'Карта',
}

export const PAGES: PageMeta[] = [
  {
    slug: 't1-types',
    num: '01',
    title: 'Теория типов',
    short: 'Типы',
    summary:
      'Тип как класс эквивалентности термов, Progress и Preservation, дыры звуковости в C и Java, суждения и правила λ-исчисления — плюс живой тайпчекер с пошаговой редукцией.',
    kicker: 'Этап A · Ядро',
    stage: 'core',
    minutes: 35,
    widgets: 2,
  },
  {
    slug: 't1b-types-advanced',
    num: '01б',
    title: 'Типы II: подтипы, полиморфизм, виды',
    short: 'Типы II',
    summary:
      'Подтипирование и Featherweight Java, рекурсивные типы, вывод типов по Хиндли — Милнеру, System F и экзистенциалы, ограниченная квантификация, Fω и классификация видов.',
    kicker: 'Этап A · Углубление',
    stage: 'core',
    minutes: 25,
    widgets: 0,
  },
  {
    slug: 't2-dependent',
    num: '02',
    title: 'Зависимые типы',
    short: 'Зависимые',
    summary:
      'Vec с длиной, зависимые пары и суммы, append с доказательством n + m, Curry–Howard, автопоиск доказательств в Idris. Стенд, который ловит баг длины на этапе типов.',
    kicker: 'Этап A · Ядро',
    stage: 'core',
    minutes: 30,
    widgets: 2,
  },
  {
    slug: 't3-verification',
    num: '03',
    title: 'Формальная верификация',
    short: 'Пруфы',
    summary:
      'Цели, гипотезы и тактики интерактивных пруф-ассистантов: Lean 4, Coq, Idris. Свойства сортировки и реверса, индукция по спискам, разница с Z3 и модел-чекерами.',
    kicker: 'Этап A · Ядро',
    stage: 'core',
    minutes: 30,
    widgets: 1,
  },
  {
    slug: 't4-concatenative',
    num: '04',
    title: 'Конкатенативное программирование',
    short: 'Комбинаторы',
    summary:
      'Point-free, комбинаторы B, C, K, W, S и SKI-исчисление, стековая машина Factor и Joy, минимальная логика как подложка — с редуктором комбинаторов и стековым терминалом.',
    kicker: 'Этап B · Широта',
    stage: 'breadth',
    minutes: 30,
    widgets: 2,
  },
  {
    slug: 't5-synthesis',
    num: '05',
    title: 'Символьный синтез и рассуждение о коде',
    short: 'Синтез',
    summary:
      'Prolog: факты, правила, унификация, бэктрекинг. Z3 и SMT: свойство программы как формула. Символьное исполнение: путь, условие пути, решатель.',
    kicker: 'Этап B · Широта',
    stage: 'breadth',
    minutes: 30,
    widgets: 2,
  },
  {
    slug: 't6-effects',
    num: '06',
    title: 'Алгебраические эффекты',
    short: 'Эффекты',
    summary:
      'Операции и обработчики, продолжение вычисления, переопределение поведения одной строкой, сравнение с монадами и стеком transformer-ов.',
    kicker: 'Этап C · Перспектива',
    stage: 'perspective',
    minutes: 20,
    widgets: 1,
  },
  {
    slug: 't7-categories',
    num: '07',
    title: 'Теория категорий',
    short: 'Категории',
    summary:
      'Объекты, морфизмы, композиция, функторы и естественные преобразования, произведения и суммы, монады как моноиды — ровно тот объём, который полезен программисту.',
    kicker: 'Этап D · Минимум',
    stage: 'perspective',
    minutes: 15,
    widgets: 1,
  },
  {
    slug: 't8-analysis',
    num: '08',
    title: 'Анализ программ',
    short: 'Анализ',
    summary:
      'Почему проблема останова неразрешима, решётки и монотонность, неподвижная точка по Клини, abstract interpretation, статический и динамический анализ.',
    kicker: 'Этап D · Минимум',
    stage: 'perspective',
    minutes: 25,
    widgets: 2,
  },
  {
    slug: 'systems',
    num: 'S',
    title: 'Системный слой',
    short: 'Системы',
    summary:
      'Биты и IEEE-754, машинный код и стек, локальность памяти и кэш, виртуальная память и TLB, потоки и чередование. Пять стендов, которые показывают машину снизу.',
    kicker: 'CS:APP · пять жемчужин',
    stage: 'systems',
    minutes: 45,
    widgets: 5,
  },
]

export const NAV_LINKS = [
  { slug: 'index', label: 'Карта' },
  { slug: 't1-types', label: '1 · Типы' },
  { slug: 't4-concatenative', label: '4 · Комбинаторы' },
  { slug: 't5-synthesis', label: '5 · Синтез' },
  { slug: 'systems', label: 'Системы' },
]

export const metaBySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]))
