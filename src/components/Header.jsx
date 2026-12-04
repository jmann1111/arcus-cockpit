import ArcusLogo from './ArcusLogo'

export default function Header() {
  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      padding: '8px 20px',
      flexShrink: 0,
      height: '40px',
    }}>
      <ArcusLogo size={22} />
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '20px',
        fontWeight: 700,
        letterSpacing: '8px',
        color: '#D8D8D8',
        textShadow: '0 0 8px rgba(216,216,216,0.3)',
      }}>
        ARCUS
      </span>
      <span style={{
        fontFamily: 'var(--font-jp)',
        fontSize: '26px',
        fontWeight: 300,
        color: '#D8D8D8',
        textShadow: '0 0 8px rgba(216,216,216,0.2)',
        lineHeight: 1,
      }}>
        アーカス
      </span>
    </header>
  )
}
