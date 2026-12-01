import assert from 'node:assert/strict'
import test from 'node:test'
import { perspectives, questions, scoreAnswers, validateQuizResult } from '../src/quiz-data.ts'

test('eight scenarios each provide a choice for all three perspectives', () => {
  assert.equal(questions.length, 8)
  for (const question of questions) {
    assert.deepEqual(Object.keys(question.options), [...perspectives])
    assert.equal(new Set(Object.values(question.options)).size, 3)
  }
})

test('each unique leader determines the result type and the scores sum to eight', () => {
  for (const perspective of perspectives) {
    const answers = [perspective, perspective, perspective, perspective, perspective, ...perspectives]
    const result = scoreAnswers(answers)
    assert.equal(result.type, perspective)
    assert.equal(result.scores[perspective], 6)
    assert.equal(Object.values(result.scores).reduce((sum, score) => sum + score, 0), questions.length)
  }
})

test('a high-score tie yields exploration and scoring copies the final choices', () => {
  const answers = ['performance', 'performance', 'performance', 'balance', 'balance', 'balance', 'recovery', 'recovery']
  const tied = scoreAnswers(answers)
  assert.equal(tied.type, 'exploration')
  assert.deepEqual(tied.scores, { performance: 3, balance: 3, recovery: 2 })

  answers[0] = 'recovery'
  assert.equal(tied.answers[0], 'performance')
  assert.deepEqual(scoreAnswers(answers).scores, { performance: 2, balance: 3, recovery: 3 })
})

test('stored results are validated and scores are recomputed from choices', () => {
  const answers = Array(8).fill('recovery')
  assert.deepEqual(validateQuizResult({ answers, type: 'balance', scores: { balance: 8 } }), scoreAnswers(answers))
  assert.equal(validateQuizResult({ answers: answers.slice(1) }), undefined)
  assert.equal(validateQuizResult({ answers: Array(8) }), undefined)
  assert.equal(validateQuizResult({ answers: [...answers.slice(1), 'other'] }), undefined)
  assert.equal(validateQuizResult(null), undefined)
})
