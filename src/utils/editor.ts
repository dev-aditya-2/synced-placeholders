/**
 * Gets the editor element from the editor container ref
 */
export const getEditorElement = (editorRef: React.RefObject<HTMLDivElement | null>): HTMLElement | null => {
  return editorRef.current?.querySelector('.pell-content') as HTMLElement | null
}

/**
 * Restores focus to an input element and sets cursor to end
 */
export const restoreInputFocus = (input: HTMLInputElement | null): void => {
  if (input && document.body.contains(input)) {
    input.focus()
    const len = input.value.length
    input.setSelectionRange(len, len)
  }
}

/**
 * Updates editor DOM content with proper flag management
 */
export const updateEditorDOM = (
  editor: HTMLElement,
  content: string,
  isUpdatingDOM: React.MutableRefObject<boolean>,
  isUpdatingFromPlaceholder: React.MutableRefObject<boolean>,
  onComplete?: () => void
): void => {
  isUpdatingDOM.current = true
  isUpdatingFromPlaceholder.current = true

  requestAnimationFrame(() => {
    editor.innerHTML = content
    isUpdatingDOM.current = false

    setTimeout(() => {
      isUpdatingFromPlaceholder.current = false
      onComplete?.()
    }, 10)
  })
}

