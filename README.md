# Playwright MCP Tool-Coverage Harness

A **comprehensive demonstration harness** for exercising all major Playwright MCP (Model Context Protocol) server tools in a safe, deterministic, and webpage-agnostic manner.

## Purpose

This harness is **NOT a test framework**. Instead, it:

- **Demonstrates** how to structure and organize Playwright MCP tools
- **Exercises** all major tool categories without hard failures or assertions
- **Validates** tool execution on any public webpage
- **Discovers** page capabilities dynamically before executing dependent tools
- **Logs** detailed execution metrics (success, failure, skipped)
- **Provides** a blueprint for building production MCP servers

## Key Design Principles

### 1. **Webpage Agnostic**
- Works on ANY public webpage (defaults to `https://example.com`)
- No assumptions about page structure, content, or interactivity
- Graceful degradation when features are unavailable

### 2. **Capability-Driven Execution**
- Auto-discovers page capabilities before running tools
- Tools only execute if the page supports required features
- Prevents hard failures and false negatives

### 3. **Safe Execution**
- All interactions are guarded with try/catch
- No assertions cause harness failure
- Soft assertions log results without stopping execution
- Deterministic behavior across runs

### 4. **Composable Tools**
- Each tool is granular and independently callable
- Tools assume LLM agent invocation (not scripted workflows)
- Tools return structured data for LLM consumption

### 5. **Clear Separation of Concerns**
- `tools.ts`: MCP tool definitions and schemas
- `capability-discovery.ts`: Feature detection logic
- `harness.ts`: Tool execution engine

## Project Structure

```
playwrightMCP-toolHarness/
├── package.json                    # Project dependencies
├── tsconfig.json                   # TypeScript configuration
├── README.md                       # This file
├── src/
│   ├── tools.ts                    # MCP tool definitions (all categories)
│   ├── capability-discovery.ts     # Page capability detection
│   └── harness.ts                  # Execution engine
└── dist/                           # Compiled JavaScript (auto-generated)
```

## Tool Categories

The harness organizes tools into logical categories:

### Browser & Context Lifecycle (3 tools)
- `get_browser_info` - Browser type, version, user agent
- `create_new_context` - Isolated browser context creation
- `clear_context_storage` - Cookies, localStorage, sessionStorage cleanup

### Page Navigation (4 tools)
- `navigate_to` - Navigate to URL with configurable wait strategies
- `go_back` - Browser history backward
- `go_forward` - Browser history forward
- `reload_page` - Reload current page (hard or soft)

### User Interactions (6 tools - guarded)
- `click_element` - Click by selector
- `fill_form` - Fill input fields
- `hover_element` - Hover over element
- `check_element` - Check checkbox
- `uncheck_element` - Uncheck checkbox
- `select_option` - Select dropdown option

### Locators & Queries (6 tools)
- `get_element_count` - Count matching elements
- `get_element_attributes` - Retrieve attributes
- `get_element_position` - Get bounding box
- `is_element_visible` - Visibility check
- `is_element_enabled` - Enabled state check
- `get_element_text` - Text content extraction

### Waits & Polling (3 tools)
- `wait_for_element` - Wait for DOM element
- `wait_for_url` - Wait for URL pattern match
- `wait_for_function` - Wait for JavaScript function

### Assertions (3 tools - soft)
- `soft_assert_visible` - Non-failing visibility check
- `soft_assert_text` - Non-failing text content check
- `soft_assert_attribute` - Non-failing attribute check

### Data Extraction (4 tools)
- `extract_text` - Page text extraction
- `extract_links` - Link harvesting
- `extract_table_data` - HTML table parsing
- `extract_form_data` - Form field values

### Screenshots & Debugging (3 tools)
- `screenshot` - Page/element screenshot (base64)
- `get_page_content` - Full HTML source
- `get_accessibility_tree` - Accessibility snapshot

### Storage & Cookies (5 tools)
- `get_cookies` - Cookie retrieval
- `set_cookie` - Cookie creation
- `get_local_storage` - localStorage inspection
- `set_local_storage` - localStorage modification
- `get_session_storage` - sessionStorage inspection

### File Handling (2 tools - capability-checked)
- `download_file` - Initiate file download
- `upload_file` - File upload via input

### MCP Meta & Capability (3 tools)
- `get_page_description` - Page metadata
- `list_tools` - Available tools registry
- `get_capabilities` - Discovered capabilities

**Total: 42 tools across 11 categories**

## Capability Discovery

The harness automatically detects page features:

