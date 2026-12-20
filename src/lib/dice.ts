export function rollDie(sides: number): number {
  return 1 + Math.floor(Math.random() * sides)
}

export interface RollResult { total: number; detail: string; formula: string }

/** Rola expressão tipo "2d6+3", "1d20-1", "4d8+2d6" ou número puro. */
export function rollExpression(expr: string): RollResult | null {
  const clean = expr.replace(/\s+/g, '').toLowerCase()
  if (!clean) return null
  const parts = clean.match(/[+-]?[^+-]+/g)
  if (!parts) return null
  let total = 0
  const details: string[] = []
  for (const part of parts) {
    const sign = part.startsWith('-') ? -1 : 1
    const body = part.replace(/^[+-]/, '')
    const m = body.match(/^(\d*)d(\d+)$/)
    if (m) {
      const count = Math.min(100, parseInt(m[1] || '1', 10))
      const sides = parseInt(m[2], 10)
      if (![2,3,4,6,8,10,12,20,100].includes(sides) && sides > 1000) return null
      const rolls = Array.from({ length: count }, () => rollDie(sides))
      const sum = rolls.reduce((a, b) => a + b, 0)
      total += sign * sum
      details.push(`${sign < 0 ? '−' : details.length ? '+' : ''}${count}d${sides}[${rolls.join(',')}]`)
    } else if (/^\d+$/.test(body)) {
      total += sign * parseInt(body, 10)
      details.push(`${sign < 0 ? '−' : details.length ? '+' : ''}${body}`)
    } else {
      return null
    }
  }
  return { total, detail: details.join(' '), formula: expr.trim() }
}

export function rollD20(modifier: number, mode: 'normal' | 'vantagem' | 'desvantagem' = 'normal'): RollResult & { natural: number } {
  const a = rollDie(20)
  const b = mode === 'normal' ? a : rollDie(20)
  const natural = mode === 'vantagem' ? Math.max(a, b) : mode === 'desvantagem' ? Math.min(a, b) : a
  const sign = modifier >= 0 ? `+${modifier}` : `${modifier}`
  const dice = mode === 'normal' ? `d20[${a}]` : `d20[${a},${b}]→${natural}`
  return { total: natural + modifier, natural, detail: `${dice} ${sign}`, formula: `1d20${sign}${mode !== 'normal' ? ` (${mode})` : ''}` }
}

export const uid = () =>
  (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
