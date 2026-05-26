import { generateId } from './utils.js'

const KEYS = {
  debates: 'debates',
  users: 'users',
  currentUser: 'currentUser',
  votes: 'votes',
}

export function getDebates() {
  return JSON.parse(localStorage.getItem(KEYS.debates) ?? '[]')
}

export function saveDebates(debates) {
  localStorage.setItem(KEYS.debates, JSON.stringify(debates))
}

export function getCurrentUser() {
  return localStorage.getItem(KEYS.currentUser)
}

export function setCurrentUser(userId) {
  localStorage.setItem(KEYS.currentUser, userId)
}

export function getUsers() {
  return JSON.parse(localStorage.getItem(KEYS.users) ?? '[]')
}

export function saveUsers(users) {
  localStorage.setItem(KEYS.users, JSON.stringify(users))
}

export function getVotes() {
  return JSON.parse(localStorage.getItem(KEYS.votes) ?? '{}')
}

export function saveVotes(votes) {
  localStorage.setItem(KEYS.votes, JSON.stringify(votes))
}

// Debate CRUD

export function getDebate(id) {
  return getDebates().find(d => d.id === id) ?? null
}

export function createDebate(data) {
  const debate = {
    pro: [],
    con: [],
    poll: { options: [], votes: {} },
    evidence: [],
    tags: [],
    ...data,
    id: generateId(),
    createdAt: Date.now(),
  }
  const debates = getDebates()
  debates.push(debate)
  saveDebates(debates)
  return debate
}

export function updateDebate(id, patch) {
  const debates = getDebates()
  const idx = debates.findIndex(d => d.id === id)
  if (idx === -1) return null
  debates[idx] = { ...debates[idx], ...patch }
  saveDebates(debates)
  return debates[idx]
}

export function deleteDebate(id) {
  const debates = getDebates()
  const filtered = debates.filter(d => d.id !== id)
  if (filtered.length === debates.length) return false
  saveDebates(filtered)
  return true
}

// User CRUD

export function getUser(id) {
  return getUsers().find(u => u.id === id) ?? null
}

export function createUser(data) {
  const user = {
    isAdmin: false,
    bio: '',
    avatar: '',
    ...data,
    id: generateId(),
    createdAt: Date.now(),
  }
  const users = getUsers()
  users.push(user)
  saveUsers(users)
  return user
}

export function updateUser(id, patch) {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) return null
  users[idx] = { ...users[idx], ...patch }
  saveUsers(users)
  return users[idx]
}

// Vote helpers

export function castVote(debateId, argId, userId) {
  const votes = getVotes()
  const key = `${debateId}_${argId}`
  const arr = votes[key] ?? []
  if (arr.includes(userId)) return arr
  const updated = [...arr, userId]
  votes[key] = updated
  saveVotes(votes)
  return updated
}

export function removeVote(debateId, argId, userId) {
  const votes = getVotes()
  const key = `${debateId}_${argId}`
  const updated = (votes[key] ?? []).filter(id => id !== userId)
  votes[key] = updated
  saveVotes(votes)
  return updated
}

export function getArgVotes(debateId, argId) {
  return getVotes()[`${debateId}_${argId}`] ?? []
}
