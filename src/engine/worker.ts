import { think, type Skill } from './search'

type Ask = { id: number; startFen: string; moves: string[]; skill: Skill }

self.onmessage = (e: MessageEvent<Ask>) => {
  const { id, startFen, moves, skill } = e.data
  self.postMessage({ id, reply: think(startFen, moves, skill) })
}
