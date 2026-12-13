import { tryCreateClient } from './supabase/client'

export type NearbySignal =
  | { kind: 'hello'; name: string; rating: number }
  | { kind: 'offer'; sdp: string }
  | { kind: 'answer'; sdp: string }
  | { kind: 'ice'; candidate: string }
  | { kind: 'move'; from: string; to: string }
  | { kind: 'chat'; text: string }
  | { kind: 'resign' }

type Handlers = {
  onPeer?: (info: { name: string; rating: number }) => void
  onMove?: (from: string, to: string) => void
  onChat?: (text: string) => void
  onResign?: () => void
  onStatus?: (s: string) => void
  onError?: (msg: string) => void
}

function codeOk(code: string) {
  return /^[A-Z0-9]{4,6}$/.test(code)
}

/**
 * Nearby duel: WebRTC data-channel + Supabase Realtime broadcast signaling.
 * Works on the same Wi‑Fi / internet without a custom BLE stack.
 */
export async function startNearbyHost(input: {
  code: string
  name: string
  rating: number
  handlers: Handlers
}) {
  return startNearby({ ...input, role: 'host' })
}

export async function startNearbyGuest(input: {
  code: string
  name: string
  rating: number
  handlers: Handlers
}) {
  return startNearby({ ...input, role: 'guest' })
}

async function startNearby(input: {
  code: string
  name: string
  rating: number
  role: 'host' | 'guest'
  handlers: Handlers
}) {
  const code = input.code.trim().toUpperCase()
  if (!codeOk(code)) throw new Error('bad_code')
  const sb = tryCreateClient()
  if (!sb) throw new Error('offline')

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  })
  let channel: RTCDataChannel | null = null
  const pendingIce: string[] = []

  const topic = sb.channel(`nearby:${code}`, { config: { broadcast: { self: false } } })
  const handlers = { ...input.handlers }

  const sendSignal = async (payload: NearbySignal) => {
    await topic.send({ type: 'broadcast', event: 'sig', payload })
  }

  const sendData = (payload: NearbySignal) => {
    if (channel && channel.readyState === 'open') {
      channel.send(JSON.stringify(payload))
      return true
    }
    return false
  }

  const wireChannel = (ch: RTCDataChannel) => {
    channel = ch
    ch.onopen = () => handlers.onStatus?.('connected')
    ch.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as NearbySignal
        if (msg.kind === 'hello') handlers.onPeer?.({ name: msg.name, rating: msg.rating })
        if (msg.kind === 'move') handlers.onMove?.(msg.from, msg.to)
        if (msg.kind === 'chat') handlers.onChat?.(msg.text)
        if (msg.kind === 'resign') handlers.onResign?.()
      } catch {
        /* ignore */
      }
    }
  }

  pc.onicecandidate = (ev) => {
    if (ev.candidate) {
      void sendSignal({ kind: 'ice', candidate: JSON.stringify(ev.candidate) })
    }
  }

  if (input.role === 'host') {
    wireChannel(pc.createDataChannel('chess'))
  } else {
    pc.ondatachannel = (ev) => wireChannel(ev.channel)
  }

  topic.on('broadcast', { event: 'sig' }, ({ payload }) => {
    const msg = payload as NearbySignal
    void (async () => {
      try {
        if (msg.kind === 'hello' && input.role === 'host') {
          handlers.onPeer?.({ name: msg.name, rating: msg.rating })
          const offer = await pc.createOffer()
          await pc.setLocalDescription(offer)
          await sendSignal({ kind: 'offer', sdp: offer.sdp || '' })
          sendData({ kind: 'hello', name: input.name, rating: input.rating })
        }
        if (msg.kind === 'offer' && input.role === 'guest') {
          await pc.setRemoteDescription({ type: 'offer', sdp: msg.sdp })
          for (const c of pendingIce) {
            await pc.addIceCandidate(JSON.parse(c))
          }
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          await sendSignal({ kind: 'answer', sdp: answer.sdp || '' })
          sendData({ kind: 'hello', name: input.name, rating: input.rating })
        }
        if (msg.kind === 'answer' && input.role === 'host') {
          await pc.setRemoteDescription({ type: 'answer', sdp: msg.sdp })
          for (const c of pendingIce) {
            await pc.addIceCandidate(JSON.parse(c))
          }
        }
        if (msg.kind === 'ice') {
          if (pc.remoteDescription) {
            await pc.addIceCandidate(JSON.parse(msg.candidate))
          } else {
            pendingIce.push(msg.candidate)
          }
        }
      } catch (err) {
        handlers.onError?.(err instanceof Error ? err.message : 'signal')
      }
    })()
  })

  await new Promise<void>((resolve, reject) => {
    topic.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve()
      if (status === 'CHANNEL_ERROR') reject(new Error('channel'))
    })
  })

  handlers.onStatus?.('waiting')
  if (input.role === 'guest') {
    await sendSignal({ kind: 'hello', name: input.name, rating: input.rating })
  }

  return {
    setHandlers(next: Handlers) {
      Object.assign(handlers, next)
    },
    sendMove(from: string, to: string) {
      sendData({ kind: 'move', from, to })
    },
    sendChat(text: string) {
      sendData({ kind: 'chat', text })
    },
    resign() {
      sendData({ kind: 'resign' })
    },
    async close() {
      try {
        channel?.close()
        pc.close()
        await sb.removeChannel(topic)
      } catch {
        /* ignore */
      }
    },
  }
}

export type NearbySession = Awaited<ReturnType<typeof startNearbyHost>>
