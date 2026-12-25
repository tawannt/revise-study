import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'katex'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const catalog = read('src/data/exams/catalog.json')
const ids = new Set()
const topics = read('src/data/question-bank/catalog.json')
const bankIds = new Set()
assert.equal(catalog.length, 35)
assert.equal(topics.length, 7)
assert.equal(catalog.reduce((n,e) => n + e.count, 0), 1378)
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
  assert(!ids.has(entry.id) && (bank || (entry.minutes > 0 && entry.source.endsWith('.pdf'))), entry.id)
  ids.add(entry.id)
  text(entry.title, entry.id)
  if (!bank) entry.sections.forEach(s => text(s,entry.id))
  const questions = read((bank ? 'public/question-bank/' : 'public/exams/') + entry.id + '.json')
  assert.equal(questions.length,entry.count)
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
console.log(`Validated ${catalog.length} papers, ${total - bankIds.size} exam questions, ${bankIds.size} bank questions, ${adapted} adapted, ${excluded} unscored.`)
