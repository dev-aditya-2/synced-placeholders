# Synced Placeholders

A React + TypeScript application that demonstrates synchronized placeholder replacement in a TipTap rich text editor. When you type a position value in the input field, all matching placeholder positions in the editor are automatically updated while preserving manually edited content.

## Features

- **Synchronized Placeholders**: Position input automatically updates all matching placeholders in the editor
- **Rich Text Editor**: Powered by TipTap with color styling support
- **Smart Replacement**: Preserves manually edited content while syncing position values
- **Partial Updates**: Handles cases like "test 123" → "manager 123" (only replaces the position part)
- **Multiple Placeholders**: Supports multiple placeholder instances that sync together

## Prerequisites

- Node.js (v18 or higher recommended)
- pnpm (v8 or higher)

## Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd synced-placeholders
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

## Development

Start the development server:

```bash
 pnpm dev
```

The application will be available at `http://localhost:5173` (or the port shown in the terminal).

## Building for Production

Build the project for production:

```bash
pnpm build
```

The built files will be in the `dist` directory.

## Preview Production Build

Preview the production build locally:

```bash
pnpm preview
```

## Project Structure

```
synced-placeholders/
├── src/
│   ├── App.tsx                 # Main component with TipTap editor
│   ├── helpers/
│   │   └── positionSync.ts     # Position synchronization logic
│   ├── App.css                 # Component styles
│   └── index.css               # Global styles
├── public/                     # Static assets
└── package.json
```

## How It Works

### Position Synchronization Logic

The application uses a sophisticated replacement strategy to sync position values:

1. **Exact Match**: Content that exactly matches the position value is replaced entirely
2. **Placeholder Replacement**: Content starting with `[Position]` has only the placeholder part replaced
3. **Partial Replacement**: Content like "test 123" where "test" is the position value gets only "test" replaced, preserving "123"
4. **Manual Edits**: Content that doesn't match any pattern is preserved completely

### Key Components

- **TipTap Editor**: Rich text editor with StarterKit, Color, and TextStyle extensions
- **Position Input**: Text input that triggers synchronization
- **Helper Functions**: Modular functions in `helpers/positionSync.ts` handle all replacement logic

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TipTap** - Rich text editor
  - `@tiptap/react` - React integration
  - `@tiptap/starter-kit` - Basic editing features
  - `@tiptap/extension-color` - Color support
  - `@tiptap/extension-text-style` - Text styling support

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint

## Example Usage

1. Type a position value (e.g., "Software Engineer") in the input field
2. All `[Position]` placeholders in the editor update automatically
3. Manually edit one placeholder to add text (e.g., "Software Engineer - Senior")
4. Change the position input to a new value (e.g., "Manager")
5. The exact matches update to "Manager", while "Software Engineer - Senior" becomes "Manager - Senior"

## License

MIT
