type RangeFieldProps = {
  label: string
  display: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export default function RangeField({
  label,
  display,
  min,
  max,
  step,
  value,
  onChange,
  disabled,
}: RangeFieldProps) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        <span>{label}</span>
        <span>{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        disabled={disabled}
        className="w-full"
      />
    </label>
  )
}
