# Position Sync Logic Documentation

## Overview

This feature synchronizes position input values with placeholder spans in the TipTap editor. When a user types in the position input field, all matching placeholder positions in the editor are automatically updated, while preserving manually edited content.

## Core Functionality

The system identifies placeholder spans with the specific color style `color: #587E85` (or its RGB equivalent `rgb(88, 126, 133)`) and replaces their content based on the position input value.

## Logic Flow

### 1. Pattern Matching
- **Pattern**: `/(<span style="color:\s*(?:#587E85|rgb\(88,\s*126,\s*133\));?">)(.*?)(<\/span>)/g`
- Matches all `<span>` elements with the specific color style
- Captures the opening tag, content, and closing tag

### 2. Replacement Strategy

The system uses a hierarchical approach to determine what to replace:

#### Priority 1: Exact Match
Checks if the content exactly matches:
- Current position value
- Last set position value
- `[Position]` placeholder
- Empty content

**Action**: Replace entire content with new position value

**Example**:
- Content: `"Software Engineer"`
- Position input: `"Manager"`
- Result: `"Manager"`

#### Priority 2: [Position] Placeholder with Additional Text
Checks if content starts with `[Position]` and has additional text after it.

**Action**: Replace only `[Position]` part, preserve the rest

**Example**:
- Content: `"[Position] dump"`
- Position input: `"Software Engineer"`
- Result: `"Software Engineer dump"`

#### Priority 3: Partial Position Match
Checks if content starts with the last set position value followed by additional text.

**Action**: Replace only the position part, preserve manually added text

**Example**:
- Last position: `"test"`
- Content: `"test 123"`
- New position: `"manager"`
- Result: `"manager 123"` (only "test" is replaced, "123" is preserved)

#### Priority 4: No Match
If content doesn't match any of the above patterns, it's preserved completely.

**Example**:
- Content: `"manually edited text"`
- Position input: `"Software Engineer"`
- Result: `"manually edited text"` (unchanged)

## Helper Functions

### `extractTextContent(html: string): string`
Extracts plain text from HTML by removing all HTML tags.

**Purpose**: Get the actual text content for comparison and replacement logic.

### `isExactMatch(...): boolean`
Checks if content exactly matches position values or placeholder.

**Parameters**:
- `textContent`: Full text content (with whitespace)
- `trimmedTextContent`: Trimmed text content
- `positionValue`: Current position input value
- `lastSetPosition`: Previously set position value

**Returns**: `true` if exact match found, `false` otherwise

### `startsWithPositionPlaceholder(textContent: string): boolean`
Checks if content starts with `[Position]` placeholder and has additional text.

**Returns**: `true` if starts with `[Position]` and has more content

### `replacePositionPlaceholder(textContent: string, positionValue: string): string`
Replaces `[Position]` at the start of text with the new position value.

**Returns**: Text with `[Position]` replaced

### `replacePartialPosition(...): string | null`
Handles partial replacement when content starts with a position value followed by additional text.

**Parameters**:
- `textContent`: Full text content
- `positionToReplace`: Position value to find and replace
- `positionValue`: New position value to insert

**Logic**:
1. Escapes special regex characters in `positionToReplace`
2. Checks for position value followed by whitespace (e.g., "test 123")
3. Checks for position value followed by non-whitespace (e.g., "test123")
4. Replaces only the position part, preserves the rest

**Returns**: Replaced text or `null` if no match

### `wrapContent(content: string, hasStrongTags: boolean): string`
Wraps content in `<strong>` tags if the original content had them.

**Purpose**: Preserve formatting when replacing content

### `processPlaceholderReplacement(...): string`
Main processing function that determines which replacement strategy to use.

**Flow**:
1. Extract text content from HTML
2. Check for exact match → replace entirely
3. Check for `[Position]` placeholder → replace placeholder part
4. Check for partial match → replace position part only
5. Otherwise → preserve original content

**Returns**: Updated HTML string with replaced content

### `updateEditorContent(...): string`
Main function that processes the entire editor HTML content.

**Parameters**:
- `htmlContent`: Full HTML content from editor
- `positionValue`: Current position input value
- `lastSetPosition`: Previously set position value

**Process**:
1. Finds all placeholder spans using regex pattern
2. Processes each span through `processPlaceholderReplacement`
3. Returns updated HTML

**Returns**: Updated HTML with all placeholders replaced

## State Management

### `lastSetPosition` Ref
- **Purpose**: Tracks the last non-empty position value that was set
- **Behavior**: 
  - Updated only when a new non-empty position is set
  - Preserved even when position input is cleared
  - Used for partial replacement detection

**Why it's needed**: 
When user manually edits content like "test 123" and then changes position, we need to know what "test" was to replace only that part.

## Edge Cases Handled

### 1. Whitespace Preservation
- Leading/trailing whitespace is preserved
- Spaces between position value and additional text are maintained

### 2. Case Insensitive Matching
- Position matching is case-insensitive (using regex flag `i`)

### 3. Special Characters
- Position values with special regex characters are properly escaped

### 4. HTML Structure Preservation
- `<strong>` tags are preserved when present
- HTML structure remains intact

### 5. Empty Position Input
- When cleared, position value becomes `[Position]`
- Last set position is used for partial replacements

## Example Scenarios

### Scenario 1: Basic Replacement
```
Initial: [Position]
Input: "Software Engineer"
Result: Software Engineer
```

### Scenario 2: Multiple Placeholders
```
Initial: [Position] appears 3 times
Input: "Manager"
Result: All 3 become "Manager"
```

### Scenario 3: Manual Edit Preservation
```
Step 1: Set position to "test" → All become "test"
Step 2: Manually edit one to "test 123"
Step 3: Change position to "manager"
Result: "test" → "manager", "test 123" → "manager 123"
```

### Scenario 4: [Position] with Additional Text
```
Initial: [Position] yump
Input: "Software Engineer"
Result: Software Engineer yump
```

### Scenario 5: Clearing Position
```
Step 1: Set position to "test" → All become "test"
Step 2: Manually edit one to "test 123"
Step 3: Clear position input
Result: "test" → "[Position]", "test 123" → "[Position] 123"
```

## Integration Points

### Component Usage (`App.tsx`)
```typescript
const updatedContent = updateEditorContent(
  currentContent,
  positionValue,
  lastSetPosition.current
)
```

The component:
1. Gets current editor HTML
2. Calls `updateEditorContent` with position values
3. Updates editor if content changed
4. Updates `lastSetPosition` ref when new position is set

## Performance Considerations

- Uses regex with global flag for efficient pattern matching
- Only updates editor if content actually changed
- Uses refs to prevent unnecessary re-renders
- Processes all placeholders in a single pass

## Future Enhancements

Potential improvements:
- Support for multiple placeholder types (not just Position)
- Configurable color/style matching
- Batch updates for better performance with large documents
- Undo/redo support for position changes

