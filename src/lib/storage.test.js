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
  addArgument, addArgumentEvidence, addReply,
  getUserVote, setVote, getVoteCounts,
  getUserByUsername, searchDebates,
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

describe('addArgument', () => {
  beforeEach(clearStore)

  test('adds argument to pro side with id, createdAt, and defaults', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'Great point' })
    assert.ok(arg.id)
    assert.ok(arg.createdAt)
    assert.equal(arg.body, 'Great point')
    assert.deepEqual(arg.replies, [])
    assert.deepEqual(arg.evidence, [])
  })

  test('adds argument to con side', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    addArgument(d.id, 'con', { author: 'u2', body: 'Counter point' })
    const saved = getDebate(d.id)
    assert.equal(saved.con.length, 1)
    assert.equal(saved.con[0].body, 'Counter point')
  })

  test('multiple addArgument calls append, not overwrite', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    addArgument(d.id, 'pro', { author: 'u1', body: 'First' })
    addArgument(d.id, 'pro', { author: 'u2', body: 'Second' })
    assert.equal(getDebate(d.id).pro.length, 2)
  })

  test('returns null for unknown debateId', () => {
    assert.equal(addArgument('ghost', 'pro', { author: 'u1', body: 'x' }), null)
  })
})

describe('addArgumentEvidence', () => {
  beforeEach(clearStore)

  test('appends evidence item to the correct argument', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'claim' })
    addArgumentEvidence(d.id, 'pro', arg.id, { label: 'Source', url: 'https://example.com' })
    const saved = getDebate(d.id).pro[0]
    assert.equal(saved.evidence.length, 1)
    assert.equal(saved.evidence[0].label, 'Source')
  })

  test('works when argument previously had no evidence', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'claim' })
    assert.deepEqual(getDebate(d.id).pro[0].evidence, [])
    addArgumentEvidence(d.id, 'pro', arg.id, { label: 'A', url: 'https://a.com' })
    assert.equal(getDebate(d.id).pro[0].evidence.length, 1)
  })

  test('does nothing for unknown debateId', () => {
    assert.equal(addArgumentEvidence('ghost', 'pro', 'a1', { label: 'x', url: 'y' }), undefined)
  })

  test('does nothing for unknown argId', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    assert.equal(addArgumentEvidence(d.id, 'pro', 'nope', { label: 'x', url: 'y' }), undefined)
  })
})

describe('addReply', () => {
  beforeEach(clearStore)

  test('adds depth-1 reply to an argument', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'claim' })
    const reply = addReply(d.id, 'pro', [arg.id], { author: 'u2', body: 'reply1' })
    assert.ok(reply.id)
    assert.ok(reply.createdAt)
    assert.deepEqual(reply.replies, [])
    assert.equal(getDebate(d.id).pro[0].replies.length, 1)
  })

  test('adds depth-2 reply (reply to a reply)', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'claim' })
    const r1 = addReply(d.id, 'pro', [arg.id], { author: 'u2', body: 'level 1' })
    const r2 = addReply(d.id, 'pro', [arg.id, r1.id], { author: 'u3', body: 'level 2' })
    assert.ok(r2.id)
    const savedArg = getDebate(d.id).pro[0]
    assert.equal(savedArg.replies[0].replies.length, 1)
    assert.equal(savedArg.replies[0].replies[0].body, 'level 2')
  })

  test('adds depth-3 reply', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    const arg = addArgument(d.id, 'pro', { author: 'u1', body: 'claim' })
    const r1 = addReply(d.id, 'pro', [arg.id], { author: 'u2', body: 'L1' })
    const r2 = addReply(d.id, 'pro', [arg.id, r1.id], { author: 'u3', body: 'L2' })
    const r3 = addReply(d.id, 'pro', [arg.id, r1.id, r2.id], { author: 'u4', body: 'L3' })
    assert.ok(r3.id)
    const l2 = getDebate(d.id).pro[0].replies[0].replies[0]
    assert.equal(l2.replies.length, 1)
    assert.equal(l2.replies[0].body, 'L3')
  })

  test('returns null for unknown debateId', () => {
    assert.equal(addReply('ghost', 'pro', ['a1'], { author: 'u1', body: 'x' }), null)
  })

  test('returns null when path does not resolve', () => {
    const d = createDebate({ title: 'T', category: 'nba', author: 'u1' })
    assert.equal(addReply(d.id, 'pro', ['nonexistent'], { author: 'u1', body: 'x' }), null)
  })
})

