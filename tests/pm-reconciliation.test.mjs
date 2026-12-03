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

test('PM publication excludes financial data and private master fields', async () => {
  const {publishableTimesheets} = await import('../src/pm-reconciliation.mjs')
  const row = {controlPath:'file.xlsx',controlSourceHash:'hash',controlSignature:'context',rate:987654,
    controlEvaluation:{checks:[{id:'hours',label:'Hours',automatic:'OK',detail:'Hours checked',rate:987654}]}}
  const items = publishableTimesheets([row,{...row,closedMonth:true}], ()=>'PM')
  assert.equal(items.length,1)
  assert.equal(items[0].pm,'PM')
  assert.equal(items[0].checks[0].detail,'Hours checked')
  assert.ok(!JSON.stringify(items).includes('987654'))
})
