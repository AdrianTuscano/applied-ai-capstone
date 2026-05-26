import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { generateId, formatDate } from './utils.js'

describe('generateId', () => {
  test('returns a non-empty string', () => {
    assert.equal(typeof generateId(), 'string')
    assert.ok(generateId().length > 0)
  })

  test('returns unique values', () => {
    const ids = new Set(Array.from({ length: 50 }, generateId))
    assert.equal(ids.size, 50)
  })

  test('contains only alphanumeric characters', () => {
    for (let i = 0; i < 20; i++) {
      assert.match(generateId(), /^[a-z0-9]+$/i)
    }
  })
})

describe('formatDate', () => {
  const now = Date.now()

  test('returns "just now" for timestamps within 60 seconds', () => {
    assert.equal(formatDate(now - 30_000), 'just now')
    assert.equal(formatDate(now), 'just now')
  })

  test('returns minutes for timestamps under 1 hour', () => {
    assert.equal(formatDate(now - 60_000), '1 minute ago')
    assert.equal(formatDate(now - 2 * 60_000), '2 minutes ago')
    assert.equal(formatDate(now - 59 * 60_000), '59 minutes ago')
  })

  test('returns hours for timestamps under 24 hours', () => {
    assert.equal(formatDate(now - 60 * 60_000), '1 hour ago')
    assert.equal(formatDate(now - 3 * 60 * 60_000), '3 hours ago')
    assert.equal(formatDate(now - 23 * 60 * 60_000), '23 hours ago')
  })

  test('returns days for timestamps under 7 days', () => {
    assert.equal(formatDate(now - 24 * 60 * 60_000), '1 day ago')
    assert.equal(formatDate(now - 6 * 24 * 60 * 60_000), '6 days ago')
  })

  test('returns a locale date string for timestamps 7+ days ago', () => {
    const old = now - 10 * 24 * 60 * 60_000
    const result = formatDate(old)
    assert.ok(result.includes('/') || result.includes('-') || result.match(/\w+ \d+/))
    assert.notEqual(result, 'just now')
  })
})