describe('getUserVote', () => {
  beforeEach(clearStore)

  test('returns "up" after setVote up', () => {
    setVote('d1', 'a1', 'u1', 'up')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'up')
  })

  test('returns "down" after setVote down', () => {
    setVote('d1', 'a1', 'u1', 'down')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'down')
  })

  test('returns null when user has not voted', () => {
    assert.equal(getUserVote('d1', 'a1', 'u1'), null)
  })

  test('returns null when other users voted but not this user', () => {
    setVote('d1', 'a1', 'u2', 'up')
    assert.equal(getUserVote('d1', 'a1', 'u1'), null)
  })
})

describe('setVote', () => {
  beforeEach(clearStore)

  test('voting up adds to up key only', () => {
    setVote('d1', 'a1', 'u1', 'up')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'up')
  })

  test('voting down adds to down key only', () => {
    setVote('d1', 'a1', 'u1', 'down')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'down')
  })

  test('switching from up to down removes from up', () => {
    setVote('d1', 'a1', 'u1', 'up')
    setVote('d1', 'a1', 'u1', 'down')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'down')
    assert.equal(getVoteCounts('d1', 'a1').up, 0)
    assert.equal(getVoteCounts('d1', 'a1').down, 1)
  })

  test('multiple users vote independently', () => {
    setVote('d1', 'a1', 'u1', 'up')
    setVote('d1', 'a1', 'u2', 'down')
    assert.equal(getUserVote('d1', 'a1', 'u1'), 'up')
    assert.equal(getUserVote('d1', 'a1', 'u2'), 'down')
  })
})

describe('getVoteCounts', () => {
  beforeEach(clearStore)

  test('returns zeros for unseen target', () => {
    assert.deepEqual(getVoteCounts('d1', 'a1'), { up: 0, down: 0, score: 0 })
  })

  test('counts up and down votes correctly', () => {
    setVote('d1', 'a1', 'u1', 'up')
    setVote('d1', 'a1', 'u2', 'up')
    setVote('d1', 'a1', 'u3', 'down')
    const counts = getVoteCounts('d1', 'a1')
    assert.equal(counts.up, 2)
    assert.equal(counts.down, 1)
  })

  test('score equals up minus down', () => {
    setVote('d1', 'a1', 'u1', 'up')
    setVote('d1', 'a1', 'u2', 'down')
    setVote('d1', 'a1', 'u3', 'down')
    assert.equal(getVoteCounts('d1', 'a1').score, -1)
  })
})

describe('getUserByUsername', () => {
  beforeEach(clearStore)

  test('returns user by exact username', () => {
    createUser({ name: 'Alice', username: 'alice123' })
    const found = getUserByUsername('alice123')
    assert.equal(found.name, 'Alice')
  })

  test('returns user case-insensitively', () => {
    createUser({ name: 'Bob', username: 'BobSports' })
    assert.ok(getUserByUsername('bobsports'))
    assert.ok(getUserByUsername('BOBSPORTS'))
  })

  test('returns null for unknown username', () => {
    assert.equal(getUserByUsername('nobody'), null)
  })
})

describe('searchDebates', () => {
  beforeEach(clearStore)

  test('matches by title', () => {
    createDebate({ title: 'LeBron vs Jordan GOAT', description: 'Classic debate', category: 'nba', author: 'u1' })
    const results = searchDebates('jordan')
    assert.equal(results.length, 1)
    assert.ok(results[0].title.includes('Jordan'))
  })

  test('matches by description', () => {
    createDebate({ title: 'Football debate', description: 'Brady is the greatest QB ever', category: 'nfl', author: 'u1' })
    const results = searchDebates('greatest QB')
    assert.equal(results.length, 1)
  })

  test('matches by argument body', () => {
    const d = createDebate({ title: 'Tennis GOAT', description: 'Who is best?', category: 'tennis', author: 'u1' })
    addArgument(d.id, 'pro', { author: 'u1', body: 'Serena has the most Grand Slams' })
    const results = searchDebates('Grand Slams')
    assert.equal(results.length, 1)
  })

  test('is case-insensitive', () => {
    createDebate({ title: 'Soccer debate', description: 'Messi or Ronaldo', category: 'soccer', author: 'u1' })
    assert.equal(searchDebates('MESSI').length, 1)
    assert.equal(searchDebates('messi').length, 1)
  })

  test('returns empty array when nothing matches', () => {
    createDebate({ title: 'NFL debate', description: 'Best team', category: 'nfl', author: 'u1' })
    assert.deepEqual(searchDebates('cricket'), [])
  })

  test('returns multiple matching debates', () => {
    createDebate({ title: 'NBA GOAT debate', description: 'Best player', category: 'nba', author: 'u1' })
    createDebate({ title: 'NFL GOAT debate', description: 'Best quarterback', category: 'nfl', author: 'u1' })
    const results = searchDebates('GOAT')
    assert.equal(results.length, 2)
  })
})
