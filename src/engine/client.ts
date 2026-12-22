import type { EngineReply, Skill } from './search'

type Job = { id: number; resolve: (r: EngineReply) => void }

let worker: Worker | null = null
let job: Job | null = null
let nextId = 1

function boot() {
  const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  w.onmessage = (e: MessageEvent<{ id: number; reply: EngineReply }>) => {
    if (job?.id !== e.data.id) return
    const done = job
    job = null
    done.resolve(e.data.reply)
  }
  w.onerror = () => {
    const failed = job
    stopEngine()
    failed?.resolve(null)
  }
  return w
}

/** One question at a time: asking again abandons the previous search. */
export function askEngine(startFen: string, moves: string[], skill: Skill): Promise<EngineReply> {
  if (job) stopEngine()
  worker ??= boot()
  const id = nextId++
  return new Promise((resolve) => {
    job = { id, resolve }
    worker!.postMessage({ id, startFen, moves, skill })
  })
}

/** Abandoned questions never resolve, so stale replies cannot reach the board. */
export function stopEngine() {
  if (!job) return
  job = null
  worker?.terminate()
  worker = null
}
