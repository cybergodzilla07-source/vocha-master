import { useMemo } from 'react'

export default function Reveal({ onClose }) {
  const bits = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 3,
    dur: 3 + Math.random() * 3,
    size: 6 + Math.random() * 8,
    color: ['#39ff14', '#a855f7', '#ffffff', '#ffd400', '#ff4d8d'][i % 5],
  })), [])
  return (
    <div className="reveal" role="dialog" aria-modal="true">
      {bits.map((b, i) => (
        <span key={i} className="confetti" style={{
          left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`,
          width: b.size, height: b.size * 1.6, background: b.color,
        }} />
      ))}
      <div className="reveal-box">
        <h1>😂 HUKU ZINABONDWA TU</h1>
        <h2>HUKU GCYBER NINANYONGA</h2>
        <h2 className="neon">TAFUTENI HELA</h2>
        <h2>NIMEWADANGANYA 😂</h2>
        <button className="btn btn-primary" onClick={onClose}>NIMEKUBALI</button>
      </div>
    </div>
  )
}
