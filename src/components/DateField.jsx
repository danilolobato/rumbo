import { useId } from 'react'

export default function DateField({ label, value, min, onChange }) {
  const id = useId()
  return (
    <div className="field-wrap">
      <div className="field">
        <label className="field__label" htmlFor={id}>{label}</label>
        <input
          id={id}
          className="field__input"
          type="date"
          value={value}
          min={min}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  )
}