import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { choose, finish, outcome, percentage, toggle } from '../src/app/exam-state.ts'

const sample = JSON.parse(readFileSync('public/exams/quiz1.json','utf8'))
const [single,,excluded,,multi] = sample
const run = { ids:sample.map(q => q.id), mode:'timed', start:1, deadline:100, answers:{} }
test('single selection can be changed or cleared', () => {
  assert.deepEqual(choose(single,['A'],'B'),['B'])
  assert.deepEqual(choose(single,['B'],'B'),[])
  assert.deepEqual(toggle(['1.1'],'1.1'),[])
})
test('all and only the correct options are accepted', () => {
  const result = values => outcome(multi,{...run,answers:{[multi.id]:values}})
  assert.equal(result(['B','D','A']),'right')
  assert.equal(result(['A','B']),'wrong')
  assert.equal(result(['A','B','C','D']),'wrong')
  assert.equal(result([]),'blank')
})
test('none is exclusive and distinct from leaving an item blank', () => {
  const item = {...multi,correctAnswers:[]}
  assert.deepEqual(choose(item,['A','B'],'none'),['none'])
  assert.deepEqual(choose(item,['none'],'A'),['A'])
  assert.equal(outcome(item,run),'blank')
  assert.equal(outcome(item,{...run,answers:{[item.id]:['none']}}),'right')
})
test('deadline caps duration, blanks cost one and disputed questions are excluded', () => {
  const saved = JSON.parse(JSON.stringify({...run,answers:{[single.id]:['B']}}))
  const result = finish(saved,sample,999)
  assert.equal(result.end,100)
  assert.equal(outcome(excluded,saved),'excluded')
  assert.equal(result.score,1)
  assert.equal(result.total,10)
  assert.equal(percentage(result),10)
})
test('a retry is graded only on its own items', () => {
  const retry = finish({...run,deadline:undefined,ids:[single.id],answers:{[single.id]:['B']}},sample,33)
  assert.equal(retry.total,1)
  assert.equal(retry.end,33)
  assert.equal(percentage(retry),100)
})
