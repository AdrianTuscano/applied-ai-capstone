import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { getDebate, getUser, getVoteCounts, addArgument } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import { useUser } from '../../context/UserContext'
import VoteButtons from '../../components/VoteButtons'
import ArgumentCard from './ArgumentCard'

const CATEGORY_COLORS = {
  NFL: '#d97706',
  NBA: '#2563eb',
  Soccer: '#16a34a',
  Tennis: '#9333ea',
  General: '#6b7280',
}

function AddPointForm({ debateId, side, onAdded }) {
  const { currentUser } = useUser()
  const [open, setOpen] = useState(false)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const isPro = side === 'pro'
  const accentColor = isPro ? '#15803d' : '#b91c1c'

  if (!currentUser) return null

  function submit() {
    const text = body.trim()
    if (!text) { setError('Point cannot be empty.'); return }
    addArgument(debateId, side, { author: currentUser.id, body: text })
    setBody('')
    setError('')
    setOpen(false)
    onAdded()
  }

  return (
    <div style={{ marginTop: '0.5rem' }}>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          style={{ fontSize: '0.78rem', padding: '4px 12px', background: accentColor, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: 0.85 }}
        >
          + Add {isPro ? 'Pro' : 'Con'} point
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <textarea
            value={body}
            onChange={e => { setBody(e.target.value); setError('') }}
            placeholder={`Make a ${isPro ? 'pro' : 'con'} argument…`}
            rows={3}
            style={{ fontSize: '0.85rem', padding: '6px 10px', border: `1px solid ${isPro ? '#bbf7d0' : '#fecaca'}`, borderRadius: '6px', resize: 'vertical', outline: 'none', lineHeight: 1.5 }}
          />
          {error && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{error}</span>}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={submit}
              style={{ fontSize: '0.8rem', padding: '5px 14px', background: accentColor, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Post
            </button>
            <button
              onClick={() => { setOpen(false); setBody(''); setError('') }}
              style={{ fontSize: '0.8rem', padding: '5px 12px', background: 'none', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', color: '#6b7280' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DebateView() {
  const { id } = useParams()
  const [debate, setDebate] = useState(() => getDebate(id))

  function reload() { setDebate(getDebate(id)) }

  if (!debate) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Debate not found.</div>
  }

  const author = getUser(debate.author)
  const categoryColor = CATEGORY_COLORS[debate.category] ?? '#6b7280'
  const hasPoll = debate.poll?.options?.length > 0
  const totalPollVotes = hasPoll
    ? Object.values(debate.poll.votes ?? {}).reduce((sum, arr) => sum + arr.length, 0)
    : 0

  function sortedByVotes(args) {
    return [...args].sort((a, b) => {
      const sa = getVoteCounts(debate.id, a.id).score
      const sb = getVoteCounts(debate.id, b.id).score
      return sb - sa
    })
  }

  const proArgs = sortedByVotes(debate.pro)
  const conArgs = sortedByVotes(debate.con)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Header card */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1.25rem 1.5rem', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <VoteButtons debateId={debate.id} targetId="debate" vertical />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#fff', background: categoryColor, borderRadius: '4px', padding: '2px 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {debate.category}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                {author?.username ?? 'Unknown'} · {formatDate(debate.createdAt)}
              </span>
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700, margin: '0 0 0.5rem', lineHeight: 1.3 }}>{debate.title}</h1>
            {debate.description && (
              <p style={{ margin: 0, color: '#4b5563', fontSize: '0.92rem', lineHeight: 1.6 }}>{debate.description}</p>
            )}
            {debate.evidence?.length > 0 && (
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', alignSelf: 'center' }}>Sources:</span>
                {debate.evidence.map((ev, i) => (
                  <a key={i} href={ev.url} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: '0.78rem', color: '#2563eb', textDecoration: 'underline' }}>
                    {ev.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Arguments grid — stacks on narrow screens via minmax */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
        {/* PRO column */}
        <div>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.5rem' }}>
            PRO · {debate.pro.length}
          </h3>
          {proArgs.length === 0
            ? <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No pro arguments yet.</p>
            : proArgs.map(arg => (
              <ArgumentCard key={arg.id} debateId={debate.id} argument={arg} side="pro" onReload={reload} />
            ))
          }
          <AddPointForm debateId={debate.id} side="pro" onAdded={reload} />
        </div>

        {/* CON column */}
        <div>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.5rem' }}>
            CON · {debate.con.length}
          </h3>
          {conArgs.length === 0
            ? <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No con arguments yet.</p>
            : conArgs.map(arg => (
              <ArgumentCard key={arg.id} debateId={debate.id} argument={arg} side="con" onReload={reload} />
            ))
          }
          <AddPointForm debateId={debate.id} side="con" onAdded={reload} />
        </div>
      </div>

      {/* Poll */}
      {hasPoll && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1.25rem 1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Poll</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {debate.poll.options.map(option => {
              const optionVotes = (debate.poll.votes?.[option] ?? []).length
              const pct = totalPollVotes === 0 ? 0 : Math.round((optionVotes / totalPollVotes) * 100)
              return (
                <div key={option}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                    <span style={{ color: '#111827' }}>{option}</span>
                    <span style={{ color: '#6b7280' }}>{pct}% · {optionVotes}</span>
                  </div>
                  <div style={{ background: '#e5e7eb', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: '#2563eb', borderRadius: '4px', transition: 'width 0.3s' }} />
                  </div>
                </div>
              )
            })}
          </div>
          <p style={{ fontSize: '0.76rem', color: '#9ca3af', margin: '0.75rem 0 0' }}>{totalPollVotes} total vote{totalPollVotes !== 1 ? 's' : ''}</p>
        </div>
      )}
    </div>
  )
}