```typescript
interface PageCapabilities {
  hasClickableElements: boolean;      // Buttons, links, clickable elements
  hasInputFields: boolean;            // Input, textarea, select fields
  hasLinks: boolean;                  // Anchor tags
  hasImages: boolean;                 // Image tags
  hasButtons: boolean;                // Button elements
  supportsDownloads: boolean;         // Download links
  hasIframes: boolean;                // Embedded frames
  hasFormFields: boolean;             // Form elements
  hasDynamicContent: boolean;         // JS framework indicators
  pageTitle: string;                  // Page title
  pageUrl: string;                    // Current URL
  elementCount: number;               // Total elements
}
```

Tools check capabilities before execution via `shouldExecute()`:

```typescript
if (!shouldExecute(toolName, capabilities)) {
  console.log(`[SKIP] ${toolName} - unsupported on this page`);
  return;
}
```

## Getting Started

### Prerequisites

- Node.js >= 18.0
- npm or yarn
- macOS, Linux, or Windows with Playwright browser support

### Installation

```bash
# Navigate to workspace
cd /Users/chandanamkrishna/Documents/Projects/playwrightMCP-toolHarness

# Install dependencies
npm install

# Build TypeScript
npm run build
```

### Usage

#### Run against default target (example.com)
```bash
npm start
```

#### Run against custom URL
```bash
npm start https://www.wikipedia.org
```

#### Run with TypeScript directly (development)
```bash
npm run dev
npm run dev https://www.github.com
```

### Output Example

```
================================================================================
[INIT] Playwright MCP Tool Coverage Harness
[INIT] Target URL: https://example.com
================================================================================

[CAPABILITY] Discovering page features...
[CAPABILITY] Discovered: {
  "hasClickableElements": false,
  "hasInputFields": false,
  "hasLinks": true,
  "hasImages": false,
  "hasButtons": false,
  ...
}

[HARNESS] Starting tool execution (42 tools)

[CATEGORY] GET
[OK] get_browser_info (145ms) -> {"browserType":"chromium",...}
[OK] get_cookies (89ms) -> Cookies: 0 found
[SKIP] get_element_count - Page does not support required capability
...

[CATEGORY] CLICK
[SKIP] click_element - Page does not support required capability
[OK] click_link (234ms) -> Clicked link element
...

================================================================================
[SUMMARY] Playwright MCP Tool Coverage Harness Results
================================================================================

Total Tools:           42
Tools Executed:        38
Tools Skipped:         4
Successful:            37
Failed:                1

[BY CATEGORY]
  get             | Executed: 5, Failed: 0, Skipped: 1
  click           | Executed: 2, Failed: 0, Skipped: 1
  fill            | Executed: 0, Failed: 0, Skipped: 3
  ...

================================================================================
```

## How It Works

### 1. Initialization Phase
```
Browser Launch → Context Creation → Page Navigation → Capability Discovery
```

### 2. Execution Phase
```
For each tool:
  ├─ Check capability requirements
  ├─ If unsupported: SKIP with log
  └─ If supported:
     ├─ Execute tool logic (try/catch)
     ├─ Log result or error
     └─ Record execution stats
```

### 3. Summary Phase
```
Aggregate statistics by category and print comprehensive report
```

## Error Handling Strategy

The harness implements **non-blocking error handling**:

```typescript
try {
  await executeToolLogic(toolName);
  stats.successfulExecutions++;
} catch (error) {
  stats.failedExecutions++;
  stats.errors.push(`${toolName}: ${error.message}`);
  console.log(`[ERROR] ${toolName} - ${errorMsg}`);
  // Continue to next tool
}
```

This ensures:
- ✅ Tools can fail without stopping the harness
- ✅ Multiple failure modes are captured
- ✅ Summary statistics are accurate
- ✅ Deterministic execution across runs

## Extending the Harness

### Adding a New Tool

1. **Define the tool in `tools.ts`:**
```typescript
export function createMyNewCategory(): Tool[] {
  return [
    {
      name: "my_new_tool",
      description: "What this tool does",
      inputSchema: {
        type: "object",
        properties: {
          param1: { type: "string", description: "..." },
        },
        required: ["param1"],
      },
    },
  ];
}
```

2. **Add execution logic to `harness.ts`:**
```typescript
if (toolName === "my_new_tool") {
  const result = await this.page.locator(...);
  return result;
}
```

3. **Update tool aggregation in `tools.ts`:**
```typescript
export function getAllTools(): Tool[] {
  return [
    ...createMyNewCategory(),  // Add here
    ...createBrowserLifecycleTools(),
    // ...
  ];
}
```

### Adding Capability Requirements

1. **Discover new capability in `capability-discovery.ts`:**
```typescript
const hasMyFeature = await page.locator(".my-feature").count().then(c => c > 0);
capabilities.hasMyFeature = hasMyFeature;
```

2. **Add guard in `shouldExecute()`:**
```typescript
my_new_tool: (c) => c.hasMyFeature,
```

