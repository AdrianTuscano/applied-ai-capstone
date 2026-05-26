import { createContext, useContext, useState } from 'react'
import { getCurrentUser, getUser, setCurrentUser } from '../lib/storage'

const UserContext = createContext(null)

export function UserProvider({ children }) {
  const [currentUser, setCurrentUserState] = useState(() => {
    const id = getCurrentUser()
    return id ? getUser(id) : null
  })

  function login(userId) {
    setCurrentUser(userId)
    setCurrentUserState(getUser(userId))
  }

  function logout() {
    localStorage.removeItem('currentUser')
    setCurrentUserState(null)
  }

  return (
    <UserContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used inside UserProvider')
  return ctx
}
