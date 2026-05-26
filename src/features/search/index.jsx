import { useSearchParams } from 'react-router-dom'
import { searchDebates } from '../../lib/storage'
import DebateCard from '../feed/DebateCard'

export default function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const results = q.trim() ? searchDebates(q) : []

  return (
    <div>
      <h1 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#374151' }}>
        {q.trim() ? `Search results for "${q}"` : 'Search'}
      </h1>

      {!q.trim() && (
        <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Enter a search term above.</p>
      )}

      {q.trim() && results.length === 0 && (
        <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>No debates matched &ldquo;{q}&rdquo;.</p>
      )}

      {results.map(d => <DebateCard key={d.id} debate={d} />)}
    </div>
  )
}
