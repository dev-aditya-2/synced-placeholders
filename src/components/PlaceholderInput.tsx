import { PLACEHOLDER_CONFIG } from '../constants/placeholders'
import type { PlaceholderType } from '../helpers/positionSync'

interface PlaceholderInputProps {
  type: PlaceholderType
  value: string
  onChange: (value: string) => void
}

const PlaceholderInput = ({ type, value, onChange }: PlaceholderInputProps) => {
  const config = PLACEHOLDER_CONFIG[type]

  return (
    <div className="form-group">
      <label htmlFor={config.inputId}>{config.label}</label>
      <input
        id={config.inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="position-input"
        placeholder={`Enter ${config.label.toLowerCase()} value`}
      />
    </div>
  )
}

export default PlaceholderInput

