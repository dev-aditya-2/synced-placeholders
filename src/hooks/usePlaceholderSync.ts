import { useEffect, useRef } from 'react'
import { updateEditorContent, type PlaceholderType } from '../helpers/positionSync'
import { PLACEHOLDER_CONFIG, FOCUS_RESTORE_DELAY } from '../constants/placeholders'
import { getEditorElement, restoreInputFocus, updateEditorDOM } from '../utils/editor'

interface UsePlaceholderSyncProps {
  value: string
  placeholderType: PlaceholderType
  editorRef: React.RefObject<HTMLDivElement | null>
  isUpdatingFromPlaceholder: React.MutableRefObject<boolean>
  isUpdatingDOM: React.MutableRefObject<boolean>
  lastSetValues: React.MutableRefObject<Record<PlaceholderType, string>>
  setEditorContent: React.Dispatch<React.SetStateAction<string>>
}

/**
 * Custom hook to sync placeholder input value with editor content
 */
export const usePlaceholderSync = ({
  value,
  placeholderType,
  editorRef,
  isUpdatingFromPlaceholder,
  isUpdatingDOM,
  lastSetValues,
  setEditorContent,
}: UsePlaceholderSyncProps): void => {
  const activeInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isUpdatingFromPlaceholder.current) return

    const config = PLACEHOLDER_CONFIG[placeholderType]
    const activeElement = document.activeElement

    // Store which input is active to restore focus later
    if (activeElement && activeElement.tagName === 'INPUT' && activeElement.id === config.inputId) {
      activeInputRef.current = activeElement as HTMLInputElement
    }

    const placeholderValue = value || config.placeholder
    const previousLastSetValue = lastSetValues.current[placeholderType]

    // Update lastSetValue if clearing or setting new value
    if (!value || value === '') {
      lastSetValues.current[placeholderType] = ''
    } else if (value !== config.placeholder) {
      lastSetValues.current[placeholderType] = value
    }

    // Update DOM directly without changing state to prevent re-render
    const editor = getEditorElement(editorRef)
    if (editor) {
      const currentContent = editor.innerHTML
      const updatedContent = updateEditorContent(
        currentContent,
        placeholderValue,
        previousLastSetValue,
        placeholderType
      )

      if (currentContent !== updatedContent) {
        updateEditorDOM(
          editor,
          updatedContent,
          isUpdatingDOM,
          isUpdatingFromPlaceholder,
          () => {
            restoreInputFocus(activeInputRef.current)
          }
        )
      }
    }

    // Also update state for tracking
    setEditorContent((currentContent) => {
      return updateEditorContent(
        currentContent,
        placeholderValue,
        previousLastSetValue,
        placeholderType
      )
    })
  }, [value, placeholderType, editorRef, isUpdatingFromPlaceholder, isUpdatingDOM, lastSetValues, setEditorContent])
}

