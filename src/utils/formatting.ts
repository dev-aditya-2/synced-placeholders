/**
 * Clears all text formatting (bold, italic, underline, color)
 */
export const clearAllFormatting = (): void => {
  document.execCommand('removeFormat', false)
  
  if (document.queryCommandState('bold')) {
    document.execCommand('bold', false)
  }
  if (document.queryCommandState('italic')) {
    document.execCommand('italic', false)
  }
  if (document.queryCommandState('underline')) {
    document.execCommand('underline', false)
  }
  
  document.execCommand('foreColor', false, '#000000')
  document.execCommand('styleWithCSS', false, 'false')
}

/**
 * Clears formatting and breaks inheritance by inserting/removing a text node
 */
export const clearFormattingAndBreakInheritance = (range: Range, selection: Selection): void => {
  clearAllFormatting()
  
  // Insert a normal text node to break formatting inheritance
  const textNode = document.createTextNode(' ')
  range.insertNode(textNode)
  range.setStartAfter(textNode)
  range.collapse(true)
  textNode.remove()
  selection.removeAllRanges()
  selection.addRange(range)
}

