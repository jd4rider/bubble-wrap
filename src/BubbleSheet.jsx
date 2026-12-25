import { useEffect, useRef, useState } from 'react'
import { INDEXES } from './sheet.js'

const POP_PARTICLES = [
  [-21, -13, '#6366f1'], [0, -26, '#ec4899'], [22, -14, '#8b5cf6'],
  [22, 14, '#38bdf8'], [0, 26, '#f9a8d4'], [-22, 13, '#a78bfa'],
]

export default function BubbleSheet({ popped, onPop, locked = false, particles = true }) {
  const priorPopped = useRef(popped)
  const [bursts, setBursts] = useState(() => new Set())

  useEffect(() => {
    const prior = priorPopped.current
    priorPopped.current = popped
    // Never replay old pops on a settings change, mount, or sheet reset.
    if (!particles || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || popped.size < prior.size) {
      setBursts((previous) => previous.size ? new Set() : previous)
      return
    }
    const added = [...popped].filter((index) => !prior.has(index))
    if (added.length) setBursts((previous) => new Set([...previous, ...added]))
  }, [popped, particles])

  const finishBurst = (index) => {
    setBursts((previous) => {
      if (!previous.has(index)) return previous
      const next = new Set(previous)
      next.delete(index)
      return next
    })
  }

  const dragging = useRef(false)

  useEffect(() => {
    const stopDragging = () => {
      dragging.current = false
    }
    window.addEventListener('pointerup', stopDragging)
    window.addEventListener('pointercancel', stopDragging)
    return () => {
      window.removeEventListener('pointerup', stopDragging)
      window.removeEventListener('pointercancel', stopDragging)
    }
  }, [])

  const popAtPoint = (clientX, clientY) => {
    if (locked) return
    const element = document.elementFromPoint(clientX, clientY)
    const bubble = element?.closest('[data-bubble-index]')
    if (!bubble) return
    onPop(Number(bubble.dataset.bubbleIndex))
  }

  return (
    <div className="board">
      <div
        className={locked ? 'sheet sheet-locked' : 'sheet'}
        onPointerDown={() => {
          if (!locked) dragging.current = true
        }}
        onPointerMove={(event) => {
          if (dragging.current) popAtPoint(event.clientX, event.clientY)
        }}
      >
        {INDEXES.map((index) => {
          const isPopped = popped.has(index)
          return (
            <button
              key={index}
              type="button"
              tabIndex={-1}
              className={isPopped ? 'bubble popped' : 'bubble'}
              data-bubble-index={index}
              aria-label={`Bubble ${index + 1}${isPopped ? ', popped' : ''}`}
              aria-pressed={isPopped}
              onPointerDown={(event) => {
                event.preventDefault()
                if (!locked) onPop(index)
              }}
              onPointerEnter={() => {
                if (!locked && dragging.current) onPop(index)
              }}
            >
              {particles && bursts.has(index) && (
                <span className="pop-burst" aria-hidden="true" onAnimationEnd={() => finishBurst(index)}>
                  {POP_PARTICLES.map(([x, y, color], particle) => (
                    <span key={particle} className="pop-particle"
                      style={{ '--x': `${x}px`, '--y': `${y}px`, '--color': color }} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
