import { useState, useEffect } from 'react'
import { useUser } from '../context/UserContext'
import { getUserVote, setVote, getVoteCounts } from '../lib/storage'

export default function VoteButtons({ debateId, targetId, vertical = false }) {
  const { currentUser } = useUser()
  const [counts, setCounts] = useState({ up: 0, down: 0, score: 0 })
  const [userVote, setUserVote] = useState(null)

  function refresh() {
    setCounts(getVoteCounts(debateId, targetId))
    if (currentUser) setUserVote(getUserVote(debateId, targetId, currentUser.id))
    else setUserVote(null)
  }

  useEffect(() => { refresh() }, [debateId, targetId, currentUser])

  function handleVote(e, direction) {
    e.preventDefault()
    e.stopPropagation()
    if (!currentUser) return
    const next = userVote === direction ? null : direction
    setVote(debateId, targetId, currentUser.id, next)
    refresh()
  }

  const disabled = !currentUser
  const upActive = userVote === 'up'
  const downActive = userVote === 'down'
  const scoreColor = counts.score > 0 ? '#2563eb' : counts.score < 0 ? '#dc2626' : '#6b7280'

  const btnStyle = (active, activeColor) => ({
    background: 'none',
    border: 'none',
    cursor: disabled ? 'default' : 'pointer',
    fontSize: vertical ? '1rem' : '0.9rem',
    color: active ? activeColor : disabled ? '#d1d5db' : '#9ca3af',
    padding: '2px 4px',
    lineHeight: 1,
    transition: 'color 0.1s',
  })

  if (vertical) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', minWidth: '32px' }}>
        <button onClick={e => handleVote(e, 'up')} style={btnStyle(upActive, '#2563eb')} title={disabled ? 'Log in to vote' : 'Upvote'}>▲</button>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: scoreColor, minWidth: '20px', textAlign: 'center' }}>{counts.score}</span>
        <button onClick={e => handleVote(e, 'down')} style={btnStyle(downActive, '#dc2626')} title={disabled ? 'Log in to vote' : 'Downvote'}>▼</button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
      <button onClick={e => handleVote(e, 'up')} style={btnStyle(upActive, '#2563eb')} title={disabled ? 'Log in to vote' : 'Upvote'}>▲</button>
      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: scoreColor, minWidth: '22px', textAlign: 'center' }}>{counts.score}</span>
      <button onClick={e => handleVote(e, 'down')} style={btnStyle(downActive, '#dc2626')} title={disabled ? 'Log in to vote' : 'Downvote'}>▼</button>
    </div>
  )
}
