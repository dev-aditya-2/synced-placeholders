# Synced Placeholders

A React + TypeScript application that demonstrates synchronized placeholder replacement in a react-pell rich text editor. When you type values in the input fields (Position, Salary, Bonus), all matching placeholders in the editor are automatically updated while preserving manually edited content.

## Features

- **Synchronized Placeholders**: Input fields (Position, Salary, Bonus) automatically update all matching placeholders in the editor
- **Rich Text Editor**: Powered by react-pell (lightweight WYSIWYG editor) with full formatting support
- **Custom Toolbar**: Dropdown menu to insert placeholders ([Position], [Salary], [Bonus])
- **Smart Replacement**: Preserves manually edited content while syncing placeholder values
- **Partial Updates**: Handles cases like "test 123" → "manager 123" (only replaces the placeholder part)
- **Multiple Placeholders**: Supports multiple placeholder types that sync independently
- **Nested Lists**: Supports bullet and numbered lists with indentation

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
│   ├── App.tsx                 # Main component with react-pell editor
│   ├── helpers/
│   │   └── positionSync.ts     # Placeholder synchronization logic
│   ├── App.css                 # Component styles
│   ├── react-pell.d.ts         # TypeScript declarations for react-pell
│   └── index.css               # Global styles
├── public/                     # Static assets
└── package.json
```

## How It Works

### Placeholder Synchronization Logic

The application uses a sophisticated replacement strategy to sync placeholder values:

1. **Exact Match**: Content that exactly matches the placeholder value is replaced entirely
2. **Placeholder Replacement**: Content starting with `[Position]`, `[Salary]`, or `[Bonus]` has only the placeholder part replaced
3. **Partial Replacement**: Content like "test 123" where "test" is the placeholder value gets only "test" replaced, preserving "123"
4. **Manual Edits**: Content that doesn't match any pattern is preserved completely

### Key Components

- **Lexical Editor**: Rich text editor with custom toolbar, formatting, and nested list support
- **Input Fields**: Position, Salary, and Bonus inputs that trigger synchronization
- **Helper Functions**: Modular functions handle placeholder replacement logic in Lexical's node structure

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Lexical** - Rich text editor framework (Facebook's replacement for Draft.js)
  - `lexical` - Core Lexical editor framework
  - `@lexical/react` - React bindings for Lexical
  - `@lexical/rich-text` - Rich text formatting support
  - `@lexical/list` - List support (bullet and numbered)
  - `@lexical/html` - HTML import/export utilities

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint

## Example Usage

1. Type values in the input fields (e.g., Position: "Software Engineer", Salary: "$100k", Bonus: "$10k")
2. All matching placeholders in the editor update automatically
3. Use the "Insert Placeholder" dropdown in the toolbar to add new placeholders
4. Manually edit a placeholder to add text (e.g., "Software Engineer - Senior")
5. Change the input values - exact matches update completely, while partial matches preserve manual edits
6. Use toolbar buttons for formatting (bold, italic, underline) and lists (bullet, numbered)

## License

MIT
