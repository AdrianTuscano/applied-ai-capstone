import { useParams, Link } from 'react-router-dom'
import { getUserByUsername, getDebates, getVoteCounts } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import DebateCard from '../feed/DebateCard'

function collectUserItems(userId) {
  const items = []

  function walkReplies(replies, debateId) {
    for (const reply of replies) {
      items.push({ item: reply, debateId })
      walkReplies(reply.replies ?? [], debateId)
    }
  }

  for (const debate of getDebates()) {
    for (const arg of [...debate.pro, ...debate.con]) {
      items.push({ item: arg, debateId: debate.id })
      walkReplies(arg.replies ?? [], debate.id)
    }
  }

  return items.filter(({ item }) => item.author === userId)
}

export default function UserProfile() {
  const { username } = useParams()
  const user = getUserByUsername(username)

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>User not found.</h2>
        <p style={{ marginBottom: '1rem' }}>No user with the username &ldquo;{username}&rdquo; exists.</p>
        <Link to="/" style={{ color: '#2563eb' }}>Back to Feed</Link>
      </div>
    )
  }

  const allDebates = getDebates()
  const myDebates = allDebates.filter(d => d.author === user.id).sort((a, b) => b.createdAt - a.createdAt)
  const myItems = collectUserItems(user.id)
  const points = myItems.length
  const karma = myItems.reduce((sum, { item, debateId }) => sum + getVoteCounts(debateId, item.id).score, 0)

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '1rem',
        marginBottom: '1.5rem',
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.25rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#2563eb',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: '1.4rem',
          flexShrink: 0,
        }}>
          {user.username[0].toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.2rem', fontWeight: 700 }}>{user.username}</h1>
          <p style={{ margin: '0 0 0.5rem', fontSize: '0.82rem', color: '#9ca3af' }}>
            Joined {formatDate(user.createdAt)}
          </p>
          {user.bio && (
            <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: '#374151' }}>{user.bio}</p>
          )}
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', color: '#374151' }}>
              <strong>{myDebates.length}</strong> Debates
            </span>
            <span style={{ fontSize: '0.85rem', color: '#374151' }}>
              <strong>{points}</strong> Points
            </span>
            <span style={{ fontSize: '0.85rem', color: karma >= 0 ? '#16a34a' : '#dc2626' }}>
              <strong>{karma > 0 ? `+${karma}` : karma}</strong> Karma
            </span>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: '#374151' }}>Debates</h2>
      {myDebates.length === 0
        ? <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>No debates yet.</p>
        : myDebates.map(d => <DebateCard key={d.id} debate={d} />)
      }
    </div>
  )
}
