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

test('Bonus uses exact selections and excludes the question with clipped code', () => {
  const first = JSON.parse(readFileSync('public/exams/bonus-1.json','utf8'))
  const second = JSON.parse(readFileSync('public/exams/bonus-2.json','utf8'))
  const multi = first.find(q => q.id === 'bonus_0003')
  const disputed = first.find(q => q.id === 'bonus_0006')
  const attempt = { ...run, ids:first.map(q => q.id), answers:{ [multi.id]:['D','C','A'], [disputed.id]:['C'] } }
  assert.equal(outcome(multi, attempt), 'right')
  assert.equal(outcome(multi, { ...attempt, answers:{[multi.id]:['A','C']} }), 'wrong')
  assert.equal(outcome(multi, { ...attempt, answers:{[multi.id]:['A','B','C','D']} }), 'wrong')
  assert.equal(outcome(disputed, attempt), 'excluded')
  assert.equal(finish(attempt, first, 120).score, 1)
  assert.equal(finish(attempt, first, 120).total, 38)
  assert.equal(finish({ ...run, ids:second.map(q => q.id) }, second, 120).total, 27)
})

const special = JSON.parse(readFileSync('public/exams/special-bonus.json','utf8'))
test('Special Bonus scores all 58 questions, including those with caveats', () => {
  const ids = special.map(q => q.id)
  const attempt = { ...run, exam:'special-bonus', ids }
  const answers = Object.fromEntries(special.map(q => [q.id, q.correctAnswers]))
  const full = finish({...attempt, answers}, special, 20)
  assert.equal(full.score, 58)
  assert.equal(full.total, 58)
  assert.equal(percentage(full), 100)
  const empty = finish(attempt, special, 20)
  assert.equal(empty.score, 0)
  assert.equal(empty.total, 58)
  assert(special.every((q, i) => q.id === 'de_' + String(i + 1).padStart(4,'0') && q.page === i + 1))
  assert.deepEqual([0,1,2,3].map(s => special.filter(q => q.section === s).length), [19,20,18,1])
})

test('Special Bonus preserves the missing cell, graph and nonstandard choices', () => {
  for (const lang of ['en','vi']) assert.equal(special[5].table[lang].rows[2][2], '?')
  assert.equal(special[35].images[0].src, '/exams/special-bonus-sales.svg')
  const odds = special[47]
  assert.equal(odds.options[2].text.en, '1/(1+e¹)')
  assert.equal(odds.options[4].text.vi, 'Không phương án nào đúng')
  assert.equal(outcome(odds, {...run, answers:{[odds.id]:['C']}}), 'wrong')
  assert.equal(outcome(odds, {...run, answers:{[odds.id]:['E']}}), 'right')
  const linkage = special[51]
  assert.deepEqual(linkage.options.map(o => o.text.en), ['1','2','3','4','5','6'])
  assert.deepEqual(choose(linkage,['A'],'F'), ['F'])
  assert.deepEqual(linkage.correctAnswers, ['A'])
})

import { optionOrder, progressFor, sampleBank } from '../src/app/exam-state.ts'
const bank = ['math_for_ai','data_processing','new_technology'].flatMap(name =>
  JSON.parse(readFileSync('public/question-bank/'+name+'.json','utf8')))

test('sampling balances topics without replacement and reallocates exhausted topics', () => {
  const input = [...bank.slice(0,1), ...bank.slice(50)]
  const ids = sampleBank(input,11,true)
  assert.equal(new Set(ids).size,11)
  assert.deepEqual([0,1,6].map(i => input.filter(q => q.section === i && ids.includes(q.id)).length),[1,5,5])
  assert.equal(sampleBank(input,999,false).length,input.length)
  assert.deepEqual(sampleBank(bank,3,false,[bank[12].id, bank[57].id, bank[118].id]),[bank[12].id,bank[57].id,bank[118].id])
})
test('practice records only checks and timed runs only count after submission', () => {
  const [q,b] = bank
  const practice = {mode:'practice',start:1,ids:[q.id,b.id],checked:[q.id],checkedAt:{[q.id]:30},answers:{[q.id]:q.correctAnswers}}
  const exam = {...practice,mode:'timed',start:2,checked:[],checkedAt:{},answers:{}}
  const saved = progressFor(bank,[practice,exam])
  assert.equal(saved[q.id].attempts,1)
  assert.equal(saved[b.id],undefined)
  const updated = progressFor(bank,[finish(exam,bank,20),practice])
  assert.equal(updated[q.id].attempts,2)
  assert.equal(updated[q.id].result,'right')
  assert.equal(updated[b.id].result,'blank')
})
test('option order persists original answer IDs and skips dependent choices and figures', () => {
  const q = bank[0]
  const ref = {...q,id:'reference',prompt:{en:'Both A and B',vi:'Cả A và B'}}
  const image = {...q,id:'diagram',images:[{}]}
  const order = JSON.parse(JSON.stringify(optionOrder([q,ref,image])))
  assert.deepEqual(Object.keys(order),[q.id])
  assert.deepEqual([...order[q.id]].sort(),['A','B','C','D'])
  assert.equal(outcome(q,{order,answers:{[q.id]:q.correctAnswers}}),'right')
})
