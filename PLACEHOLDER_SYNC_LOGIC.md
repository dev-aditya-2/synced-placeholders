# Placeholder Sync Logic Explanation

## How Placeholder Synchronization Works

### Scenario 1: Adding Placeholder from Toolbar → Input Value Changes

**Flow:**
1. **Insert Placeholder** (from toolbar):
   - Creates: `<span data-placeholder="Position" style="color: #587E85;"><strong>[Position]</strong></span>`
   - The `data-placeholder="Position"` attribute identifies this as a Position placeholder

2. **User Types in Input** (e.g., "Manager"):
   - `usePlaceholderSync` hook detects the change
   - Calls `updateEditorContent()` with:
     - `placeholderValue = "Manager"`
     - `lastSetValue = ""` (initially empty)
     - `placeholderType = "Position"`

3. **Matching Logic** (in `updateEditorContent`):
   ```typescript
   // Finds spans with data-placeholder="Position"
   // Checks if content matches:
   - textContent === "[Position]" ✓ (matches!)
   - OR textContent === placeholderValue
   - OR textContent === lastSetValue
   ```

4. **Replacement Logic** (in `processPlaceholderReplacement`):
   - Checks `isExactMatch()` → finds `"[Position]"` matches placeholder pattern
   - **Result**: Replaces `[Position]` with `Manager`
   - **Final**: `<span data-placeholder="Position">...<strong>Manager</strong>...</span>`

**✅ Outcome**: Editor updates to show "Manager" instead of "[Position]"

---

### Scenario 2: Placeholder Has Value → User Adds Manual Text → Input Changes

**Initial State:**
- Input value: `"test123"`
- Editor content: `<span data-placeholder="Position">...<strong>test123</strong>...</span>`
- `lastSetValues.Position = "test123"` (tracked)

**User Manually Edits in Editor:**
- Editor content becomes: `<span data-placeholder="Position">...<strong>test 123 abc</strong>...</span>`
- Text is now: `"test 123 abc"` (user added spaces and "abc")

**User Changes Input** (e.g., clears it or changes to "Manager"):

#### Case A: Input Cleared (Empty)
- `placeholderValue = "[Position]"`
- `lastSetValue = "test123"` (previous value)
- `textContent = "test 123 abc"` (current editor content)

**Matching Logic:**
```typescript
// Checks in processPlaceholderReplacement():
1. isExactMatch() → NO (textContent !== "[Position]" and !== "")
2. startsWithPlaceholder() → NO (doesn't start with "[Position]")
3. textContent === lastSetValue → NO ("test 123 abc" !== "test123")
4. replacePartialPosition() → Checks if starts with "test123"
   - "test 123 abc".startsWith("test123") → NO (has space)
   - Returns null
5. **Final**: Preserves original content (line 147)
```

**✅ Outcome**: Content stays as `"test 123 abc"` - **NOT reverted to "[Position]"**

#### Case B: Input Changed to "Manager"
- `placeholderValue = "Manager"`
- `lastSetValue = "test123"`
- `textContent = "test 123 abc"`

**Matching Logic:**
```typescript
1. isExactMatch() → NO
2. startsWithPlaceholder() → NO
3. textContent === lastSetValue → NO ("test 123 abc" !== "test123")
4. replacePartialPosition() → Checks if starts with "test123"
   - "test 123 abc".startsWith("test123") → NO
   - Returns null
5. **Final**: Preserves original content
```

**✅ Outcome**: Content stays as `"test 123 abc"` - **NOT changed to "Manager"**

---

## Key Rules

### ✅ **WILL SYNC** when:
1. Content exactly matches `[Position]` → Replaces with input value
2. Content exactly matches `lastSetValue` → Replaces with new input value
3. Content starts with `lastSetValue` + space → Partial replacement
   - Example: `"test123 abc"` when `lastSetValue = "test123"` → Becomes `"Manager abc"`

### ❌ **WON'T SYNC** (preserves manual edits) when:
1. Content doesn't match `lastSetValue` exactly
2. Content doesn't start with `lastSetValue`
3. User has manually modified the text in ways that break the pattern

### Example Scenarios:

| Editor Content | Input Value | lastSetValue | Result |
|---------------|-------------|--------------|--------|
| `[Position]` | `"Manager"` | `""` | ✅ `"Manager"` |
| `"test123"` | `"Manager"` | `"test123"` | ✅ `"Manager"` |
| `"test123 abc"` | `"Manager"` | `"test123"` | ✅ `"Manager abc"` (partial) |
| `"test 123 abc"` | `"Manager"` | `"test123"` | ❌ `"test 123 abc"` (preserved) |
| `"test 123 abc"` | `""` | `"test123"` | ❌ `"test 123 abc"` (preserved) |
| `"xyz"` | `"Manager"` | `"test123"` | ❌ `"xyz"` (preserved) |

---

## Code Flow Summary

```
Input Changes
    ↓
usePlaceholderSync hook triggers
    ↓
updateEditorContent() called
    ↓
Finds spans with matching data-placeholder attribute
    ↓
processPlaceholderReplacement() checks:
    1. Exact match? → Replace
    2. Starts with placeholder? → Replace prefix
    3. Matches lastSetValue? → Replace
    4. Partial match (starts with lastSetValue)? → Replace prefix
    5. None of above? → PRESERVE (don't change)
    ↓
Updates editor DOM
```

---

## Important Notes

- **`lastSetValues`** tracks what was last set by the input (not what's in editor)
- **Manual edits** are preserved if they don't match the sync pattern
- **Partial replacement** only works if content starts with `lastSetValue`
- **Spaces matter** - `"test123"` ≠ `"test 123"` for matching purposes

