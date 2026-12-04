const bgMap = {
  deep: 'var(--bg-module)',
  surface: 'var(--bg-surface)',
  panel: 'var(--bg-panel)',
}

export default function Module({ title, children, className = '', bgVariant = 'deep', style = {} }) {
  const bg = bgMap[bgVariant] || bgMap.deep

  return (
    <div
      className={className}
      style={{
        background: bg,
        border: '1px solid var(--border)',
        boxShadow: 'var(--glow-border)',
        borderRadius: '2px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
    >
      {title && (
        <div style={{
          padding: '6px 12px',
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '5px',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          textShadow: 'var(--glow-text)',
          flexShrink: 0,
        }}>
          {title}
        </div>
      )}
      <div style={{
        flex: 1,
        padding: '12px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  )
}
