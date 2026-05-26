import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { getUser, addReply, addArgumentEvidence } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import VoteButtons from '../../components/VoteButtons'
import Comment from './Comment'

export default function ArgumentCard({ debateId, argument, side, onReload }) {
  const { currentUser } = useUser()
  const [showEvidence, setShowEvidence] = useState(false)
  const [showEvidenceForm, setShowEvidenceForm] = useState(false)
  const [evidenceLabel, setEvidenceLabel] = useState('')
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [evidenceError, setEvidenceError] = useState('')
  const [showComments, setShowComments] = useState(true)
  const [showCommentForm, setShowCommentForm] = useState(false)
  const [commentBody, setCommentBody] = useState('')

  const author = getUser(argument.author)
  const isPro = side === 'pro'
  const accentColor = isPro ? '#16a34a' : '#dc2626'
  const bgColor = isPro ? '#f0fdf4' : '#fef2f2'
  const borderColor = isPro ? '#bbf7d0' : '#fecaca'
  const evidence = argument.evidence ?? []
  const replies = argument.replies ?? []

  function submitComment() {
    const text = commentBody.trim()
    if (!text || !currentUser) return
    addReply(debateId, side, [argument.id], { author: currentUser.id, body: text })
    setCommentBody('')
    setShowCommentForm(false)
    onReload()
  }

  function submitEvidence() {
    const label = evidenceLabel.trim()
    const url = evidenceUrl.trim()
    setEvidenceError('')
    if (!label) { setEvidenceError('Label is required.'); return }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setEvidenceError('URL must start with http:// or https://')
      return
    }
    addArgumentEvidence(debateId, side, argument.id, { label, url })
    setEvidenceLabel('')
    setEvidenceUrl('')
    setShowEvidenceForm(false)
    onReload()
  }

  return (
    <div style={{ background: bgColor, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '0.5rem' }}>
      {/* Header row: vote + meta + body */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <VoteButtons debateId={debateId} targetId={argument.id} vertical />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#fff', background: accentColor, borderRadius: '4px', padding: '1px 5px', flexShrink: 0 }}>
              {isPro ? 'PRO' : 'CON'}
            </span>
            <span style={{ fontSize: '0.76rem', color: '#6b7280' }}>
              <Link to={`/profile/${author?.username}`} style={{ color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}>
                {author?.username ?? 'Unknown'}
              </Link>
              {' · '}{formatDate(argument.createdAt ?? Date.now())}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#111827', lineHeight: 1.55 }}>{argument.body}</p>

          {/* Action row */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '6px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowEvidence(v => !v)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#6b7280', padding: 0 }}
            >
              {showEvidence ? 'Hide sources' : `Sources${evidence.length ? ` (${evidence.length})` : ''}`}
            </button>
            {currentUser && (
              <button
                onClick={() => setShowEvidenceForm(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#6b7280', padding: 0 }}
              >
                {showEvidenceForm ? 'Cancel' : '+ Source'}
              </button>
            )}
            {currentUser && (
              <button
                onClick={() => setShowCommentForm(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#6b7280', padding: 0 }}
              >
                {showCommentForm ? 'Cancel' : 'Comment'}
              </button>
            )}
            {replies.length > 0 && (
              <button
                onClick={() => setShowComments(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: '#2563eb', padding: 0 }}
              >
                {showComments ? `Hide ${replies.length}` : `${replies.length} comment${replies.length === 1 ? '' : 's'}`}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Evidence list */}
      {showEvidence && (
        <div style={{ marginTop: '8px', paddingLeft: '2.25rem' }}>
          {evidence.length === 0
            ? <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: 0 }}>No sources yet.</p>
            : evidence.map((ev, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '3px' }}>
                <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>•</span>
                <a href={ev.url} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: '0.78rem', color: '#2563eb', textDecoration: 'underline' }}>
                  {ev.label}
                </a>
              </div>
            ))}
        </div>
      )}

      {/* Add evidence form */}
      {showEvidenceForm && (
        <div style={{ marginTop: '8px', paddingLeft: '2.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <input
            value={evidenceLabel}
            onChange={e => setEvidenceLabel(e.target.value)}
            placeholder="Label (e.g. ESPN article)"
            style={{ fontSize: '0.8rem', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none' }}
          />
          <input
            value={evidenceUrl}
            onChange={e => setEvidenceUrl(e.target.value)}
            placeholder="https://..."
            style={{ fontSize: '0.8rem', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none' }}
          />
          {evidenceError && <span style={{ fontSize: '0.72rem', color: '#dc2626' }}>{evidenceError}</span>}
          <button
            onClick={submitEvidence}
            style={{ alignSelf: 'flex-start', fontSize: '0.78rem', padding: '4px 12px', background: '#374151', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Save source
          </button>
        </div>
      )}

      {/* Add comment form */}
      {showCommentForm && (
        <div style={{ marginTop: '8px', paddingLeft: '2.25rem', display: 'flex', gap: '0.4rem' }}>
          <input
            value={commentBody}
            onChange={e => setCommentBody(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitComment() } }}
            placeholder="Add a comment…"
            style={{ flex: 1, fontSize: '0.82rem', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none' }}
          />
          <button
            onClick={submitComment}
            style={{ fontSize: '0.78rem', padding: '4px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Post
          </button>
        </div>
      )}

      {/* Threaded comments */}
      {showComments && replies.length > 0 && (
        <div style={{ marginTop: '10px', paddingLeft: '2.25rem', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '8px' }}>
          {replies.map(comment => (
            <Comment
              key={comment.id}
              debateId={debateId}
              side={side}
              comment={comment}
              path={[argument.id, comment.id]}
              depth={0}
              onReload={onReload}
            />
          ))}
        </div>
      )}
    </div>
  )
}
