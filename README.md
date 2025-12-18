# Playwright MCP Tool-Coverage Harness

A demonstration harness for exercising all major Playwright MCP (Model Context Protocol) tools in a safe, deterministic way.

## Purpose

This harness exercises **42 Playwright tools** across 11 categories to demonstrate MCP capabilities. It works on any public webpage and auto-detects page features before running tools.

## Quick Start

### Install
```bash
npm install
npm run build
```

### Run
```bash
# Default (Wikipedia)
npm start

# Custom URL
node dist/harness.js https://www.github.com
node dist/harness.js https://example.com
```

### Run in Headed Mode (see browser)
Edit `src/harness.ts` line 54:
```typescript
this.browser = await chromium.launch({ headless: false });
```

Then rebuild and run:
```bash
npm run build && npm start
```

## Tool Categories

- **Browser Lifecycle** - Create contexts, manage storage, browser info
- **Navigation** - Navigate, reload, go back/forward
- **Interactions** - Click, fill, hover, check/uncheck, select
- **Locators** - Count elements, get attributes, visibility, text
- **Waits** - Wait for elements, URLs, functions
- **Assertions** - Soft assertions (non-failing checks)
- **Extraction** - Extract text, links, tables, form data
- **Screenshots** - Capture pages, get HTML, accessibility tree
- **Storage** - Manage cookies, localStorage, sessionStorage
- **Files** - Download/upload (capability-checked)
- **Meta** - List tools, get capabilities, page description

## Example Output

```
Total Tools:           42
Tools Executed:        40
Successful:            38 ✅
Failed:                2 (expected on static pages)
Skipped:               2 (page doesn't support feature)
```

## Project Structure

```
├── src/
│   ├── tools.ts                    # MCP tool definitions
│   ├── capability-discovery.ts     # Auto-detect page features
│   └── harness.ts                  # Execution engine
├── dist/                           # Compiled JavaScript
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
└── README.md                       # This file
```

## File Descriptions

- **tools.ts** - Defines all 42 tools with JSON schemas
- **capability-discovery.ts** - Detects what features the page has
- **harness.ts** - Runs tools and reports results

## Key Features

✅ **Webpage-Agnostic** - Works on any public website  
✅ **Capability-Driven** - Only runs tools supported by the page  
✅ **Safe Execution** - Error handling prevents hard failures  
✅ **Production-Ready** - TypeScript, strict typing, clean code  
✅ **LLM-Optimized** - Granular, composable tools  

## Usage Examples

```bash
# Run against Wikipedia
node dist/harness.js https://www.wikipedia.org

# Run against GitHub
node dist/harness.js https://www.github.com

# Run with custom URL
node dist/harness.js https://your-website.com
```

## Requirements

- Node.js >= 18.0
- npm or yarn
- macOS, Linux, or Windows

## License

MIT © Chandana M Krishna
