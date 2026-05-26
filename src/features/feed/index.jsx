import { useState } from 'react'
import { getDebates } from '../../lib/storage'
import DebateCard from './DebateCard'

const SORTS = ['Hot', 'New', 'Top']

function totalUpvotes(debate) {
  return [...debate.pro, ...debate.con].reduce((sum, a) => sum + (a.upvotes || 0), 0)
}

function hotScore(debate) {
  const votes = totalUpvotes(debate)
  const ageHours = (Date.now() - debate.createdAt) / 3600000
  return votes / (ageHours + 2)
}

function sortDebates(debates, sort) {
  const copy = [...debates]
  if (sort === 'New') return copy.sort((a, b) => b.createdAt - a.createdAt)
  if (sort === 'Top') return copy.sort((a, b) => totalUpvotes(b) - totalUpvotes(a))
  return copy.sort((a, b) => hotScore(b) - hotScore(a))
}

export default function Feed() {
  const [sort, setSort] = useState('Hot')
  const [activeCategory, setActiveCategory] = useState(null)

  const allDebates = getDebates()
  const categories = [...new Set(allDebates.map(d => d.category))]

  const filtered = activeCategory
    ? allDebates.filter(d => d.category === activeCategory)
    : allDebates

  const sorted = sortDebates(filtered, sort)

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        {SORTS.map(s => (
          <button
            key={s}
            onClick={() => setSort(s)}
            style={{
              padding: '0.3rem 0.75rem',
              borderRadius: '6px',
              border: '1px solid',
              borderColor: sort === s ? '#2563eb' : '#d1d5db',
              background: sort === s ? '#2563eb' : '#fff',
              color: sort === s ? '#fff' : '#374151',
              fontWeight: sort === s ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.88rem',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <button
          onClick={() => setActiveCategory(null)}
          style={{
            padding: '0.25rem 0.65rem',
            borderRadius: '999px',
            border: '1px solid',
            borderColor: !activeCategory ? '#2563eb' : '#d1d5db',
            background: !activeCategory ? '#eff6ff' : '#fff',
            color: !activeCategory ? '#2563eb' : '#6b7280',
            fontWeight: !activeCategory ? 600 : 400,
            cursor: 'pointer',
            fontSize: '0.82rem',
          }}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              border: '1px solid',
              borderColor: activeCategory === cat ? '#2563eb' : '#d1d5db',
              background: activeCategory === cat ? '#eff6ff' : '#fff',
              color: activeCategory === cat ? '#2563eb' : '#6b7280',
              fontWeight: activeCategory === cat ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.82rem',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <p style={{ color: '#6b7280', textAlign: 'center', marginTop: '3rem' }}>No debates found.</p>
      ) : (
        sorted.map(debate => <DebateCard key={debate.id} debate={debate} />)
      )}
    </div>
  )
}
