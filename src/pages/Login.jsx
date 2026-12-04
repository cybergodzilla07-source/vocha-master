import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, LogIn } from 'lucide-react'
import { supabase } from '../supabase.js'
import PrizeReveal from '../components/PrizeReveal.jsx'

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [won, setWon] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setErr('Barua pepe au nenosiri si sahihi.')
    setWon(true)
  }

  if (won) return <PrizeReveal onClose={() => nav('/')} />

  return (
    <section className="center">
      <form className="glass form" onSubmit={submit}>
        <h2><Lock size={22} /> Ingia</h2>
        <label>Barua pepe
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>Nenosiri
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-primary" disabled={busy}>
          <LogIn size={18} /> {busy ? 'Inaingia…' : 'INGIA'}
        </button>
        <p className="note">Huna akaunti? <Link to="/jiunge">Jisajili hapa</Link>.</p>
      </form>
    </section>
  )
}
