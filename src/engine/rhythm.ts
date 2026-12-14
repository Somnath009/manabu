export type Taps = { times: number[]; missed: boolean }
export const emptyTaps: Taps = { times: [], missed: false }

// Keep the learner's place after an out-of-order tap. Tapping the first
// character always starts a fresh attempt, including after completion.
export function tapBeat(previous: Taps, index: number, time: number): Taps {
  if (index === 0) return { times: [time], missed: false }
  if (index !== previous.times.length) return { ...previous, missed: true }
  return { times: [...previous.times, time], missed: false }
}

export function rhythmFeedback(taps: Taps, beats: string[], hint: string) {
  const { times, missed } = taps
  const next = times.length
  if (missed && next < beats.length)
    return next === 0
      ? 'Start with ' + beats[0] + ', then tap from left to right.'
      : 'You’re on beat ' +
          (next + 1) +
          '. Tap ' +
          beats[next] +
          ' next, or tap ' +
          beats[0] +
          ' to restart.'
  if (next < beats.length) return hint
  const retry = ' Tap ' + beats[0] + ' to try again.'
  if (missed) return 'Tap ' + beats[0] + ' to start another round.'
  if (next < 3) return 'You tapped the sounds in order.' + retry
  const gaps = times.slice(1).map((time, i) => time - times[i])
  const longest = Math.max(...gaps)
  // A forgiving, tempo-independent practice cue, not a pronunciation grade.
  if (longest > 1.45 * Math.min(...gaps) + 60) {
    const i = gaps.indexOf(longest)
    return (
      'Right order. Shorten the pause between ' +
      beats[i] +
      ' and ' +
      beats[i + 1] +
      '.' +
      retry
    )
  }
  return 'Your taps were evenly spaced.' + retry
}
