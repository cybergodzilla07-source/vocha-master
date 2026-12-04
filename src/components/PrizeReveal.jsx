import { useEffect, useMemo, useState } from 'react'
import { Gift } from 'lucide-react'

export default function PrizeReveal({ onClose }) {
  const [stage, setStage] = useState('closed') // closed | burst | words

  const bits = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    dur: 1.6 + Math.random() * 1.4,
    size: 6 + Math.random() * 9,
    color: ['#39ff14', '#a855f7', '#ffffff', '#ffd400', '#ff4d8d'][i % 5],
  })), [])

  useEffect(() => {
    if (stage !== 'burst') return
    const t = setTimeout(() => setStage('words'), 850)
    return () => clearTimeout(t)
  }, [stage])

  return (
    <div className="prize" role="dialog" aria-modal="true">
      {stage !== 'closed' && bits.map((b, i) => (
        <span key={i} className="confetti" style={{
          left: `${b.left}%`,
          animationDelay: `${b.delay}s`,
          animationDuration: `${b.dur}s`,
          width: b.size,
          height: b.size * 1.6,
          background: b.color,
        }} />
      ))}

      {stage === 'closed' && (
        <button className="prize-box" onClick={() => setStage('burst')}>
          <Gift size={88} />
          <strong>BOFYA KUFUNGUA ZAWADI</strong>
        </button>
      )}

      {stage === 'burst' && <div className="prize-burst"><Gift size={96} /></div>}

      {stage === 'words' && (
        <div className="prize-words">
          <div className="stack">
            {['HUKU', 'ZINABONDWA', 'TU', 'HUKU', 'GCYBER', 'NINANYONGA', 'TAFUTENI', 'HELA'].map((w, i) => (
              <span key={i} className={w === 'HELA' ? 'neon' : ''}
                style={{ animationDelay: `${0.05 + i * 0.16}s` }}>{w}</span>
            ))}
          </div>
          <p style={{ animationDelay: `${0.05 + 8 * 0.16}s` }}>MOTHERFUCKERS 😂</p>
          <button className="btn btn-primary" style={{ animationDelay: `${0.3 + 8 * 0.16}s` }} onClick={onClose}>SAWA</button>
        </div>
      )}
    </div>
  )
}
