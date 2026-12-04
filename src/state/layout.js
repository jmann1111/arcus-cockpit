import { createContext, useCallback, useEffect, useState } from 'react'

import { migrateLayoutV1 } from './migrate-layout.js'

migrateLayoutV1(localStorage)

export const FlightDeckScale = createContext(1)

const widgetIds = [
  'clock', 'spectrum', 'peaklevel', 'sysflow', 'diskio', 'machines', 'targeting',
  'hitlist', 'fleet', 'projects', 'syslevels', 'redpanel', 'globe',
]
const layoutKeys = widgetIds.map(id => 'arcus-widget-' + id)

export function isWidgetState(value) {
  return value && Number.isFinite(value.x) && Number.isFinite(value.y) &&
    Number.isFinite(value.scale) && value.scale >= 0.1 &&
    (!value.rot || [value.rot.x, value.rot.y, value.rot.z ?? 0].every(Number.isFinite)) &&
    (value.minimized === undefined || typeof value.minimized === 'boolean')
}

let globalLocked = JSON.parse(localStorage.getItem('arcus-locked') || 'false')
let globalHandles = true
const lockListeners = new Set()
const handleListeners = new Set()

const undoStack = []
export function pushUndo(widgetKey, state) {
  undoStack.push({ key: widgetKey, state: JSON.parse(JSON.stringify(state)) })
  if (undoStack.length > 50) undoStack.shift()
}
export const undoListeners = new Set()

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault()
      const entry = undoStack.pop()
      if (entry) {
        localStorage.setItem(entry.key, JSON.stringify(entry.state))
        undoListeners.forEach(fn => fn(entry.key, entry.state))
      }
    }
  })
}

export function exportLayout() {
  const layout = {}
  for (const key of layoutKeys) {
    const state = JSON.parse(localStorage.getItem(key))
    if (isWidgetState(state)) layout[key] = state
  }
  const blob = new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `arcus-layout-${new Date().toISOString().slice(0,10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importLayout(callback) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const layout = JSON.parse(ev.target.result)
        const entries = Object.entries(layout).filter(([key]) => layoutKeys.includes(key))
        if (!entries.length || entries.some(([, state]) => !isWidgetState(state))) {
          throw new Error('Expected ARCUS widget positions and rotations.')
        }
        for (const [key, state] of entries) {
          const { x, y, scale, rot, minimized } = state
          const rotation = rot ? { x: rot.x, y: rot.y, z: rot.z ?? 0 } : { x: 0, y: 0, z: 0 }
          localStorage.setItem(key, JSON.stringify({ x, y, scale, rot: rotation, minimized: Boolean(minimized) }))
        }
        if (callback) callback()
        else window.location.reload()
      } catch (err) { console.error('Invalid layout file', err) }
    }
    reader.readAsText(file)
  }
  input.click()
}

export function useLock() {
  const [locked, setLocked] = useState(globalLocked)
  useEffect(() => { const l = (v) => setLocked(v); lockListeners.add(l); return () => lockListeners.delete(l) }, [])
  const toggle = useCallback(() => {
    globalLocked = !globalLocked
    localStorage.setItem('arcus-locked', JSON.stringify(globalLocked))
    lockListeners.forEach(fn => fn(globalLocked))
  }, [])
  return [locked, toggle]
}

export function useHandles() {
  const [visible, setVisible] = useState(globalHandles)
  useEffect(() => { const l = (v) => setVisible(v); handleListeners.add(l); return () => handleListeners.delete(l) }, [])
  const toggle = useCallback(() => {
    globalHandles = !globalHandles
    handleListeners.forEach(fn => fn(globalHandles))
  }, [])
  return [visible, toggle]
}
