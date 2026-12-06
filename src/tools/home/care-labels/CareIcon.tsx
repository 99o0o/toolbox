const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function Cross() {
  return (
    <>
      <line x1={16} y1={16} x2={48} y2={48} {...STROKE} />
      <line x1={48} y1={16} x2={16} y2={48} {...STROKE} />
    </>
  )
}

function Label({ children, size = 16, y = 42 }: { children: string; size?: number; y?: number }) {
  return (
    <text
      x={32}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontFamily="sans-serif"
      fill="currentColor"
      stroke="none"
    >
      {children}
    </text>
  )
}

function Dots({ count, cy = 32 }: { count: number; cy?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <circle
          key={index}
          cx={32 + (index - (count - 1) / 2) * 7}
          cy={cy}
          r={2.2}
          fill="currentColor"
          stroke="none"
        />
      ))}
    </>
  )
}

function Wash({ id }: { id: string }) {
  return (
    <>
      <path d="M10 24h44l-4 21a8 8 0 0 1-8 7H22a8 8 0 0 1-8-7z" {...STROKE} />
      <path d="M10 24c8 4 36 4 44 0" {...STROKE} />
      {id === 'wash-no' ? (
        <Cross />
      ) : id === 'wash-hand' ? (
        <Label size={10} y={45}>
          РУКА
        </Label>
      ) : (
        <Label size={17} y={46}>
          {`${id.replace('wash-', '')}°`}
        </Label>
      )}
    </>
  )
}

function Bleach({ id }: { id: string }) {
  return (
    <>
      <polygon points="32,9 57,52 7,52" {...STROKE} />
      {id === 'bleach-no' ? (
        <Cross />
      ) : (
        <Label size={14} y={47}>
          {id === 'bleach-any' ? 'Cl' : 'O₂'}
        </Label>
      )}
    </>
  )
}

function Tumble({ id }: { id: string }) {
  const count = id === 'tumble-low' ? 1 : id === 'tumble-normal' ? 2 : 3
  return (
    <>
      <rect x={9} y={9} width={46} height={46} rx={3} {...STROKE} />
      <circle cx={32} cy={32} r={15} {...STROKE} />
      {id === 'tumble-no' ? <Cross /> : <Dots count={count} />}
    </>
  )
}

function NaturalDry({ id }: { id: string }) {
  return (
    <>
      <rect x={9} y={9} width={46} height={46} rx={3} {...STROKE} />
      {id === 'line-dry' ? (
        <>
          <line x1={16} y1={20} x2={48} y2={20} {...STROKE} />
          <line x1={24} y1={20} x2={24} y2={42} {...STROKE} />
          <line x1={40} y1={20} x2={40} y2={38} {...STROKE} />
        </>
      ) : null}
      {id === 'drip-dry' ? (
        <>
          <line x1={32} y1={16} x2={32} y2={34} {...STROKE} />
          <path d="M32 50c-4-5-7-8-7-12a7 7 0 0 1 14 0c0 4-3 7-7 12z" {...STROKE} />
        </>
      ) : null}
      {id === 'dry-flat' ? <line x1={16} y1={34} x2={48} y2={34} {...STROKE} /> : null}
      {id === 'dry-shade' ? (
        <>
          <line x1={10} y1={22} x2={28} y2={10} {...STROKE} />
          <line x1={10} y1={34} x2={40} y2={10} {...STROKE} />
          <line x1={16} y1={48} x2={52} y2={20} {...STROKE} />
        </>
      ) : null}
    </>
  )
}

function Iron({ id }: { id: string }) {
  const count = id === 'iron-low' ? 1 : id === 'iron-medium' ? 2 : 3
  return (
    <>
      <path d="M7 46h50v-6c0-9-7-15-16-15H27l-4-11H13l2 11c-5 2-8 8-8 15z" {...STROKE} />
      <line x1={7} y1={46} x2={57} y2={46} {...STROKE} />
      {id === 'iron-no' ? <Cross /> : <Dots count={count} cy={36} />}
    </>
  )
}

function DryClean({ id }: { id: string }) {
  return (
    <>
      <circle cx={32} cy={32} r={21} {...STROKE} />
      {id === 'dryclean-no' ? (
        <Cross />
      ) : (
        <Label size={20} y={40}>
          {id === 'dryclean-p' ? 'P' : 'F'}
        </Label>
      )}
    </>
  )
}

export default function CareIcon({ id, className = 'h-12 w-12' }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-hidden="true">
      {id.startsWith('wash-') ? <Wash id={id} /> : null}
      {id.startsWith('bleach-') ? <Bleach id={id} /> : null}
      {id.startsWith('tumble-') ? <Tumble id={id} /> : null}
      {id.startsWith('dry-') ? <NaturalDry id={id} /> : null}
      {id.startsWith('iron-') ? <Iron id={id} /> : null}
      {id.startsWith('dryclean-') ? <DryClean id={id} /> : null}
    </svg>
  )
}
