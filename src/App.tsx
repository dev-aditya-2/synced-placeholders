import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Color } from '@tiptap/extension-color'
import { TextStyle } from '@tiptap/extension-text-style'
import { useState, useEffect, useRef } from 'react'
import { updateEditorContent } from './helpers/positionSync'
import './App.css'

const INITIAL_TEMPLATE = '<p>You will be employed in the position of <span style="color: #587E85"><strong>[Position]</strong></span><br><br>From time to time during your employment as a <span style="color: #587E85"><strong>[Position]</strong></span> you may be assigned other duties and responsibilities and your duties and responsibilities may be amended or changed consistent with your qualifications, skills and experience.</p>'

function App() {
  const [position, setPosition] = useState('')
  const isUpdatingFromPosition = useRef(false)
  const lastSetPosition = useRef('')

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color.configure({
        types: ['textStyle'],
      }),
    ],
    content: INITIAL_TEMPLATE,
  })

  useEffect(() => {
    if (!editor || isUpdatingFromPosition.current) return

    isUpdatingFromPosition.current = true
    const positionValue = position || '[Position]'
    const currentContent = editor.getHTML()
    
    const updatedContent = updateEditorContent(
      currentContent,
      positionValue,
      lastSetPosition.current
    )
    
    // Update last set position after replacement
    // Keep lastSetPosition even when cleared, so we can replace "ABC 123" → "[Position] 123"
    // Only update when a new non-empty position is set
    if (position && position !== '[Position]') {
      lastSetPosition.current = position
    }
    
    // Only update if content changed
    if (currentContent !== updatedContent) {
      editor.commands.setContent(updatedContent)
    }
    
    isUpdatingFromPosition.current = false
  }, [position, editor])

  return (
    <div className="app-container">
      <h1>Position</h1>
      <div className="form-group">
        <label htmlFor="position-input">position</label>
        <input
          id="position-input"
          type="text"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="position-input"
        />
      </div>
      <div className="editor-container">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

export default App
