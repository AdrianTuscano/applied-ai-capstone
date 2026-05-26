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
