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

// Add a new argument (pro or con) to a debate
export function addArgument(debateId, side, data) {
  const debates = getDebates()
  const idx = debates.findIndex(d => d.id === debateId)
  if (idx === -1) return null
  const arg = { replies: [], evidence: [], ...data, id: generateId(), createdAt: Date.now() }
  debates[idx][side] = [...(debates[idx][side] ?? []), arg]
  saveDebates(debates)
  return arg
}

// Add evidence item { label, url } to a specific argument
export function addArgumentEvidence(debateId, side, argId, item) {
  const debates = getDebates()
  const idx = debates.findIndex(d => d.id === debateId)
  if (idx === -1) return
  const arg = debates[idx][side]?.find(a => a.id === argId)
  if (!arg) return
  arg.evidence = [...(arg.evidence ?? []), item]
  saveDebates(debates)
}

// Add a threaded reply to a node identified by path.
// path = [argId, ...replyIds] — navigates to the node at the end and appends a child reply.
export function addReply(debateId, side, path, data) {
  const debates = getDebates()
  const idx = debates.findIndex(d => d.id === debateId)
  if (idx === -1) return null
  const reply = { replies: [], ...data, id: generateId(), createdAt: Date.now() }
  let node = debates[idx][side]?.find(a => a.id === path[0])
  for (let i = 1; i < path.length; i++) {
    node = node?.replies?.find(r => r.id === path[i])
  }
  if (!node) return null
  node.replies = [...(node.replies ?? []), reply]
  saveDebates(debates)
  return reply
}

// Up/down vote helpers
// Key format: `${debateId}_${targetId}_up` / `${debateId}_${targetId}_down`
// targetId can be an argument id, reply id, or the literal string 'debate'

export function getUserVote(debateId, targetId, userId) {
  const votes = getVotes()
  if ((votes[`${debateId}_${targetId}_up`] ?? []).includes(userId)) return 'up'
  if ((votes[`${debateId}_${targetId}_down`] ?? []).includes(userId)) return 'down'
  return null
}

export function setVote(debateId, targetId, userId, direction) {
  const votes = getVotes()
  const upKey = `${debateId}_${targetId}_up`
  const downKey = `${debateId}_${targetId}_down`
  votes[upKey] = (votes[upKey] ?? []).filter(id => id !== userId)
  votes[downKey] = (votes[downKey] ?? []).filter(id => id !== userId)
  if (direction === 'up') votes[upKey] = [...votes[upKey], userId]
  if (direction === 'down') votes[downKey] = [...votes[downKey], userId]
  saveVotes(votes)
}

export function getVoteCounts(debateId, targetId) {
  const votes = getVotes()
  const up = (votes[`${debateId}_${targetId}_up`] ?? []).length
  const down = (votes[`${debateId}_${targetId}_down`] ?? []).length
  return { up, down, score: up - down }
}

export function getUserByUsername(username) {
  return getUsers().find(u => u.username.toLowerCase() === username.toLowerCase()) ?? null
}

export function searchDebates(query) {
  const q = query.toLowerCase()
  return getDebates().filter(d =>
    d.title.toLowerCase().includes(q) ||
    d.description.toLowerCase().includes(q) ||
    [...d.pro, ...d.con].some(a => a.body.toLowerCase().includes(q))
  )
}