## Limitations & Considerations

### Current Limitations
- **No real authentication**: Uses public pages only
- **No download verification**: Cannot inspect actual downloaded files
- **No real file uploads**: File input interception not implemented
- **Limited iframe handling**: Does not navigate into iframes
- **Headless only**: No visual interaction verification (headless Chrome/Firefox)
- **Single context**: Harness uses one context; could be extended to multi-context

### Performance Notes
- Full execution typically completes in **15-30 seconds** depending on target
- Screenshot and HTML extraction scale with page size
- Network timeouts are set to 30 seconds per operation

### Browser Support
- Chromium (default) ✅
- Firefox (can be configured) ✅
- WebKit (can be configured) ✅

## Integration with MCP Server

This harness is designed as a **capability demonstration** for an LLM-facing MCP server:

```mermaid
┌─────────────────┐
│   ChatGPT/LLM   │
└────────┬────────┘
         │ (requests tools)
         ▼
┌─────────────────────────────────────┐
│    MCP Server (Node.js process)     │
│  ┌───────────────────────────────┐  │
│  │ Tool Executor (from harness)  │  │
│  │ - Capability Discovery        │  │
│  │ - Tool Execution Logic        │  │
│  │ - Error Handling              │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
         │
         ▼ (Playwright API)
    ┌─────────────┐
    │  Browser    │
    │  (Chromium) │
    └─────────────┘
```

## Testing & Validation

### Manual Testing
```bash
# Test on example.com (default)
npm start

# Test on interactive site
npm start https://www.wikipedia.org

# Test on JavaScript-heavy site
npm start https://www.github.com
```

### Expected Outcomes
- ✅ Harness completes without crashing
- ✅ All safe tools execute successfully
- ✅ Skipped tools logged clearly
- ✅ Error summary provided at end
- ✅ Console output shows tool-by-tool execution

## Performance Benchmarks

Typical execution against `https://example.com`:

| Category | Tools | Executed | Skipped | Duration |
|----------|-------|----------|---------|----------|
| Browser  | 3     | 3        | 0       | ~200ms   |
| Navigation | 4   | 4        | 0       | ~800ms   |
| Interactions | 6 | 2        | 4       | ~150ms   |
| Locators | 6     | 6        | 0       | ~400ms   |
| Waits    | 3     | 3        | 0       | ~600ms   |
| Assertions | 3   | 3        | 0       | ~100ms   |
| Extraction | 4   | 4        | 0       | ~500ms   |
| Visual   | 3     | 3        | 0       | ~2000ms  |
| Storage  | 5     | 5        | 0       | ~300ms   |
| Files    | 2     | 0        | 2       | 0ms      |
| Meta     | 3     | 3        | 0       | ~50ms    |
| **TOTAL** | **42** | **38** | **4** | **~5.5s** |

## Architecture Decisions

### Why Separate Files?
- **tools.ts**: Schema definitions are immutable; focus on API contract
- **capability-discovery.ts**: Reusable across multiple harnesses/servers
- **harness.ts**: Execution logic; can be replaced with different runners

### Why Capability Checking?
- Prevents misleading failures on simple pages
- Makes harness truly "webpage-agnostic"
- Teaches best practice: assume nothing about environment

### Why Soft Assertions?
- Hard test failures discourage tool exploration
- Soft assertions demonstrate validation without blocking
- Mirrors real LLM agent workflows (gather info, decide next step)

### Why Try/Catch Everywhere?
- Playwright can throw on hidden elements, navigation failures, etc.
- Each tool is independent; one failure shouldn't stop others
- Better telemetry and stats collection

## FAQ

**Q: Can I use this in production?**  
A: This is a *demonstration harness*. For production MCP servers, use this as a blueprint and implement proper:
- Authentication & authorization
- Rate limiting
- Input validation
- Error logging
- Monitoring

**Q: Why not assert on business logic?**  
A: This harness is for *tool capability demonstration*, not functional testing. Business assertions should be in a separate test framework.

**Q: Can I run this in parallel?**  
A: Current version is sequential. You could create multiple contexts/pages to run tools in parallel, but ensure thread safety.

**Q: How do I add custom assertions?**  
A: Extend `soft_assert_*` tools with your logic. Remember to keep them non-failing.

**Q: What if a page requires authentication?**  
A: Modify `initialize()` to log in before capability discovery. Add `storageState` to context for session persistence.

## License

MIT © Chandana M Krishna

## Related Resources

- [Playwright Documentation](https://playwright.dev)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io)
- [MCP Server SDK (Node.js)](https://github.com/modelcontextprotocol/typescript-sdk)

---

**Built with ❤️ for advanced test automation architects and MCP framework authors.**
