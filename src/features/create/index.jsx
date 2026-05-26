import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { createDebate } from '../../lib/storage'
import { generateId } from '../../lib/utils'

const CATEGORIES = ['NFL', 'NBA', 'Soccer', 'Tennis', 'General']

const inputStyle = {
  width: '100%',
  padding: '0.5rem 0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  background: '#fff',
}

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: '1.1rem' }}>
      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>{label}</label>
      {children}
      {error && <p style={{ color: '#dc2626', fontSize: '0.76rem', margin: '3px 0 0' }}>{error}</p>}
    </div>
  )
}

export default function DebateCreate() {
  const navigate = useNavigate()
  const { currentUser } = useUser()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [proArg, setProArg] = useState('')
  const [conArg, setConArg] = useState('')
  const [pollEnabled, setPollEnabled] = useState(false)
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (title.trim().length < 10) e.title = 'Title must be at least 10 characters.'
    if (title.trim().length > 120) e.title = 'Title must be 120 characters or fewer.'
    if (description.trim().length < 20) e.description = 'Description must be at least 20 characters.'
    if (description.trim().length > 500) e.description = 'Description must be 500 characters or fewer.'
    if (!category) e.category = 'Please select a category.'
    if (pollEnabled && pollOptions.filter(o => o.trim()).length < 2) {
      e.poll = 'Add at least 2 non-empty poll options.'
    }
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const now = Date.now()
    const pro = proArg.trim()
      ? [{ id: generateId(), author: currentUser.id, body: proArg.trim(), upvotes: 0, replies: [], createdAt: now }]
      : []
    const con = conArg.trim()
      ? [{ id: generateId(), author: currentUser.id, body: conArg.trim(), upvotes: 0, replies: [], createdAt: now }]
      : []
    const poll = pollEnabled
      ? { options: pollOptions.filter(o => o.trim()), votes: {} }
      : { options: [], votes: {} }

    const debate = createDebate({ title: title.trim(), description: description.trim(), category, author: currentUser.id, pro, con, poll })
    navigate(`/debate/${debate.id}`)
  }

  function addPollOption() {
    if (pollOptions.length < 6) setPollOptions(prev => [...prev, ''])
  }

  function removePollOption(i) {
    setPollOptions(prev => prev.filter((_, idx) => idx !== i))
  }

  function updatePollOption(i, val) {
    setPollOptions(prev => prev.map((o, idx) => idx === i ? val : o))
  }

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      <h1 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1.5rem' }}>Start a Debate</h1>
      <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <Field label="Title *" error={errors.title}>
          <input
            style={inputStyle}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Is LeBron better than Jordan?"
            maxLength={120}
          />
          <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#9ca3af', marginTop: '2px' }}>{title.length}/120</div>
        </Field>

        <Field label="Description *" error={errors.description}>
          <textarea
            style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Explain the debate topic and context…"
            maxLength={500}
          />
          <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#9ca3af', marginTop: '2px' }}>{description.length}/500</div>
        </Field>

        <Field label="Category *" error={errors.category}>
          <select style={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Select a category…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Initial PRO argument (optional)" error={null}>
          <textarea
            style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
            value={proArg}
            onChange={e => setProArg(e.target.value)}
            placeholder="Add a starting argument in favour…"
          />
        </Field>

        <Field label="Initial CON argument (optional)" error={null}>
          <textarea
            style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
            value={conArg}
            onChange={e => setConArg(e.target.value)}
            placeholder="Add a starting argument against…"
          />
        </Field>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.84rem', fontWeight: 600, color: '#374151', userSelect: 'none' }}>
            <input type="checkbox" checked={pollEnabled} onChange={e => setPollEnabled(e.target.checked)} />
            Attach a poll
          </label>
        </div>

        {pollEnabled && (
          <div style={{ marginBottom: '1.1rem', padding: '0.85rem', background: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>Poll options (2–6)</div>
            {pollOptions.map((opt, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.4rem', alignItems: 'center' }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  value={opt}
                  onChange={e => updatePollOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                />
                {pollOptions.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removePollOption(i)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: '1rem', padding: '4px', lineHeight: 1 }}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            {errors.poll && <p style={{ color: '#dc2626', fontSize: '0.76rem', margin: '4px 0 6px' }}>{errors.poll}</p>}
            {pollOptions.length < 6 && (
              <button
                type="button"
                onClick={addPollOption}
                style={{ marginTop: '0.25rem', background: 'none', border: '1px dashed #d1d5db', borderRadius: '6px', padding: '0.3rem 0.75rem', cursor: 'pointer', fontSize: '0.8rem', color: '#6b7280', width: '100%' }}
              >
                + Add option
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.6rem 1.5rem', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}
        >
          Post Debate
        </button>
      </form>
    </div>
  )
}
