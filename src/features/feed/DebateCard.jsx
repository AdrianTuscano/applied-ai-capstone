import { Link, useNavigate } from 'react-router-dom'
import { getUser } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import VoteButtons from '../../components/VoteButtons'

const CATEGORY_COLORS = {
  NFL: '#d97706',
  NBA: '#2563eb',
  Soccer: '#16a34a',
  Tennis: '#9333ea',
  General: '#6b7280',
}

function truncate(text, max = 100) {
  if (!text) return ''
  return text.length > max ? text.slice(0, max) + '…' : text
}

export default function DebateCard({ debate }) {
  const navigate = useNavigate()
  const author = getUser(debate.author)
  const allArgs = [...debate.pro, ...debate.con]
  const commentCount = allArgs.reduce((sum, a) => sum + (a.replies?.length || 0), 0)
  const topPro = debate.pro[0]?.body
  const topCon = debate.con[0]?.body
  const categoryColor = CATEGORY_COLORS[debate.category] ?? '#6b7280'

  return (
    <div
      onClick={() => navigate(`/debate/${debate.id}`)}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block', cursor: 'pointer' }}
    >
      <div style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1rem 1.25rem',
        marginBottom: '0.75rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        transition: 'box-shadow 0.15s',
      }}
        onMouseEnter={e => e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.12)'}
        onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: '#fff',
            background: categoryColor,
            borderRadius: '4px',
            padding: '2px 6px',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}>
            {debate.category}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
            <Link
              to={`/profile/${author?.username}`}
              onClick={e => e.stopPropagation()}
              style={{ color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >
              {author?.username ?? 'Unknown'}
            </Link>
            {' · '}{formatDate(debate.createdAt)}
          </span>
        </div>

        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.6rem', lineHeight: 1.3 }}>
          {debate.title}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div style={{
            background: '#f0fdf4',
            borderLeft: '3px solid #16a34a',
            padding: '0.4rem 0.6rem',
            borderRadius: '0 4px 4px 0',
            fontSize: '0.82rem',
            color: '#374151',
          }}>
            <strong style={{ color: '#15803d' }}>PRO</strong> {truncate(topPro)}
          </div>
          <div style={{
            background: '#fef2f2',
            borderLeft: '3px solid #dc2626',
            padding: '0.4rem 0.6rem',
            borderRadius: '0 4px 4px 0',
            fontSize: '0.82rem',
            color: '#374151',
          }}>
            <strong style={{ color: '#b91c1c' }}>CON</strong> {truncate(topCon)}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.82rem', color: '#6b7280' }}>
          <VoteButtons debateId={debate.id} targetId="debate" vertical={false} />
          <span>💬 {commentCount} comments</span>
        </div>
      </div>
    </div>
  )
}
