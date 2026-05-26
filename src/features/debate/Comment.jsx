import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { getUser, addReply } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import VoteButtons from '../../components/VoteButtons'

const MAX_REPLY_DEPTH = 2
const INDENT_COLORS = ['#d1d5db', '#c7d2fe', '#fde68a', '#bbf7d0']

export default function Comment({ debateId, side, comment, path, depth, onReload }) {
  const { currentUser } = useUser()
  const [showReplies, setShowReplies] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [body, setBody] = useState('')
  const author = getUser(comment.author)
  const canReply = depth < MAX_REPLY_DEPTH

  function submit() {
    const text = body.trim()
    if (!text || !currentUser) return
    addReply(debateId, side, path, { author: currentUser.id, body: text })
    setBody('')
    setShowForm(false)
    onReload()
  }

  const borderColor = INDENT_COLORS[Math.min(depth, INDENT_COLORS.length - 1)]

  return (
    <div style={{
      marginTop: '8px',
      paddingLeft: depth > 0 ? '12px' : '0',
      borderLeft: depth > 0 ? `2px solid ${borderColor}` : 'none',
    }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <VoteButtons debateId={debateId} targetId={comment.id} vertical />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', marginBottom: '2px' }}>
            <Link to={`/profile/${author?.username}`} style={{ fontSize: '0.73rem', fontWeight: 600, color: '#374151', textDecoration: 'none' }}>
              {author?.username ?? 'Unknown'}
            </Link>
            <span style={{ fontSize: '0.69rem', color: '#9ca3af' }}>{formatDate(comment.createdAt)}</span>
            {depth === MAX_REPLY_DEPTH + 1 && (
              <span style={{ fontSize: '0.65rem', color: '#d97706', background: '#fef3c7', borderRadius: '3px', padding: '0 4px' }}>max depth</span>
            )}
          </div>
          <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#111827', lineHeight: 1.55 }}>{comment.body}</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {canReply && currentUser && (
              <button
                onClick={() => setShowForm(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#6b7280', padding: 0 }}
              >
                {showForm ? 'Cancel' : 'Reply'}
              </button>
            )}
            {comment.replies?.length > 0 && (
              <button
                onClick={() => setShowReplies(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#2563eb', padding: 0 }}
              >
                {showReplies
                  ? `Hide replies`
                  : `${comment.replies.length} repl${comment.replies.length === 1 ? 'y' : 'ies'}`}
              </button>
            )}
          </div>
          {showForm && (
            <div style={{ marginTop: '6px', display: 'flex', gap: '0.4rem' }}>
              <input
                value={body}
                onChange={e => setBody(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
                placeholder="Write a reply…"
                style={{ flex: 1, fontSize: '0.82rem', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none' }}
              />
              <button
                onClick={submit}
                style={{ fontSize: '0.78rem', padding: '4px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Post
              </button>
            </div>
          )}
        </div>
      </div>
      {showReplies && comment.replies?.map(child => (
        <Comment
          key={child.id}
          debateId={debateId}
          side={side}
          comment={child}
          path={[...path, child.id]}
          depth={depth + 1}
          onReload={onReload}
        />
      ))}
    </div>
  )
}
