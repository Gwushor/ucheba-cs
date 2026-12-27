import { marked } from 'marked'

export interface TocItem {
  level: number
  id: string
  text: string
}

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'yu', я: 'ya',
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((c) => TRANSLIT[c] ?? c)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export function renderMarkdown(raw: string): { html: string; toc: TocItem[] } {
  let html = marked.parse(raw, { gfm: true, async: false }) as string
  html = html.replace(/^\s*<h1>[\s\S]*?<\/h1>\s*/, '')
  html = html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')

  const toc: TocItem[] = []
  const seen = new Map<string, number>()
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').trim()
    let id = slugify(text) || 'section'
    const count = seen.get(id) ?? 0
    seen.set(id, count + 1)
    if (count) id = `${id}-${count + 1}`
    toc.push({ level: Number(lvl), id, text })
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`
  })

  return { html, toc }
}
