interface BadgeProps {
  color: string
  label: string
  small?: boolean
}

export function Badge({ color, label, small = false }: BadgeProps) {
  return (
    <span
      className="inline-flex items-center rounded font-medium"
      style={{
        backgroundColor: `${color}18`,
        color,
        border: `1px solid ${color}30`,
        fontSize: small ? 10 : 11,
        padding: small ? '1px 5px' : '2px 6px',
        fontFamily: 'JetBrains Mono, monospace',
        letterSpacing: '0.01em',
      }}
    >
      {label}
    </span>
  )
}
