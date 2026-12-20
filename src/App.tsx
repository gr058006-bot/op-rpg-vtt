import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from './lib/supabase'
import { normalize, rollD20, rollExpression, uid } from './lib/dice'
import { applySheetChange, derived, fmtMod, freshSheet, mod, profBonus, speciesOf, styleOf } from './lib/game'
import { ATTRIBUTES, CONDITION_NAMES, EXTRA_CARDS, SCENES, SPECIES, STYLES } from './data/oprpg'
import { emptySheet } from './types'
import type { ActiveCondition, Campaign, Character, ChatMsg, InitiativeEntry, Member, Roll, Sheet, Token } from './types'

type View = 'mesas' | 'mesa' | 'fichas' | 'dados' | 'compendio'
type Mode = 'local' | 'supabase'

interface State {
  campaigns: Campaign[]; members: Member[]; characters: Character[]
  tokens: Token[]; initiative: InitiativeEntry[]; rolls: Roll[]; chat: ChatMsg[]
  gmNotes: Record<string, string>
}
const emptyState: State = { campaigns: [], members: [], characters: [], tokens: [], initiative: [], rolls: [], chat: [], gmNotes: {} }
const LOCAL_KEY = 'op-rpg-vtt-local-v1'
const LOCAL_USER = 'local-user'

export default function App() {
  const [mode, setMode] = useState<Mode | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [state, setState] = useState<State>(emptyState)
  const [view, setView] = useState<View>('mesas')
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null)
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [presence, setPresence] = useState<string[]>([])
  const stateRef = useRef(state)
  stateRef.current = state

  const userId = mode === 'local' ? LOCAL_USER : session?.user.id ?? ''
  const say = useCallback((msg: string) => { setToast(msg); window.setTimeout(() => setToast(''), 4200) }, [])

  // ---------- carga inicial / auth ----------
  useEffect(() => {
    if (!supabaseConfigured) { startLocal(); return }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) { setSession(data.session); setMode('supabase') }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (s) setMode('supabase')
    })
    return () => sub.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function startLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY)
      if (raw) setState({ ...emptyState, ...JSON.parse(raw) })
    } catch { /* estado local corrompido: começa vazio */ }
    setDisplayName('Você (modo local)')
    setMode('local')
  }

  useEffect(() => {
    if (mode === 'local') localStorage.setItem(LOCAL_KEY, JSON.stringify(state))
  }, [mode, state])

  const fetchAll = useCallback(async () => {
    if (mode !== 'supabase' || !session) return
    const [campaigns, members, characters, tokens, initiative, rolls, chat, profiles, notes] = await Promise.all([
      supabase.from('campaigns').select('*').order('created_at'),
      supabase.from('campaign_members').select('*'),
      supabase.from('characters').select('*').order('created_at'),
      supabase.from('tokens').select('*'),
      supabase.from('initiative').select('*').order('sort_order'),
      supabase.from('rolls').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('chat_messages').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('profiles').select('id,display_name'),
      supabase.from('gm_notes').select('*'),
    ])
    const nameOf = new Map((profiles.data ?? []).map(p => [p.id as string, (p.display_name as string) || 'Pirata']))
    setDisplayName(nameOf.get(session.user.id) || session.user.email || '')
    setState({
      campaigns: (campaigns.data ?? []) as Campaign[],
      members: ((members.data ?? []) as Member[]).map(m => ({ ...m, display_name: nameOf.get(m.user_id) })),
      characters: ((characters.data ?? []) as Character[]).map(c => ({ ...c, sheet: { ...emptySheet(c.name), ...c.sheet } })),
      tokens: (tokens.data ?? []) as Token[],
      initiative: (initiative.data ?? []) as InitiativeEntry[],
      rolls: (rolls.data ?? []) as Roll[],
      chat: ((chat.data ?? []) as ChatMsg[]).map(m => ({ ...m, display_name: nameOf.get(m.user_id) })).reverse(),
      gmNotes: Object.fromEntries(((notes.data ?? []) as { campaign_id: string; notes: string }[]).map(n => [n.campaign_id, n.notes])),
    })
  }, [mode, session])

  useEffect(() => { void fetchAll() }, [fetchAll])

  // realtime: qualquer mudança nas tabelas recarrega (debounce curto)
  useEffect(() => {
    if (mode !== 'supabase' || !session) return
    let timer = 0
    const channel = supabase.channel('op-rpg-vtt-sync')
    for (const table of ['campaigns', 'campaign_members', 'characters', 'tokens', 'initiative', 'rolls', 'chat_messages']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        window.clearTimeout(timer); timer = window.setTimeout(() => void fetchAll(), 250)
      })
    }
    channel.subscribe()
    return () => { void supabase.removeChannel(channel) }
  }, [mode, session, fetchAll])

  // presença online na mesa ativa
  useEffect(() => {
    if (mode !== 'supabase' || !session || !activeCampaignId) { setPresence(mode === 'local' ? [displayName] : []); return }
    const channel = supabase.channel(`presence-${activeCampaignId}`, { config: { presence: { key: session.user.id } } })
    channel.on('presence', { event: 'sync' }, () => {
      const names = Object.values(channel.presenceState()).flat()
        .map((p: unknown) => (p as { name?: string }).name || 'Pirata')
      setPresence([...new Set(names)])
    })
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') void channel.track({ name: displayName || session.user.email })
    })
    return () => { void supabase.removeChannel(channel) }
  }, [mode, session, activeCampaignId, displayName])

  // ---------- escrita (otimista + Supabase) ----------
  const db = useCallback(async (table: string, row: Record<string, unknown>) => {
    if (mode !== 'supabase') return
    const { error } = await supabase.from(table).upsert(row)
    if (error) say(`Não salvou no servidor: ${error.message}`)
  }, [mode, say])
  const dbDelete = useCallback(async (table: string, id: string) => {
    if (mode !== 'supabase') return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) say(`Não apagou no servidor: ${error.message}`)
  }, [mode, say])

  const patch = useCallback((fn: (s: State) => State) => setState(fn), [])
  const upsertLocal = <T extends { id: string }>(list: T[], item: T) =>
    list.some(x => x.id === item.id) ? list.map(x => (x.id === item.id ? item : x)) : [...list, item]

  const saveCampaign = (c: Campaign) => { patch(s => ({ ...s, campaigns: upsertLocal(s.campaigns, c) })); void db('campaigns', { ...c }) }
  const saveCharacter = (c: Character) => {
    patch(s => ({ ...s, characters: upsertLocal(s.characters, c) }))
    void db('characters', { id: c.id, owner_id: c.owner_id, campaign_id: c.campaign_id, name: c.sheet.name, sheet: c.sheet, updated_at: new Date().toISOString() })
  }
  const saveToken = (t: Token) => { patch(s => ({ ...s, tokens: upsertLocal(s.tokens, t) })); void db('tokens', { ...t, updated_at: new Date().toISOString() }) }
  const saveInitiative = (e: InitiativeEntry) => { patch(s => ({ ...s, initiative: upsertLocal(s.initiative, e) })); void db('initiative', { ...e }) }

  const addRoll = useCallback((label: string, formula: string, detail: string, total: number, characterId: string | null = null) => {
    const roll: Roll = {
      id: uid(), campaign_id: activeCampaignId, user_id: userId, character_id: characterId,
      label, formula, detail, total, created_at: new Date().toISOString(),
    }
    patch(s => ({ ...s, rolls: [roll, ...s.rolls].slice(0, 300) }))
    if (mode === 'supabase') void supabase.from('rolls').insert(roll).then(({ error }) => { if (error) say('Rolagem feita, mas não salvou no histórico.') })
    say(`${label}: ${detail} = ${total}`)
    return roll
  }, [activeCampaignId, userId, mode, patch, say])

  const myRole = (campaignId: string | null): Member['role'] | null => {
    if (!campaignId) return null
    const c = state.campaigns.find(x => x.id === campaignId)
    if (c && c.owner_id === userId) return 'gm'
    return state.members.find(m => m.campaign_id === campaignId && m.user_id === userId)?.role ?? null
  }

  if (!mode) {
    return <AuthScreen onLocal={startLocal} say={say} />
  }

  const activeCampaign = state.campaigns.find(c => c.id === activeCampaignId) ?? null
  const activeCharacter = state.characters.find(c => c.id === activeCharacterId) ?? null
  const nav: { id: View; label: string }[] = [
    { id: 'mesas', label: 'Mesas' }, { id: 'mesa', label: 'Mesa virtual' },
    { id: 'fichas', label: 'Fichas' }, { id: 'dados', label: 'Dados' }, { id: 'compendio', label: 'Compêndio' },
  ]

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">☠</span><div><strong>OP RPG</strong><small>Mesa Virtual · v0.1</small></div></div>
        <nav>
          {nav.map(n => (
            <button key={n.id} className={view === n.id ? 'nav active' : 'nav'} onClick={() => setView(n.id)}>{n.label}</button>
          ))}
        </nav>
        <div className="side-rolls">
          <h3>Últimas rolagens</h3>
          {state.rolls.slice(0, 6).map(r => (
            <p key={r.id}><strong>{r.total}</strong> {r.label}<small>{r.detail}</small></p>
          ))}
          {!state.rolls.length && <p className="muted">Nenhuma rolagem ainda.</p>}
        </div>
        <div className="side-user">
          <span>{displayName || 'Pirata'}</span>
          {mode === 'supabase'
            ? <button className="ghost" onClick={() => { void supabase.auth.signOut(); setMode(null); setState(emptyState) }}>Sair</button>
            : <span className="tag">modo local</span>}
        </div>
      </aside>

      <main className="main">
        {view === 'mesas' && (
          <Mesas state={state} userId={userId} mode={mode} say={say}
            onOpen={id => { setActiveCampaignId(id); setView('mesa') }}
            onCreate={async name => {
              const c: Campaign = { id: uid(), owner_id: userId, name, description: '', invite_code: uid().replace(/-/g, '').slice(0, 12), scene: 'conves', grid_cols: 16, grid_rows: 12, round: 1, turn_initiative_id: null }
              if (mode === 'supabase') {
                const { error } = await supabase.from('campaigns').insert(c)
                if (error) { say(`Não criou a mesa: ${error.message}`); return }
                await supabase.from('campaign_members').insert({ campaign_id: c.id, user_id: userId, role: 'gm' })
                await fetchAll()
              } else {
                patch(s => ({ ...s, campaigns: [...s.campaigns, c], members: [...s.members, { campaign_id: c.id, user_id: userId, role: 'gm', display_name: displayName }] }))
              }
              setActiveCampaignId(c.id); setView('mesa'); say('Mesa criada. Compartilhe o código de convite com a tripulação.')
            }}
            onJoin={async code => {
              if (mode === 'supabase') {
                const { data, error } = await supabase.rpc('join_campaign', { code: code.trim() })
                if (error) { say('Código de convite inválido.'); return }
                await fetchAll(); setActiveCampaignId(data as string); setView('mesa'); say('Você entrou na mesa!')
              } else {
                const c = stateRef.current.campaigns.find(x => x.invite_code === code.trim().toLowerCase())
                if (!c) { say('Código não encontrado neste aparelho (modo local).'); return }
                setActiveCampaignId(c.id); setView('mesa')
              }
            }}
          />
        )}

        {view === 'mesa' && (
          activeCampaign ? (
            <Room campaign={activeCampaign} state={state} userId={userId} role={myRole(activeCampaign.id)}
              presence={presence} say={say} addRoll={addRoll}
              saveCampaign={saveCampaign} saveToken={saveToken} saveInitiative={saveInitiative}
              saveCharacter={saveCharacter}
              deleteToken={id => { patch(s => ({ ...s, tokens: s.tokens.filter(t => t.id !== id) })); void dbDelete('tokens', id) }}
              deleteInitiative={id => { patch(s => ({ ...s, initiative: s.initiative.filter(e => e.id !== id) })); void dbDelete('initiative', id) }}
              gmNotes={state.gmNotes[activeCampaign.id] ?? ''}
              saveGmNotes={notes => {
                patch(s => ({ ...s, gmNotes: { ...s.gmNotes, [activeCampaign.id]: notes } }))
                void db('gm_notes', { campaign_id: activeCampaign.id, notes, updated_at: new Date().toISOString() })
              }}
              sendChat={body => {
                const msg: ChatMsg = { id: uid(), campaign_id: activeCampaign.id, user_id: userId, body, created_at: new Date().toISOString(), display_name: displayName }
                patch(s => ({ ...s, chat: [...s.chat, msg] }))
                if (mode === 'supabase') void supabase.from('chat_messages').insert({ id: msg.id, campaign_id: msg.campaign_id, user_id: userId, body }).then(({ error }) => { if (error) say('Mensagem não enviada (espectador não fala no chat).') })
              }}
              openSheet={id => { setActiveCharacterId(id); setView('fichas') }}
            />
          ) : <Empty title="Nenhuma mesa aberta" text="Crie ou entre numa mesa para abrir o mapa, os tokens e a iniciativa." action="Ver mesas" onAction={() => setView('mesas')} />
        )}

        {view === 'fichas' && (
          <Fichas state={state} userId={userId} roleOf={myRole} activeId={activeCharacterId}
            setActiveId={setActiveCharacterId} saveCharacter={saveCharacter} addRoll={addRoll} say={say}
            onCreate={(campaignId) => {
              const sheet = freshSheet(emptySheet())
              const c: Character = { id: uid(), owner_id: userId, campaign_id: campaignId, name: sheet.name, sheet }
              saveCharacter(c); setActiveCharacterId(c.id); say('Ficha criada com PV e PP automáticos.')
            }}
            onDelete={id => { patch(s => ({ ...s, characters: s.characters.filter(c => c.id !== id) })); void dbDelete('characters', id); if (activeCharacterId === id) setActiveCharacterId(null) }}
          />
        )}

        {view === 'dados' && <Dados rolls={state.rolls} addRoll={addRoll} campaignName={activeCampaign?.name} />}
        {view === 'compendio' && <Compendium />}
        {activeCharacter && view !== 'fichas' && <span hidden>{activeCharacter.sheet.name}</span>}
      </main>

      <nav className="bottom-nav">
        {nav.map(n => (
          <button key={n.id} className={view === n.id ? 'active' : ''} onClick={() => setView(n.id)}>{n.label}</button>
        ))}
      </nav>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

