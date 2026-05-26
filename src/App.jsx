import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Layout from './components/Layout'
import Feed from './features/feed'
import DebateView from './features/debate'
import DebateCreate from './features/create'
import UserProfile from './features/profile'
import AdminPanel from './features/admin'
import SearchResults from './features/search'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Feed /> },
      { path: 'debate/:id', element: <DebateView /> },
      { path: 'create', element: <DebateCreate /> },
      { path: 'profile/:username', element: <UserProfile /> },
      { path: 'search', element: <SearchResults /> },
      { path: 'admin', element: <AdminPanel /> },
    ],
  },
])

export default function App() {
  return (
    <UserProvider>
      <RouterProvider router={router} />
    </UserProvider>
  )
}
