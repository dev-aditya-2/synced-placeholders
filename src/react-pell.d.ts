declare module 'react-pell' {
  import { Component } from 'react'

  interface PellProps {
    onChange?: (html: string) => void
    actions?: Array<string | { name: string; icon?: string; title?: string; result?: () => void }>
    defaultContent?: string
  }

  export default class Pell extends Component<PellProps> {}
}

