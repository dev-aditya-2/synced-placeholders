import type { PlaceholderType } from '../helpers/positionSync'
import { PLACEHOLDER_COLOR } from '../constants/placeholders'
import { clearFormattingAndBreakInheritance } from './formatting'

/**
 * Determines placeholder type from placeholder string
 */
export const getPlaceholderType = (placeholder: string): PlaceholderType => {
  if (placeholder === '[Salary]') return 'Salary'
  if (placeholder === '[Bonus]') return 'Bonus'
  return 'Position'
}

/**
 * Creates a placeholder span element
 */
export const createPlaceholderSpan = (placeholder: string, placeholderType: PlaceholderType): HTMLSpanElement => {
  const span = document.createElement('span')
  span.style.color = PLACEHOLDER_COLOR
  span.setAttribute('data-placeholder', placeholderType)
  
  const strong = document.createElement('strong')
  strong.textContent = placeholder
  span.appendChild(strong)
  
  return span
}

/**
 * Checks if the cursor is inside an existing placeholder span
 * Returns the placeholder element only if cursor is actually inside it (not after it)
 */
export const findParentPlaceholder = (range: Range, editor: HTMLElement): HTMLElement | null => {
  // If the range is collapsed (just a cursor), check if we're inside a placeholder
  if (range.collapsed) {
    // Check if the start container is inside a placeholder
    let current: Node | null = range.startContainer
    
    while (current && current !== editor) {
      if (current.nodeType === Node.ELEMENT_NODE) {
        const element = current as HTMLElement
        if (element.hasAttribute?.('data-placeholder')) {
          // Verify cursor is actually inside this element, not at its boundary
          const rangeInside = document.createRange()
          try {
            rangeInside.selectNodeContents(element)
            if (range.compareBoundaryPoints(Range.START_TO_START, rangeInside) >= 0 &&
                range.compareBoundaryPoints(Range.START_TO_END, rangeInside) <= 0) {
              return element
            }
          } catch {
            // If comparison fails, fall back to simple check
            return element
          }
        }
      }
      current = current.parentNode
    }
  } else {
    // If there's a selection, check if it's inside a placeholder
    let current: Node | null = range.commonAncestorContainer
    
    while (current && current !== editor) {
      if (current.nodeType === Node.ELEMENT_NODE) {
        const element = current as HTMLElement
        if (element.hasAttribute?.('data-placeholder')) {
          return element
        }
      }
      current = current.parentNode
    }
  }
  
  return null
}

/**
 * Inserts placeholder at the current cursor position and clears formatting
 */
export const insertPlaceholderAtCursor = (
  editor: HTMLElement,
  placeholder: string,
  onContentChange: (html: string) => void
): void => {
  editor.focus()
  const selection = window.getSelection()
  
  if (!selection || !selection.rangeCount) {
    // No selection, insert at end
    const placeholderType = getPlaceholderType(placeholder)
    const span = createPlaceholderSpan(placeholder, placeholderType)
    editor.appendChild(span)
    
    const range = document.createRange()
    range.setStartAfter(span)
    range.collapse(true)
    
    if (selection) {
      selection.removeAllRanges()
      selection.addRange(range)
      clearFormattingAndBreakInheritance(range, selection)
    }
    
    const updatedContent = editor.innerHTML
    console.log('📝 Editor content after inserting placeholder (no selection):', updatedContent)
    onContentChange(updatedContent)
    return
  }

  const range = selection.getRangeAt(0)
  const placeholderType = getPlaceholderType(placeholder)
  
  // Check if we're inside an existing placeholder span (not after it)
  const existingPlaceholder = findParentPlaceholder(range, editor)
  
  if (existingPlaceholder) {
    const existingType = existingPlaceholder.getAttribute('data-placeholder')
    
    // If same type and cursor is inside, replace it
    if (existingType === placeholderType) {
      const strong = existingPlaceholder.querySelector('strong')
      if (strong) {
        strong.textContent = placeholder
        existingPlaceholder.setAttribute('data-placeholder', placeholderType)
        
        range.setStartAfter(existingPlaceholder)
        range.collapse(true)
        selection.removeAllRanges()
        selection.addRange(range)
        clearFormattingAndBreakInheritance(range, selection)
        
        const updatedContent = editor.innerHTML
        console.log('📝 Editor content after replacing placeholder:', updatedContent)
        onContentChange(updatedContent)
        return
      }
    }
    
    // If different type OR cursor is inside placeholder content, move cursor outside first
    // This prevents nested placeholders
    range.setStartAfter(existingPlaceholder)
    range.collapse(true)
    selection.removeAllRanges()
    selection.addRange(range)
    
    // Create a text node to ensure we're outside the placeholder
    const textNode = document.createTextNode('')
    range.insertNode(textNode)
    range.setStartAfter(textNode)
    range.collapse(true)
    textNode.remove()
    selection.removeAllRanges()
    selection.addRange(range)
  }

  // Before inserting, ensure we're not inside any placeholder content
  // Check if current position is inside a placeholder (even if we didn't find it earlier)
  let current: Node | null = range.startContainer
  let insidePlaceholder: HTMLElement | null = null
  
  while (current && current !== editor) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const element = current as HTMLElement
      if (element.hasAttribute?.('data-placeholder')) {
        insidePlaceholder = element
        break
      }
    }
    current = current.parentNode
  }
  
  // If we're inside a placeholder, move outside it
  if (insidePlaceholder) {
    range.setStartAfter(insidePlaceholder)
    range.collapse(true)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  // Insert new placeholder
  const span = createPlaceholderSpan(placeholder, placeholderType)
  range.deleteContents()
  range.insertNode(span)
  
  range.setStartAfter(span)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
  clearFormattingAndBreakInheritance(range, selection)
  
  const updatedContent = editor.innerHTML
  console.log('📝 Editor content after inserting new placeholder:', updatedContent)
  onContentChange(updatedContent)
}

