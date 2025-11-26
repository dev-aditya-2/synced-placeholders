import type { PlaceholderType } from '../helpers/positionSync'

export const PLACEHOLDER_CONFIG: Record<PlaceholderType, { label: string; placeholder: string; inputId: string }> = {
  Position: {
    label: 'Position',
    placeholder: '[Position]',
    inputId: 'position-input',
  },
  Salary: {
    label: 'Salary',
    placeholder: '[Salary]',
    inputId: 'salary-input',
  },
  Bonus: {
    label: 'Bonus',
    placeholder: '[Bonus]',
    inputId: 'bonus-input',
  },
}

export const PLACEHOLDER_COLOR = '#587E85'
export const DEFAULT_TEXT_COLOR = '#000000'
export const FOCUS_RESTORE_DELAY = 10

