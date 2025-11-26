import { useState, useEffect, useRef } from 'react'
import Pell from 'react-pell'
import type { PlaceholderType } from './helpers/positionSync'
import { usePlaceholderSync } from './hooks/usePlaceholderSync'
import { insertPlaceholderAtCursor } from './utils/placeholderInsertion'
import { getEditorElement } from './utils/editor'
import Toolbar from './components/Toolbar'
import PlaceholderInput from './components/PlaceholderInput'
import { PLACEHOLDER_CONFIG } from './constants/placeholders'
import './App.css'

function App() {
  const [position, setPosition] = useState('')
  const [salary, setSalary] = useState('')
  const [bonus, setBonus] = useState('')
  const [editorContent, setEditorContent] = useState('')
  const isUpdatingFromPlaceholder = useRef(false)
  const isUpdatingDOM = useRef(false)
  const lastSetValues = useRef<Record<PlaceholderType, string>>({
    Position: '',
    Salary: '',
    Bonus: '',
  })
  const editorRef = useRef<HTMLDivElement>(null)

  // Use custom hook for placeholder syncing
  usePlaceholderSync({
    value: position,
    placeholderType: 'Position',
    editorRef,
    isUpdatingFromPlaceholder,
    isUpdatingDOM,
    lastSetValues,
    setEditorContent,
  })

  usePlaceholderSync({
    value: salary,
    placeholderType: 'Salary',
    editorRef,
    isUpdatingFromPlaceholder,
    isUpdatingDOM,
    lastSetValues,
    setEditorContent,
  })

  usePlaceholderSync({
    value: bonus,
    placeholderType: 'Bonus',
    editorRef,
    isUpdatingFromPlaceholder,
    isUpdatingDOM,
    lastSetValues,
    setEditorContent,
  })

  const handleEditorChange = (html: string) => {
    if (!isUpdatingFromPlaceholder.current && !isUpdatingDOM.current) {
      setEditorContent(html)
    }
  }

  // Update editor content when syncing (only if DOM wasn't already updated directly)
  useEffect(() => {
    // Skip if we're already updating DOM directly (from sync effects)
    if (isUpdatingDOM.current) return
    
    if (editorRef.current) {
      const editor = editorRef.current.querySelector('.pell-content') as HTMLElement
      
      if (editor && editorContent && editorContent !== editor.innerHTML) {
        const selection = window.getSelection()
        const range = selection?.rangeCount ? selection.getRangeAt(0) : null
        
        // Set flags to prevent onChange from firing during DOM update
        isUpdatingDOM.current = true
        isUpdatingFromPlaceholder.current = true
        
        // Use requestAnimationFrame to ensure DOM update happens in next frame
        requestAnimationFrame(() => {
          editor.innerHTML = editorContent
          isUpdatingDOM.current = false
          
          // Reset flag after a short delay to ensure any async onChange events are ignored
          setTimeout(() => {
            isUpdatingFromPlaceholder.current = false
          }, 10)
          
          // Restore cursor position if possible
          if (range && selection) {
            try {
              selection.removeAllRanges()
              const newRange = document.createRange()
              const textNode = editor.firstChild
              if (textNode) {
                newRange.setStart(textNode, Math.min(range.startOffset, textNode.textContent?.length || 0))
                newRange.collapse(true)
                selection.addRange(newRange)
              }
            } catch {
              // Ignore cursor restoration errors
            }
          }
        })
      }
    }
  }, [editorContent])

  const insertPlaceholder = (placeholder: string) => {
    const editor = getEditorElement(editorRef)
    if (editor) {
      insertPlaceholderAtCursor(editor, placeholder, handleEditorChange)
    }
  }

  return (
    <div className="app-container">
      <h1>Placeholders</h1>
      {Object.entries(PLACEHOLDER_CONFIG).map(([type]) => {
        const value = type === 'Position' ? position : type === 'Salary' ? salary : bonus
        const setValue = type === 'Position' ? setPosition : type === 'Salary' ? setSalary : setBonus
        
        return (
          <PlaceholderInput
            key={type}
            type={type as PlaceholderType}
            value={value}
            onChange={setValue}
          />
        )
      })}
      <div className="editor-container" ref={editorRef}>
        <Toolbar 
          onInsertPlaceholder={insertPlaceholder} 
          editorRef={editorRef}
          onEditorChange={handleEditorChange}
        />
        <Pell
          onChange={handleEditorChange}
          actions={[]}
        />
      </div>
    </div>
  )
}


export default App
