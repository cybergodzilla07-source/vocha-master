import { Routes, Route, Link, NavLink } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import Home from './pages/Home.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'

export function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-mark"><Ticket size={20} /></span>
      <span>VOCHA<b>MASTER</b></span>
    </Link>
  )
}

export default function App() {
  return (
    <div className="app">
      <div className="bg-orb orb-a" /><div className="bg-orb orb-b" />
      <header className="nav glass">
        <Logo />
        <nav>
          <NavLink to="/" end>Nyumbani</NavLink>
          <NavLink to="/jiunge">Jiunge</NavLink>
          <NavLink to="/ingia">Ingia</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jiunge" element={<Register />} />
          <Route path="/ingia" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer className="foot">VOCHA MASTER · Burudani tu. Nenosiri huhifadhiwa kwa usalama; hatuombi PIN ya pesa wala OTP.</footer>
    </div>
  )
}
