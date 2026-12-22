import { it } from 'vitest'
import { compareRandomGames } from './randomGames'

// Split across files so vitest runs the batches in parallel.
it('agrees with chess.js through random games (batch 1)', () => compareRandomGames(7), 30000)
