import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Users, CalendarDays, Smartphone, LogOut, Lock } from 'lucide-react'
import { supabase, NETWORKS } from '../supabase.js'

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setAllowed(null)
    supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => setAllowed(!!data))
  }, [session])

  if (session === undefined) return <section className="center"><p>Inapakia…</p></section>
  if (!session) return <Login />
  if (allowed === null) return <section className="center"><p>Inakagua ruhusa…</p></section>
  if (!allowed) return (
    <section className="center"><div className="glass form">
      <h2>Huna ruhusa</h2><p className="note">Akaunti hii si ya admin.</p>
      <button className="btn" onClick={() => supabase.auth.signOut()}>Ondoka</button>
    </div></section>
  )
  return <Dashboard />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  async function login(e) {
    e.preventDefault(); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setErr('Barua pepe au nenosiri si sahihi.')
  }
  return (
    <section className="center">
      <form className="glass form" onSubmit={login}>
        <h2><Lock size={22} /> Admin</h2>
        <label>Barua pepe<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Nenosiri<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-primary">INGIA</button>
      </form>
    </section>
  )
}

function Dashboard() {
  const [stats, setStats] = useState({ total: 0, today: 0, vodacom: 0, byNet: [] })
  const [recent, setRecent] = useState([])

  useEffect(() => {
    async function load() {
      const start = new Date(); start.setHours(0, 0, 0, 0)
      const count = q => q.then(r => r.count ?? 0)
      const head = () => supabase.from('participants').select('*', { count: 'exact', head: true })
      const [total, today, vodacom, ...nets] = await Promise.all([
        count(head()),
        count(head().gte('created_at', start.toISOString())),
        count(head().eq('network', 'Vodacom')),
        ...NETWORKS.map(n => count(head().eq('network', n.id))),
      ])
      setStats({ total, today, vodacom, byNet: NETWORKS.map((n, i) => ({ name: n.id, value: nets[i], color: n.color })) })
      const { data } = await supabase.from('participants').select('*').order('created_at', { ascending: false }).limit(10)
      setRecent(data || [])
    }
    load()
  }, [])

  const cards = [
    { icon: Users, label: 'Washiriki wote', v: stats.total },
    { icon: CalendarDays, label: 'Waliojisajili leo', v: stats.today },
    { icon: Smartphone, label: 'Vodacom', v: stats.vodacom },
  ]
  return (
    <section className="dash">
      <div className="dash-head">
        <h2>Dashibodi ya Admin</h2>
        <button className="btn" onClick={() => supabase.auth.signOut()}><LogOut size={16} /> Ondoka</button>
      </div>
      <div className="cards">
        {cards.map(({ icon: I, label, v }) => (
          <div className="glass card" key={label}><I size={22} /><span className="stat-num">{v}</span><small>{label}</small></div>
        ))}
      </div>
      <div className="glass chart">
        <h3>Usajili kwa mtandao</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={stats.byNet}>
            <XAxis dataKey="name" stroke="#a9a3c2" /><YAxis allowDecimals={false} stroke="#a9a3c2" />
            <Tooltip contentStyle={{ background: '#14101f', border: '1px solid #39ff14', borderRadius: 10 }} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {stats.byNet.map(d => <Cell key={d.name} fill={d.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="glass chart">
        <h3>Washiriki wa karibuni</h3>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Jina kamili</th><th>Username</th><th>Mtandao</th><th>Simu</th><th>Barua pepe</th><th>Muda</th></tr></thead>
          <tbody>{recent.map(r => (
            <tr key={r.id}><td>{r.name}</td><td>{r.username || '—'}</td><td>{r.network}</td><td>{r.phone || '—'}</td><td>{r.email || '—'}</td>
            <td>{new Date(r.created_at).toLocaleString('sw-TZ')}</td></tr>
          ))}</tbody>
        </table></div>
      </div>
    </section>
  )
}
