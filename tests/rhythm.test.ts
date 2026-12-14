import { expect, it } from 'vitest'
import { emptyTaps, tapBeat, rhythmFeedback } from '../src/engine/rhythm'

const japan = Array.from('にほん')
function sequence(...times: number[]) {
  return times.reduce(
    (state, time, index) => tapBeat(state, index, time),
    emptyTaps,
  )
}
it('gives the next sound for skipped beats and keeps the correct ones', () => {
  expect(rhythmFeedback(tapBeat(emptyTaps, 1, 1), japan, '')).toContain(
    'Start with に',
  )
  const skipped = tapBeat(sequence(100), 2, 350)
  expect(skipped.times).toEqual([100])
  expect(rhythmFeedback(skipped, japan, '')).toContain('Tap ほ next')
  const recovered = tapBeat(skipped, 1, 600)
  expect(recovered).toEqual(sequence(100, 600))
  expect(rhythmFeedback(recovered, japan, 'keep going')).toBe('keep going')
})
it('accepts evenly spaced taps at the learner’s pace', () => {
  expect(rhythmFeedback(sequence(20, 510, 1010), japan, '')).toContain(
    'evenly spaced',
  )
  expect(
    rhythmFeedback(
      sequence(50, 1270, 2450, 3600, 4900),
      Array.from('あいうえお'),
      '',
    ),
  ).toContain('evenly spaced')
})
it('identifies the longest pause in a completed sequence', () => {
  expect(rhythmFeedback(sequence(0, 350, 1550), japan, '')).toContain(
    'between ほ and ん',
  )
  expect(
    rhythmFeedback(sequence(50, 1060, 1510), Array.from('さくら'), ''),
  ).toContain('between さ and く')
})
it('restarts with the first kana during or after a round', () => {
  expect(tapBeat(sequence(20, 510), 0, 750)).toEqual(sequence(750))
  const done = sequence(0, 450, 950)
  expect(tapBeat(done, 0, 1280)).toEqual(sequence(1280))
  expect(rhythmFeedback(tapBeat(done, 1, 1280), japan, '')).toContain(
    'Tap に to start',
  )
})
