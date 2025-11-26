# Placeholder Synchronization System - Technical Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Core Components](#core-components)
4. [Synchronization Flow](#synchronization-flow)
5. [Key Algorithms](#key-algorithms)
6. [Edge Cases & Solutions](#edge-cases--solutions)
7. [Code Structure](#code-structure)

---

## Overview

This system enables **bidirectional synchronization** between input fields and rich text editor placeholders. When a user types in an input field (Position, Salary, or Bonus), the corresponding `[Placeholder]` tags in the editor are automatically updated with the input value, while preserving any manual text edits made by the user.

### Key Features
- ✅ Real-time synchronization between inputs and editor
- ✅ Preserves manual text edits in the editor
- ✅ Supports multiple placeholder instances
- ✅ Prevents focus loss during updates
- ✅ Handles partial replacements intelligently

---

## Architecture

### Component Hierarchy

```
App.tsx
├── PlaceholderInput (x3) - Input fields for Position/Salary/Bonus
├── Toolbar - Formatting toolbar with placeholder dropdown
└── Pell Editor - Rich text editor
    └── usePlaceholderSync Hook (x3) - Syncs each input with editor
        └── positionSync.ts - Core replacement logic
```

### Data Flow

```
User Types in Input
    ↓
usePlaceholderSync Hook Detects Change
    ↓
updateEditorContent() Processes HTML
    ↓
Finds Matching Placeholders by data-placeholder Attribute
    ↓
processPlaceholderReplacement() Decides What to Replace
    ↓
Updates Editor DOM Directly (Preserves Focus)
    ↓
Updates React State (For Tracking)
```

---

## Core Components

### 1. **usePlaceholderSync Hook** (`hooks/usePlaceholderSync.ts`)

**Purpose**: Custom React hook that syncs a single input field with editor placeholders.

**Key Responsibilities**:
- Monitors input value changes
- Tracks `lastSetValue` (what was previously synced)
- Updates editor DOM directly to prevent re-renders
- Restores input focus after DOM updates

**Key Code**:
```typescript
useEffect(() => {
  const placeholderValue = value || config.placeholder
  const previousLastSetValue = lastSetValues.current[placeholderType]
  
  // Update DOM directly
  const updatedContent = updateEditorContent(
    currentContent,
    placeholderValue,
    previousLastSetValue,
    placeholderType
  )
  
  // Restore focus after update
  updateEditorDOM(editor, updatedContent, ...)
}, [value])
```

### 2. **updateEditorContent Function** (`helpers/positionSync.ts`)

**Purpose**: Core function that finds and replaces placeholders in HTML content.

**How It Works**:
1. Uses regex to find `<span>` tags with `data-placeholder` attributes
2. Filters to only process matching placeholder types
3. Calls `processPlaceholderReplacement()` for each match
4. Returns updated HTML string

**Key Pattern Matching**:
```typescript
// Pattern 1: With data-placeholder attribute (preferred)
PLACEHOLDER_PATTERN_WITH_DATA = 
  /(<span[^>]*data-placeholder="([^"]+)"[^>]*style="color:...">)(.*?)(<\/span>)/g

// Pattern 2: Fallback for backward compatibility
PLACEHOLDER_PATTERN_FALLBACK = 
  /(<span style="color:...">)(.*?)(<\/span>)/g
```

### 3. **processPlaceholderReplacement Function** (`helpers/positionSync.ts`)

**Purpose**: Decides what to replace based on current content and input value.

**Decision Tree**:

```
1. Is it an exact match?
   ├─ YES → Replace entire content with new value
   └─ NO → Continue
   
2. Does it start with [Placeholder]?
   ├─ YES → Replace [Placeholder] prefix with new value
   └─ NO → Continue
   
3. Does it match lastSetValue exactly?
   ├─ YES → Replace with new value
   └─ NO → Continue
   
4. Does it start with lastSetValue?
   ├─ YES → Partial replacement (e.g., "test123 abc" → "manager abc")
   └─ NO → Preserve content (manual edit detected)
```

**Example Logic**:
```typescript
// Exact match: "[Position]" → "Manager"
if (isExactMatch(...)) {
  return `<span>Manager</span>`
}

// Partial match: "test123 abc" → "manager abc"
if (textContent.startsWith(lastSetValue)) {
  return `<span>manager abc</span>`
}

// No match: Preserve manual edits
return `<span>test 123 abc</span>` // Unchanged
```

---

## Synchronization Flow

### Scenario 1: User Types in Input Field

```
Step 1: User types "Manager" in Position input
    ↓
Step 2: usePlaceholderSync hook triggers
    ↓
Step 3: Gets current editor HTML
    ↓
Step 4: Calls updateEditorContent("Manager", "", "Position")
    ↓
Step 5: Finds all <span data-placeholder="Position"> tags
    ↓
Step 6: For each span:
    - Extracts text content: "[Position]"
    - Checks: isExactMatch("[Position]", "Manager", "", "Position")
    - Result: YES → Replace with "Manager"
    ↓
Step 7: Updates editor.innerHTML directly
    ↓
Step 8: Restores focus to input field
    ↓
Step 9: Updates React state for tracking
```

### Scenario 2: User Manually Edits Editor

```
Step 1: Editor has: "test123"
Step 2: User manually types: "test123 abc"
Step 3: User changes input to: "Manager"
    ↓
Step 4: updateEditorContent("Manager", "test123", "Position")
    ↓
Step 5: Finds span with content: "test123 abc"
    ↓
Step 6: Checks:
    - Exact match? NO ("test123 abc" ≠ "Manager")
    - Starts with [Position]? NO
    - Matches lastSetValue? NO ("test123 abc" ≠ "test123")
    - Starts with lastSetValue? NO ("test123 abc" doesn't start with "test123")
    ↓
Step 7: Result: PRESERVE content (manual edit detected)
    ↓
Step 8: Editor stays: "test123 abc" ✅
```

### Scenario 3: Partial Replacement

```
Step 1: Editor has: "test123 abc"
Step 2: lastSetValue = "test123"
Step 3: User changes input to: "Manager"
    ↓
Step 4: updateEditorContent("Manager", "test123", "Position")
    ↓
Step 5: Finds span with content: "test123 abc"
    ↓
Step 6: Checks:
    - Starts with lastSetValue? YES ("test123 abc".startsWith("test123"))
    ↓
Step 7: Partial replacement:
    - Replace "test123" with "Manager"
    - Keep " abc"
    ↓
Step 8: Result: "Manager abc" ✅
```

---

## Key Algorithms

### Algorithm 1: Placeholder Matching

**Problem**: How to identify which placeholders to update when there are multiple instances?

**Solution**: Use `data-placeholder` attribute as unique identifier.

```typescript
// Each placeholder gets a unique attribute
<span data-placeholder="Position" style="...">[Position]</span>
<span data-placeholder="Salary" style="...">[Salary]</span>

// When syncing Position, only process Position placeholders
if (dataPlaceholderType !== placeholderType) {
  return // Skip this placeholder
}
```

**Benefits**:
- Precise targeting (no cross-contamination)
- Supports multiple instances of same type
- Backward compatible with old placeholders

### Algorithm 2: Focus Preservation

**Problem**: DOM updates cause input field to lose focus.

**Solution**: Multi-step focus management.

```typescript
// Step 1: Capture active element BEFORE update
const activeElement = document.activeElement
if (activeElement.id === 'position-input') {
  activeInputRef.current = activeElement
}

// Step 2: Update DOM in requestAnimationFrame
requestAnimationFrame(() => {
  editor.innerHTML = updatedContent
  
  // Step 3: Restore focus after delay
  setTimeout(() => {
    if (activeInputRef.current) {
      activeInputRef.current.focus()
      // Move cursor to end
      const len = activeInputRef.current.value.length
      activeInputRef.current.setSelectionRange(len, len)
    }
  }, 10)
})
```

**Why This Works**:
- `requestAnimationFrame` defers DOM update to next frame
- `setTimeout` ensures focus restoration happens after DOM settles
- Flags (`isUpdatingDOM`, `isUpdatingFromPlaceholder`) prevent infinite loops

### Algorithm 3: Manual Edit Detection

**Problem**: How to distinguish between synced content and manual edits?

**Solution**: Track `lastSetValue` and compare patterns.

```typescript
// Track what was last synced
lastSetValues.current.Position = "test123"

// When syncing, compare:
const textContent = "test123 abc" // Current editor content
const lastSetValue = "test123"    // What we last synced

// Decision logic:
if (textContent === lastSetValue) {
  // Exact match → Safe to replace
  return replaceWithNewValue()
} else if (textContent.startsWith(lastSetValue)) {
  // Partial match → Replace prefix only
  return replacePrefix(lastSetValue, newValue)
} else {
  // No match → Preserve (manual edit)
  return preserveContent()
}
```

**Example Scenarios**:

| Editor Content | lastSetValue | Input Value | Action |
|---------------|--------------|-------------|--------|
| `"test123"` | `"test123"` | `"Manager"` | ✅ Replace → `"Manager"` |
| `"test123 abc"` | `"test123"` | `"Manager"` | ✅ Partial → `"Manager abc"` |
| `"test 123 abc"` | `"test123"` | `"Manager"` | ❌ Preserve → `"test 123 abc"` |
| `"xyz"` | `"test123"` | `"Manager"` | ❌ Preserve → `"xyz"` |

---

## Edge Cases & Solutions

### Edge Case 1: Multiple Placeholders of Same Type

**Problem**: Editor has 3 `[Position]` placeholders, user changes input.

**Solution**: Process all matching placeholders.

```typescript
// Regex with global flag finds ALL matches
result = result.replace(PLACEHOLDER_PATTERN_WITH_DATA, (match, ...) => {
  if (dataPlaceholderType === placeholderType) {
    return processPlaceholderReplacement(...) // Updates each one
  }
})
```

**Result**: All 3 placeholders update simultaneously ✅

### Edge Case 2: Cursor Inside Placeholder When Inserting New One

**Problem**: User clicks inside `[Bonus]` placeholder, then selects `[Salary]` from dropdown.

**Solution**: Detect cursor position and move outside.

```typescript
// Check if cursor is inside placeholder
const existingPlaceholder = findParentPlaceholder(range, editor)

if (existingPlaceholder) {
  const existingType = existingPlaceholder.getAttribute('data-placeholder')
  
  if (existingType === placeholderType) {
    // Same type → Replace
    replacePlaceholder()
  } else {
    // Different type → Move outside and insert new
    range.setStartAfter(existingPlaceholder)
    insertNewPlaceholder()
  }
}
```

**Result**: New placeholder inserted outside, no nesting ✅

### Edge Case 3: Whitespace Handling

**Problem**: Input "test 123" doesn't match editor "test123" (space difference).

**Solution**: Compare both trimmed and untrimmed versions.

```typescript
const textContent = "test123"      // From editor
const trimmedTextContent = "test123"
const placeholderValue = "test 123" // From input

// Check both versions
if (textContent === placeholderValue || 
    trimmedTextContent === placeholderValue) {
  // Match found
}
```

**Result**: Handles whitespace variations ✅

### Edge Case 4: Clearing Input Field

**Problem**: User clears input, should restore `[Position]` placeholder.

**Solution**: Check for empty input and use default placeholder.

```typescript
const placeholderValue = value || '[Position]' // Default to placeholder

// If clearing, reset lastSetValue
if (!value || value === '') {
  lastSetValues.current.Position = ''
}
```

**Result**: Empty input restores placeholder ✅

### Edge Case 5: Formatting Inheritance

**Problem**: After inserting placeholder, next typed text inherits green color/bold.

**Solution**: Clear formatting and break inheritance.

```typescript
// Remove all formatting
document.execCommand('removeFormat', false)
document.execCommand('bold', false)
document.execCommand('foreColor', false, '#000000')

// Break inheritance with temporary text node
const textNode = document.createTextNode(' ')
range.insertNode(textNode)
range.setStartAfter(textNode)
textNode.remove() // Removes node but breaks formatting chain
```

**Result**: Next text is normal (black, no formatting) ✅

---

## Code Structure

### File Organization

```
src/
├── App.tsx                    # Main component, orchestrates everything
├── components/
│   ├── Toolbar.tsx           # Formatting toolbar with placeholder dropdown
│   └── PlaceholderInput.tsx  # Reusable input component
├── hooks/
│   └── usePlaceholderSync.ts # Custom hook for syncing
├── helpers/
│   └── positionSync.ts       # Core replacement logic
├── utils/
│   ├── editor.ts             # Editor DOM utilities
│   ├── formatting.ts         # Formatting utilities
│   └── placeholderInsertion.ts # Placeholder insertion logic
└── constants/
    └── placeholders.ts       # Configuration constants
```

### Key Functions Reference

#### `updateEditorContent(htmlContent, placeholderValue, lastSetValue, placeholderType)`
- **Input**: HTML string, new value, previous value, type
- **Output**: Updated HTML string
- **Purpose**: Main replacement function

#### `processPlaceholderReplacement(openTag, content, closeTag, ...)`
- **Input**: HTML tag parts, values
- **Output**: Replacement HTML string
- **Purpose**: Decides what to replace based on matching logic

#### `isExactMatch(textContent, trimmedTextContent, placeholderValue, lastSetValue, type)`
- **Input**: Text content and values
- **Output**: Boolean
- **Purpose**: Determines if content matches synced value

#### `replacePartialPosition(textContent, positionToReplace, positionValue)`
- **Input**: Text content, old value, new value
- **Output**: Replaced string or null
- **Purpose**: Handles partial replacements (e.g., "test123 abc" → "manager abc")

#### `insertPlaceholderAtCursor(editor, placeholder, onContentChange)`
- **Input**: Editor element, placeholder string, callback
- **Output**: void
- **Purpose**: Inserts placeholder at cursor, prevents nesting

---

## State Management

### React State
```typescript
const [position, setPosition] = useState('')
const [salary, setSalary] = useState('')
const [bonus, setBonus] = useState('')
const [editorContent, setEditorContent] = useState('')
```

### Refs (Persistent Across Renders)
```typescript
const isUpdatingFromPlaceholder = useRef(false)  // Prevents infinite loops
const isUpdatingDOM = useRef(false)              // Tracks DOM updates
const lastSetValues = useRef({                   // Tracks what was synced
  Position: '',
  Salary: '',
  Bonus: ''
})
const editorRef = useRef<HTMLDivElement>(null)   // Editor container reference
```

### Why Refs?
- **Performance**: Avoids unnecessary re-renders
- **Focus Management**: Can access DOM directly
- **State Tracking**: `lastSetValue` needs to persist between syncs

---

## Performance Optimizations

### 1. Direct DOM Updates
Instead of updating React state (which triggers re-render), we update `editor.innerHTML` directly:
```typescript
editor.innerHTML = updatedContent // Fast, no re-render
```

### 2. Flag-Based Loop Prevention
```typescript
if (isUpdatingFromPlaceholder.current) return // Skip if already updating
```

### 3. RequestAnimationFrame
DOM updates happen in next frame, preventing blocking:
```typescript
requestAnimationFrame(() => {
  editor.innerHTML = updatedContent
})
```

### 4. Debounced Focus Restoration
Small delay ensures DOM is settled before restoring focus:
```typescript
setTimeout(() => {
  restoreFocus()
}, 10)
```

---

## Testing Scenarios

### Test Case 1: Basic Sync
1. Insert `[Position]` placeholder
2. Type "Manager" in Position input
3. **Expected**: Editor shows "Manager"

### Test Case 2: Multiple Instances
1. Insert 3 `[Position]` placeholders
2. Type "Manager" in Position input
3. **Expected**: All 3 update to "Manager"

### Test Case 3: Manual Edit Preservation
1. Insert `[Position]` → Type "test123" in input
2. Manually edit editor to "test 123 abc"
3. Change input to "Manager"
4. **Expected**: Editor stays "test 123 abc" (preserved)

### Test Case 4: Partial Replacement
1. Insert `[Position]` → Type "test123" in input
2. Manually edit editor to "test123 abc"
3. Change input to "Manager"
4. **Expected**: Editor shows "Manager abc" (partial replacement)

### Test Case 5: Different Placeholder Types
1. Insert `[Bonus]` → Type "9%" in input
2. Click after "9%" and insert `[Salary]`
3. **Expected**: Both placeholders exist, no nesting

### Test Case 6: Focus Preservation
1. Focus Position input
2. Type "Manager"
3. **Expected**: Input stays focused, cursor at end

### Test Case 7: Clearing Input
1. Insert `[Position]` → Type "Manager" in input
2. Clear input field
3. **Expected**: Editor shows `[Position]` again

---

## Troubleshooting

### Issue: Placeholders Not Syncing
**Check**:
- Is `data-placeholder` attribute present?
- Are flags (`isUpdatingFromPlaceholder`) blocking updates?
- Is `lastSetValue` tracking correctly?

### Issue: Focus Lost During Typing
**Check**:
- Is `activeInputRef` capturing the correct element?
- Is focus restoration happening in `setTimeout`?
- Are flags being reset properly?

### Issue: Manual Edits Being Overwritten
**Check**:
- Does content match `lastSetValue` exactly?
- Is partial replacement logic too aggressive?
- Check `isExactMatch()` and `replacePartialPosition()` logic

### Issue: Nested Placeholders
**Check**:
- Is `findParentPlaceholder()` detecting correctly?
- Is cursor being moved outside before insertion?
- Check `insertPlaceholderAtCursor()` logic

---

## Future Enhancements

### Potential Improvements
1. **Undo/Redo Support**: Track history of replacements
2. **Validation**: Prevent invalid placeholder values
3. **Custom Placeholders**: Allow users to define new placeholder types
4. **Batch Updates**: Optimize when multiple inputs change simultaneously
5. **Conflict Resolution**: Handle cases where manual edits conflict with sync

---

## Summary

The placeholder synchronization system uses a **smart matching algorithm** that:
1. **Identifies** placeholders using `data-placeholder` attributes
2. **Compares** current content with `lastSetValue` to detect manual edits
3. **Replaces** only when safe (exact or partial matches)
4. **Preserves** manual edits that don't match sync patterns
5. **Manages** focus and DOM updates efficiently

The key insight is **tracking what was synced** (`lastSetValue`) rather than just comparing current values, which allows the system to distinguish between synced content and manual user edits.

