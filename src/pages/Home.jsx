import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, Users, Zap, Megaphone } from 'lucide-react'
import { supabase, NETWORKS } from '../supabase.js'

export default function Home() {
  const [count, setCount] = useState(null)
  useEffect(() => {
    supabase.rpc('participant_count').then(({ data }) => setCount(data ?? 0))
  }, [])
  return (
    <section className="hero">
      <div className="badge glass"><Zap size={14} /> 🎄 Zawadi za Desemba</div>
      <h1 className="display">KARIBU <span className="neon">VOCHA MASTER!</span></h1>
      <p className="sub">Jiunge sasa upate nafasi ya kushinda vocha bure!</p>

      <div className="banner glass">
        <Gift size={40} className="banner-icon" />
        <div>
          <strong>🎁 Zawadi za Desemba ziko hapa!</strong>
          <p>Jisajili kila siku kwa nafasi ya kushinda vocha. Kiwango ni vocha ya <b>TSh 5,000 tu</b>.</p>
        </div>
      </div>

      <div className="banner glass">
        <Megaphone size={40} className="banner-icon" />
        <div>
          <strong>{count === null ? '…' : count.toLocaleString()} washiriki tayari wamejiunga!</strong>
          <p>Usajili ni bure — jiunge nao leo.</p>
        </div>
      </div>

      <div className="stat glass">
        <Users size={22} />
        <div><span className="stat-num">{count === null ? '…' : count.toLocaleString()}</span>
        <small>Washiriki waliojisajili</small></div>
      </div>

      <div className="net-row">
        {NETWORKS.map(n => (
          <div key={n.id} className="net-chip glass" style={{ '--c': n.color }}>
            <i /> {n.id}
          </div>
        ))}
      </div>

      <Link to="/jiunge" className="btn btn-primary">JIUNGE SASA</Link>
      <p className="note">Zawadi ni vocha ya TSh 5,000 tu — hakuna kiasi kingine.</p>
    </section>
  )
}
