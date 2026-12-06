import { describe, expect, it } from 'vitest'
import { MAGIC_BALL_ANSWERS } from './magicBall'

describe('MAGIC_BALL_ANSWERS', () => {
  it('содержит достаточно разных ответов', () => {
    expect(MAGIC_BALL_ANSWERS.length).toBeGreaterThanOrEqual(15)
    expect(new Set(MAGIC_BALL_ANSWERS).size).toBe(MAGIC_BALL_ANSWERS.length)
    expect(MAGIC_BALL_ANSWERS.every((answer) => answer.length > 3)).toBe(true)
  })
})
