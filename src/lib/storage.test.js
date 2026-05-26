import { test, describe, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

// localStorage mock — must be set before importing storage.js
const store = {}
global.localStorage = {
  getItem: (key) => Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null,
  setItem: (key, val) => { store[key] = String(val) },
  removeItem: (key) => { delete store[key] },
  clear: () => { Object.keys(store).forEach(k => delete store[k]) },
}

Object.defineProperty(global, 'crypto', {
  value: { randomUUID: () => '00000000-0000-0000-0000-000000000000' },
  writable: true,
  configurable: true,
})

const {
  getDebates, saveDebates, getDebate, createDebate, updateDebate, deleteDebate,
  getUsers, getUser, createUser, updateUser,
  getCurrentUser, setCurrentUser,
  getVotes, castVote, removeVote, getArgVotes,
} = await import('./storage.js')

function clearStore() {
  Object.keys(store).forEach(k => delete store[k])
}

describe('debate CRUD', () => {
  beforeEach(clearStore)

  test('getDebates returns [] when nothing stored', () => {
    assert.deepEqual(getDebates(), [])
  })

  test('createDebate stores and returns a debate with generated id', () => {
    const d = createDebate({ title: 'GOAT debate', category: 'basketball', author: 'u1' })
    assert.equal(d.title, 'GOAT debate')
    assert.ok(d.id)
    assert.ok(d.createdAt)
    assert.deepEqual(d.pro, [])
    assert.deepEqual(d.con, [])
    assert.deepEqual(d.tags, [])
  })

  test('createDebate appends to existing debates', () => {
    createDebate({ title: 'A', category: 'football', author: 'u1' })
    createDebate({ title: 'B', category: 'football', author: 'u2' })
    assert.equal(getDebates().length, 2)
  })

  test('getDebate returns the correct debate by id', () => {
    const d = createDebate({ title: 'X', category: 'soccer', author: 'u1' })
    assert.equal(getDebate(d.id).title, 'X')
  })

  test('getDebate returns null for unknown id', () => {
    assert.equal(getDebate('nonexistent'), null)
  })

  test('updateDebate patches fields', () => {
    const d = createDebate({ title: 'Old', category: 'nba', author: 'u1' })
    const updated = updateDebate(d.id, { title: 'New' })
    assert.equal(updated.title, 'New')
    assert.equal(updated.category, 'nba')
  })

  test('updateDebate returns null for unknown id', () => {
    assert.equal(updateDebate('nope', { title: 'x' }), null)
  })

  test('deleteDebate removes the debate and returns true', () => {
    const d = createDebate({ title: 'Gone', category: 'sports', author: 'u1' })
    assert.equal(deleteDebate(d.id), true)
    assert.equal(getDebate(d.id), null)
  })

  test('deleteDebate returns false for unknown id', () => {
    assert.equal(deleteDebate('ghost'), false)
  })

  test('saveDebates and getDebates round-trip', () => {
    const payload = [{ id: '1', title: 'Test' }]
    saveDebates(payload)
    assert.deepEqual(getDebates(), payload)
  })
})

describe('user CRUD', () => {
  beforeEach(clearStore)

  test('getUsers returns [] when nothing stored', () => {
    assert.deepEqual(getUsers(), [])
  })

  test('createUser stores a user with defaults', () => {
    const u = createUser({ name: 'Alice' })
    assert.equal(u.name, 'Alice')
    assert.equal(u.isAdmin, false)
    assert.equal(u.bio, '')
    assert.ok(u.id)
    assert.ok(u.createdAt)
  })

  test('createUser allows overriding defaults', () => {
    const u = createUser({ name: 'Admin', isAdmin: true })
    assert.equal(u.isAdmin, true)
  })

  test('getUser returns the correct user by id', () => {
    const u = createUser({ name: 'Bob' })
    assert.equal(getUser(u.id).name, 'Bob')
  })

  test('getUser returns null for unknown id', () => {
    assert.equal(getUser('nope'), null)
  })

  test('updateUser patches fields', () => {
    const u = createUser({ name: 'Carol' })
    const updated = updateUser(u.id, { bio: 'Sports fan' })
    assert.equal(updated.bio, 'Sports fan')
    assert.equal(updated.name, 'Carol')
  })

  test('updateUser returns null for unknown id', () => {
    assert.equal(updateUser('nope', { bio: 'x' }), null)
  })
})

describe('currentUser', () => {
  beforeEach(clearStore)

  test('getCurrentUser returns null when not set', () => {
    assert.equal(getCurrentUser(), null)
  })

  test('setCurrentUser and getCurrentUser round-trip', () => {
    setCurrentUser('user-123')
    assert.equal(getCurrentUser(), 'user-123')
  })
})

describe('vote helpers', () => {
  beforeEach(clearStore)

  test('getVotes returns {} when nothing stored', () => {
    assert.deepEqual(getVotes(), {})
  })

  test('castVote adds userId to the ledger', () => {
    const result = castVote('d1', 'a1', 'u1')
    assert.deepEqual(result, ['u1'])
  })

  test('castVote is idempotent — duplicate vote ignored', () => {
    castVote('d1', 'a1', 'u1')
    const result = castVote('d1', 'a1', 'u1')
    assert.deepEqual(result, ['u1'])
  })

  test('castVote allows multiple users to vote on same argument', () => {
    castVote('d1', 'a1', 'u1')
    const result = castVote('d1', 'a1', 'u2')
    assert.deepEqual(result, ['u1', 'u2'])
  })

  test('removeVote removes the userId', () => {
    castVote('d1', 'a1', 'u1')
    castVote('d1', 'a1', 'u2')
    const result = removeVote('d1', 'a1', 'u1')
    assert.deepEqual(result, ['u2'])
  })

  test('removeVote on non-existent key returns []', () => {
    assert.deepEqual(removeVote('d99', 'a99', 'u1'), [])
  })

  test('getArgVotes returns voters for a specific argument', () => {
    castVote('d1', 'a1', 'u1')
    castVote('d1', 'a1', 'u2')
    assert.deepEqual(getArgVotes('d1', 'a1'), ['u1', 'u2'])
  })

  test('getArgVotes returns [] for argument with no votes', () => {
    assert.deepEqual(getArgVotes('d1', 'a99'), [])
  })

  test('votes for different debates/arguments are isolated', () => {
    castVote('d1', 'a1', 'u1')
    castVote('d2', 'a1', 'u2')
    assert.deepEqual(getArgVotes('d1', 'a1'), ['u1'])
    assert.deepEqual(getArgVotes('d2', 'a1'), ['u2'])
  })
})