function Empty({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <section className="panel empty"><h2>{title}</h2><p>{text}</p>{action && <button className="primary" onClick={onAction}>{action}</button>}</section>
}

function AuthScreen({ onLocal, say }: { onLocal: () => void; say: (m: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  async function submit() {
    setBusy(true)
    try {
      if (creating) {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
        if (error) throw error
        say('Conta criada! Se o Supabase pedir confirmação, abra o link do e-mail e depois entre.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (e) {
      say(e instanceof Error ? e.message : 'Não foi possível entrar.')
    } finally { setBusy(false) }
  }
  return (
    <div className="auth-wrap">
      <section className="auth-card">
        <p className="stamp">WANTED</p>
        <h1>OP RPG<br /><span>Mesa Virtual</span></h1>
        <p className="muted">O site do sistema que você mandou: mesa em grade com tokens, iniciativa e chat em tempo real, fichas automatizadas e compêndio — para a tripulação jogar de qualquer lugar.</p>
        {!supabaseConfigured && <p className="warn">O Supabase ainda não foi configurado neste deploy (faltam VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY). Você pode testar tudo no modo local, neste aparelho.</p>}
        {supabaseConfigured && (
          <form onSubmit={e => { e.preventDefault(); void submit() }}>
            {creating && <label>Nome de pirata<input value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" placeholder="Como a tripulação te chama" /></label>}
            <label>E-mail<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
            <label>Senha<input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete={creating ? 'new-password' : 'current-password'} /></label>
            <button className="primary big" disabled={busy}>{busy ? 'Embarcando…' : creating ? 'Criar conta e embarcar' : 'Entrar na mesa'}</button>
            <button type="button" className="ghost" onClick={() => setCreating(!creating)}>{creating ? 'Já tenho conta' : 'Ainda não tenho conta'}</button>
            {!creating && <button type="button" className="ghost" onClick={async () => {
              if (!email) { say('Preencha o e-mail para receber o link de recuperação.'); return }
              const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
              say(error ? error.message : 'Link de recuperação enviado para o seu e-mail.')
            }}>Esqueci a senha</button>}
          </form>
        )}
        <button className="secondary big" onClick={onLocal}>Testar no modo local (sem conta)</button>
        <small className="muted">No modo local, mesas e fichas ficam salvas só neste navegador. Para jogar com a tripulação, use a conta.</small>
      </section>
    </div>
  )
}

function Mesas({ state, userId, mode, onOpen, onCreate, onJoin, say }: {
  state: State; userId: string; mode: Mode; say: (m: string) => void
  onOpen: (id: string) => void; onCreate: (name: string) => Promise<void>; onJoin: (code: string) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  return (
    <div className="page">
      <header className="page-head"><h1>Mesas da tripulação</h1><p>Crie uma mesa como Mestre ou entre com o código de convite que o Mestre te passar.</p></header>
      <div className="grid-2">
        <section className="panel">
          <h2>Nova mesa</h2>
          <form onSubmit={e => { e.preventDefault(); if (name.trim()) void onCreate(name.trim()) }}>
            <label>Nome da aventura<input value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Rumo à Grand Line" /></label>
            <button className="primary big">Criar mesa como Mestre</button>
          </form>
          <h2>Entrar por convite</h2>
          <form onSubmit={e => { e.preventDefault(); if (code.trim()) void onJoin(code) }}>
            <label>Código de convite<input value={code} onChange={e => setCode(e.target.value)} placeholder="cole o código aqui" /></label>
            <button className="secondary big">Entrar na mesa</button>
          </form>
          {mode === 'local' && <p className="muted">Modo local: convites só funcionam entre mesas deste mesmo aparelho. Publique com Supabase para a tripulação entrar de verdade.</p>}
        </section>
        <section className="panel">
          <h2>Suas mesas</h2>
          {!state.campaigns.length && <p className="muted">Nenhuma mesa ainda. Crie a primeira e chame a tripulação pelo código de convite.</p>}
          {state.campaigns.map(c => {
            const members = state.members.filter(m => m.campaign_id === c.id)
            const role = c.owner_id === userId ? 'Mestre' : members.find(m => m.user_id === userId)?.role === 'spectator' ? 'Espectador' : 'Jogador'
            return (
              <article key={c.id} className="list-card">
                <div><strong>{c.name}</strong><small>{role} · {members.length} membro(s) · rodada {c.round}</small>
                  <small>Convite: <code>{c.invite_code}</code></small></div>
                <div className="row">
                  <button className="ghost" onClick={() => { void navigator.clipboard?.writeText(c.invite_code); say('Código de convite copiado.') }}>Copiar convite</button>
                  <button className="primary" onClick={() => onOpen(c.id)}>Abrir mesa</button>
                </div>
              </article>
            )
          })}
        </section>
      </div>
    </div>
  )
}

function Room(props: {
  campaign: Campaign; state: State; userId: string; role: Member['role'] | null
  presence: string[]; say: (m: string) => void
  addRoll: (label: string, formula: string, detail: string, total: number, characterId?: string | null) => Roll
  saveCampaign: (c: Campaign) => void; saveToken: (t: Token) => void; saveInitiative: (e: InitiativeEntry) => void
  saveCharacter: (c: Character) => void
  deleteToken: (id: string) => void; deleteInitiative: (id: string) => void
  gmNotes: string; saveGmNotes: (n: string) => void; sendChat: (b: string) => void
  openSheet: (id: string) => void
}) {
  const { campaign, state, userId, role, say } = props
  const isGM = role === 'gm'
  const readOnly = role === 'spectator'
  const tokens = state.tokens.filter(t => t.campaign_id === campaign.id)
  const initiative = state.initiative.filter(e => e.campaign_id === campaign.id)
    .sort((a, b) => b.score - a.score || a.sort_order - b.sort_order)
  const characters = state.characters.filter(c => c.campaign_id === campaign.id)
  const members = state.members.filter(m => m.campaign_id === campaign.id)
  const rolls = state.rolls.filter(r => r.campaign_id === campaign.id)
  const chat = state.chat.filter(m => m.campaign_id === campaign.id)
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null)
  const [npcName, setNpcName] = useState('')
  const [chatText, setChatText] = useState('')
  const [tab, setTab] = useState<'iniciativa' | 'chat' | 'rolagens'>('iniciativa')
  const mapRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: string; moved: boolean } | null>(null)
  const selected = tokens.find(t => t.id === selectedTokenId) ?? null
  const selectedChar = selected?.character_id ? state.characters.find(c => c.id === selected.character_id) : undefined
  const canMove = (t: Token) => !readOnly && (isGM || (t.character_id != null && state.characters.find(c => c.id === t.character_id)?.owner_id === userId))

  function cellFromEvent(e: React.PointerEvent) {
    const rect = mapRef.current!.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * campaign.grid_cols)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * campaign.grid_rows)
    return { x: Math.max(0, Math.min(campaign.grid_cols - 1, x)), y: Math.max(0, Math.min(campaign.grid_rows - 1, y)) }
  }

  function addTokenForCharacter(c: Character) {
    if (tokens.some(t => t.character_id === c.id)) { say('Esse personagem já tem token no mapa.'); return }
    const d = derived(c.sheet)
    props.saveToken({
      id: uid(), campaign_id: campaign.id, character_id: c.id, label: c.sheet.name,
      x: tokens.length % campaign.grid_cols, y: Math.floor(tokens.length / campaign.grid_cols) % campaign.grid_rows,
      is_npc: false, hp_current: c.sheet.hpCurrent, hp_max: d.hpMax, pp_current: c.sheet.ppCurrent, pp_max: d.ppMax,
      conditions: c.sheet.conditions,
    })
  }
  function addNpcToken() {
    if (!npcName.trim()) return
    props.saveToken({
      id: uid(), campaign_id: campaign.id, character_id: null, label: npcName.trim(),
      x: tokens.length % campaign.grid_cols, y: Math.floor(tokens.length / campaign.grid_cols) % campaign.grid_rows,
      is_npc: true, hp_current: 20, hp_max: 20, pp_current: 8, pp_max: 8, conditions: [],
    })
    setNpcName('')
  }
  function addToInitiative(label: string, bonus: number, characterId: string | null, tokenId: string | null,
    hp: [number | null, number | null], pp: [number | null, number | null], defense: number | null) {
    props.saveInitiative({
      id: uid(), campaign_id: campaign.id, character_id: characterId, token_id: tokenId, label,
      score: 0, initiative_bonus: bonus, hp_current: hp[0], hp_max: hp[1], pp_current: pp[0], pp_max: pp[1],
      defense, conditions: [], sort_order: initiative.length,
    })
  }
  function rollAllInitiative() {
    initiative.forEach((e, i) => {
      const r = rollD20(e.initiative_bonus)
      props.saveInitiative({ ...e, score: r.total, sort_order: i })
    })
    say('Iniciativa rolada para todos. Quem tirou mais começa!')
  }
  function nextTurn() {
    if (!initiative.length) return
    const idx = initiative.findIndex(e => e.id === campaign.turn_initiative_id)
    const current = idx >= 0 ? initiative[idx] : null
    if (current && current.conditions.length) {
      const conditions = current.conditions
        .map(c => ({ ...c, rounds: c.rounds - 1 })).filter(c => c.rounds > 0)
      props.saveInitiative({ ...current, conditions })
      const tok = current.token_id ? tokens.find(t => t.id === current.token_id) : undefined
      if (tok) props.saveToken({ ...tok, conditions })
    }
    const nextIdx = idx + 1 >= initiative.length ? 0 : idx + 1
    props.saveCampaign({
      ...campaign,
      turn_initiative_id: initiative[nextIdx].id,
      round: idx + 1 >= initiative.length && idx >= 0 ? campaign.round + 1 : campaign.round,
    })
  }
  function adjustParticipant(deltaHp: number, deltaPp: number) {
    if (!selected) return
    const hp = selected.hp_current == null ? null : Math.max(0, Math.min(selected.hp_max ?? 999, selected.hp_current + deltaHp))
    const pp = selected.pp_current == null ? null : Math.max(0, Math.min(selected.pp_max ?? 999, selected.pp_current + deltaPp))
    props.saveToken({ ...selected, hp_current: hp, pp_current: pp })
    const entry = initiative.find(e => e.token_id === selected.id)
    if (entry) props.saveInitiative({ ...entry, hp_current: hp, pp_current: pp })
    if (selectedChar && (deltaHp !== 0 || deltaPp !== 0)) {
      const sheet = { ...selectedChar.sheet }
      if (hp != null) {
        let dmg = sheet.hpCurrent - hp
        if (dmg > 0 && sheet.hpTemp > 0) { const absorbed = Math.min(sheet.hpTemp, dmg); sheet.hpTemp -= absorbed; dmg -= absorbed }
        sheet.hpCurrent = Math.max(0, sheet.hpCurrent - dmg)
        if (deltaHp > 0) sheet.hpCurrent = Math.min(derived(sheet).hpMax, hp)
      }
      if (pp != null) sheet.ppCurrent = pp
      props.saveCharacter({ ...selectedChar, sheet })
    }
  }
  function toggleCondition(name: string) {
    if (!selected) return
    const has = selected.conditions.some(c => c.name === name)
    const conditions: ActiveCondition[] = has
      ? selected.conditions.filter(c => c.name !== name)
      : [...selected.conditions, { name, rounds: 3 }]
    props.saveToken({ ...selected, conditions })
    const entry = initiative.find(e => e.token_id === selected.id)
    if (entry) props.saveInitiative({ ...entry, conditions })
  }

  return (
    <div className="page room-page">
      <header className="page-head row-between">
        <div><h1>{campaign.name}</h1>
          <p>{isGM ? 'Você é o Mestre' : role === 'spectator' ? 'Você está assistindo' : 'Você é jogador'} · rodada {campaign.round} · convite <code>{campaign.invite_code}</code></p></div>
        <div className="presence" title="Online agora">
          {props.presence.length ? props.presence.map(n => <span key={n} className="tag">● {n}</span>) : <span className="tag">● você</span>}
        </div>
      </header>

      <div className="room-layout">
        <section className="panel map-panel">
          <div className="row-between wrap">
            <h2>Mapa — {SCENES.find(s => s.id === campaign.scene)?.name}</h2>
            {isGM && (
              <div className="row wrap">
                <select aria-label="Cenário" value={campaign.scene} onChange={e => props.saveCampaign({ ...campaign, scene: e.target.value })}>
                  {SCENES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <label className="inline">Colunas<input type="number" min={6} max={40} value={campaign.grid_cols}
                  onChange={e => props.saveCampaign({ ...campaign, grid_cols: Math.max(6, Math.min(40, Number(e.target.value) || 16)) })} /></label>
                <label className="inline">Linhas<input type="number" min={6} max={40} value={campaign.grid_rows}
                  onChange={e => props.saveCampaign({ ...campaign, grid_rows: Math.max(6, Math.min(40, Number(e.target.value) || 12)) })} /></label>
              </div>
            )}
          </div>

          <div ref={mapRef} className={`map scene-${campaign.scene}`}
            style={{ aspectRatio: `${campaign.grid_cols} / ${campaign.grid_rows}`, backgroundSize: `${100 / campaign.grid_cols}% ${100 / campaign.grid_rows}%` }}>
            <div className="scene-art" aria-hidden />
            {tokens.map(t => {
              const turn = initiative.find(e => e.token_id === t.id)?.id === campaign.turn_initiative_id
              return (
                <button key={t.id} type="button"
                  className={`token${t.is_npc ? ' npc' : ''}${turn ? ' turn' : ''}${selectedTokenId === t.id ? ' selected' : ''}`}
                  style={{ left: `${((t.x + 0.5) / campaign.grid_cols) * 100}%`, top: `${((t.y + 0.5) / campaign.grid_rows) * 100}%`, width: `${Math.min(11, 92 / campaign.grid_cols)}%` }}
                  title={`${t.label}${t.hp_current != null ? ` · PV ${t.hp_current}/${t.hp_max}` : ''}`}
                  onPointerDown={e => {
                    setSelectedTokenId(t.id)
                    if (!canMove(t)) return
                    dragRef.current = { id: t.id, moved: false }
                    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
                  }}
                  onPointerMove={e => {
                    if (!dragRef.current || dragRef.current.id !== t.id) return
                    const cell = cellFromEvent(e)
                    if (cell.x !== t.x || cell.y !== t.y) { dragRef.current.moved = true; props.saveToken({ ...t, ...cell }) }
                  }}
                  onPointerUp={() => { dragRef.current = null }}
                >
                  <span className="token-face">{t.label.slice(0, 2).toUpperCase()}</span>
                  <span className="token-name">{t.label}</span>
                  {t.hp_max != null && t.hp_current != null && (
                    <span className="token-hp"><i style={{ width: `${Math.max(0, Math.min(100, (t.hp_current / Math.max(1, t.hp_max)) * 100))}%` }} /></span>
                  )}
                </button>
              )
            })}
            {!tokens.length && <p className="map-empty">Mapa vazio. Adicione os personagens da mesa ou um NPC aqui embaixo.</p>}
          </div>

          {!readOnly && (
            <div className="row wrap token-tools">
              {characters.map(c => (
                <button key={c.id} className="secondary" onClick={() => addTokenForCharacter(c)}>+ Token de {c.sheet.name}</button>
              ))}
              {isGM && <>
                <input value={npcName} onChange={e => setNpcName(e.target.value)} placeholder="Nome do NPC / inimigo" aria-label="Nome do NPC" />
                <button className="secondary" onClick={addNpcToken}>+ NPC</button>
              </>}
              {!characters.length && <span className="muted">Nenhuma ficha nesta mesa ainda — crie em Fichas e vincule à mesa.</span>}
            </div>
          )}

          {selected && (
            <article className="participant">
              <div className="row-between wrap">
                <h3>{selected.label} {selected.is_npc && <span className="tag">NPC</span>}</h3>
                <div className="row">
                  {selectedChar && <button className="ghost" onClick={() => props.openSheet(selectedChar.id)}>Abrir ficha</button>}
                  {(isGM || canMove(selected)) && <button className="ghost danger" onClick={() => { props.deleteToken(selected.id); setSelectedTokenId(null) }}>Remover token</button>}
                </div>
              </div>
              <p>PV <strong>{selected.hp_current ?? '—'}/{selected.hp_max ?? '—'}</strong> · PP <strong>{selected.pp_current ?? '—'}/{selected.pp_max ?? '—'}</strong>
                {selected.conditions.length > 0 && <> · {selected.conditions.map(c => `${c.name} (${c.rounds})`).join(', ')}</>}</p>
              {!readOnly && (isGM || canMove(selected)) && (
                <>
                  <div className="row wrap">
                    <button className="secondary" onClick={() => adjustParticipant(-1, 0)}>−1 PV</button>
                    <button className="secondary" onClick={() => adjustParticipant(-5, 0)}>−5 PV</button>
                    <button className="secondary" onClick={() => adjustParticipant(1, 0)}>+1 PV</button>
                    <button className="secondary" onClick={() => adjustParticipant(5, 0)}>+5 PV</button>
                    <button className="secondary" onClick={() => adjustParticipant(0, -1)}>−1 PP</button>
                    <button className="secondary" onClick={() => adjustParticipant(0, 1)}>+1 PP</button>
                  </div>
                  <div className="row wrap conditions-row">
                    {CONDITION_NAMES.slice(0, 10).map(name => (
                      <button key={name} className={selected.conditions.some(c => c.name === name) ? 'chip on' : 'chip'}
                        onClick={() => toggleCondition(name)}>{name}</button>
                    ))}
                  </div>
                </>
              )}
            </article>
          )}
        </section>

        <aside className="panel side-panel">
          <div className="tabs" role="tablist">
            {(['iniciativa', 'chat', 'rolagens'] as const).map(t => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
                {t === 'iniciativa' ? 'Iniciativa' : t === 'chat' ? 'Chat' : 'Rolagens'}
              </button>
            ))}
          </div>

          {tab === 'iniciativa' && (
            <div>
              {isGM && <div className="row wrap">
                <button className="primary" onClick={rollAllInitiative}>Rolar iniciativa de todos</button>
                <button className="secondary" onClick={nextTurn}>Próximo turno →</button>
              </div>}
              <ol className="initiative">
                {initiative.map(e => (
                  <li key={e.id} className={campaign.turn_initiative_id === e.id ? 'turn' : ''}>
                    <strong>{e.score || '—'}</strong>
                    <span>{e.label}<small>PV {e.hp_current ?? '—'}/{e.hp_max ?? '—'} · PP {e.pp_current ?? '—'}/{e.pp_max ?? '—'}
                      {e.conditions.length > 0 && ` · ${e.conditions.map(c => `${c.name} (${c.rounds})`).join(', ')}`}</small></span>
                    {isGM && <button className="ghost" aria-label={`Remover ${e.label}`} onClick={() => props.deleteInitiative(e.id)}>✕</button>}
                  </li>
                ))}
              </ol>
              {!initiative.length && <p className="muted">Ninguém na iniciativa. Adicione os tokens e role para todos.</p>}
              {isGM && <div className="row wrap">
                {tokens.filter(t => !initiative.some(e => e.token_id === t.id)).map(t => {
                  const c = t.character_id ? state.characters.find(x => x.id === t.character_id) : undefined
                  return <button key={t.id} className="secondary" onClick={() => addToInitiative(
                    t.label, c ? derived(c.sheet).initiativeBonus : 0, t.character_id, t.id,
                    [t.hp_current, t.hp_max], [t.pp_current, t.pp_max], c?.sheet.cr ?? null)}>+ {t.label}</button>
                })}
              </div>}
              <h3>Tripulação na mesa</h3>
              <ul className="members">
                {members.map(m => <li key={m.user_id}>{m.display_name || 'Pirata'} <span className="tag">{m.role === 'gm' ? 'Mestre' : m.role === 'spectator' ? 'Espectador' : 'Jogador'}</span></li>)}
              </ul>
              {isGM && <>
                <h3>Notas do Mestre <small className="muted">(só você vê)</small></h3>
                <textarea rows={5} value={props.gmNotes} placeholder="Segredos, encontros, recompensas…"
                  onChange={e => props.saveGmNotes(e.target.value)} />
              </>}
            </div>
          )}

          {tab === 'chat' && (
            <div className="chat">
              <div className="chat-list">
                {chat.map(m => <p key={m.id}><strong>{m.display_name || 'Pirata'}:</strong> {m.body}</p>)}
                {!chat.length && <p className="muted">Silêncio no convés. Fale com a tripulação!</p>}
              </div>
              {!readOnly && <form className="row" onSubmit={e => { e.preventDefault(); if (chatText.trim()) { props.sendChat(chatText.trim()); setChatText('') } }}>
                <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Mensagem para a mesa" aria-label="Mensagem" />
                <button className="primary">Enviar</button>
              </form>}
            </div>
          )}

          {tab === 'rolagens' && (
            <div>
              <QuickDice addRoll={(l, f, d, t) => props.addRoll(l, f, d, t)} />
              <ul className="roll-list">
                {rolls.slice(0, 40).map(r => <li key={r.id}><strong>{r.total}</strong> {r.label}<small>{r.detail} · {new Date(r.created_at).toLocaleTimeString('pt-BR')}</small></li>)}
              </ul>
              {!rolls.length && <p className="muted">Nenhuma rolagem nesta mesa ainda.</p>}
            </div>
          )}
        </aside>
      </div>
      <span hidden>{userId}</span>
    </div>
  )
}

function QuickDice({ addRoll }: { addRoll: (label: string, formula: string, detail: string, total: number) => void }) {
  const [expr, setExpr] = useState('1d20')
  return (
    <div className="quick-dice">
      <div className="row wrap">
        {[4, 6, 8, 10, 12, 20, 100].map(d => (
          <button key={d} className="die" onClick={() => { const r = rollExpression(`1d${d}`)!; addRoll(`d${d}`, r.formula, r.detail, r.total) }}>d{d}</button>
        ))}
      </div>
      <form className="row" onSubmit={e => {
        e.preventDefault()
        const r = rollExpression(expr)
        if (r) addRoll(expr, r.formula, r.detail, r.total)
      }}>
        <input value={expr} onChange={e => setExpr(e.target.value)} aria-label="Expressão de dados" placeholder="Ex.: 2d6+3" />
        <button className="primary">Rolar</button>
      </form>
    </div>
  )
}

function Fichas(props: {
  state: State; userId: string; roleOf: (cid: string | null) => Member['role'] | null
  activeId: string | null; setActiveId: (id: string | null) => void
  saveCharacter: (c: Character) => void
  addRoll: (label: string, formula: string, detail: string, total: number, characterId?: string | null) => Roll
  say: (m: string) => void; onCreate: (campaignId: string | null) => void; onDelete: (id: string) => void
}) {
  const [campaignId, setCampaignId] = useState<string>('')
  const active = props.state.characters.find(c => c.id === props.activeId) ?? props.state.characters[0] ?? null
  return (
    <div className="page">
      <header className="page-head"><h1>Fichas WANTED</h1>
        <p>Escolha espécie e estilo: características, salvaguardas, PV e PP entram sozinhos, pelo nível.</p></header>
      <section className="panel row wrap">
        <select aria-label="Mesa da nova ficha" value={campaignId} onChange={e => setCampaignId(e.target.value)}>
          <option value="">Sem mesa (só minha)</option>
          {props.state.campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="primary" onClick={() => props.onCreate(campaignId || null)}>+ Nova ficha</button>
        {props.state.characters.map(c => (
          <button key={c.id} className={active?.id === c.id ? 'chip on' : 'chip'} onClick={() => props.setActiveId(c.id)}>
            {c.sheet.name} · Nv {c.sheet.level}
          </button>
        ))}
      </section>
      {active
        ? <SheetView key={active.id} character={active} state={props.state} userId={props.userId}
            role={props.roleOf(active.campaign_id)} saveCharacter={props.saveCharacter}
            addRoll={props.addRoll} say={props.say} onDelete={() => props.onDelete(active.id)} />
        : <Empty title="Nenhuma ficha ainda" text="Crie a primeira ficha: espécie e estilo montam PV, PP, salvaguardas e características automaticamente." />}
    </div>
  )
}

function SheetView(props: {
  character: Character; state: State; userId: string; role: Member['role'] | null
  saveCharacter: (c: Character) => void
  addRoll: (label: string, formula: string, detail: string, total: number, characterId?: string | null) => Roll
  say: (m: string) => void; onDelete: () => void
}) {
  const { character, say } = props
  const sheet = character.sheet
  const canEdit = character.owner_id === props.userId || props.role === 'gm'
  const d = derived(sheet)
  const sp = speciesOf(sheet)
  const st = styleOf(sheet)
  const prof = profBonus(sheet.level)
  const [mode, setMode] = useState<'normal' | 'vantagem' | 'desvantagem'>('normal')
  const [tab, setTab] = useState<'combate' | 'caracteristicas' | 'poderes' | 'historia'>('combate')

  function update(patchSheet: Partial<Sheet>) {
    if (!canEdit) { say('Você não pode editar esta ficha.'); return }
    const next = applySheetChange(sheet, { ...sheet, ...patchSheet })
    props.saveCharacter({ ...character, name: next.name, sheet: next })
  }
  function rollCheck(label: string, modifier: number) {
    const r = rollD20(modifier, mode)
    props.addRoll(`${sheet.name} · ${label}${r.natural === 20 ? ' · CRÍTICO!' : r.natural === 1 ? ' · falha crítica' : ''}`, r.formula, r.detail, r.total, character.id)
  }
  function rollDamage(label: string, expr: string) {
    const r = rollExpression(expr)
    if (!r) { say(`Expressão de dano inválida: ${expr}`); return }
    props.addRoll(`${sheet.name} · dano ${label}`, r.formula, r.detail, r.total, character.id)
  }

  return (
    <div className="sheet-layout">
      <aside className="panel wanted">
        <p className="stamp">WANTED</p>
        <div className="portrait" aria-hidden>{sheet.name.slice(0, 1).toUpperCase()}</div>
        <label>Nome<input disabled={!canEdit} value={sheet.name} onChange={e => update({ name: e.target.value })} /></label>
        <label>Alcunha<input disabled={!canEdit} value={sheet.nickname} onChange={e => update({ nickname: e.target.value })} placeholder="Ex.: Chapéu de Palha" /></label>
        <div className="grid-2 tight">
          <label>Espécie
            <select disabled={!canEdit} value={sheet.speciesId} onChange={e => update({ speciesId: e.target.value, variant: '', speedOverride: null, hpBaseOverride: null })}>
              {SPECIES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></label>
          <label>Variante
            <select disabled={!canEdit} value={sheet.variant} onChange={e => update({ variant: e.target.value })}>
              <option value="">—</option>
              {sp.variants.map(v => <option key={v} value={v}>{v}</option>)}
            </select></label>
          <label>Estilo de luta (classe)
            <select disabled={!canEdit} value={sheet.styleId} onChange={e => update({ styleId: e.target.value })}>
              {STYLES.map(s => <option key={s.id} value={s.id}>{s.name}{s.exclusive ? ' ★' : ''} (d{s.hitDie})</option>)}
            </select></label>
          <label>Nível
            <input disabled={!canEdit} type="number" min={1} max={20} value={sheet.level}
              onChange={e => update({ level: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} /></label>
          <label>Profissão<input disabled={!canEdit} value={sheet.profession} onChange={e => update({ profession: e.target.value })} list="profissoes" /></label>
          <label>Antecedente<input disabled={!canEdit} value={sheet.background} onChange={e => update({ background: e.target.value })} /></label>
        </div>
        <datalist id="profissoes">{EXTRA_CARDS.filter(c => c.category === 'Profissões').map(c => <option key={c.name} value={c.name} />)}</datalist>
        <p className="bounty">Recompensa <input disabled={!canEdit} value={sheet.bounty} onChange={e => update({ bounty: e.target.value })} placeholder="฿ 0" aria-label="Recompensa" /></p>

        <div className="bar-block">
          <div className="row-between"><strong>PV {sheet.hpCurrent}/{d.hpMax}</strong><span className="muted">temp {sheet.hpTemp}</span></div>
          <div className="bar hp"><i style={{ width: `${Math.max(0, Math.min(100, (sheet.hpCurrent / d.hpMax) * 100))}%` }} /></div>
          <small className="muted">{d.hpAccount}</small>
          <div className="row wrap">
            <button className="secondary" disabled={!canEdit} onClick={() => update({ hpCurrent: Math.max(0, sheet.hpCurrent - 1) })}>−1</button>
            <button className="secondary" disabled={!canEdit} onClick={() => update({ hpCurrent: Math.min(d.hpMax, sheet.hpCurrent + 1) })}>+1</button>
            <button className="secondary" disabled={!canEdit} onClick={() => update({ hpTemp: sheet.hpTemp + 5 })}>+5 temp</button>
          </div>
        </div>
        <div className="bar-block">
          <div className="row-between"><strong>PP {sheet.ppCurrent}/{d.ppMax}</strong><span className="muted">4 × nível</span></div>
          <div className="bar pp"><i style={{ width: `${Math.max(0, Math.min(100, (sheet.ppCurrent / d.ppMax) * 100))}%` }} /></div>
          <div className="row wrap">
            <button className="secondary" disabled={!canEdit} onClick={() => update({ ppCurrent: Math.max(0, sheet.ppCurrent - 1) })}>−1 PP</button>
            <button className="secondary" disabled={!canEdit} onClick={() => update({ ppCurrent: Math.min(d.ppMax, sheet.ppCurrent + 1) })}>+1 PP</button>
          </div>
        </div>
        <dl className="stats">
          <div><dt>CR</dt><dd><input disabled={!canEdit} type="number" value={sheet.cr} onChange={e => update({ cr: Number(e.target.value) || 10 })} aria-label="Classe de Resistência" /></dd></div>
          <div><dt>Proficiência</dt><dd>{fmtMod(prof)}</dd></div>
          <div><dt>Deslocamento</dt><dd>{d.speed} m <small>(nado {d.swim} m)</small></dd></div>
          <div><dt>Iniciativa</dt><dd>{fmtMod(d.initiativeBonus)}</dd></div>
          <div><dt>Dados de Vida</dt><dd>{sheet.level - sheet.hitDiceUsed}/{sheet.level} d{d.hitDie}</dd></div>
          <div><dt>Bellys</dt><dd><input disabled={!canEdit} value={sheet.bellys} onChange={e => update({ bellys: e.target.value })} aria-label="Bellys" /></dd></div>
        </dl>
        <div className="row wrap">
          <button className="secondary" disabled={!canEdit} onClick={() => {
            if (sheet.hitDiceUsed >= sheet.level) { say('Sem Dados de Vida disponíveis. Descanse longo.'); return }
            const r = rollExpression(`1d${d.hitDie}${fmtMod(mod(sheet.attrs.con))}`)!
            props.addRoll(`${sheet.name} · Dado de Vida`, r.formula, r.detail, r.total, character.id)
            update({ hitDiceUsed: sheet.hitDiceUsed + 1, hpCurrent: Math.min(d.hpMax, sheet.hpCurrent + Math.max(0, r.total)) })
          }}>Descanso curto (gastar Dado de Vida)</button>
          <button className="secondary" disabled={!canEdit} onClick={() => update({
            hpCurrent: d.hpMax, ppCurrent: d.ppMax, hpTemp: 0,
            hitDiceUsed: Math.max(0, sheet.hitDiceUsed - Math.floor(sheet.level / 2)),
          })}>Descanso longo</button>
        </div>
        <label>Mesa
          <select disabled={!canEdit} value={character.campaign_id ?? ''}
            onChange={e => props.saveCharacter({ ...character, campaign_id: e.target.value || null })}>
            <option value="">Sem mesa</option>
            {props.state.campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
        {character.owner_id === props.userId && <button className="ghost danger" onClick={() => { if (confirm(`Apagar a ficha de ${sheet.name}?`)) props.onDelete() }}>Apagar ficha</button>}
      </aside>

      <section className="panel sheet-main">
        <div className="row-between wrap">
          <h2>{sheet.name}{sheet.nickname ? `, ${sheet.nickname}` : ''}</h2>
          <div className="row" role="group" aria-label="Vantagem ou desvantagem">
            {(['normal', 'vantagem', 'desvantagem'] as const).map(m => (
              <button key={m} className={mode === m ? 'chip on' : 'chip'} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
        </div>

        <div className="attrs">
          {ATTRIBUTES.map(attr => {
            const value = sheet.attrs[attr.id]
            const m = mod(value)
            const saveProf = st.saves.includes(attr.name)
            return (
              <div key={attr.id} className="attr-card">
                <button className="attr-head" onClick={() => rollCheck(attr.name, m)} title={`Rolar ${attr.name}`}>
                  <span>{attr.name}</span><strong>{fmtMod(m)}</strong>
                </button>
                <input disabled={!canEdit} type="number" min={1} max={30} value={value} aria-label={`Valor de ${attr.name}`}
                  onChange={e => update({ attrs: { ...sheet.attrs, [attr.id]: Math.max(1, Math.min(30, Number(e.target.value) || 10)) } })} />
                <button className="ghost small" onClick={() => rollCheck(`Salvaguarda de ${attr.name}`, m + (saveProf ? prof : 0))}>
                  Salvaguarda {fmtMod(m + (saveProf ? prof : 0))}{saveProf ? ' ●' : ''}
                </button>
                {attr.skills.map(skill => {
                  const has = sheet.skillProf.includes(skill)
                  return (
                    <div key={skill} className="skill-row">
                      <input type="checkbox" disabled={!canEdit} checked={has} aria-label={`Proficiência em ${skill}`}
                        onChange={e => update({ skillProf: e.target.checked ? [...sheet.skillProf, skill] : sheet.skillProf.filter(s => s !== skill) })} />
                      <button className="ghost small grow" onClick={() => rollCheck(skill, m + (has ? prof : 0))}>
                        {skill} {fmtMod(m + (has ? prof : 0))}
                      </button>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
        <p className="muted">Salvaguardas ● vêm do estilo {st.name}: {st.saves.join(' e ')}. Atributo primário: {st.primary}. Toque num atributo, salvaguarda ou perícia para rolar d20 + modificador (+ proficiência quando tiver).</p>

        <div className="tabs" role="tablist">
          {([['combate', 'Ataques e técnicas'], ['caracteristicas', 'Características'], ['poderes', 'Haki e Akuma'], ['historia', 'História']] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>

        {tab === 'combate' && (
          <div>
            <h3>Ataques</h3>
            {sheet.attacks.map(a => (
              <div key={a.id} className="list-card">
                <div className="row wrap grow">
                  <input disabled={!canEdit} value={a.name} aria-label="Nome do ataque" onChange={e => update({ attacks: sheet.attacks.map(x => x.id === a.id ? { ...x, name: e.target.value } : x) })} />
                  <label className="inline">Acerto<input disabled={!canEdit} type="number" value={a.bonus} onChange={e => update({ attacks: sheet.attacks.map(x => x.id === a.id ? { ...x, bonus: Number(e.target.value) || 0 } : x) })} /></label>
                  <label className="inline">Dano<input disabled={!canEdit} value={a.damage} onChange={e => update({ attacks: sheet.attacks.map(x => x.id === a.id ? { ...x, damage: e.target.value } : x) })} /></label>
                  <label className="inline">Alcance<input disabled={!canEdit} value={a.range} onChange={e => update({ attacks: sheet.attacks.map(x => x.id === a.id ? { ...x, range: e.target.value } : x) })} /></label>
                </div>
                <div className="row">
                  <button className="primary" onClick={() => { rollCheck(`ataque ${a.name}`, a.bonus); rollDamage(a.name, a.damage) }}>Atacar + dano</button>
                  {canEdit && <button className="ghost" aria-label="Remover ataque" onClick={() => update({ attacks: sheet.attacks.filter(x => x.id !== a.id) })}>✕</button>}
                </div>
              </div>
            ))}
            {canEdit && <button className="secondary" onClick={() => update({ attacks: [...sheet.attacks, { id: uid(), name: 'Novo ataque', bonus: prof + mod(sheet.attrs.for), range: '1,5 m', damage: '1d8', type: '' }] })}>+ Ataque</button>}

            <h3>Técnicas <small className="muted">(usar desconta o PP)</small></h3>
            {sheet.techniques.map(t => (
              <div key={t.id} className="list-card">
                <div className="grow">
                  <div className="row wrap">
                    <input disabled={!canEdit} value={t.name} aria-label="Nome da técnica" onChange={e => update({ techniques: sheet.techniques.map(x => x.id === t.id ? { ...x, name: e.target.value } : x) })} />
                    <label className="inline">Custo PP<input disabled={!canEdit} type="number" min={0} value={t.cost} onChange={e => update({ techniques: sheet.techniques.map(x => x.id === t.id ? { ...x, cost: Math.max(0, Number(e.target.value) || 0) } : x) })} /></label>
                    <label className="inline">Dano<input disabled={!canEdit} value={t.damage} placeholder="2d6+3" onChange={e => update({ techniques: sheet.techniques.map(x => x.id === t.id ? { ...x, damage: e.target.value } : x) })} /></label>
                    <label className="inline">Grau<input disabled={!canEdit} value={t.grade} onChange={e => update({ techniques: sheet.techniques.map(x => x.id === t.id ? { ...x, grade: e.target.value } : x) })} /></label>
                  </div>
                  <input disabled={!canEdit} value={t.desc} placeholder="Descrição, alcance, duração, requisito…" aria-label="Descrição da técnica"
                    onChange={e => update({ techniques: sheet.techniques.map(x => x.id === t.id ? { ...x, desc: e.target.value } : x) })} />
                </div>
                <div className="row">
                  <button className="primary" disabled={!canEdit} onClick={() => {
                    if (sheet.ppCurrent < t.cost) { say(`PP insuficiente: ${t.name} custa ${t.cost} PP e você tem ${sheet.ppCurrent}.`); return }
                    update({ ppCurrent: sheet.ppCurrent - t.cost })
                    if (t.damage.trim()) rollDamage(t.name, t.damage)
                    else props.addRoll(`${sheet.name} · ${t.name}`, `−${t.cost} PP`, `custo ${t.cost} PP`, t.cost, character.id)
                  }}>Usar (−{t.cost} PP)</button>
                  {canEdit && <button className="ghost" aria-label="Remover técnica" onClick={() => update({ techniques: sheet.techniques.filter(x => x.id !== t.id) })}>✕</button>}
                </div>
              </div>
            ))}
            {canEdit && <button className="secondary" onClick={() => update({ techniques: [...sheet.techniques, { id: uid(), name: 'Nova técnica', cost: 1, grade: '', range: '', damage: '', duration: '', requirement: '', auxiliary: false, desc: '' }] })}>+ Técnica</button>}

            <h3>Condições ativas</h3>
            <div className="row wrap">
              {CONDITION_NAMES.map(name => {
                const active = sheet.conditions.find(c => c.name === name)
                return <button key={name} disabled={!canEdit} className={active ? 'chip on' : 'chip'}
                  onClick={() => update({ conditions: active ? sheet.conditions.filter(c => c.name !== name) : [...sheet.conditions, { name, rounds: 3 }] })}>
                  {name}{active ? ` (${active.rounds})` : ''}</button>
              })}
            </div>
          </div>
        )}

        {tab === 'caracteristicas' && (
          <div className="grid-2">
            <article className="feature-box">
              <h3>{sp.name}{sheet.variant ? ` · ${sheet.variant}` : ''}</h3>
              <p><strong>PV base:</strong> {sheet.hpBaseOverride ?? sp.hpBase} · <strong>Deslocamento:</strong> {sp.speed} m (nado {sp.swim} m)<br />
                <strong>Tamanho:</strong> {sp.size} · <strong>Preconceito:</strong> {sp.prejudice}<br />
                <strong>Ajuste de atributo:</strong> +1 em dois atributos ou +2 em um (aplique nos valores acima).</p>
              <p><strong>Benefício:</strong> {sp.benefit}</p>
              <p><strong>Dificuldade:</strong> {sp.difficulty}</p>
              <p><strong>Traços culturais:</strong> {sp.cultural}</p>
              <small className="muted">{sp.page}</small>
            </article>
            <article className="feature-box">
              <h3>{st.name}{st.exclusive ? ' ★ exclusivo' : ''}</h3>
              <p><strong>Dado de Vida:</strong> d{st.hitDie} · <strong>Salvaguardas:</strong> {st.saves.join(' e ')} · <strong>Primário:</strong> {st.primary}</p>
              <h4>Desbloqueadas até o nível {sheet.level}</h4>
              {st.features.filter(f => f.level <= sheet.level).map(f => (
                <p key={`${f.level}-${f.name}`}><span className="tag">Nv {f.level}</span> <strong>{f.name}.</strong> {f.desc}</p>
              ))}
              <h4>A desbloquear</h4>
              {st.features.filter(f => f.level > sheet.level).map(f => (
                <p key={`${f.level}-${f.name}`} className="locked"><span className="tag">Nv {f.level}</span> <strong>{f.name}.</strong> {f.desc}</p>
              ))}
              <small className="muted">{st.page}</small>
            </article>
            <label className="grow">Habilidades Básicas (HB) escolhidas
              <textarea disabled={!canEdit} rows={4} value={sheet.hb} onChange={e => update({ hb: e.target.value })} placeholder="Ex.: Sortudo, Primeiros Socorros…" /></label>
            <label className="grow">Treinamentos
              <textarea disabled={!canEdit} rows={4} value={sheet.trainings} onChange={e => update({ trainings: e.target.value })} /></label>
          </div>
        )}

        {tab === 'poderes' && (
          <div className="grid-2">
            <label>Haki da Observação<textarea disabled={!canEdit} rows={4} value={sheet.hakiObs} onChange={e => update({ hakiObs: e.target.value })} /></label>
            <label>Haki do Armamento<textarea disabled={!canEdit} rows={4} value={sheet.hakiArm} onChange={e => update({ hakiArm: e.target.value })} /></label>
            <label>Haki do Rei<textarea disabled={!canEdit} rows={3} value={sheet.hakiRei} onChange={e => update({ hakiRei: e.target.value })} /></label>
            <label>Pontos de Ambição<input disabled={!canEdit} type="number" min={0} value={sheet.ambition} onChange={e => update({ ambition: Math.max(0, Number(e.target.value) || 0) })} /></label>
            <label className="span-2">Akuma no Mi<textarea disabled={!canEdit} rows={4} value={sheet.akuma} onChange={e => update({ akuma: e.target.value })} placeholder="Fruta, categoria, poderes, fraquezas…" /></label>
            <label className="span-2">Equipamentos<textarea disabled={!canEdit} rows={5} value={sheet.equipment} onChange={e => update({ equipment: e.target.value })} placeholder="Armas, armadura, itens, munição…" /></label>
          </div>
        )}

        {tab === 'historia' && (
          <div className="grid-2">
            <label>Sonho<input disabled={!canEdit} value={sheet.dream} onChange={e => update({ dream: e.target.value })} /></label>
            <label>Caminho<input disabled={!canEdit} value={sheet.path} onChange={e => update({ path: e.target.value })} /></label>
            <label>Tripulação<input disabled={!canEdit} value={sheet.crew} onChange={e => update({ crew: e.target.value })} /></label>
            <label>Cargo<input disabled={!canEdit} value={sheet.role} onChange={e => update({ role: e.target.value })} /></label>
            <label>Altura<input disabled={!canEdit} value={sheet.height} onChange={e => update({ height: e.target.value })} /></label>
            <label>Peso / idade<input disabled={!canEdit} value={`${sheet.weight}${sheet.age ? ` · ${sheet.age}` : ''}`}
              onChange={e => update({ weight: e.target.value, age: '' })} /></label>
            <label>Singularidades<textarea disabled={!canEdit} rows={3} value={sheet.singularidades} onChange={e => update({ singularidades: e.target.value })} /></label>
            <label>Defeitos<textarea disabled={!canEdit} rows={3} value={sheet.defeitos} onChange={e => update({ defeitos: e.target.value })} /></label>
            <label>Código de Honra<input disabled={!canEdit} value={sheet.honor} onChange={e => update({ honor: e.target.value })} /></label>
            <label>Experiência (XP)<input disabled={!canEdit} type="number" min={0} value={sheet.xp} onChange={e => update({ xp: Math.max(0, Number(e.target.value) || 0) })} /></label>
            <label className="span-2">História e anotações<textarea disabled={!canEdit} rows={7} value={sheet.notes} onChange={e => update({ notes: e.target.value })} /></label>
          </div>
        )}
      </section>
    </div>
  )
}

function Dados({ rolls, addRoll, campaignName }: {
  rolls: Roll[]; campaignName?: string
  addRoll: (label: string, formula: string, detail: string, total: number, characterId?: string | null) => Roll
}) {
  const [mode, setMode] = useState<'normal' | 'vantagem' | 'desvantagem'>('normal')
  return (
    <div className="page">
      <header className="page-head"><h1>Dados</h1>
        <p>{campaignName ? `Rolagens visíveis para a mesa ${campaignName}.` : 'Abra uma mesa para as rolagens aparecerem para a tripulação.'}</p></header>
      <section className="panel">
        <div className="row wrap">
          {(['normal', 'vantagem', 'desvantagem'] as const).map(m => (
            <button key={m} className={mode === m ? 'chip on' : 'chip'} onClick={() => setMode(m)}>{m}</button>
          ))}
          <button className="primary" onClick={() => { const r = rollD20(0, mode); addRoll('Teste d20', r.formula, r.detail, r.total) }}>Rolar d20 ({mode})</button>
        </div>
        <QuickDice addRoll={(l, f, d, t) => addRoll(l, f, d, t)} />
      </section>
      <section className="panel">
        <h2>Histórico</h2>
        <ul className="roll-list">
          {rolls.slice(0, 60).map(r => <li key={r.id}><strong>{r.total}</strong> {r.label}<small>{r.detail} · {new Date(r.created_at).toLocaleString('pt-BR')}</small></li>)}
        </ul>
        {!rolls.length && <p className="muted">Nenhuma rolagem ainda. Role um dado aí em cima.</p>}
      </section>
    </div>
  )
}

function Compendium() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todas')
  const cards = useMemo(() => {
    const speciesCards = SPECIES.map(s => ({
      category: 'Espécies', name: s.name, page: s.page,
      desc: `PV base ${s.hpBase} · deslocamento ${s.speed} m (nado ${s.swim} m) · ${s.size} · preconceito ${s.prejudice}. Benefício: ${s.benefit} Dificuldade: ${s.difficulty} Traços culturais: ${s.cultural}${s.variants.length ? ` Variantes: ${s.variants.join(', ')}.` : ''}`,
    }))
    const styleCards = STYLES.flatMap(st => [
      { category: 'Estilos de Combate', name: `${st.name}${st.exclusive ? ' ★' : ''}`, page: st.page,
        desc: `Dado de Vida d${st.hitDie} · salvaguardas ${st.saves.join(' e ')} · atributo primário ${st.primary}. Características: ${st.features.map(f => `Nv ${f.level} ${f.name}`).join('; ')}.` },
      ...st.features.map(f => ({ category: 'Estilos de Combate', name: `${st.name} · ${f.name} (Nv ${f.level})`, page: st.page, desc: f.desc })),
    ])
    return [...speciesCards, ...styleCards, ...EXTRA_CARDS]
  }, [])
  const categories = ['Todas', ...new Set(cards.map(c => c.category))]
  const q = normalize(query)
  const shown = cards.filter(c =>
    (category === 'Todas' || c.category === category) &&
    (!q || normalize(`${c.name} ${c.desc} ${c.category}`).includes(q)))
  return (
    <div className="page">
      <header className="page-head"><h1>Compêndio</h1>
        <p>{cards.length} cartões dos livros do OP RPG 2.1, em resumo próprio com a página de referência. Busca funciona sem acento.</p></header>
      <section className="panel row wrap">
        <input className="grow" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar: electro, diable jambe, kairoseki, sangramento…" aria-label="Buscar no compêndio" />
        <div className="row wrap">
          {categories.map(c => <button key={c} className={category === c ? 'chip on' : 'chip'} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
      </section>
      <div className="cards">
        {shown.slice(0, 120).map((c, i) => (
          <article key={`${c.category}-${c.name}-${i}`} className="panel card">
            <span className="tag">{c.category}</span>
            <h3>{c.name}</h3><p>{c.desc}</p><small className="muted">{c.page}</small>
          </article>
        ))}
      </div>
      {shown.length > 120 && <p className="muted">Mostrando 120 de {shown.length} cartões — refine a busca.</p>}
      {!shown.length && <Empty title="Nada encontrado" text="Tente outro termo ou limpe o filtro de categoria." />}
    </div>
  )
}
