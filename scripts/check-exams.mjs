import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'katex'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const catalog = read('src/data/exams/catalog.json')
const ids = new Set()
const topics = read('src/data/question-bank/catalog.json')
const bankIds = new Set()
const bonusPapers = new Map([
  ['special-bonus', { school: 'MoMo', source: 'MoMo · TestGorilla', count: 58, multiple: 0, tables: 4, code: 0, unscored: [] }],
  ['bonus-1', { school: 'NewGen', source: 'NewGen', count: 39, multiple: 8, tables: 4, code: 8, unscored: ['bonus_0006'] }],
  ['bonus-2', { school: 'NewGen', source: 'NewGen', count: 27, multiple: 5, tables: 7, code: 2, unscored: [] }],
])
const bonusIds = new Set()
assert.equal(catalog.length, 38)
assert.deepEqual(catalog.filter(e => bonusPapers.has(e.id)).map(e => e.id), [...bonusPapers.keys()])
assert.equal(topics.length, 7)
assert.equal(catalog.reduce((n,e) => n + e.count, 0), 1502)
for (const prefix of ['vt-ai-', 'vt-ds-']) {
  const collection = catalog.filter(e => e.id.startsWith(prefix))
  assert.equal(collection.length, 10)
  assert(collection.every(e => e.minutes === 45 && e.count === (prefix === 'vt-ai-' ? 50 : 40)))
}
let total = 0, excluded = 0, adapted = 0
function text(value, ref) {
  for (const lang of ['en','vi']) {
    assert(value?.[lang]?.trim(), ref + ' missing ' + lang)
    for (const [,formula] of value[lang].matchAll(/\$([^$]+)\$/g)) renderToString(formula, {throwOnError:true})
  }
}
for (const entry of [...catalog,...topics]) {
  const bank = topics.includes(entry)
  const bonus = bonusPapers.get(entry.id)
  assert(!ids.has(entry.id), entry.id)
  if (!bank) {
    assert(entry.minutes > 0, entry.id)
    if (bonus) assert(entry.school === bonus.school && entry.source === bonus.source && entry.minutes === bonus.count, entry.id)
    else assert(entry.source.endsWith('.pdf'), entry.id)
  }
  ids.add(entry.id)
  text(entry.title, entry.id)
  if (!bank) entry.sections.forEach(s => text(s,entry.id))
  const questions = read((bank ? 'public/question-bank/' : 'public/exams/') + entry.id + '.json')
  assert.equal(questions.length,entry.count)
  if (bonus) {
    assert.equal(entry.count, bonus.count, entry.id)
    assert.equal(questions.filter(q => q.type === 'multiple').length, bonus.multiple, entry.id)
    assert.equal(questions.filter(q => q.table).length, bonus.tables, entry.id)
    assert.equal(questions.filter(q => q.code).length, bonus.code, entry.id)
    assert.deepEqual(questions.filter(q => q.reviewNote).map(q => q.id), bonus.unscored, entry.id)
  }
  const seen = new Set()
  for (const item of questions) {
    const ref = entry.id + ' ' + item.id
    assert(item.id && !seen.has(item.id) && item.page > 0,ref)
    assert(!/lOMoAR|Downloaded by|[\w.+-]+@[\w.-]+\.[a-z]{2,}|<unk>/i.test(JSON.stringify(item)),ref)
    if (bank) {
      assert(!bankIds.has(item.id) && topics[item.section] === entry,ref)
      bankIds.add(item.id)
      assert(item.subcategory && item.tags.length && ['easy','medium','hard'].includes(item.difficulty),ref)
      assert.equal(item.type,'single',ref)
      assert.equal(item.options.length,4,ref)
    } else assert(entry.sections[item.section],ref)
    seen.add(item.id)
    text(item.prompt,ref)
    if (item.reviewNote) { text(item.reviewNote,ref); excluded++ }
    if (item.solution) text(item.solution,ref)
    if (bonus) {
      assert(!bonusIds.has(item.id) && item.solution,ref)
      assert.equal(item.images.length, item.id === 'de_0036' ? 1 : 0, ref)
      const letters = item.type === 'multiple' || item.id === 'de_0048' ? 'ABCDE'
        : item.id === 'de_0052' ? 'ABCDEF'
        : ['de_0011', 'de_0024', 'de_0036', 'de_0050'].includes(item.id) ? 'AB' : 'ABCD'
      assert.deepEqual(item.options.map(o => o.id), [...letters], ref)
      assert(item.type !== 'multiple' || item.correctAnswers.length > 1,ref)
      bonusIds.add(item.id)
    }
    if (item.table) {
      const { en, vi } = item.table
      assert.equal(en.columns.length, vi.columns.length, ref)
      assert.equal(en.rows.length, vi.rows.length, ref)
      for (const { columns, rows } of [en, vi]) {
        assert(columns.length > 1 && rows.length > 0 && columns.every(value => typeof value === 'string'), ref)
        for (const row of rows) {
          assert(row.length === columns.length && row.every(value => typeof value === 'string' && value.trim()),ref)
        }
      }
    }
    if (item.code) {
      assert(item.code.text.trim() && ['before','after'].includes(item.code.position),ref)
      if (item.code.note) text(item.code.note,ref)
    }
    if (item.adapted) adapted++
    assert(['single','multiple'].includes(item.type),ref)
    const options = new Set(item.options.map(o => o.id))
    assert(options.size >= 2 && options.size === item.options.length,ref)
    assert(item.correctAnswers.every(id => options.has(id)),ref)
    assert.equal(new Set(item.correctAnswers).size,item.correctAnswers.length,ref)
    if (item.type === 'single') assert.equal(item.correctAnswers.length,1,ref)
    if (!item.correctAnswers.length) assert(['uw26a','uw26b','tum20'].includes(entry.id),ref)
    for (const lang of ['en','vi']) assert.equal(new Set(item.options.map(o => o.text[lang])).size, options.size,ref)
    for (const option of item.options) {
      text(option.text,ref)
      if (option.explanation || !item.solution) text(option.explanation,ref)
    }
    for (const {src,caption} of item.images) {
      text(caption,ref)
      assert(src.startsWith('/exams/') && existsSync('public'+src),ref)
    }
    total++
  }
}
assert.equal(bankIds.size,331)
assert(bankIds.has('cv_0000'))
assert.equal(bonusIds.size, 124)
console.log(`Validated ${catalog.length} papers, ${total - bankIds.size} exam questions, ${bankIds.size} bank questions, ${adapted} adapted, ${excluded} unscored.`)
