import type { AttrId } from './data/oprpg'

export interface Attack { id: string; name: string; bonus: number; range: string; damage: string; type: string }
export interface Technique { id: string; name: string; cost: number; grade: string; range: string; damage: string; duration: string; requirement: string; auxiliary: boolean; desc: string }
export interface ActiveCondition { name: string; rounds: number }

export interface Sheet {
  name: string; nickname: string; speciesId: string; variant: string; styleId: string
  profession: string; background: string; level: number; xp: number
  bounty: string; bellys: string; crew: string; role: string; dream: string; path: string
  height: string; weight: string; age: string
  attrs: Record<AttrId, number>
  skillProf: string[]
  cr: number; speedOverride: number | null; hpBaseOverride: number | null
  hpCurrent: number; hpTemp: number; ppCurrent: number
  hitDiceRolls: number[]; hitDiceUsed: number
  attacks: Attack[]; techniques: Technique[]
  hb: string; hakiObs: string; hakiArm: string; hakiRei: string; ambition: number
  akuma: string; equipment: string; singularidades: string; defeitos: string; honor: string
  trainings: string; notes: string; conditions: ActiveCondition[]
}

export const emptySheet = (name = 'Novo pirata'): Sheet => ({
  name, nickname: '', speciesId: 'humanos', variant: '', styleId: 'lutador',
  profession: '', background: '', level: 1, xp: 0,
  bounty: '', bellys: '', crew: '', role: '', dream: '', path: '',
  height: '', weight: '', age: '',
  attrs: { for: 10, des: 10, con: 10, sab: 10, pre: 10, von: 10 },
  skillProf: [], cr: 10, speedOverride: null, hpBaseOverride: null,
  hpCurrent: 0, hpTemp: 0, ppCurrent: 0,
  hitDiceRolls: [], hitDiceUsed: 0,
  attacks: [], techniques: [],
  hb: '', hakiObs: '', hakiArm: '', hakiRei: '', ambition: 0,
  akuma: '', equipment: '', singularidades: '', defeitos: '', honor: '',
  trainings: '', notes: '', conditions: [],
})

export interface Campaign {
  id: string; owner_id: string; name: string; description: string; invite_code: string
  scene: string; grid_cols: number; grid_rows: number; round: number
  turn_initiative_id: string | null; created_at?: string
}
export interface Member { campaign_id: string; user_id: string; role: 'gm' | 'player' | 'spectator'; display_name?: string }
export interface Character { id: string; owner_id: string; campaign_id: string | null; name: string; sheet: Sheet }
export interface Token {
  id: string; campaign_id: string; character_id: string | null; label: string
  x: number; y: number; is_npc: boolean
  hp_current: number | null; hp_max: number | null; pp_current: number | null; pp_max: number | null
  conditions: ActiveCondition[]
}
export interface InitiativeEntry {
  id: string; campaign_id: string; character_id: string | null; token_id: string | null
  label: string; score: number; initiative_bonus: number
  hp_current: number | null; hp_max: number | null; pp_current: number | null; pp_max: number | null
  defense: number | null; conditions: ActiveCondition[]; sort_order: number
}
export interface Roll {
  id: string; campaign_id: string | null; user_id: string; character_id: string | null
  label: string; formula: string; detail: string; total: number; created_at: string
}
export interface ChatMsg { id: string; campaign_id: string; user_id: string; body: string; created_at: string; display_name?: string }
