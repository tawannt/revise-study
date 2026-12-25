import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'katex'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const catalog = read('src/data/exams/catalog.json')
const ids = new Set()
assert.equal(catalog.length, 11)
let total = 0, excluded = 0, adapted = 0
function text(value, ref) {
  for (const lang of ['en','vi']) {
    assert(value?.[lang]?.trim(), ref + ' missing ' + lang)
    for (const [,formula] of value[lang].matchAll(/\$([^$]+)\$/g)) renderToString(formula, {throwOnError:true})
  }
}
for (const entry of catalog) {
  assert(!ids.has(entry.id) && entry.minutes > 0 && entry.source.endsWith('.pdf'), entry.id)
  ids.add(entry.id)
  text(entry.title, entry.id)
  entry.sections.forEach(s => text(s,entry.id))
  const questions = read('public/exams/' + entry.id + '.json')
  assert.equal(questions.length,entry.count)
  const seen = new Set()
  for (const item of questions) {
    const ref = entry.id + ' ' + item.id
    assert(!seen.has(item.id) && entry.sections[item.section] && item.page > 0,ref)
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
    for (const option of item.options) { text(option.text,ref); text(option.explanation,ref) }
    for (const {src,caption} of item.images) {
      text(caption,ref)
      assert(src.startsWith('/exams/') && existsSync('public'+src),ref)
    }
    total++
  }
}
console.log(`Validated ${catalog.length} papers, ${total} questions, ${adapted} adapted, ${excluded} unscored.`)
