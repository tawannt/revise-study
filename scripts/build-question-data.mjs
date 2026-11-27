import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const solutions = JSON.parse(await readFile(resolve(root, 'src/data/solutions.json'), 'utf8'))
const questions = []
let category = ''
let current = null
let activeOption = null
let inlineExplanation = false

function cleanMarkdown(value) {
  return value
    .replace(/\[Ảnh gốc\]\([^)]*\)/g, '')
    .replace(/\s+$/g, '')
    .trim()
}

function finishQuestion() {
  if (!current) return
  current.prompt = cleanMarkdown(current.promptLines.join('\n'))
  current.options = current.optionLines.map(({ id, lines }) => ({
    id,
    text: cleanMarkdown(lines.join('\n')),
  }))

  if (current.hasInlineAnswers) {
    current.correctAnswers = current.inlineCorrectAnswers ?? []
    current.explanations = current.inlineOptionExplanations ?? {}
    const answerExplanation = cleanMarkdown((current.inlineExplanationLines ?? []).join('\n'))
    if (answerExplanation) current.answerExplanation = answerExplanation
    delete current.inlineCorrectAnswers
    delete current.inlineOptionExplanations
    delete current.inlineExplanationLines
  }

  delete current.hasInlineAnswers
  delete current.promptLines
  delete current.optionLines
  questions.push(current)
  current = null
  activeOption = null
}

for (const [filename, hasInlineAnswers] of [['cau-hoi-on-tap.md', false], ['new-question.md', true]]) {
  const markdown = await readFile(resolve(root, filename), 'utf8')
  const lines = markdown.replaceAll('\r\n', '\n').split('\n')

  for (const line of lines) {
    const section = line.match(/^##\s+(.+)$/)
    if (section) {
      finishQuestion()
      category = section[1].replace(/\s*\(Câu\s+.*\)$/i, '').trim()
      continue
    }

    const heading = line.match(/^###\s+Câu\s+(\d+)(?:\s+·\s+(Standard|Difficult))?/i)
    if (heading) {
      finishQuestion()
      current = {
        id: Number(heading[1]),
        category,
        difficulty: heading[2]?.toLowerCase() ?? 'standard',
        type: 'single',
        promptLines: [],
        optionLines: [],
        hasInlineAnswers,
        inlineOptionExplanations: {},
        inlineExplanationLines: [],
      }
      inlineExplanation = false
      continue
    }

    if (!current || /^\[Ảnh gốc\]/.test(line) || line.trim() === '---') continue
    if (line.includes('**Chọn một hoặc nhiều phương án.**')) {
      current.type = 'multiple'
      continue
    }

    if (hasInlineAnswers) {
      const answer = line.match(/^>\s*\*\*Đáp án:\s*([A-Z](?:\s*,\s*[A-Z])*)\.?\*\*/)
      if (answer) {
        current.inlineCorrectAnswers = answer[1].split(',').map((id) => id.trim())
        activeOption = null
        continue
      }

      const explanation = line.match(/^>\s*\*\*Giải thích:\*\*\s*(.*)$/)
      if (explanation) {
        inlineExplanation = true
        activeOption = null
        if (explanation[1]) current.inlineExplanationLines.push(explanation[1])
        continue
      }

      if (inlineExplanation && line.startsWith('>')) {
        const content = line.replace(/^>\s?/, '')
        const optionExplanation = content.match(/^\*\s+\*\*([A-Z])\s+(?:đúng|sai):\*\*\s*(.*)$/i)
        if (optionExplanation) {
          current.inlineOptionExplanations[optionExplanation[1]] = optionExplanation[2]
        } else if (content.trim() && content.trim() !== '*') {
          current.inlineExplanationLines.push(content)
        }
        continue
      }

      if (line.startsWith('>')) continue
    }

    const option = line.match(/^(?:-|\*)\s+\*\*([A-Z])\.\*\*\s*(.*)$/)
    if (option) {
      inlineExplanation = false
      activeOption = { id: option[1], lines: [option[2]] }
      current.optionLines.push(activeOption)
    } else if (activeOption && (/^\s+/.test(line) || line.trim() === '')) {
      activeOption.lines.push(line.replace(/^  /, ''))
    } else if (activeOption && line.trim()) {
      activeOption = null
      current.promptLines.push(line)
    } else if (!activeOption) {
      current.promptLines.push(line)
    }
  }
}
finishQuestion()

const questionIds = new Set(questions.map(({ id }) => id))
if (questionIds.size !== questions.length) throw new Error('Duplicate question IDs found')

for (const question of questions) {
  const optionIds = question.options.map(({ id }) => id)
  if (question.hasInlineAnswers) throw new Error(`Question ${question.id} was not parsed`)

  if (question.correctAnswers && question.explanations) {
    if (!question.correctAnswers.length) throw new Error(`Missing correct answer in question ${question.id}`)
    if (question.correctAnswers.some((id) => !optionIds.includes(id))) {
      throw new Error(`Unknown correct option in question ${question.id}`)
    }
    if (Object.keys(question.explanations).some((id) => !optionIds.includes(id))) {
      throw new Error(`Unknown option explanation in question ${question.id}`)
    }
    continue
  }

  const solution = solutions[String(question.id)]
  if (!solution) throw new Error(`Missing answer metadata for question ${question.id}`)
  const explanationIds = Object.keys(solution.explanations)
  if (optionIds.join(',') !== explanationIds.join(',')) {
    throw new Error(`Option/explanation mismatch in question ${question.id}`)
  }
  if (solution.correctAnswers.some((id) => !optionIds.includes(id))) {
    throw new Error(`Unknown correct option in question ${question.id}`)
  }
  Object.assign(question, {
    correctAnswers: solution.correctAnswers,
    explanations: solution.explanations,
    ...(solution.reviewNote ? { reviewNote: solution.reviewNote } : {}),
  })
}

if (questions.length !== 98) throw new Error(`Expected 98 questions, found ${questions.length}`)
for (let id = 1; id <= questions.length; id += 1) {
  if (!questionIds.has(id)) throw new Error(`Missing question ${id}`)
}

await writeFile(
  resolve(root, 'src/data/questions.json'),
  `${JSON.stringify(questions, null, 2)}\n`,
)
console.log(`Built ${questions.length} questions across ${new Set(questions.map(({ category }) => category)).size} subjects.`)
