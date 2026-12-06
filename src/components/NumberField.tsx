type NumberFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  min?: number
  max?: number
  step?: number | string
  placeholder?: string
}

export default function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
}: NumberFieldProps) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="text-neutral-600">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 block w-full min-w-0 rounded border border-neutral-300 px-2 py-1"
      />
    </label>
  )
}
