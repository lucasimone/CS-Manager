// Each immutable decision refers to the revisions visible when the PM saved it.
export function reconcileTimesheet(timesheetId, fingerprint, records) {
  const revisions = new Map()
  for (const record of records) {
    if (record.timesheetId !== timesheetId || record.fingerprint !== fingerprint) continue
    if (!record.id || !Array.isArray(record.parents) || !record.checks ||
        typeof record.checks !== 'object' || Array.isArray(record.checks) ||
        !Object.keys(record.checks).length || !['validated', 'rejected', 'review'].includes(record.status)) {
      throw new Error('Invalid PM revision')
    }
    const previous = revisions.get(record.id)
    if (previous && JSON.stringify(previous) !== JSON.stringify(record)) throw new Error('Conflicting revision ID')
    revisions.set(record.id, record)
  }
  const done = new Set()
  const visiting = new Set()
  const heads = new Set(revisions.keys())
  function visit(id) {
    if (done.has(id)) return
    if (!revisions.has(id) || visiting.has(id)) throw new Error('Invalid revision history')
    visiting.add(id)
    for (const parent of revisions.get(id).parents) {
      heads.delete(parent)
      visit(parent)
    }
    visiting.delete(id)
    done.add(id)
  }
  for (const id of revisions.keys()) visit(id)
  const current = [...heads].sort().map(id => revisions.get(id))
  const outcomes = new Set(current.map(record => JSON.stringify([
    record.status, Object.keys(record.checks).sort().map(key => [key, record.checks[key].outcome])
  ])))
  const stale = records.some(record => record.timesheetId === timesheetId && record.fingerprint !== fingerprint)
  return { status: outcomes.size > 1 ? 'conflict' : current[0]?.status ?? (stale ? 'stale' : 'pending'), current }
}
