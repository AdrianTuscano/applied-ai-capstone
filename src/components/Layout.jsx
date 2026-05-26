import { useState } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import LoginScreen from '../features/auth/LoginScreen'

export default function Layout() {
  const { currentUser, logout } = useUser()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  function handleSearch(e) {
    e.preventDefault()
    if (q.trim()) {
      navigate(`/search?q=${encodeURIComponent(q.trim())}`)
      setQ('')
    }
  }

  if (!currentUser) return <LoginScreen />

  return (
    <>
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.75rem 1.25rem',
        borderBottom: '1px solid #e5e7eb',
        background: '#fff',
        flexWrap: 'wrap',
      }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.1rem', marginRight: 'auto' }}>
          DebateArena
        </Link>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.25rem' }}>
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search debates…"
            style={{ fontSize: '0.85rem', padding: '0.25rem 0.6rem', border: '1px solid #d1d5db', borderRadius: '6px', outline: 'none', width: '180px' }}
          />
          <button type="submit" style={{ fontSize: '0.82rem', padding: '0.25rem 0.6rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Search
          </button>
        </form>
        <Link to="/">Feed</Link>
        <Link to="/create">Create</Link>
        <Link to={`/profile/${currentUser.username}`} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            background: '#2563eb',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}>
            {currentUser.username[0].toUpperCase()}
          </div>
          <span style={{ fontSize: '0.9rem' }}>{currentUser.username}</span>
        </Link>
        {currentUser.isAdmin && <Link to="/admin">Admin</Link>}
        <button
          onClick={logout}
          style={{
            background: 'none',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            padding: '0.25rem 0.6rem',
            cursor: 'pointer',
            fontSize: '0.85rem',
            color: '#6b7280',
          }}
        >
          Logout
        </button>
      </nav>
      <main style={{ padding: '1rem', maxWidth: '860px', margin: '0 auto' }}>
        <Outlet />
      </main>
    </>
  )
}
