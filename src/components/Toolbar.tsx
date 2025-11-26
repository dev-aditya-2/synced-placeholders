import { useState, useEffect } from 'react'
import { clearAllFormatting } from '../utils/formatting'
import { getEditorElement } from '../utils/editor'
import { PLACEHOLDER_CONFIG } from '../constants/placeholders'
import type { PlaceholderType } from '../helpers/positionSync'

interface ToolbarProps {
  onInsertPlaceholder: (placeholder: string) => void
  editorRef: React.RefObject<HTMLDivElement | null>
  onEditorChange: (html: string) => void
}

interface FormatState {
  bold: boolean
  italic: boolean
  underline: boolean
}

const Toolbar = ({ onInsertPlaceholder, editorRef, onEditorChange }: ToolbarProps) => {
  const [showDropdown, setShowDropdown] = useState(false)
  const [activeFormats, setActiveFormats] = useState<FormatState>({
    bold: false,
    italic: false,
    underline: false,
  })

  const checkFormatState = () => {
    const editor = getEditorElement(editorRef)
    if (editor) {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
      })
    }
  }

  const executeCommand = (command: string, value?: string) => {
    const editor = getEditorElement(editorRef)
    if (editor) {
      editor.focus()
      document.execCommand(command, false, value)
      setTimeout(() => checkFormatState(), 10)
      onEditorChange(editor.innerHTML)
    }
  }

  const handleClearFormatting = () => {
    const editor = getEditorElement(editorRef)
    if (editor) {
      editor.focus()
      clearAllFormatting()
      setTimeout(() => checkFormatState(), 10)
      onEditorChange(editor.innerHTML)
    }
  }

  useEffect(() => {
    const handleSelectionChange = () => {
      const editor = getEditorElement(editorRef)
      if (editor) {
        setActiveFormats({
          bold: document.queryCommandState('bold'),
          italic: document.queryCommandState('italic'),
          underline: document.queryCommandState('underline'),
        })
      }
    }

    document.addEventListener('selectionchange', handleSelectionChange)
    const editor = getEditorElement(editorRef)
    if (editor) {
      editor.addEventListener('mouseup', handleSelectionChange)
      editor.addEventListener('keyup', handleSelectionChange)
    }

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange)
      if (editor) {
        editor.removeEventListener('mouseup', handleSelectionChange)
        editor.removeEventListener('keyup', handleSelectionChange)
      }
    }
  }, [editorRef])

  const handlePlaceholderClick = (type: PlaceholderType) => {
    const config = PLACEHOLDER_CONFIG[type]
    onInsertPlaceholder(config.placeholder)
    setShowDropdown(false)
  }

  return (
    <div className="unified-toolbar">
      <div className="toolbar-group">
        <button
          type="button"
          className={`toolbar-button ${activeFormats.bold ? 'active' : ''}`}
          onClick={() => executeCommand('bold')}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={`toolbar-button ${activeFormats.italic ? 'active' : ''}`}
          onClick={() => executeCommand('italic')}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={`toolbar-button ${activeFormats.underline ? 'active' : ''}`}
          onClick={() => executeCommand('underline')}
          title="Underline"
        >
          <u>U</u>
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={handleClearFormatting}
          title="Normal Text (Clear Formatting)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <text x="4" y="12" fontFamily="Arial, sans-serif" fontSize="10" fontWeight="normal" fill="currentColor">A</text>
            <line x1="2" y1="2" x2="14" y2="2" stroke="currentColor" strokeWidth="1"/>
          </svg>
        </button>
      </div>
      <div className="toolbar-group">
        <button
          type="button"
          className="toolbar-button"
          onClick={() => executeCommand('insertOrderedList')}
          title="Ordered List"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="2" y="6" fontFamily="Arial, sans-serif" fontSize="5" fontWeight="600" fill="currentColor">1.</text>
            <text x="2" y="11" fontFamily="Arial, sans-serif" fontSize="5" fontWeight="600" fill="currentColor">2.</text>
            <text x="2" y="16" fontFamily="Arial, sans-serif" fontSize="5" fontWeight="600" fill="currentColor">3.</text>
            <line x1="7" y1="4" x2="16" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="7" y1="9" x2="16" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="7" y1="14" x2="16" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={() => executeCommand('insertUnorderedList')}
          title="Unordered List"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="2" cy="3" r="1"/>
            <circle cx="2" cy="7" r="1"/>
            <circle cx="2" cy="11" r="1"/>
            <circle cx="2" cy="15" r="1"/>
            <path d="M5 3h10v2H5V3zm0 4h10v2H5V7zm0 4h10v2H5v-2zm0 4h10v2H5v-2z"/>
          </svg>
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={() => executeCommand('indent')}
          title="Indent (Sub-bullet)"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="4" x2="14" y2="4"/>
            <line x1="5" y1="9" x2="14" y2="9"/>
            <line x1="5" y1="14" x2="12" y2="14"/>
            <path d="M1 3l2 2-2 2" fill="currentColor"/>
          </svg>
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={() => executeCommand('outdent')}
          title="Outdent"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="4" x2="14" y2="4"/>
            <line x1="3" y1="9" x2="14" y2="9"/>
            <line x1="3" y1="14" x2="12" y2="14"/>
            <path d="M3 3L1 5L3 7" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <div className="toolbar-group">
        <div className="dropdown-container">
          <button
            type="button"
            className="toolbar-button"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            Insert Placeholder ▼
          </button>
          {showDropdown && (
            <div className="dropdown-menu">
              {Object.entries(PLACEHOLDER_CONFIG).map(([type, config]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handlePlaceholderClick(type as PlaceholderType)}
                >
                  {config.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Toolbar

