import { test } from 'node:test'
import assert from 'node:assert/strict'
import { show, link } from '../src/studio/model.js'

function fixture() {
  const sections = ['home', 'career', 'projects', 'skills', 'ai', 'education'].map((id) => ({ id }))
  const menu = sections.map((x) => ({ target: x.id }))
  return {
    sections,
    menu,
    mobile: menu,
    projects: [],
    jobs: [{ id: 'job' }],
    skills: [{ id: 'python' }],
    edu: [],
    parts: [{ id: 'cpu' }],
    ai: [{ id: 'assistant' }],
    steps: [{ id: 'design' }],
    blocks: [],
  }
}
test('No draft or archived project or attached gallery block in public output', () => {
  for (const projects of [[], [{ id: 'p', draft: true }], [{ id: 'p', archived: true }]]) {
    const data = {
      ...fixture(),
      projects,
      blocks: [{ section: 'p', image: 'private' }, { section: 'projects' }],
    }
    const snapshot = structuredClone(data)
    const visible = show(data)
    assert.deepEqual(visible.projects, [])
    assert.deepEqual(visible.blocks, [])
    for (const key of ['menu', 'mobile']) assert.ok(!visible[key].some((x) => x.target === 'projects'))
    assert.deepEqual(data, snapshot)
  }
})
test('Publishing the first project works with zero, one or both links', () => {
  for (const links of [
    {},
    { url: 'https://example.org' },
    { github: 'https://github.com' },
    { url: 'https://example.org', github: 'https://github.com' },
  ]) {
    const project = { id: 'p', ...links }
    const visible = show({ ...fixture(), projects: [project], blocks: [{ section: 'p' }] })
    assert.deepEqual(visible.projects, [project])
    assert.equal(visible.blocks.length, 1)
    for (const key of ['menu', 'mobile'])
      assert.equal(visible[key].filter((x) => x.target === 'projects').length, 1)
    assert.deepEqual(show(visible), visible)
  }
})
test('Unpublishing a section excludes related data from summaries and search', () => {
  const data = fixture()
  for (const x of data.sections) if (x.id !== 'home') x.draft = true
  data.blocks.push({ step: 'design', tool: 'assistant' })
  const live = show(data)
  for (const key of ['skills', 'parts', 'jobs', 'ai', 'steps', 'blocks']) assert.deepEqual(live[key], [])
  assert.deepEqual(live.menu, [{ target: 'home' }])
})
test('Hidden AI stages and tools exclude attached examples', () => {
  for (const key of ['ai', 'steps']) {
    const data = fixture()
    data[key][0].archived = true
    data.blocks.push({ step: 'design', tool: 'assistant' })
    assert.deepEqual(show(data).blocks, [])
  }
})
test('Invalid links and incomplete media identifiers are rejected', () => {
  for (const value of [
    '',
    'https://?',
    'https://:',
    'https:///name',
    'https://bad link',
    '/media/invalid',
    'http://example.com',
    null,
  ])
    assert.equal(link(value), undefined)
  for (const value of ['https://example.org/page?q=ok', '/media/00000000-0000-0000-0000-000000000000'])
    assert.equal(link(value), value)
})
