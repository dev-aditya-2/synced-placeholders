const PLACEHOLDER_PATTERN = /(<span style="color:\s*(?:#587E85|rgb\(88,\s*126,\s*133\));?">)(.*?)(<\/span>)/g

// Extract text content from HTML
export const extractTextContent = (html: string): string => {
  return html.replace(/<[^>]*>/g, '')
}

// Check if content exactly matches position values
export const isExactMatch = (
  textContent: string,
  trimmedTextContent: string,
  positionValue: string,
  lastSetPosition: string
): boolean => {
  return (
    textContent === positionValue ||
    trimmedTextContent === positionValue ||
    textContent === lastSetPosition ||
    trimmedTextContent === lastSetPosition ||
    trimmedTextContent === '[Position]' ||
    trimmedTextContent === ''
  )
}

// Check if content starts with [Position] placeholder
export const startsWithPositionPlaceholder = (textContent: string): boolean => {
  return /^\[Position\]/.test(textContent) && textContent !== '[Position]'
}

// Replace [Position] placeholder with new value
export const replacePositionPlaceholder = (
  textContent: string,
  positionValue: string
): string => {
  return textContent.replace(/^\[Position\]/, positionValue)
}

// Check and replace partial position value
export const replacePartialPosition = (
  textContent: string,
  positionToReplace: string,
  positionValue: string
): string | null => {
  if (!positionToReplace || positionToReplace === '[Position]' || positionToReplace === '') {
    return null
  }

  const escapedPosition = positionToReplace.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  
  // Check if text starts with position value followed by whitespace
  const positionRegexWithSpace = new RegExp(`^\\s*${escapedPosition}\\s+`, 'i')
  if (positionRegexWithSpace.test(textContent)) {
    return textContent.replace(new RegExp(`^\\s*${escapedPosition}`, 'i'), positionValue)
  }

  // Check if text starts with position value followed by non-whitespace
  const positionRegexNoSpace = new RegExp(`^\\s*${escapedPosition}(?=\\S)`, 'i')
  if (positionRegexNoSpace.test(textContent) && textContent.length > positionToReplace.length) {
    return textContent.replace(new RegExp(`^\\s*${escapedPosition}`, 'i'), positionValue)
  }

  return null
}

// Wrap content in strong tags if original had them
export const wrapContent = (content: string, hasStrongTags: boolean): string => {
  return hasStrongTags ? `<strong>${content}</strong>` : content
}

// Process placeholder replacement
const processPlaceholderReplacement = (
  openTag: string,
  content: string,
  closeTag: string,
  positionValue: string,
  lastSetPosition: string
): string => {
  const textContent = extractTextContent(content)
  const trimmedTextContent = textContent.trim()
  const hasStrongTags = content.includes('<strong>') && content.includes('</strong>')

  // Check for exact match
  if (isExactMatch(textContent, trimmedTextContent, positionValue, lastSetPosition)) {
    return `${openTag}${wrapContent(positionValue, hasStrongTags)}${closeTag}`
  }

  // Check if starts with [Position] placeholder
  if (startsWithPositionPlaceholder(textContent)) {
    const replacement = replacePositionPlaceholder(textContent, positionValue)
    return `${openTag}${wrapContent(replacement, hasStrongTags)}${closeTag}`
  }

  // Check for partial replacement
  const positionToReplace = lastSetPosition || (positionValue !== '[Position]' ? positionValue : null)
  const partialReplacement = positionToReplace
    ? replacePartialPosition(textContent, positionToReplace, positionValue)
    : null

  if (partialReplacement) {
    return `${openTag}${wrapContent(partialReplacement, hasStrongTags)}${closeTag}`
  }

  // Preserve original content
  return `${openTag}${content}${closeTag}`
}

// Update editor content with position replacements
export const updateEditorContent = (
  htmlContent: string,
  positionValue: string,
  lastSetPosition: string
): string => {
  return htmlContent.replace(
    PLACEHOLDER_PATTERN,
    (_match, openTag, content, closeTag) =>
      processPlaceholderReplacement(openTag, content, closeTag, positionValue, lastSetPosition)
  )
}

