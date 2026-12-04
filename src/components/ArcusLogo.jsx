export default function ArcusLogo({ size = 40, className = '', animated = false }) {
  // Arc from ~210 degrees (7 o'clock) to ~355 degrees (just before 12 o'clock)
  const cx = 50, cy = 50, r = 38
  const startAngle = 210 * (Math.PI / 180)
  const endAngle = 355 * (Math.PI / 180)

  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const x2 = cx + r * Math.cos(endAngle)
  const y2 = cy + r * Math.sin(endAngle)

  // Large arc flag = 1 because we sweep > 180 degrees
  const arcPath = `M ${x1} ${y1} A ${r} ${r} 0 1 1 ${x2} ${y2}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="arcus-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Thin outer ring */}
      <circle
        cx={cx}
        cy={cy}
        r={44}
        stroke="rgba(216, 216, 216, 0.12)"
        strokeWidth="0.8"
        fill="none"
      />

      {/* Main arc */}
      <path
        d={arcPath}
        stroke="#D8D8D8"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        filter="url(#arcus-glow)"
        pathLength={animated ? 1 : undefined}
        style={animated ? {
          strokeDasharray: 1,
          strokeDashoffset: 1,
        } : undefined}
      />

      {/* Terminus dot */}
      <circle
        cx={x2}
        cy={y2}
        r="3.5"
        fill="#D8D8D8"
        filter="url(#arcus-glow)"
      />
    </svg>
  )
}
