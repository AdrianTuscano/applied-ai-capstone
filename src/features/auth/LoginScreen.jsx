import { useState } from 'react'
import { getUsers, createUser } from '../../lib/storage'
import { useUser } from '../../context/UserContext'

export default function LoginScreen() {
  const { login } = useUser()
  const users = getUsers()
  const [newUsername, setNewUsername] = useState('')
  const [error, setError] = useState('')

  function handleCreate(e) {
    e.preventDefault()
    const name = newUsername.trim()
    if (!name) { setError('Username is required'); return }
    if (name.length < 3) { setError('At least 3 characters'); return }
    const existing = users.find(u => u.username.toLowerCase() === name.toLowerCase())
    if (existing) { setError('Username already taken'); return }
    const user = createUser({ username: name })
    login(user.id)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f9f9f9',
      padding: '1rem',
    }}>
      <div style={{ maxWidth: '480px', width: '100%' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.25rem', textAlign: 'center' }}>
          DebateArena
        </h1>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Pick a profile to get started
        </p>

        <div style={{ marginBottom: '1.5rem' }}>
          {users.map(user => (
            <button
              key={user.id}
              onClick={() => login(user.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                width: '100%',
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                marginBottom: '0.5rem',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '1rem',
                transition: 'border-color 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#2563eb',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.1rem',
                flexShrink: 0,
              }}>
                {user.username[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{user.username}</div>
                {user.bio && (
                  <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>{user.bio}</div>
                )}
                {user.isAdmin && (
                  <span style={{
                    fontSize: '0.7rem',
                    background: '#fef3c7',
                    color: '#d97706',
                    borderRadius: '4px',
                    padding: '1px 5px',
                    fontWeight: 600,
                  }}>Admin</span>
                )}
              </div>
            </button>
          ))}
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '1rem',
        }}>
          <p style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.95rem' }}>
            Or create a new account
          </p>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Choose a username"
              value={newUsername}
              onChange={e => { setNewUsername(e.target.value); setError('') }}
              style={{
                flex: 1,
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.95rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '0.5rem 1rem',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.95rem',
              }}
            >
              Join
            </button>
          </form>
          {error && (
            <p style={{ color: '#dc2626', fontSize: '0.82rem', marginTop: '0.4rem' }}>{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
