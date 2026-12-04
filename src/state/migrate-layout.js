// v1 saved every instrument on mount, even if the visitor had never moved it.
// Snapshot the exact v1 positions, scales and X/Y/Z angles so an edited
// instrument can keep its stored geometry while untouched ones inherit v2.
const initialGeometryV1 = {
  clock:     [44,   42,  1,    0,    0,  0],
  spectrum:  [407,  44,  1,    0,    0,  0],
  peaklevel: [1150, 66,  1,    8,  -10,  1],
  sysflow:   [45,   175, 1,    6,   10, -2],
  diskio:    [1150, 205, 1,    0,    0,  0],
  machines:  [1130, 312, 1,    4,  -12,  1],
  targeting: [385,  202, 1.35, 0,    0,  0],
  hitlist:   [44,   325, 1,    7,   10, -2],
  fleet:     [1125, 542, 1,    4,  -10,  2],
  projects:  [45,   570, 1,    4,   12, -1],
  syslevels: [380,  660, 1,   10,    5, -2],
  redpanel:  [635,  676, 1,   14,   -4,  2],
  globe:     [570,  300, 1,    0,    0,  0],
}

export function migrateLayoutV1(storage) {
  const marker = 'arcus-demo-layout-v1-migrated'
  if (storage.getItem(marker) === '1') return

  for (const [id, [x, y, scale, rx, ry, rz]] of Object.entries(initialGeometryV1)) {
    const key = 'arcus-widget-' + id
    let saved
    try {
      saved = JSON.parse(storage.getItem(key))
    } catch {
      continue
    }

    if (saved?.x === x && saved.y === y && saved.scale === scale &&
      saved.rot?.x === rx && saved.rot.y === ry && saved.rot.z === rz &&
      saved.minimized === false) {
      storage.removeItem(key)
    }
  }

  storage.setItem(marker, '1')
}
