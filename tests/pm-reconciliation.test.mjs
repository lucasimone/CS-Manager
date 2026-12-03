import test from 'node:test'
import assert from 'node:assert/strict'
import { reconcileTimesheet } from '../src/pm-reconciliation.mjs'

const first = { id: 'a', timesheetId: 'oct/person', fingerprint: 'v1', parents: [], status: 'validated', checks: { hours: { outcome: 'ok' } } }
const second = { ...first, id: 'b', status: 'rejected' }
const read = records => reconcileTimesheet(first.timesheetId, 'v1', records)

test('Repeated refresh and independent timesheets', () => {
  assert.deepEqual(read([first, first, { ...second, timesheetId: 'other' }]).current, [first])
})
test('Concurrent disagreement and explicit resolution regardless of read order', () => {
  assert.equal(read([first, second]).status, 'conflict')
  const resolved = { ...first, id: 'c', parents: ['a', 'b'] }
  assert.deepEqual(read([resolved, second, first]).current, [resolved])
})
test('Concordant decisions retain both authors and comments', () => {
  const other = { ...first, id: 'b', author: 'PM2', checks: { hours: { outcome: 'ok', comment: 'Checked' } } }
  assert.deepEqual(read([other, first]), { status: 'validated', current: [first, other] })
})
test('Changed workbook requires a fresh review', () => {
  assert.equal(reconcileTimesheet(first.timesheetId, 'v2', [first]).status, 'stale')
})
test('Incomplete or cyclic history and reused IDs raise errors', () => {
  for (const records of [[{ ...first, parents: ['missing'] }], [{ ...first, parents: ['a'] }], [first, { ...second, id: 'a' }]]) {
    assert.throws(() => read(records))
  }
})
