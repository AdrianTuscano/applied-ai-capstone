import { Outlet, Link } from 'react-router-dom'

export default function Layout() {
  return (
    <>
      <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #ddd' }}>
        <Link to="/">Feed</Link>
        <Link to="/create">Create</Link>
        <Link to="/profile/me">Profile</Link>
        <Link to="/admin">Admin</Link>
      </nav>
      <main style={{ padding: '1rem' }}>
        <Outlet />
      </main>
    </>
  )
}
