import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Check, Loader2, MailCheck } from 'lucide-react'
import { supabase, NETWORKS } from '../supabase.js'
import Reveal from '../components/Reveal.jsx'

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', username: '', email: '', phone: '+255', password: '' })
  const [network, setNetwork] = useState('')
  const [error, setError] = useState('')
  const [stage, setStage] = useState('form') // form | loading | confirm | reveal
  const set = k => e => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.name.trim().split(/\s+/).filter(Boolean).length < 2) return setError('Weka jina kamili: jina la kwanza na la mwisho.')
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(form.username.trim())) return setError('Username: herufi, namba, _ au . (3 hadi 20).')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Weka barua pepe sahihi — utaitumia kuingia.')
    if (form.password.length < 6) return setError('Nenosiri liwe na herufi 6 au zaidi.')
    let phone = form.phone.replace(/[\s-]/g, '')
    if (/^0\d{9}$/.test(phone)) phone = '+255' + phone.slice(1)
    else if (/^255\d{9}$/.test(phone)) phone = '+' + phone
    if (!/^\+255\d{9}$/.test(phone)) return setError('Namba ya simu ianze na +255 (mfano +255712345678).')
    if (!network) return setError('Chagua mtandao mmoja.')
    setStage('loading')
    const wait = new Promise(r => setTimeout(r, 3000))
    const [{ data, error: err }] = await Promise.all([
      supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            name: form.name.trim(),
            username: form.username.trim().toLowerCase(),
            phone,
            network,
          },
        },
      }),
      wait,
    ])
    if (err) {
      setStage('form')
      return setError(/already|registered/i.test(err.message)
        ? 'Barua pepe hii tayari imesajiliwa. Jaribu kuingia.'
        : 'Imeshindwa kuhifadhi. Jaribu tena.')
    }
    setStage(data.session ? 'reveal' : 'confirm')
  }

  if (stage === 'loading') return (
    <section className="center">
      <div className="loader glass">
        <Loader2 className="spin" size={56} />
        <h2>Tunakagua nafasi yako…</h2>
        <div className="bar"><i /></div>
      </div>
    </section>
  )

  if (stage === 'confirm') return (
    <section className="center">
      <div className="glass form" style={{ textAlign: 'center', alignItems: 'center' }}>
        <MailCheck size={52} style={{ color: 'var(--neon)' }} />
        <h2>Karibu!</h2>
        <p className="note">Tumekutumia barua pepe ya kuthibitisha. Ifungue, bofya kiungo, kisha <Link to="/ingia">ingia hapa</Link>.</p>
      </div>
    </section>
  )

  if (stage === 'reveal') return <Reveal onClose={() => nav('/')} />

  return (
    <section className="center">
      <form className="glass form" onSubmit={submit} noValidate>
        <h2>Jisajili sasa</h2>
        <label>Jina kamili (la kwanza na la mwisho)
          <input value={form.name} onChange={set('name')} maxLength={80} placeholder="Mfano: Juma Mwenda" autoComplete="name" />
        </label>
        <label>Username (jina la mtumiaji)
          <input value={form.username} onChange={set('username')} maxLength={20} placeholder="juma_mwenda" autoComplete="username" />
        </label>
        <label>Barua pepe
          <input type="email" value={form.email} onChange={set('email')} placeholder="jina@mfano.com" autoComplete="email" />
        </label>
        <label>Nenosiri (la kuingia)
          <input type="password" value={form.password} onChange={set('password')} minLength={6} placeholder="Herufi 6 au zaidi" autoComplete="new-password" />
        </label>
        <label>Namba ya simu (+255)
          <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+255 712 345 678" inputMode="tel" autoComplete="tel" required />
        </label>

        <span className="lbl">Chagua mtandao wako</span>
        <div className="net-grid" role="radiogroup">
          {NETWORKS.map(n => (
            <button type="button" key={n.id} role="radio" aria-checked={network === n.id}
              className={`net-card ${network === n.id ? 'on' : ''}`} style={{ '--c': n.color }}
              onClick={() => setNetwork(n.id)}>
              {network === n.id && <Check className="tick" size={18} />}
              <i /><strong>{n.id}</strong><small>{n.tag}</small>
            </button>
          ))}
        </div>

        {error && <p className="err">{error}</p>}
        <button className="btn btn-primary" type="submit">TUMA USAJILI</button>
        <p className="note">Zawadi ni vocha ya TSh 5,000 tu. Nenosiri lako linahifadhiwa kwa usalama (hashed) na hutakiwi kuonana nalo. Hatuombi PIN ya pesa wala OTP.</p>
      </form>
    </section>
  )
}
