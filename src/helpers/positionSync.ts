// Pattern to match spans with data-placeholder attribute OR spans with placeholder text
// First try to match with data-placeholder, then fallback to matching by content
const PLACEHOLDER_PATTERN_WITH_DATA = /(<span[^>]*data-placeholder="([^"]+)"[^>]*style="color:\s*(?:#587E85|rgb\(88,\s*126,\s*133\));?">)(.*?)(<\/span>)/g
const PLACEHOLDER_PATTERN_FALLBACK = /(<span style="color:\s*(?:#587E85|rgb\(88,\s*126,\s*133\));?">)(.*?)(<\/span>)/g

export type PlaceholderType = 'Position' | 'Salary' | 'Bonus'

// Extract text content from HTML
export const extractTextContent = (html: string): string => {
  return html.replace(/<[^>]*>/g, '')
}

// Get placeholder pattern for a specific type
export const getPlaceholderPattern = (type: PlaceholderType): string => {
  return `[${type}]`
}

// Check if content exactly matches placeholder values
export const isExactMatch = (
  textContent: string,
  trimmedTextContent: string,
  placeholderValue: string,
  lastSetValue: string,
  placeholderType: PlaceholderType
): boolean => {
  const placeholderPattern = getPlaceholderPattern(placeholderType)
  
  // Basic exact matches
  if (
    textContent === placeholderValue ||
    trimmedTextContent === placeholderValue ||
    textContent === lastSetValue ||
    trimmedTextContent === lastSetValue ||
    trimmedTextContent === placeholderPattern ||
    trimmedTextContent === ''
  ) {
    return true
  }
  
  // Also match if textContent is a prefix of lastSetValue (e.g., "1" when lastSetValue is "12")
  // This handles cases where the DOM hasn't updated yet but we're syncing a new value
  if (lastSetValue && textContent && lastSetValue.startsWith(textContent)) {
    return true
  }
  
  return false
}

// Check if content starts with specific placeholder
export const startsWithPlaceholder = (textContent: string, placeholderType: PlaceholderType): boolean => {
  const placeholderPattern = getPlaceholderPattern(placeholderType)
  const regex = new RegExp(`^\\[${placeholderType}\\]`)
  return regex.test(textContent) && textContent !== placeholderPattern
}

// Replace placeholder with new value
export const replacePlaceholder = (
  textContent: string,
  placeholderValue: string,
  placeholderType: PlaceholderType
): string => {
  const regex = new RegExp(`^\\[${placeholderType}\\]`)
  return textContent.replace(regex, placeholderValue)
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

// Process placeholder replacement for a specific type
const processPlaceholderReplacement = (
  openTag: string,
  content: string,
  closeTag: string,
  placeholderValue: string,
  lastSetValue: string,
  placeholderType: PlaceholderType
): string => {
  const textContent = extractTextContent(content)
  const trimmedTextContent = textContent.trim()
  const hasStrongTags = content.includes('<strong>') && content.includes('</strong>')
  
  // Preserve the data-placeholder attribute in the openTag
  // Extract data-placeholder from openTag if it exists, or add it
  let preservedOpenTag = openTag
  if (!openTag.includes('data-placeholder')) {
    // Add data-placeholder attribute
    preservedOpenTag = openTag.replace('style="', `data-placeholder="${placeholderType}" style="`)
  }

  // Check for exact match
  if (isExactMatch(textContent, trimmedTextContent, placeholderValue, lastSetValue, placeholderType)) {
    return `${preservedOpenTag}${wrapContent(placeholderValue, hasStrongTags)}${closeTag}`
  }

  // Check if starts with specific placeholder (e.g., [Position], [Salary], [Bonus])
  if (startsWithPlaceholder(textContent, placeholderType)) {
    const replacement = replacePlaceholder(textContent, placeholderValue, placeholderType)
    return `${preservedOpenTag}${wrapContent(replacement, hasStrongTags)}${closeTag}`
  }

  // Check if textContent matches lastSetValue (for updates like "1" -> "12")
  if (lastSetValue && (textContent === lastSetValue || textContent.trim() === lastSetValue)) {
    return `${preservedOpenTag}${wrapContent(placeholderValue, hasStrongTags)}${closeTag}`
  }

  // Check for partial replacement (e.g., "test 123" -> "manager 123")
  const placeholderPattern = getPlaceholderPattern(placeholderType)
  const valueToReplace = lastSetValue || (placeholderValue !== placeholderPattern ? placeholderValue : null)
  const partialReplacement = valueToReplace
    ? replacePartialPosition(textContent, valueToReplace, placeholderValue)
    : null

  if (partialReplacement) {
    return `${preservedOpenTag}${wrapContent(partialReplacement, hasStrongTags)}${closeTag}`
  }

  // Preserve original content
  return `${openTag}${content}${closeTag}`
}

// Update editor content with placeholder replacements for a specific type
export const updateEditorContent = (
  htmlContent: string,
  placeholderValue: string,
  lastSetValue: string,
  placeholderType: PlaceholderType
): string => {
  let result = htmlContent
  const placeholderPattern = getPlaceholderPattern(placeholderType)
  
  // First, try to match spans with data-placeholder attribute
  result = result.replace(
    PLACEHOLDER_PATTERN_WITH_DATA,
    (_match, openTag, dataPlaceholderType, content, closeTag) => {
      // Only process if the data-placeholder attribute matches our type
      if (dataPlaceholderType !== placeholderType) {
        return `${openTag}${content}${closeTag}`
      }
      
      // Process this placeholder
      const textContent = extractTextContent(content)
      
      const matchesPlaceholder = textContent.includes(placeholderPattern) ||
        textContent === placeholderValue ||
        textContent === lastSetValue ||
        startsWithPlaceholder(textContent, placeholderType)
      
      const mightBePreviousValue = lastSetValue && 
        (textContent === lastSetValue || 
         textContent.startsWith(lastSetValue) ||
         lastSetValue.startsWith(textContent))
      
      if (matchesPlaceholder || mightBePreviousValue) {
        return processPlaceholderReplacement(
          openTag,
          content,
          closeTag,
          placeholderValue,
          lastSetValue,
          placeholderType
        )
      }
      
      return `${openTag}${content}${closeTag}`
    }
  )
  
  // Then, match spans without data-placeholder (for backward compatibility)
  result = result.replace(
    PLACEHOLDER_PATTERN_FALLBACK,
    (_match, openTag, content, closeTag) => {
      const textContent = extractTextContent(content)
      
      // Only process if content contains the specific placeholder type
      const matchesThisPlaceholder = textContent.includes(placeholderPattern) ||
        textContent === placeholderValue ||
        textContent === lastSetValue ||
        startsWithPlaceholder(textContent, placeholderType)
      
      // Skip if this span already has data-placeholder (was processed above)
      if (openTag.includes('data-placeholder')) {
        return `${openTag}${content}${closeTag}`
      }
      
      if (matchesThisPlaceholder) {
        // Add data-placeholder attribute and process
        return processPlaceholderReplacement(
          openTag,
          content,
          closeTag,
          placeholderValue,
          lastSetValue,
          placeholderType
        )
      }
      
      // Preserve other placeholders (different types)
      return `${openTag}${content}${closeTag}`
    }
  )
  
  return result
}

