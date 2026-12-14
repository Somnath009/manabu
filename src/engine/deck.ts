// Keep the reference lists intact, including during retries and manual shuffles.
export function shuffle<T>(source: readonly T[], random = Math.random) {
  const arr = source.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[arr[j], arr[i]] = [arr[i], arr[j]]
  }
  return arr
}

// Mulberry32 gives each deck a repeatable sequence without changing Math.random.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

export function dailyDeck<T>(
  source: readonly T[],
  key: (item: T) => string,
  date = new Date(),
): T[] {
  if (source.length < 2) return source.slice()
  // Convert local calendar fields to a day number, even on 23- or 25-hour days.
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  )
  let seed = 2166136261
  for (const char of source.map(key).join('|')) {
    seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  }
  // Rotate the opener through every card before repeating. A random shuffle
  // alone can easily give the same opening several days in a row for small sets.
  const deck = shuffle(source, seeded(seed))
  const index = ((day % deck.length) + deck.length) % deck.length
  const [first] = deck.splice(index, 1)
  return [first, ...shuffle(deck, seeded(seed ^ Math.imul(day, 0x9e3779b1)))]
}

export function reshuffle<T>(source: readonly T[], current: T) {
  const deck = shuffle(source)
  if (deck.length > 1 && deck[0] === current) {
    const i = 1 + Math.floor(Math.random() * (deck.length - 1))
    ;[deck[0], deck[i]] = [deck[i], deck[0]]
  }
  return deck
}
