import { SPECIES, STYLES } from '../data/oprpg'
import type { Sheet } from '../types'
import { rollDie } from './dice'

export const mod = (value: number) => Math.floor((value - 10) / 2)
export const profBonus = (level: number) => 2 + Math.floor((Math.max(1, level) - 1) / 4)
export const speciesOf = (sheet: Sheet) => SPECIES.find(s => s.id === sheet.speciesId) ?? SPECIES[3]
export const styleOf = (sheet: Sheet) => STYLES.find(s => s.id === sheet.styleId) ?? STYLES[7]

export interface Derived {
  hpMax: number; ppMax: number; speed: number; swim: number
  hpAccount: string; initiativeBonus: number; hitDie: number
}

/** PV máximo pela fórmula do livro e PP = 4 × nível. */
export function derived(sheet: Sheet): Derived {
  const sp = speciesOf(sheet)
  const st = styleOf(sheet)
  const level = Math.max(1, Math.min(20, sheet.level || 1))
  const hpBase = sheet.hpBaseOverride ?? sp.hpBase
  const extra = sheet.hitDiceRolls.slice(0, level - 1)
  const conPart = mod(sheet.attrs.con) * level
  const hpMax = Math.max(1, st.hitDie + hpBase + extra.reduce((a, b) => a + b, 0) + conPart)
  const extraTxt = extra.length ? ` + dados dos níveis [${extra.join(', ')}]` : ''
  return {
    hpMax,
    ppMax: 4 * level,
    speed: sheet.speedOverride ?? sp.speed,
    swim: sp.swim,
    hitDie: st.hitDie,
    initiativeBonus: mod(sheet.attrs.des),
    hpAccount: `d${st.hitDie} máximo ${st.hitDie} + PV base ${sp.name} ${hpBase}${extraTxt} + CON ${mod(sheet.attrs.con) >= 0 ? '+' : ''}${mod(sheet.attrs.con)}×${level} = ${hpMax}`,
  }
}

/**
 * Aplica uma mudança na ficha mantendo a automação:
 * - subir de nível rola os Dados de Vida novos e registra;
 * - PV/PP atuais acompanham a diferença do máximo (dano/cura manuais
 *   não são sobrescritos depois).
 */
export function applySheetChange(prev: Sheet, next: Sheet): Sheet {
  const out: Sheet = { ...next, attrs: { ...next.attrs } }
  const level = Math.max(1, Math.min(20, out.level || 1))
  out.level = level
  const st = styleOf(out)
  // garante um dado registrado por nível acima do 1º
  const rolls = [...out.hitDiceRolls]
  while (rolls.length < level - 1) rolls.push(rollDie(st.hitDie))
  out.hitDiceRolls = rolls.slice(0, Math.max(0, level - 1))
  const before = derived(prev)
  const after = derived(out)
  const hpDelta = after.hpMax - before.hpMax
  const ppDelta = after.ppMax - before.ppMax
  if (prev.hpCurrent === 0 && prev.level === 1 && hpDelta !== 0) {
    out.hpCurrent = after.hpMax
  } else if (hpDelta !== 0) {
    out.hpCurrent = Math.max(0, Math.min(after.hpMax, out.hpCurrent + hpDelta))
  }
  if (ppDelta !== 0) {
    out.ppCurrent = Math.max(0, Math.min(after.ppMax, out.ppCurrent + ppDelta))
  }
  out.hpCurrent = Math.max(0, Math.min(after.hpMax, out.hpCurrent))
  out.ppCurrent = Math.max(0, Math.min(after.ppMax, out.ppCurrent))
  return out
}

/** Ficha nova já nasce com PV/PP cheios pela fórmula. */
export function freshSheet(sheet: Sheet): Sheet {
  const d = derived(sheet)
  return { ...sheet, hpCurrent: d.hpMax, ppCurrent: d.ppMax }
}

export const fmtMod = (m: number) => (m >= 0 ? `+${m}` : `${m}`)
