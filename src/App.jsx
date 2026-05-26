import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import Feed from './features/feed'
import DebateView from './features/debate'
import DebateCreate from './features/create'
import UserProfile from './features/profile'
import AdminPanel from './features/admin'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Feed /> },
      { path: 'debate/:id', element: <DebateView /> },
      { path: 'create', element: <DebateCreate /> },
      { path: 'profile/:userId', element: <UserProfile /> },
      { path: 'admin', element: <AdminPanel /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
