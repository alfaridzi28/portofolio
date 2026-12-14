export const split = (s = '') =>
  String(s || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
export function link(url) {
  if (typeof url !== 'string') return
  if (/^\/media\/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(url)) return url
  if (!/^https:\/\/[^/\s\\]+/i.test(url) || /[\s\\]/.test(url)) return
  try {
    const parsed = new URL(url)
    if (parsed.hostname && !parsed.username && !parsed.password) return url
  } catch {
    return
  }
}
export function show(data) {
  const d = Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, (v || []).filter((x) => !x.draft && !x.archived)]),
  )
  const keys = { career: 'jobs', education: 'edu', projects: 'projects', ai: 'ai', skills: 'skills' }
  d.sections = d.sections.filter((x) => !keys[x.id] || d[keys[x.id]].length)
  const valid = new Set(d.sections.map((x) => x.id))
  for (const m of ['menu', 'mobile']) d[m] = d[m].filter((x) => valid.has(x.target))
  for (const [id, key] of Object.entries(keys)) if (!valid.has(id)) d[key] = []
  if (!valid.has('skills')) d.parts = []
  if (!valid.has('ai')) d.steps = []
  d.blocks = d.blocks.filter(
    (x) =>
      (!x.section || valid.has(x.section) || d.projects.some((p) => p.id === x.section)) &&
      (!x.tool || d.ai.some((a) => a.id === x.tool)) &&
      (!x.step || d.steps.some((step) => step.id === x.step)),
  )
  return d
}
