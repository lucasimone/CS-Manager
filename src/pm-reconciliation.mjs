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

const reviewCheckIds = new Set(["po","cs","person","hours","tasks","sum","weekend","month","formulas","anomalies","duplicate","calendarDaily","calendarMonthly","attendance"])

export function publishableTimesheets(results, getPM, calendarReview) {
  return results.filter(r => r.controlPath && r.controlSourceHash && r.controlSignature &&
    r.controlEvaluation?.checks?.length && !r.manualExclusion?.active && !r.closedMonth).map(r => ({
    path: r.controlPath, hash: r.controlSourceHash, context: r.controlSignature,
    sheet: r.sheet, person: r.person, pm: getPM(r), period: r.period, po: r.po, ns: r.ns, os: r.os,
    calendar: calendarReview?.(r.controlFacts).days.map(({date,hours,total,os,ns,extra,state,lines})=>({
      date,hours,total,os,ns,extra,state,dateCell:lines[0]?.dateCell
    })),
    blocked: Boolean(r.controlBlocked || r.controlReadError || r.controlFailure || r.controlMigrationPending),
    checks: r.controlEvaluation.checks.map(c => ({ id: c.id, label: c.label, outcome: c.automatic, state: c.state,
      detail: reviewCheckIds.has(c.id) ? c.detail : undefined }))
  }))
}

export async function writeJson(directory, name, value) {
  const handle = await directory.getFileHandle(name, { create: true })
  const stream = await handle.createWritable()
  try {
    await stream.write(JSON.stringify(value))
    await stream.close()
  } catch (error) {
    await stream.abort().catch(() => {})
    throw error
  }
}

export async function readDecisions(directory) {
  const records = []
  for await (const [name, handle] of directory.entries()) {
    if (handle.kind !== 'file' || !/^decision-[\da-f-]{36}\.json$/i.test(name)) continue
    const record = JSON.parse(await (await handle.getFile()).text())
    if (name !== 'decision-' + record.id + '.json') throw Error('Invalid decision file: ' + name)
    records.push(record)
  }
  return records
}
